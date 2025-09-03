import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  LinearProgress,
  Card,
  CardMedia,
  Grid,
  Chip,
} from '@mui/material';
import {
  CheckCircle as CorrectIcon,
  Cancel as IncorrectIcon,
  ArrowForward as NextIcon,
  Home as HomeIcon,
  EmojiEmotions as HappyIcon,
  SentimentDissatisfied as SadIcon,
  MoodBad as AnnoyedIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

interface EmotionSessionProps {
  emotionType: 'happy' | 'sad' | 'annoyed';
}

const EmotionSessionPage: React.FC<EmotionSessionProps> = ({ emotionType }) => {
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);

  const emotionData = {
    happy: {
      title: 'Happy Emotion Session',
      icon: <HappyIcon sx={{ fontSize: 60 }} />,
      color: '#FFD700',
      questions: [
        {
          image: '/images/happy1.jpg',
          question: 'How is this person feeling?',
          options: ['Happy', 'Sad', 'Angry', 'Surprised'],
          correct: 'Happy',
        },
        {
          image: '/images/happy2.jpg',
          question: 'What emotion do you see?',
          options: ['Excited', 'Worried', 'Tired', 'Confused'],
          correct: 'Excited',
        },
      ],
    },
    sad: {
      title: 'Sad Emotion Session',
      icon: <SadIcon sx={{ fontSize: 60 }} />,
      color: '#87CEEB',
      questions: [
        {
          image: '/images/sad1.jpg',
          question: 'How is this person feeling?',
          options: ['Happy', 'Sad', 'Angry', 'Surprised'],
          correct: 'Sad',
        },
        {
          image: '/images/sad2.jpg',
          question: 'What emotion do you see?',
          options: ['Joyful', 'Disappointed', 'Excited', 'Confused'],
          correct: 'Disappointed',
        },
      ],
    },
    annoyed: {
      title: 'Annoyed Emotion Session',
      icon: <AnnoyedIcon sx={{ fontSize: 60 }} />,
      color: '#FF6B6B',
      questions: [
        {
          image: '/images/annoyed1.jpg',
          question: 'How is this person feeling?',
          options: ['Happy', 'Sad', 'Annoyed', 'Surprised'],
          correct: 'Annoyed',
        },
        {
          image: '/images/annoyed2.jpg',
          question: 'What emotion do you see?',
          options: ['Pleased', 'Frustrated', 'Excited', 'Calm'],
          correct: 'Frustrated',
        },
      ],
    },
  };

  const session = emotionData[emotionType];
  const progress = ((currentQuestion + 1) / session.questions.length) * 100;

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
    setShowFeedback(true);
    
    if (answer === session.questions[currentQuestion].correct) {
      setScore(score + 1);
    }

    setTimeout(() => {
      if (currentQuestion < session.questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
        setShowFeedback(false);
      } else {
        setSessionComplete(true);
      }
    }, 2000);
  };

  const handleReturnHome = () => {
    navigate('/home');
  };

  if (sessionComplete) {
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
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Paper
            elevation={10}
            sx={{
              padding: { xs: 4, sm: 5, md: 6 },
              borderRadius: 3,
              maxWidth: 500,
              width: '100%',
              textAlign: 'center',
              backgroundColor: 'white',
            }}
          >
            <Box
              sx={{
                width: 120,
                height: 120,
                margin: '0 auto 3rem',
                borderRadius: '50%',
                backgroundColor: `${session.color}30`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: session.color,
              }}
            >
              {session.icon}
            </Box>
            
            <Typography variant="h4" sx={{ mb: 2, fontWeight: 700, color: '#333' }}>
              Session Complete!
            </Typography>
            
            <Typography variant="h2" sx={{ mb: 3, color: session.color, fontWeight: 700 }}>
              {Math.round((score / session.questions.length) * 100)}%
            </Typography>
            
            <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
              You got {score} out of {session.questions.length} correct!
            </Typography>
            
            <Button
              variant="contained"
              size="large"
              startIcon={<HomeIcon />}
              onClick={handleReturnHome}
              sx={{
                py: 1.5,
                px: 4,
                fontSize: '1rem',
                fontWeight: 600,
                backgroundColor: '#71B89A',
                '&:hover': {
                  backgroundColor: '#5A9A7F',
                },
              }}
            >
              Return to Home
            </Button>
          </Paper>
        </motion.div>
      </Box>
    );
  }

  const question = session.questions[currentQuestion];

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
        key={currentQuestion}
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        style={{ width: '100%', maxWidth: 800 }}
      >
        <Paper
          elevation={10}
          sx={{
            padding: { xs: 3, sm: 4, md: 5 },
            borderRadius: 3,
            backgroundColor: 'white',
          }}
        >
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, color: session.color }}>
                {session.title}
              </Typography>
              <Chip
                label={`${currentQuestion + 1} / ${session.questions.length}`}
                sx={{ backgroundColor: `${session.color}20`, color: session.color }}
              />
            </Box>
            <LinearProgress
              variant="determinate"
              value={progress}
              sx={{
                height: 8,
                borderRadius: 4,
                backgroundColor: '#e0e0e0',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: session.color,
                },
              }}
            />
          </Box>

          <Card sx={{ mb: 3, backgroundColor: '#f5f5f5' }}>
            <Box
              sx={{
                height: 300,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#e0e0e0',
              }}
            >
              <Typography variant="h6" color="text.secondary">
                [Emotion Image Placeholder]
              </Typography>
            </Box>
          </Card>

          <Typography variant="h6" sx={{ mb: 3, textAlign: 'center', fontWeight: 600 }}>
            {question.question}
          </Typography>

          <Grid container spacing={2}>
            {question.options.map((option, index) => (
              <Grid item xs={12} sm={6} key={index}>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    fullWidth
                    variant={selectedAnswer === option ? 'contained' : 'outlined'}
                    size="large"
                    onClick={() => !showFeedback && handleAnswerSelect(option)}
                    disabled={showFeedback}
                    sx={{
                      py: 2,
                      fontSize: '1.1rem',
                      borderColor: session.color,
                      color: selectedAnswer === option ? 'white' : session.color,
                      backgroundColor: selectedAnswer === option ? session.color : 'transparent',
                      '&:hover': {
                        borderColor: session.color,
                        backgroundColor: selectedAnswer === option ? session.color : `${session.color}10`,
                      },
                    }}
                  >
                    {option}
                    {showFeedback && option === question.correct && (
                      <CorrectIcon sx={{ ml: 1, color: 'green' }} />
                    )}
                    {showFeedback && option === selectedAnswer && option !== question.correct && (
                      <IncorrectIcon sx={{ ml: 1, color: 'red' }} />
                    )}
                  </Button>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </motion.div>
    </Box>
  );
};

export const EmotionSessionHappyPage = () => <EmotionSessionPage emotionType="happy" />;
export const EmotionSessionSadPage = () => <EmotionSessionPage emotionType="sad" />;
export const EmotionSessionAnnoyedPage = () => <EmotionSessionPage emotionType="annoyed" />;

export default EmotionSessionPage;