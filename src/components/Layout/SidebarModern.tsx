// src/components/Layout/SidebarModern.tsx

import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Avatar, Drawer, Tooltip,
  ListItemButton, ListItemIcon, ListItemText,
} from '@mui/material';
import {
  Dashboard, People, Business, CalendarToday, Assessment,
  AttachMoney, ExitToApp, PersonAdd, EventAvailable, AccountTree,
  TrendingUp, Assignment, FlightTakeoff, LocalHospital, Schedule,
  ChevronRight, ExpandMore, Payments,
  BarChart, FolderOpen, NotificationsActive, MoveToInbox,
  Person, ReceiptLong, AccountBalance, CardGiftcard, RateReview,
  AccessTime, WorkHistory,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const EW = 268;
const CW = 68;

const CSS = `
@keyframes sbIn   { from{opacity:0;transform:translateX(-18px)} to{opacity:1;transform:translateX(0)} }
@keyframes fadeUp { from{opacity:0;transform:translateY(8px)}   to{opacity:1;transform:translateY(0)} }
@keyframes pulse  {
  0%,100%{box-shadow:0 0 0 0 rgba(251,146,60,.45)}
  60%    {box-shadow:0 0 0 7px rgba(251,146,60,0)}
}
@keyframes subIn  { from{opacity:0;max-height:0} to{opacity:1;max-height:400px} }
`;

interface NavChild { text: string; path: string }
interface NavItem {
  text: string; icon: React.ReactNode; path: string; roles: string[];
  children?: NavChild[];
}
interface SidebarProps { mobileOpen: boolean; onMobileClose: () => void }

const ROLE_COL: Record<string, string> = {
  admin: '#f97316', manager: '#8b5cf6', employee: '#10b981', intern: '#22c55e',
};


export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onMobileClose }) => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user, logout } = useAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [openItem,  setOpenItem]  = useState<string | null>('Dashboard');
  const [ready,     setReady]     = useState(false);

  useEffect(() => {
    const id = 'hrms-sb-css';
    if (!document.getElementById(id)) {
      const s = document.createElement('style');
      s.id = id; s.textContent = CSS;
      document.head.appendChild(s);
    }
    setTimeout(() => setReady(true), 40);
  }, []);

  // ─────────────────────────────────────────────────────────────────────────────
  // NAV ITEMS — role field controls which role(s) can see each item
  // ─────────────────────────────────────────────────────────────────────────────
  const items: NavItem[] = [

    // ── ADMIN only ────────────────────────────────────────────────────────────────
    { text: 'Dashboard',            icon: <Dashboard sx={{fontSize:19}}/>,          path: '/dashboard',          roles: ['admin'] },
    { text: 'Leave Management',     icon: <CalendarToday sx={{fontSize:19}}/>,      path: '/leave',              roles: ['admin'] },
    { text: 'Manage Employees',     icon: <People sx={{fontSize:19}}/>,             path: '/employees',          roles: ['admin'] },
    { text: 'Attendance',           icon: <Assessment sx={{fontSize:19}}/>,         path: '/attendance',         roles: ['admin'] },
    { text: 'Time Sheet',           icon: <Assignment sx={{fontSize:19}}/>,         path: '/timesheet',          roles: ['admin'] },
    { text: 'Holiday Management',   icon: <EventAvailable sx={{fontSize:19}}/>,     path: '/holidays',           roles: ['admin'] },
    { text: 'Departments',          icon: <Business sx={{fontSize:19}}/>,           path: '/departments',        roles: ['admin'] },
    { text: 'Employee Onboarding',  icon: <PersonAdd sx={{fontSize:19}}/>,          path: '/onboarding',         roles: ['admin'] },
    { text: 'Data Migration',       icon: <MoveToInbox sx={{fontSize:19}}/>,        path: '/data-migration',     roles: ['admin'] },
    { text: 'Reporting Roles',      icon: <AccountTree sx={{fontSize:19}}/>,        path: '/reporting',          roles: ['admin'] },
    { text: 'Salary Master',        icon: <AttachMoney sx={{fontSize:19}}/>,        path: '/salary',             roles: ['admin'] },
    { text: 'Payroll Management',   icon: <Payments sx={{fontSize:19}}/>,           path: '/payroll',            roles: ['admin'] },
    { text: 'Reports & Analytics',  icon: <BarChart sx={{fontSize:19}}/>,           path: '/reports',            roles: ['admin'] },
    { text: 'Document Management',  icon: <FolderOpen sx={{fontSize:19}}/>,         path: '/documents',          roles: ['admin'] },
    { text: 'Notifications & Alerts',icon: <NotificationsActive sx={{fontSize:19}}/>,path: '/notifications',     roles: ['admin'] },

    // ── MANAGER only ─────────────────────────────────────────────────────────────
    { text: 'Dashboard',            icon: <Dashboard sx={{fontSize:19}}/>,          path: '/dashboard',          roles: ['manager'] },
    { text: 'Leave Management',     icon: <CalendarToday sx={{fontSize:19}}/>,      path: '/leave',              roles: ['manager'] },
    { text: 'Manage Employees',     icon: <People sx={{fontSize:19}}/>,             path: '/employees',          roles: ['manager'] },
    { text: 'Attendance',           icon: <Assessment sx={{fontSize:19}}/>,         path: '/attendance',         roles: ['manager'] },
    { text: 'Time Sheet',           icon: <Assignment sx={{fontSize:19}}/>,         path: '/timesheet',          roles: ['manager'] },
    { text: 'Attendance Calendar',  icon: <EventAvailable sx={{fontSize:19}}/>,     path: '/attendance-calendar',roles: ['manager'] },
    { text: 'Attendance Report',    icon: <WorkHistory sx={{fontSize:19}}/>,        path: '/attendance-report',  roles: ['manager'] },
    { text: 'Task Sheet',           icon: <Assignment sx={{fontSize:19}}/>,         path: '/tasks',              roles: ['manager'] },
    { text: 'Travel Requests',      icon: <FlightTakeoff sx={{fontSize:19}}/>,      path: '/travel',             roles: ['manager'] },
    { text: 'Holiday Management',   icon: <EventAvailable sx={{fontSize:19}}/>,     path: '/holidays',           roles: ['manager'] },

    // ── EMPLOYEE only ─────────────────────────────────────────────────────────────
    { text: 'My Dashboard',         icon: <Dashboard sx={{fontSize:19}}/>,          path: '/employee-dashboard', roles: ['employee'] },
    { text: 'My Profile',           icon: <Person sx={{fontSize:19}}/>,             path: '/profile',            roles: ['employee'] },
    { text: 'My Salary',            icon: <ReceiptLong sx={{fontSize:19}}/>,        path: '/my-salary',          roles: ['employee'] },
    { text: 'Benefits',             icon: <CardGiftcard sx={{fontSize:19}}/>,       path: '/benefits',           roles: ['employee'] },
    { text: 'Survey & Feedback',    icon: <RateReview sx={{fontSize:19}}/>,         path: '/survey',             roles: ['employee'] },
    { text: 'Apply Leave',          icon: <CalendarToday sx={{fontSize:19}}/>,      path: '/apply-leave',        roles: ['employee'] },
    { text: 'Attendance Calendar',  icon: <EventAvailable sx={{fontSize:19}}/>,     path: '/attendance-calendar',roles: ['employee'] },
    { text: 'Attendance Requests',  icon: <AccessTime sx={{fontSize:19}}/>,         path: '/attendance-requests',roles: ['employee'] },
    { text: 'Attendance Report',    icon: <WorkHistory sx={{fontSize:19}}/>,        path: '/attendance-report',  roles: ['employee'] },
    { text: 'Task Sheet',           icon: <Assignment sx={{fontSize:19}}/>,         path: '/tasks',              roles: ['employee'] },
    { text: 'Travel Requests',      icon: <FlightTakeoff sx={{fontSize:19}}/>,      path: '/travel',             roles: ['employee'] },
    { text: 'Loans & Reimbursement',icon: <AccountBalance sx={{fontSize:19}}/>,     path: '/loans',              roles: ['employee'] },
  ];

  // Intern sub-sections — mirrors InternSidebarModern
  const internSections = [
    {
     
      items: [
        { text: 'Dashboard',          icon: <Dashboard sx={{ fontSize: 17 }} />,        path: '/intern-dashboard' },
        { text: 'My Profile',         icon: <Person sx={{ fontSize: 17 }} />,            path: '/intern-dashboard?tab=10' },
      ],
    },
    {
      
      items: [
        { text: 'Attendance',         icon: <CalendarToday sx={{ fontSize: 17 }} />,     path: '/intern-dashboard?tab=0' },
        { text: 'Leave Management',   icon: <LocalHospital sx={{ fontSize: 17 }} />,     path: '/intern-dashboard?tab=1' },
      ],
    },
    {
     
      items: [
        { text: 'Payslips / Stipend', icon: <AttachMoney sx={{ fontSize: 17 }} />,       path: '/intern-dashboard?tab=11' },
        { text: 'Reimbursements',     icon: <ReceiptLong sx={{ fontSize: 17 }} />,       path: '/intern-dashboard?tab=12' },
      ],
    },
    {
      
      items: [
        { text: 'Tasks & Workflow',   icon: <Assignment sx={{ fontSize: 17 }} />,        path: '/intern-dashboard?tab=2' },
      ],
    },
    {
      
      items: [
        { text: 'Org Chart',          icon: <AccountTree sx={{ fontSize: 17 }} />,       path: '/intern-dashboard?tab=13' },
        { text: 'Announcements',      icon: <NotificationsActive sx={{ fontSize: 17 }} />, path: '/intern-dashboard?tab=14' },
        { text: 'Feedback',           icon: <RateReview sx={{ fontSize: 17 }} />,        path: '/intern-dashboard?tab=15' },
        { text: 'Notifications',      icon: <NotificationsActive sx={{ fontSize: 17 }} />, path: '/intern-dashboard?tab=16' },
      ],
    },
  ];

  const filtered = items.filter(i => user && i.roles.includes(user.role));
  const isIntern  = user?.role === 'intern';
  const rColor    = ROLE_COL[user?.role ?? ''] ?? '#94a3b8';

  const go = (path: string) => { navigate(path); onMobileClose(); };

  // ─────────────────────────────────────────────────────────────────────────────
  const Content = ({ mobile = false }: { mobile?: boolean }) => {
    const exp = mobile || !collapsed;

    return (
      <Box sx={{
        height: '100%', display: 'flex', flexDirection: 'column',
        width: exp ? EW : CW,
        transition: 'width .32s cubic-bezier(.4,0,.2,1)',
        overflow: 'hidden',
        background: 'rgba(238,224,218,0.78)',
        backdropFilter: 'blur(28px) saturate(170%)',
        WebkitBackdropFilter: 'blur(28px) saturate(170%)',
        borderRight: '1px solid rgba(255,255,255,0.6)',
        boxShadow: '4px 0 28px rgba(160,80,40,.1), inset -1px 0 0 rgba(255,255,255,.75)',
        borderRadius: mobile ? 0 : '0 22px 22px 0',
        animation: ready ? 'sbIn .4s cubic-bezier(.4,0,.2,1) both' : 'none',
      }}>

        {/* ── PROFILE HEADER ── */}
        <Box sx={{
          display: 'flex', alignItems: 'center',
          justifyContent: exp ? 'space-between' : 'center',
          px: exp ? 2.2 : 1, pt: 2.8, pb: 2,
          animation: 'fadeUp .4s .05s both',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.4 }}>
            <Box sx={{ position: 'relative', flexShrink: 0 }}>
              <Avatar sx={{
                width: 42, height: 42,
                background: `linear-gradient(135deg,${rColor},${rColor}88)`,
                fontSize: '.9rem', fontWeight: 700,
                animation: 'pulse 3s ease-in-out infinite',
                boxShadow: `0 3px 10px ${rColor}44`,
              }}>
                {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
              </Avatar>
              <Box sx={{
                position: 'absolute', bottom: 1, right: 1,
                width: 9, height: 9, borderRadius: '50%',
                bgcolor: '#22c55e', border: '2px solid rgba(238,224,218,.9)',
              }}/>
            </Box>

            {exp && (
              <Box sx={{ animation: 'fadeUp .3s .1s both', overflow: 'hidden' }}>
                <Typography sx={{
                  fontSize: '.57rem', fontWeight: 700, letterSpacing: 1.6,
                  textTransform: 'uppercase', color: '#b08878', lineHeight: 1, mb: .28,
                }}>
                  {user?.role ?? 'User'}
                </Typography>
                <Typography sx={{
                  fontSize: '.92rem', fontWeight: 700, color: '#2d1a10',
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 128,
                }}>
                  {user?.firstName} {user?.lastName}
                </Typography>
              </Box>
            )}
          </Box>

          {!mobile && (
            <Box onClick={() => setCollapsed(c => !c)} sx={{
              width: 26, height: 26, borderRadius: '50%',
              bgcolor: 'rgba(255,255,255,.65)',
              border: '1px solid rgba(255,255,255,.85)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', flexShrink: 0,
              boxShadow: '0 2px 8px rgba(0,0,0,.07)',
              transition: 'all .2s',
              '&:hover': { bgcolor: 'rgba(249,115,22,.15)', borderColor: 'rgba(249,115,22,.4)' },
            }}>
              <ChevronRight sx={{
                fontSize: 15, color: '#9a7060',
                transform: exp ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform .3s',
              }}/>
            </Box>
          )}
        </Box>

        {/* ── SECTION LABEL ── */}
        {exp && (
          <Typography sx={{
            fontSize: '.57rem', fontWeight: 700, letterSpacing: 1.9,
            textTransform: 'uppercase', color: '#b08878',
            px: 2.5, pb: .9, display: 'block',
            animation: 'fadeUp .4s .12s both',
          }}>
            Main
          </Typography>
        )}

        {/* ── NAV LIST ── */}
        <Box sx={{
          flexGrow: 1, overflowY: 'auto', overflowX: 'hidden', px: 1.2,
          '&::-webkit-scrollbar': { width: 3 },
          '&::-webkit-scrollbar-thumb': { background: 'rgba(180,100,60,.15)', borderRadius: 3 },
        }}>

          {!isIntern && filtered.map((item, idx) => {
            const active  = location.pathname === item.path ||
                            item.children?.some(c => c.path === location.pathname);
            const isOpen  = openItem === item.text;
            const hasKids = !!item.children?.length;

            return (
              <Box key={item.text} sx={{ animation: `fadeUp .35s ${.08 + idx * .04}s both` }}>

                <Tooltip title={!exp ? item.text : ''} placement="right">
                  <ListItemButton
                    onClick={() => {
                      if (hasKids) setOpenItem(isOpen ? null : item.text);
                      else go(item.path);
                    }}
                    sx={{
                      borderRadius: '12px',
                      px: exp ? 1.6 : 1.3,
                      py: 1.05, mb: .3,
                      justifyContent: exp ? 'flex-start' : 'center',
                      minHeight: 42,
                      transition: 'all .22s',
                      background: active ? 'rgba(255,255,255,.80)' : 'transparent',
                      boxShadow: active ? '0 2px 10px rgba(0,0,0,.07)' : 'none',
                      border: active ? '1px solid rgba(255,255,255,.9)' : '1px solid transparent',
                      '&:hover': {
                        background: 'rgba(255,255,255,.52)',
                        transform: exp ? 'translateX(3px)' : 'scale(1.05)',
                      },
                      '& .MuiListItemIcon-root': {
                        minWidth: exp ? 34 : 0,
                        color: active ? '#f97316' : '#7c6055',
                      },
                    }}
                  >
                    <ListItemIcon>{item.icon}</ListItemIcon>
                    {exp && <>
                      <ListItemText
                        primary={item.text}
                        primaryTypographyProps={{
                          fontSize: '.875rem',
                          fontWeight: active ? 700 : 500,
                          color: active ? '#1e0f08' : '#5a3a2a',
                          noWrap: true,
                        }}
                      />
                      {hasKids && (
                        <ExpandMore sx={{
                          fontSize: 17, color: '#b08878', flexShrink: 0,
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform .25s',
                        }}/>
                      )}
                    </>}
                  </ListItemButton>
                </Tooltip>

                {/* sub-items */}
                {exp && hasKids && isOpen && (
                  <Box sx={{
                    ml: 3.2, mb: .6,
                    borderLeft: '2px solid rgba(180,120,80,.2)',
                    pl: 1.4,
                    animation: 'subIn .22s ease both',
                    overflow: 'hidden',
                  }}>
                    {item.children!.map(child => {
                      const ca = location.pathname === child.path;
                      return (
                        <Box
                          key={child.text}
                          onClick={() => go(child.path)}
                          sx={{
                            py: .72, px: 1, mb: .1,
                            borderRadius: '8px', cursor: 'pointer',
                            transition: 'all .18s',
                            background: ca ? 'rgba(249,115,22,.1)' : 'transparent',
                            '&:hover': { background: 'rgba(249,115,22,.07)', pl: 1.5 },
                          }}
                        >
                          <Typography sx={{
                            fontSize: '.82rem',
                            fontWeight: ca ? 700 : 400,
                            color: ca ? '#c2410c' : '#7c6055',
                          }}>
                            {child.text}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </Box>
            );
          })}

          {/* ── Intern sections ── */}
          {isIntern && internSections.map(sec => (
            <Box key={sec.section} sx={{ mt: 1.5 }}>
              {exp && (
                <Typography sx={{
                  fontSize: '.57rem', fontWeight: 700, letterSpacing: 1.9,
                  textTransform: 'uppercase', color: '#b08878', px: 1, pb: .6, display: 'block',
                }}>
                  {sec.section}
                </Typography>
              )}
              {sec.items.map(it => {
                const fullPath = location.pathname + location.search;
                const a = it.path === '/intern-dashboard'
                  ? (fullPath === '/intern-dashboard' || (location.pathname === '/intern-dashboard' && !location.search))
                  : fullPath === it.path;
                return (
                  <Tooltip key={it.text} title={!exp ? it.text : ''} placement="right">
                    <ListItemButton onClick={() => go(it.path)} sx={{
                      borderRadius: '10px',
                      px: exp ? 1.6 : 1.3,
                      py: .9, mb: .3,
                      justifyContent: exp ? 'flex-start' : 'center',
                      minHeight: 40,
                      background: a ? 'rgba(255,255,255,.80)' : 'transparent',
                      boxShadow: a ? '0 2px 10px rgba(0,0,0,.07)' : 'none',
                      border: a ? '1px solid rgba(255,255,255,.9)' : '1px solid transparent',
                      transition: 'all .22s',
                      '&:hover': {
                        background: 'rgba(255,255,255,.52)',
                        transform: exp ? 'translateX(3px)' : 'scale(1.05)',
                      },
                      '& .MuiListItemIcon-root': {
                        minWidth: exp ? 32 : 0,
                        color: a ? '#f97316' : '#9a7060',
                        '& svg': { fontSize: '1rem' },
                      },
                    }}>
                      <ListItemIcon>{it.icon}</ListItemIcon>
                      {exp && (
                        <ListItemText primary={it.text} primaryTypographyProps={{
                          fontSize: '.82rem', fontWeight: a ? 700 : 400, color: a ? '#1e0f08' : '#5a3a2a',
                        }}/>
                      )}
                    </ListItemButton>
                  </Tooltip>
                );
              })}
            </Box>
          ))}


        </Box>

          {/* ── BOTTOM: LOGOUT ── */}
        <Box sx={{ px: 1.2, pt: .5, pb: 2.8, flexShrink: 0 }}>
          <Tooltip title={!exp ? 'Logout' : ''} placement="right">
            <ListItemButton onClick={() => { logout(); navigate('/login'); }} sx={{
              borderRadius: '12px',
              px: exp ? 1.6 : 1.3,
              py: 1.05,
              justifyContent: exp ? 'flex-start' : 'center',
              background: 'rgba(239,68,68,.07)',
              border: '1px solid rgba(239,68,68,.15)',
              transition: 'all .2s',
              '&:hover': { background: 'rgba(239,68,68,.15)', transform: 'translateX(3px)' },
              '& .MuiListItemIcon-root': { minWidth: exp ? 34 : 0, color: '#ef4444', '& svg': { fontSize: 19 } },
            }}>
              <ListItemIcon><ExitToApp/></ListItemIcon>
              {exp && (
                <ListItemText primary="Logout" primaryTypographyProps={{
                  fontSize: '.875rem', fontWeight: 600, color: '#ef4444',
                }}/>
              )}
            </ListItemButton>
          </Tooltip>
        </Box>

      </Box>
    );
  };

  return (
    <Box component="nav" sx={{
      width: { md: collapsed ? CW : EW },
      flexShrink: { md: 0 },
      transition: 'width .32s cubic-bezier(.4,0,.2,1)',
    }}>
      {/* mobile drawer */}
      <Drawer variant="temporary" open={mobileOpen} onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: EW, border: 'none', background: 'transparent',
            boxShadow: '8px 0 40px rgba(0,0,0,.12)',
          },
        }}
      >
        <Content mobile/>
      </Drawer>

      {/* desktop permanent drawer */}
      <Drawer variant="permanent" open
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            width: collapsed ? CW : EW,
            border: 'none', background: 'transparent',
            boxShadow: 'none', overflow: 'visible',
            transition: 'width .32s cubic-bezier(.4,0,.2,1)',
          },
        }}
      >
        <Content/>
      </Drawer>
    </Box>
  );
};