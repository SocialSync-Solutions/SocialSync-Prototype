import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  Card,
  Grid,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  VideocamOff as CameraOffIcon,
  Videocam as CameraOnIcon,
  MicOff as MicOffIcon,
  Mic as MicOnIcon,
  Stop as StopIcon,
  PlayArrow as PlayIcon,
  Home as HomeIcon,
  Refresh as RefreshIcon,
  Psychology as EmotionIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

// ── Types ─────────────────────────────────────────────────────────────────
interface FaceResult {
  emotion: string;
  confidence: number;
  box: { x: number; y: number; w: number; h: number };
}

interface EmotionHistoryEntry {
  emotion: string;
  confidence: number;
}

// Must match the 4 model classes
const CLASS_NAMES = ['Annoyed', 'Happiness', 'Sad', 'Upset'] as const;

const EMOTION_COLORS: Record<string, string> = {
  Annoyed: '#FFC107',
  Happiness: '#2ECC71',
  Sad: '#3498DB',
  Upset: '#E74C3C',
};

const DETECTION_API = 'http://127.0.0.1:8082/detect';
const FRAME_INTERVAL_MS = 200; // send ~5 frames/sec to avoid overloading
const HISTORY_SIZE = 100;

// ── Component ─────────────────────────────────────────────────────────────
const CameraSessionPage: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const emotionHistoryRef = useRef<EmotionHistoryEntry[]>([]);
  const detectionLoopRef = useRef<number | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [sessionTime, setSessionTime] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);

  // Real-time detection state (latest single frame)
  const [detectedEmotion, setDetectedEmotion] = useState('—');
  const [emotionConfidence, setEmotionConfidence] = useState(0);
  const [faceBoxes, setFaceBoxes] = useState<FaceResult[]>([]);

  // 100-frame averaged percentages
  const [emotionPercentages, setEmotionPercentages] = useState<Record<string, number>>(
    Object.fromEntries(CLASS_NAMES.map((c) => [c, 0]))
  );
  const [avgConfidence, setAvgConfidence] = useState(0);
  const [totalDetections, setTotalDetections] = useState(0);
  const [backendUp, setBackendUp] = useState(true);

  // ── Camera controls ───────────────────────────────────────────────────
  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  // Session timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => setSessionTime((p) => p + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setStream(mediaStream);
    } catch (error) {
      console.error('Error accessing camera:', error);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
  };

  const toggleCamera = () => {
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsCameraOn(videoTrack.enabled);
      }
    }
  };

  const toggleMic = () => {
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMicOn(audioTrack.enabled);
      }
    }
  };

  // ── Capture a frame as base64 JPEG ────────────────────────────────────
  const captureFrame = useCallback((): string | null => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return null;

    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, 320, 240);
    // return base64 without the data:image/jpeg;base64, prefix
    const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
    return dataUrl.split(',')[1];
  }, []);

  // ── 100-frame averaging (matches your Python deque logic) ─────────────
  const updateAverages = useCallback(() => {
    const history = emotionHistoryRef.current;
    if (history.length === 0) return;

    const counts: Record<string, number> = {};
    let totalConf = 0;
    for (const cls of CLASS_NAMES) counts[cls] = 0;

    for (const entry of history) {
      counts[entry.emotion] = (counts[entry.emotion] || 0) + entry.confidence;
      totalConf += entry.confidence;
    }

    const percentages: Record<string, number> = {};
    for (const cls of CLASS_NAMES) {
      percentages[cls] = totalConf > 0 ? Math.round((counts[cls] / totalConf) * 100) : 0;
    }

    setEmotionPercentages(percentages);
    setAvgConfidence(Math.round((totalConf / history.length) * 100));
  }, []);

  // ── Detection loop ────────────────────────────────────────────────────
  const runDetection = useCallback(async () => {
    const frame = captureFrame();
    if (!frame) return;

    try {
      const resp = await fetch(DETECTION_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ frame }),
      });

      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      setBackendUp(true);

      const data: { faces: FaceResult[] } = await resp.json();
      setFaceBoxes(data.faces);

      if (data.faces.length > 0) {
        // Use highest-confidence face
        const best = data.faces.reduce((a, b) => (a.confidence > b.confidence ? a : b));
        setDetectedEmotion(best.emotion);
        setEmotionConfidence(Math.round(best.confidence * 100));
        setTotalDetections((p) => p + 1);

        // Push to history (keep last HISTORY_SIZE)
        const history = emotionHistoryRef.current;
        history.push({ emotion: best.emotion, confidence: best.confidence });
        if (history.length > HISTORY_SIZE) history.shift();

        updateAverages();
      }
    } catch (err) {
      console.warn('Emotion detection request failed:', err);
      setBackendUp(false);
    }
  }, [captureFrame, updateAverages]);

  // Start / stop detection loop when recording toggles
  useEffect(() => {
    if (isRecording) {
      const loop = window.setInterval(runDetection, FRAME_INTERVAL_MS);
      detectionLoopRef.current = loop;
    } else if (detectionLoopRef.current !== null) {
      clearInterval(detectionLoopRef.current);
      detectionLoopRef.current = null;
    }
    return () => {
      if (detectionLoopRef.current !== null) clearInterval(detectionLoopRef.current);
    };
  }, [isRecording, runDetection]);

  // ── Session controls ──────────────────────────────────────────────────
  const handleStartStop = () => {
    if (!isRecording) {
      // Reset on start
      setSessionTime(0);
      setTotalDetections(0);
      setDetectedEmotion('—');
      setEmotionConfidence(0);
      emotionHistoryRef.current = [];
      setEmotionPercentages(Object.fromEntries(CLASS_NAMES.map((c) => [c, 0])));
      setAvgConfidence(0);
    }
    setIsRecording(!isRecording);
  };

  const handleReset = () => {
    emotionHistoryRef.current = [];
    setEmotionPercentages(Object.fromEntries(CLASS_NAMES.map((c) => [c, 0])));
    setAvgConfidence(0);
    setTotalDetections(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getEmotionColor = (emotion: string) => EMOTION_COLORS[emotion] || '#9E9E9E';

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #71B89A 0%, #5A9A7F 100%)',
        padding: 3,
      }}
    >
      {/* Hidden canvas for frame capture */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ maxWidth: 1400, margin: '0 auto' }}>
          <Paper
            elevation={10}
            sx={{
              padding: { xs: 3, sm: 4 },
              borderRadius: 3,
              backgroundColor: 'white',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#333' }}>
                Camera Working Session
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                {!backendUp && (
                  <Chip
                    label="AI Server Offline"
                    color="error"
                    size="small"
                    sx={{ fontWeight: 600 }}
                  />
                )}
                <Button
                  variant="outlined"
                  startIcon={<HomeIcon />}
                  onClick={() => navigate('/home')}
                  sx={{
                    borderColor: '#71B89A',
                    color: '#71B89A',
                    '&:hover': {
                      borderColor: '#5A9A7F',
                      backgroundColor: 'rgba(113, 184, 154, 0.1)',
                    },
                  }}
                >
                  End Session
                </Button>
              </Box>
            </Box>

            <Grid container spacing={3}>
              {/* ── Video Feed ─────────────────────────────────────── */}
              <Grid item xs={12} md={8}>
                <Card sx={{ position: 'relative', backgroundColor: '#000' }}>
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    style={{
                      width: '100%',
                      height: '500px',
                      objectFit: 'cover',
                      transform: 'scaleX(-1)',
                    }}
                  />

                  {isRecording && (
                    <Chip
                      label={`Recording ${formatTime(sessionTime)}`}
                      sx={{
                        position: 'absolute',
                        top: 20,
                        right: 20,
                        backgroundColor: '#ff4444',
                        color: 'white',
                      }}
                    />
                  )}

                  {/* Face bounding box overlay */}
                  {faceBoxes.map((face, i) => {
                    const video = videoRef.current;
                    if (!video) return null;
                    const scaleX = video.clientWidth / 320;
                    const scaleY = video.clientHeight / 240;
                    return (
                      <Box
                        key={i}
                        sx={{
                          position: 'absolute',
                          // mirror the x coordinate to match scaleX(-1)
                          right: face.box.x * scaleX,
                          top: face.box.y * scaleY,
                          width: face.box.w * scaleX,
                          height: face.box.h * scaleY,
                          border: `2px solid ${getEmotionColor(face.emotion)}`,
                          borderRadius: 1,
                          pointerEvents: 'none',
                        }}
                      >
                        <Typography
                          sx={{
                            position: 'absolute',
                            top: -24,
                            left: 0,
                            backgroundColor: getEmotionColor(face.emotion),
                            color: '#fff',
                            px: 1,
                            py: 0.25,
                            fontSize: 12,
                            fontWeight: 700,
                            borderRadius: 0.5,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {face.emotion} {Math.round(face.confidence * 100)}%
                        </Typography>
                      </Box>
                    );
                  })}

                  {/* Controls bar */}
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)',
                      p: 2,
                      display: 'flex',
                      justifyContent: 'center',
                      gap: 2,
                    }}
                  >
                    <IconButton
                      onClick={toggleCamera}
                      sx={{
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        color: 'white',
                        '&:hover': { backgroundColor: 'rgba(255,255,255,0.3)' },
                      }}
                    >
                      {isCameraOn ? <CameraOnIcon /> : <CameraOffIcon />}
                    </IconButton>

                    <Button
                      variant="contained"
                      size="large"
                      onClick={handleStartStop}
                      startIcon={isRecording ? <StopIcon /> : <PlayIcon />}
                      sx={{
                        px: 4,
                        backgroundColor: isRecording ? '#ff4444' : '#71B89A',
                        '&:hover': {
                          backgroundColor: isRecording ? '#cc0000' : '#5A9A7F',
                        },
                      }}
                    >
                      {isRecording ? 'Stop' : 'Start'} Session
                    </Button>

                    <IconButton
                      onClick={toggleMic}
                      sx={{
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        color: 'white',
                        '&:hover': { backgroundColor: 'rgba(255,255,255,0.3)' },
                      }}
                    >
                      {isMicOn ? <MicOnIcon /> : <MicOffIcon />}
                    </IconButton>
                  </Box>
                </Card>
              </Grid>

              {/* ── Side Panel ─────────────────────────────────────── */}
              <Grid item xs={12} md={4}>
                {/* Current detected emotion */}
                <Card sx={{ p: 3, mb: 3 }}>
                  <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    Current Emotion
                  </Typography>

                  <Box sx={{ textAlign: 'center', mb: 2 }}>
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        margin: '0 auto 1rem',
                        borderRadius: '50%',
                        backgroundColor: `${getEmotionColor(detectedEmotion)}20`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <EmotionIcon sx={{ fontSize: 40, color: getEmotionColor(detectedEmotion) }} />
                    </Box>

                    <Typography variant="h5" sx={{ fontWeight: 700, color: getEmotionColor(detectedEmotion) }}>
                      {detectedEmotion}
                    </Typography>

                    <Box sx={{ mt: 1 }}>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                        Confidence: {emotionConfidence}%
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={emotionConfidence}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: '#e0e0e0',
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: getEmotionColor(detectedEmotion),
                          },
                        }}
                      />
                    </Box>
                  </Box>
                </Card>

                {/* 100-frame averaged emotion distribution */}
                <Card sx={{ p: 3, mb: 3 }}>
                  <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    Emotion Distribution
                    <Typography variant="caption" sx={{ ml: 1, color: 'text.secondary' }}>
                      (last {HISTORY_SIZE} frames)
                    </Typography>
                  </Typography>

                  {CLASS_NAMES.map((cls) => (
                    <Box key={cls} sx={{ mb: 1.5 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: EMOTION_COLORS[cls] }}>
                          {cls}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {emotionPercentages[cls]}%
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={emotionPercentages[cls]}
                        sx={{
                          height: 10,
                          borderRadius: 5,
                          backgroundColor: '#e0e0e0',
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: EMOTION_COLORS[cls],
                            borderRadius: 5,
                          },
                        }}
                      />
                    </Box>
                  ))}

                  <Box sx={{ mt: 2, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      Average Confidence: <strong>{avgConfidence}%</strong>
                    </Typography>
                  </Box>
                </Card>

                {/* Session stats */}
                <Card sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    Session Statistics
                  </Typography>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box>
                      <Typography variant="body2" color="text.secondary">Duration</Typography>
                      <Typography variant="h6">{formatTime(sessionTime)}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="body2" color="text.secondary">Total Detections</Typography>
                      <Typography variant="h6">{totalDetections}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="body2" color="text.secondary">Frames in Buffer</Typography>
                      <Typography variant="h6">
                        {emotionHistoryRef.current.length} / {HISTORY_SIZE}
                      </Typography>
                    </Box>
                  </Box>

                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    onClick={handleReset}
                    sx={{
                      mt: 3,
                      borderColor: '#71B89A',
                      color: '#71B89A',
                      '&:hover': {
                        borderColor: '#5A9A7F',
                        backgroundColor: 'rgba(113, 184, 154, 0.1)',
                      },
                    }}
                  >
                    Reset Statistics
                  </Button>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Box>
      </motion.div>
    </Box>
  );
};

export default CameraSessionPage;
