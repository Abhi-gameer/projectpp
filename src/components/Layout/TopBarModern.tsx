// src/components/Layout/TopBarModern.tsx
// Warm beige/rose glass — pixel-matched to SidebarModern palette

import React, { useState } from 'react';
import {
  AppBar, Toolbar, Box, Typography, IconButton, Avatar,
  Badge, Tooltip, Menu, MenuItem, Divider, ListItemIcon,
} from '@mui/material';
import {
  Menu as MenuIcon, Notifications, Search,
  Settings, Logout, Person, WbSunny,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const EW = 268; // expanded sidebar width — must match SidebarModern

const ROLE_COL: Record<string, string> = {
  admin:    '#f97316',
  manager:  '#8b5cf6',
  employee: '#10b981',
  intern:   '#22c55e',
};

interface TopBarProps {
  onMenuClick: () => void;
  user?: { name?: string; role?: string; email?: string } | null;
}

export const TopBar: React.FC<TopBarProps> = ({ onMenuClick, user }) => {
  const { logout } = useAuth();
  const navigate   = useNavigate();

  const [anchorEl,  setAnchorEl]  = useState<null | HTMLElement>(null);
  const [notifEl,   setNotifEl]   = useState<null | HTMLElement>(null);

  const rColor   = ROLE_COL[user?.role ?? ''] ?? '#94a3b8';
  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const NOTIFS = [
    { id:1, text:'New leave request from Arjun Sharma', time:'2m ago',  dot:'#f97316' },
    { id:2, text:'Payroll processed for March 2024',    time:'1h ago',  dot:'#22c55e' },
    { id:3, text:'Holiday added: Holi (Mar 25)',         time:'3h ago',  dot:'#8b5cf6' },
    { id:4, text:'Attendance report is ready',           time:'5h ago',  dot:'#06b6d4' },
  ];

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        // ── Exact same warm glass as sidebar ──────────────────────────────
        background: 'rgba(238,224,218,0.82)',
        backdropFilter: 'blur(28px) saturate(170%)',
        WebkitBackdropFilter: 'blur(28px) saturate(170%)',
        borderBottom: '1px solid rgba(255,255,255,0.65)',
        boxShadow: '0 2px 16px rgba(160,80,40,.10), inset 0 -1px 0 rgba(255,255,255,.72)',
        color: '#2d1a10',
        zIndex: theme => theme.zIndex.drawer + 1,

        // offset by sidebar width on desktop
        width: { md: `calc(100% - ${EW}px)` },
        ml:    { md: `${EW}px` },
        transition: 'width .32s cubic-bezier(.4,0,.2,1), margin .32s cubic-bezier(.4,0,.2,1)',
      }}
    >
      <Toolbar sx={{ minHeight: 64, px: { xs: 2, md: 3 }, gap: 1 }}>

        {/* Hamburger — mobile only */}
        <IconButton
          onClick={onMenuClick}
          sx={{
            display: { md: 'none' },
            color: '#9a7060',
            '&:hover': { bgcolor: 'rgba(249,115,22,.10)', color: '#f97316' },
          }}
        >
          <MenuIcon />
        </IconButton>

        {/* Brand wordmark */}
        <Typography sx={{
          fontWeight: 800, fontSize: '1.18rem', letterSpacing: '-0.3px',
          background: 'linear-gradient(135deg,#f97316,#ea580c)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          HRMS
        </Typography>

        <Box sx={{ flexGrow: 1 }} />

        {/* ── Right-side actions ── */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: .5 }}>

          {/* Search */}
          <Tooltip title="Search">
            <IconButton sx={{ color: '#9a7060', '&:hover':{ bgcolor:'rgba(249,115,22,.10)', color:'#f97316' } }}>
              <Search sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>

          {/* Notifications */}
          <Tooltip title="Notifications">
            <IconButton
              onClick={e => setNotifEl(e.currentTarget)}
              sx={{ color: '#9a7060', '&:hover':{ bgcolor:'rgba(249,115,22,.10)', color:'#f97316' } }}
            >
              <Badge
                badgeContent={NOTIFS.length}
                sx={{
                  '& .MuiBadge-badge': {
                    background: 'linear-gradient(135deg,#f97316,#fb923c)',
                    color: '#fff', fontWeight: 700, fontSize: '.65rem',
                    minWidth: 17, height: 17, padding: '0 4px',
                    boxShadow: '0 2px 6px rgba(249,115,22,.4)',
                  },
                }}
              >
                <Notifications sx={{ fontSize: 20 }} />
              </Badge>
            </IconButton>
          </Tooltip>

          {/* User avatar */}
          <Tooltip title={user?.name ?? 'Account'}>
            <IconButton onClick={e => setAnchorEl(e.currentTarget)} sx={{ p: .5 }}>
              <Avatar sx={{
                width: 36, height: 36,
                background: `linear-gradient(135deg,${rColor},${rColor}cc)`,
                boxShadow: `0 3px 10px ${rColor}55`,
                fontWeight: 700, fontSize: '.85rem', color: '#fff',
                border: '2px solid rgba(255,255,255,0.8)',
              }}>
                {initials}
              </Avatar>
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>

      {/* ── Notifications dropdown ── */}
      <Menu
        anchorEl={notifEl}
        open={Boolean(notifEl)}
        onClose={() => setNotifEl(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{ sx: {
          mt: 1, borderRadius: '16px', minWidth: 320,
          background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.85)',
          boxShadow: '0 16px 48px rgba(160,80,40,.18)',
          overflow: 'visible',
        }}}
      >
        <Box sx={{ px: 2.5, pt: 2, pb: 1.5, borderBottom: '1px solid rgba(180,120,80,.12)' }}>
          <Typography sx={{ color: '#2d1a10', fontWeight: 700, fontSize: '.95rem' }}>Notifications</Typography>
          <Typography variant="caption" sx={{ color: '#b08878' }}>{NOTIFS.length} unread</Typography>
        </Box>
        {NOTIFS.map(n => (
          <MenuItem key={n.id} onClick={() => setNotifEl(null)} sx={{
            px: 2.5, py: 1.5, gap: 1.5, alignItems: 'flex-start',
            '&:hover': { bgcolor: 'rgba(249,115,22,.06)' },
          }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: n.dot, mt: .6, flexShrink: 0 }} />
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="body2" sx={{ color: '#2d1a10', fontWeight: 500, lineHeight: 1.4 }}>{n.text}</Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>{n.time}</Typography>
            </Box>
          </MenuItem>
        ))}
        <Box sx={{ px: 2.5, py: 1.5, borderTop: '1px solid rgba(180,120,80,.12)', textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: '#f97316', fontWeight: 600, cursor: 'pointer', '&:hover': { color: '#ea580c' } }}>
            View all notifications
          </Typography>
        </Box>
      </Menu>

      {/* ── User profile dropdown ── */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{ sx: {
          mt: 1, borderRadius: '16px', minWidth: 220,
          background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.85)',
          boxShadow: '0 16px 48px rgba(160,80,40,.18)',
        }}}
      >
        {/* User info header */}
        <Box sx={{ px: 2.5, pt: 2, pb: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{
            width: 40, height: 40, fontWeight: 700, fontSize: '.9rem', color: '#fff',
            background: `linear-gradient(135deg,${rColor},${rColor}cc)`,
            boxShadow: `0 3px 10px ${rColor}44`,
          }}>
            {initials}
          </Avatar>
          <Box>
            <Typography sx={{ color: '#2d1a10', fontWeight: 700, fontSize: '.88rem', lineHeight: 1.2 }}>
              {user?.name ?? 'User'}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: .6, mt: .2 }}>
              <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: rColor }} />
              <Typography variant="caption" sx={{ color: rColor, fontWeight: 600, textTransform: 'capitalize' }}>
                {user?.role ?? 'User'}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ borderColor: 'rgba(180,120,80,.12)' }} />

        <MenuItem onClick={() => { setAnchorEl(null); }} sx={{ px: 2.5, py: 1.2, gap: 1.5, '&:hover': { bgcolor: 'rgba(249,115,22,.06)' } }}>
          <ListItemIcon sx={{ minWidth: 0 }}><Person sx={{ fontSize: 18, color: '#9a7060' }} /></ListItemIcon>
          <Typography variant="body2" sx={{ color: '#5a3a2a', fontWeight: 500 }}>My Profile</Typography>
        </MenuItem>

        <MenuItem onClick={() => { setAnchorEl(null); }} sx={{ px: 2.5, py: 1.2, gap: 1.5, '&:hover': { bgcolor: 'rgba(249,115,22,.06)' } }}>
          <ListItemIcon sx={{ minWidth: 0 }}><Settings sx={{ fontSize: 18, color: '#9a7060' }} /></ListItemIcon>
          <Typography variant="body2" sx={{ color: '#5a3a2a', fontWeight: 500 }}>Settings</Typography>
        </MenuItem>

        <Divider sx={{ borderColor: 'rgba(180,120,80,.12)' }} />

        <MenuItem
          onClick={() => { setAnchorEl(null); logout(); navigate('/login'); }}
          sx={{ px: 2.5, py: 1.2, gap: 1.5, '&:hover': { bgcolor: 'rgba(239,68,68,.06)' } }}
        >
          <ListItemIcon sx={{ minWidth: 0 }}><Logout sx={{ fontSize: 18, color: '#ef4444' }} /></ListItemIcon>
          <Typography variant="body2" sx={{ color: '#ef4444', fontWeight: 600 }}>Logout</Typography>
        </MenuItem>
      </Menu>
    </AppBar>
  );
};