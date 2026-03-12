"""
Emotion Detection API Server
Loads the trained CNN model and Haar cascade, exposes a /detect endpoint
that accepts base64-encoded video frames and returns emotion predictions.
"""

import os
import base64
import numpy as np
import cv2
import tensorflow as tf
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# ── Paths ──────────────────────────────────────────────────────────────────
ML_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "..", "ui", "ml")
CASCADE_PATH = os.path.join(ML_DIR, "haarcascade_frontalface_default.xml")
MODEL_PATH = os.path.join(ML_DIR, "model.h5")

# ── Load model & cascade once at startup ───────────────────────────────────
print(f"Loading Haar Cascade from {CASCADE_PATH}")
cascade = cv2.CascadeClassifier(CASCADE_PATH)
if cascade.empty():
    raise IOError(f"Failed to load Haar Cascade from {CASCADE_PATH}")

print(f"Loading TF model from {MODEL_PATH}")
model = tf.keras.models.load_model(MODEL_PATH)
print("Model loaded successfully")

CLASS_NAMES = ["Annoyed", "Happiness", "Sad", "Upset"]


def preprocess(face_img):
    """Resize to 48x48 RGB and normalise to [0, 1]."""
    face_img = cv2.cvtColor(face_img, cv2.COLOR_BGR2RGB)
    face_img = cv2.resize(face_img, (48, 48))
    face_img = face_img / 255.0
    return face_img


@app.route("/detect", methods=["POST"])
def detect():
    """
    Accepts JSON: { "frame": "<base64 JPEG>" }
    Returns JSON: { "faces": [ { "emotion", "confidence", "box": {x,y,w,h} } ] }
    """
    data = request.get_json(silent=True)
    if not data or "frame" not in data:
        return jsonify({"error": "Missing 'frame' field"}), 400

    # Decode base64 → image
    try:
        img_bytes = base64.b64decode(data["frame"])
        img_arr = np.frombuffer(img_bytes, dtype=np.uint8)
        frame = cv2.imdecode(img_arr, cv2.IMREAD_COLOR)
        if frame is None:
            raise ValueError("Could not decode image")
    except Exception as e:
        return jsonify({"error": f"Invalid image: {e}"}), 400

    # Face detection
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces_rect = cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=4)

    faces = []
    if len(faces_rect) > 0:
        for (x, y, w, h) in faces_rect:
            face_roi = frame[y : y + h, x : x + w]
            processed = preprocess(face_roi)
            prediction = model.predict(tf.expand_dims(processed, axis=0), verbose=0)[0]
            idx = int(np.argmax(prediction))
            conf = float(np.max(prediction))
            faces.append(
                {
                    "emotion": CLASS_NAMES[idx],
                    "confidence": round(conf, 4),
                    "box": {"x": int(x), "y": int(y), "w": int(w), "h": int(h)},
                }
            )

    return jsonify({"faces": faces})


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model": "loaded", "classes": CLASS_NAMES})


if __name__ == "__main__":
    print("Starting Emotion Detection server on port 8082")
    app.run(host="0.0.0.0", port=8082, debug=False)
