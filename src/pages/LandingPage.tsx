import React from 'react';
import { motion } from 'framer-motion';
import { 
  Container, 
  Box, 
  Typography, 
  Button, 
  Paper, 
  Chip,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { 
  Business,
  People,
  CalendarToday,
  AttachMoney,
  Notifications,
  CheckCircle,
  ArrowForward,
  EmojiNature,
  Forest
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const LandingPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();

  const features = [
    {
      icon: <People sx={{ fontSize: 40, color: '#4ade80' }} />,
      title: 'Employee Management',
      description: 'Streamline employee data management with intuitive tools and automated processes.'
    },
    {
      icon: <CalendarToday sx={{ fontSize: 40, color: '#4ade80' }} />,
      title: 'Leave Tracking',
      description: 'Effortlessly manage leave requests and track employee time off.'
    },
    {
      icon: <AttachMoney sx={{ fontSize: 40, color: '#4ade80' }} />,
      title: 'Payroll Processing',
      description: 'Automate salary calculations and ensure accurate payroll management.'
    },
    {
      icon: <Notifications sx={{ fontSize: 40, color: '#4ade80' }} />,
      title: 'Real-time Alerts',
      description: 'Stay informed with instant notifications and important updates.'
    }
  ];

  const benefits = [
    'Reduce administrative workload by 70%',
    'Improve employee satisfaction',
    'Ensure compliance with regulations',
    'Gain real-time insights into workforce data'
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 30%, #86efac 70%, #4ade80 100%)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle at 15% 25%, rgba(74, 222, 128, 0.15) 0%, transparent 25%), radial-gradient(circle at 85% 75%, rgba(34, 197, 94, 0.15) 0%, transparent 25%), radial-gradient(circle at 40% 80%, rgba(22, 163, 74, 0.1) 0%, transparent 30%)',
        },
      }}
    >
      {/* Animated floating elements */}
      <Box
        sx={{
          position: 'absolute',
          top: '-80px',
          left: '-80px',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(74, 222, 128, 0.2) 0%, rgba(34, 197, 94, 0.1) 100%)',
          filter: 'blur(80px)',
          animation: 'float 15s ease-in-out infinite',
        }}
      />
      
      <Box
        sx={{
          position: 'absolute',
          bottom: '-120px',
          right: '-120px',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(22, 163, 74, 0.15) 100%)',
          filter: 'blur(100px)',
          animation: 'float 18s ease-in-out infinite reverse',
        }}
      />
      
      <Box
        sx={{
          position: 'absolute',
          top: '30%',
          right: '20%',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(74, 222, 128, 0.15) 0%, rgba(22, 163, 74, 0.1) 100%)',
          filter: 'blur(60px)',
          animation: 'float 12s ease-in-out infinite',
        }}
      />

      {/* Floating particle effects */}
      {[...Array(15)].map((_, i) => (
        <motion.div
          key={i}
          style={{
            position: 'absolute',
            width: Math.random() * 12 + 6,
            height: Math.random() * 12 + 6,
            borderRadius: '50%',
            background: `rgba(74, 222, 128, ${Math.random() * 0.5 + 0.1})`,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.9, 0.2],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: Math.random() * 4 + 3,
            repeat: Infinity,
            delay: Math.random() * 2,
            ease: "easeInOut",
          }}
        />
      ))}

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
        {/* Navigation Bar */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          py: 4,
          position: 'relative',
          zIndex: 3
        }}>
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{
                width: 60,
                height: 60,
                borderRadius: '18px',
                background: 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 12px 30px rgba(74, 222, 128, 0.4)',
              }}>
                <Forest sx={{ 
                  color: 'white', 
                  fontSize: '2rem',
                  filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))'
                }} />
              </Box>
              <Typography 
                variant="h5" 
                fontWeight={800}
                sx={{
                  background: 'linear-gradient(135deg, #166534 0%, #15803d 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 2px 4px rgba(74, 222, 128, 0.2)',
                }}
              >
                HRMS
              </Typography>
            </Box>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Button
              variant="contained"
              onClick={() => navigate('/login')}
              sx={{
                background: 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)',
                fontWeight: 700,
                fontSize: '1rem',
                px: 3,
                py: 1.2,
                borderRadius: '12px',
                boxShadow: '0 8px 25px rgba(74, 222, 128, 0.4)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 15px 35px rgba(34, 197, 94, 0.5)',
                },
              }}
            >
              Sign In
              <ArrowForward sx={{ ml: 1, fontSize: '1.2rem' }} />
            </Button>
          </motion.div>
        </Box>

        {/* Hero Section */}
        <Box sx={{ 
          textAlign: 'center', 
          py: 8, 
          position: 'relative',
          zIndex: 3
        }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <Chip
              label="AI-Powered HR Solutions"
              sx={{
                background: 'linear-gradient(135deg, #4ade80, #22c55e)',
                color: 'white',
                fontWeight: 700,
                px: 3,
                py: 1,
                borderRadius: '30px',
                mb: 3,
              }}
            />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <Typography 
              variant={isMobile ? "h2" : "h1"} 
              fontWeight={900}
              sx={{
                background: 'linear-gradient(135deg, #166534 0%, #15803d 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 3,
                lineHeight: 1.2,
              }}
            >
              Transform Your HR Operations
            </Typography>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <Typography 
              variant="h5"
              color="#22c55e"
              fontWeight={600}
              sx={{ mb: 5, maxWidth: '700px', mx: 'auto' }}
            >
              Experience the future of human resource management with our AI-powered platform designed to streamline operations and enhance employee experience.
            </Typography>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/login')}
              sx={{
                background: 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)',
                fontWeight: 700,
                fontSize: '1.2rem',
                px: 5,
                py: 2,
                borderRadius: '16px',
                boxShadow: '0 12px 30px rgba(74, 222, 128, 0.4)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                  transform: 'translateY(-4px)',
                  boxShadow: '0 20px 40px rgba(34, 197, 94, 0.5)',
                },
              }}
            >
              Get Started Today
              <ArrowForward sx={{ ml: 1.5, fontSize: '1.5rem' }} />
            </Button>
          </motion.div>
        </Box>

        {/* Features Section */}
        <Box sx={{ py: 8, position: 'relative', zIndex: 3 }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            style={{ textAlign: 'center', marginBottom: 6 }}
          >
            <Typography 
              variant="h3" 
              fontWeight={800}
              sx={{
                background: 'linear-gradient(135deg, #166534 0%, #15803d 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 2,
              }}
            >
              Powerful Features
            </Typography>
            <Typography 
              variant="h6" 
              color="#22c55e"
              fontWeight={600}
              sx={{ maxWidth: '600px', mx: 'auto' }}
            >
              Everything you need to manage your workforce efficiently
            </Typography>
          </motion.div>

          <Box sx={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: 4,
            justifyContent: 'center'
          }}>
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 + index * 0.1 }}
                style={{ 
                  flex: '1 1 300px', 
                  maxWidth: '300px',
                  minWidth: '280px'
                }}
              >
                <Paper
                  sx={{
                    p: 4,
                    height: '100%',
                    borderRadius: '20px',
                    background: 'rgba(255, 255, 255, 0.85)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.6)',
                    boxShadow: '0 10px 30px rgba(22, 101, 52, 0.15)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-10px)',
                      boxShadow: '0 20px 40px rgba(22, 101, 52, 0.25)',
                    },
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '4px',
                      background: 'linear-gradient(90deg, #4ade80, #22c55e)',
                    },
                  }}
                >
                  <Box sx={{ textAlign: 'center', mb: 3 }}>
                    {feature.icon}
                  </Box>
                  <Typography 
                    variant="h6" 
                    fontWeight={700}
                    sx={{ 
                      color: '#166534', 
                      mb: 1,
                      minHeight: '28px'
                    }}
                  >
                    {feature.title}
                  </Typography>
                  <Typography 
                    variant="body2" 
                    color="#4ade80"
                    sx={{ lineHeight: 1.6 }}
                  >
                    {feature.description}
                  </Typography>
                </Paper>
              </motion.div>
            ))}
          </Box>
        </Box>

        {/* Benefits Section */}
        <Box sx={{ py: 8, position: 'relative', zIndex: 3 }}>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', md: 'row' }, 
            alignItems: 'center', 
            gap: 6 
          }}>
            <Box sx={{ flex: 1 }}>
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.9 }}
              >
                <Typography 
                  variant="h3" 
                  fontWeight={800}
                  sx={{
                    background: 'linear-gradient(135deg, #166534 0%, #15803d 100%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    mb: 4,
                  }}
                >
                  Why Choose Our HR Solution?
                </Typography>
                <Typography 
                  variant="h6" 
                  color="#22c55e"
                  fontWeight={600}
                  sx={{ mb: 4 }}
                >
                  Empower your team with cutting-edge HR technology
                </Typography>
                <Box>
                  {benefits.map((benefit, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: 1.0 + index * 0.1 }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <CheckCircle sx={{ color: '#4ade80', mr: 2, fontSize: '1.5rem' }} />
                        <Typography variant="h6" color="#166534" fontWeight={600}>
                          {benefit}
                        </Typography>
                      </Box>
                    </motion.div>
                  ))}
                </Box>
              </motion.div>
            </Box>
            <Box sx={{ flex: 1 }}>
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 1.2 }}
              >
                <Box sx={{
                  borderRadius: '24px',
                  background: 'rgba(255, 255, 255, 0.85)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.6)',
                  boxShadow: '0 20px 50px rgba(22, 101, 52, 0.2)',
                  p: 5,
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '6px',
                        background: 'linear-gradient(90deg, #4ade80, #22c55e)',
                      },
                }}>
                  <Box sx={{ textAlign: 'center', mb: 4 }}>
                    <EmojiNature sx={{ fontSize: '4rem', color: '#4ade80', mb: 2 }} />
                    <Typography variant="h4" fontWeight={800} color="#166534">
                      Streamlined HR Experience
                    </Typography>
                  </Box>
                  <Typography variant="body1" color="#22c55e" align="center" paragraph>
                    Our intuitive platform makes HR management effortless, allowing you to focus on what matters most - your people.
                  </Typography>
                </Box>
              </motion.div>
            </Box>
          </Box>
        </Box>

        {/* CTA Section */}
        <Box sx={{ py: 8, textAlign: 'center', position: 'relative', zIndex: 3 }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.4 }}
          >
            <Typography 
              variant="h3" 
              fontWeight={800}
              sx={{
                background: 'linear-gradient(135deg, #166534 0%, #15803d 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 3,
              }}
            >
              Ready to Transform Your HR?
            </Typography>
            <Typography 
              variant="h6" 
              color="#22c55e"
              fontWeight={600}
              sx={{ mb: 5, maxWidth: '600px', mx: 'auto' }}
            >
              Join thousands of companies already using our AI-powered HR solution
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/login')}
              sx={{
                background: 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)',
                fontWeight: 700,
                fontSize: '1.3rem',
                px: 6,
                py: 2.5,
                borderRadius: '20px',
                boxShadow: '0 15px 35px rgba(74, 222, 128, 0.4)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                  transform: 'translateY(-4px)',
                  boxShadow: '0 25px 45px rgba(34, 197, 94, 0.5)',
                },
              }}
            >
              Start Your Free Trial
              <ArrowForward sx={{ ml: 1.5, fontSize: '1.5rem' }} />
            </Button>
          </motion.div>
        </Box>

        {/* Footer */}
        <Box sx={{ py: 4, textAlign: 'center', position: 'relative', zIndex: 3 }}>
          <Typography variant="body2" color="#22c55e" fontWeight={600}>
            © 2026 HRMS All rights reserved.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default LandingPage;