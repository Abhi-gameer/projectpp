import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DashboardLayout } from './components/Layout/DashboardLayoutModern';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Departments } from './pages/Departments';
import { Employees } from './pages/Employees';
import { EmployeeOnboarding } from './pages/EmployeeOnboarding';
import { LeaveManagement } from './pages/LeaveManagement';
import { HolidayManagement } from './pages/HolidayManagement';
import { AttendanceRequests } from './pages/Attendance';
import { ReportingRoles } from './pages/ReportingRoles';
import { SalaryMaster } from './pages/SalaryMaster';
import { AttendanceCalendar } from './pages/AttendanceCalendar';
import { TaskSheet } from './pages/TaskSheet';
import { TravelReport } from './pages/TravelReport';
import { AttendanceReport } from './pages/AttendanceReport';
import { HolidayList } from './pages/HolidayList';
import { Unauthorized } from './pages/Unauthorized';
import LandingPage from './pages/LandingPage';
import { InternLogin } from './pages/InternLogin';
import { InternDashboard } from './pages/InternDashboard';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#4ade80',
      light: '#86efac',
      dark: '#166534',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#22c55e',
      light: '#4ade80',
      dark: '#15803d',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f0fdf4',
      paper: '#ffffff',
    },
    text: {
      primary: '#166534',
      secondary: '#4ade80',
    },
    success: {
      main: '#22c55e',
      light: '#4ade80',
      dark: '#15803d',
    },
    warning: {
      main: '#f59e0b',
      light: '#fbbf24',
      dark: '#d97706',
    },
    error: {
      main: '#ef4444',
      light: '#f87171',
      dark: '#dc2626',
    },
    info: {
      main: '#0ea5e9',
      light: '#38bdf8',
      dark: '#0284c7',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 800,
      fontSize: '2.5rem',
      lineHeight: 1.2,
    },
    h2: {
      fontWeight: 700,
      fontSize: '2rem',
      lineHeight: 1.3,
    },
    h3: {
      fontWeight: 700,
      fontSize: '1.75rem',
      lineHeight: 1.3,
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.5rem',
      lineHeight: 1.4,
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.25rem',
      lineHeight: 1.4,
    },
    h6: {
      fontWeight: 600,
      fontSize: '1.125rem',
      lineHeight: 1.5,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
    button: {
      fontWeight: 600,
      textTransform: 'none',
      fontSize: '0.875rem',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          fontWeight: 600,
          padding: '12px 24px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          },
        },
        contained: {
          '&:hover': {
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
          border: '1px solid rgba(0, 0, 0, 0.05)',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            transition: 'all 0.2s ease',
            '&:hover': {
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: '#4ade80',
              },
            },
            '&.Mui-focused': {
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: '#4ade80',
                borderWidth: '2px',
              },
            },
          },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          margin: '4px 8px',
          transition: 'all 0.2s ease',
          '&:hover': {
            backgroundColor: 'rgba(74, 222, 128, 0.1)',
          },
          '&.Mui-selected': {
            backgroundColor: '#4ade80',
            color: '#ffffff',
            '&:hover': {
              backgroundColor: '#22c55e',
            },
          },
        },
      },
    },
  },
});

// Placeholder components for remaining modules
const PlaceholderPage: React.FC<{ title: string }> = ({ title }) => (
  <div style={{ padding: '20px' }}>
    <h2>{title}</h2>
    <p>This module is under development and will be implemented soon.</p>
  </div>
);

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager', 'employee']}>
                  <DashboardLayout>
                    <Dashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/departments"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <Departments />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employees"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager']}>
                  <DashboardLayout>
                    <Employees />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/onboarding"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <EmployeeOnboarding />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/leave"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <LeaveManagement />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/holidays"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <HolidayManagement />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/attendance"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager']}>
                  <DashboardLayout>
                    <AttendanceRequests />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/attendance-calendar"
              element={
                <ProtectedRoute allowedRoles={['admin', 'employee', 'manager', 'intern']}>
                  <DashboardLayout>
                    <AttendanceCalendar />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/task-sheet"
              element={
                <ProtectedRoute allowedRoles={['admin', 'employee', 'manager', 'intern']}>
                  <DashboardLayout>
                    <TaskSheet />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/travel-report"
              element={
                <ProtectedRoute allowedRoles={['admin', 'employee', 'manager', 'intern']}>
                  <DashboardLayout>
                    <TravelReport />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/attendance-report"
              element={
                <ProtectedRoute allowedRoles={['admin', 'employee', 'manager', 'intern']}>
                  <DashboardLayout>
                    <AttendanceReport />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/holiday-list"
              element={
                <ProtectedRoute allowedRoles={['admin', 'employee', 'manager', 'intern']}>
                  <DashboardLayout>
                    <HolidayList />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/reporting"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <ReportingRoles />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/salary"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <SalaryMaster />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="/intern-login" element={<InternLogin />} />
            <Route path="/intern-dashboard" element={
              <ProtectedRoute allowedRoles={['intern']}>
                <DashboardLayout>
                  <InternDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            } />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;