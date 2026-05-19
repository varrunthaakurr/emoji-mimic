from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
from PIL import Image
import io
import os
import random

app = Flask(__name__)
CORS(app)

# Emotion labels and corresponding emojis
EMOTIONS = {
    'Happy': '😀',
    'Sad': '😢',
    'Angry': '😠',
    'Surprised': '😲',
    'Neutral': '😐'
}

# Dummy model class for demonstration
class DummyModel:
    def predict(self, image):
        # Return random emotion with confidence
        emotion = random.choice(list(EMOTIONS.keys()))
        confidence = random.uniform(0.7, 0.95)
        return emotion, confidence

# Load model (dummy for now)
model = DummyModel()

def preprocess_image(image_bytes):
    """Preprocess image for model input"""
    # Convert bytes to PIL Image
    image = Image.open(io.BytesIO(image_bytes))

    # Convert to RGB if necessary
    if image.mode != 'RGB':
        image = image.convert('RGB')

    # Resize to model input size (assuming 48x48 for FER)
    image = image.resize((48, 48))

    # Convert to numpy array
    img_array = np.array(image)

    # Normalize
    img_array = img_array / 255.0

    # Add batch dimension
    img_array = np.expand_dims(img_array, axis=0)

    return img_array

@app.route('/predict', methods=['POST'])
def predict_emotion():
    try:
        # Get image from request
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400

        image_file = request.files['image']
        image_bytes = image_file.read()

        # Preprocess image
        processed_image = preprocess_image(image_bytes)

        # Get prediction from model
        emotion, confidence = model.predict(processed_image)

        # Get corresponding emoji
        emoji = EMOTIONS.get(emotion, '😐')

        # Return response
        response = {
            'emotion': emotion,
            'emoji': emoji,
            'confidence': round(confidence, 2)
        }

        return jsonify(response)

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy'})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)