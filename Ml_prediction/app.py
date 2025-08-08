from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from werkzeug.utils import secure_filename
from prediction import CropDiseaseModel
import numpy as np
app = Flask(__name__)
CORS(app)

# Set up image upload folder
UPLOAD_FOLDER = 'uploads'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['ALLOWED_EXTENSIONS'] = {'png', 'jpg', 'jpeg', 'gif'}

# Initialize the model (without training data paths for prediction-only mode)
model = CropDiseaseModel(model_path='crop_disease_model.h5')
model.train_or_load()  # This will load the pre-trained model

# Disease data (same as before)
disease_data = {
    "Bacterial leaf blight": {
        "disease": "Bacterial leaf blight",
        "confidence": 92.5,
        "fertilizer": "Potassium-rich fertilizer to strengthen plant resistance. Avoid excessive nitrogen.",
        "treatment": "Apply fungicide with copper compounds (e.g., copper oxychloride) or streptomycin-based bactericides. Maintain proper air circulation between plants by optimizing spacing. Remove and destroy infected plant debris. Use resistant rice varieties.",
        "cause": "Caused by the bacterium Xanthomonas oryzae pv. oryzae. The disease thrives in warm, humid conditions, especially with heavy rainfall and strong winds that spread the bacteria. High nitrogen fertilization can increase susceptibility.",
        "yieldImpact": "Can cause 20-50% yield loss if untreated, and up to 80% in severe cases, especially when infection occurs at early growth stages.",
        "nutrientDeficiencies": [
            {"nutrient": "Nitrogen (N)", "level": 85, "optimal": 100, "status": "optimal to slightly high (can increase susceptibility)"},
            {"nutrient": "Phosphorus (P)", "level": 92, "optimal": 100, "status": "optimal"},
            {"nutrient": "Potassium (K)", "level": 60, "optimal": 100, "status": "deficient (low K increases susceptibility)"},
            {"nutrient": "Zinc (Zn)", "level": 95, "optimal": 100, "status": "optimal"},
            {"nutrient": "Iron (Fe)", "level": 90, "optimal": 100, "status": "optimal"},
            {"nutrient": "Manganese (Mn)", "level": 88, "optimal": 100, "status": "optimal"},
            {"nutrient": "Boron (B)", "level": 98, "optimal": 100, "status": "optimal"},
            {"nutrient": "Copper (Cu)", "level": 90, "optimal": 100, "status": "optimal"},
            {"nutrient": "Calcium (Ca)", "level": 85, "optimal": 100, "status": "optimal"},
            {"nutrient": "Magnesium (Mg)", "level": 91, "optimal": 100, "status": "optimal"},
            {"nutrient": "Sulfur (S)", "level": 87, "optimal": 100, "status": "optimal"}
        ]
    },
    "Brown spot": {
        "disease": "Brown spot",
        "confidence": 91.3,
        "fertilizer": "Balanced NPK fertilizer, with emphasis on potassium and silicon. Address any phosphorus and potassium deficiencies.",
        "treatment": "Use fungicides containing Mancozeb, Chlorothalonil, or Azoxystrobin. Improve soil fertility and drainage. Use resistant rice varieties. Practice proper water management and remove weed hosts.",
        "cause": "Caused by the fungus Bipolaris oryzae. It is often associated with poor soil fertility, particularly deficiencies in potassium, phosphorus, and silicon, and can be exacerbated by drought stress.",
        "yieldImpact": "Can reduce yield by 10-25% if untreated, and up to 45% in severe cases, leading to poor grain quality and reduced seed viability.",
        "nutrientDeficiencies": [
            {"nutrient": "Nitrogen (N)", "level": 75, "optimal": 100, "status": "deficient"},
            {"nutrient": "Phosphorus (P)", "level": 65, "optimal": 100, "status": "deficient"},
            {"nutrient": "Potassium (K)", "level": 55, "optimal": 100, "status": "severely deficient"},
            {"nutrient": "Zinc (Zn)", "level": 70, "optimal": 100, "status": "deficient"},
            {"nutrient": "Silicon (Si)", "level": 50, "optimal": 100, "status": "severely deficient"},
            {"nutrient": "Iron (Fe)", "level": 80, "optimal": 100, "status": "optimal"},
            {"nutrient": "Manganese (Mn)", "level": 78, "optimal": 100, "status": "deficient"},
            {"nutrient": "Boron (B)", "level": 90, "optimal": 100, "status": "optimal"},
            {"nutrient": "Copper (Cu)", "level": 85, "optimal": 100, "status": "optimal"},
            {"nutrient": "Calcium (Ca)", "level": 80, "optimal": 100, "status": "optimal"},
            {"nutrient": "Magnesium (Mg)", "level": 70, "optimal": 100, "status": "deficient"},
            {"nutrient": "Sulfur (S)", "level": 82, "optimal": 100, "status": "optimal"}
        ]
    },
    "Default Disease": {
        "disease": "",
        "confidence": None,
        "fertilizer": "",
        "treatment": "",
        "cause": "",
        "yieldImpact": "",
        "nutrientDeficiencies": [
            {"nutrient": "Nitrogen (N)", "level": None, "optimal": None, "status": ""},
            {"nutrient": "Phosphorus (P)", "level": None, "optimal": None, "status": ""},
            {"nutrient": "Potassium (K)", "level": None, "optimal": None, "status": ""},
            {"nutrient": "Zinc (Zn)", "level": None, "optimal": None, "status": ""},
            {"nutrient": "Silicon (Si)", "level": None, "optimal": None, "status": ""},
            {"nutrient": "Iron (Fe)", "level": None, "optimal": None, "status": ""},
            {"nutrient": "Manganese (Mn)", "level": None, "optimal": None, "status": ""},
            {"nutrient": "Boron (B)", "level": None, "optimal": None, "status": ""},
            {"nutrient": "Copper (Cu)", "level": None, "optimal": None, "status": ""},
            {"nutrient": "Calcium (Ca)", "level": None, "optimal": None, "status": ""},
            {"nutrient": "Magnesium (Mg)", "level": None, "optimal": None, "status": ""},
            {"nutrient": "Sulfur (S)", "level": None, "optimal": None, "status": ""}
        ]
    }
}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']

@app.route('/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        
        os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
        file.save(filepath)
        try:
            model.train_or_load()
            prediction, confidence = model.predict(filepath)
            if prediction in disease_data:
                analysis_result = disease_data[prediction]
                analysis_result['confidence'] = round(confidence,2)
                return jsonify(analysis_result)
            else:
                return jsonify(disease_data["Default Disease"])

        except Exception as e:
            return jsonify({'error': f'Prediction failed: {str(e)}'}), 500
        finally:
            if os.path.exists(filepath):
                os.remove(filepath)
    
    return jsonify({'error': 'Invalid file type'}), 400

if __name__ == '__main__':
    app.run(debug=True)