import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Box, Typography, Grid, Card, CardContent, Chip, Paper,
  Avatar, List, ListItem, ListItemText, ListItemIcon, Divider,
  Accordion, AccordionSummary, AccordionDetails,
  Collapse, Button, IconButton, CircularProgress,
  Dialog,
} from '@mui/material';
import {
  AccessTime, BeachAccess, ExpandMore, CheckCircle, Cancel,
  BadgeOutlined, CorporateFareOutlined, WorkOutlineOutlined, EmailOutlined,
  CampaignOutlined, FiberManualRecord, InfoOutlined,
  WarningAmberOutlined, CelebrationOutlined, PolicyOutlined,
  Fingerprint, Close, MyLocation, LocationOn, WarningAmber,
  ExitToApp, Schedule, CheckCircleOutline, Cached,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

/* ── Design tokens (matches InternDashboard palette) ───────────────────────── */
const G = {
  orange: 'linear-gradient(135deg,#c85a28,#e07040)',
  text:   '#3d1f0a',
  muted:  'rgba(120,70,40,0.6)',
  font:   '"DM Sans","Nunito",sans-serif',
  row:    {
    background: 'rgba(255,246,234,0.7)',
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    border: '1px solid rgba(255,225,195,0.8)',
    borderRadius: '12px',
  },
};

// ─── Inject keyframes ──────────────────────────────────────────────────────────
function injectCSS() {
  if (document.getElementById('employee-dashboard-css')) return;
  const s = document.createElement('style');
  s.id = 'employee-dashboard-css';
  s.textContent = `
    @keyframes cardIn {
      from { opacity: 0; transform: translateY(10px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(12px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(s);
}

// ─── Glassmorphism card style (same as TaskSheet) ─────────────────────────────
const _GLASS_CARD: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
};

// ─── Types ────────────────────────────────────────────────────────────────────
interface _AttendanceRecord {
  id: number; date: string; checkIn?: string;
  checkOut?: string; status: 'present' | 'absent' | 'holiday' | 'leave' | 'weekend';
}

interface LeaveRequest {
  id: number; leaveTypeName: string; startDate: string;
  endDate: string; status: string; reason: string;
}

interface Announcement {
  id: number; title: string; body: string;
  category: 'policy' | 'event' | 'alert' | 'info';
  date: string; isNew: boolean; postedBy: string;
}

// ─── Announcement data fetched from DB (see useEffect in EmployeeDashboardMain)
const categoryConfig = {
  alert:  { label: 'Important', color: '#b91c1c', bg: 'rgba(239,68,68,.08)',   border: 'rgba(239,68,68,.25)',  icon: <WarningAmberOutlined sx={{ fontSize: 14 }} /> },
  policy: { label: 'Policy',    color: '#c2410c', bg: 'rgba(249,115,22,.08)',  border: 'rgba(249,115,22,.3)',  icon: <PolicyOutlined       sx={{ fontSize: 14 }} /> },
  event:  { label: 'Event',     color: '#059669', bg: 'rgba(34,197,94,.08)',   border: 'rgba(34,197,94,.25)', icon: <CelebrationOutlined  sx={{ fontSize: 14 }} /> },
  info:   { label: 'Info',      color: '#d97706', bg: 'rgba(251,191,36,.08)',  border: 'rgba(251,191,36,.35)', icon: <InfoOutlined         sx={{ fontSize: 14 }} /> },
};

// ─── Single announcement row ──────────────────────────────────────────────────
const AnnouncementRow: React.FC<{ item: Announcement }> = ({ item }) => {
  const [expanded, setExpanded] = useState(false);
  const cfg = categoryConfig[item.category];
  return (
    <Box sx={{
      mb: 1.5, borderRadius: '12px',
      border: `1px solid ${item.isNew ? cfg.border : 'rgba(180,120,80,.18)'}`,
      background: item.isNew ? cfg.bg : 'rgba(255,255,255,0.6)',
      backdropFilter: 'blur(8px)',
      overflow: 'hidden', transition: 'all 0.15s',
      '&:hover': { borderColor: cfg.color + '60', boxShadow: `0 4px 16px rgba(160,80,40,.12)`, transform: 'translateY(-1px)' },
    }}>
      <Box onClick={() => setExpanded(e => !e)}
        sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.5, cursor: 'pointer' }}>
        <Box sx={{ p: 0.6, borderRadius: '8px', bgcolor: item.isNew ? 'rgba(255,255,255,0.7)' : cfg.bg, color: cfg.color, display: 'flex', flexShrink: 0 }}>
          {cfg.icon}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#2d1a10', lineHeight: 1.3 }}>
              {item.title}
            </Typography>
            {item.isNew && (
              <Chip label="New" size="small"
                sx={{ height: 18, fontSize: 10, fontWeight: 800, bgcolor: cfg.color, color: '#fff', px: 0.5 }} />
            )}
          </Box>
          <Typography sx={{ fontSize: 11, color: '#9a7060', mt: 0.2 }}>
            {item.date} · {item.postedBy}
          </Typography>
        </Box>
        <IconButton size="small" sx={{ color: '#9a7060', flexShrink: 0, '&:hover': { color: cfg.color } }}>
          {expanded ? <ExpandMore sx={{ fontSize: 18, transform: 'rotate(180deg)' }} /> : <ExpandMore sx={{ fontSize: 18 }} />}
        </IconButton>
      </Box>
      <Collapse in={expanded}>
        <Box sx={{ px: 2, pb: 2, pt: 0 }}>
          <Chip label={cfg.label} size="small"
            sx={{ mb: 1.25, bgcolor: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`, fontWeight: 700, fontSize: 11 }} />
          <Typography sx={{ fontSize: 13, color: '#6b4a36', lineHeight: 1.7 }}>{item.body}</Typography>
        </Box>
      </Collapse>
    </Box>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
export const EmployeeDashboardMain: React.FC = () => {
  const { user, logout } = useAuth() as any;
  injectCSS();

  // ── Safe user fields — declared early so AttendancePopup can use them ──────
  const _u          = (user || {}) as any;
  const firstName   = (_u.firstName   || _u.first_name  || '').trim();
  const lastName    = (_u.lastName    || _u.last_name   || '').trim();
  const fullName    = [firstName, lastName].filter(Boolean).join(' ') || 'Employee';
  const initials    = (firstName.charAt(0) + (lastName ? lastName.charAt(0) : '')).toUpperCase() || 'E';
  const employeeId  = _u.employeeId  || _u.employee_id || _u.id  || '—';
  const department  = _u.department  || _u.dept        || '—';
  const designation = _u.designation || _u.position    || _u.jobTitle || '—';
  const email       = _u.email       || '—';
  const role        = _u.role        || 'Employee';
  const photo       = _u.profilePhoto|| _u.avatar      || _u.photo || '';

  const [_currentDate] = useState(new Date());
  const [leaveRequests, setLeaveRequests]   = useState<LeaveRequest[]>([]);
  const [showAllNotices, setShowAllNotices] = useState(false);
  const [announcements, setAnnouncements]   = useState<Announcement[]>([]);
  const [monthlyStats, setMonthlyStats] = useState({
    totalDays: 0, presentDays: 0, absentDays: 0, leaveDays: 0, holidayDays: 0,
  });

  /* ── Attendance Popup state ─────────────────────────────────────────────── */
  const [popupOpen,      setPopupOpen]      = useState(true);
  const [locStatus,      setLocStatus]      = useState<'idle'|'requesting'|'granted'|'denied'>('idle');
  const [location,       setLocation]       = useState<{lat:number;lng:number}|null>(null);
  const [address,        setAddress]        = useState('');
  const [accuracy,       setAccuracy]       = useState<number|null>(null);
  const [markingDone,    setMarkingDone]    = useState(false);
  const [markingLoading, setMarkingLoading] = useState(false);
  const [markingError,   setMarkingError]   = useState('');
  const [_todayRecord,   setTodayRecord]    = useState<any>(null);   // today's DB record
  const clockTime = useRef(new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}));
  const watchRef  = useRef<number|null>(null);

  /* ── Logout-for-Day state ───────────────────────────────────────────────── */
  const [logoutDialog,    setLogoutDialog]    = useState(false);
  const [logoutLocStatus, setLogoutLocStatus] = useState<'idle'|'requesting'|'granted'|'denied'>('idle');
  const [logoutLocation,  setLogoutLocation]  = useState<{lat:number;lng:number}|null>(null);
  const [logoutAddress,   setLogoutAddress]   = useState('');
  const [logoutAccuracy,  setLogoutAccuracy]  = useState<number|null>(null);
  const [logoutLoading,   setLogoutLoading]   = useState(false);
  const [logoutDone,      setLogoutDone]      = useState(false);
  const [logoutClockTime, setLogoutClockTime] = useState('');
  const [logoutError,     setLogoutError]     = useState('');
  const logoutWatchRef = useRef<number|null>(null);

  /* ── GPS: dual-shot strategy (fast low-acc + high-acc in parallel) ──────────
     WHY: watchPosition with enableHighAccuracy:true times out on many Android/
     Chrome setups even when location permission is granted, because the OS GPS
     chip takes >20 s to cold-start indoors.  The old code then called the error
     callback and mistakenly set status → 'denied'.

     NEW APPROACH:
     1. Fire TWO independent getCurrentPosition calls simultaneously:
        A. FAST shot  — enableHighAccuracy:false, 8 s timeout
           WiFi/cell fix, returns in <2 s on any device with location on.
        B. PRECISE shot — enableHighAccuracy:true, 25 s timeout
           GPS fix; may take longer but gives ±10–50 m.
     2. Whichever resolves first with a better accuracy wins and updates the UI.
     3. ONLY err.code===1 (PERMISSION_DENIED) → show the "denied" card.
        err.code===2 (POSITION_UNAVAILABLE) or err.code===3 (TIMEOUT) are soft
        errors — we wait for the other shot to succeed.
     4. Both shots fail → show an actionable error + Retry (NOT the denied card).
  ───────────────────────────────────────────────────────────────────────────── */
  const requestLocation = React.useCallback(() => {
    if (!navigator.geolocation) {
      setLocStatus('denied');
      setMarkingError('Geolocation is not supported by this browser.');
      return;
    }

    // Clear any lingering watch from a previous attempt
    if (watchRef.current !== null) {
      navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
    }

    setLocStatus('requesting');
    setLocation(null);
    setAddress('');
    setAccuracy(null);
    setMarkingError('');

    let bestAcc    = Infinity;
    let settled    = false;   // true once we have at least one valid fix
    let permDenied = false;
    let fastDone   = false;
    let precDone   = false;

    // ── Reverse-geocode helper ────────────────────────────────────────────────
    const reverseGeocode = async (lat: number, lng: number) => {
      try {
        const results = await Promise.allSettled([
          fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=18&addressdetails=1`, { headers: { 'Accept-Language': 'en' } }),
          fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=16&addressdetails=1`, { headers: { 'Accept-Language': 'en' } }),
          fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=13&addressdetails=1`, { headers: { 'Accept-Language': 'en' } }),
        ]);
        const jsons = await Promise.all(
          results.map(r => r.status === 'fulfilled' ? r.value.json().catch(() => ({})) : Promise.resolve({}))
        );
        const [d18, d16, d13] = jsons;
        const a18 = d18?.address || {};
        const a16 = d16?.address || {};
        const a13 = d13?.address || {};

        const cleanStr = (s?: string): string => {
          if (!s) return '';
          const str = s.trim();
          const nonLatin = (str.match(/[^\u0000-\u024F\s,.\-'()0-9]/g) || []).length;
          return nonLatin / Math.max(str.replace(/\s/g, '').length, 1) > 0.6 ? '' : str;
        };

        const locality = cleanStr(
          a18.suburb || a18.neighbourhood || a18.hamlet || a18.quarter ||
          a18.village || a18.residential ||
          a16.suburb || a16.neighbourhood || a16.hamlet || a16.village
        );
        const city = cleanStr(
          a13.city || a13.town || a13.municipality || a13.county ||
          a16.city || a16.town || a16.municipality ||
          a18.city || a18.town
        );
        const state = cleanStr(a13.state || a16.state || a18.state);
        const parts = [locality, city, state].filter(Boolean);

        if (parts.length >= 2) {
          setAddress(parts.join(', '));
        } else {
          const dn = d13?.display_name || d16?.display_name || '';
          const dnParts = dn.split(',').map((p: string) => cleanStr(p.trim())).filter(Boolean).slice(0, 3);
          setAddress(
            dnParts.length >= 2 ? dnParts.join(', ')
            : parts.length === 1 ? parts[0]
            : `${lat.toFixed(5)}, ${lng.toFixed(5)}`
          );
        }
      } catch {
        setAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      }
    };

    // ── Shared success handler ────────────────────────────────────────────────
    const onSuccess = (pos: GeolocationPosition) => {
      const lat = +pos.coords.latitude.toFixed(6);
      const lng = +pos.coords.longitude.toFixed(6);
      const acc = pos.coords.accuracy != null ? Math.round(pos.coords.accuracy) : 9999;

      // Ignore absurd country-level IP fixes (>50 km)
      if (acc > 50000) return;

      if (acc < bestAcc) {
        bestAcc = acc;
        settled = true;
        setLocation({ lat, lng });
        setAccuracy(acc);
        setLocStatus('granted');
        setMarkingError('');
        reverseGeocode(lat, lng);
      }
    };

    // ── Shared error handler ──────────────────────────────────────────────────
    const onError = (err: GeolocationPositionError, shotName: 'fast' | 'precise') => {
      if (err.code === 1) {
        // PERMISSION_DENIED — user explicitly blocked it
        permDenied = true;
        setLocStatus('denied');
        setMarkingError('');
        return;
      }
      // POSITION_UNAVAILABLE or TIMEOUT — soft failure, wait for the other shot
      if (shotName === 'fast')    fastDone    = true;
      if (shotName === 'precise') precDone    = true;

      // Both shots failed and no good fix received → show actionable error
      if (fastDone && precDone && !settled && !permDenied) {
        setLocStatus('denied');
        setMarkingError(
          'Could not get your location. Make sure Location is ON in your device AND browser, then tap Retry.'
        );
      }
    };

    // ── Shot A: FAST — low accuracy (WiFi/Cell), works everywhere location is ON
    navigator.geolocation.getCurrentPosition(
      (pos) => { fastDone = true; onSuccess(pos); },
      (err) => onError(err, 'fast'),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );

    // ── Shot B: PRECISE — high accuracy (GPS), better coordinates if available
    navigator.geolocation.getCurrentPosition(
      (pos) => { precDone = true; onSuccess(pos); },
      (err) => { precDone = true; onError(err, 'precise'); },
      { enableHighAccuracy: true, timeout: 25000, maximumAge: 5000 }
    );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  /* ── Token helper ────────────────────────────────────────────────────────── */
  const getToken = (): string => {
    // Helper: recursively dig a JWT out of any object/string
    const dig = (o: any): string => {
      if (!o) return '';
      if (typeof o === 'string' && o.startsWith('ey') && o.split('.').length === 3) return o;
      if (typeof o === 'object') {
        for (const v of Object.values(o)) {
          const f = dig(v); if (f) return f;
        }
      }
      return '';
    };

    // 1. Try AuthContext user object first (most reliable — set on login)
    const fromCtx = dig(user);
    if (fromCtx) return fromCtx;

    // 2. Scan localStorage — prioritise well-known keys, then brute-force scan
    const knownKeys = ['hrms_auth','auth','authData','auth_data','token','jwt','accessToken','access_token','user','session','hrms_token','hrms_user'];
    try {
      for (const key of knownKeys) {
        const raw = localStorage.getItem(key) || '';
        if (!raw) continue;
        const found = dig(raw.startsWith('{') || raw.startsWith('[') ? JSON.parse(raw) : raw);
        if (found) return found;
      }
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i) || '';
        if (knownKeys.includes(key)) continue; // already checked
        const raw = localStorage.getItem(key) || '';
        if (!raw) continue;
        try {
          const found = dig(raw.startsWith('{') || raw.startsWith('[') ? JSON.parse(raw) : raw);
          if (found) return found;
        } catch {}
      }
    } catch {}
    return '';
  };

  /* ── Auth error handler — clear storage and redirect to login ───────────── */
  const handleAuthError = () => {
    try { localStorage.clear(); } catch {}
    if (logout) logout();
    else window.location.href = '/login';
  };

  /* ── Open logout dialog + start GPS ─────────────────────────────────────── */
  const handleOpenLogoutDay = () => {
    setLogoutDialog(true);
    setLogoutDone(false);
    setLogoutError('');
    setLogoutLocStatus('requesting');
    setLogoutLocation(null);
    setLogoutAddress('');
    setLogoutAccuracy(null);
    if (!navigator.geolocation) { setLogoutLocStatus('denied'); return; }
    if (logoutWatchRef.current !== null) { navigator.geolocation.clearWatch(logoutWatchRef.current); logoutWatchRef.current = null; }
    let bestAcc = Infinity;
    const reverseGeocode = async (lat: number, lng: number) => {
      try {
        const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=16&addressdetails=1`, { headers: { 'Accept-Language': 'en' } });
        const d = await r.json();
        const a = d?.address || {};
        const clean = (s?: string) => { if (!s) return ''; const str = s.trim(); const nl = (str.match(/[^\u0000-\u024F\s,.\-'()0-9]/g)||[]).length; return nl / Math.max(str.replace(/\s/g,'').length,1) > 0.6 ? '' : str; };
        const parts = [clean(a.suburb||a.neighbourhood||a.hamlet||a.village), clean(a.city||a.town||a.municipality||a.county), clean(a.state)].filter(Boolean);
        setLogoutAddress(parts.length >= 2 ? parts.join(', ') : (d?.display_name||'').split(',').slice(0,3).join(', ') || `${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      } catch { setLogoutAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`); }
    };
    const onFix = (pos: GeolocationPosition) => {
      const lat = +pos.coords.latitude.toFixed(6);
      const lng = +pos.coords.longitude.toFixed(6);
      const acc = pos.coords.accuracy != null ? Math.round(pos.coords.accuracy) : 9999;
      if (acc < bestAcc) {
        bestAcc = acc; setLogoutLocation({ lat, lng }); setLogoutAccuracy(acc); setLogoutLocStatus('granted'); reverseGeocode(lat, lng);
        if (acc <= 20 && logoutWatchRef.current !== null) { navigator.geolocation.clearWatch(logoutWatchRef.current); logoutWatchRef.current = null; }
      }
    };
    const onErr = (e: GeolocationPositionError) => { if (e.code === 1) { setLogoutLocStatus('denied'); setLogoutError('Location permission denied. Please allow location and try again.'); if (logoutWatchRef.current !== null) { navigator.geolocation.clearWatch(logoutWatchRef.current); logoutWatchRef.current = null; } } };
    navigator.geolocation.getCurrentPosition(onFix, onErr, { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 });
    logoutWatchRef.current = navigator.geolocation.watchPosition(onFix, onErr, { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 });
    setTimeout(() => { if (logoutWatchRef.current !== null) { navigator.geolocation.clearWatch(logoutWatchRef.current); logoutWatchRef.current = null; } }, 30000);
  };

  /* ── Confirm logout: POST checkout → set done → call auth logout ─────────── */
  const handleConfirmLogout = async () => {
    if (!logoutLocation) return;
    setLogoutLoading(true);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLogoutClockTime(now);
    const token = getToken();
    try {
      const res = await fetch('/api/attendance/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' as string },
        body: JSON.stringify({ latitude: logoutLocation.lat, longitude: logoutLocation.lng, address: logoutAddress || null, accuracy: logoutAccuracy ?? null }),
      });
      if (res.status === 401 || res.status === 403) {
        // Token expired — still proceed with UI logout
        handleAuthError(); return;
      }
      if (!res.ok && res.status !== 409) { const err = await res.json().catch(() => ({})); throw new Error(err.message || `Server error ${res.status}`); }
    } catch (e: any) { setLogoutError(e.message || 'Checkout record failed — you will still be logged out.'); }
    setLogoutLoading(false);
    setLogoutDone(true);
    setTimeout(() => { if (logout) logout(); else window.location.href = '/login'; }, 2400);
  };

  /* ── Logout Dialog component ─────────────────────────────────────────────── */
  const LogoutDayDialog = (): React.ReactElement => (
    <Dialog
      open={logoutDialog}
      onClose={() => { if (!logoutLoading && !logoutDone) { setLogoutDialog(false); if (logoutWatchRef.current !== null) { navigator.geolocation.clearWatch(logoutWatchRef.current); logoutWatchRef.current = null; } } }}
      maxWidth="xs" fullWidth
      PaperProps={{ sx: { borderRadius: '24px', background: 'rgba(255,250,244,0.98)', backdropFilter: 'blur(24px)', boxShadow: '0 24px 80px rgba(150,70,20,0.22)', overflow: 'hidden' } }}
    >
      <Box sx={{ background: 'linear-gradient(135deg,#1e40af 0%,#2563eb 55%,#60a5fa 100%)', px: 3.5, pt: 2.8, pb: 2.2, position: 'relative', overflow: 'hidden' }}>
        {[{top:-20,right:-20,size:100,op:0.10},{bottom:-12,right:100,size:56,op:0.08}].map((c,i) => (
          <Box key={i} sx={{ position:'absolute', top:(c as any).top??'auto', bottom:(c as any).bottom??'auto', right:c.right, width:c.size, height:c.size, borderRadius:'50%', background:`rgba(255,255,255,${c.op})`, pointerEvents:'none' }}/>
        ))}
        <Box sx={{ display:'flex', alignItems:'center', justifyContent:'space-between', position:'relative', zIndex:1 }}>
          <Box sx={{ display:'flex', alignItems:'center', gap:1.6 }}>
            <Box sx={{ width:46, height:46, borderRadius:'13px', background:'rgba(255,255,255,0.18)', display:'flex', alignItems:'center', justifyContent:'center', border:'1.5px solid rgba(255,255,255,0.38)' }}>
              <ExitToApp sx={{ fontSize:'1.5rem', color:'#fff' }}/>
            </Box>
            <Box>
              <Typography fontWeight={800} sx={{ color:'#fff', fontFamily:G.font, fontSize:'1.12rem', lineHeight:1.2 }}>Log Out for the Day</Typography>
              <Typography sx={{ color:'rgba(255,255,255,0.78)', fontFamily:G.font, fontSize:'0.88rem' }}>{new Date().toLocaleDateString('en-IN',{ weekday:'long', day:'numeric', month:'long' })}</Typography>
            </Box>
          </Box>
          {!logoutLoading && !logoutDone && (
            <IconButton onClick={() => { setLogoutDialog(false); if (logoutWatchRef.current !== null) { navigator.geolocation.clearWatch(logoutWatchRef.current); logoutWatchRef.current = null; } }}
              sx={{ color:'rgba(255,255,255,0.7)', borderRadius:'10px', p:0.8, '&:hover':{ color:'#fff', background:'rgba(255,255,255,0.15)' } }}>
              <Close sx={{ fontSize:'1.2rem' }}/>
            </IconButton>
          )}
        </Box>
      </Box>

      <Box sx={{ px:3.5, pt:2.5, pb:3 }}>
        {logoutDone ? (
          <motion.div initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} transition={{ type:'spring', stiffness:260 }}>
            <Box sx={{ py:1 }}>
              <Box sx={{ display:'flex', alignItems:'center', gap:1.5, mb:2.2 }}>
                <Box sx={{ width:50, height:50, borderRadius:'50%', background:'linear-gradient(135deg,#1e40af,#2563eb)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:'0 6px 20px rgba(37,99,235,0.32)' }}>
                  <CheckCircle sx={{ fontSize:'1.7rem', color:'#fff' }}/>
                </Box>
                <Box>
                  <Typography fontWeight={800} sx={{ color:'#1e40af', fontFamily:G.font, fontSize:'1.1rem', lineHeight:1.2 }}>Checked Out!</Typography>
                  <Typography sx={{ color:G.muted, fontFamily:G.font, fontSize:'0.87rem' }}>Signing you out now…</Typography>
                </Box>
              </Box>
              <Box sx={{ background:'rgba(37,99,235,0.06)', border:'1.5px solid rgba(37,99,235,0.2)', borderRadius:'16px', p:2.2 }}>
                <Box sx={{ display:'flex', alignItems:'center', justifyContent:'space-between', mb:1.2 }}>
                  <Typography fontWeight={800} sx={{ color:G.text, fontFamily:G.font, fontSize:'1.05rem' }}>{fullName}</Typography>
                  <Chip size="small" label={role} sx={{ bgcolor:'rgba(37,99,235,0.1)', color:'#1e40af', border:'1px solid rgba(37,99,235,0.25)', fontWeight:700, fontSize:'0.8rem', height:24 }}/>
                </Box>
                <Box sx={{ display:'flex', gap:2, mb:1.2, flexWrap:'wrap' }}>
                  <Typography sx={{ fontSize:'0.86rem', color:G.muted, fontFamily:G.font }}>ID: <strong style={{ color:G.text }}>{employeeId}</strong></Typography>
                  <Typography sx={{ fontSize:'0.86rem', color:G.muted, fontFamily:G.font }}><strong style={{ color:G.text }}>{department}</strong></Typography>
                </Box>
                <Box sx={{ display:'flex', alignItems:'center', gap:0.8, mb: logoutAddress ? 1 : 0 }}>
                  <Schedule sx={{ fontSize:'0.95rem', color:'#2563eb' }}/>
                  <Typography sx={{ fontSize:'0.9rem', fontWeight:700, color:G.text, fontFamily:G.font }}>Clock-out: <span style={{ color:'#1e40af' }}>{logoutClockTime}</span></Typography>
                </Box>
                {logoutAddress && (
                  <Box sx={{ display:'flex', alignItems:'flex-start', gap:0.7, mt:0.5 }}>
                    <LocationOn sx={{ fontSize:'0.95rem', color:'#2563eb', flexShrink:0, mt:'2px' }}/>
                    <Typography sx={{ fontSize:'0.85rem', color:G.muted, fontFamily:G.font, lineHeight:1.5 }}>{logoutAddress.split(',').slice(0,3).join(', ')}</Typography>
                  </Box>
                )}
              </Box>
            </Box>
          </motion.div>
        ) : (
          <>
            <Box sx={{ ...G.row, p:2.2, mb:2.5, border: logoutLocStatus==='granted' ? '1.5px solid rgba(37,99,235,0.35)' : logoutLocStatus==='denied' ? '1.5px solid rgba(220,80,60,0.35)' : '1px solid rgba(255,225,195,0.8)' }}>
              {(logoutLocStatus==='idle'||logoutLocStatus==='requesting') && (
                <Box sx={{ display:'flex', alignItems:'center', gap:1.6 }}>
                  <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:1.2, ease:'linear' }}>
                    <MyLocation sx={{ fontSize:'1.5rem', color:'#2563eb' }}/>
                  </motion.div>
                  <Box>
                    <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.font, fontSize:'0.97rem' }}>Getting your location…</Typography>
                    <Typography sx={{ color:G.muted, fontFamily:G.font, fontSize:'0.86rem', mt:0.2 }}>Required to record your clock-out</Typography>
                  </Box>
                </Box>
              )}
              {logoutLocStatus==='denied' && (
                <Box sx={{ display:'flex', alignItems:'flex-start', gap:1.2 }}>
                  <WarningAmber sx={{ fontSize:'1.3rem', color:'#c04040', flexShrink:0, mt:'2px' }}/>
                  <Typography sx={{ color:'#a82020', fontFamily:G.font, fontSize:'0.87rem', fontWeight:600, lineHeight:1.5 }}>{logoutError || 'Location unavailable. Please allow location access and retry.'}</Typography>
                </Box>
              )}
              {logoutLocStatus==='granted' && logoutLocation && (
                <Box>
                  <Box sx={{ display:'flex', alignItems:'center', gap:0.8, mb:0.6 }}>
                    <CheckCircle sx={{ fontSize:'1.1rem', color:'#2563eb' }}/>
                    <Typography fontWeight={700} sx={{ color:'#1e40af', fontFamily:G.font, fontSize:'0.94rem' }}>Location Captured {logoutAccuracy && logoutAccuracy<=20 ? '✓' : '— Refining…'}</Typography>
                    {logoutAccuracy && <Box sx={{ width:7,height:7,borderRadius:'50%',bgcolor:logoutAccuracy<=20?'#16a34a':logoutAccuracy<=100?'#f97316':'#dc2626',flexShrink:0 }}/>}
                  </Box>
                  <Typography sx={{ fontSize:'0.85rem', color:G.muted, fontFamily:G.font, lineHeight:1.5 }}>{logoutAddress || `${logoutLocation.lat.toFixed(6)}, ${logoutLocation.lng.toFixed(6)}`}</Typography>
                </Box>
              )}
            </Box>

            <Typography sx={{ color:G.muted, fontFamily:G.font, fontSize:'0.9rem', mb:2.5, lineHeight:1.65 }}>
              This will record your <strong style={{ color:G.text }}>clock-out time and location</strong> for today, then sign you out of the dashboard.
            </Typography>

            <Box sx={{ display:'flex', gap:1.5 }}>
              <Button fullWidth onClick={() => { setLogoutDialog(false); if (logoutWatchRef.current !== null) { navigator.geolocation.clearWatch(logoutWatchRef.current); logoutWatchRef.current = null; } }}
                sx={{ borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.font, py:1.15, color:G.muted, border:'1px solid rgba(180,120,80,0.3)', '&:hover':{ borderColor:'rgba(180,120,80,0.5)' } }}>Cancel</Button>
              <Button fullWidth variant="contained" disabled={logoutLocStatus!=='granted'||logoutLoading} onClick={handleConfirmLogout}
                sx={{ background:'linear-gradient(135deg,#1e40af,#2563eb)', borderRadius:'12px', fontWeight:800, textTransform:'none', fontFamily:G.font, py:1.15, boxShadow:'0 4px 16px rgba(37,99,235,0.3)', '&:disabled':{ background:'rgba(150,170,220,0.3)', color:'rgba(100,130,200,0.6)' }, '&:hover':{ background:'linear-gradient(135deg,#1e3a8a,#1d4ed8)' } }}>
                {logoutLoading
                  ? <Box sx={{ display:'flex', alignItems:'center', gap:1 }}><motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:1, ease:'linear' }}><Cached sx={{ fontSize:'1.1rem' }}/></motion.div>Recording…</Box>
                  : <Box sx={{ display:'flex', alignItems:'center', gap:0.8 }}><CheckCircleOutline sx={{ fontSize:'1.1rem' }}/>Confirm Logout</Box>
                }
              </Button>
            </Box>
          </>
        )}
      </Box>
    </Dialog>
  );

  const handleMarkAttendance = async () => {
    if (!location) return;
    setMarkingLoading(true);
    setMarkingError('');
    try {
      const token = (() => {
        try {
          for (let i = 0; i < localStorage.length; i++) {
            const raw = localStorage.getItem(localStorage.key(i) || '') || '';
            if (raw.startsWith('ey') && raw.split('.').length === 3) return raw;
            try { const p = JSON.parse(raw); const dig = (o: any): string => { for (const v of Object.values(o || {})) { if (typeof v === 'string' && v.startsWith('ey') && v.split('.').length === 3) return v; if (typeof v === 'object') { const f = dig(v); if (f) return f; } } return ''; }; const t = dig(p); if (t) return t; } catch {}
          }
        } catch {} return '';
      })();
      const res = await fetch('/api/attendance/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' as string },
        body: JSON.stringify({
          type: 'checkin',
          latitude:  location!.lat,
          longitude: location!.lng,
          address,
          accuracy,
        }),
      });
      if (res.status === 401 || res.status === 403) {
        // Token expired or invalid — clear storage and redirect to login
        handleAuthError();
        return;
      }
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `Server error ${res.status}`);
      }
      const data = await res.json();
      setMarkingDone(true);
      // Refresh today record so the dashboard reflects the new check-in
      setTodayRecord({ check_in: data.time, date: new Date().toISOString().split('T')[0], status: 'present' });
    } catch (e: any) {
      setMarkingError(e.message || 'Failed to mark attendance. Please try again.');
    }
    setMarkingLoading(false);
  };

  /* ── Popup Component ──────────────────────────────────────────────────────── */
  const renderAttendancePopup = (): React.ReactElement => (
    <AnimatePresence>
      {popupOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(30,10,0,0.55)',
            backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 32 }}
            animate={{ opacity: 1, scale: 1,    y: 0  }}
            exit={{   opacity: 0, scale: 0.92,  y: 16 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            style={{ width: '100%', maxWidth: 480, margin: '0 16px' }}
          >
            <Box sx={{
              background: 'rgba(255,250,244,0.97)',
              backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
              border: '1.5px solid rgba(255,225,185,0.95)',
              borderRadius: '24px',
              boxShadow: '0 24px 80px rgba(150,70,20,0.22), 0 2px 0 rgba(255,255,255,0.9) inset',
              overflow: 'hidden',
            }}>

              {/* ── Orange header ─────────────────────────────────────────── */}
              <Box sx={{
                background: 'linear-gradient(135deg,#c85a28 0%,#e07040 55%,#f0a060 100%)',
                px: 3.5, pt: 3, pb: 2.5, position: 'relative', overflow: 'hidden',
              }}>
                {/* Decorative circles */}
                {[{top:-24,right:-24,size:110,op:0.12},{bottom:-16,right:120,size:64,op:0.09},{top:12,right:200,size:36,op:0.13}].map((c,i) => (
                  <Box key={i} sx={{
                    position:'absolute', top:c.top??'auto', bottom:(c as any).bottom??'auto',
                    right:c.right, width:c.size, height:c.size,
                    borderRadius:'50%', background:`rgba(255,255,255,${c.op})`, pointerEvents:'none',
                  }}/>
                ))}
                <Box sx={{ display:'flex', alignItems:'center', justifyContent:'space-between', position:'relative', zIndex:1 }}>
                  <Box sx={{ display:'flex', alignItems:'center', gap:1.8 }}>
                    <Box sx={{ width:48, height:48, borderRadius:'14px', background:'rgba(255,255,255,0.22)', backdropFilter:'blur(8px)', display:'flex', alignItems:'center', justifyContent:'center', border:'1.5px solid rgba(255,255,255,0.4)' }}>
                      <Fingerprint sx={{ fontSize:'1.7rem', color:'#fff' }}/>
                    </Box>
                    <Box>
                      <Typography fontWeight={800} sx={{ color:'#fff', fontFamily:G.font, fontSize:'1.25rem', lineHeight:1.2, textShadow:'0 1px 6px rgba(0,0,0,0.12)' }}>
                        Mark Attendance
                      </Typography>
                      <Typography sx={{ color:'rgba(255,255,255,0.82)', fontFamily:G.font, fontSize:'0.92rem', mt:0.2 }}>
                        {new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}
                      </Typography>
                    </Box>
                  </Box>
                  {!markingDone && (
                    <IconButton onClick={() => setPopupOpen(false)}
                      sx={{ color:'rgba(255,255,255,0.7)', borderRadius:'10px', p:0.8, '&:hover':{ color:'#fff', background:'rgba(255,255,255,0.15)' } }}>
                      <Close sx={{ fontSize:'1.2rem' }}/>
                    </IconButton>
                  )}
                </Box>
              </Box>

              {/* ── Body ──────────────────────────────────────────────────── */}
              <Box sx={{ px:3.5, pt:2.5, pb:3 }}>

                {/* Greeting row */}
                <Box sx={{ display:'flex', alignItems:'center', gap:1.5, mb:2.5 }}>
                  <Avatar sx={{ width:42, height:42, background:G.orange, fontWeight:800, fontSize:'1rem', fontFamily:G.font, border:'2px solid rgba(255,255,255,0.85)', boxShadow:'0 3px 12px rgba(180,90,50,0.22)' }}>
                    {initials}
                  </Avatar>
                  <Box>
                    <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.font, fontSize:'1.02rem', lineHeight:1.2 }}>
                      Good {new Date().getHours()<12?'morning':new Date().getHours()<17?'afternoon':'evening'}, {firstName || 'there'}!
                    </Typography>
                    <Box sx={{ display:'flex', alignItems:'center', gap:0.6, mt:0.2 }}>
                      <AccessTime sx={{ fontSize:'0.9rem', color:'#c85a28' }}/>
                      <Typography sx={{ fontSize:'0.88rem', color:G.muted, fontFamily:G.font }}>{clockTime.current}</Typography>
                    </Box>
                  </Box>
                </Box>

                {/* ── Success state ──────────────────────────────────────── */}
                {markingDone ? (
                  <motion.div initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} transition={{ type:'spring', stiffness:260 }}>
                    <Box sx={{ textAlign:'center', py:2 }}>
                      <Box sx={{ width:72, height:72, borderRadius:'50%', background:'linear-gradient(135deg,#4ab464,#2d8a42)', display:'flex', alignItems:'center', justifyContent:'center', mx:'auto', mb:2, boxShadow:'0 8px 28px rgba(74,180,100,0.3)' }}>
                        <CheckCircle sx={{ fontSize:'2.2rem', color:'#fff' }}/>
                      </Box>
                      <Typography fontWeight={800} sx={{ color:'#2d7a3a', fontFamily:G.font, fontSize:'1.25rem', mb:0.5 }}>
                        Attendance Marked!
                      </Typography>
                      <Typography sx={{ color:G.muted, fontFamily:G.font, fontSize:'0.97rem' }}>
                        Clock-in recorded at <strong style={{ color:G.text }}>{clockTime.current}</strong>
                      </Typography>
                      {address && (
                        <Box sx={{ display:'flex', alignItems:'flex-start', gap:0.7, justifyContent:'center', mt:1.2, mx:'auto', maxWidth:340 }}>
                          <LocationOn sx={{ fontSize:'1rem', color:'#5ab468', flexShrink:0, mt:'2px' }}/>
                          <Typography sx={{ fontSize:'0.88rem', color:G.muted, fontFamily:G.font, textAlign:'left', lineHeight:1.5 }}>
                            {address.split(',').slice(0,3).join(', ')}
                          </Typography>
                        </Box>
                      )}
                      <Button variant="contained" onClick={() => setPopupOpen(false)}
                        sx={{ mt:2.5, background:G.orange, borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.font, px:3.5, py:1.1, boxShadow:'0 4px 14px rgba(200,90,40,0.28)' }}>
                        Continue to Dashboard
                      </Button>
                    </Box>
                  </motion.div>
                ) : (
                  <>
                    {/* ── Location block ──────────────────────────────────── */}
                    <Box sx={{
                      ...G.row, p:2.2, mb:2.5,
                      border: locStatus==='granted' ? '1.5px solid rgba(74,180,100,0.4)'
                            : locStatus==='denied'  ? '1.5px solid rgba(220,80,60,0.35)'
                            : '1px solid rgba(255,225,195,0.8)',
                    }}>

                      {/* idle — auto-starts, shown briefly before browser prompt */}
                      {locStatus === 'idle' && (
                        <Box sx={{ display:'flex', alignItems:'center', gap:1.8 }}>
                          <Box sx={{ width:44, height:44, borderRadius:'12px', background:'rgba(224,112,64,0.1)', border:'1px solid rgba(224,112,64,0.25)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                            <MyLocation sx={{ fontSize:'1.4rem', color:'#c85a28' }}/>
                          </Box>
                          <Box sx={{ flex:1 }}>
                            <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.font, fontSize:'0.98rem' }}>Starting GPS…</Typography>
                            <Typography sx={{ color:G.muted, fontFamily:G.font, fontSize:'0.88rem', mt:0.2 }}>Allow location access when your browser asks</Typography>
                          </Box>
                        </Box>
                      )}

                      {/* requesting — waiting for GPS fix */}
                      {locStatus === 'requesting' && (
                        <Box sx={{ display:'flex', alignItems:'center', gap:1.8 }}>
                          <Box sx={{ width:44, height:44, borderRadius:'12px', background:'rgba(224,112,64,0.1)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                            <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:1.2, ease:'linear' }}>
                              <MyLocation sx={{ fontSize:'1.4rem', color:'#c85a28' }}/>
                            </motion.div>
                          </Box>
                          <Box>
                            <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.font, fontSize:'0.98rem' }}>Waiting for GPS signal…</Typography>
                            <Typography sx={{ color:G.muted, fontFamily:G.font, fontSize:'0.88rem', mt:0.2 }}>Move to an open area for a faster lock</Typography>
                          </Box>
                        </Box>
                      )}

                      {/* denied */}
                      {locStatus === 'denied' && (
                        <Box sx={{ display:'flex', alignItems:'flex-start', gap:1.8 }}>
                          <Box sx={{ width:44, height:44, borderRadius:'12px', background:'rgba(220,80,60,0.1)', border:'1px solid rgba(220,80,60,0.25)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, mt:0.3 }}>
                            <WarningAmber sx={{ fontSize:'1.4rem', color:'#c04040' }}/>
                          </Box>
                          <Box sx={{ flex:1 }}>
                            <Typography fontWeight={700} sx={{ color:'#a82020', fontFamily:G.font, fontSize:'0.98rem' }}>
                              {markingError ? 'Location Unavailable' : 'Location Access Denied'}
                            </Typography>
                            <Typography sx={{ color:G.muted, fontFamily:G.font, fontSize:'0.85rem', mt:0.3, lineHeight:1.6 }}>
                              {markingError
                                ? markingError
                                : 'Click the 🔒 icon in your browser address bar → Site settings → Allow Location, then tap Retry.'}
                            </Typography>
                          </Box>
                          <Button onClick={requestLocation} variant="contained"
                            sx={{ background:'rgba(220,80,60,0.12)', color:'#a82020', borderRadius:'10px', fontWeight:700, textTransform:'none', fontFamily:G.font, fontSize:'0.88rem', px:2, py:0.9, boxShadow:'none', border:'1px solid rgba(220,80,60,0.25)', flexShrink:0, mt:0.3, '&:hover':{ background:'rgba(220,80,60,0.2)' } }}>
                            Retry
                          </Button>
                        </Box>
                      )}

                      {/* granted */}
                      {locStatus === 'granted' && location && (
                        <Box>
                          <Box sx={{ display:'flex', alignItems:'flex-start', gap:1.5, mb:1.5 }}>
                            <Box sx={{ width:44, height:44, borderRadius:'12px', background:'rgba(74,180,100,0.12)', border:'1px solid rgba(74,180,100,0.3)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                              <CheckCircle sx={{ fontSize:'1.4rem', color:'#3a8a4a' }}/>
                            </Box>
                            <Box sx={{ flex:1, minWidth:0 }}>
                              <Typography fontWeight={700} sx={{ color:'#2d7a3a', fontFamily:G.font, fontSize:'0.98rem' }}>Location Captured</Typography>
                              <Typography sx={{ color:G.muted, fontFamily:G.font, fontSize:'0.85rem', mt:0.2, lineHeight:1.5, wordBreak:'break-word' }}>
                                {address || `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`}
                              </Typography>
                              {accuracy !== null && (
                                <Box sx={{ display:'flex', alignItems:'center', gap:0.5, mt:0.5 }}>
                                  <Box sx={{ width:7, height:7, borderRadius:'50%', flexShrink:0,
                                    bgcolor: accuracy <= 50 ? '#16a34a' : accuracy <= 500 ? '#f97316' : '#dc2626' }}/>
                                  <Typography sx={{ fontSize:'0.75rem', fontWeight:600, fontFamily:G.font,
                                    color: accuracy <= 50 ? '#16a34a' : accuracy <= 500 ? '#c2410c' : '#991b1b' }}>
                                    ±{accuracy}m &nbsp;·&nbsp;
                                    {accuracy <= 50   ? '🛰 GPS Lock — Precise location'
                                   : accuracy <= 200  ? '📶 Good — WiFi/Cell assisted'
                                   : accuracy <= 1000 ? '⚠️ Approximate — Move outdoors for GPS'
                                   :                   '⚠️ Coarse — Outdoors for better accuracy'}
                                  </Typography>
                                </Box>
                              )}
                            </Box>
                          </Box>
                          {/* Mini map */}
                          <Box sx={{ borderRadius:'12px', overflow:'hidden', height:130, position:'relative', border:'1px solid rgba(74,180,100,0.25)' }}>
                            <iframe
                              title="location-map"
                              src={`https://www.openstreetmap.org/export/embed.html?bbox=${location.lng-0.003},${location.lat-0.002},${location.lng+0.003},${location.lat+0.002}&layer=mapnik&marker=${location.lat},${location.lng}`}
                              style={{ width:'100%', height:'100%', border:'none', display:'block' }}
                              loading="lazy"
                            />
                            <Box sx={{ position:'absolute', bottom:6, left:8, background:'rgba(255,250,244,0.93)', backdropFilter:'blur(6px)', borderRadius:'8px', px:1.2, py:0.4, boxShadow:'0 2px 8px rgba(0,0,0,0.12)' }}>
                              <Typography sx={{ fontSize:'0.75rem', fontWeight:700, color:G.text, fontFamily:G.font, letterSpacing:'0.02em' }}>
                                {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      )}
                    </Box>

                    {/* ── Action buttons ─────────────────────────────────── */}
                    {markingError && locStatus !== 'denied' && locStatus !== 'requesting' && (
                      <Box sx={{ mb:1.5, px:1.5, py:1, borderRadius:'10px', background:'rgba(220,60,60,0.08)', border:'1px solid rgba(220,60,60,0.25)' }}>
                        <Typography sx={{ fontSize:'0.82rem', color:'#b91c1c', fontFamily:G.font, fontWeight:600 }}>
                          ⚠ {markingError}
                        </Typography>
                      </Box>
                    )}
                    <Box sx={{ display:'flex', gap:1.5 }}>
                      <Button fullWidth onClick={() => setPopupOpen(false)} variant="outlined"
                        sx={{ borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.font, fontSize:'0.97rem', py:1.2, color:G.muted, borderColor:'rgba(220,180,140,0.5)', '&:hover':{ borderColor:'rgba(220,180,140,0.9)', background:'rgba(255,240,220,0.3)' } }}>
                        Skip for now
                      </Button>
                      <Button fullWidth variant="contained"
                        disabled={locStatus !== 'granted' || markingLoading}
                        onClick={handleMarkAttendance}
                        sx={{ borderRadius:'12px', fontWeight:800, textTransform:'none', fontFamily:G.font, fontSize:'0.97rem', py:1.2, background:G.orange, boxShadow:'0 4px 16px rgba(200,90,40,0.3)', '&:disabled':{ background:'rgba(200,150,100,0.3)', color:'rgba(180,120,80,0.6)' } }}>
                        {markingLoading
                          ? <Box sx={{ display:'flex', alignItems:'center', gap:1 }}>
                              <CircularProgress size={16} sx={{ color:'inherit' }}/> Marking…
                            </Box>
                          : <Box sx={{ display:'flex', alignItems:'center', gap:0.8 }}>
                              <CheckCircle sx={{ fontSize:'1.1rem' }}/> Mark Present
                            </Box>
                        }
                      </Button>
                    </Box>
                  </>
                )}
              </Box>
            </Box>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // ── Fetch real data from API on mount ────────────────────────────────────
  useEffect(() => {
    const token = (() => {
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const raw = localStorage.getItem(localStorage.key(i) || '') || '';
          if (raw.startsWith('ey') && raw.split('.').length === 3) return raw;
          try {
            const p = JSON.parse(raw);
            const dig = (o: any): string => {
              for (const v of Object.values(o || {})) {
                if (typeof v === 'string' && v.startsWith('ey') && v.split('.').length === 3) return v;
                if (typeof v === 'object') { const f = dig(v); if (f) return f; }
              }
              return '';
            };
            const t = dig(p); if (t) return t;
          } catch {}
        }
      } catch {}
      return '';
    })();

    const headers: Record<string,string> = token ? { Authorization: `Bearer ${token}` } : {};

    // ── Check if already checked in today — close popup if so ──────────────
    fetch('/api/attendance/today', { headers })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && data.check_in && !data.check_out) {
          // Checked in but NOT yet checked out — skip popup, go to dashboard
          setTodayRecord(data);
          setMarkingDone(true);
          setPopupOpen(false);
        }
        // If checked out already (or no record) — popup stays open for fresh check-in
      }).catch(() => {});

    // Fetch monthly attendance stats
    fetch('/api/attendance/monthly', { headers })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data) setMonthlyStats({
          totalDays:   data.totalDays   || 0,
          presentDays: data.presentDays || 0,
          absentDays:  data.absentDays  || 0,
          leaveDays:   data.leaveDays   || 0,
          holidayDays: data.holidayDays || 0,
        });
      }).catch(() => {});

    // Fetch leave requests
    fetch('/api/leave', { headers })
      .then(r => r.ok ? r.json() : [])
      .then(data => {
        if (Array.isArray(data)) {
          setLeaveRequests(data.slice(0, 5).map((l: any) => ({
            id:            l.id,
            leaveTypeName: l.leave_type_name || 'Leave',
            startDate:     l.start_date,
            endDate:       l.end_date,
            status:        l.status,
            reason:        l.reason || '',
          })));
        }
      }).catch(() => {});

    // Fetch announcements from DB
    fetch('/api/announcements', { headers })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        if (Array.isArray(data) && data.length > 0) {
          const now = Date.now();
          setAnnouncements(data.map((a: any) => ({
            id:       a.id,
            title:    a.title,
            body:     a.body,
            category: (a.category as Announcement['category']) || 'info',
            date:     new Date(a.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
            isNew:    (now - new Date(a.created_at).getTime()) < 7 * 24 * 60 * 60 * 1000, // within 7 days
            postedBy: a.posted_by_name || 'HR',
          })));
        }
      }).catch(() => {});
  }, []);

  // Auto-trigger GPS once on mount (popup starts open)
  useEffect(() => {
    requestLocation();
    // getCurrentPosition calls don't need explicit cleanup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Safe user fields already declared above ───────────────────────────────

  const newCount   = announcements.filter(a => a.isNew).length;
  const visibleAnn = showAllNotices ? announcements : announcements.slice(0, 3);

  return (
    <Box sx={{ flexGrow: 1, p: 3, background: 'linear-gradient(135deg,rgba(255,247,237,0.8) 0%,rgba(255,237,213,0.5) 100%)' }}>

      {/* ── Attendance Popup (fires on login) ── */}
      {renderAttendancePopup()}

      {/* ── Logout-for-Day Dialog ── */}
      <LogoutDayDialog />

      {/* ════ PROFILE SUMMARY CARD ════ */}
      <Card elevation={0} sx={{
        mb: 3, borderRadius: '18px', overflow: 'hidden',
        background: 'linear-gradient(135deg,#ea580c 0%,#f97316 50%,#fb923c 100%)',
        boxShadow: '0 8px 32px rgba(249,115,22,0.35)',
        border: '1px solid rgba(255,255,255,0.85)',
      }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 3 }, '&:last-child': { pb: 3 } }}>
          <Grid container spacing={3} alignItems="center">
            <Grid size={{ xs: 12, sm: 'auto' }} sx={{ display: 'flex', justifyContent: { xs: 'center', sm: 'flex-start' } }}>
              <Box sx={{ position: 'relative', display: 'inline-block' }}>
                <Avatar src={photo} alt={fullName} sx={{
                  width: 96, height: 96, fontSize: 32, fontWeight: 700,
                  bgcolor: 'rgba(255,255,255,0.20)', color: '#fff',
                  border: '3px solid rgba(255,255,255,0.60)',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.20)',
                }}>{initials}</Avatar>
                <Box sx={{ position: 'absolute', bottom: 4, right: 4, width: 16, height: 16, bgcolor: '#66bb6a', border: '2.5px solid #f97316', borderRadius: '50%' }} />
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 'auto' }} sx={{ flex: { sm: 1 }, color: '#fff', textAlign: { xs: 'center', sm: 'left' } }}>
              <Typography variant="h4" fontWeight={800} lineHeight={1.15} sx={{ color: '#fff' }}>
                {fullName}
              </Typography>
              <Typography variant="subtitle1" sx={{ color: 'rgba(255,255,255,0.80)', mt: 0.5, mb: 1 }}>
                {designation !== '—' ? designation : role}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: { xs: 'center', sm: 'flex-start' } }}>
                <AccessTime sx={{ fontSize: 16, color: 'rgba(255,255,255,0.70)' }} />
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.70)' }}>
                  Last Login: {new Date().toLocaleTimeString()}
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 'auto' }} sx={{ display: 'flex', justifyContent: { xs: 'center', sm: 'flex-end' }, alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <Chip label="● Active" size="small" sx={{
                bgcolor: 'rgba(255,255,255,0.18)', color: '#fff',
                border: '1px solid rgba(255,255,255,0.45)', fontWeight: 700, fontSize: 12,
              }} />
              <motion.div whileHover={{ scale: 1.04, y: -1 }} whileTap={{ scale: 0.96 }} transition={{ type: 'spring', stiffness: 320 }}>
                <Button
                  variant="outlined"
                  onClick={handleOpenLogoutDay}
                  startIcon={<ExitToApp sx={{ fontSize: '1rem' }} />}
                  sx={{
                    borderRadius: '12px', fontWeight: 700, textTransform: 'none',
                    fontFamily: G.font, fontSize: '0.88rem', px: 1.8, py: 0.85, height: 36,
                    color: '#fff', borderColor: 'rgba(255,255,255,0.5)',
                    background: 'rgba(255,255,255,0.15)',
                    backdropFilter: 'blur(8px)',
                    '&:hover': {
                      borderColor: '#fff', background: 'rgba(255,255,255,0.25)',
                      boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
                    },
                    transition: 'all 0.18s',
                  }}>
                  Log Out for Day
                </Button>
              </motion.div>
            </Grid>
          </Grid>

          <Divider sx={{ my: 2.5, borderColor: 'rgba(255,255,255,0.25)' }} />

          <Grid container spacing={1.5}>
            {[
              { icon: <BadgeOutlined         sx={{ fontSize: 18, color: 'rgba(255,255,255,0.85)' }} />, label: 'Employee ID', value: String(employeeId)  },
              { icon: <CorporateFareOutlined sx={{ fontSize: 18, color: 'rgba(255,255,255,0.85)' }} />, label: 'Department',  value: String(department)  },
              { icon: <WorkOutlineOutlined   sx={{ fontSize: 18, color: 'rgba(255,255,255,0.85)' }} />, label: 'Designation', value: String(designation) },
              { icon: <EmailOutlined         sx={{ fontSize: 18, color: 'rgba(255,255,255,0.85)' }} />, label: 'Email',       value: String(email)       },
            ].map(({ icon, label, value }) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={label}>
                <Box sx={{
                  display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.5,
                  borderRadius: 2, bgcolor: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(255,255,255,0.18)', transition: 'background 0.18s',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.20)' },
                }}>
                  {icon}
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.7, textTransform: 'uppercase', color: 'rgba(255,255,255,0.60)', lineHeight: 1.3 }}>
                      {label}
                    </Typography>
                    <Typography noWrap title={value} sx={{ fontSize: 13, fontWeight: 700, color: '#fff', lineHeight: 1.4 }}>
                      {value}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* ════ MAIN CONTENT — full width, stacked ════ */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

        {/* ── 1. Monthly Breakdown ── */}
        <Paper elevation={0} sx={{
          p: 3, borderRadius: '18px',
          border: '1px solid rgba(255,255,255,0.85)',
          background: 'rgba(255,255,255,0.62)',
          backdropFilter: 'blur(20px) saturate(160%)',
          boxShadow: '0 4px 24px rgba(160,80,40,.08)',
          animation: 'cardIn 0.35s ease forwards',
        }}>
          <Typography variant="h6" fontWeight={800} gutterBottom sx={{ color: '#2d1a10' }}>
            Monthly Breakdown
          </Typography>
          <List disablePadding>
            <ListItem disableGutters>
              <ListItemIcon><CheckCircle sx={{ color: '#15803d' }} /></ListItemIcon>
              <ListItemText primary={<Typography sx={{ fontWeight: 600, color: '#2d1a10', fontSize: 14 }}>Present Days</Typography>} secondary={<Typography sx={{ color: '#9a7060', fontSize: 13 }}>{monthlyStats.presentDays}</Typography>} />
            </ListItem>
            <ListItem disableGutters>
              <ListItemIcon><Cancel sx={{ color: '#b91c1c' }} /></ListItemIcon>
              <ListItemText primary={<Typography sx={{ fontWeight: 600, color: '#2d1a10', fontSize: 14 }}>Absent Days</Typography>} secondary={<Typography sx={{ color: '#9a7060', fontSize: 13 }}>{monthlyStats.absentDays}</Typography>} />
            </ListItem>
            <ListItem disableGutters>
              <ListItemIcon><BeachAccess sx={{ color: '#d97706' }} /></ListItemIcon>
              <ListItemText primary={<Typography sx={{ fontWeight: 600, color: '#2d1a10', fontSize: 14 }}>Leave Days</Typography>} secondary={<Typography sx={{ color: '#9a7060', fontSize: 13 }}>{monthlyStats.leaveDays}</Typography>} />
            </ListItem>
          </List>
        </Paper>

        {/* ── 2. Leave Management ── */}
        <Card elevation={0} sx={{
          borderRadius: '18px',
          border: '1px solid rgba(255,255,255,0.85)',
          background: 'rgba(255,255,255,0.62)',
          backdropFilter: 'blur(20px) saturate(160%)',
          boxShadow: '0 4px 24px rgba(160,80,40,.08)',
          animation: 'cardIn 0.4s ease forwards',
        }}>
          <CardContent>
            <Typography variant="h6" fontWeight={800} mb={2} sx={{ color: '#2d1a10' }}>
              Leave Management
            </Typography>
            {leaveRequests.map(leave => (
              <Accordion key={leave.id} elevation={0} sx={{
                border: '1px solid rgba(180,120,80,.18)', borderRadius: '12px !important', mb: 1,
                background: 'rgba(255,255,255,0.7)',
                backdropFilter: 'blur(8px)',
                '&:before': { display: 'none' },
                '&:hover': { boxShadow: '0 4px 16px rgba(160,80,40,.1)' },
              }}>
                <AccordionSummary expandIcon={<ExpandMore sx={{ color: '#9a7060' }} />}>
                  <ListItemText
                    primary={<Typography sx={{ fontWeight: 700, color: '#2d1a10', fontSize: 14 }}>{leave.leaveTypeName}</Typography>}
                    secondary={<Typography sx={{ color: '#9a7060', fontSize: 12 }}>{leave.startDate} - {leave.endDate}</Typography>}
                  />
                  <Chip label={leave.status} size="small" sx={{
                    mr: 1,
                    bgcolor: leave.status === 'approved' ? 'rgba(34,197,94,.08)' : leave.status === 'rejected' ? 'rgba(239,68,68,.08)' : 'rgba(251,191,36,.08)',
                    color:   leave.status === 'approved' ? '#15803d'             : leave.status === 'rejected' ? '#b91c1c'             : '#d97706',
                    border:  `1px solid ${leave.status === 'approved' ? 'rgba(34,197,94,.25)' : leave.status === 'rejected' ? 'rgba(239,68,68,.25)' : 'rgba(251,191,36,.35)'}`,
                    fontWeight: 700,
                  }} />
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2" sx={{ color: '#6b4a36' }}>
                    Reason: {leave.reason}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </CardContent>
        </Card>

        {/* ── 3. HR Announcements — after Leave Management ── */}
        <Card elevation={0} sx={{
          borderRadius: '18px',
          border: '1px solid rgba(255,255,255,0.85)',
          background: 'rgba(255,255,255,0.62)',
          backdropFilter: 'blur(20px) saturate(160%)',
          boxShadow: '0 4px 24px rgba(160,80,40,.08)',
          overflow: 'hidden',
          animation: 'cardIn 0.45s ease forwards',
        }}>
          <Box sx={{
            px: 3, py: 2, borderBottom: '1px solid rgba(180,120,80,.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{
                p: 0.9, borderRadius: '10px',
                background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
                display: 'flex',
              }}>
                <CampaignOutlined sx={{ fontSize: 20, color: '#fff' }} />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: 16, color: '#2d1a10', lineHeight: 1.2 }}>
                  HR Announcements
                </Typography>
                <Typography sx={{ fontSize: 12, color: '#9a7060' }}>
                  Company-wide notices and updates
                </Typography>
              </Box>
            </Box>
            {newCount > 0 && (
              <Box sx={{
                px: 1.25, py: 0.3, borderRadius: '20px',
                bgcolor: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.25)',
                display: 'flex', alignItems: 'center', gap: 0.5,
              }}>
                <FiberManualRecord sx={{ fontSize: 8, color: '#b91c1c' }} />
                <Typography sx={{ fontSize: 11, fontWeight: 800, color: '#b91c1c' }}>
                  {newCount} new
                </Typography>
              </Box>
            )}
          </Box>

          {/* Announcement rows */}
          <Box sx={{ p: 2.5, pb: 1 }}>
            {visibleAnn.map(item => (
              <AnnouncementRow key={item.id} item={item} />
            ))}
          </Box>

          {/* Show more / less */}
          {announcements.length > 3 && (
            <Box sx={{ px: 2.5, pb: 2.5 }}>
              <Button fullWidth variant="outlined" size="small"
                onClick={() => setShowAllNotices(s => !s)}
                sx={{
                  borderRadius: '10px', textTransform: 'none', fontWeight: 600,
                  borderColor: 'rgba(180,120,80,.3)', color: '#9a7060',
                  '&:hover': { borderColor: '#f97316', color: '#f97316', bgcolor: 'rgba(249,115,22,.05)' },
                }}>
                {showAllNotices ? 'Show Less' : `Show ${announcements.length - 3} More`}
              </Button>
            </Box>
          )}
        </Card>

      </Box>
    </Box>
  );
};