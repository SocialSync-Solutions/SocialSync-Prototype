import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
} from '@mui/material';
import {
  PlayCircleFilledWhite as StartIcon,
  Person as ProfileIcon,
  History as HistoryIcon,
  Help as HelpIcon,
  Logout as SignOutIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';

const PreSessionPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);

  const handleStart = () => {
    navigate('/camera-session');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: '#71B89A',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Paper
        elevation={0}
        sx={{
          backgroundColor: 'white',
          borderBottom: '1px solid rgba(0,0,0,0.1)',
          px: 3,
          py: 2,
        }}
      >
        <Grid container alignItems="center">
          <Grid item xs>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  backgroundColor: '#B2FFD1',
                  px: 4,
                  py: 2,
                  borderRadius: 2,
                }}
              >
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 700,
                    color: '#000',
                  }}
                >
                  Home
                </Typography>
              </Box>
            </Box>
          </Grid>
          <Grid item>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                onClick={() => navigate('/profile-settings')}
                startIcon={<ProfileIcon />}
                sx={{
                  backgroundColor: '#71B89A',
                  '&:hover': { backgroundColor: '#5A9A7F' },
                }}
              >
                Profile
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate('/session-history')}
                startIcon={<HistoryIcon />}
                sx={{
                  backgroundColor: '#71B89A',
                  '&:hover': { backgroundColor: '#5A9A7F' },
                }}
              >
                History
              </Button>
              <Button
                variant="contained"
                startIcon={<HelpIcon />}
                sx={{
                  backgroundColor: '#71B89A',
                  '&:hover': { backgroundColor: '#5A9A7F' },
                }}
              >
                Help
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate('/login')}
                startIcon={<SignOutIcon />}
                sx={{
                  backgroundColor: '#71B89A',
                  '&:hover': { backgroundColor: '#5A9A7F' },
                }}
              >
                Sign Out
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          px: 3,
        }}
      >
        <Typography
          variant="h2"
          sx={{
            color: 'white',
            fontWeight: 700,
            mb: 8,
          }}
        >
          Welcome, {user?.firstName || 'User'}!
        </Typography>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Paper
            elevation={10}
            sx={{
              backgroundColor: '#B2FFD1',
              borderRadius: '100px',
              p: 6,
              width: 900,
              height: 400,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.25)',
            }}
          >
            <Button
              variant="contained"
              size="large"
              onClick={handleStart}
              sx={{
                backgroundColor: 'white',
                color: '#000',
                fontSize: '6rem',
                fontWeight: 700,
                px: 12,
                py: 8,
                borderRadius: 10,
                boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.2)',
                '&:hover': {
                  backgroundColor: '#f0f0f0',
                  transform: 'scale(1.05)',
                },
                transition: 'all 0.3s',
              }}
            >
              Start
            </Button>
          </Paper>
        </motion.div>
      </Box>
    </Box>
  );
};

export default PreSessionPage;