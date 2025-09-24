from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)  # This is to enable cross-origin requests if you're running frontend separately

# Set up image upload folder
UPLOAD_FOLDER = 'uploads'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['ALLOWED_EXTENSIONS'] = {'png', 'jpg', 'jpeg', 'gif'}

# Simulate AI model results
def simulate_ai_analysis(image_path):
    # You can replace this function with your actual model call or logic
    return {
        "disease": "Leaf Rust",
        "confidence": 92.5,
        "fertilizer": "Potassium-rich fertilizer",
        "treatment": "Apply fungicide with copper compounds and maintain proper air circulation between plants.",
        "cause": "Leaf rust is caused by fungal pathogen Puccinia triticina. The disease thrives in humid conditions with temperatures between 15-22°C.",
        "yieldImpact": "Expected yield reduction of 25-30% if left untreated. Early detection and treatment can minimize losses to 5-10%.",
        "nutrientDeficiencies": [
            { "nutrient": "Nitrogen (N)", "level": 85, "optimal": 100, "status": "deficient" },
            { "nutrient": "Phosphorus (P)", "level": 92, "optimal": 100, "status": "optimal" },
            { "nutrient": "Potassium (K)", "level": 52, "optimal": 100, "status": "deficient" },
            { "nutrient": "Calcium (Ca)", "level": 78, "optimal": 100, "status": "deficient" },
            { "nutrient": "Magnesium (Mg)", "level": 90, "optimal": 100, "status": "optimal" },
            { "nutrient": "Sulfur (S)", "level": 95, "optimal": 100, "status": "optimal" },
            { "nutrient": "Iron (Fe)", "level": 88, "optimal": 100, "status": "optimal" }
        ]
    }

# Helper function to check allowed file extensions
def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']

@app.route('/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']  # ✅ must match key 'file'
    
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Simulate AI analysis
        analysis_result = simulate_ai_analysis(filepath)
        
        return jsonify(analysis_result)
    
    return jsonify({'error': 'Invalid file type'}), 400


if __name__ == '__main__':
    # Make sure the uploads folder exists
    if not os.path.exists(UPLOAD_FOLDER):
        os.makedirs(UPLOAD_FOLDER)
    
    app.run(debug=True)
