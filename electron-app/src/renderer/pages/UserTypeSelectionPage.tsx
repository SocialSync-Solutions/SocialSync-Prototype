import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Button,
  Typography,
} from '@mui/material';
import { motion } from 'framer-motion';
import { useNavigation } from '../contexts/NavigationContext';

const UserTypeSelectionPage: React.FC = () => {
  const { navigateTo } = useNavigation();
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
          <Box
            sx={{
              width: 170,
              height: 170,
              borderRadius: '50%',
              backgroundColor: '#71B89A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 3,
            }}
          >
            <Typography
              variant="h2"
              sx={{
                color: 'white',
                fontWeight: 700,
              }}
            >
              SS
            </Typography>
          </Box>

          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              color: '#71B89A',
              mb: 4,
            }}
          >
            SocialSync
          </Typography>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              width: '100%',
              maxWidth: 300,
            }}
          >
            <Button
              variant="contained"
              size="large"
              onClick={() => navigateTo('/register/practitioner')}
              sx={{
                py: 1.5,
                borderRadius: 3,
                fontSize: '1rem',
                fontWeight: 600,
                backgroundColor: '#71B89A',
                '&:hover': {
                  backgroundColor: '#5A9A7F',
                },
              }}
            >
              ASD Practitioner
            </Button>

            <Button
              variant="contained"
              size="large"
              onClick={() => navigateTo('/register/patient')}
              sx={{
                py: 1.5,
                borderRadius: 3,
                fontSize: '1rem',
                fontWeight: 600,
                backgroundColor: '#71B89A',
                '&:hover': {
                  backgroundColor: '#5A9A7F',
                },
              }}
            >
              ASD Patient
            </Button>

            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/login')}
              sx={{
                py: 1.5,
                borderRadius: 3,
                fontSize: '1rem',
                fontWeight: 600,
                backgroundColor: '#71B89A',
                '&:hover': {
                  backgroundColor: '#5A9A7F',
                },
              }}
            >
              Cancel
            </Button>
          </Box>
        </Paper>
      </motion.div>
    </Box>
  );
};

export default UserTypeSelectionPage;