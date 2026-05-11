import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  IconButton
} from '@mui/material';
import {
  FlightTakeoff,
  Add,
  Close
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

interface TravelRequest {
  id: number;
  purpose: string;
  destination: string;
  startDate: string;
  endDate: string;
  status: 'pending' | 'approved' | 'rejected';
}

export const InternTravelRequests: React.FC = () => {
  const { user } = useAuth();
  const [travelRequests, setTravelRequests] = useState<TravelRequest[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [newTravel, setNewTravel] = useState({
    purpose: '',
    destination: '',
    startDate: '',
    endDate: ''
  });

  // Mock data initialization
  useEffect(() => {
    // Mock travel requests
    setTravelRequests([
      { id: 1, purpose: 'Client Meeting', destination: 'New York', startDate: '2024-03-01', endDate: '2024-03-03', status: 'pending' },
      { id: 2, purpose: 'Conference', destination: 'San Francisco', startDate: '2024-03-15', endDate: '2024-03-17', status: 'approved' },
      { id: 3, purpose: 'Training', destination: 'Chicago', startDate: '2024-04-10', endDate: '2024-04-12', status: 'pending' },
    ]);
  }, []);

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setNewTravel({ purpose: '', destination: '', startDate: '', endDate: '' });
  };

  const handleApplyTravel = () => {
    // In a real app, this would be an API call
    const newTravelReq: TravelRequest = {
      id: travelRequests.length + 1,
      ...newTravel,
      status: 'pending'
    };
    setTravelRequests([...travelRequests, newTravelReq]);
    handleCloseDialog();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          <FlightTakeoff sx={{ verticalAlign: 'middle', mr: 1 }} />
          Travel Requests
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Manage your travel requests
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" fontWeight="bold">
          Travel Requests
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<Add />}
          onClick={handleOpenDialog}
          sx={{ 
            background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
            borderRadius: '12px',
            fontWeight: 600,
          }}
        >
          Request Travel
        </Button>
      </Box>
      
      <List>
        {travelRequests.map((request) => (
          <React.Fragment key={request.id}>
            <ListItem>
              <ListItemIcon>
                <FlightTakeoff sx={{ color: request.status === 'approved' ? '#4caf50' : 
                                   request.status === 'rejected' ? '#f44336' : '#ff9800' }} />
              </ListItemIcon>
              <ListItemText
                primary={`${request.purpose} - ${request.destination}`}
                secondary={`${new Date(request.startDate).toLocaleDateString()} to ${new Date(request.endDate).toLocaleDateString()}`}
              />
              <Chip
                label={request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                size="small"
                sx={{
                  backgroundColor: request.status === 'approved' ? '#e8f5e8' : 
                                  request.status === 'rejected' ? '#ffebee' : '#fff3e0',
                  color: request.status === 'approved' ? '#2e7d32' : 
                        request.status === 'rejected' ? '#c62828' : '#ef6c00',
                  fontWeight: 600,
                }}
              />
            </ListItem>
            <Divider />
          </React.Fragment>
        ))}
      </List>

      {/* Travel Request Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          Request Travel
          <IconButton
            aria-label="close"
            onClick={handleCloseDialog}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <div style={{ marginTop: '16px' }}>
            <TextField
              fullWidth
              label="Purpose"
              value={newTravel.purpose}
              onChange={(e) => setNewTravel({...newTravel, purpose: e.target.value})}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Destination"
              value={newTravel.destination}
              onChange={(e) => setNewTravel({...newTravel, destination: e.target.value})}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Start Date"
              type="date"
              value={newTravel.startDate}
              onChange={(e) => setNewTravel({...newTravel, startDate: e.target.value})}
              InputLabelProps={{ shrink: true }}
              margin="normal"
            />
            <TextField
              fullWidth
              label="End Date"
              type="date"
              value={newTravel.endDate}
              onChange={(e) => setNewTravel({...newTravel, endDate: e.target.value})}
              InputLabelProps={{ shrink: true }}
              margin="normal"
            />
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleApplyTravel} variant="contained">Submit Request</Button>
        </DialogActions>
      </Dialog>
    </motion.div>
  );
};