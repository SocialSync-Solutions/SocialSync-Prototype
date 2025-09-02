import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { motion } from 'framer-motion';

const LoadingScreen: React.FC = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        backgroundColor: '#71B89A',
      }}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress
            size={60}
            thickness={4}
            sx={{
              color: 'white',
              mb: 3,
            }}
          />
          <Typography variant="h4" color="white" fontWeight="bold" gutterBottom>
            SocialSync
          </Typography>
          <Typography variant="body1" color="white" sx={{ opacity: 0.9 }}>
            Loading your experience...
          </Typography>
        </Box>
      </motion.div>
    </Box>
  );
};

export default LoadingScreen;