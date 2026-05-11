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
import { AttendanceRequests } from './pages/AttendanceRequests';
import { Attendance } from './pages/Attendance';
import { TimeSheet } from './pages/TimeSheet';
import { DataMigration } from './pages/DataMigration';
import { ReportingRoles } from './pages/ReportingRoles';
import { SalaryMaster } from './pages/SalaryMaster';
import { PayrollManagement } from './pages/Payrollmanagement';
import { AttendanceCalendar } from './pages/AttendanceCalendar';
import { Unauthorized } from './pages/Unauthorized';
import LandingPage from './pages/LandingPage';
import { InternLogin } from './pages/InternLogin';
import { InternDashboard } from './pages/InternDashboard';
import { ReportsAnalytics } from './pages/ReportsAnalytics';
import { DocumentManagement } from './pages/Documentmanagement';
import { NotificationsAlerts } from './pages/Notificationsalerts';

// ── New employee-role pages — copy these files into src/pages/ ───────────────
import { EmployeeDashboardMain } from './pages/EmployeeDashboardMain';
import EmployeeProfile from './pages/Employeeprofile';
import { AttendanceReport } from './pages/AttendanceReport';
import { TaskSheet } from './pages/TaskSheet';
import { TravelRequestPage } from './pages/TravelRequest';
import LoanAndReimbursement from './pages/LoanAndReimbursement';
import SalaryWidget from './pages/SalaryWidget';
import BenefitsTracker from './pages/Benefitstracker';
import { SurveyAndFeedback } from './pages/surveyandfeedback';
import { ApplyLeave } from './pages/ApplyLeave';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#f97316',
      light: '#fb923c',
      dark: '#ea580c',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#fb923c',
      light: '#fdba74',
      dark: '#f97316',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f5ede8',
      paper: '#ffffff',
    },
    text: {
      primary: '#2d1a10',
      secondary: '#5a3a2a',
    },
    success: {
      main: '#22c55e',
      light: '#fdba74',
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
    h1: { fontWeight: 800, fontSize: '2.5rem',   lineHeight: 1.2 },
    h2: { fontWeight: 700, fontSize: '2rem',     lineHeight: 1.3 },
    h3: { fontWeight: 700, fontSize: '1.75rem',  lineHeight: 1.3 },
    h4: { fontWeight: 600, fontSize: '1.5rem',   lineHeight: 1.4 },
    h5: { fontWeight: 600, fontSize: '1.25rem',  lineHeight: 1.4 },
    h6: { fontWeight: 600, fontSize: '1.125rem', lineHeight: 1.5 },
    body1:  { fontSize: '1rem',     lineHeight: 1.6 },
    body2:  { fontSize: '0.875rem', lineHeight: 1.5 },
    button: { fontWeight: 600, textTransform: 'none', fontSize: '0.875rem' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          fontWeight: 600,
          padding: '12px 24px',
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
          transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
          },
        },
        contained: {
          '&:hover': { boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
          border: '1px solid rgba(0,0,0,0.05)',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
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
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#f97316' },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#f97316',
              borderWidth: '2px',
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
          '&:hover': { backgroundColor: 'rgba(249,115,22,0.08)' },
          '&.Mui-selected': {
            backgroundColor: '#f97316',
            color: '#ffffff',
            '&:hover': { backgroundColor: '#ea580c' },
          },
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>

            {/* ── Public ───────────────────────────────────────────────────── */}
            <Route path="/"             element={<LandingPage />} />
            <Route path="/login"        element={<Login />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/intern-login" element={<InternLogin />} />
            <Route path="/home"         element={<Navigate to="/" replace />} />

            {/* ── Shared: Admin + Manager ─────────────────────────────────── */}
            <Route path="/dashboard" element={
              <ProtectedRoute allowedRoles={['admin', 'manager']}>
                <DashboardLayout><Dashboard /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/leave" element={
              <ProtectedRoute allowedRoles={['admin', 'manager']}>
                <DashboardLayout><LeaveManagement /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/employees" element={
              <ProtectedRoute allowedRoles={['admin', 'manager']}>
                <DashboardLayout><Employees /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/attendance" element={
              <ProtectedRoute allowedRoles={['admin', 'manager']}>
                <DashboardLayout><Attendance /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/timesheet" element={
              <ProtectedRoute allowedRoles={['admin', 'manager']}>
                <DashboardLayout><TimeSheet /></DashboardLayout>
              </ProtectedRoute>
            }/>

            {/* ── Employee-only ─────────────────────────────────────────────── */}
            <Route path="/employee-dashboard" element={
              <ProtectedRoute allowedRoles={['employee']}>
                <DashboardLayout><EmployeeDashboardMain /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/apply-leave" element={
              <ProtectedRoute allowedRoles={['employee']}>
                <DashboardLayout><ApplyLeave /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/attendance-calendar" element={
              <ProtectedRoute allowedRoles={['manager', 'employee', 'intern']}>
                <DashboardLayout><AttendanceCalendar /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/attendance-requests" element={
              <ProtectedRoute allowedRoles={['employee']}>
                <DashboardLayout><AttendanceRequests /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/profile" element={
              <ProtectedRoute allowedRoles={['employee']}>
                <DashboardLayout><EmployeeProfile /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/attendance-report" element={
              <ProtectedRoute allowedRoles={['manager', 'employee']}>
                <DashboardLayout><AttendanceReport /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/tasks" element={
              <ProtectedRoute allowedRoles={['manager', 'employee']}>
                <DashboardLayout><TaskSheet /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/travel" element={
              <ProtectedRoute allowedRoles={['manager', 'employee']}>
                <DashboardLayout><TravelRequestPage /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/loans" element={
              <ProtectedRoute allowedRoles={['employee']}>
                <DashboardLayout><LoanAndReimbursement /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/my-salary" element={
              <ProtectedRoute allowedRoles={['employee']}>
                <DashboardLayout><SalaryWidget /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/benefits" element={
              <ProtectedRoute allowedRoles={['employee']}>
                <DashboardLayout><BenefitsTracker /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/survey" element={
              <ProtectedRoute allowedRoles={['employee']}>
                <DashboardLayout><SurveyAndFeedback /></DashboardLayout>
              </ProtectedRoute>
            }/>

            {/* ── Admin-only ────────────────────────────────────────────────── */}
            <Route path="/holidays" element={
              <ProtectedRoute allowedRoles={['admin', 'manager']}>
                <DashboardLayout><HolidayManagement /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/departments" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout><Departments /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/onboarding" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout><EmployeeOnboarding /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/data-migration" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout><DataMigration /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/reporting" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout><ReportingRoles /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/salary" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout><SalaryMaster /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/payroll" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout><PayrollManagement /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/reports" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout><ReportsAnalytics /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/documents" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout><DocumentManagement /></DashboardLayout>
              </ProtectedRoute>
            }/>

            <Route path="/notifications" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout><NotificationsAlerts /></DashboardLayout>
              </ProtectedRoute>
            }/>

            {/* ── Intern ───────────────────────────────────────────────────── */}
            <Route path="/intern-dashboard" element={
              <ProtectedRoute allowedRoles={['intern']}>
                <DashboardLayout><InternDashboard /></DashboardLayout>
              </ProtectedRoute>
            }/>

          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;