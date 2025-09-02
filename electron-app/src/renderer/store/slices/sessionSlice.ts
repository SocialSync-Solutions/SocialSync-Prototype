import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Session {
  id: string;
  patientId: string;
  practitionerId: string;
  date: string;
  duration: number;
  notes: string;
  emotionData?: EmotionRecord[];
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
}

interface EmotionRecord {
  timestamp: number;
  emotion: string;
  confidence: number;
}

interface SessionState {
  sessions: Session[];
  currentSession: Session | null;
  isRecording: boolean;
  sessionTimer: number;
}

const initialState: SessionState = {
  sessions: [],
  currentSession: null,
  isRecording: false,
  sessionTimer: 0,
};

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    setSessions: (state, action: PayloadAction<Session[]>) => {
      state.sessions = action.payload;
    },
    startSession: (state, action: PayloadAction<Session>) => {
      state.currentSession = action.payload;
      state.isRecording = true;
      state.sessionTimer = 0;
    },
    endSession: (state) => {
      if (state.currentSession) {
        state.currentSession.status = 'completed';
        state.sessions.push(state.currentSession);
      }
      state.currentSession = null;
      state.isRecording = false;
      state.sessionTimer = 0;
    },
    updateSessionTimer: (state, action: PayloadAction<number>) => {
      state.sessionTimer = action.payload;
    },
    addEmotionRecord: (state, action: PayloadAction<EmotionRecord>) => {
      if (state.currentSession) {
        if (!state.currentSession.emotionData) {
          state.currentSession.emotionData = [];
        }
        state.currentSession.emotionData.push(action.payload);
      }
    },
    updateSessionNotes: (state, action: PayloadAction<string>) => {
      if (state.currentSession) {
        state.currentSession.notes = action.payload;
      }
    },
  },
});

export const {
  setSessions,
  startSession,
  endSession,
  updateSessionTimer,
  addEmotionRecord,
  updateSessionNotes,
} = sessionSlice.actions;

export default sessionSlice.reducer;