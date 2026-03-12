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

from pid_controller import EmotionPIDController
from session_store import SessionStore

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

# ── Session store for PID controllers ──────────────────────────────────────
session_store = SessionStore()


def preprocess(face_img):
    """Resize to 48x48 RGB and normalise to [0, 1]."""
    face_img = cv2.cvtColor(face_img, cv2.COLOR_BGR2RGB)
    face_img = cv2.resize(face_img, (48, 48))
    face_img = face_img / 255.0
    return face_img


@app.route("/detect", methods=["POST"])
def detect():
    """
    Accepts JSON: { "frame": "<base64 JPEG>", "session_id": "optional-uuid", "pid_config": {...} }
    Returns JSON with raw_probs always, plus smoothed fields when session_id is provided.
    """
    data = request.get_json(silent=True)
    if not data or "frame" not in data:
        return jsonify({"error": "Missing 'frame' field"}), 400

    session_id = data.get("session_id")
    pid_config = data.get("pid_config", {})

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

    # Get PID controller if session_id provided
    controller = None
    if session_id:
        controller = session_store.get_or_create(session_id, **pid_config)

    faces = []
    if len(faces_rect) > 0:
        for (x, y, w, h) in faces_rect:
            face_roi = frame[y : y + h, x : x + w]
            processed = preprocess(face_roi)
            prediction = model.predict(tf.expand_dims(processed, axis=0), verbose=0)[0]
            idx = int(np.argmax(prediction))
            conf = float(np.max(prediction))

            # Build raw_probs dict
            raw_probs = {CLASS_NAMES[i]: round(float(prediction[i]), 4) for i in range(len(CLASS_NAMES))}

            face_data = {
                "emotion": CLASS_NAMES[idx],
                "confidence": round(conf, 4),
                "box": {"x": int(x), "y": int(y), "w": int(w), "h": int(h)},
                "raw_probs": raw_probs,
            }

            # PID smoothing + prediction if session active
            if controller:
                pid_result = controller.update(prediction)
                face_data.update(pid_result)
                face_data.update(controller.predict_next())

            faces.append(face_data)
    else:
        # No face detected — if session active, decay toward uniform
        if controller:
            pid_result = controller.handle_no_face()
            pid_result.update(controller.predict_next())
            # Return a virtual face entry with no box but smoothed data
            faces.append({
                "emotion": "none",
                "confidence": 0,
                "box": None,
                "raw_probs": {c: 0.25 for c in CLASS_NAMES},
                **pid_result,
            })

    return jsonify({"faces": faces})


@app.route("/session/reset", methods=["POST"])
def session_reset():
    """Reset or remove a PID session."""
    data = request.get_json(silent=True)
    if not data or "session_id" not in data:
        return jsonify({"error": "Missing 'session_id'"}), 400
    session_store.remove(data["session_id"])
    return jsonify({"status": "ok"})


@app.route("/session/config", methods=["POST"])
def session_config():
    """Update PID parameters for an existing session."""
    data = request.get_json(silent=True)
    if not data or "session_id" not in data:
        return jsonify({"error": "Missing 'session_id'"}), 400

    controller = session_store.get(data["session_id"])
    if not controller:
        return jsonify({"error": "Session not found"}), 404

    params = {}
    for key in ("kp", "ki", "kd", "alpha", "transition_threshold", "transition_boost"):
        if key in data:
            params[key] = float(data[key])
    if params:
        controller.set_params(**params)

    return jsonify({"status": "ok", "updated": list(params.keys())})


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model": "loaded", "classes": CLASS_NAMES})


if __name__ == "__main__":
    print("Starting Emotion Detection server on port 8082")
    app.run(host="0.0.0.0", port=8082, debug=False)
