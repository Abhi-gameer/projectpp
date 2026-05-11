// src/pages/Attendance.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Chip, Avatar,
  TextField, InputAdornment, Button, CircularProgress,
  Select, MenuItem, FormControl,
} from '@mui/material';
import {
  Search, OpenInNew, Person, CalendarToday,
  CheckCircle, Cancel, AccessTime,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3001';

function injectCSS() {
  if (document.getElementById('hrms-att-css')) return;
  const s = document.createElement('style');
  s.id = 'hrms-att-css';
  s.textContent = `
    @keyframes fadeUp {
      from { opacity:0; transform:translateY(16px); }
      to   { opacity:1; transform:translateY(0); }
    }
  `;
  document.head.appendChild(s);
}

interface AttStat {
  user_id: number;
  employee_id: string;
  employee_name: string;
  department_name: string;
  category: string;
  present: number;
  late: number;
  absent: number;
  workdays: number;
}

const CATS = ['All', 'Employee', 'Intern', 'Trainee'];

const catColor = (c: string) =>
  c === 'employee' ? '#0369a1' : c === 'intern' ? '#6d28d9' : c === 'trainee' ? '#15803d' : '#0369a1';
const catBg = (c: string) =>
  c === 'employee' ? 'rgba(14,165,233,.1)' : c === 'intern' ? 'rgba(139,92,246,.1)' : c === 'trainee' ? 'rgba(34,197,94,.1)' : 'rgba(14,165,233,.1)';

// Avatar colour palette — rotates by index
const COLORS = ['#f97316','#8b5cf6','#0ea5e9','#22c55e','#f59e0b','#ec4899','#14b8a6','#ef4444'];

function DonutChart({ present, total }: { present: number; total: number }) {
  const pct = total > 0 ? Math.round((present / total) * 100) : 0;
  const r = 36;
  const circumference = 2 * Math.PI * r;
  const presentArc = (pct / 100) * circumference;
  const absentArc = circumference - presentArc;
  return (
    <Box sx={{ width: 100, height: 100, position: 'relative', flexShrink: 0 }}>
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx={50} cy={50} r={r} fill="none" stroke="#fecaca" strokeWidth="14" />
        <circle cx={50} cy={50} r={r} fill="none"
          stroke="#22c55e" strokeWidth="14"
          strokeDasharray={`${presentArc} ${absentArc}`}
          strokeLinecap="round"
          strokeDashoffset={circumference * 0.25}
          style={{ transition: 'stroke-dasharray .6s ease' }}
        />
        <text x={50} y={46} textAnchor="middle" fontSize="13" fontWeight="800" fill="#2d1a10">{pct}%</text>
        <text x={50} y={60} textAnchor="middle" fontSize="8" fontWeight="600" fill="#9a7060">present</text>
      </svg>
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: -1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: .3 }}>
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#22c55e' }} />
          <Typography sx={{ fontSize: '.6rem', color: '#9a7060', fontWeight: 600 }}>{pct}%</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: .3 }}>
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#ef4444' }} />
          <Typography sx={{ fontSize: '.6rem', color: '#9a7060', fontWeight: 600 }}>{100 - pct}%</Typography>
        </Box>
      </Box>
    </Box>
  );
}

export const Attendance: React.FC = () => {
  const navigate = useNavigate();
  const { user, token: ctxToken } = useAuth() as any;
  useEffect(() => { injectCSS(); }, []);

  const [stats, setStats] = useState<AttStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('All');

  // month selector — default to current month
  const todayMonth = new Date().toISOString().slice(0, 7);
  const [month, setMonth] = useState(todayMonth);

  useEffect(() => { fetchStats(); }, [month, ctxToken]);

  // Resolve JWT — prefer AuthContext token, then scan localStorage
  const token = (): string => {
    if (ctxToken) return ctxToken;
    const knownKeys = ['token','hrms_auth','auth','accessToken','access_token','jwt','hrms_token'];
    for (const k of knownKeys) {
      const v = localStorage.getItem(k);
      if (v) {
        if (v.startsWith('ey') && v.split('.').length === 3) return v;
        try { const p = JSON.parse(v); if (p?.token) return p.token; if (p?.accessToken) return p.accessToken; } catch {}
      }
    }
    return '';
  };

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/attendance/all-stats?month=${month}`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      if (!res.ok) throw new Error('Failed to fetch attendance stats');
      const data: AttStat[] = await res.json();
      setStats(data);
    } catch (err) {
      console.error('Attendance fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = stats.filter(e => {
    const empCat = (e.category || 'employee').toLowerCase();
    const mc = cat === 'All' || empCat === cat.toLowerCase();
    const q = search.toLowerCase();
    const mq = !q || [e.employee_id, e.employee_name, e.department_name || ''].some(f => f.toLowerCase().includes(q));
    return mc && mq;
  });

  const totals = {
    employees: stats.filter(e => (e.category || 'employee').toLowerCase() === 'employee').length,
    interns:   stats.filter(e => (e.category || '').toLowerCase() === 'intern').length,
    trainees:  stats.filter(e => (e.category || '').toLowerCase() === 'trainee').length,
    avgPresent: stats.length > 0 ? Math.round(stats.reduce((s, e) => s + Number(e.present || 0), 0) / stats.length) : 0,
  };

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5ede8 0%, #ede0d8 40%, #f0e8e2 100%)' }}>
      {/* Banner */}
      <Box sx={{
        background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
        backdropFilter: 'blur(12px)', py: 3, textAlign: 'center',
        boxShadow: '0 4px 24px rgba(249,115,22,.25)',
      }}>
        <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.35rem' }}>Attendance</Typography>
        <Typography sx={{ color: 'rgba(255,255,255,.82)', mt: .5, fontSize: '.88rem' }}>
          Individual attendance overview for all employees, interns and trainees
        </Typography>
      </Box>

      <Box sx={{ px: { xs: 2, sm: 5, md: 8 }, pt: 3, pb: 5 }}>

        {/* Summary stat cards */}
        <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
          {[
            { label: 'Employees',   val: totals.employees,              color: '#0369a1', bg: 'rgba(14,165,233,.1)'  },
            { label: 'Interns',     val: totals.interns,                color: '#6d28d9', bg: 'rgba(139,92,246,.1)' },
            { label: 'Trainees',    val: totals.trainees,               color: '#15803d', bg: 'rgba(34,197,94,.1)'  },
            { label: 'Avg Present', val: `${totals.avgPresent}d`,       color: '#f97316', bg: 'rgba(249,115,22,.1)' },
          ].map((s, i) => (
            <Paper key={s.label} elevation={0} sx={{
              flex: '1 1 130px', p: 2.5, textAlign: 'center',
              border: '1px solid rgba(255,255,255,0.85)', borderRadius: '16px',
              background: 'rgba(255,255,255,0.62)', backdropFilter: 'blur(20px)',
              boxShadow: '0 4px 24px rgba(160,80,40,.08)',
              animation: `fadeUp .4s ${i * .07}s both`,
              '&:hover': { transform: 'translateY(-3px)', transition: 'all .2s' },
            }}>
              <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.val}</Typography>
              <Typography variant="body2" sx={{ color: '#b08878', mt: .5, fontWeight: 600, fontSize: '.82rem' }}>{s.label}</Typography>
            </Paper>
          ))}
        </Box>

        {/* Toolbar */}
        <Box sx={{ display: 'flex', gap: 1.5, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField size="small" placeholder="Search name, ID, dept..."
            value={search} onChange={e => setSearch(e.target.value)}
            InputProps={{ startAdornment: <Search sx={{ color: '#b08878', fontSize: 18, mr: .5 }} /> }}
            sx={{ minWidth: 240, flex: 1,
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px', bgcolor: 'rgba(255,255,255,.85)',
                '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                '&:hover fieldset': { borderColor: '#f97316' },
                '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: 2 },
              },
            }} />
          <FormControl size="small">
            <Select value={cat} onChange={e => setCat(e.target.value)}
              sx={{ minWidth: 150, borderRadius: '12px', bgcolor: 'rgba(255,255,255,.85)',
                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(180,120,80,.3)' },
                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#f97316' },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#f97316', borderWidth: 2 },
              }}>
              {CATS.map(c => <MenuItem key={c} value={c}>{c === 'All' ? 'All Categories' : `${c}s`}</MenuItem>)}
            </Select>
          </FormControl>

          {/* Month picker */}
          <TextField size="small" type="month" value={month}
            onChange={e => setMonth(e.target.value)}
            InputLabelProps={{ shrink: true }}
            label="Month"
            sx={{ minWidth: 160,
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px', bgcolor: 'rgba(255,255,255,.85)',
                '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                '&:hover fieldset': { borderColor: '#f97316' },
                '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: 2 },
              },
            }} />

          <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 600, ml: .5 }}>
            {filtered.length} {cat === 'All' ? 'staff' : cat.toLowerCase() + 's'} found
          </Typography>
        </Box>

        {/* Loading */}
        {loading ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <CircularProgress sx={{ color: '#f97316' }} />
            <Typography sx={{ color: '#b08878', mt: 2, fontWeight: 600 }}>Loading attendance data…</Typography>
          </Box>
        ) : (
          /* Employee Cards Grid */
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 3 }}>
            {filtered.map((emp, i) => {
              const cat = (emp.category || 'employee').toLowerCase();
              const color = COLORS[i % COLORS.length];
              const present = Number(emp.present || 0);
              const late    = Number(emp.late    || 0);
              const absent  = Number(emp.absent  || 0);
              const total   = Number(emp.workdays || 0) || (present + late + absent);
              const displayTotal = present + late + absent;

              return (
                <Paper key={emp.user_id} elevation={0} sx={{
                  border: '1px solid rgba(255,255,255,0.85)',
                  borderRadius: '20px',
                  background: 'rgba(255,255,255,0.68)',
                  backdropFilter: 'blur(20px) saturate(160%)',
                  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
                  overflow: 'hidden',
                  animation: `fadeUp .4s ${i * .05}s both`,
                  transition: 'all .25s',
                  '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 16px 40px rgba(160,80,40,.16)' },
                }}>
                  {/* colour strip */}
                  <Box sx={{ height: 5, background: `linear-gradient(90deg,${color},${color}99)` }} />

                  {/* Header */}
                  <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ width: 48, height: 48, fontWeight: 800, fontSize: '1.1rem',
                      background: `linear-gradient(135deg,${color},${color}99)`, color: '#fff', boxShadow: `0 4px 12px ${color}55` }}>
                      {(emp.employee_name || '?').charAt(0).toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '.95rem',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {emp.employee_name}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: .8, mt: .3 }}>
                        <Chip label={emp.employee_id} size="small"
                          sx={{ bgcolor: 'rgba(249,115,22,.1)', color: '#c2410c', borderRadius: '6px', fontWeight: 700, fontSize: '.65rem', height: 18 }} />
                        <Chip label={cat.charAt(0).toUpperCase() + cat.slice(1)} size="small"
                          sx={{ bgcolor: catBg(cat), color: catColor(cat), borderRadius: '6px', fontWeight: 700, fontSize: '.65rem', height: 18 }} />
                      </Box>
                    </Box>
                  </Box>

                  {/* Dept */}
                  <Box sx={{ px: 2.5, pb: 1.5 }}>
                    <Typography variant="caption" sx={{ color: '#b08878', display: 'flex', alignItems: 'center', gap: .5 }}>
                      <Person sx={{ fontSize: 13 }} /> {emp.department_name || 'N/A'}
                    </Typography>
                  </Box>

                  <Box sx={{ mx: 2.5, borderTop: '1px solid rgba(180,120,80,.1)', mb: 1.5 }} />

                  {/* Stats + Donut */}
                  <Box sx={{ px: 2.5, pb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ flex: 1 }}>
                      {[
                        { icon: <CheckCircle sx={{ fontSize: 14, color: '#16a34a' }} />, label: 'Present', val: present, color: '#16a34a' },
                        { icon: <Cancel      sx={{ fontSize: 14, color: '#dc2626' }} />, label: 'Absent',  val: absent,  color: '#dc2626' },
                        { icon: <AccessTime  sx={{ fontSize: 14, color: '#f97316' }} />, label: 'Late',    val: late,    color: '#f97316' },
                        { icon: <CalendarToday sx={{ fontSize: 14, color: '#9a7060' }} />, label: 'Total', val: displayTotal, color: '#9a7060' },
                      ].map(s => (
                        <Box key={s.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: .6 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: .6 }}>
                            {s.icon}
                            <Typography variant="caption" sx={{ color: '#9a7060', fontWeight: 600, fontSize: '.72rem' }}>{s.label}</Typography>
                          </Box>
                          <Typography sx={{ color: s.color, fontWeight: 800, fontSize: '.88rem' }}>{s.val}</Typography>
                        </Box>
                      ))}
                    </Box>
                    <DonutChart present={present + late} total={Math.max(displayTotal, 1)} />
                  </Box>

                  {/* More Info button */}
                  <Box sx={{ px: 2.5, pb: 2.5 }}>
                    <Button fullWidth variant="outlined" size="small"
                      endIcon={<OpenInNew sx={{ fontSize: 14 }} />}
                      onClick={() => navigate('/timesheet')}
                      sx={{
                        borderRadius: '10px', textTransform: 'none', fontWeight: 700, fontSize: '.8rem', py: .8,
                        borderColor: `${color}55`, color: color, bgcolor: `${color}08`,
                        '&:hover': { borderColor: color, bgcolor: `${color}15`, transform: 'translateY(-1px)' },
                      }}>
                      More Information
                    </Button>
                  </Box>
                </Paper>
              );
            })}

            {!loading && filtered.length === 0 && (
              <Box sx={{ gridColumn: '1 / -1', textAlign: 'center', py: 8 }}>
                <Person sx={{ fontSize: 52, color: 'rgba(180,120,80,.2)', display: 'block', mx: 'auto', mb: 1.5 }} />
                <Typography sx={{ color: '#b08878', fontWeight: 600 }}>No staff found for this month</Typography>
                <Typography variant="caption" sx={{ color: '#c0a090' }}>Try selecting a different month or adjusting your search</Typography>
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default Attendance;