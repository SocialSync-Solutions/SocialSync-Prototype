import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Button,
  Typography,
} from '@mui/material';
import {
  PersonAdd as RegisterIcon,
  People as PatientsIcon,
  Assignment as SessionsIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const PractitionerLandingPage: React.FC = () => {
  const navigate = useNavigate();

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
            borderRadius: 5,
            maxWidth: 700,
            width: '100%',
            backgroundColor: 'white',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              color: '#71B89A',
              mb: 5,
            }}
          >
            SocialSync
          </Typography>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              width: '100%',
              maxWidth: 400,
            }}
          >
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                startIcon={<RegisterIcon />}
                onClick={() => navigate('/register/patient')}
                sx={{
                  py: 2,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  backgroundColor: '#71B89A',
                  borderRadius: 3,
                  '&:hover': {
                    backgroundColor: '#5A9A7F',
                  },
                }}
              >
                Register New Patients
              </Button>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                startIcon={<PatientsIcon />}
                onClick={() => navigate('/patients')}
                sx={{
                  py: 2,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  backgroundColor: '#71B89A',
                  borderRadius: 3,
                  '&:hover': {
                    backgroundColor: '#5A9A7F',
                  },
                }}
              >
                Patients List
              </Button>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                startIcon={<SessionsIcon />}
                onClick={() => navigate('/session-history')}
                sx={{
                  py: 2,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  backgroundColor: '#71B89A',
                  borderRadius: 3,
                  '&:hover': {
                    backgroundColor: '#5A9A7F',
                  },
                }}
              >
                Sessions
              </Button>
            </motion.div>
          </Box>

          <Button
            variant="text"
            onClick={() => navigate('/login')}
            sx={{
              mt: 4,
              color: '#71B89A',
              '&:hover': {
                backgroundColor: 'rgba(113, 184, 154, 0.1)',
              },
            }}
          >
            Back to Login
          </Button>
        </Paper>
      </motion.div>
    </Box>
  );
};

export default PractitionerLandingPage;