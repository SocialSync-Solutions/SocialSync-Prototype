import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Typography,
  Avatar,
  Divider,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Assignment as SessionIcon,
  History as HistoryIcon,
  Psychology as EmotionIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Menu as MenuIcon,
  ChevronLeft as ChevronLeftIcon,
} from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { toggleSidebar } from '../../store/slices/uiSlice';
import { logout } from '../../store/slices/authSlice';

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  { text: 'Patients', icon: <PeopleIcon />, path: '/patients' },
  { text: 'New Session', icon: <SessionIcon />, path: '/session/new' },
  { text: 'Session History', icon: <HistoryIcon />, path: '/session-history' },
  { text: 'Emotion Detection', icon: <EmotionIcon />, path: '/emotion-detection' },
  { text: 'Settings', icon: <SettingsIcon />, path: '/settings' },
];

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const { sidebarOpen } = useSelector((state: RootState) => state.ui);
  const { user } = useSelector((state: RootState) => state.auth);

  const handleNavigate = (path: string) => {
    navigate(path);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleToggleSidebar = () => {
    dispatch(toggleSidebar());
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: sidebarOpen ? 260 : 70,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: sidebarOpen ? 260 : 70,
          boxSizing: 'border-box',
          backgroundColor: '#71B89A',
          color: 'white',
          transition: 'width 0.3s ease',
          overflowX: 'hidden',
        },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarOpen ? 'space-between' : 'center',
            p: 2,
            minHeight: 70,
          }}
        >
          {sidebarOpen && (
            <Typography variant="h5" fontWeight="bold">
              SocialSync
            </Typography>
          )}
          <IconButton
            onClick={handleToggleSidebar}
            sx={{ color: 'white' }}
          >
            {sidebarOpen ? <ChevronLeftIcon /> : <MenuIcon />}
          </IconButton>
        </Box>

        <Divider sx={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }} />

        {/* User Info */}
        {user && (
          <>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                p: 2,
                flexDirection: sidebarOpen ? 'row' : 'column',
              }}
            >
              <Avatar
                sx={{
                  bgcolor: 'white',
                  color: '#71B89A',
                  width: sidebarOpen ? 40 : 35,
                  height: sidebarOpen ? 40 : 35,
                }}
              >
                {user?.firstName?.[0] || 'U'}
              </Avatar>
              {sidebarOpen && (
                <Box>
                  <Typography variant="subtitle1" fontWeight="medium">
                    {user?.firstName || 'User'} {user?.lastName || ''}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.9 }}>
                    {user?.userType === 'practitioner' ? 'Practitioner' : user?.role || 'Guest'}
                  </Typography>
                </Box>
              )}
            </Box>
            <Divider sx={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }} />
          </>
        )}

        {/* Navigation Menu */}
        <List sx={{ flexGrow: 1, py: 2 }}>
          {menuItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ px: 1 }}>
              <ListItemButton
                onClick={() => handleNavigate(item.path)}
                selected={location.pathname === item.path}
                sx={{
                  borderRadius: 2,
                  my: 0.5,
                  justifyContent: sidebarOpen ? 'initial' : 'center',
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.3)',
                    },
                  },
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: 'white',
                    minWidth: sidebarOpen ? 40 : 'auto',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {sidebarOpen && (
                  <ListItemText
                    primary={item.text}
                    sx={{
                      '& .MuiListItemText-primary': {
                        fontWeight: location.pathname === item.path ? 600 : 400,
                      },
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Divider sx={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }} />

        {/* Logout Button */}
        <List sx={{ pb: 2 }}>
          <ListItem disablePadding sx={{ px: 1 }}>
            <ListItemButton
              onClick={handleLogout}
              sx={{
                borderRadius: 2,
                my: 0.5,
                justifyContent: sidebarOpen ? 'initial' : 'center',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color: 'white',
                  minWidth: sidebarOpen ? 40 : 'auto',
                }}
              >
                <LogoutIcon />
              </ListItemIcon>
              {sidebarOpen && <ListItemText primary="Logout" />}
            </ListItemButton>
          </ListItem>
        </List>
      </Box>
    </Drawer>
  );
};

export default Sidebar;