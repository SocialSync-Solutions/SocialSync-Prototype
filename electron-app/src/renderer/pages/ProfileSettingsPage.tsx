import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Avatar,
  IconButton,
  Grid,
  Divider,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  PhotoCamera as CameraIcon,
  Save as SaveIcon,
  ArrowBack as BackIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigation } from '../contexts/NavigationContext';

const ProfileSettingsPage: React.FC = () => {
  const { goBack } = useNavigation();
  const [isEditing, setIsEditing] = useState(false);
  
  const [profileData, setProfileData] = useState({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    bio: 'Passionate about helping others through technology.',
    interests: 'Technology, Reading, Music',
    goals: 'Improve social interaction skills',
    avatar: null as string | null,
    notifications: true,
    privateProfile: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, checked, type } = e.target;
    setProfileData({
      ...profileData,
      [name]: type === 'checkbox' ? checked : value,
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

  const handleSave = () => {
    setIsEditing(false);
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
        <Box sx={{ maxWidth: 800, margin: '0 auto' }}>
          <Paper
            elevation={10}
            sx={{
              padding: { xs: 4, sm: 5, md: 6 },
              borderRadius: 3,
              backgroundColor: 'white',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#333' }}>
                Profile Settings
              </Typography>
              <Button
                variant="outlined"
                startIcon={<BackIcon />}
                onClick={goBack}
                sx={{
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
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
              <Box sx={{ position: 'relative', mr: 3 }}>
                <Avatar
                  sx={{
                    width: 100,
                    height: 100,
                    backgroundColor: '#71B89A',
                    fontSize: '2rem',
                  }}
                  src={profileData.avatar || undefined}
                >
                  {!profileData.avatar && profileData.firstName[0]}
                </Avatar>
                {isEditing && (
                  <IconButton
                    component="label"
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      right: 0,
                      backgroundColor: 'white',
                      boxShadow: 2,
                      '&:hover': { backgroundColor: '#f5f5f5' },
                    }}
                  >
                    <input
                      hidden
                      accept="image/*"
                      type="file"
                      onChange={handleAvatarUpload}
                    />
                    <CameraIcon fontSize="small" />
                  </IconButton>
                )}
              </Box>
              
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  {profileData.firstName} {profileData.lastName}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {profileData.email}
                </Typography>
              </Box>
              
              {!isEditing && (
                <Button
                  variant="contained"
                  startIcon={<EditIcon />}
                  onClick={() => setIsEditing(true)}
                  sx={{
                    backgroundColor: '#71B89A',
                    '&:hover': { backgroundColor: '#5A9A7F' },
                  }}
                >
                  Edit Profile
                </Button>
              )}
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  name="firstName"
                  value={profileData.firstName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  variant={isEditing ? 'outlined' : 'filled'}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  name="lastName"
                  value={profileData.lastName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  variant={isEditing ? 'outlined' : 'filled'}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  value={profileData.email}
                  onChange={handleChange}
                  disabled={!isEditing}
                  variant={isEditing ? 'outlined' : 'filled'}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Bio"
                  name="bio"
                  value={profileData.bio}
                  onChange={handleChange}
                  disabled={!isEditing}
                  variant={isEditing ? 'outlined' : 'filled'}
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
                  disabled={!isEditing}
                  variant={isEditing ? 'outlined' : 'filled'}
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
                  disabled={!isEditing}
                  variant={isEditing ? 'outlined' : 'filled'}
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 4 }}>
              <Typography variant="h6" sx={{ mb: 2, color: '#71B89A' }}>
                Privacy Settings
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={profileData.notifications}
                    onChange={handleChange}
                    name="notifications"
                    disabled={!isEditing}
                    sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                  />
                }
                label="Email Notifications"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={profileData.privateProfile}
                    onChange={handleChange}
                    name="privateProfile"
                    disabled={!isEditing}
                    sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                  />
                }
                label="Private Profile"
              />
            </Box>

            {isEditing && (
              <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'center' }}>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => setIsEditing(false)}
                  sx={{
                    px: 4,
                    borderColor: '#71B89A',
                    color: '#71B89A',
                    '&:hover': {
                      borderColor: '#5A9A7F',
                      backgroundColor: 'rgba(113, 184, 154, 0.1)',
                    },
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<SaveIcon />}
                  onClick={handleSave}
                  sx={{
                    px: 4,
                    backgroundColor: '#71B89A',
                    '&:hover': { backgroundColor: '#5A9A7F' },
                  }}
                >
                  Save Changes
                </Button>
              </Box>
            )}
          </Paper>
        </Box>
      </motion.div>
    </Box>
  );
};

export default ProfileSettingsPage;