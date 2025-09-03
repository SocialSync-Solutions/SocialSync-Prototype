import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AnimatePresence } from 'framer-motion';
import { RootState } from './store/store';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import PatientListPage from './pages/PatientListPage';
import SessionPage from './pages/SessionPage';
import SessionHistoryPage from './pages/SessionHistoryPage';
import SettingsPage from './pages/SettingsPage';
import EmotionDetectionPage from './pages/EmotionDetectionPage';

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
    <AnimatePresence mode="wait">
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />
        } />
        <Route path="/register" element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <RegisterPage />
        } />

        {/* Protected routes */}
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

        {/* Default route */}
        <Route path="/" element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
        } />

        {/* 404 route */}
        <Route path="*" element={
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            height: '100vh' 
          }}>
            <h1>404 - Page Not Found</h1>
            <button onClick={() => navigate('/')}>Go Home</button>
          </div>
        } />
      </Routes>
    </AnimatePresence>
  );
};

export default App;