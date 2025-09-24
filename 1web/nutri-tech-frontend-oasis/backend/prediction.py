import numpy as np
import tensorflow as tf
from tensorflow.keras.models import Sequential, Model, load_model
from tensorflow.keras.layers import Dense, Dropout, Activation, Flatten, Conv2D, MaxPooling2D
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.callbacks import ModelCheckpoint, EarlyStopping
from sklearn.metrics import confusion_matrix
import matplotlib.pyplot as plt
import itertools
import os


class LeafDiseaseClassifier:
    def __init__(self, img_size=(150, 150), batch_size=4, epochs=10):
        self.train_path = r'C:\Users\Acer\Desktop\projects\Nutritech\NuriTech_crop_deseaseDeateciton-model-using-cnn\nutri-tech-frontend-oasis\Ml_prediction\paddy-leaf-disease-detection-master\Data_set\testing_set'
        self.test_path = r'C:\Users\Acer\Desktop\projects\Nutritech\NuriTech_crop_deseaseDeateciton-model-using-cnn\nutri-tech-frontend-oasis\Ml_prediction\paddy-leaf-disease-detection-master\Data_set\training_set'
        self.model_path = r'C:\Users\Acer\Desktop\projects\Nutritech\saved_models\leaf_disease_model.h5'
        self.img_rows, self.img_cols = img_size
        self.batch_size = batch_size
        self.epochs = epochs

        # Prepare image generators
        self.train_generator, self.validation_generator = self._prepare_data()

        # Build or load model
        self.model = self._load_or_train_model()

        # Feature extractor for explainability
        self.feature_model = Model(inputs=self.model.inputs,
                                   outputs=self.model.get_layer('feature_layer').output)

    def _prepare_data(self):
        train_datagen = ImageDataGenerator(
            rescale=1. / 255,
            rotation_range=40,
            width_shift_range=0.2,
            height_shift_range=0.2,
            shear_range=0.2,
            zoom_range=0.2,
            horizontal_flip=True,
            fill_mode='nearest'
        )
        test_datagen = ImageDataGenerator(rescale=1. / 255)

        train_gen = train_datagen.flow_from_directory(
            self.train_path,
            target_size=(self.img_rows, self.img_cols),
            batch_size=self.batch_size,
            class_mode='categorical'
        )

        val_gen = test_datagen.flow_from_directory(
            self.test_path,
            target_size=(self.img_rows, self.img_cols),
            batch_size=self.batch_size,
            class_mode='categorical',
            shuffle=False
        )

        return train_gen, val_gen

    def _load_or_train_model(self):
        if os.path.exists(self.model_path):
            print("Loading model from disk...")
            return load_model(self.model_path)
        else:
            print("Training new model...")
            model = Sequential([
                Conv2D(32, (3, 3), input_shape=(self.img_rows, self.img_cols, 3), padding='valid'),
                Activation('relu'),
                MaxPooling2D(pool_size=(2, 2)),

                Conv2D(64, (3, 3), padding='valid'),
                Activation('relu'),
                MaxPooling2D(pool_size=(2, 2)),

                Conv2D(128, (3, 3), padding='valid'),
                Activation('relu'),
                MaxPooling2D(pool_size=(2, 2)),

                Flatten(),
                Dense(64, activation='relu', name='feature_layer'),
                Dropout(0.5),
                Dense(2, activation='softmax')
            ])

            model.compile(loss='categorical_crossentropy',
                          optimizer='rmsprop',
                          metrics=['accuracy'])

            checkpoint = ModelCheckpoint(self.model_path, monitor='val_accuracy', save_best_only=True)
            early_stopping = EarlyStopping(monitor='val_loss', patience=3, restore_best_weights=True)

            history = model.fit(
                self.train_generator,
                epochs=self.epochs,
                validation_data=self.validation_generator,
                callbacks=[checkpoint, early_stopping]
            )

            self._plot_history(history)

            return model

    def _plot_history(self, history):
        plt.figure(figsize=(12, 4))
        plt.subplot(1, 2, 1)
        plt.plot(history.history['accuracy'], label='Train Accuracy')
        plt.plot(history.history['val_accuracy'], label='Validation Accuracy')
        plt.title('Accuracy')
        plt.legend()

        plt.subplot(1, 2, 2)
        plt.plot(history.history['loss'], label='Train Loss')
        plt.plot(history.history['val_loss'], label='Validation Loss')
        plt.title('Loss')
        plt.legend()

        plt.tight_layout()
        plt.show()

    def predict_disease(self, image_path):
        """Predict disease from an image"""
        try:
            img = tf.keras.preprocessing.image.load_img(image_path, target_size=(self.img_rows, self.img_cols))
            img_array = tf.keras.preprocessing.image.img_to_array(img)
            img_array = np.expand_dims(img_array, axis=0) / 255.0

            pred = self.model.predict(img_array)
            class_idx = np.argmax(pred, axis=1)[0]
            disease = 'Bacterial leaf blight' if class_idx == 0 else 'Brown spot'
            confidence = float(np.max(pred))

            features = self.feature_model.predict(img_array)
            reason = self._map_features_to_reason(features[0])

            return {
                'disease': disease,
                'confidence': confidence,
                'features_mean': float(features.mean()),
                'reason': reason
            }
        except Exception as e:
            print(f"Prediction failed: {e}")
            return None

    def _map_features_to_reason(self, features_vector):
        mean_feature = features_vector.mean()
        if mean_feature > 0.6:
            return "Dead cells and heavy discoloration (Possible fungal infection)"
        elif mean_feature > 0.4:
            return "Leaf yellowing and minor spots (Possible bacterial blight)"
        else:
            return "Mild infection or nutrient issue"

    def plot_confusion_matrix(self):
        """Evaluate and plot confusion matrix"""
        predictions = self.model.predict(self.validation_generator)
        y_pred = np.argmax(predictions, axis=1)
        cm = confusion_matrix(self.validation_generator.classes, y_pred)
        self._plot_cm(cm, self.validation_generator.class_indices.keys())

    def _plot_cm(self, cm, class_names, normalize=False):
        cm_display = cm.astype('float') / cm.sum(axis=1)[:, np.newaxis] if normalize else cm
        plt.imshow(cm_display, interpolation='nearest', cmap=plt.cm.Blues)
        plt.title("Confusion Matrix")
        plt.colorbar()
        tick_marks = np.arange(len(class_names))
        plt.xticks(tick_marks, class_names, rotation=45)
        plt.yticks(tick_marks, class_names)

        thresh = cm_display.max() / 2.
        for i, j in itertools.product(range(cm.shape[0]), range(cm.shape[1])):
            plt.text(j, i, format(cm_display[i, j], '.2f' if normalize else 'd'),
                     horizontalalignment="center",
                     color="white" if cm_display[i, j] > thresh else "black")

        plt.ylabel('True label')
        plt.xlabel('Predicted label')
        plt.tight_layout()
        plt.show()


# ---------------------------
# Example usage
if __name__ == "__main__":
    classifier = LeafDiseaseClassifier(
        train_path=r'C:\Users\Acer\Desktop\projects\Nutritech\NuriTech_crop_deseaseDeateciton-model-using-cnn\nutri-tech-frontend-oasis\Ml_prediction\paddy-leaf-disease-detection-master\Data_set\testing_set',
        test_path=r'C:\Users\Acer\Desktop\projects\Nutritech\NuriTech_crop_deseaseDeateciton-model-using-cnn\nutri-tech-frontend-oasis\Ml_prediction\paddy-leaf-disease-detection-master\Data_set\training_set',
        model_path=r'C:\Users\Acer\Desktop\projects\Nutritech\saved_models\leaf_disease_model.h5',
        epochs=10
    )

    result = classifier.predict_disease(
        r'C:\Users\Acer\Desktop\projects\Nutritech\NuriTech_crop_deseaseDeateciton-model-using-cnn\nutri-tech-frontend-oasis\Ml_prediction\paddy-leaf-disease-detection-master\Data_set\training_set\Bacterial leaf blight\blight_orig_001.jpg'
    )
    if result:
        print("\nPrediction Result:")
        print(f"Disease: {result['disease']}")
        print(f"Confidence: {result['confidence']:.2%}")
        print(f"Features Mean: {result['features_mean']:.4f}")
        print(f"Reason: {result['reason']}")
