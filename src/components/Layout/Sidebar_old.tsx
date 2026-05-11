import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Box,
  Divider,
} from '@mui/material';
import {
  Dashboard,
  People,
  Business,
  CalendarToday,
  Assessment,
  AttachMoney,
  ExitToApp,
  PersonAdd,
  EventAvailable,
  AccountTree,
  Task,
  Flight,
  Article,
  ListAlt,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const drawerWidth = 280;

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onMobileClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const menuItems = [
    { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard', roles: ['admin', 'employee', 'manager'] },
    { text: 'Attendance Calendar', icon: <CalendarToday />, path: '/attendance-calendar', roles: ['admin', 'employee', 'manager', 'intern'] },
    { text: 'Leave Management', icon: <CalendarToday />, path: '/leave', roles: ['admin', 'employee', 'manager', 'intern'] },
    { text: 'Task Sheet', icon: <Task />, path: '/task-sheet', roles: ['admin', 'employee', 'manager', 'intern'] },
    { text: 'Travel Report', icon: <Flight />, path: '/travel-report', roles: ['admin', 'employee', 'manager', 'intern'] },
    { text: 'Attendance Report', icon: <Assessment />, path: '/attendance-report', roles: ['admin', 'employee', 'manager', 'intern'] },
    { text: 'Holiday List', icon: <EventAvailable />, path: '/holiday-list', roles: ['admin', 'employee', 'manager', 'intern'] },
    
    // Intern-specific modules
    { text: 'Attendance Calendar', icon: <CalendarToday />, path: '/intern-attendance-calendar', roles: ['intern'] },
    { text: 'Leave Management', icon: <CalendarToday />, path: '/intern-leave-management', roles: ['intern'] },
    { text: 'Task Sheet', icon: <Task />, path: '/intern-task-sheet', roles: ['intern'] },
    { text: 'Attendance Report', icon: <Assessment />, path: '/intern-attendance-report', roles: ['intern'] },
    { text: 'Travel Requests', icon: <Flight />, path: '/intern-travel-requests', roles: ['intern'] },
    { text: 'Holidays', icon: <EventAvailable />, path: '/intern-holidays', roles: ['intern'] },
    
    { text: 'Departments', icon: <Business />, path: '/departments', roles: ['admin'] },
    { text: 'Employee Onboarding', icon: <PersonAdd />, path: '/onboarding', roles: ['admin'] },
    { text: 'Manage Employees', icon: <People />, path: '/employees', roles: ['admin', 'manager'] },
    { text: 'Holiday Management', icon: <EventAvailable />, path: '/holidays', roles: ['admin'] },
    { text: 'Attendance Requests', icon: <Assessment />, path: '/attendance', roles: ['admin', 'manager'] },
    { text: 'Reporting Roles', icon: <AccountTree />, path: '/reporting', roles: ['admin'] },
    { text: 'Salary Master', icon: <AttachMoney />, path: '/salary', roles: ['admin'] },
  ];

  const filteredMenuItems = menuItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  const handleNavigation = (path: string) => {
    navigate(path);
    onMobileClose();
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const drawer = (
    <Box>
      <Toolbar>
        <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          HRMS
        </Typography>
      </Toolbar>
      <Divider />
      
      <Box sx={{ p: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Welcome, {user?.firstName} {user?.lastName}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {(user?.role && user.role.charAt(0).toUpperCase() + user.role.slice(1)) || ''} • {user?.employeeId}
        </Typography>
      </Box>
      <Divider />

      <List>
        {filteredMenuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              onClick={() => handleNavigation(item.path)}
              selected={location.pathname === item.path}
              sx={{
                '&.Mui-selected': {
                  backgroundColor: 'primary.main',
                  color: 'white',
                  '& .MuiListItemIcon-root': {
                    color: 'white',
                  },
                  '&:hover': {
                    backgroundColor: 'primary.dark',
                  },
                },
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Box sx={{ position: 'absolute', bottom: 0, width: '100%' }}>
        <Divider />
        <ListItem disablePadding>
          <ListItemButton onClick={handleLogout}>
            <ListItemIcon>
              <ExitToApp />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItemButton>
        </ListItem>
      </Box>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
    >
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
      >
        {drawer}
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
        open
      >
        {drawer}
      </Drawer>
    </Box>
  );
};