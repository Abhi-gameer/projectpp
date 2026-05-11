// src/components/Layout/DashboardLayoutModern.tsx
// Colors matched to SidebarModern warm beige/rose glass palette
// framer-motion removed — replaced with CSS keyframe animation

import React, { useState, useEffect } from 'react';
import { Box, Toolbar } from '@mui/material';
import { Sidebar } from './SidebarModern';
import { TopBar } from './TopBarModern';
import { useAuth } from '../../context/AuthContext';

// ── Inject keyframes once ─────────────────────────────────────────────────────
const CSS = `
@keyframes floatA {
  0%, 100% { transform: translate(0px, 0px)    scale(1);    }
  33%       { transform: translate(18px, -22px) scale(1.04); }
  66%       { transform: translate(-12px, 14px) scale(0.97); }
}
@keyframes floatB {
  0%, 100% { transform: translate(0px, 0px)    scale(1);    }
  33%       { transform: translate(-20px, 16px) scale(1.05); }
  66%       { transform: translate(14px, -18px) scale(0.96); }
}
@keyframes mainIn {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0);    }
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0);    }
}
`;

function injectCSS() {
  const id = 'hrms-layout-css';
  if (!document.getElementById(id)) {
    const s = document.createElement('style');
    s.id = id; s.textContent = CSS;
    document.head.appendChild(s);
  }
}

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    injectCSS();
    const t = setTimeout(() => setReady(true), 30);
    return () => clearTimeout(t);
  }, []);

  return (
    <Box sx={{
      display: 'flex',
      minHeight: '100vh',

      // ── Warm beige/rose — matches sidebar exactly ──────────────────────────
      background: 'linear-gradient(135deg, #f5ede8 0%, #ede0d8 35%, #f0e8e2 65%, #f5ede8 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* ── Ambient blob top-left (warm orange) ── */}
      <Box sx={{
        position: 'absolute',
        top: '-80px', left: '-80px',
        width: '380px', height: '380px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(249,115,22,.14) 0%, transparent 68%)',
        filter: 'blur(48px)',
        animation: 'floatA 9s ease-in-out infinite',
        zIndex: 0, pointerEvents: 'none',
      }} />

      {/* ── Ambient blob bottom-right (soft amber) ── */}
      <Box sx={{
        position: 'absolute',
        bottom: '-100px', right: '-80px',
        width: '460px', height: '460px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(251,146,60,.11) 0%, transparent 68%)',
        filter: 'blur(60px)',
        animation: 'floatB 12s ease-in-out infinite',
        zIndex: 0, pointerEvents: 'none',
      }} />

      {/* ── Ambient blob center (faint rose) ── */}
      <Box sx={{
        position: 'absolute',
        top: '40%', left: '45%',
        width: '300px', height: '300px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(253,186,116,.08) 0%, transparent 70%)',
        filter: 'blur(40px)',
        animation: 'floatA 14s ease-in-out infinite reverse',
        zIndex: 0, pointerEvents: 'none',
      }} />

      {/* ── TopBar + Sidebar ── */}
      <TopBar onMenuClick={() => setMobileOpen(o => !o)} user={user || undefined} />
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />

      {/* ── Main content area ── */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: 'calc(100% - 268px)' },
          minHeight: '100vh',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Toolbar />

        <Box sx={{
          p: { xs: 2, md: 3 },
          height: 'calc(100vh - 64px)',
          overflow: 'auto',
          position: 'relative',

          // frosted glass layer — same warm tone as sidebar cards
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'linear-gradient(160deg, rgba(255,255,255,0.38) 0%, rgba(255,245,240,0.28) 100%)',
            backdropFilter: 'blur(2px)',
            borderRadius: '20px 20px 0 0',
            zIndex: -1,
            pointerEvents: 'none',
          },

          // warm scrollbar
          '&::-webkit-scrollbar': { width: 5 },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(180,100,60,.18)',
            borderRadius: 4,
          },
        }}>
          <Box sx={{
            position: 'relative', zIndex: 1,
            animation: ready ? 'mainIn .45s cubic-bezier(.4,0,.2,1) both' : 'none',
            '& > *': { animation: 'fadeInUp .5s ease-out both' },
          }}>
            {children}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};