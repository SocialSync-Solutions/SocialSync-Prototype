import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface EmotionState {
  currentEmotion: string | null;
  confidence: number;
  isDetecting: boolean;
  detectionData: any;
  emotionHistory: Array<{
    emotion: string;
    confidence: number;
    timestamp: number;
  }>;
  cameraPermission: boolean;
  modelLoaded: boolean;
}

const initialState: EmotionState = {
  currentEmotion: null,
  confidence: 0,
  isDetecting: false,
  detectionData: null,
  emotionHistory: [],
  cameraPermission: false,
  modelLoaded: false,
};

const emotionSlice = createSlice({
  name: 'emotion',
  initialState,
  reducers: {
    setCurrentEmotion: (state, action: PayloadAction<{ emotion: string; confidence: number }>) => {
      state.currentEmotion = action.payload.emotion;
      state.confidence = action.payload.confidence;
      state.emotionHistory.push({
        emotion: action.payload.emotion,
        confidence: action.payload.confidence,
        timestamp: Date.now(),
      });
    },
    startDetection: (state) => {
      state.isDetecting = true;
    },
    stopDetection: (state) => {
      state.isDetecting = false;
    },
    setDetectionData: (state, action: PayloadAction<any>) => {
      state.detectionData = action.payload;
    },
    setCameraPermission: (state, action: PayloadAction<boolean>) => {
      state.cameraPermission = action.payload;
    },
    setModelLoaded: (state, action: PayloadAction<boolean>) => {
      state.modelLoaded = action.payload;
    },
    clearEmotionHistory: (state) => {
      state.emotionHistory = [];
    },
  },
});

export const {
  setCurrentEmotion,
  startDetection,
  stopDetection,
  setDetectionData,
  setCameraPermission,
  setModelLoaded,
  clearEmotionHistory,
} = emotionSlice.actions;

export default emotionSlice.reducer;