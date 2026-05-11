import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Typography,
  Card,
  CardContent,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Chip
} from '@mui/material';
import {
  TrendingUp,
  CheckCircle,
  Close,
  LocalHospital
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { motion as motionConfig } from '../utils/motion';

interface AttendanceRecord {
  date: string;
  status: 'present' | 'absent' | 'holiday';
  clockIn?: string;
  clockOut?: string;
}

export const InternAttendanceReport: React.FC = () => {
  const { user } = useAuth();
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);

  // Mock data initialization
  useEffect(() => {
    // Mock attendance records for the last 30 days
    const mockAttendance: AttendanceRecord[] = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      
      // Random status assignment for demo purposes
      const statuses: ('present' | 'absent' | 'holiday')[] = ['present', 'absent', 'holiday'];
      const randomStatus = statuses[Math.floor(Math.random() * 3)];
      
      mockAttendance.push({
        date: dateString,
        status: randomStatus,
        ...(randomStatus === 'present' && {
          clockIn: `${Math.floor(Math.random() * 4) + 8}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
          clockOut: `${Math.floor(Math.random() * 4) + 16}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`
        })
      });
    }
    setAttendanceRecords(mockAttendance);
  }, []);

  // Calculate attendance statistics
  const presentDays = attendanceRecords.filter(record => record.status === 'present').length;
  const absentDays = attendanceRecords.filter(record => record.status === 'absent').length;
  const holidayDays = attendanceRecords.filter(record => record.status === 'holiday').length;
  const attendancePercentage = Math.round((presentDays / (presentDays + absentDays)) * 100) || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          <TrendingUp sx={{ verticalAlign: 'middle', mr: 1 }} />
          Attendance Report
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Detailed attendance records and statistics
        </Typography>
      </Box>
      
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Monthly Summary
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Typography variant="body1" gutterBottom>
              <strong>Total Days:</strong> {attendanceRecords.length}
            </Typography>
            <Typography variant="body1" gutterBottom>
              <strong>Present Days:</strong> {presentDays}
            </Typography>
            <Typography variant="body1" gutterBottom>
              <strong>Absent Days:</strong> {absentDays}
            </Typography>
            <Typography variant="body1" gutterBottom>
              <strong>Holiday Days:</strong> {holidayDays}
            </Typography>
            <Typography variant="body1" gutterBottom>
              <strong>Attendance Rate:</strong> {attendancePercentage}%
            </Typography>
            <Typography variant="body1" gutterBottom>
              <strong>Late Arrivals:</strong> {Math.floor(presentDays * 0.3)} days
            </Typography>
            <Typography variant="body1" gutterBottom>
              <strong>Early Departures:</strong> {Math.floor(presentDays * 0.2)} days
            </Typography>
            <Typography variant="body1">
              <strong>Average Work Hours:</strong> 8.2 hours/day
            </Typography>
          </Box>
          
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Attendance Trend
            </Typography>
            <LinearProgress 
              variant="determinate" 
              value={attendancePercentage} 
              sx={{ 
                height: 12,
                borderRadius: 6,
                backgroundColor: 'rgba(0,0,0,0.1)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 6,
                  background: 'linear-gradient(90deg, #4caf50, #8bc34a)'
                }
              }} 
            />
          </Box>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Detailed Attendance Records
          </Typography>
          <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
            <List dense>
              {attendanceRecords.slice(-10).map((record, index) => (
                <React.Fragment key={index}>
                  <ListItem>
                    <ListItemIcon>
                      {record.status === 'present' ? (
                        <CheckCircle sx={{ color: '#4caf50' }} />
                      ) : record.status === 'absent' ? (
                        <Close sx={{ color: '#f44336' }} />
                      ) : (
                        <LocalHospital sx={{ color: '#2196f3' }} />
                      )}
                    </ListItemIcon>
                    <ListItemText
                      primary={new Date(record.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      secondary={
                        record.status === 'present' 
                          ? `Clock In: ${record.clockIn} | Clock Out: ${record.clockOut}`
                          : record.status === 'absent'
                            ? 'Absent'
                            : 'Holiday'
                      }
                    />
                    <Chip
                      label={record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                      size="small"
                      sx={{
                        backgroundColor: record.status === 'present' ? '#e8f5e8' : 
                                        record.status === 'absent' ? '#ffebee' : '#e3f2fd',
                        color: record.status === 'present' ? '#2e7d32' : 
                              record.status === 'absent' ? '#c62828' : '#1565c0',
                        fontWeight: 600,
                      }}
                    />
                  </ListItem>
                  <Divider />
                </React.Fragment>
              ))}
            </List>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};