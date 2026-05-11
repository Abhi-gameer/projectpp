import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Card,
  CardContent,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { 
  Business, 
  Email, 
  Lock, 
  Visibility, 
  VisibilityOff,
  AccountCircle,
  Login as LoginIcon,
  Work
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion as motionConfig } from '../utils/motion';

export const InternLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const userData = await login(email, password);
      // Check if user is an intern
      if (userData.role === 'intern') {
        navigate('/intern-dashboard');
      } else {
        setError('Access denied. This login is for interns only.');
      }
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event: React.MouseEvent) => {
    event.preventDefault();
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 30%, #bae6fd 70%, #7dd3fc 100%)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle at 15% 25%, rgba(59, 130, 246, 0.15) 0%, transparent 25%), radial-gradient(circle at 85% 75%, rgba(14, 165, 233, 0.15) 0%, transparent 25%), radial-gradient(circle at 40% 80%, rgba(2, 132, 199, 0.1) 0%, transparent 30%)',
        },
      }}
    >
      {/* Animated floating elements */}
      <Box
        sx={{
          position: 'absolute',
          top: '-50px',
          left: '-50px',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(14, 165, 233, 0.1) 100%)',
          filter: 'blur(60px)',
          animation: 'float 10s ease-in-out infinite',
        }}
      />
      
      <Box
        sx={{
          position: 'absolute',
          bottom: '-80px',
          right: '-80px',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.2) 0%, rgba(2, 132, 199, 0.15) 100%)',
          filter: 'blur(80px)',
          animation: 'float 14s ease-in-out infinite reverse',
        }}
      />

      <Container 
        maxWidth="sm" 
        sx={{ 
          position: 'relative',
          zIndex: 1,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          py: 4,
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            duration: 0.8,
            ease: "easeOut"
          }}
          style={{ width: '100%' }}
        >
          <Card 
            sx={{ 
              borderRadius: '24px',
              boxShadow: '0 25px 50px -12px rgba(2, 132, 199, 0.25)',
              border: '1px solid rgba(255, 255, 255, 0.6)',
              backdropFilter: 'blur(12px)',
              background: 'rgba(255, 255, 255, 0.85)',
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '6px',
                background: 'linear-gradient(90deg, #3b82f6 0%, #0ea5e9 50%, #0284c7 100%)',
              },
              '&::after': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, transparent 40%)',
              },
            }}
          >
            <CardContent sx={{ p: { xs: 3, md: 5 }, position: 'relative', zIndex: 2 }}>
              {/* Header with Logo */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  mb: 4,
                  justifyContent: 'center',
                }}>
                  <motion.div
                    animate={{ 
                      scale: [1, 1.05, 1],
                      rotate: [0, 3, -3, 0],
                    }}
                    transition={{ 
                      duration: 4,
                      repeat: Infinity,
                      repeatType: "reverse",
                    }}
                  >
                    <Box sx={{
                      width: 70,
                      height: 70,
                      borderRadius: '20px',
                      background: 'linear-gradient(135deg, #3b82f6 0%, #0ea5e9 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 12px 30px rgba(59, 130, 246, 0.4)',
                      mr: 3,
                      position: 'relative',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: -2,
                        left: -2,
                        right: -2,
                        bottom: -2,
                        borderRadius: '22px',
                        background: 'linear-gradient(135deg, #3b82f6, #0ea5e9)',
                        zIndex: -1,
                        opacity: 0.3,
                        filter: 'blur(8px)',
                      },
                    }}>
                      <Box sx={{ position: 'relative', zIndex: 1 }}>
                        <Work sx={{ 
                          color: 'white', 
                          fontSize: '2.5rem',
                          filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))'
                        }} />
                      </Box>
                    </Box>
                  </motion.div>
                  <Box>
                    <Typography 
                      variant="h3" 
                      component="h1" 
                      fontWeight={800}
                      sx={{
                        background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        mb: 1,
                        fontSize: { xs: '1.8rem', sm: '2.2rem' },
                        textShadow: '0 2px 4px rgba(59, 130, 246, 0.2)',
                      }}
                    >
                      Intern Portal
                    </Typography>
                    <Typography 
                      variant="body1" 
                      color="#0ea5e9"
                      fontWeight={600}
                      sx={{ fontSize: '1rem' }}
                    >
                      Login to your intern dashboard
                    </Typography>
                  </Box>
                </Box>
              </motion.div>

              {/* Login Form */}
              <motion.form 
                onSubmit={handleSubmit}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                >
                  <TextField
                    fullWidth
                    label="Email Address"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    margin="normal"
                    required
                    autoFocus
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email sx={{ color: '#0ea5e9' }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '16px',
                        background: 'rgba(255, 255, 255, 0.8)',
                        '&:hover': {
                          background: 'rgba(255, 255, 255, 0.95)',
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#3b82f6',
                          },
                        },
                        '&.Mui-focused': {
                          background: 'white',
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#0ea5e9',
                            borderWidth: '2px',
                          },
                        },
                      },
                      '& .MuiInputLabel-root': {
                        '&.Mui-focused': {
                          color: '#0284c7',
                        },
                      },
                    }}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                >
                  <TextField
                    fullWidth
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    margin="normal"
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock sx={{ color: '#0ea5e9' }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={handleClickShowPassword}
                            onMouseDown={handleMouseDownPassword}
                            edge="end"
                            sx={{ color: '#0ea5e9' }}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '16px',
                        background: 'rgba(255, 255, 255, 0.8)',
                        '&:hover': {
                          background: 'rgba(255, 255, 255, 0.95)',
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#3b82f6',
                          },
                        },
                        '&.Mui-focused': {
                          background: 'white',
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#0ea5e9',
                            borderWidth: '2px',
                          },
                        },
                      },
                      '& .MuiInputLabel-root': {
                        '&.Mui-focused': {
                          color: '#0284c7',
                        },
                      },
                    }}
                  />
                </motion.div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.9 }}
                  >
                    <Alert 
                      severity="error" 
                      sx={{ 
                        mt: 3,
                        borderRadius: '12px',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        background: 'rgba(254, 242, 242, 0.8)',
                      }}
                    >
                      {error}
                    </Alert>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.0 }}
                >
                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    disabled={loading}
                    size="large"
                    startIcon={loading ? undefined : <LoginIcon />}
                    sx={{
                      mt: 4,
                      mb: 3,
                      py: 1.8,
                      borderRadius: '16px',
                      background: 'linear-gradient(135deg, #3b82f6 0%, #0ea5e9 100%)',
                      fontWeight: 700,
                      fontSize: '1.1rem',
                      boxShadow: '0 8px 25px rgba(59, 130, 246, 0.4)',
                      position: 'relative',
                      overflow: 'hidden',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
                        transform: 'translateY(-3px)',
                        boxShadow: '0 15px 35px rgba(14, 165, 233, 0.5)',
                        '&::before': {
                          transform: 'translateX(100%)',
                        },
                      },
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: '-100%',
                        width: '100%',
                        height: '100%',
                        background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
                        transition: 'transform 0.6s ease',
                      },
                      '&:disabled': {
                        background: 'rgba(0, 0, 0, 0.12)',
                        transform: 'none',
                        boxShadow: 'none',
                      },
                    }}
                  >
                    {loading ? 'Signing in...' : 'Sign In'}
                  </Button>
                </motion.div>
              </motion.form>
            </CardContent>
          </Card>
        </motion.div>
      </Container>
    </Box>
  );
};