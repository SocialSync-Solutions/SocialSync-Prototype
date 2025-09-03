import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AnimatePresence } from 'framer-motion';
import { RootState } from './store/store';
import { NavigationProvider } from './contexts/NavigationContext';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import PatientListPage from './pages/PatientListPage';
import SessionPage from './pages/SessionPage';
import SessionHistoryPage from './pages/SessionHistoryPage';
import SettingsPage from './pages/SettingsPage';
import EmotionDetectionPage from './pages/EmotionDetectionPage';
import UserTypeSelectionPage from './pages/UserTypeSelectionPage';
import PractitionerRegisterPage from './pages/PractitionerRegisterPage';
import PatientRegisterPage from './pages/PatientRegisterPage';
import ProfileInitPage from './pages/ProfileInitPage';
import VocalVisualSettingsPage from './pages/VocalVisualSettingsPage';
import HomePage from './pages/HomePage';
import { EmotionSessionHappyPage, EmotionSessionSadPage, EmotionSessionAnnoyedPage } from './pages/EmotionSessionPage';
import CameraSessionPage from './pages/CameraSessionPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';
import PreSessionPage from './pages/PreSessionPage';
import PractitionerLandingPage from './pages/PractitionerLandingPage';

// Components
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingScreen from './components/LoadingScreen';

const App: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    // Listen for navigation events from Electron main process - only set up once
    if (window.electronAPI) {
      const handleNavigate = (route: string) => {
        navigate(route);
      };
      
      // Add the listener
      window.electronAPI.onNavigate(handleNavigate);
    }
    // Empty dependency array to ensure this only runs once
  }, []); // Changed from [navigate] to [] to prevent multiple listeners

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationProvider>
      <AnimatePresence mode="wait">
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={
            isAuthenticated ? <Navigate to="/home" replace /> : <LoginPage />
          } />
          <Route path="/register" element={
            isAuthenticated ? <Navigate to="/home" replace /> : <RegisterPage />
          } />
          <Route path="/user-type-selection" element={<UserTypeSelectionPage />} />
          <Route path="/register/practitioner" element={<PractitionerRegisterPage />} />
          <Route path="/register/patient" element={<PatientRegisterPage />} />
          <Route path="/profile-init" element={<ProfileInitPage />} />
          <Route path="/vocal-visual-settings" element={<VocalVisualSettingsPage />} />

          {/* Protected routes with Layout */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/patients" element={<PatientListPage />} />
              <Route path="/session/new" element={<SessionPage />} />
              <Route path="/session/:sessionId" element={<SessionPage />} />
              <Route path="/session-history" element={<SessionHistoryPage />} />
              <Route path="/emotion-detection" element={<EmotionDetectionPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Protected routes without Layout (full-screen pages) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/home" element={<HomePage />} />
            <Route path="/emotion-session/happy" element={<EmotionSessionHappyPage />} />
            <Route path="/emotion-session/sad" element={<EmotionSessionSadPage />} />
            <Route path="/emotion-session/annoyed" element={<EmotionSessionAnnoyedPage />} />
            <Route path="/camera-session" element={<CameraSessionPage />} />
            <Route path="/profile-settings" element={<ProfileSettingsPage />} />
            <Route path="/pre-session" element={<PreSessionPage />} />
            <Route path="/practitioner-landing" element={<PractitionerLandingPage />} />
          </Route>

          {/* Default route */}
          <Route path="/" element={
            isAuthenticated ? <Navigate to="/home" replace /> : <Navigate to="/login" replace />
          } />

          {/* 404 route */}
          <Route path="*" element={
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center', 
              height: '100vh',
              background: 'linear-gradient(135deg, #71B89A 0%, #5A9A7F 100%)'
            }}>
              <h1 style={{ color: 'white' }}>404 - Page Not Found</h1>
              <button 
                onClick={() => navigate('/')}
                style={{
                  padding: '12px 24px',
                  fontSize: '16px',
                  backgroundColor: 'white',
                  color: '#71B89A',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                Go Home
              </button>
            </div>
          } />
        </Routes>
      </AnimatePresence>
    </NavigationProvider>
  );
};

export default App;