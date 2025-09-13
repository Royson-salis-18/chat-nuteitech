import numpy as np
import tensorflow as tf
import matplotlib.pyplot as plt
import cv2
from tensorflow.keras.models import load_model

# Load your trained model
model = load_model(r"C:\Users\Acer\Desktop\projects\Nutritech\nutri-tech-frontend-oasis\Ml_prediction\rice_leaf_model.keras")

def gradcam_with_hints(model, img_path, last_conv_layer_name, threshold=0.3):
    """
    Generates Grad-CAM heatmap, overlays it on the image,
    and gives simple hints about highlighted regions.
    """
    # Load and preprocess image
    img = tf.keras.preprocessing.image.load_img(img_path, target_size=(224,224))
    img_array = tf.keras.preprocessing.image.img_to_array(img)
    img_array = np.expand_dims(img_array, axis=0)
    img_array = img_array / 255.0  # normalize if model expects

    # Grad-CAM
    grad_model = tf.keras.models.Model(
        [model.inputs],
        [model.get_layer(last_conv_layer_name).output, model.output]
    )

    with tf.GradientTape() as tape:
        conv_outputs, predictions = grad_model(img_array)
        pred_index = tf.argmax(predictions[0])
        class_channel = predictions[:, pred_index]

    grads = tape.gradient(class_channel, conv_outputs)
    pooled_grads = tf.reduce_mean(grads, axis=(0,1,2))
    conv_outputs = conv_outputs[0]

    heatmap = tf.reduce_mean(tf.multiply(pooled_grads, conv_outputs), axis=-1)
    heatmap = np.maximum(heatmap, 0)
    heatmap /= np.max(heatmap)

    # Overlay heatmap on original image
    heatmap_uint8 = np.uint8(255 * heatmap)
    heatmap_color = cv2.applyColorMap(heatmap_uint8, cv2.COLORMAP_JET)

    original_img = cv2.imread(img_path)
    original_img = cv2.resize(original_img, (224,224))
    original_img = original_img.astype(np.uint8)
    heatmap_color = cv2.resize(heatmap_color, (224,224))  # ensure same size

    superimposed_img = cv2.addWeighted(original_img, 0.6, heatmap_color, 0.4, 0)

    # Generate textual hints
    bright_fraction = np.sum(heatmap > threshold) / heatmap.size
    hints = []
    if bright_fraction > 0.1:
        hints.append("Significant area highlighted → visible symptoms present")
    else:
        hints.append("Small or subtle highlighted regions → minor symptoms")

    # Optional: location hints
    top = np.mean(heatmap[:heatmap.shape[0]//3, :])
    bottom = np.mean(heatmap[2*heatmap.shape[0]//3:, :])
    left = np.mean(heatmap[:, :heatmap.shape[1]//3])
    right = np.mean(heatmap[:, 2*heatmap.shape[1]//3:])
    if top > threshold: hints.append("Top region affected")
    if bottom > threshold: hints.append("Bottom region affected")
    if left > threshold: hints.append("Left region affected")
    if right > threshold: hints.append("Right region affected")

    # Display overlay
    plt.figure(figsize=(6,6))
    plt.imshow(cv2.cvtColor(superimposed_img, cv2.COLOR_BGR2RGB))
    plt.axis('off')
    plt.title(f"Predicted Class Index: {pred_index}")
    plt.show()

    # Print hints
    print("Interpretation hints based on highlighted regions:")
    for h in hints:
        print("-", h)

# Example usage
image_path = r"C:\Users\Acer\Desktop\projects\Nutritech\nutri-tech-frontend-oasis\Ml_prediction\Data_set\testing_set\Brown spot\brownspot_orig_062.jpg"
gradcam_with_hints(model, image_path, last_conv_layer_name="block_16_project_BN")
