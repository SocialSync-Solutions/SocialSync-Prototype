import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Avatar,
  IconButton,
  Grid,
} from '@mui/material';
import {
  PhotoCamera as CameraIcon,
  ArrowForward as NextIcon,
  SkipNext as SkipIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigation } from '../contexts/NavigationContext';

const ProfileInitPage: React.FC = () => {
  const { navigateTo } = useNavigation();
  const [profileData, setProfileData] = useState({
    bio: '',
    interests: '',
    goals: '',
    avatar: null as string | null,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileData({ ...profileData, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNext = () => {
    navigateTo('/vocal-visual-settings');
  };

  const handleSkip = () => {
    navigateTo('/home');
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
            maxWidth: 600,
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
              Complete Your Profile
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Tell us more about yourself
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
            <Box sx={{ position: 'relative' }}>
              <Avatar
                sx={{
                  width: 120,
                  height: 120,
                  backgroundColor: '#71B89A',
                  fontSize: '3rem',
                }}
                src={profileData.avatar || undefined}
              >
                {!profileData.avatar && 'U'}
              </Avatar>
              <IconButton
                color="primary"
                component="label"
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  backgroundColor: 'white',
                  '&:hover': { backgroundColor: '#f5f5f5' },
                }}
              >
                <input
                  hidden
                  accept="image/*"
                  type="file"
                  onChange={handleAvatarUpload}
                />
                <CameraIcon />
              </IconButton>
            </Box>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Bio"
                name="bio"
                value={profileData.bio}
                onChange={handleChange}
                placeholder="Tell us about yourself..."
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Interests"
                name="interests"
                value={profileData.interests}
                onChange={handleChange}
                placeholder="What are your interests?"
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Goals"
                name="goals"
                value={profileData.goals}
                onChange={handleChange}
                placeholder="What are your goals with SocialSync?"
                variant="outlined"
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="outlined"
              size="large"
              onClick={handleSkip}
              startIcon={<SkipIcon />}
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
              Skip
            </Button>
            <Button
              variant="contained"
              size="large"
              onClick={handleNext}
              endIcon={<NextIcon />}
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
              Next
            </Button>
          </Box>
        </Paper>
      </motion.div>
    </Box>
  );
};

export default ProfileInitPage;