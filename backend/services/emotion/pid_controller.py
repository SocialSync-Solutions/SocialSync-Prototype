"""
PID-Inspired Emotion Prediction Controller

Smooths raw CNN softmax outputs using a PID-like controller that operates
on the full 4-class probability distribution, providing stable predictions
and faster response to genuine emotion transitions.
"""

import numpy as np


class EmotionPIDController:
    CLASS_NAMES = ["Annoyed", "Happiness", "Sad", "Upset"]

    def __init__(
        self,
        num_classes=4,
        kp=0.3,
        ki=0.05,
        kd=0.1,
        alpha=0.95,
        transition_threshold=0.15,
        transition_boost=0.6,
    ):
        self.num_classes = num_classes
        self.kp = kp
        self.ki = ki
        self.kd = kd
        self.alpha = alpha
        self.transition_threshold = transition_threshold
        self.transition_boost = transition_boost

        # State vectors
        self.smoothed = None  # S(t-1)
        self.integral = np.zeros(num_classes)  # I(t-1)
        self.prev_error = np.zeros(num_classes)  # E(t-1)
        self.initialized = False

    def update(self, raw_probs: np.ndarray) -> dict:
        """
        Core PID step.

        Args:
            raw_probs: ndarray of shape (num_classes,), softmax output

        Returns:
            dict with smoothed_probs, dominant emotion, transition info
        """
        raw_probs = np.asarray(raw_probs, dtype=np.float64)

        # First frame: initialize directly
        if not self.initialized:
            self.smoothed = raw_probs.copy()
            self.prev_error = np.zeros(self.num_classes)
            self.integral = np.zeros(self.num_classes)
            self.initialized = True
            idx = int(np.argmax(self.smoothed))
            return self._build_result(self.smoothed, idx, 0.0, False)

        # E(t) = R(t) - S(t-1)
        error = raw_probs - self.smoothed

        # I(t) = alpha * I(t-1) + E(t), clamped to [-1, 1]
        self.integral = self.alpha * self.integral + error
        self.integral = np.clip(self.integral, -1.0, 1.0)

        # D(t) = E(t) - E(t-1)
        derivative = error - self.prev_error

        # Transition detection: ||D(t)||_2 > threshold
        transition_score = float(np.linalg.norm(derivative))
        transition_active = transition_score > self.transition_threshold

        # Boost Kp during transitions
        kp_effective = self.transition_boost if transition_active else self.kp

        # PID update: S(t) = S(t-1) + Kp*E(t) + Ki*I(t) + Kd*D(t)
        update = kp_effective * error + self.ki * self.integral + self.kd * derivative
        self.smoothed = self.smoothed + update

        # Clamp and normalize to valid probability distribution
        self.smoothed = self._clamp_normalize(self.smoothed)

        # Save state for next step
        self.prev_error = error.copy()

        idx = int(np.argmax(self.smoothed))
        return self._build_result(self.smoothed, idx, transition_score, transition_active)

    def predict_next(self) -> dict:
        """
        Predict the next smoothed state by extrapolating the current trend.
        Uses: predicted = S(t) + Kp*E(t) + Ki*I(t) + Kd*E(t)
        i.e. assumes the same error persists for one more step.
        """
        if not self.initialized or self.smoothed is None:
            uniform = np.full(self.num_classes, 1.0 / self.num_classes)
            return self._build_predicted(uniform)

        # Project forward assuming the current error trend continues
        projected_error = self.prev_error  # last observed error
        projected_integral = self.alpha * self.integral + projected_error
        projected_integral = np.clip(projected_integral, -1.0, 1.0)
        # Derivative would be zero if same error repeats
        projected_derivative = np.zeros(self.num_classes)

        predicted = (
            self.smoothed
            + self.kp * projected_error
            + self.ki * projected_integral
            + self.kd * projected_derivative
        )
        predicted = self._clamp_normalize(predicted)
        return self._build_predicted(predicted)

    def _build_predicted(self, predicted: np.ndarray) -> dict:
        idx = int(np.argmax(predicted))
        probs_dict = {self.CLASS_NAMES[i]: round(float(predicted[i]), 4) for i in range(self.num_classes)}
        return {
            "predicted_probs": probs_dict,
            "predicted_emotion": self.CLASS_NAMES[idx],
            "predicted_confidence": round(float(predicted[idx]), 4),
        }

    def handle_no_face(self) -> dict:
        """Decay smoothed probabilities toward uniform distribution."""
        uniform = np.full(self.num_classes, 1.0 / self.num_classes)

        if not self.initialized:
            return self._build_result(uniform, 0, 0.0, False)

        # Gently decay toward uniform
        self.smoothed = self.smoothed + 0.05 * (uniform - self.smoothed)
        self.smoothed = self._clamp_normalize(self.smoothed)

        idx = int(np.argmax(self.smoothed))
        return self._build_result(self.smoothed, idx, 0.0, False)

    def reset(self):
        """Clear all state."""
        self.smoothed = None
        self.integral = np.zeros(self.num_classes)
        self.prev_error = np.zeros(self.num_classes)
        self.initialized = False

    def set_params(self, **kwargs):
        """Update PID parameters dynamically."""
        for key in ("kp", "ki", "kd", "alpha", "transition_threshold", "transition_boost"):
            if key in kwargs:
                setattr(self, key, kwargs[key])

    def _clamp_normalize(self, probs: np.ndarray) -> np.ndarray:
        """Clamp to [0, inf) and normalize to sum to 1."""
        probs = np.maximum(probs, 0.0)
        total = probs.sum()
        if total > 0:
            return probs / total
        return np.full(self.num_classes, 1.0 / self.num_classes)

    def _build_result(
        self, smoothed: np.ndarray, idx: int, transition_score: float, transition_active: bool
    ) -> dict:
        probs_dict = {self.CLASS_NAMES[i]: round(float(smoothed[i]), 4) for i in range(self.num_classes)}
        return {
            "smoothed_probs": probs_dict,
            "smoothed_emotion": self.CLASS_NAMES[idx],
            "smoothed_confidence": round(float(smoothed[idx]), 4),
            "transition_score": round(transition_score, 4),
            "transition_active": transition_active,
        }
