import React, { useState } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Button,
  TextField,
  InputAdornment,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Avatar,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  diagnosis: string;
  status: 'active' | 'inactive';
  lastSession: string;
}

const PatientListPage: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([
    { id: 'P001', name: 'John Doe', email: 'john.doe@email.com', phone: '+1 234-567-8900', dateOfBirth: '1995-05-15', diagnosis: 'ASD Level 1', status: 'active', lastSession: '2024-03-25' },
    { id: 'P002', name: 'Jane Smith', email: 'jane.smith@email.com', phone: '+1 234-567-8901', dateOfBirth: '1998-08-20', diagnosis: 'ASD Level 2', status: 'active', lastSession: '2024-04-01' },
    { id: 'P003', name: 'Alice Johnson', email: 'alice.j@email.com', phone: '+1 234-567-8902', dateOfBirth: '2000-12-10', diagnosis: 'ASD Level 1', status: 'inactive', lastSession: '2024-02-15' },
    { id: 'P004', name: 'Bob Williams', email: 'bob.w@email.com', phone: '+1 234-567-8903', dateOfBirth: '1997-03-25', diagnosis: 'ASD Level 2', status: 'active', lastSession: '2024-04-10' },
    { id: 'P005', name: 'Emma Davis', email: 'emma.d@email.com', phone: '+1 234-567-8904', dateOfBirth: '1999-07-18', diagnosis: 'ASD Level 1', status: 'active', lastSession: '2024-04-12' },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    diagnosis: '',
  });

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddPatient = () => {
    setEditingPatient(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      diagnosis: '',
    });
    setOpenDialog(true);
  };

  const handleEditPatient = (patient: Patient) => {
    setEditingPatient(patient);
    setFormData({
      name: patient.name,
      email: patient.email,
      phone: patient.phone,
      dateOfBirth: patient.dateOfBirth,
      diagnosis: patient.diagnosis,
    });
    setOpenDialog(true);
  };

  const handleDeletePatient = (id: string) => {
    setPatients(patients.filter(p => p.id !== id));
  };

  const handleSavePatient = () => {
    if (editingPatient) {
      setPatients(patients.map(p =>
        p.id === editingPatient.id
          ? { ...p, ...formData }
          : p
      ));
    } else {
      const newPatient: Patient = {
        id: `P${String(patients.length + 1).padStart(3, '0')}`,
        ...formData,
        status: 'active',
        lastSession: 'No sessions yet',
      };
      setPatients([...patients, newPatient]);
    }
    setOpenDialog(false);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: '#333' }}>
          Patient Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddPatient}
          sx={{
            backgroundColor: '#71B89A',
            '&:hover': { backgroundColor: '#5A9A7F' },
          }}
        >
          Add Patient
        </Button>
      </Box>

      <Paper sx={{ mb: 3, p: 2 }}>
        <TextField
          fullWidth
          placeholder="Search patients by name, email, or ID..."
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
      </Paper>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#71B89A' }}>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Patient ID</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Name</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Email</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Phone</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Diagnosis</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Last Session</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPatients.map((patient) => (
                <TableRow
                  key={patient.id}
                  sx={{
                    '&:hover': { backgroundColor: '#f5f5f5' },
                    transition: 'background-color 0.2s',
                  }}
                >
                  <TableCell>{patient.id}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar sx={{ width: 32, height: 32, backgroundColor: '#71B89A' }}>
                        {patient.name[0]}
                      </Avatar>
                      {patient.name}
                    </Box>
                  </TableCell>
                  <TableCell>{patient.email}</TableCell>
                  <TableCell>{patient.phone}</TableCell>
                  <TableCell>{patient.diagnosis}</TableCell>
                  <TableCell>
                    <Chip
                      label={patient.status}
                      color={patient.status === 'active' ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{patient.lastSession}</TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      onClick={() => handleEditPatient(patient)}
                      sx={{ color: '#71B89A' }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDeletePatient(patient.id)}
                      sx={{ color: '#ff5252' }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </motion.div>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ backgroundColor: '#71B89A', color: 'white' }}>
          {editingPatient ? 'Edit Patient' : 'Add New Patient'}
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PhoneIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Date of Birth"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Diagnosis"
                value={formData.diagnosis}
                onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSavePatient}
            variant="contained"
            sx={{
              backgroundColor: '#71B89A',
              '&:hover': { backgroundColor: '#5A9A7F' },
            }}
          >
            {editingPatient ? 'Save Changes' : 'Add Patient'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PatientListPage;