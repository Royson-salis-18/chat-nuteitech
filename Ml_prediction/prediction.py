import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator, load_img, img_to_array
import numpy as np
import os

# Paths
dataset_path = r"C:\Users\Acer\Desktop\projects\Nutritech\nutri-tech-frontend-oasis\Ml_prediction\Data_set\training_set"
test_image = r"C:\Users\Acer\Desktop\projects\Nutritech\nutri-tech-frontend-oasis\Ml_prediction\Data_set\testing_set\Bacterial leaf blight\blight_orig_065.JPG"
model_path = "rice_leaf_model.keras"

# Parameters
img_size = 224
batch_size = 32
epochs = 5   # keep small first time

# ---------------- Load Data ----------------
datagen = ImageDataGenerator(rescale=1./255, validation_split=0.2)

train_gen = datagen.flow_from_directory(
    dataset_path,
    target_size=(img_size, img_size),
    batch_size=batch_size,
    class_mode='categorical',
    subset='training'
)

val_gen = datagen.flow_from_directory(
    dataset_path,
    target_size=(img_size, img_size),
    batch_size=batch_size,
    class_mode='categorical',
    subset='validation'
)

class_names = list(train_gen.class_indices.keys())

# ---------------- Build or Load Model ----------------
if os.path.exists(model_path):
    print(f"✅ Loading saved model from {model_path}")
    model = tf.keras.models.load_model(model_path)
else:
    print("⚠️ No saved model found. Training a new one...")
    base_model = tf.keras.applications.MobileNetV2(
        input_shape=(img_size, img_size, 3),
        include_top=False,
        weights='imagenet'
    )
    base_model.trainable = False

    x = tf.keras.layers.GlobalAveragePooling2D()(base_model.output)
    output = tf.keras.layers.Dense(len(class_names), activation='softmax')(x)

    model = tf.keras.Model(inputs=base_model.input, outputs=output)
    model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])

    model.fit(train_gen, validation_data=val_gen, epochs=epochs)

    # Save after training
    model.save(model_path)
    print(f"✅ Model saved to {model_path}")

# ---------------- Predict ----------------
img = load_img(test_image, target_size=(img_size, img_size))
img_array = img_to_array(img) / 255.0
img_array = np.expand_dims(img_array, axis=0)

pred = model.predict(img_array)
class_idx = np.argmax(pred[0])

print(f"Prediction: {class_names[class_idx]} ({pred[0][class_idx]*100:.2f}% confidence)")
