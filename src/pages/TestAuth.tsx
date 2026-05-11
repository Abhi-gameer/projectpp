import React, { useEffect, useState } from 'react';
import { Box, Typography, Button } from '@mui/material';

export const TestAuth: React.FC = () => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('hrms_token');
    const storedUser = localStorage.getItem('hrms_user');
    
    setToken(storedToken);
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Failed to parse user:', e);
      }
    }
  }, []);

  const handleClear = () => {
    localStorage.removeItem('hrms_token');
    localStorage.removeItem('hrms_user');
    window.location.reload();
  };

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>
        Authentication Test Page
      </Typography>
      
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6">Local Storage Status:</Typography>
        <Box sx={{ mt: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
          <Typography variant="body1">
            Token: {token ? '✅ EXISTS' : '❌ MISSING'}
          </Typography>
          <Typography variant="body1">
            User Data: {user ? '✅ EXISTS' : '❌ MISSING'}
          </Typography>
          {user && (
            <Typography variant="body1">
              User Email: {user.email}
            </Typography>
          )}
          {user && (
            <Typography variant="body1">
              User Role: {user.role}
            </Typography>
          )}
        </Box>
        
        <Button 
          variant="contained" 
          color="error" 
          onClick={handleClear}
          sx={{ mt: 2 }}
        >
          Clear LocalStorage & Reload
        </Button>
        
        <Button 
          variant="contained" 
          color="primary" 
          onClick={() => window.history.back()}
          sx={{ mt: 2, ml: 2 }}
        >
          Go Back
        </Button>
      </Box>
    </Box>
  );
};
