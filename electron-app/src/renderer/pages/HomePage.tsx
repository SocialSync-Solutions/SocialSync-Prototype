import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
} from '@mui/material';
import {
  PlayCircleOutline as StartIcon,
  History as HistoryIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Psychology as EmotionIcon,
  VideoCameraFront as CameraIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { logout } from '../store/slices/authSlice';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const quickActions = [
    {
      title: 'Start Session',
      description: 'Begin a new emotion detection session',
      icon: <StartIcon sx={{ fontSize: 40 }} />,
      color: '#4CAF50',
      action: () => navigate('/pre-session'),
    },
    {
      title: 'Camera Session',
      description: 'Start camera-based interaction',
      icon: <CameraIcon sx={{ fontSize: 40 }} />,
      color: '#2196F3',
      action: () => navigate('/camera-session'),
    },
    {
      title: 'Emotion Practice',
      description: 'Practice recognizing emotions',
      icon: <EmotionIcon sx={{ fontSize: 40 }} />,
      color: '#FF9800',
      action: () => navigate('/emotion-detection'),
    },
    {
      title: 'Session History',
      description: 'View your past sessions',
      icon: <HistoryIcon sx={{ fontSize: 40 }} />,
      color: '#9C27B0',
      action: () => navigate('/session-history'),
    },
  ];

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
        <Box
          sx={{
            maxWidth: 1200,
            margin: '0 auto',
          }}
        >
          <Paper
            elevation={10}
            sx={{
              padding: { xs: 3, sm: 4, md: 5 },
              borderRadius: 3,
              backgroundColor: 'rgba(255, 255, 255, 0.98)',
              mb: 3,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 4,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <Avatar
                  sx={{
                    width: 80,
                    height: 80,
                    backgroundColor: '#71B89A',
                    fontSize: '2rem',
                  }}
                >
                  {user?.firstName?.[0] || 'U'}
                </Avatar>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#333' }}>
                    Welcome back, {user?.firstName || 'User'}!
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Ready for today's session?
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  startIcon={<SettingsIcon />}
                  onClick={() => navigate('/settings')}
                  sx={{
                    borderColor: '#71B89A',
                    color: '#71B89A',
                    '&:hover': {
                      borderColor: '#5A9A7F',
                      backgroundColor: 'rgba(113, 184, 154, 0.1)',
                    },
                  }}
                >
                  Settings
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<LogoutIcon />}
                  onClick={handleLogout}
                  sx={{
                    borderColor: '#ff5252',
                    color: '#ff5252',
                    '&:hover': {
                      borderColor: '#d32f2f',
                      backgroundColor: 'rgba(255, 82, 82, 0.1)',
                    },
                  }}
                >
                  Logout
                </Button>
              </Box>
            </Box>

            <Grid container spacing={3}>
              {quickActions.map((action, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card
                      sx={{
                        height: '100%',
                        cursor: 'pointer',
                        transition: 'all 0.3s',
                        '&:hover': {
                          boxShadow: 6,
                        },
                      }}
                      onClick={action.action}
                    >
                      <CardContent
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          textAlign: 'center',
                          p: 3,
                        }}
                      >
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: '50%',
                            backgroundColor: `${action.color}20`,
                            color: action.color,
                            mb: 2,
                          }}
                        >
                          {action.icon}
                        </Box>
                        <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                          {action.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {action.description}
                        </Typography>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </Grid>

            <Box sx={{ mt: 4, p: 3, backgroundColor: '#f5f5f5', borderRadius: 2 }}>
              <Typography variant="h6" sx={{ mb: 2, color: '#71B89A' }}>
                Today's Progress
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ color: '#71B89A', fontWeight: 700 }}>
                      3
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Sessions Completed
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ color: '#FF9800', fontWeight: 700 }}>
                      85%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Accuracy Rate
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ color: '#2196F3', fontWeight: 700 }}>
                      45m
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Time
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Box>
      </motion.div>
    </Box>
  );
};

export default HomePage;