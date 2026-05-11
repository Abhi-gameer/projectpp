import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Grid, Paper, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Avatar, Tabs, Tab, TextField, MenuItem, Alert,
} from '@mui/material';
import {
  CalendarToday, CheckCircle, Cancel, HourglassEmpty,
  AccessTime, EventBusy, Today, TrendingUp, Download,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

// ── CSS animations ─────────────────────────────────────────────────────────────
function injectCSS() {
  if (document.getElementById('hrms-ob-css')) return;
  const s = document.createElement('style');
  s.id = 'hrms-ob-css';
  s.textContent = `
    @keyframes fadeUp {
      from { opacity:0; transform:translateY(12px); }
      to   { opacity:1; transform:translateY(0); }
    }
    @keyframes pgIn {
      from { opacity:0; transform:translateY(18px); }
      to   { opacity:1; transform:translateY(0); }
    }
    @keyframes scaleIn {
      from { opacity:0; transform:scale(.9); }
      to   { opacity:1; transform:scale(1); }
    }
  `;
  document.head.appendChild(s);
}

// ── Shared style tokens ────────────────────────────────────────────────────────
const CARD_SX: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
};

const AV_SX = { background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff', fontWeight: 700 };

const BTN_PRIMARY: any = {
  borderRadius: '10px', textTransform: 'none', fontWeight: 700,
  background: 'linear-gradient(135deg,#f97316,#fb923c)',
  boxShadow: '0 4px 14px rgba(249,115,22,.35)',
  '&:hover': { background: 'linear-gradient(135deg,#ea6c0a,#f97316)', transform: 'translateY(-1px)', boxShadow: '0 6px 20px rgba(249,115,22,.5)' },
};

const TH = ({ label }: { label: string }) => (
  <TableCell sx={{
    color: '#7c4a1e', fontWeight: 700, fontSize: '0.74rem',
    textTransform: 'uppercase', letterSpacing: '0.07em', py: 2,
    borderBottom: '1px solid rgba(249,115,22,.15)',
    background: 'linear-gradient(135deg,rgba(249,115,22,.09),rgba(251,146,60,.04))',
    whiteSpace: 'nowrap',
  }}>{label}</TableCell>
);

// ── Status colours ────────────────────────────────────────────────────────────
const SC: Record<string, { bg: string; dot: string; text: string; border: string }> = {
  present: { bg: 'rgba(34,197,94,.11)',   dot: '#22c55e', text: '#15803d', border: 'rgba(34,197,94,.28)'  },
  absent:  { bg: 'rgba(239,68,68,.10)',   dot: '#ef4444', text: '#b91c1c', border: 'rgba(239,68,68,.28)'  },
  holiday: { bg: 'rgba(249,115,22,.12)',  dot: '#f97316', text: '#c2410c', border: 'rgba(249,115,22,.30)' },
  weekend: { bg: 'rgba(180,120,80,.07)',  dot: '#b08878', text: '#9a7060', border: 'rgba(180,120,80,.16)' },
  half:    { bg: 'rgba(251,191,36,.12)',  dot: '#f59e0b', text: '#92400e', border: 'rgba(251,191,36,.30)' },
  pending: { bg: 'rgba(255,255,255,.38)', dot: '#d1b0a0', text: '#b08878', border: 'rgba(180,120,80,.10)' },
};

// ── Mock Data ─────────────────────────────────────────────────────────────────
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const NOW = new Date();

const MOCK_DAYS: Record<string, { status: string; checkIn: string; checkOut: string; hours: number }> = {
  [`${NOW.getFullYear()}-${String(NOW.getMonth()+1).padStart(2,'0')}-01`]: { status:'present', checkIn:'09:02 AM', checkOut:'06:15 PM', hours:9.2 },
  [`${NOW.getFullYear()}-${String(NOW.getMonth()+1).padStart(2,'0')}-02`]: { status:'present', checkIn:'08:55 AM', checkOut:'06:00 PM', hours:9.1 },
  [`${NOW.getFullYear()}-${String(NOW.getMonth()+1).padStart(2,'0')}-05`]: { status:'absent',  checkIn:'—',       checkOut:'—',        hours:0   },
  [`${NOW.getFullYear()}-${String(NOW.getMonth()+1).padStart(2,'0')}-06`]: { status:'present', checkIn:'09:10 AM', checkOut:'06:20 PM', hours:9.2 },
  [`${NOW.getFullYear()}-${String(NOW.getMonth()+1).padStart(2,'0')}-07`]: { status:'half',    checkIn:'09:00 AM', checkOut:'01:30 PM', hours:4.5 },
  [`${NOW.getFullYear()}-${String(NOW.getMonth()+1).padStart(2,'0')}-08`]: { status:'present', checkIn:'08:48 AM', checkOut:'05:55 PM', hours:9.1 },
  [`${NOW.getFullYear()}-${String(NOW.getMonth()+1).padStart(2,'0')}-10`]: { status:'present', checkIn:'09:05 AM', checkOut:'06:10 PM', hours:9.1 },
};

const REQUESTS = [
  { id:1, name:'Arjun Sharma',   date:'2024-03-15', type:'Late Arrival',    reason:'Traffic delay',         status:'pending'  },
  { id:2, name:'Priya Nair',     date:'2024-03-14', type:'Early Departure', reason:'Medical appointment',   status:'approved' },
  { id:3, name:'Rahul Mehta',    date:'2024-03-13', type:'Absent',          reason:'Family emergency',      status:'pending'  },
  { id:4, name:'Sneha Patel',    date:'2024-03-12', type:'Work From Home',  reason:'Internet installation', status:'approved' },
  { id:5, name:'Kiran Reddy',    date:'2024-03-11', type:'Late Arrival',    reason:'Doctor visit',          status:'rejected' },
  { id:6, name:'Meera Iyer',     date:'2024-03-10', type:'Half Day',        reason:'Personal work',         status:'approved' },
];

const DAILY_LOG = [
  { name:'Arjun Sharma',  dept:'Engineering', in:'09:02', out:'06:15', hours:9.2,  status:'present' },
  { name:'Priya Nair',    dept:'Design',      in:'08:55', out:'06:00', hours:9.1,  status:'present' },
  { name:'Rahul Mehta',   dept:'Marketing',   in:'—',     out:'—',     hours:0,    status:'absent'  },
  { name:'Sneha Patel',   dept:'HR',          in:'09:15', out:'01:30', hours:4.25, status:'half'    },
  { name:'Kiran Reddy',   dept:'Engineering', in:'09:08', out:'06:20', hours:9.2,  status:'present' },
  { name:'Meera Iyer',    dept:'Finance',     in:'08:50', out:'05:50', hours:9.0,  status:'present' },
];

const HOLIDAYS = [
  `${NOW.getFullYear()}-01-01`,
  `${NOW.getFullYear()}-08-15`,
  `${NOW.getFullYear()}-10-02`,
  `${NOW.getFullYear()}-12-25`,
];

const fmt = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

const statusChip = (s: string) => {
  const map: Record<string,any> = {
    present:  { bg:'rgba(34,197,94,.12)',  color:'#15803d', border:'rgba(34,197,94,.3)',  label:'Present'  },
    absent:   { bg:'rgba(239,68,68,.12)',  color:'#b91c1c', border:'rgba(239,68,68,.3)',  label:'Absent'   },
    half:     { bg:'rgba(251,191,36,.12)', color:'#92400e', border:'rgba(251,191,36,.3)', label:'Half Day' },
    pending:  { bg:'rgba(249,115,22,.12)', color:'#c2410c', border:'rgba(249,115,22,.3)', label:'Pending'  },
    approved: { bg:'rgba(34,197,94,.12)',  color:'#15803d', border:'rgba(34,197,94,.3)',  label:'Approved' },
    rejected: { bg:'rgba(239,68,68,.12)',  color:'#b91c1c', border:'rgba(239,68,68,.3)',  label:'Rejected' },
  };
  const m = map[s] || map.pending;
  return (
    <Chip label={m.label} size="small"
      sx={{ bgcolor: m.bg, color: m.color, border: `1px solid ${m.border}`, borderRadius: '8px', fontWeight: 700, fontSize: '.72rem', textTransform: 'capitalize' }} />
  );
};

// ── Component ─────────────────────────────────────────────────────────────────
export const AttendanceCalendar: React.FC = () => {
  const { user } = useAuth();
  const [tab,       setTab]       = useState(0);
  const [cur,       setCur]       = useState(new Date());
  const [pick,      setPick]      = useState<Date | null>(null);
  const [dlg,       setDlg]       = useState(false);
  const [msg,       setMsg]       = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [logFilter, setLogFilter] = useState<'all' | 'present' | 'absent' | 'half'>('all');
  const [reqFilter, setReqFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  useEffect(() => { injectCSS(); }, []);

  const getStatus = (d: Date) => {
    const ds = fmt(d);
    if (MOCK_DAYS[ds]) return MOCK_DAYS[ds].status;
    if (d.getDay() === 0 || d.getDay() === 6) return 'weekend';
    if (HOLIDAYS.includes(ds)) return 'holiday';
    return 'pending';
  };

  const getDays = (y: number, m: number) => {
    const cells: (Date | null)[] = [];
    const first = new Date(y, m, 1);
    for (let i = 0; i < first.getDay(); i++) cells.push(null);
    const total = new Date(y, m + 1, 0).getDate();
    for (let i = 1; i <= total; i++) cells.push(new Date(y, m, i));
    return cells;
  };

  const cells     = getDays(cur.getFullYear(), cur.getMonth());
  const monthLabel = cur.toLocaleString('default', { month: 'long', year: 'numeric' });
  const selData   = pick ? (MOCK_DAYS[fmt(pick)] || { status: getStatus(pick), checkIn: '—', checkOut: '—', hours: 0 }) : null;

  const presentCnt = Object.values(MOCK_DAYS).filter(v => v.status === 'present').length;
  const absentCnt  = Object.values(MOCK_DAYS).filter(v => v.status === 'absent').length;
  const halfCnt    = Object.values(MOCK_DAYS).filter(v => v.status === 'half').length;
  const totalHours = Object.values(MOCK_DAYS).reduce((s, v) => s + v.hours, 0);

  const filteredLog  = DAILY_LOG.filter(r => logFilter === 'all' || r.status === logFilter);
  const filteredReqs = REQUESTS.filter(r => reqFilter === 'all' || r.status === reqFilter);

  const isAdmin = user?.role === 'admin' || user?.role === 'manager';

  // ── Calendar Tab ───────────────────────────────────────────────────────────
  const CalendarView = () => (
    <Box>
      {/* ── Stat cards ── */}
      <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
        {([
          { icon: <CheckCircle sx={{ color: '#fff', fontSize: 20 }} />, label: 'Present',     val: presentCnt,                  color: '#16a34a', iconBg: 'linear-gradient(135deg,#22c55e,#16a34a)', glow: 'rgba(34,197,94,.25)',   delay: '0s'   },
          { icon: <Cancel      sx={{ color: '#fff', fontSize: 20 }} />, label: 'Absent',      val: absentCnt,                   color: '#dc2626', iconBg: 'linear-gradient(135deg,#ef4444,#dc2626)', glow: 'rgba(239,68,68,.22)',   delay: '.07s' },
          { icon: <AccessTime  sx={{ color: '#fff', fontSize: 20 }} />, label: 'Half Days',   val: halfCnt,                     color: '#d97706', iconBg: 'linear-gradient(135deg,#f59e0b,#d97706)', glow: 'rgba(245,158,11,.22)',  delay: '.14s' },
          { icon: <TrendingUp  sx={{ color: '#fff', fontSize: 20 }} />, label: 'Total Hours', val: `${totalHours.toFixed(1)}h`, color: '#ea580c', iconBg: 'linear-gradient(135deg,#f97316,#ea580c)', glow: 'rgba(249,115,22,.25)',  delay: '.21s' },
        ] as const).map((c) => (
          <Paper key={c.label} elevation={0} sx={{
            ...CARD_SX, flex: '1 1 130px', p: 2.5,
            animation: `fadeUp .4s ${c.delay} both`,
            transition: 'all .22s',
            '&:hover': { transform: 'translateY(-4px)', boxShadow: `0 16px 40px ${c.glow}` },
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.8 }}>
              <Box sx={{
                width: 46, height: 46, borderRadius: '14px', flexShrink: 0,
                background: c.iconBg,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: `0 6px 16px ${c.glow}`,
              }}>
                {c.icon}
              </Box>
              <Box>
                <Typography sx={{ fontSize: '1.9rem', fontWeight: 900, color: c.color, lineHeight: 1 }}>{c.val}</Typography>
                <Typography variant="body2" sx={{ color: '#9a7060', mt: .2, fontWeight: 600, fontSize: '.82rem' }}>{c.label}</Typography>
              </Box>
            </Box>
          </Paper>
        ))}
      </Box>

      {/* ── Modern Calendar card ── */}
      <Paper elevation={0} sx={{ ...CARD_SX, animation: 'fadeUp .4s .25s both', overflow: 'hidden' }}>

        {/* Header bar */}
        <Box sx={{
          px: 3.5, py: 2.5,
          borderBottom: '1px solid rgba(180,120,80,.10)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <Box>
            <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.35rem', letterSpacing: '-0.01em' }}>
              {cur.toLocaleString('default', { month: 'long' })}
            </Typography>
            <Typography sx={{ color: '#9a7060', fontWeight: 600, fontSize: '.85rem', mt: .1 }}>
              {cur.getFullYear()}
            </Typography>
          </Box>

          {/* Nav buttons */}
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Box
              onClick={() => setCur(new Date(cur.getFullYear(), cur.getMonth()-1, 1))}
              sx={{
                width: 38, height: 38, borderRadius: '11px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid rgba(180,120,80,.22)', bgcolor: 'rgba(255,255,255,.7)',
                color: '#9a7060', fontWeight: 700, fontSize: '1.1rem',
                transition: 'all .15s',
                '&:hover': { bgcolor: 'rgba(249,115,22,.08)', borderColor: '#f97316', color: '#f97316' },
              }}>
              ‹
            </Box>
            <Box
              onClick={() => setCur(new Date())}
              sx={{
                px: 2, height: 38, borderRadius: '11px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid rgba(249,115,22,.35)', bgcolor: 'rgba(249,115,22,.06)',
                color: '#ea580c', fontWeight: 700, fontSize: '.85rem',
                transition: 'all .15s',
                '&:hover': { bgcolor: 'rgba(249,115,22,.14)', borderColor: '#f97316' },
              }}>
              Today
            </Box>
            <Box
              onClick={() => setCur(new Date(cur.getFullYear(), cur.getMonth()+1, 1))}
              sx={{
                width: 38, height: 38, borderRadius: '11px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid rgba(180,120,80,.22)', bgcolor: 'rgba(255,255,255,.7)',
                color: '#9a7060', fontWeight: 700, fontSize: '1.1rem',
                transition: 'all .15s',
                '&:hover': { bgcolor: 'rgba(249,115,22,.08)', borderColor: '#f97316', color: '#f97316' },
              }}>
              ›
            </Box>
          </Box>
        </Box>

        {/* Weekday header row */}
        <Box sx={{
          display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)',
          px: 2, pt: 2.5, pb: 1,
          borderBottom: '1px solid rgba(180,120,80,.07)',
        }}>
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d, i) => (
            <Box key={d} sx={{ textAlign: 'center', py: .5 }}>
              <Typography sx={{
                fontSize: '.72rem', fontWeight: 700,
                letterSpacing: '.06em', textTransform: 'uppercase',
                color: (i === 0 || i === 6) ? 'rgba(239,68,68,.55)' : '#b08878',
              }}>
                {d}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* Day grid */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1px', p: 2, rowGap: '6px', columnGap: '4px' }}>
          {cells.map((date, idx) => {
            if (!date) return <Box key={`e${idx}`} />;
            const status  = getStatus(date);
            const isToday = date.toDateString() === new Date().toDateString();
            const isWeekend = date.getDay() === 0 || date.getDay() === 6;
            const s = SC[status] || SC.pending;
            const hasData = ['present','absent','holiday','half'].includes(status);
            return (
              <Box
                key={date.toISOString()}
                onClick={() => { setPick(date); setDlg(true); }}
                sx={{
                  position: 'relative',
                  minHeight: 68,
                  borderRadius: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  pt: 1.4,
                  pb: 1,
                  background: isToday
                    ? 'linear-gradient(135deg,#f97316,#ea580c)'
                    : s.bg,
                  border: isToday
                    ? '2px solid #f97316'
                    : `1.5px solid ${s.border}`,
                  boxShadow: isToday ? '0 6px 20px rgba(249,115,22,.38)' : 'none',
                  animation: `scaleIn .28s ${(idx % 7) * 0.022}s both`,
                  transition: 'all .18s',
                  '&:hover': {
                    transform: 'translateY(-3px)',
                    boxShadow: isToday
                      ? '0 10px 28px rgba(249,115,22,.45)'
                      : `0 6px 18px ${s.border}`,
                    borderColor: isToday ? '#f97316' : s.dot,
                    zIndex: 2,
                  },
                }}>
                {/* Date number */}
                <Typography sx={{
                  fontWeight: isToday ? 800 : isWeekend ? 600 : 500,
                  fontSize: '.95rem',
                  lineHeight: 1,
                  color: isToday ? '#fff' : isWeekend ? 'rgba(239,68,68,.75)' : s.text,
                }}>
                  {date.getDate()}
                </Typography>

                {/* Status indicator dot */}
                {hasData && (
                  <Box sx={{
                    width: 6, height: 6, borderRadius: '50%', mt: .8,
                    bgcolor: isToday ? 'rgba(255,255,255,.75)' : s.dot,
                    boxShadow: isToday ? 'none' : `0 0 5px ${s.dot}55`,
                  }} />
                )}

                {/* Status mini-label on larger screens */}
                {hasData && status !== 'weekend' && (
                  <Typography sx={{
                    fontSize: '.6rem', fontWeight: 700, mt: .4,
                    color: isToday ? 'rgba(255,255,255,.85)' : s.text,
                    textTransform: 'uppercase', letterSpacing: '.04em',
                    lineHeight: 1,
                    display: { xs: 'none', sm: 'block' },
                  }}>
                    {status === 'present' ? 'In' : status === 'absent' ? 'Out' : status === 'half' ? 'Half' : 'Hol'}
                  </Typography>
                )}
              </Box>
            );
          })}
        </Box>

        {/* Legend */}
        <Box sx={{
          display: 'flex', flexWrap: 'wrap', gap: 2.5,
          px: 3.5, py: 2.5,
          borderTop: '1px solid rgba(180,120,80,.10)',
          background: 'rgba(249,115,22,.02)',
        }}>
          {Object.entries(SC).filter(([k]) => k !== 'pending').map(([key, s]) => (
            <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{
                width: 10, height: 10, borderRadius: '3px',
                bgcolor: s.dot,
                boxShadow: `0 0 6px ${s.dot}66`,
              }} />
              <Typography sx={{ color: '#9a7060', fontWeight: 600, fontSize: '.78rem', textTransform: 'capitalize' }}>{key}</Typography>
            </Box>
          ))}
        </Box>
      </Paper>
    </Box>
  );

  // ── Daily Log Tab ──────────────────────────────────────────────────────────
  const DailyLogView = () => (
    <Box>
      {/* Clickable stat filter cards */}
      <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
        {([
          { key: 'all',     label: 'Total',    color: '#f97316' },
          { key: 'present', label: 'Present',  color: '#16a34a' },
          { key: 'absent',  label: 'Absent',   color: '#dc2626' },
          { key: 'half',    label: 'Half Day', color: '#92400e' },
        ] as const).map((s, i) => (
          <Paper key={s.key} elevation={0} onClick={() => setLogFilter(s.key)}
            sx={{
              ...CARD_SX,
              flex: '1 1 130px', p: 2.5, textAlign: 'center', cursor: 'pointer',
              animation: `fadeUp .4s ${i * .07}s both`,
              outline: logFilter === s.key ? `2.5px solid ${s.color}` : '2.5px solid transparent',
              transition: 'all .2s',
              '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 12px 32px rgba(160,80,40,.14)' },
            }}>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>
              {s.key === 'all' ? DAILY_LOG.length : DAILY_LOG.filter(r => r.status === s.key).length}
            </Typography>
            <Typography variant="body2" sx={{ color: '#b08878', mt: .5, fontWeight: 600 }}>
              {s.label}
            </Typography>
            {logFilter === s.key && (
              <Box sx={{ height: 3, borderRadius: 2, bgcolor: s.color, mt: 1, mx: 'auto', width: 28 }} />
            )}
          </Paper>
        ))}
      </Box>

      <Paper elevation={0} sx={{ ...CARD_SX, animation: 'fadeUp .4s .28s both', overflow: 'hidden' }}>
        {/* Table header bar */}
        <Box sx={{ px: 3, py: 2.5, borderBottom: '1px solid rgba(180,120,80,.12)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.05rem' }}>
              Daily Attendance Log
            </Typography>
            <Typography variant="caption" sx={{ color: '#b08878' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              {' · '}{filteredLog.length} {logFilter === 'all' ? 'total' : logFilter} record{filteredLog.length !== 1 ? 's' : ''}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
            <TextField select size="small" value={logFilter} onChange={e => setLogFilter(e.target.value as any)}
              sx={{ minWidth: 140,
                '& .MuiOutlinedInput-root': {
                  borderRadius: '10px', fontSize: '.88rem', bgcolor: 'rgba(255,255,255,.8)',
                  '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                  '&:hover fieldset': { borderColor: '#f97316' },
                  '&.Mui-focused fieldset': { borderColor: '#f97316' },
                },
              }}>
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="present">Present</MenuItem>
              <MenuItem value="absent">Absent</MenuItem>
              <MenuItem value="half">Half Day</MenuItem>
            </TextField>
            <Button variant="outlined" startIcon={<Download />}
              sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, borderColor: 'rgba(249,115,22,.4)', color: '#f97316', '&:hover': { bgcolor: 'rgba(249,115,22,.08)', borderColor: '#f97316' } }}>
              Export
            </Button>
          </Box>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TH label="S.No" />
                <TH label="Employee" />
                <TH label="Department" />
                <TH label="Check In" />
                <TH label="Check Out" />
                <TH label="Hours" />
                <TH label="Status" />
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredLog.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: 'center', py: 8 }}>
                    <Typography sx={{ color: '#b08878', fontWeight: 600 }}>
                      No {logFilter === 'all' ? '' : logFilter} records
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : filteredLog.map((row, idx) => (
                <TableRow key={row.name} hover sx={{
                  animation: `fadeUp .35s ${idx * .03}s both`,
                  '&:hover': { background: 'rgba(249,115,22,.04)' },
                  '& td': { borderBottom: '1px solid rgba(180,120,80,.08)', py: 1.8 },
                }}>
                  {/* S.No */}
                  <TableCell>
                    <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700 }}>{idx + 1}</Typography>
                  </TableCell>
                  {/* Employee */}
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                      <Avatar sx={{ ...AV_SX, width: 34, height: 34, fontSize: '.82rem' }}>{row.name.charAt(0)}</Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ color: '#2d1a10', fontWeight: 700, lineHeight: 1.2 }}>{row.name}</Typography>
                        <Typography variant="caption" sx={{ color: '#b08878' }}>{row.dept}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  {/* Department */}
                  <TableCell sx={{ color: '#5a3a2a', fontWeight: 600 }}>{row.dept}</TableCell>
                  {/* Check In */}
                  <TableCell>
                    <Typography variant="body2" sx={{ color: row.in === '—' ? '#c9a898' : '#2d1a10', fontWeight: 600 }}>{row.in}</Typography>
                  </TableCell>
                  {/* Check Out */}
                  <TableCell>
                    <Typography variant="body2" sx={{ color: row.out === '—' ? '#c9a898' : '#2d1a10', fontWeight: 600 }}>{row.out}</Typography>
                  </TableCell>
                  {/* Hours */}
                  <TableCell>
                    <Typography variant="body2" sx={{ color: row.hours > 0 ? '#f97316' : '#c9a898', fontWeight: 700 }}>
                      {row.hours > 0 ? `${row.hours}h` : '—'}
                    </Typography>
                  </TableCell>
                  {/* Status */}
                  <TableCell>{statusChip(row.status)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );

  // ── Requests Tab ───────────────────────────────────────────────────────────
  const RequestsView = () => (
    <Box>
      {/* Clickable stat filter cards */}
      <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
        {([
          { key: 'all',      label: 'Total',    color: '#f97316' },
          { key: 'pending',  label: 'Pending',  color: '#f97316' },
          { key: 'approved', label: 'Approved', color: '#16a34a' },
          { key: 'rejected', label: 'Rejected', color: '#dc2626' },
        ] as const).map((s, i) => (
          <Paper key={s.key} elevation={0} onClick={() => setReqFilter(s.key)}
            sx={{
              ...CARD_SX,
              flex: '1 1 130px', p: 2.5, textAlign: 'center', cursor: 'pointer',
              animation: `fadeUp .4s ${i * .07}s both`,
              outline: reqFilter === s.key ? `2.5px solid ${s.color}` : '2.5px solid transparent',
              transition: 'all .2s',
              '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 12px 32px rgba(160,80,40,.14)' },
            }}>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>
              {s.key === 'all' ? REQUESTS.length : REQUESTS.filter(r => r.status === s.key).length}
            </Typography>
            <Typography variant="body2" sx={{ color: '#b08878', mt: .5, fontWeight: 600 }}>
              {s.label}
            </Typography>
            {reqFilter === s.key && (
              <Box sx={{ height: 3, borderRadius: 2, bgcolor: s.color, mt: 1, mx: 'auto', width: 28 }} />
            )}
          </Paper>
        ))}
      </Box>

      <Paper elevation={0} sx={{ ...CARD_SX, animation: 'fadeUp .4s .28s both', overflow: 'hidden' }}>
        {/* Table header bar */}
        <Box sx={{ px: 3, py: 2.5, borderBottom: '1px solid rgba(180,120,80,.12)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.05rem' }}>
              Attendance Requests
            </Typography>
            <Typography variant="caption" sx={{ color: '#b08878' }}>
              {filteredReqs.length} {reqFilter === 'all' ? 'total' : reqFilter} request{filteredReqs.length !== 1 ? 's' : ''}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
            <TextField select size="small" value={reqFilter} onChange={e => setReqFilter(e.target.value as any)}
              sx={{ minWidth: 150,
                '& .MuiOutlinedInput-root': {
                  borderRadius: '10px', fontSize: '.88rem', bgcolor: 'rgba(255,255,255,.8)',
                  '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                  '&:hover fieldset': { borderColor: '#f97316' },
                  '&.Mui-focused fieldset': { borderColor: '#f97316' },
                },
              }}>
              <MenuItem value="all">All Requests</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="approved">Approved</MenuItem>
              <MenuItem value="rejected">Rejected</MenuItem>
            </TextField>
            <Chip label={`${REQUESTS.filter(r => r.status === 'pending').length} Pending`}
              sx={{ bgcolor: 'rgba(249,115,22,.12)', color: '#c2410c', border: '1px solid rgba(249,115,22,.3)', borderRadius: '8px', fontWeight: 700 }} />
          </Box>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TH label="S.No" />
                <TH label="Employee" />
                <TH label="Date" />
                <TH label="Type" />
                <TH label="Reason" />
                <TH label="Status" />
                {isAdmin && <TH label="Actions" />}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredReqs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={isAdmin ? 7 : 6} sx={{ textAlign: 'center', py: 8 }}>
                    <Typography sx={{ color: '#b08878', fontWeight: 600 }}>
                      No {reqFilter === 'all' ? '' : reqFilter} requests
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : filteredReqs.map((req, idx) => (
                <TableRow key={req.id} hover sx={{
                  animation: `fadeUp .35s ${idx * .03}s both`,
                  '&:hover': { background: 'rgba(249,115,22,.04)' },
                  '& td': { borderBottom: '1px solid rgba(180,120,80,.08)', py: 1.8 },
                }}>
                  {/* S.No */}
                  <TableCell>
                    <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700 }}>{idx + 1}</Typography>
                  </TableCell>
                  {/* Employee */}
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                      <Avatar sx={{ ...AV_SX, width: 34, height: 34, fontSize: '.82rem' }}>{req.name.charAt(0)}</Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ color: '#2d1a10', fontWeight: 700, lineHeight: 1.2 }}>{req.name}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  {/* Date */}
                  <TableCell sx={{ color: '#5a3a2a', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {new Date(req.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </TableCell>
                  {/* Type */}
                  <TableCell>
                    <Chip label={req.type} size="small"
                      sx={{ bgcolor: 'rgba(249,115,22,.1)', color: '#c2410c', borderRadius: '8px', fontWeight: 700, fontSize: '.72rem' }} />
                  </TableCell>
                  {/* Reason */}
                  <TableCell sx={{ color: '#9a7060', fontSize: '.82rem' }}>{req.reason}</TableCell>
                  {/* Status */}
                  <TableCell>{statusChip(req.status)}</TableCell>
                  {/* Actions */}
                  {isAdmin && (
                    <TableCell>
                      {req.status === 'pending' ? (
                        <Box sx={{ display: 'flex', gap: .6 }}>
                          <Button size="small" variant="contained"
                            onClick={() => setMsg({ type: 'success', text: `Approved request for ${req.name}` })}
                            sx={{ ...BTN_PRIMARY, py: .5, px: 1.5, fontSize: '.75rem', minWidth: 0 }}>
                            ✓
                          </Button>
                          <Button size="small" variant="outlined"
                            onClick={() => setMsg({ type: 'error', text: `Rejected request for ${req.name}` })}
                            sx={{ borderRadius: '8px', py: .5, px: 1.5, fontSize: '.75rem', minWidth: 0, borderColor: 'rgba(239,68,68,.3)', color: '#ef4444', '&:hover': { bgcolor: 'rgba(239,68,68,.07)' } }}>
                            ✗
                          </Button>
                        </Box>
                      ) : (
                        <Typography variant="caption" sx={{ color: '#c9a898', fontStyle: 'italic' }}>Processed</Typography>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );

  const TABS  = isAdmin ? ['My Calendar', 'Daily Log', 'Requests'] : ['My Calendar', 'Requests'];
  const VIEWS = isAdmin ? [<CalendarView />, <DailyLogView />, <RequestsView />] : [<CalendarView />, <RequestsView />];

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5ede8 0%, #ede0d8 40%, #f0e8e2 100%)',
      position: 'relative',
      '&::before': {
        content: '""', position: 'absolute', top: -80, left: -80,
        width: 320, height: 320, borderRadius: '50%',
        background: 'radial-gradient(circle,rgba(249,115,22,.13) 0%,transparent 70%)',
        filter: 'blur(40px)', pointerEvents: 'none',
      },
      '&::after': {
        content: '""', position: 'absolute', bottom: -80, right: -60,
        width: 360, height: 360, borderRadius: '50%',
        background: 'radial-gradient(circle,rgba(251,146,60,.09) 0%,transparent 70%)',
        filter: 'blur(48px)', pointerEvents: 'none',
      },
    }}>

      {/* ── Orange banner ── */}
      <Box sx={{
        background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
        backdropFilter: 'blur(12px)', py: 3, textAlign: 'center',
        boxShadow: '0 4px 24px rgba(249,115,22,.25)', position: 'relative', zIndex: 1,
      }}>
        <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.35rem', letterSpacing: '-0.2px' }}>
          Attendance
        </Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.82)', mt: 0.5, fontSize: '.88rem' }}>
          {monthLabel} · Track and manage attendance records
        </Typography>
      </Box>

      {/* ── Body ── */}
      <Box sx={{ position: 'relative', zIndex: 1, px: { xs: 2, sm: 5, md: 8 }, py: 4 }}>

        {msg && (
          <Alert severity={msg.type} onClose={() => setMsg(null)}
            sx={{ mb: 3, borderRadius: '12px', bgcolor: 'rgba(255,255,255,.75)', backdropFilter: 'blur(12px)' }}>
            {msg.text}
          </Alert>
        )}

        {/* Tabs */}
        <Paper elevation={0} sx={{ ...CARD_SX, animation: 'fadeUp .4s 0s both', mb: 3, p: .5 }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)}
            TabIndicatorProps={{ style: { background: 'linear-gradient(90deg,#f97316,#fb923c)', height: 3, borderRadius: 2 } }}
            sx={{ '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, color: '#9a7060', fontSize: '.88rem', minHeight: 46,
              '&.Mui-selected': { color: '#f97316', fontWeight: 700 } } }}>
            {TABS.map(t => <Tab key={t} label={t} />)}
          </Tabs>
        </Paper>

        {/* Tab content */}
        <Box key={tab} sx={{ animation: 'pgIn .35s both' }}>
          {VIEWS[tab]}
        </Box>
      </Box>

      {/* ── Day detail dialog ── */}
      <Dialog open={dlg} onClose={() => { setDlg(false); setPick(null); }} maxWidth="xs" fullWidth
        PaperProps={{ sx: { borderRadius: '20px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>
        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#f97316,#fb923c,#fbbf24)' }} />
        {pick && selData && (() => {
          const s = SC[selData.status] || SC.pending;
          return (
            <>
              <DialogTitle sx={{ pb: 1.5, pt: 3, color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 1 }}>
                <CalendarToday sx={{ color: '#f97316', fontSize: 20 }} />
                {pick.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </DialogTitle>
              <DialogContent sx={{ px: 3.5, pb: 1 }}>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>Status</Typography>
                    <Chip label={selData.status} size="small"
                      sx={{ bgcolor: s.bg, color: s.text, border: `1px solid ${s.border}`, borderRadius: '8px', fontWeight: 600, textTransform: 'capitalize' }} />
                  </Grid>
                  {([
                    ['Check In',     selData.checkIn],
                    ['Check Out',    selData.checkOut],
                    ['Hours Worked', selData.hours > 0 ? `${selData.hours} hrs` : '—'],
                  ] as [string, string][]).map(([lbl, val]) => (
                    <Grid item xs={6} key={lbl}>
                      <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>{lbl}</Typography>
                      <Typography sx={{ color: '#2d1a10', fontWeight: 700, fontSize: '.9rem' }}>{val}</Typography>
                    </Grid>
                  ))}
                </Grid>
                {selData.status === 'absent' && (
                  <Box sx={{ mt: 2.5, p: 2, borderRadius: '12px', bgcolor: 'rgba(239,68,68,.06)', border: '1px solid rgba(239,68,68,.15)' }}>
                    <Typography variant="body2" sx={{ color: '#b91c1c', fontWeight: 600 }}>
                      ⚠ This day is marked as unpaid leave and may affect your salary.
                    </Typography>
                  </Box>
                )}
              </DialogContent>
              <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2, borderTop: '1px solid rgba(180,120,80,.1)', gap: 1.5 }}>
                <Button onClick={() => { setDlg(false); setPick(null); }}
                  sx={{ borderRadius: '10px', px: 3, color: '#9a7060', textTransform: 'none', fontWeight: 600,
                    '&:hover': { bgcolor: 'rgba(180,120,80,.07)' } }}>
                  Close
                </Button>
                {user?.role !== 'admin' && user?.role !== 'manager' && (
                  <Button variant="contained" sx={{ ...BTN_PRIMARY, px: 3 }}>
                    Request Change
                  </Button>
                )}
              </DialogActions>
            </>
          );
        })()}
      </Dialog>
    </Box>
  );
};