"""
Thread-safe in-memory session store mapping session IDs to PID controllers.
"""

import threading
import time
from pid_controller import EmotionPIDController

SESSION_TIMEOUT = 3600  # 1 hour


class SessionStore:
    def __init__(self):
        self._lock = threading.Lock()
        self._sessions: dict[str, dict] = {}  # session_id -> {"controller": ..., "last_access": ...}

    def get_or_create(self, session_id: str, **pid_kwargs) -> EmotionPIDController:
        with self._lock:
            if session_id in self._sessions:
                self._sessions[session_id]["last_access"] = time.time()
                return self._sessions[session_id]["controller"]
            controller = EmotionPIDController(**pid_kwargs)
            self._sessions[session_id] = {
                "controller": controller,
                "last_access": time.time(),
            }
            return controller

    def remove(self, session_id: str):
        with self._lock:
            self._sessions.pop(session_id, None)

    def get(self, session_id: str) -> EmotionPIDController | None:
        with self._lock:
            entry = self._sessions.get(session_id)
            if entry:
                entry["last_access"] = time.time()
                return entry["controller"]
            return None

    def cleanup_expired(self):
        now = time.time()
        with self._lock:
            expired = [
                sid for sid, entry in self._sessions.items()
                if now - entry["last_access"] > SESSION_TIMEOUT
            ]
            for sid in expired:
                del self._sessions[sid]
