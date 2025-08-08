import numpy as np
import matplotlib.pyplot as plt
import itertools
import os
from sklearn.metrics import confusion_matrix, classification_report
import tensorflow as tf
from tensorflow.keras.models import Sequential, Model
from tensorflow.keras.layers import GlobalAveragePooling2D, Dense, Dropout, BatchNormalization
from tensorflow.keras.preprocessing.image import ImageDataGenerator, load_img, img_to_array
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau
from tensorflow.keras.regularizers import l2
from sklearn.utils.class_weight import compute_class_weight

class CropDiseaseModel:
    def __init__(self, 
                 dataset_path=r"C:\Users\Acer\Desktop\projects\Nutritech\nutri-tech-frontend-oasis\Ml_prediction\Data_set\training_set",
                 img_size=224, # Standard for MobileNetV2
                 epochs_stage1=10, # Epochs for training only the head
                 epochs_stage2=90, # Epochs for fine-tuning the full model (total epochs = stage1 + stage2)
                 batch_size=32,
                 validation_split=0.2,
                 model_path='rice_leaf_disease_classifier.keras'):

        self.dataset_path = dataset_path
        self.img_size = img_size
        self.epochs_stage1 = epochs_stage1
        self.epochs_stage2 = epochs_stage2
        self.batch_size = batch_size
        self.validation_split = validation_split
        self.model_path = model_path
        self.class_names = []
        self.num_classes = 0
        self.model = None
        self.train_generator = None
        self.validation_generator = None
        self.class_weights = None
        self.history = None
        self.fine_tune_history = None # To store history of the second stage

    def prepare_data(self):
        # Check if the dataset path exists and is not empty
        if not os.path.isdir(self.dataset_path) or not os.listdir(self.dataset_path):
            raise ValueError(f"Dataset directory '{self.dataset_path}' not found or empty. "
                             "Please ensure this path points to a directory containing class subfolders.")

        # Initialize ImageDataGenerator with data augmentation and validation split
        datagen = ImageDataGenerator(
            rescale=1./255,
            rotation_range=45,
            width_shift_range=0.3,
            height_shift_range=0.3,
            shear_range=0.3,
            zoom_range=0.3,
            horizontal_flip=True,
            vertical_flip=True,
            brightness_range=[0.7, 1.3],
            fill_mode='reflect',
            validation_split=self.validation_split)

        print(f"Attempting to load training data from: {self.dataset_path}")
        self.train_generator = datagen.flow_from_directory(
            self.dataset_path,
            target_size=(self.img_size, self.img_size),
            batch_size=self.batch_size,
            class_mode='categorical',
            subset='training',
            shuffle=True)

        print(f"Attempting to load validation data from: {self.dataset_path}")
        self.validation_generator = datagen.flow_from_directory(
            self.dataset_path,
            target_size=(self.img_size, self.img_size),
            batch_size=self.batch_size,
            class_mode='categorical',
            subset='validation',
            shuffle=False)

        self.class_names = list(self.train_generator.class_indices.keys())
        self.num_classes = self.train_generator.num_classes

        # Critical diagnostic: Check if only one class is detected
        if self.num_classes == 1:
            print(f"CRITICAL WARNING: Only 1 class detected by ImageDataGenerator: {self.class_names[0]}.")
            print("This usually means your 'dataset_path' does not contain multiple subdirectories,")
            print("each representing a class. Please verify your directory structure:")
            print(f"  {self.dataset_path}/")
            print(f"  ├── ClassA_Folder/")
            print(f"  │   └── image1.jpg")
            print(f"  └── ClassB_Folder/")
            print(f"      └── image2.jpg")
            # Consider raising an error here if 1 class is not expected
            # raise ValueError("Only one class detected. Please check dataset directory structure.")

        print(f"Class indices from training generator: {self.train_generator.class_indices}")
        print(f"Detected {self.num_classes} classes: {self.class_names}")

        class_weights_array = compute_class_weight(
            class_weight='balanced',
            classes=np.unique(self.train_generator.classes),
            y=self.train_generator.classes)
        self.class_weights = dict(enumerate(class_weights_array))
        print(f"Computed class weights: {self.class_weights}")


    def build_model(self):
        if self.num_classes == 0:
            raise RuntimeError("Number of classes not determined. Call prepare_data() first.")

        # Load MobileNetV2 base model
        base_model = tf.keras.applications.MobileNetV2(
            input_shape=(self.img_size, self.img_size, 3),
            include_top=False,
            weights='imagenet')

        # Freeze the base model layers initially
        base_model.trainable = False

        # Build the classification head
        inputs = tf.keras.Input(shape=(self.img_size, self.img_size, 3))
        x = base_model(inputs, training=False) # Important: set training=False for frozen base model
        x = GlobalAveragePooling2D()(x)
        x = BatchNormalization()(x)
        x = Dropout(0.5)(x)
        outputs = Dense(self.num_classes, activation='softmax', kernel_regularizer=l2(0.001))(x)

        self.model = Model(inputs, outputs)

        # Compile the model for initial training of the head
        optimizer = Adam(learning_rate=0.0001)
        self.model.compile(
            optimizer=optimizer,
            loss='categorical_crossentropy',
            metrics=['accuracy', 
                     tf.keras.metrics.Precision(name='precision'),
                     tf.keras.metrics.Recall(name='recall')])
        
        print("\n--- Model Summary (Stage 1: Head Training) ---")
        self.model.summary()

    def train_head(self):
        print("\n--- Starting Stage 1: Training Classification Head (Frozen Base) ---")
        callbacks_stage1 = [
            EarlyStopping(patience=10, restore_best_weights=True, monitor='val_loss'), # Shorter patience for head
            ModelCheckpoint(self.model_path, save_best_only=True, monitor='val_loss', mode='min', verbose=1),
            ReduceLROnPlateau(factor=0.5, patience=3, min_lr=1e-6, verbose=1) # More aggressive LR reduction
        ]

        self.history = self.model.fit(
            self.train_generator,
            steps_per_epoch=self.train_generator.samples // self.batch_size,
            epochs=self.epochs_stage1,
            validation_data=self.validation_generator,
            validation_steps=self.validation_generator.samples // self.batch_size,
            callbacks=callbacks_stage1,
            class_weight=self.class_weights)
        print("Stage 1 training finished.")

    def fine_tune_model(self):
        print("\n--- Starting Stage 2: Fine-tuning Full Model (Unfrozen Top Layers) ---")
        # Unfreeze the base model
        self.model.trainable = True # Now the entire model is trainable

        # Recompile the model with a much lower learning rate for fine-tuning
        # It's crucial to recompile after changing `model.trainable`
        fine_tune_optimizer = Adam(learning_rate=0.00001) # Very low learning rate
        self.model.compile(
            optimizer=fine_tune_optimizer,
            loss='categorical_crossentropy',
            metrics=['accuracy', 
                     tf.keras.metrics.Precision(name='precision'),
                     tf.keras.metrics.Recall(name='recall')])
        
        print("\n--- Model Summary (Stage 2: Fine-tuning) ---")
        self.model.summary()

        callbacks_stage2 = [
            EarlyStopping(patience=15, restore_best_weights=True, monitor='val_loss'),
            ModelCheckpoint(self.model_path, save_best_only=True, monitor='val_loss', mode='min', verbose=1),
            ReduceLROnPlateau(factor=0.5, patience=5, min_lr=1e-7, verbose=1)
        ]

        self.fine_tune_history = self.model.fit(
            self.train_generator,
            steps_per_epoch=self.train_generator.samples // self.batch_size,
            epochs=self.epochs_stage2, # Use dedicated epochs for fine-tuning
            validation_data=self.validation_generator,
            validation_steps=self.validation_generator.samples // self.batch_size,
            callbacks=callbacks_stage2,
            class_weight=self.class_weights)
        print("Stage 2 fine-tuning finished.")


    def train(self):
        # This method orchestrates the two training stages
        self.train_head()
        self.fine_tune_model()
        return self.history # Return the history of the first stage, fine_tune_history is separate

    def evaluate(self):
        print("\nEvaluating model performance...")
        Y_pred = self.model.predict(self.validation_generator)
        y_pred = np.argmax(Y_pred, axis=1)
        y_true = self.validation_generator.classes

        cm = confusion_matrix(y_true, y_pred)
        self.plot_confusion_matrix(cm, self.class_names)

        print("\nClassification Report:")
        print(classification_report(y_true, y_pred, target_names=self.class_names))

        # Plot combined training history if both stages ran
        if self.history and self.fine_tune_history:
            self.plot_combined_training_history()
        elif self.history:
            self.plot_training_history() # Fallback to plot only stage 1 history
        print("Model evaluation complete.")

    def plot_confusion_matrix(self, cm, classes, normalize=False, title='Confusion Matrix'):
        plt.figure(figsize=(8, 6))
        plt.imshow(cm, interpolation='nearest', cmap=plt.cm.Blues)
        plt.title(title)
        plt.colorbar()
        tick_marks = np.arange(len(classes))
        plt.xticks(tick_marks, classes, rotation=45)
        plt.yticks(tick_marks, classes)

        if normalize:
            cm = cm.astype('float') / cm.sum(axis=1)[:, np.newaxis]
            print("Normalized confusion matrix")
        else:
            print('Confusion matrix, without normalization')

        thresh = cm.max() / 2.
        for i, j in itertools.product(range(cm.shape[0]), range(cm.shape[1])):
            plt.text(j, i, f"{cm[i, j]:.2f}" if normalize else f"{cm[i, j]}",
                             horizontalalignment="center",
                             color="white" if cm[i, j] > thresh else "black")

        plt.tight_layout()
        plt.ylabel('True label')
        plt.xlabel('Predicted label')
        plt.show()

    def plot_training_history(self):
        plt.figure(figsize=(12, 6))

        plt.subplot(1, 2, 1)
        plt.plot(self.history.history['accuracy'], label='Train Accuracy')
        plt.plot(self.history.history['val_accuracy'], label='Validation Accuracy')
        plt.title('Model Accuracy')
        plt.xlabel('Epoch')
        plt.ylabel('Accuracy')
        plt.legend()
        plt.grid(True)

        plt.subplot(1, 2, 2)
        plt.plot(self.history.history['loss'], label='Train Loss')
        plt.plot(self.history.history['val_loss'], label='Validation Loss')
        plt.title('Model Loss')
        plt.xlabel('Epoch')
        plt.ylabel('Loss')
        plt.ylabel('Loss')
        plt.legend()
        plt.grid(True)

        plt.tight_layout()
        plt.show()

    def plot_combined_training_history(self):
        # Combine histories from both stages
        acc = self.history.history['accuracy'] + self.fine_tune_history.history['accuracy']
        val_acc = self.history.history['val_accuracy'] + self.fine_tune_history.history['val_accuracy']

        loss = self.history.history['loss'] + self.fine_tune_history.history['loss']
        val_loss = self.history.history['val_loss'] + self.fine_tune_history.history['val_loss']

        plt.figure(figsize=(12, 6))

        plt.subplot(1, 2, 1)
        plt.plot(acc, label='Train Accuracy')
        plt.plot(val_acc, label='Validation Accuracy')
        plt.title('Combined Model Accuracy')
        plt.xlabel('Epoch')
        plt.ylabel('Accuracy')
        plt.legend()
        plt.grid(True)

        plt.subplot(1, 2, 2)
        plt.plot(loss, label='Train Loss')
        plt.plot(val_loss, label='Validation Loss')
        plt.title('Combined Model Loss')
        plt.xlabel('Epoch')
        plt.ylabel('Loss')
        plt.legend()
        plt.grid(True)

        plt.tight_layout()
        plt.show()

    def predict(self, image_path):
        if self.model is None:
            raise RuntimeError("Model is not loaded or trained. Call train_or_load() first.")

        img = load_img(image_path, target_size=(self.img_size, self.img_size))
        img_array = img_to_array(img) / 255.0
        img_array = np.expand_dims(img_array, axis=0)

        preds = self.model.predict(img_array)
        class_idx = np.argmax(preds[0])
        confidence = float(preds[0][class_idx]) * 100
        predicted_class = self.class_names[class_idx]

        return predicted_class, confidence

    def train_or_load(self):
        self.prepare_data()

        should_train_new_model = False

        if os.path.exists(self.model_path):
            try:
                self.model = tf.keras.models.load_model(self.model_path)
                print(f"✅ Loaded existing model from {self.model_path}.")
                
                if self.model.layers[-1].units != self.num_classes:
                    print(f"⚠️ Loaded model's output units ({self.model.layers[-1].units}) "
                          f"do not match detected classes ({self.num_classes}). "
                          "Forcing new model training to ensure compatibility.")
                    should_train_new_model = True
                else:
                    print("Loaded model's output units match detected classes. Proceeding with loaded model.")

            except Exception as e:
                print(f"⚠️ Failed to load model from {self.model_path}. Training a new one...\nError: {e}")
                should_train_new_model = True
        else:
            print("⚠️ No saved model found. Training a new one...")
            should_train_new_model = True

        print(f"Number of classes used for model building: {self.num_classes}")

        if should_train_new_model:
            self.build_model() # Builds the model with frozen base
            self.train() # Orchestrates two-stage training

if __name__ == "__main__":
    gpus = tf.config.experimental.list_physical_devices('GPU')
    if gpus:
        try:
            tf.config.experimental.set_visible_devices(gpus[0], 'GPU')
            for gpu in gpus:
                tf.config.experimental.set_memory_growth(gpu, True)
            logical_gpus = tf.config.experimental.list_logical_devices('GPU')
            print(len(gpus), "Physical GPUs,", len(logical_gpus), "Logical GPUs")
        except RuntimeError as e:
            print(e)

    model = CropDiseaseModel()
    
    model.train_or_load()

    test_image = r'C:\Users\Acer\Desktop\projects\Nutritech\nutri-tech-frontend-oasis\Ml_prediction\Data_set\testing_set\Brown spot\brownspot_orig_066.jpg'
    try:
        prediction, confidence = model.predict(test_image)
        print(f"\nPrediction for '{test_image}': {prediction} with {confidence:.2f}% confidence")
    except (FileNotFoundError, RuntimeError) as e:
        print(f"\nError during prediction: {e}")

    model.evaluate()
