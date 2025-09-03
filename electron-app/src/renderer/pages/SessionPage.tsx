import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  IconButton,
  Autocomplete,
  Slider,
  TextareaAutosize,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Save as SaveIcon,
  Timer as TimerIcon,
  Person as PersonIcon,
  Psychology as BrainIcon,
  TrendingUp as ProgressIcon,
  Notes as NotesIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

interface Patient {
  id: string;
  name: string;
  email: string;
}

const SessionPage: React.FC = () => {
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [sessionType, setSessionType] = useState('emotion_recognition');
  const [difficulty, setDifficulty] = useState('medium');
  const [targetDuration, setTargetDuration] = useState(30);
  const [sessionStatus, setSessionStatus] = useState<'idle' | 'running' | 'paused' | 'completed'>('idle');
  const [sessionTime, setSessionTime] = useState(0);
  const [notes, setNotes] = useState('');
  const [emotionsDetected, setEmotionsDetected] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [engagement, setEngagement] = useState(0);

  const patients: Patient[] = [
    { id: 'P001', name: 'John Doe', email: 'john.doe@email.com' },
    { id: 'P002', name: 'Jane Smith', email: 'jane.smith@email.com' },
    { id: 'P003', name: 'Alice Johnson', email: 'alice.j@email.com' },
    { id: 'P004', name: 'Bob Williams', email: 'bob.w@email.com' },
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (sessionStatus === 'running') {
      interval = setInterval(() => {
        setSessionTime(prev => prev + 1);
        // Simulate stats updates
        if (Math.random() > 0.7) {
          setEmotionsDetected(prev => prev + 1);
          setAccuracy(Math.floor(Math.random() * 20) + 75);
          setEngagement(Math.floor(Math.random() * 30) + 60);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [sessionStatus]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    if (!selectedPatient) {
      alert('Please select a patient first');
      return;
    }
    setSessionStatus('running');
  };

  const handlePause = () => {
    setSessionStatus('paused');
  };

  const handleResume = () => {
    setSessionStatus('running');
  };

  const handleStop = () => {
    setSessionStatus('completed');
  };

  const handleReset = () => {
    setSessionStatus('idle');
    setSessionTime(0);
    setEmotionsDetected(0);
    setAccuracy(0);
    setEngagement(0);
    setNotes('');
  };

  const handleSave = () => {
    console.log('Saving session data:', {
      patient: selectedPatient,
      sessionType,
      difficulty,
      duration: sessionTime,
      emotionsDetected,
      accuracy,
      engagement,
      notes,
    });
    alert('Session saved successfully!');
  };

  const progress = (sessionTime / (targetDuration * 60)) * 100;

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600, color: '#333' }}>
        Session Management
      </Typography>

      <Grid container spacing={3}>
        {/* Left Panel - Configuration */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" sx={{ mb: 3, color: '#71B89A', fontWeight: 600 }}>
              Session Configuration
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Autocomplete
                options={patients}
                getOptionLabel={(option) => option.name}
                value={selectedPatient}
                onChange={(_, newValue) => setSelectedPatient(newValue)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Select Patient"
                    variant="outlined"
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <>
                          <PersonIcon sx={{ ml: 1, mr: -0.5, color: 'action.active' }} />
                          {params.InputProps.startAdornment}
                        </>
                      ),
                    }}
                  />
                )}
              />

              <FormControl fullWidth>
                <InputLabel>Session Type</InputLabel>
                <Select
                  value={sessionType}
                  label="Session Type"
                  onChange={(e) => setSessionType(e.target.value)}
                >
                  <MenuItem value="emotion_recognition">Emotion Recognition</MenuItem>
                  <MenuItem value="social_skills">Social Skills Training</MenuItem>
                  <MenuItem value="communication">Communication Practice</MenuItem>
                  <MenuItem value="behavioral">Behavioral Therapy</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Difficulty Level</InputLabel>
                <Select
                  value={difficulty}
                  label="Difficulty Level"
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  <MenuItem value="easy">Easy</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="hard">Hard</MenuItem>
                  <MenuItem value="adaptive">Adaptive</MenuItem>
                </Select>
              </FormControl>

              <Box>
                <Typography gutterBottom>
                  Target Duration: {targetDuration} minutes
                </Typography>
                <Slider
                  value={targetDuration}
                  onChange={(_, value) => setTargetDuration(value as number)}
                  min={5}
                  max={120}
                  step={5}
                  marks
                  valueLabelDisplay="auto"
                  sx={{ color: '#71B89A' }}
                />
              </Box>

              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {sessionStatus === 'idle' && (
                  <Button
                    variant="contained"
                    startIcon={<PlayIcon />}
                    onClick={handleStart}
                    fullWidth
                    sx={{
                      backgroundColor: '#71B89A',
                      '&:hover': { backgroundColor: '#5A9A7F' },
                    }}
                  >
                    Start Session
                  </Button>
                )}
                {sessionStatus === 'running' && (
                  <>
                    <Button
                      variant="contained"
                      startIcon={<PauseIcon />}
                      onClick={handlePause}
                      sx={{
                        flex: 1,
                        backgroundColor: '#FF9800',
                        '&:hover': { backgroundColor: '#F57C00' },
                      }}
                    >
                      Pause
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<StopIcon />}
                      onClick={handleStop}
                      sx={{
                        flex: 1,
                        backgroundColor: '#f44336',
                        '&:hover': { backgroundColor: '#d32f2f' },
                      }}
                    >
                      Stop
                    </Button>
                  </>
                )}
                {sessionStatus === 'paused' && (
                  <>
                    <Button
                      variant="contained"
                      startIcon={<PlayIcon />}
                      onClick={handleResume}
                      sx={{
                        flex: 1,
                        backgroundColor: '#71B89A',
                        '&:hover': { backgroundColor: '#5A9A7F' },
                      }}
                    >
                      Resume
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<StopIcon />}
                      onClick={handleStop}
                      sx={{
                        flex: 1,
                        backgroundColor: '#f44336',
                        '&:hover': { backgroundColor: '#d32f2f' },
                      }}
                    >
                      Stop
                    </Button>
                  </>
                )}
                {sessionStatus === 'completed' && (
                  <>
                    <Button
                      variant="contained"
                      startIcon={<SaveIcon />}
                      onClick={handleSave}
                      sx={{
                        flex: 1,
                        backgroundColor: '#4CAF50',
                        '&:hover': { backgroundColor: '#45a049' },
                      }}
                    >
                      Save
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={handleReset}
                      sx={{
                        flex: 1,
                        borderColor: '#71B89A',
                        color: '#71B89A',
                        '&:hover': {
                          borderColor: '#5A9A7F',
                          backgroundColor: 'rgba(113, 184, 154, 0.1)',
                        },
                      }}
                    >
                      New Session
                    </Button>
                  </>
                )}
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Middle Panel - Session Progress */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" sx={{ mb: 3, color: '#71B89A', fontWeight: 600 }}>
              Session Progress
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Timer Display */}
              <Card sx={{ backgroundColor: '#f5f5f5' }}>
                <CardContent>
                  <Box sx={{ textAlign: 'center' }}>
                    <TimerIcon sx={{ fontSize: 40, color: '#71B89A', mb: 1 }} />
                    <Typography variant="h3" sx={{ fontWeight: 700, color: '#333' }}>
                      {formatTime(sessionTime)}
                    </Typography>
                    <Chip
                      label={sessionStatus.toUpperCase()}
                      color={
                        sessionStatus === 'running' ? 'success' :
                        sessionStatus === 'paused' ? 'warning' :
                        sessionStatus === 'completed' ? 'info' : 'default'
                      }
                      sx={{ mt: 1 }}
                    />
                  </Box>
                </CardContent>
              </Card>

              {/* Progress Bar */}
              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Session Progress
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(progress, 100)}
                  sx={{
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: '#e0e0e0',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: '#71B89A',
                    },
                  }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                  {Math.round(progress)}% of target duration
                </Typography>
              </Box>

              {/* Live Stats */}
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Card sx={{ backgroundColor: '#E3F2FD' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <BrainIcon sx={{ color: '#2196F3' }} />
                          <Typography variant="body2">Emotions Detected</Typography>
                        </Box>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#2196F3' }}>
                          {emotionsDetected}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={6}>
                  <Card sx={{ backgroundColor: '#E8F5E9' }}>
                    <CardContent>
                      <Typography variant="body2" color="text.secondary">
                        Accuracy
                      </Typography>
                      <Typography variant="h5" sx={{ fontWeight: 700, color: '#4CAF50' }}>
                        {accuracy}%
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={6}>
                  <Card sx={{ backgroundColor: '#FFF3E0' }}>
                    <CardContent>
                      <Typography variant="body2" color="text.secondary">
                        Engagement
                      </Typography>
                      <Typography variant="h5" sx={{ fontWeight: 700, color: '#FF9800' }}>
                        {engagement}%
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {selectedPatient && (
                <Card sx={{ backgroundColor: '#f5f5f5' }}>
                  <CardContent>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Current Patient
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {selectedPatient.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedPatient.email}
                    </Typography>
                  </CardContent>
                </Card>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Right Panel - Notes & Actions */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" sx={{ mb: 3, color: '#71B89A', fontWeight: 600 }}>
              Session Notes
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, height: 'calc(100% - 40px)' }}>
              <TextField
                multiline
                rows={15}
                fullWidth
                placeholder="Enter session notes, observations, and important details..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                variant="outlined"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#fafafa',
                  },
                }}
              />

              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="outlined"
                  fullWidth
                  sx={{
                    borderColor: '#71B89A',
                    color: '#71B89A',
                    '&:hover': {
                      borderColor: '#5A9A7F',
                      backgroundColor: 'rgba(113, 184, 154, 0.1)',
                    },
                  }}
                >
                  Export Session
                </Button>
                <Button
                  variant="outlined"
                  fullWidth
                  sx={{
                    borderColor: '#71B89A',
                    color: '#71B89A',
                    '&:hover': {
                      borderColor: '#5A9A7F',
                      backgroundColor: 'rgba(113, 184, 154, 0.1)',
                    },
                  }}
                >
                  View History
                </Button>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SessionPage;