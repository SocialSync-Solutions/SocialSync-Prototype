import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Slider,
  Button,
  Switch,
  FormControlLabel,
  Grid,
  Divider,
} from '@mui/material';
import {
  VolumeUp as VolumeIcon,
  Visibility as VisualIcon,
  Speed as SpeedIcon,
  Contrast as ContrastIcon,
  ArrowBack as BackIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigation } from '../contexts/NavigationContext';

const VocalVisualSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { goBack } = useNavigation();
  
  const [settings, setSettings] = useState({
    volume: 70,
    speechRate: 50,
    visualContrast: 50,
    fontSize: 16,
    enableSubtitles: true,
    enableVisualCues: true,
    enableAudioFeedback: true,
    reducedMotion: false,
  });

  const handleSliderChange = (name: string) => (event: Event, value: number | number[]) => {
    setSettings({ ...settings, [name]: value as number });
  };

  const handleSwitchChange = (name: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setSettings({ ...settings, [name]: event.target.checked });
  };

  const handleSave = () => {
    navigate('/home');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #71B89A 0%, #5A9A7F 100%)',
        padding: 3,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Paper
          elevation={10}
          sx={{
            padding: { xs: 4, sm: 5, md: 6 },
            borderRadius: 3,
            maxWidth: 700,
            width: '100%',
            backgroundColor: 'rgba(255, 255, 255, 0.98)',
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                color: '#71B89A',
                mb: 1,
              }}
            >
              Vocal & Visual Settings
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Customize your experience
            </Typography>
          </Box>

          <Grid container spacing={4}>
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ mb: 3, color: '#71B89A' }}>
                Audio Settings
              </Typography>
              
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <VolumeIcon sx={{ mr: 2, color: '#71B89A' }} />
                  <Typography>Volume: {settings.volume}%</Typography>
                </Box>
                <Slider
                  value={settings.volume}
                  onChange={handleSliderChange('volume')}
                  valueLabelDisplay="auto"
                  sx={{ color: '#71B89A' }}
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <SpeedIcon sx={{ mr: 2, color: '#71B89A' }} />
                  <Typography>Speech Rate: {settings.speechRate}%</Typography>
                </Box>
                <Slider
                  value={settings.speechRate}
                  onChange={handleSliderChange('speechRate')}
                  valueLabelDisplay="auto"
                  sx={{ color: '#71B89A' }}
                />
              </Box>

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.enableAudioFeedback}
                    onChange={handleSwitchChange('enableAudioFeedback')}
                    sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                  />
                }
                label="Enable Audio Feedback"
                sx={{ mb: 2 }}
              />
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" sx={{ mb: 3, color: '#71B89A' }}>
                Visual Settings
              </Typography>
              
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <ContrastIcon sx={{ mr: 2, color: '#71B89A' }} />
                  <Typography>Contrast: {settings.visualContrast}%</Typography>
                </Box>
                <Slider
                  value={settings.visualContrast}
                  onChange={handleSliderChange('visualContrast')}
                  valueLabelDisplay="auto"
                  sx={{ color: '#71B89A' }}
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <VisualIcon sx={{ mr: 2, color: '#71B89A' }} />
                  <Typography>Font Size: {settings.fontSize}px</Typography>
                </Box>
                <Slider
                  value={settings.fontSize}
                  min={12}
                  max={24}
                  onChange={handleSliderChange('fontSize')}
                  valueLabelDisplay="auto"
                  sx={{ color: '#71B89A' }}
                />
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.enableSubtitles}
                      onChange={handleSwitchChange('enableSubtitles')}
                      sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                    />
                  }
                  label="Enable Subtitles"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.enableVisualCues}
                      onChange={handleSwitchChange('enableVisualCues')}
                      sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                    />
                  }
                  label="Enable Visual Cues"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.reducedMotion}
                      onChange={handleSwitchChange('reducedMotion')}
                      sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                    />
                  }
                  label="Reduce Motion"
                />
              </Box>
            </Grid>
          </Grid>

          <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="outlined"
              size="large"
              onClick={goBack}
              startIcon={<BackIcon />}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 600,
                borderColor: '#71B89A',
                color: '#71B89A',
                '&:hover': {
                  borderColor: '#5A9A7F',
                  backgroundColor: 'rgba(113, 184, 154, 0.1)',
                },
              }}
            >
              Back
            </Button>
            <Button
              variant="contained"
              size="large"
              onClick={handleSave}
              startIcon={<SaveIcon />}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 600,
                backgroundColor: '#71B89A',
                '&:hover': {
                  backgroundColor: '#5A9A7F',
                },
              }}
            >
              Save & Continue
            </Button>
          </Box>
        </Paper>
      </motion.div>
    </Box>
  );
};

export default VocalVisualSettingsPage;