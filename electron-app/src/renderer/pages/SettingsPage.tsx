import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Alert,
  Grid,
  Slider,
  Chip,
} from '@mui/material';
import {
  Person as PersonIcon,
  Settings as SettingsIcon,
  Camera as CameraIcon,
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Info as InfoIcon,
  Save as SaveIcon,
  VolumeUp as VolumeIcon,
  Brightness6 as ThemeIcon,
  Language as LanguageIcon,
  Storage as StorageIcon,
  CloudDownload as ExportIcon,
  Delete as DeleteIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
} from '@mui/icons-material';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div hidden={value !== index} {...other}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

const SettingsPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [showSaveAlert, setShowSaveAlert] = useState(false);
  
  // Account settings state
  const [accountSettings, setAccountSettings] = useState({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '+1 234-567-8900',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // App settings state
  const [appSettings, setAppSettings] = useState({
    theme: 'light',
    language: 'english',
    defaultSessionDuration: 30,
    autoSave: true,
    soundEffects: true,
    animations: true,
  });

  // Camera settings state
  const [cameraSettings, setCameraSettings] = useState({
    videoQuality: 'high',
    audioInput: 'default',
    volume: 70,
    mirrorVideo: true,
  });

  // Privacy settings state
  const [privacySettings, setPrivacySettings] = useState({
    dataCollection: true,
    shareAnalytics: false,
    retentionPeriod: '30',
    autoDelete: false,
  });

  // Notification settings state
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    inAppNotifications: true,
    sessionReminders: true,
    weeklyReports: false,
    promotionalEmails: false,
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleSaveSettings = () => {
    setShowSaveAlert(true);
    setTimeout(() => setShowSaveAlert(false), 3000);
    console.log('Saving all settings...', {
      accountSettings,
      appSettings,
      cameraSettings,
      privacySettings,
      notificationSettings,
    });
  };

  const handleExportData = () => {
    console.log('Exporting user data...');
  };

  const handleClearCache = () => {
    if (window.confirm('Are you sure you want to clear all cache data?')) {
      console.log('Clearing cache...');
    }
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      console.log('Deleting account...');
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600, color: '#333' }}>
        Settings
      </Typography>

      {showSaveAlert && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Settings saved successfully!
        </Alert>
      )}

      <Paper sx={{ borderRadius: 2 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            '& .MuiTab-root': {
              textTransform: 'none',
              minHeight: 64,
            },
            '& .Mui-selected': {
              color: '#71B89A',
            },
            '& .MuiTabs-indicator': {
              backgroundColor: '#71B89A',
            },
          }}
        >
          <Tab icon={<PersonIcon />} label="Account" />
          <Tab icon={<SettingsIcon />} label="Application" />
          <Tab icon={<CameraIcon />} label="Camera & Audio" />
          <Tab icon={<SecurityIcon />} label="Data & Privacy" />
          <Tab icon={<NotificationsIcon />} label="Notifications" />
          <Tab icon={<InfoIcon />} label="About" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {/* Account Settings */}
          <TabPanel value={tabValue} index={0}>
            <Typography variant="h6" sx={{ mb: 3, color: '#71B89A' }}>
              Account Information
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  value={accountSettings.firstName}
                  onChange={(e) => setAccountSettings({ ...accountSettings, firstName: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  value={accountSettings.lastName}
                  onChange={(e) => setAccountSettings({ ...accountSettings, lastName: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={accountSettings.email}
                  onChange={(e) => setAccountSettings({ ...accountSettings, email: e.target.value })}
                  InputProps={{
                    startAdornment: <EmailIcon sx={{ mr: 1, color: 'action.active' }} />,
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={accountSettings.phone}
                  onChange={(e) => setAccountSettings({ ...accountSettings, phone: e.target.value })}
                  InputProps={{
                    startAdornment: <PhoneIcon sx={{ mr: 1, color: 'action.active' }} />,
                  }}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ mb: 3, color: '#71B89A' }}>
              Change Password
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Current Password"
                  type="password"
                  value={accountSettings.currentPassword}
                  onChange={(e) => setAccountSettings({ ...accountSettings, currentPassword: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="New Password"
                  type="password"
                  value={accountSettings.newPassword}
                  onChange={(e) => setAccountSettings({ ...accountSettings, newPassword: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Confirm New Password"
                  type="password"
                  value={accountSettings.confirmPassword}
                  onChange={(e) => setAccountSettings({ ...accountSettings, confirmPassword: e.target.value })}
                />
              </Grid>
            </Grid>
          </TabPanel>

          {/* Application Settings */}
          <TabPanel value={tabValue} index={1}>
            <Typography variant="h6" sx={{ mb: 3, color: '#71B89A' }}>
              Appearance
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Theme</InputLabel>
                  <Select
                    value={appSettings.theme}
                    label="Theme"
                    onChange={(e) => setAppSettings({ ...appSettings, theme: e.target.value })}
                  >
                    <MenuItem value="light">Light</MenuItem>
                    <MenuItem value="dark">Dark</MenuItem>
                    <MenuItem value="auto">Auto (System)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Language</InputLabel>
                  <Select
                    value={appSettings.language}
                    label="Language"
                    onChange={(e) => setAppSettings({ ...appSettings, language: e.target.value })}
                  >
                    <MenuItem value="english">English</MenuItem>
                    <MenuItem value="spanish">Spanish</MenuItem>
                    <MenuItem value="french">French</MenuItem>
                    <MenuItem value="german">German</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ mb: 3, color: '#71B89A' }}>
              Preferences
            </Typography>
            <Box sx={{ mb: 3 }}>
              <Typography gutterBottom>
                Default Session Duration: {appSettings.defaultSessionDuration} minutes
              </Typography>
              <Slider
                value={appSettings.defaultSessionDuration}
                onChange={(_, value) => setAppSettings({ ...appSettings, defaultSessionDuration: value as number })}
                min={5}
                max={120}
                step={5}
                marks
                valueLabelDisplay="auto"
                sx={{ color: '#71B89A' }}
              />
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={appSettings.autoSave}
                  onChange={(e) => setAppSettings({ ...appSettings, autoSave: e.target.checked })}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                />
              }
              label="Auto-save sessions"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={appSettings.soundEffects}
                  onChange={(e) => setAppSettings({ ...appSettings, soundEffects: e.target.checked })}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                />
              }
              label="Sound effects"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={appSettings.animations}
                  onChange={(e) => setAppSettings({ ...appSettings, animations: e.target.checked })}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                />
              }
              label="Animations"
            />
          </TabPanel>

          {/* Camera & Audio Settings */}
          <TabPanel value={tabValue} index={2}>
            <Typography variant="h6" sx={{ mb: 3, color: '#71B89A' }}>
              Video Settings
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Video Quality</InputLabel>
                  <Select
                    value={cameraSettings.videoQuality}
                    label="Video Quality"
                    onChange={(e) => setCameraSettings({ ...cameraSettings, videoQuality: e.target.value })}
                  >
                    <MenuItem value="low">Low (360p)</MenuItem>
                    <MenuItem value="medium">Medium (480p)</MenuItem>
                    <MenuItem value="high">High (720p)</MenuItem>
                    <MenuItem value="full_hd">Full HD (1080p)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={cameraSettings.mirrorVideo}
                      onChange={(e) => setCameraSettings({ ...cameraSettings, mirrorVideo: e.target.checked })}
                      sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                    />
                  }
                  label="Mirror video"
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ mb: 3, color: '#71B89A' }}>
              Audio Settings
            </Typography>
            <Box sx={{ mb: 3 }}>
              <Typography gutterBottom>
                Volume: {cameraSettings.volume}%
              </Typography>
              <Slider
                value={cameraSettings.volume}
                onChange={(_, value) => setCameraSettings({ ...cameraSettings, volume: value as number })}
                valueLabelDisplay="auto"
                sx={{ color: '#71B89A' }}
              />
            </Box>
            <FormControl fullWidth>
              <InputLabel>Audio Input Device</InputLabel>
              <Select
                value={cameraSettings.audioInput}
                label="Audio Input Device"
                onChange={(e) => setCameraSettings({ ...cameraSettings, audioInput: e.target.value })}
              >
                <MenuItem value="default">Default Microphone</MenuItem>
                <MenuItem value="external">External Microphone</MenuItem>
                <MenuItem value="none">No Audio</MenuItem>
              </Select>
            </FormControl>
          </TabPanel>

          {/* Data & Privacy Settings */}
          <TabPanel value={tabValue} index={3}>
            <Typography variant="h6" sx={{ mb: 3, color: '#71B89A' }}>
              Data Management
            </Typography>
            <Box sx={{ mb: 3 }}>
              <Button
                variant="outlined"
                startIcon={<ExportIcon />}
                onClick={handleExportData}
                sx={{
                  mb: 2,
                  borderColor: '#71B89A',
                  color: '#71B89A',
                  '&:hover': {
                    borderColor: '#5A9A7F',
                    backgroundColor: 'rgba(113, 184, 154, 0.1)',
                  },
                }}
              >
                Export My Data
              </Button>
              <Button
                variant="outlined"
                startIcon={<DeleteIcon />}
                onClick={handleClearCache}
                sx={{
                  mb: 2,
                  ml: 2,
                  borderColor: '#ff5252',
                  color: '#ff5252',
                  '&:hover': {
                    borderColor: '#d32f2f',
                    backgroundColor: 'rgba(255, 82, 82, 0.1)',
                  },
                }}
              >
                Clear Cache
              </Button>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ mb: 3, color: '#71B89A' }}>
              Privacy Settings
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={privacySettings.dataCollection}
                  onChange={(e) => setPrivacySettings({ ...privacySettings, dataCollection: e.target.checked })}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                />
              }
              label="Allow data collection for improving services"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={privacySettings.shareAnalytics}
                  onChange={(e) => setPrivacySettings({ ...privacySettings, shareAnalytics: e.target.checked })}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                />
              }
              label="Share anonymized analytics"
            />
            <Box sx={{ mt: 3 }}>
              <FormControl fullWidth>
                <InputLabel>Data Retention Period</InputLabel>
                <Select
                  value={privacySettings.retentionPeriod}
                  label="Data Retention Period"
                  onChange={(e) => setPrivacySettings({ ...privacySettings, retentionPeriod: e.target.value })}
                >
                  <MenuItem value="7">7 days</MenuItem>
                  <MenuItem value="30">30 days</MenuItem>
                  <MenuItem value="90">90 days</MenuItem>
                  <MenuItem value="365">1 year</MenuItem>
                  <MenuItem value="forever">Forever</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ mb: 3, color: '#ff5252' }}>
              Danger Zone
            </Typography>
            <Button
              variant="contained"
              color="error"
              onClick={handleDeleteAccount}
            >
              Delete Account
            </Button>
          </TabPanel>

          {/* Notification Settings */}
          <TabPanel value={tabValue} index={4}>
            <Typography variant="h6" sx={{ mb: 3, color: '#71B89A' }}>
              Notification Preferences
            </Typography>
            <List>
              <ListItem>
                <ListItemIcon>
                  <EmailIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Email Notifications"
                  secondary="Receive important updates via email"
                />
                <Switch
                  checked={notificationSettings.emailNotifications}
                  onChange={(e) => setNotificationSettings({ ...notificationSettings, emailNotifications: e.target.checked })}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <NotificationsIcon />
                </ListItemIcon>
                <ListItemText
                  primary="In-App Notifications"
                  secondary="Show notifications within the application"
                />
                <Switch
                  checked={notificationSettings.inAppNotifications}
                  onChange={(e) => setNotificationSettings({ ...notificationSettings, inAppNotifications: e.target.checked })}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <NotificationsIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Session Reminders"
                  secondary="Get reminded about scheduled sessions"
                />
                <Switch
                  checked={notificationSettings.sessionReminders}
                  onChange={(e) => setNotificationSettings({ ...notificationSettings, sessionReminders: e.target.checked })}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <EmailIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Weekly Reports"
                  secondary="Receive weekly progress reports"
                />
                <Switch
                  checked={notificationSettings.weeklyReports}
                  onChange={(e) => setNotificationSettings({ ...notificationSettings, weeklyReports: e.target.checked })}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <EmailIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Promotional Emails"
                  secondary="Receive news and special offers"
                />
                <Switch
                  checked={notificationSettings.promotionalEmails}
                  onChange={(e) => setNotificationSettings({ ...notificationSettings, promotionalEmails: e.target.checked })}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#71B89A' } }}
                />
              </ListItem>
            </List>
          </TabPanel>

          {/* About */}
          <TabPanel value={tabValue} index={5}>
            <Typography variant="h6" sx={{ mb: 3, color: '#71B89A' }}>
              About SocialSync
            </Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="Version"
                  secondary="1.0.0"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Build"
                  secondary="2024.03.15"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="License"
                  secondary="MIT License"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Support"
                  secondary="support@socialsync.app"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Website"
                  secondary="www.socialsync.app"
                />
              </ListItem>
            </List>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ mb: 2, color: '#71B89A' }}>
              Credits
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              SocialSync is developed with care to help individuals with ASD improve their social and emotional skills.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              © 2024 SocialSync. All rights reserved.
            </Typography>
          </TabPanel>
        </Box>

        {/* Save Button */}
        <Box sx={{ p: 3, pt: 0, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSaveSettings}
            sx={{
              backgroundColor: '#71B89A',
              '&:hover': { backgroundColor: '#5A9A7F' },
            }}
          >
            Save All Settings
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default SettingsPage;