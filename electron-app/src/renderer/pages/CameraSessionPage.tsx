import React, { useState, useRef, useEffect } from 'react';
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

const CameraSessionPage: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [sessionTime, setSessionTime] = useState(0);
  const [detectedEmotion, setDetectedEmotion] = useState('Neutral');
  const [emotionConfidence, setEmotionConfidence] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setSessionTime(prev => prev + 1);
        simulateEmotionDetection();
      }, 1000);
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
      stream.getTracks().forEach(track => track.stop());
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

  const simulateEmotionDetection = () => {
    const emotions = ['Happy', 'Sad', 'Neutral', 'Surprised', 'Confused'];
    const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
    const randomConfidence = Math.floor(Math.random() * 30) + 70;
    setDetectedEmotion(randomEmotion);
    setEmotionConfidence(randomConfidence);
  };

  const handleStartStop = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      setSessionTime(0);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getEmotionColor = (emotion: string) => {
    const colors: { [key: string]: string } = {
      Happy: '#4CAF50',
      Sad: '#2196F3',
      Neutral: '#9E9E9E',
      Surprised: '#FF9800',
      Confused: '#9C27B0',
    };
    return colors[emotion] || '#9E9E9E';
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #71B89A 0%, #5A9A7F 100%)',
        padding: 3,
      }}
    >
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

            <Grid container spacing={3}>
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
                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                        color: 'white',
                        '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.3)' },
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
                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                        color: 'white',
                        '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.3)' },
                      }}
                    >
                      {isMicOn ? <MicOnIcon /> : <MicOffIcon />}
                    </IconButton>
                  </Box>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Card sx={{ p: 3, mb: 3 }}>
                  <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    Emotion Detection
                  </Typography>
                  
                  <Box sx={{ textAlign: 'center', mb: 3 }}>
                    <Box
                      sx={{
                        width: 100,
                        height: 100,
                        margin: '0 auto 2rem',
                        borderRadius: '50%',
                        backgroundColor: `${getEmotionColor(detectedEmotion)}20`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <EmotionIcon sx={{ fontSize: 50, color: getEmotionColor(detectedEmotion) }} />
                    </Box>
                    
                    <Typography variant="h5" sx={{ fontWeight: 700, color: getEmotionColor(detectedEmotion) }}>
                      {detectedEmotion}
                    </Typography>
                    
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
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

                <Card sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    Session Statistics
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Duration
                      </Typography>
                      <Typography variant="h6">
                        {formatTime(sessionTime)}
                      </Typography>
                    </Box>
                    
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Emotions Detected
                      </Typography>
                      <Typography variant="h6">
                        {Math.floor(sessionTime / 3)}
                      </Typography>
                    </Box>
                    
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Average Confidence
                      </Typography>
                      <Typography variant="h6">
                        {emotionConfidence}%
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<RefreshIcon />}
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