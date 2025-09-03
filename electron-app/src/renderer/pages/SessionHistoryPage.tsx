import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  Divider,
} from '@mui/material';
import {
  AccessTime as TimeIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  Download as DownloadIcon,
  FilterList as FilterIcon,
  Search as SearchIcon,
  MoreVert as MoreIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Remove as NeutralIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

interface Session {
  id: string;
  patientName: string;
  date: string;
  duration: string;
  emotionsDetected: number;
  accuracy: number;
  trend: 'up' | 'down' | 'neutral';
  notes: string;
}

const SessionHistoryPage: React.FC = () => {
  const [sessions] = useState<Session[]>([
    { id: 'S001', patientName: 'John Doe', date: '2024-02-20', duration: '2hrs 30mins', emotionsDetected: 45, accuracy: 85, trend: 'up', notes: 'Good progress, engaged throughout session' },
    { id: 'S002', patientName: 'John Doe', date: '2024-03-25', duration: '30mins', emotionsDetected: 12, accuracy: 78, trend: 'neutral', notes: 'Short session, some focus issues' },
    { id: 'S003', patientName: 'Jane Smith', date: '2024-04-01', duration: '1hr 45mins', emotionsDetected: 38, accuracy: 92, trend: 'up', notes: 'Excellent session, breakthrough in emotion recognition' },
    { id: 'S004', patientName: 'Alice Johnson', date: '2024-04-05', duration: '45mins', emotionsDetected: 20, accuracy: 70, trend: 'down', notes: 'Challenging session, need to adjust approach' },
    { id: 'S005', patientName: 'Bob Williams', date: '2024-04-10', duration: '3hrs 15mins', emotionsDetected: 68, accuracy: 88, trend: 'up', notes: 'Extended session with great results' },
    { id: 'S006', patientName: 'Emma Davis', date: '2024-04-12', duration: '1hr', emotionsDetected: 25, accuracy: 81, trend: 'neutral', notes: 'Consistent performance' },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null);
  const [menuAnchor, setMenuAnchor] = useState<{ [key: string]: HTMLElement | null }>({});

  const filteredSessions = sessions.filter(session =>
    session.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    session.date.includes(searchTerm)
  );

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUpIcon sx={{ color: '#4CAF50', fontSize: 20 }} />;
      case 'down':
        return <TrendingDownIcon sx={{ color: '#f44336', fontSize: 20 }} />;
      default:
        return <NeutralIcon sx={{ color: '#9E9E9E', fontSize: 20 }} />;
    }
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 85) return '#4CAF50';
    if (accuracy >= 70) return '#FF9800';
    return '#f44336';
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, sessionId: string) => {
    setMenuAnchor({ ...menuAnchor, [sessionId]: event.currentTarget });
  };

  const handleMenuClose = (sessionId: string) => {
    setMenuAnchor({ ...menuAnchor, [sessionId]: null });
  };

  const exportSession = (session: Session) => {
    console.log('Exporting session:', session);
    handleMenuClose(session.id);
  };

  const viewDetails = (session: Session) => {
    console.log('Viewing details:', session);
    handleMenuClose(session.id);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: '#333' }}>
          Session History
        </Typography>
        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          sx={{
            backgroundColor: '#71B89A',
            '&:hover': { backgroundColor: '#5A9A7F' },
          }}
        >
          Export All
        </Button>
      </Box>

      <Paper sx={{ mb: 3, p: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs>
            <TextField
              fullWidth
              placeholder="Search by patient name or date..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item>
            <Button
              variant="outlined"
              startIcon={<FilterIcon />}
              onClick={(e) => setFilterAnchor(e.currentTarget)}
              sx={{
                borderColor: '#71B89A',
                color: '#71B89A',
                '&:hover': {
                  borderColor: '#5A9A7F',
                  backgroundColor: 'rgba(113, 184, 154, 0.1)',
                },
              }}
            >
              Filter
            </Button>
            <Menu
              anchorEl={filterAnchor}
              open={Boolean(filterAnchor)}
              onClose={() => setFilterAnchor(null)}
            >
              <MenuItem>Last Week</MenuItem>
              <MenuItem>Last Month</MenuItem>
              <MenuItem>Last 3 Months</MenuItem>
              <MenuItem>Custom Range</MenuItem>
            </Menu>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        {filteredSessions.map((session, index) => (
          <Grid item xs={12} md={6} key={session.id}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card
                sx={{
                  height: '100%',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4,
                  },
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PersonIcon sx={{ color: '#71B89A' }} />
                        {session.patientName}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                        <Chip
                          icon={<CalendarIcon />}
                          label={session.date}
                          size="small"
                          sx={{ backgroundColor: '#f5f5f5' }}
                        />
                        <Chip
                          icon={<TimeIcon />}
                          label={session.duration}
                          size="small"
                          sx={{ backgroundColor: '#f5f5f5' }}
                        />
                      </Box>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuClick(e, session.id)}
                    >
                      <MoreIcon />
                    </IconButton>
                    <Menu
                      anchorEl={menuAnchor[session.id]}
                      open={Boolean(menuAnchor[session.id])}
                      onClose={() => handleMenuClose(session.id)}
                    >
                      <MenuItem onClick={() => viewDetails(session)}>View Details</MenuItem>
                      <MenuItem onClick={() => exportSession(session)}>Export</MenuItem>
                      <Divider />
                      <MenuItem sx={{ color: 'error.main' }}>Delete</MenuItem>
                    </Menu>
                  </Box>

                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid item xs={4}>
                      <Box sx={{ textAlign: 'center', p: 1, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: '#71B89A' }}>
                          {session.emotionsDetected}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Emotions
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={4}>
                      <Box sx={{ textAlign: 'center', p: 1, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                        <Typography 
                          variant="h5" 
                          sx={{ 
                            fontWeight: 700, 
                            color: getAccuracyColor(session.accuracy)
                          }}
                        >
                          {session.accuracy}%
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Accuracy
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={4}>
                      <Box sx={{ textAlign: 'center', p: 1, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '32px' }}>
                          {getTrendIcon(session.trend)}
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                          Trend
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>

                  <Box sx={{ p: 2, backgroundColor: '#fafafa', borderRadius: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Notes:</strong> {session.notes}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      {filteredSessions.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No sessions found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Try adjusting your search or filter criteria
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default SessionHistoryPage;