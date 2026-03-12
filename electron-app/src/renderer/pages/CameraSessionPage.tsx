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
  TrendingUp as TransitionIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { v4 as uuidv4 } from 'uuid';

// ── Types ─────────────────────────────────────────────────────────────────
interface FaceResult {
  emotion: string;
  confidence: number;
  box: { x: number; y: number; w: number; h: number } | null;
  raw_probs?: Record<string, number>;
  smoothed_probs?: Record<string, number>;
  smoothed_emotion?: string;
  smoothed_confidence?: number;
  transition_score?: number;
  transition_active?: boolean;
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
const SESSION_RESET_API = 'http://127.0.0.1:8082/session/reset';
const FRAME_INTERVAL_MS = 200; // send ~5 frames/sec to avoid overloading
const HISTORY_SIZE = 100;

// ── Component ─────────────────────────────────────────────────────────────
const CameraSessionPage: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectionLoopRef = useRef<number | null>(null);
  const sessionIdRef = useRef<string>('');
  const emotionHistoryRef = useRef<EmotionHistoryEntry[]>([]);

  const [isRecording, setIsRecording] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [sessionTime, setSessionTime] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);

  // Real-time detection state
  const [detectedEmotion, setDetectedEmotion] = useState('—');
  const [emotionConfidence, setEmotionConfidence] = useState(0);
  const [faceBoxes, setFaceBoxes] = useState<FaceResult[]>([]);
  const [transitionActive, setTransitionActive] = useState(false);

  // 100-frame averaged percentages
  const [emotionPercentages, setEmotionPercentages] = useState<Record<string, number>>(
    Object.fromEntries(CLASS_NAMES.map((c) => [c, 0]))
  );
  const [smoothedConfidence, setSmoothedConfidence] = useState(0);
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

  // ── 100-frame averaging ─────────────────────────────────────────────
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
    setSmoothedConfidence(Math.round((totalConf / history.length) * 100));
  }, []);

  // ── Detection loop ────────────────────────────────────────────────────
  const runDetection = useCallback(async () => {
    const frame = captureFrame();
    if (!frame) return;

    try {
      const resp = await fetch(DETECTION_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ frame, session_id: sessionIdRef.current }),
      });

      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      setBackendUp(true);

      const data: { faces: FaceResult[] } = await resp.json();
      setFaceBoxes(data.faces.filter((f) => f.box !== null));

      if (data.faces.length > 0) {
        const best = data.faces.reduce((a, b) =>
          (a.smoothed_confidence ?? a.confidence) > (b.smoothed_confidence ?? b.confidence) ? a : b
        );

        // Use smoothed values from PID controller
        const emotion = best.smoothed_emotion ?? best.emotion;
        const confidence = best.smoothed_confidence ?? best.confidence;

        setDetectedEmotion(emotion);
        setEmotionConfidence(Math.round(confidence * 100));
        setSmoothedConfidence(Math.round(confidence * 100));
        setTransitionActive(best.transition_active ?? false);
        setTotalDetections((p) => p + 1);

        // Push to history buffer for distribution bars
        const history = emotionHistoryRef.current;
        history.push({ emotion, confidence });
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
      // Generate new session ID and reset state
      sessionIdRef.current = uuidv4();
      emotionHistoryRef.current = [];
      setSessionTime(0);
      setTotalDetections(0);
      setDetectedEmotion('—');
      setEmotionConfidence(0);
      setSmoothedConfidence(0);
      setTransitionActive(false);
      setEmotionPercentages(Object.fromEntries(CLASS_NAMES.map((c) => [c, 0])));
    } else {
      // Stop: reset server-side PID session
      if (sessionIdRef.current) {
        fetch(SESSION_RESET_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ session_id: sessionIdRef.current }),
        }).catch(() => {});
      }
    }
    setIsRecording(!isRecording);
  };

  const handleReset = () => {
    emotionHistoryRef.current = [];
    setEmotionPercentages(Object.fromEntries(CLASS_NAMES.map((c) => [c, 0])));
    setSmoothedConfidence(0);
    setTotalDetections(0);
    // Reset server-side PID
    if (sessionIdRef.current) {
      fetch(SESSION_RESET_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionIdRef.current }),
      }).catch(() => {});
      sessionIdRef.current = uuidv4();
    }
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
                {transitionActive && (
                  <Chip
                    icon={<TransitionIcon />}
                    label="Emotion Transition"
                    color="warning"
                    size="small"
                    sx={{ fontWeight: 600 }}
                  />
                )}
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
                    if (!video || !face.box) return null;
                    const scaleX = video.clientWidth / 320;
                    const scaleY = video.clientHeight / 240;
                    const displayEmotion = face.smoothed_emotion ?? face.emotion;
                    const displayConf = face.smoothed_confidence ?? face.confidence;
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
                          border: `2px solid ${getEmotionColor(displayEmotion)}`,
                          borderRadius: 1,
                          pointerEvents: 'none',
                        }}
                      >
                        <Typography
                          sx={{
                            position: 'absolute',
                            top: -24,
                            left: 0,
                            backgroundColor: getEmotionColor(displayEmotion),
                            color: '#fff',
                            px: 1,
                            py: 0.25,
                            fontSize: 12,
                            fontWeight: 700,
                            borderRadius: 0.5,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {displayEmotion} {Math.round(displayConf * 100)}%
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

                {/* Smoothed emotion distribution from PID */}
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
                      Smoothed Confidence: <strong>{smoothedConfidence}%</strong>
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
