import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Container,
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
  Email, 
  Lock, 
  Visibility, 
  VisibilityOff,
  Login as LoginIcon,
  Forest
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion as motionConfig } from '../utils/motion';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('📝 Login form submitted');
    setLoading(true);
    setError('');
    
    try {
      const userData = await login(email, password);
      // replace:true removes /login from history so back-button can't return to it
      if (userData.role === 'intern') {
        navigate('/intern-dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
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
        background: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 40%, #fed7aa 70%, #fddcb0 100%)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle at 15% 25%, rgba(249,115,22,0.10) 0%, transparent 30%), radial-gradient(circle at 85% 75%, rgba(251,146,60,0.08) 0%, transparent 30%), radial-gradient(circle at 40% 80%, rgba(234,88,12,0.06) 0%, transparent 35%)',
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
          background: 'linear-gradient(135deg, rgba(249,115,22,0.18) 0%, rgba(251,146,60,0.10) 100%)',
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
          background: 'linear-gradient(135deg, rgba(234,88,12,0.18) 0%, rgba(194,65,12,0.12) 100%)',
          filter: 'blur(80px)',
          animation: 'float 14s ease-in-out infinite reverse',
        }}
      />
      
      <Box
        sx={{
          position: 'absolute',
          top: '20%',
          right: '15%',
          width: '150px',
          height: '150px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(249,115,22,0.12) 0%, rgba(194,65,12,0.08) 100%)',
        }}
      />
      
      <Box
        sx={{
          position: 'absolute',
          bottom: '30%',
          left: '20%',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(251,146,60,0.12) 0%, rgba(194,65,12,0.08) 100%)',
          filter: 'blur(50px)',
          animation: 'float 12s ease-in-out infinite reverse',
        }}
      />

      {/* Floating particle effects */}
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          style={{
            position: 'absolute',
            width: Math.random() * 10 + 5,
            height: Math.random() * 10 + 5,
            borderRadius: '50%',
            background: `rgba(249, 115, 22, ${Math.random() * 0.35 + 0.08})`,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -20, 0],
            opacity: [0.3, 0.8, 0.3],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: Math.random() * 3 + 2,
            repeat: Infinity,
            delay: Math.random() * 2,
            ease: "easeInOut",
          }}
        />
      ))}

      <Container 
        maxWidth="lg" 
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
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            {/* Login Card */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              style={{ width: '100%', maxWidth: '450px' }}
            >
              <Card 
                sx={{ 
                  borderRadius: '24px',
                  boxShadow: '0 25px 60px -12px rgba(249,115,22,0.20)',
                  border: '1px solid rgba(255,255,255,0.85)',
                  backdropFilter: 'blur(20px) saturate(160%)',
                  background: 'rgba(255,255,255,0.68)',
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    background: 'linear-gradient(90deg, #f97316 0%, #fb923c 50%, #fbbf24 100%)',
                  },
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'linear-gradient(135deg, rgba(249,115,22,0.06) 0%, transparent 50%)',
                    pointerEvents: 'none',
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
                          background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 12px 30px rgba(249,115,22,0.40)',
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
                            background: 'linear-gradient(135deg, #f97316, #ea580c)',
                            zIndex: -1,
                            opacity: 0.4,
                            filter: 'blur(8px)',
                          },
                        }}>
                          <Box sx={{ position: 'relative', zIndex: 1 }}>
                            <Forest sx={{ 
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
                            background: 'linear-gradient(135deg, #2d1a10 0%, #f97316 100%)',
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            mb: 1,
                            fontSize: { xs: '1.8rem', sm: '2.2rem' },
                            textShadow: '0 2px 4px rgba(249,115,22,0.2)',
                            fontFamily: '"Syne", sans-serif',
                          }}
                        >
                           HRMS
                        </Typography>
                        <Typography 
                          variant="body1" 
                          color="#9a7060"
                          fontWeight={600}
                          sx={{ fontSize: '1rem', fontFamily: '"DM Sans", sans-serif' }}
                        >
                          Human Resource Management System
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
                              <Email sx={{ color: '#f97316' }} />
                            </InputAdornment>
                          ),
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: '14px',
                            background: 'rgba(255,255,255,0.75)',
                            '& input': { color: '#2d1a10', fontFamily: '"DM Sans", sans-serif' },
                            '& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus, & input:-webkit-autofill:active': {
                              WebkitBoxShadow: '0 0 0 100px rgba(255,247,237,0.95) inset !important',
                              WebkitTextFillColor: '#2d1a10 !important',
                              caretColor: '#2d1a10',
                              borderRadius: '14px',
                            },
                            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(180,120,80,.28)' },
                            '&:hover': {
                              background: 'rgba(255,255,255,0.90)',
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#f97316',
                              },
                            },
                            '&.Mui-focused': {
                              background: 'rgba(255,255,255,1)',
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#f97316',
                                borderWidth: '2px',
                              },
                            },
                          },
                          '& .MuiInputLabel-root': {
                            color: '#9a7060',
                            fontFamily: '"DM Sans", sans-serif',
                            '&.Mui-focused': {
                              color: '#f97316',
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
                              <Lock sx={{ color: '#f97316' }} />
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                aria-label="toggle password visibility"
                                onClick={handleClickShowPassword}
                                onMouseDown={handleMouseDownPassword}
                                edge="end"
                                sx={{ color: '#f97316', transition: 'color .2s', '&:hover': { color: '#ea580c' } }}
                              >
                                {showPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: '14px',
                            background: 'rgba(255,255,255,0.75)',
                            '& input': { color: '#2d1a10', fontFamily: '"DM Sans", sans-serif' },
                            '& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus, & input:-webkit-autofill:active': {
                              WebkitBoxShadow: '0 0 0 100px rgba(255,247,237,0.95) inset !important',
                              WebkitTextFillColor: '#2d1a10 !important',
                              caretColor: '#2d1a10',
                              borderRadius: '14px',
                            },
                            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(180,120,80,.28)' },
                            '&:hover': {
                              background: 'rgba(255,255,255,0.90)',
                              '& .MuiOutlinedInput-notchedOutline': { borderColor: '#f97316' },
                            },
                            '&.Mui-focused': {
                              background: 'rgba(255,255,255,1)',
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#f97316',
                                borderWidth: '2px',
                              },
                            },
                          },
                          '& .MuiInputLabel-root': {
                            color: '#9a7060',
                            fontFamily: '"DM Sans", sans-serif',
                            '&.Mui-focused': { color: '#f97316' },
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
                            border: '1px solid rgba(239, 68, 68, 0.25)',
                            background: 'rgba(30, 8, 8, 0.7)',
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
                          borderRadius: '14px',
                          background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                          fontWeight: 700,
                          fontSize: '1.1rem',
                          fontFamily: '"DM Sans", sans-serif',
                          letterSpacing: '0.03em',
                          boxShadow: '0 8px 28px rgba(249,115,22,0.40)',
                          position: 'relative',
                          overflow: 'hidden',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)',
                            transform: 'translateY(-3px)',
                            boxShadow: '0 16px 40px rgba(249,115,22,0.50)',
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
                            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.15), transparent)',
                            transition: 'transform 0.6s ease',
                          },
                          '&:disabled': {
                            background: 'rgba(249,115,22,0.15)',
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
          </Box>
        </motion.div>
      </Container>
    </Box>
  );
};