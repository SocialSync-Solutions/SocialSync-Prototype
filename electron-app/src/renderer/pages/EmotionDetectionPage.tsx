import React, { useState, useRef, useEffect } from 'react';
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
  CircularProgress,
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

interface EmotionData {
  emotion: string;
  confidence: number;
  timestamp: Date;
}

const EmotionDetectionPage: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isPracticeMode, setIsPracticeMode] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<EmotionData>({
    emotion: 'Neutral',
    confidence: 0,
    timestamp: new Date(),
  });
  const [targetEmotion, setTargetEmotion] = useState('Happy');
  const [emotionHistory, setEmotionHistory] = useState<EmotionData[]>([]);
  const [sensitivity, setSensitivity] = useState(50);
  const [showCalibration, setShowCalibration] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  const emotions = ['Happy', 'Sad', 'Angry', 'Surprised', 'Neutral', 'Fear', 'Disgust'];
  const emotionColors: { [key: string]: string } = {
    Happy: '#FFD700',
    Sad: '#87CEEB',
    Angry: '#FF6B6B',
    Surprised: '#FF69B4',
    Neutral: '#808080',
    Fear: '#9370DB',
    Disgust: '#90EE90',
  };

  const emotionIcons: { [key: string]: React.ReactElement } = {
    Happy: <HappyIcon />,
    Sad: <SadIcon />,
    Angry: <AngryIcon />,
    Surprised: <SurprisedIcon />,
    Neutral: <NeutralIcon />,
  };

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

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isCameraOn && !isPracticeMode) {
      interval = setInterval(() => {
        detectEmotion();
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isCameraOn, isPracticeMode]);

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
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const detectEmotion = () => {
    // Simulate emotion detection
    const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
    const randomConfidence = Math.floor(Math.random() * 30) + 70;
    const newEmotionData: EmotionData = {
      emotion: randomEmotion,
      confidence: randomConfidence,
      timestamp: new Date(),
    };
    setCurrentEmotion(newEmotionData);
    setEmotionHistory(prev => [...prev.slice(-29), newEmotionData]);
  };

  const handlePractice = () => {
    setIsPracticeMode(!isPracticeMode);
    if (!isPracticeMode) {
      setTargetEmotion(emotions[Math.floor(Math.random() * emotions.length)]);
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

  const getEmotionDistribution = () => {
    const distribution: { [key: string]: number } = {};
    emotions.forEach(emotion => {
      distribution[emotion] = 0;
    });
    emotionHistory.forEach(data => {
      if (distribution[data.emotion] !== undefined) {
        distribution[data.emotion]++;
      }
    });
    return distribution;
  };

  const pieData = {
    labels: emotions,
    datasets: [
      {
        data: Object.values(getEmotionDistribution()),
        backgroundColor: emotions.map(e => emotionColors[e]),
        borderWidth: 1,
      },
    ],
  };

  const lineData = {
    labels: emotionHistory.slice(-10).map((_, i) => `${i + 1}s`),
    datasets: [
      {
        label: 'Confidence',
        data: emotionHistory.slice(-10).map(d => d.confidence),
        borderColor: '#71B89A',
        backgroundColor: 'rgba(113, 184, 154, 0.1)',
        tension: 0.4,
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
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600, color: '#333' }}>
        Emotion Detection
      </Typography>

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
                  {currentEmotion.emotion && (
                    <Chip
                      label={`${currentEmotion.emotion} ${currentEmotion.confidence}%`}
                      sx={{
                        position: 'absolute',
                        top: 20,
                        right: 20,
                        backgroundColor: emotionColors[currentEmotion.emotion],
                        color: 'white',
                        fontWeight: 'bold',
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
                startIcon={isRecording ? <StopIcon /> : <PlayIcon />}
                onClick={() => setIsRecording(!isRecording)}
                disabled={!isCameraOn}
                fullWidth
                sx={{
                  backgroundColor: isRecording ? '#f44336' : '#71B89A',
                  '&:hover': {
                    backgroundColor: isRecording ? '#d32f2f' : '#5A9A7F',
                  },
                }}
              >
                {isRecording ? 'Stop Recording' : 'Start Recording'}
              </Button>
            </Box>

            {showCalibration && (
              <Box sx={{ mt: 3 }}>
                <Typography gutterBottom>Detection Sensitivity: {sensitivity}%</Typography>
                <Slider
                  value={sensitivity}
                  onChange={(_, value) => setSensitivity(value as number)}
                  valueLabelDisplay="auto"
                  sx={{ color: '#71B89A' }}
                />
                <FormControlLabel
                  control={<Switch sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }} />}
                  label="Auto-calibrate"
                />
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Current Detection */}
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
                      backgroundColor: emotionColors[currentEmotion.emotion] || '#ccc',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '3rem',
                      color: 'white',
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
                      onClick={() => setTargetEmotion(emotions[Math.floor(Math.random() * emotions.length)])}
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
              Confidence History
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