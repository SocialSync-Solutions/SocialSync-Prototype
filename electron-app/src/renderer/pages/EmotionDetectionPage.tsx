import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Card,
  CardContent,
  IconButton,
  Chip,
  LinearProgress,
  Slider,
  FormControlLabel,
  Switch,
} from '@mui/material';
import {
  VideocamOff as CameraOffIcon,
  Videocam as CameraOnIcon,
  PhotoCamera as PhotoIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  EmojiEmotions as HappyIcon,
  SentimentDissatisfied as SadIcon,
  SentimentNeutral as NeutralIcon,
  MoodBad as AngryIcon,
  Psychology as SurprisedIcon,
  TrendingUp as TransitionIcon,
} from '@mui/icons-material';
import { Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
} from 'chart.js';
import { v4 as uuidv4 } from 'uuid';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title
);

// ── Constants matching the trained model ──────────────────────────────────
const CLASS_NAMES = ['Annoyed', 'Happiness', 'Sad', 'Upset'] as const;
const DETECTION_API = 'http://127.0.0.1:8082/detect';
const SESSION_RESET_API = 'http://127.0.0.1:8082/session/reset';
const SESSION_CONFIG_API = 'http://127.0.0.1:8082/session/config';
const FRAME_INTERVAL_MS = 200; // ~5 fps
const HISTORY_SIZE = 100;

const emotionColors: Record<string, string> = {
  Annoyed: '#FFC107',
  Happiness: '#2ECC71',
  Sad: '#3498DB',
  Upset: '#E74C3C',
};

const emotionIcons: Record<string, React.ReactElement> = {
  Happiness: <HappyIcon />,
  Sad: <SadIcon />,
  Annoyed: <AngryIcon />,
  Upset: <SurprisedIcon />,
};

interface EmotionData {
  emotion: string;
  confidence: number;
  timestamp: Date;
  transitionScore?: number;
}

interface EmotionHistoryEntry {
  emotion: string;
  confidence: number;
}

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
  predicted_probs?: Record<string, number>;
  predicted_emotion?: string;
  predicted_confidence?: number;
}

// Map sensitivity slider (0-100) to Kp (0.05-0.8)
const sensitivityToKp = (sensitivity: number): number => {
  return 0.05 + (sensitivity / 100) * 0.75;
};

const EmotionDetectionPage: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectionLoopRef = useRef<number | null>(null);
  const sessionIdRef = useRef<string>('');
  const emotionBufferRef = useRef<EmotionHistoryEntry[]>([]);

  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isPracticeMode, setIsPracticeMode] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<EmotionData>({
    emotion: '—',
    confidence: 0,
    timestamp: new Date(),
  });
  const [targetEmotion, setTargetEmotion] = useState('Happiness');
  const [emotionHistory, setEmotionHistory] = useState<EmotionData[]>([]);
  const [sensitivity, setSensitivity] = useState(50);
  const [showCalibration, setShowCalibration] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [backendUp, setBackendUp] = useState(true);
  const [transitionActive, setTransitionActive] = useState(false);
  const [predictedProbs, setPredictedProbs] = useState<Record<string, number>>(
    Object.fromEntries(CLASS_NAMES.map((c) => [c, 0]))
  );
  const [predictedEmotion, setPredictedEmotion] = useState('—');

  // Smoothed percentages from server-side PID
  const [emotionPercentages, setEmotionPercentages] = useState<Record<string, number>>(
    Object.fromEntries(CLASS_NAMES.map((c) => [c, 0]))
  );

  useEffect(() => {
    if (isCameraOn) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isCameraOn]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false,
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
      setStream(null);
    }
    // Stop detection loop when camera turns off
    if (detectionLoopRef.current !== null) {
      clearInterval(detectionLoopRef.current);
      detectionLoopRef.current = null;
    }
    setIsDetecting(false);
  };

  // ── Frame capture ─────────────────────────────────────────────────────
  const captureFrame = useCallback((): string | null => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return null;
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, 320, 240);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
    return dataUrl.split(',')[1];
  }, []);

  // ── 100-frame averaging ───────────────────────────────────────────────
  const updateAverages = useCallback(() => {
    const buffer = emotionBufferRef.current;
    if (buffer.length === 0) return;

    const counts: Record<string, number> = {};
    let totalConf = 0;
    for (const cls of CLASS_NAMES) counts[cls] = 0;

    for (const entry of buffer) {
      counts[entry.emotion] = (counts[entry.emotion] || 0) + entry.confidence;
      totalConf += entry.confidence;
    }

    const percentages: Record<string, number> = {};
    for (const cls of CLASS_NAMES) {
      percentages[cls] = totalConf > 0 ? Math.round((counts[cls] / totalConf) * 100) : 0;
    }
    setEmotionPercentages(percentages);
  }, []);

  // ── Real AI detection with PID smoothing ────────────────────────────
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

      if (data.faces.length > 0) {
        const best = data.faces.reduce((a, b) =>
          (a.smoothed_confidence ?? a.confidence) > (b.smoothed_confidence ?? b.confidence) ? a : b
        );

        const emotion = best.smoothed_emotion ?? best.emotion;
        const confidence = Math.round((best.smoothed_confidence ?? best.confidence) * 100);

        const newData: EmotionData = {
          emotion,
          confidence,
          timestamp: new Date(),
          transitionScore: best.transition_score,
        };
        setCurrentEmotion(newData);
        setEmotionHistory((prev) => [...prev.slice(-(HISTORY_SIZE - 1)), newData]);
        setTransitionActive(best.transition_active ?? false);

        // Push to 100-frame buffer for distribution bars
        const buffer = emotionBufferRef.current;
        buffer.push({ emotion, confidence: (best.smoothed_confidence ?? best.confidence) });
        if (buffer.length > HISTORY_SIZE) buffer.shift();
        updateAverages();

        // Store PID prediction for next emotion
        const pProbs = best.predicted_probs ?? best.smoothed_probs ?? best.raw_probs;
        if (pProbs) {
          setPredictedProbs(pProbs);
          setPredictedEmotion(best.predicted_emotion ?? best.smoothed_emotion ?? best.emotion);
        }
      }
    } catch (err) {
      console.warn('Emotion detection request failed:', err);
      setBackendUp(false);
    }
  }, [captureFrame, updateAverages]);

  // Start / stop detection loop
  useEffect(() => {
    if (isDetecting && isCameraOn) {
      const loop = window.setInterval(runDetection, FRAME_INTERVAL_MS);
      detectionLoopRef.current = loop;
    } else if (detectionLoopRef.current !== null) {
      clearInterval(detectionLoopRef.current);
      detectionLoopRef.current = null;
    }
    return () => {
      if (detectionLoopRef.current !== null) clearInterval(detectionLoopRef.current);
    };
  }, [isDetecting, isCameraOn, runDetection]);

  const handleToggleDetection = () => {
    if (!isDetecting) {
      // Generate new session ID and reset
      sessionIdRef.current = uuidv4();
      setEmotionHistory([]);
      emotionBufferRef.current = [];
      setEmotionPercentages(Object.fromEntries(CLASS_NAMES.map((c) => [c, 0])));
      setPredictedProbs(Object.fromEntries(CLASS_NAMES.map((c) => [c, 0])));
      setPredictedEmotion('—');
      setTransitionActive(false);
      // Apply current sensitivity to new session after a short delay
      setTimeout(() => {
        if (sessionIdRef.current) {
          fetch(SESSION_CONFIG_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              session_id: sessionIdRef.current,
              kp: sensitivityToKp(sensitivity),
            }),
          }).catch(() => {});
        }
      }, 500);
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
    setIsDetecting(!isDetecting);
  };

  // Wire sensitivity slider to PID config
  const handleSensitivityChange = (_: Event, value: number | number[]) => {
    const val = value as number;
    setSensitivity(val);
    if (sessionIdRef.current && isDetecting) {
      fetch(SESSION_CONFIG_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionIdRef.current,
          kp: sensitivityToKp(val),
        }),
      }).catch(() => {});
    }
  };

  const handlePractice = () => {
    setIsPracticeMode(!isPracticeMode);
    if (!isPracticeMode) {
      setTargetEmotion(CLASS_NAMES[Math.floor(Math.random() * CLASS_NAMES.length)]);
    }
  };

  const handleSnapshot = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        console.log('Snapshot taken:', dataUrl);
      }
    }
  };

  // ── Chart data ────────────────────────────────────────────────────────
  const pieData = {
    labels: [...CLASS_NAMES],
    datasets: [
      {
        data: CLASS_NAMES.map((c) => emotionPercentages[c]),
        backgroundColor: CLASS_NAMES.map((c) => emotionColors[c]),
        borderWidth: 1,
      },
    ],
  };

  const lineData = {
    labels: emotionHistory.slice(-30).map((_, i) => `${i + 1}`),
    datasets: [
      {
        label: 'Confidence',
        data: emotionHistory.slice(-30).map((d) => d.confidence),
        borderColor: '#71B89A',
        backgroundColor: 'rgba(113, 184, 154, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Transition Score',
        data: emotionHistory.slice(-30).map((d) => Math.round((d.transitionScore ?? 0) * 100)),
        borderColor: '#FFC107',
        backgroundColor: 'rgba(255, 193, 7, 0.1)',
        tension: 0.4,
        borderDash: [5, 5],
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
  };

  return (
    <Box>
      {/* Hidden canvas for frame capture */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: '#333' }}>
          Emotion Detection
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          {transitionActive && (
            <Chip
              icon={<TransitionIcon />}
              label="Transition"
              color="warning"
              size="small"
              sx={{ fontWeight: 600 }}
            />
          )}
          {!backendUp && (
            <Chip label="AI Server Offline — start server on port 8082" color="error" size="small" />
          )}
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Camera Feed */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ color: '#71B89A', fontWeight: 600 }}>
                Camera Feed
              </Typography>
              <Box>
                <IconButton onClick={() => setShowCalibration(!showCalibration)}>
                  <SettingsIcon />
                </IconButton>
                <IconButton onClick={() => setIsCameraOn(!isCameraOn)}>
                  {isCameraOn ? <CameraOnIcon /> : <CameraOffIcon />}
                </IconButton>
              </Box>
            </Box>

            <Card sx={{ position: 'relative', backgroundColor: '#000', mb: 2 }}>
              {!isCameraOn ? (
                <Box
                  sx={{
                    height: 360,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column',
                  }}
                >
                  <CameraOffIcon sx={{ fontSize: 60, color: '#666', mb: 2 }} />
                  <Typography variant="h6" color="#666">
                    Camera is off
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<CameraOnIcon />}
                    onClick={() => setIsCameraOn(true)}
                    sx={{
                      mt: 2,
                      backgroundColor: '#71B89A',
                      '&:hover': { backgroundColor: '#5A9A7F' },
                    }}
                  >
                    Turn On Camera
                  </Button>
                </Box>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    style={{
                      width: '100%',
                      height: 360,
                      objectFit: 'cover',
                      transform: 'scaleX(-1)',
                    }}
                  />
                  {currentEmotion.emotion !== '—' && (
                    <Chip
                      label={`${currentEmotion.emotion} ${currentEmotion.confidence}%`}
                      sx={{
                        position: 'absolute',
                        top: 20,
                        right: 20,
                        backgroundColor: emotionColors[currentEmotion.emotion] || '#888',
                        color: 'white',
                        fontWeight: 'bold',
                      }}
                    />
                  )}
                  {isDetecting && (
                    <Chip
                      label="AI Active"
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: 20,
                        left: 20,
                        backgroundColor: '#4CAF50',
                        color: 'white',
                        fontWeight: 600,
                      }}
                    />
                  )}
                </>
              )}
            </Card>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<PhotoIcon />}
                onClick={handleSnapshot}
                disabled={!isCameraOn}
                fullWidth
              >
                Take Snapshot
              </Button>
              <Button
                variant="contained"
                startIcon={isDetecting ? <StopIcon /> : <PlayIcon />}
                onClick={handleToggleDetection}
                disabled={!isCameraOn}
                fullWidth
                sx={{
                  backgroundColor: isDetecting ? '#f44336' : '#71B89A',
                  '&:hover': {
                    backgroundColor: isDetecting ? '#d32f2f' : '#5A9A7F',
                  },
                }}
              >
                {isDetecting ? 'Stop Detection' : 'Start Detection'}
              </Button>
            </Box>

            {/* PID Next-Emotion Prediction */}
            {isDetecting && (
              <Card sx={{ mt: 2, backgroundColor: '#f5f5f5' }}>
                <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#555' }}>
                      Predicted Next Emotion
                    </Typography>
                    {predictedEmotion !== '—' && (
                      <Chip
                        label={predictedEmotion}
                        size="small"
                        sx={{
                          backgroundColor: emotionColors[predictedEmotion] || '#888',
                          color: 'white',
                          fontWeight: 700,
                        }}
                      />
                    )}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {CLASS_NAMES.map((cls) => {
                      const val = predictedProbs[cls] ?? 0;
                      const isTop = cls === predictedEmotion;
                      return (
                        <Box
                          key={cls}
                          sx={{
                            flex: 1,
                            minWidth: 80,
                            textAlign: 'center',
                            p: 1,
                            borderRadius: 1,
                            backgroundColor: isTop ? `${emotionColors[cls]}20` : 'transparent',
                            border: isTop ? `1px solid ${emotionColors[cls]}` : '1px solid #e0e0e0',
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 600, color: emotionColors[cls], display: 'block' }}
                          >
                            {cls}
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: 'monospace' }}>
                            {(val * 100).toFixed(1)}%
                          </Typography>
                        </Box>
                      );
                    })}
                  </Box>
                </CardContent>
              </Card>
            )}

            {showCalibration && (
              <Box sx={{ mt: 3 }}>
                <Typography gutterBottom>Detection Sensitivity: {sensitivity}%</Typography>
                <Slider
                  value={sensitivity}
                  onChange={handleSensitivityChange}
                  valueLabelDisplay="auto"
                  sx={{ color: '#71B89A' }}
                />
                <Typography variant="caption" color="text.secondary">
                  Controls how reactive the smoothing is (Kp: {sensitivityToKp(sensitivity).toFixed(2)})
                </Typography>
                <FormControlLabel
                  control={<Switch sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }} />}
                  label="Auto-calibrate"
                />
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Current Detection + Emotion Distribution */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" sx={{ mb: 2, color: '#71B89A', fontWeight: 600 }}>
              Current Detection
            </Typography>

            <Card sx={{ backgroundColor: '#f5f5f5', mb: 3 }}>
              <CardContent>
                <Box sx={{ textAlign: 'center' }}>
                  <Box
                    sx={{
                      width: 100,
                      height: 100,
                      margin: '0 auto 1rem',
                      borderRadius: '50%',
                      backgroundColor: `${emotionColors[currentEmotion.emotion] || '#ccc'}30`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '3rem',
                      color: emotionColors[currentEmotion.emotion] || '#ccc',
                    }}
                  >
                    {emotionIcons[currentEmotion.emotion] || <NeutralIcon />}
                  </Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#333', mb: 1 }}>
                    {currentEmotion.emotion}
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={currentEmotion.confidence}
                    sx={{
                      height: 10,
                      borderRadius: 5,
                      backgroundColor: '#e0e0e0',
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: emotionColors[currentEmotion.emotion] || '#71B89A',
                      },
                    }}
                  />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Confidence: {currentEmotion.confidence}%
                  </Typography>
                </Box>
              </CardContent>
            </Card>

            {/* Emotion Distribution Bars (100-frame avg) */}
            <Card sx={{ backgroundColor: '#f5f5f5', mb: 3 }}>
              <CardContent>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                  Emotion Distribution
                  <Typography variant="caption" sx={{ ml: 1, color: 'text.secondary' }}>
                    (last {HISTORY_SIZE} frames)
                  </Typography>
                </Typography>
                {CLASS_NAMES.map((cls) => (
                  <Box key={cls} sx={{ mb: 1.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: emotionColors[cls] }}>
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
                          backgroundColor: emotionColors[cls],
                          borderRadius: 5,
                        },
                      }}
                    />
                  </Box>
                ))}
              </CardContent>
            </Card>

            {/* Practice Mode */}
            <Card sx={{ backgroundColor: isPracticeMode ? '#E8F5E9' : '#f5f5f5' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Practice Mode</Typography>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={handlePractice}
                    sx={{
                      backgroundColor: isPracticeMode ? '#f44336' : '#71B89A',
                      '&:hover': {
                        backgroundColor: isPracticeMode ? '#d32f2f' : '#5A9A7F',
                      },
                    }}
                  >
                    {isPracticeMode ? 'Stop Practice' : 'Start Practice'}
                  </Button>
                </Box>
                {isPracticeMode && (
                  <Box>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      Try to match this emotion:
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box
                        sx={{
                          width: 60,
                          height: 60,
                          borderRadius: '50%',
                          backgroundColor: emotionColors[targetEmotion],
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '2rem',
                          color: 'white',
                        }}
                      >
                        {emotionIcons[targetEmotion] || <NeutralIcon />}
                      </Box>
                      <Typography variant="h5" sx={{ fontWeight: 600 }}>
                        {targetEmotion}
                      </Typography>
                      {currentEmotion.emotion === targetEmotion && (
                        <Chip label="Matched!" color="success" />
                      )}
                    </Box>
                    <Button
                      variant="outlined"
                      startIcon={<RefreshIcon />}
                      onClick={() =>
                        setTargetEmotion(CLASS_NAMES[Math.floor(Math.random() * CLASS_NAMES.length)])
                      }
                      sx={{ mt: 2 }}
                    >
                      New Emotion
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Paper>
        </Grid>

        {/* Charts */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, color: '#71B89A', fontWeight: 600 }}>
              Emotion Distribution
            </Typography>
            <Box sx={{ height: 300 }}>
              <Pie data={pieData} options={chartOptions} />
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, color: '#71B89A', fontWeight: 600 }}>
              Confidence & Transition History
            </Typography>
            <Box sx={{ height: 300 }}>
              <Line data={lineData} options={chartOptions} />
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default EmotionDetectionPage;
