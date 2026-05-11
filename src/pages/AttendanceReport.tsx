import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Box, Typography, Card, Avatar, MenuItem,
  TextField, Button, CircularProgress, Skeleton,
} from '@mui/material';
import {
  AccessTimeOutlined, LoginOutlined, LogoutOutlined,
  TimerOutlined, CalendarMonthOutlined, DownloadOutlined,
  CheckCircleOutlined, CancelOutlined, BeachAccessOutlined,
  WeekendOutlined, TrendingUpOutlined, ScheduleOutlined,
  FiberManualRecordOutlined, RefreshOutlined, InfoOutlined,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

// ─── Inject keyframes ──────────────────────────────────────────────────────────
function injectCSS() {
  if (document.getElementById('att-report-css')) return;
  const s = document.createElement('style');
  s.id = 'att-report-css';
  s.textContent = `
    @keyframes fadeSlideIn {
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

// ─── Types ─────────────────────────────────────────────────────────────────────
type AttStatus = 'present' | 'absent' | 'leave' | 'holiday' | 'weekend' | 'late' | 'future';

interface DayRecord {
  date:     string;
  day:      string;
  checkIn:  string | null;
  checkOut: string | null;
  hours:    string | null;
  status:   AttStatus;
  note:     string;
  address?: string | null;
}

interface Summary {
  present: number; late: number; absent: number;
  leave: number; holiday: number; weekend: number;
  workdays: number; attendanceRate: number;
}

// ─── Status config ─────────────────────────────────────────────────────────────
const statusCfg: Record<AttStatus, {
  label: string; color: string; bg: string; border: string;
  pill: string; icon: React.ReactNode; dot: string;
}> = {
  present: {
    label: 'Present', color: '#059669', bg: 'rgba(34,197,94,.08)', border: 'rgba(34,197,94,.25)',
    pill: 'linear-gradient(135deg,#059669,#10b981)', dot: '#059669',
    icon: <CheckCircleOutlined sx={{ fontSize: 13 }} />,
  },
  late: {
    label: 'Late', color: '#d97706', bg: 'rgba(251,191,36,.08)', border: 'rgba(251,191,36,.3)',
    pill: 'linear-gradient(135deg,#d97706,#f59e0b)', dot: '#d97706',
    icon: <ScheduleOutlined sx={{ fontSize: 13 }} />,
  },
  absent: {
    label: 'Absent', color: '#dc2626', bg: 'rgba(239,68,68,.06)', border: 'rgba(239,68,68,.2)',
    pill: 'linear-gradient(135deg,#dc2626,#ef4444)', dot: '#dc2626',
    icon: <CancelOutlined sx={{ fontSize: 13 }} />,
  },
  leave: {
    label: 'Leave', color: '#7c3aed', bg: 'rgba(139,92,246,.07)', border: 'rgba(139,92,246,.22)',
    pill: 'linear-gradient(135deg,#7c3aed,#8b5cf6)', dot: '#7c3aed',
    icon: <BeachAccessOutlined sx={{ fontSize: 13 }} />,
  },
  holiday: {
    label: 'Holiday', color: '#0891b2', bg: 'rgba(6,182,212,.06)', border: 'rgba(6,182,212,.2)',
    pill: 'linear-gradient(135deg,#0891b2,#06b6d4)', dot: '#0891b2',
    icon: <CalendarMonthOutlined sx={{ fontSize: 13 }} />,
  },
  weekend: {
    label: 'Weekend', color: '#9a7060', bg: 'rgba(180,120,80,.06)', border: 'rgba(180,120,80,.18)',
    pill: 'linear-gradient(135deg,#b08878,#c4a090)', dot: '#9a7060',
    icon: <WeekendOutlined sx={{ fontSize: 13 }} />,
  },
  future: {
    label: 'Upcoming', color: '#94a3b8', bg: 'rgba(148,163,184,.06)', border: 'rgba(148,163,184,.18)',
    pill: 'linear-gradient(135deg,#94a3b8,#cbd5e1)', dot: '#94a3b8',
    icon: <InfoOutlined sx={{ fontSize: 13 }} />,
  },
};

// ─── Constants ────────────────────────────────────────────────────────────────
const MONTHS    = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MONTH_NUM = ['01','02','03','04','05','06','07','08','09','10','11','12'];
const YEARS     = ['2026','2025','2024','2023','2022'];
const MONTH_ABB = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// ─── Card style ───────────────────────────────────────────────────────────────
const CARD: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
};

// ─── Stat Pill ────────────────────────────────────────────────────────────────
const StatPill: React.FC<{
  label: string; value: string | number; sub: string;
  icon: React.ReactNode; from: string; to: string; loading?: boolean;
}> = ({ label, value, sub, icon, from, to, loading }) => (
  <Box sx={{
    flex: 1, borderRadius: '18px', overflow: 'hidden', position: 'relative',
    background: `linear-gradient(135deg,${from},${to})`,
    p: 2.5, minWidth: 120,
    boxShadow: `0 8px 24px ${from}44`,
    transition: 'transform 0.2s',
    '&:hover': { transform: 'translateY(-3px)' },
  }}>
    <Box sx={{ position: 'absolute', right: -12, bottom: -12, opacity: 0.12 }}>
      {React.cloneElement(icon as React.ReactElement, { sx: { fontSize: 80, color: '#fff' } })}
    </Box>
    <Box sx={{ p: 0.75, borderRadius: '10px', bgcolor: 'rgba(255,255,255,0.2)', display: 'inline-flex', mb: 1.25 }}>
      {React.cloneElement(icon as React.ReactElement, { sx: { fontSize: 20, color: '#fff' } })}
    </Box>
    {loading
      ? <Skeleton variant="text" width={40} height={36} sx={{ bgcolor: 'rgba(255,255,255,0.3)' }} />
      : <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#fff', lineHeight: 1 }}>{value}</Typography>
    }
    <Typography sx={{ fontSize: 14, fontWeight: 700, color: 'rgba(255,255,255,0.9)', mt: 0.5 }}>{label}</Typography>
    <Typography sx={{ fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>{sub}</Typography>
  </Box>
);

// ─── Individual Record Card ───────────────────────────────────────────────────
const RecordCard: React.FC<{ record: DayRecord; index: number }> = ({ record: r, index }) => {
  const s           = statusCfg[r.status] ?? statusCfg.absent;
  const hasActivity = !!r.checkIn;
  const [, mm, dd]  = r.date.split('-');

  return (
    <Box sx={{
      display: 'flex', gap: 0,
      opacity: 0,
      animation: `fadeSlideIn 0.35s ease forwards`,
      animationDelay: `${index * 18}ms`,
    }}>
      {/* Timeline column */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mr: 2, flexShrink: 0 }}>
        <Box sx={{
          width: 52, height: 52, borderRadius: '14px',
          background: s.pill,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 4px 12px ${s.color}44`, flexShrink: 0,
        }}>
          <Typography sx={{ fontSize: 16, fontWeight: 900, color: '#fff', lineHeight: 1 }}>{dd}</Typography>
          <Typography sx={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.85)', letterSpacing: 0.5 }}>
            {MONTH_ABB[parseInt(mm, 10)].toUpperCase()}
          </Typography>
        </Box>
        <Box sx={{ width: 2, flex: 1, mt: 0.5, bgcolor: `${s.color}22`, minHeight: 16, borderRadius: 1 }} />
      </Box>

      {/* Content card */}
      <Box sx={{
        flex: 1, mb: 1.5,
        background: 'rgba(255,255,255,0.55)',
        backdropFilter: 'blur(12px)',
        border: `1.5px solid ${s.border}`,
        borderRadius: '16px',
        p: 2,
        transition: 'box-shadow 0.2s, transform 0.2s',
        '&:hover': { boxShadow: `0 6px 24px ${s.color}18`, transform: 'translateX(3px)' },
      }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.4 }}>
              <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#2d1a10' }}>{r.day}</Typography>
              <Box sx={{
                display: 'inline-flex', alignItems: 'center', gap: 0.4,
                px: 1, py: 0.25, borderRadius: '20px',
                background: s.pill, boxShadow: `0 2px 8px ${s.color}44`,
              }}>
                <Box sx={{ color: '#fff', display: 'flex', '& svg': { fontSize: '11px !important' } }}>{s.icon}</Box>
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#fff', lineHeight: 1 }}>{s.label}</Typography>
              </Box>
            </Box>
            {r.note && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <FiberManualRecordOutlined sx={{ fontSize: 6, color: s.color }} />
                <Typography sx={{ fontSize: 12, color: s.color, fontStyle: 'italic', fontWeight: 500 }}>
                  {r.note}
                </Typography>
              </Box>
            )}
            {r.address && (
              <Typography sx={{ fontSize: 11, color: '#b08878', mt: 0.3 }}>📍 {r.address}</Typography>
            )}
          </Box>

          {hasActivity ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Box sx={{
                display: 'flex', alignItems: 'center', gap: 0.6,
                px: 1.25, py: 0.6, borderRadius: '10px',
                bgcolor: 'rgba(255,255,255,0.8)', border: '1.5px solid rgba(34,197,94,.25)',
                boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
              }}>
                <LoginOutlined sx={{ fontSize: 13, color: '#059669' }} />
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#065f46' }}>{r.checkIn}</Typography>
              </Box>
              <Typography sx={{ fontSize: 12, color: 'rgba(180,120,80,.5)', fontWeight: 700 }}>→</Typography>
              <Box sx={{
                display: 'flex', alignItems: 'center', gap: 0.6,
                px: 1.25, py: 0.6, borderRadius: '10px',
                bgcolor: 'rgba(255,255,255,0.8)', border: '1.5px solid rgba(239,68,68,.2)',
                boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
              }}>
                <LogoutOutlined sx={{ fontSize: 13, color: '#dc2626' }} />
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#991b1b' }}>{r.checkOut ?? '—'}</Typography>
              </Box>
              {r.hours && (
                <Box sx={{
                  display: 'flex', alignItems: 'center', gap: 0.6,
                  px: 1.25, py: 0.6, borderRadius: '10px',
                  bgcolor: 'rgba(255,255,255,0.8)', border: '1.5px solid rgba(249,115,22,.3)',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                }}>
                  <TimerOutlined sx={{ fontSize: 13, color: '#f97316' }} />
                  <Typography sx={{ fontSize: 12, fontWeight: 800, color: '#c2410c' }}>{r.hours}</Typography>
                </Box>
              )}
            </Box>
          ) : (
            <Box sx={{
              display: 'flex', alignItems: 'center', gap: 0.6,
              px: 1.5, py: 0.6, borderRadius: '10px',
              bgcolor: 'rgba(255,255,255,0.7)', border: `1.5px solid ${s.border}`,
            }}>
              <AccessTimeOutlined sx={{ fontSize: 13, color: s.color, opacity: 0.5 }} />
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: s.color, opacity: 0.6 }}>No activity</Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

// ─── Filter Tab ───────────────────────────────────────────────────────────────
const FilterTab: React.FC<{
  label: string; active: boolean; count: number; color?: string; onClick: () => void;
}> = ({ label, active, count, color = '#f97316', onClick }) => (
  <Box onClick={onClick} sx={{
    px: 1.5, py: 0.65, borderRadius: '12px', cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: 0.75,
    transition: 'all 0.15s',
    bgcolor: active ? color : 'rgba(255,255,255,0.5)',
    backdropFilter: 'blur(8px)',
    border: active ? 'none' : '1px solid rgba(180,120,80,.2)',
    boxShadow: active ? `0 4px 12px ${color}44` : 'none',
    '&:hover': { bgcolor: active ? color : 'rgba(255,255,255,0.75)', transform: 'translateY(-1px)' },
  }}>
    <Typography sx={{ fontSize: 13, fontWeight: 700, textTransform: 'capitalize', color: active ? '#fff' : '#9a7060' }}>
      {label}
    </Typography>
    <Box sx={{ px: 0.7, py: 0.1, borderRadius: '8px', minWidth: 20, textAlign: 'center', bgcolor: active ? 'rgba(255,255,255,0.25)' : 'rgba(180,120,80,.12)' }}>
      <Typography sx={{ fontSize: 11, fontWeight: 800, color: active ? '#fff' : '#b08878' }}>{count}</Typography>
    </Box>
  </Box>
);

// ─── CSV Export ───────────────────────────────────────────────────────────────
const exportCSV = (records: DayRecord[], name: string, month: string, year: string) => {
  const rows = [
    ['Date','Day','Status','Check-In','Check-Out','Hours','Note'],
    ...records.map(r => [r.date, r.day, r.status, r.checkIn??'—', r.checkOut??'—', r.hours??'—', r.note]),
  ];
  const csv  = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = `${name}_Attendance_${month}_${year}.csv`;
  a.click(); URL.revokeObjectURL(url);
};

// ─── Main Component ───────────────────────────────────────────────────────────
export const AttendanceReport: React.FC = () => {
  useEffect(() => { injectCSS(); }, []);

  const { user, token } = useAuth() as any;
  const API = 'http://localhost:3001';

  const now          = new Date();
  const defaultMonth = MONTHS[now.getMonth()];
  const defaultYear  = String(now.getFullYear());

  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);
  const [selectedYear,  setSelectedYear]  = useState(defaultYear);
  const [statusFilter,  setStatusFilter]  = useState('all');
  const [records,       setRecords]       = useState<DayRecord[]>([]);
  const [summary,       setSummary]       = useState<Summary | null>(null);
  const [loading,       setLoading]       = useState(false);
  const [error,         setError]         = useState('');

  const u         = (user || {}) as any;
  const firstName = (u.firstName || u.first_name || '').trim();
  const lastName  = (u.lastName  || u.last_name  || '').trim();
  const fullName  = [firstName, lastName].filter(Boolean).join(' ') || 'Employee';
  const empId     = u.employeeId || u.employee_id || '—';
  const dept      = u.department || u.department_name || u.dept || '—';
  const initials  = ((firstName[0] || '') + (lastName[0] || '')).toUpperCase() || 'E';

  // ── Fetch from real API ──────────────────────────────────────────────────────
  const fetchReport = useCallback(async (month: string, year: string) => {
    setLoading(true);
    setError('');
    try {
      const idx        = MONTHS.indexOf(month);
      const monthParam = `${year}-${MONTH_NUM[idx]}`;
      const res        = await fetch(`${API}/api/attendance/report?month=${monthParam}`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || ''}`,
        },
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.message || `HTTP ${res.status}`);
      }
      const data = await res.json();
      setRecords(data.records  || []);
      setSummary(data.summary  || null);
    } catch (e: any) {
      setError(e.message || 'Failed to load attendance data');
      setRecords([]);
      setSummary(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReport(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear, fetchReport]);

  // ── Filter counts ──────────────────────────────────────────────────────────
  const visibleRecords = useMemo(() => records.filter(r => r.status !== 'future'), [records]);

  const filterCounts = useMemo(() => ({
    all:     visibleRecords.length,
    present: visibleRecords.filter(r => r.status === 'present').length,
    absent:  visibleRecords.filter(r => r.status === 'absent').length,
    leave:   visibleRecords.filter(r => r.status === 'leave').length,
    late:    visibleRecords.filter(r => r.status === 'late').length,
    weekend: visibleRecords.filter(r => r.status === 'weekend').length,
  }), [visibleRecords]);

  const filterColors: Record<string, string> = {
    all: '#f97316', present: '#059669', absent: '#dc2626',
    leave: '#7c3aed', late: '#d97706', weekend: '#9a7060',
  };

  const filtered = useMemo(
    () => statusFilter === 'all' ? visibleRecords : visibleRecords.filter(r => r.status === statusFilter),
    [visibleRecords, statusFilter],
  );

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px', fontSize: 15,
      bgcolor: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(8px)',
      '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
      '&:hover fieldset': { borderColor: '#f97316' },
      '&.Mui-focused fieldset': { borderColor: '#f97316' },
    },
    '& .MuiInputBase-input': { color: '#2d1a10' },
  };

  const totalInFooter = summary
    ? summary.present + summary.late + summary.absent + summary.leave + summary.holiday + summary.weekend
    : '—';

  return (
    <Box sx={{ p: 3, minHeight: '100vh', background: 'linear-gradient(135deg,#f5ede8 0%,#ede0d8 40%,#f0e8e2 100%)' }}>

      {/* ── Header banner ── */}
      <Box sx={{
        background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
        backdropFilter: 'blur(12px)', borderRadius: '20px',
        py: 3, px: 3, mb: 3,
        boxShadow: '0 4px 24px rgba(249,115,22,.25)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2,
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{
            width: 54, height: 54, fontWeight: 900, fontSize: 20,
            background: 'rgba(255,255,255,0.25)',
            border: '2px solid rgba(255,255,255,0.6)',
            boxShadow: '0 4px 14px rgba(0,0,0,0.15)', color: '#fff',
          }}>{initials}</Avatar>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: '1.35rem', color: '#fff', lineHeight: 1.2 }}>{fullName}</Typography>
            <Typography sx={{ fontSize: '.88rem', color: 'rgba(255,255,255,.82)' }}>{empId} · {dept}</Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField select size="small" value={selectedMonth}
            onChange={e => { setSelectedMonth(e.target.value); setStatusFilter('all'); }}
            sx={{ ...inputSx, width: 140 }}>
            {MONTHS.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
          </TextField>
          <TextField select size="small" value={selectedYear}
            onChange={e => { setSelectedYear(e.target.value); setStatusFilter('all'); }}
            sx={{ ...inputSx, width: 100 }}>
            {YEARS.map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
          </TextField>
          <Button
            startIcon={loading ? <CircularProgress size={15} sx={{ color: '#fff' }} /> : <RefreshOutlined />}
            onClick={() => fetchReport(selectedMonth, selectedYear)}
            disabled={loading}
            variant="outlined"
            sx={{
              borderRadius: '12px', textTransform: 'none', fontWeight: 700, fontSize: 15,
              borderColor: 'rgba(255,255,255,0.6)', color: '#fff',
              backdropFilter: 'blur(8px)', bgcolor: 'rgba(255,255,255,0.15)',
              '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.25)' },
            }}>
            {loading ? 'Loading…' : 'Refresh'}
          </Button>
          <Button
            startIcon={<DownloadOutlined />}
            onClick={() => exportCSV(records, fullName, selectedMonth, selectedYear)}
            disabled={loading || records.length === 0}
            variant="outlined"
            sx={{
              borderRadius: '12px', textTransform: 'none', fontWeight: 700, fontSize: 15,
              borderColor: 'rgba(255,255,255,0.6)', color: '#fff',
              backdropFilter: 'blur(8px)', bgcolor: 'rgba(255,255,255,0.15)',
              '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.25)' },
            }}>
            Export
          </Button>
        </Box>
      </Box>

      {/* ── Error banner ── */}
      {error && (
        <Box sx={{
          mb: 2, px: 2.5, py: 1.5, borderRadius: '14px',
          bgcolor: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)',
          display: 'flex', alignItems: 'center', gap: 1,
        }}>
          <CancelOutlined sx={{ color: '#dc2626', fontSize: 18 }} />
          <Typography sx={{ color: '#991b1b', fontWeight: 600, fontSize: 14 }}>{error}</Typography>
          <Button size="small" onClick={() => fetchReport(selectedMonth, selectedYear)}
            sx={{ ml: 'auto', color: '#dc2626', fontWeight: 700, textTransform: 'none' }}>
            Retry
          </Button>
        </Box>
      )}

      {/* ── Stat pills ── */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', animation: 'fadeUp .4s both' }}>
        <StatPill label="Present Days"  value={summary ? summary.present + summary.late : '—'} sub={`of ${summary?.workdays ?? '—'} working days`} from="#f97316" to="#fb923c" icon={<CheckCircleOutlined />} loading={loading} />
        <StatPill label="Absent Days"   value={summary?.absent  ?? '—'} sub="unexcused absences"  from="#dc2626" to="#ef4444" icon={<CancelOutlined />}     loading={loading} />
        <StatPill label="Leave Days"    value={summary?.leave   ?? '—'} sub="approved leaves"     from="#7c3aed" to="#8b5cf6" icon={<BeachAccessOutlined />} loading={loading} />
        <StatPill label="Late Arrivals" value={summary?.late    ?? '—'} sub="after 9:15 AM"       from="#d97706" to="#f59e0b" icon={<ScheduleOutlined />}    loading={loading} />
        <StatPill label="Attendance %"  value={summary ? `${summary.attendanceRate}%` : '—'} sub="overall this month" from="#059669" to="#10b981" icon={<TrendingUpOutlined />} loading={loading} />
      </Box>

      {/* ── Daily records ── */}
      <Card elevation={0} sx={{ ...CARD, overflow: 'hidden', animation: 'fadeUp .5s both' }}>

        <Box sx={{
          px: 3, py: 2.5,
          borderBottom: '1px solid rgba(180,120,80,.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2,
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ p: 1, borderRadius: '12px', bgcolor: 'rgba(249,115,22,.12)', display: 'flex' }}>
              <AccessTimeOutlined sx={{ fontSize: 22, color: '#f97316' }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1rem', color: '#2d1a10', lineHeight: 1.1 }}>Daily Records</Typography>
              <Typography sx={{ fontSize: 13, color: '#b08878' }}>
                {loading ? 'Fetching from database…' : `${filtered.length} ${filtered.length === 1 ? 'entry' : 'entries'} · ${selectedMonth} ${selectedYear}`}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
            {(['all','present','absent','leave','late','weekend'] as const).map(f => (
              <FilterTab key={f} label={f} active={statusFilter === f}
                count={filterCounts[f]} color={filterColors[f]}
                onClick={() => setStatusFilter(f)} />
            ))}
          </Box>
        </Box>

        <Box sx={{
          p: 3, maxHeight: 620, overflowY: 'auto',
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-track': { bgcolor: 'rgba(180,120,80,.06)', borderRadius: 3 },
          '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(180,120,80,.25)', borderRadius: 3, '&:hover': { bgcolor: 'rgba(180,120,80,.4)' } },
        }}>
          {loading ? (
            Array.from({ length: 7 }).map((_, i) => (
              <Box key={i} sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Skeleton variant="rounded" width={52} height={52} sx={{ borderRadius: '14px', flexShrink: 0 }} />
                <Skeleton variant="rounded" width="100%" height={68} sx={{ borderRadius: '16px' }} />
              </Box>
            ))
          ) : filtered.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <AccessTimeOutlined sx={{ fontSize: 48, color: 'rgba(180,120,80,.3)', mb: 1 }} />
              <Typography sx={{ color: '#b08878', fontWeight: 600 }}>
                {error ? 'Could not load records' : 'No records found for this period'}
              </Typography>
            </Box>
          ) : (
            filtered.map((record, i) => (
              <RecordCard key={record.date} record={record} index={i} />
            ))
          )}
        </Box>

        {/* Footer summary */}
        <Box sx={{
          px: 3, py: 2,
          borderTop: '1px solid rgba(180,120,80,.12)',
          background: 'rgba(255,255,255,0.4)',
          display: 'flex', gap: 0, flexWrap: 'wrap',
        }}>
          {[
            { label: 'Total',    value: totalInFooter,      color: '#2d1a10', bg: 'rgba(180,120,80,.08)', border: 'rgba(180,120,80,.2)' },
            { label: 'Present',  value: summary?.present  ?? '—', color: '#059669', bg: 'rgba(34,197,94,.08)',   border: 'rgba(34,197,94,.25)'  },
            { label: 'Absent',   value: summary?.absent   ?? '—', color: '#dc2626', bg: 'rgba(239,68,68,.06)',   border: 'rgba(239,68,68,.2)'   },
            { label: 'On Leave', value: summary?.leave    ?? '—', color: '#7c3aed', bg: 'rgba(139,92,246,.07)', border: 'rgba(139,92,246,.22)' },
            { label: 'Late',     value: summary?.late     ?? '—', color: '#d97706', bg: 'rgba(251,191,36,.08)', border: 'rgba(251,191,36,.3)'  },
            { label: 'Weekends', value: summary?.weekend  ?? '—', color: '#9a7060', bg: 'rgba(180,120,80,.06)', border: 'rgba(180,120,80,.18)' },
          ].map((s, i, arr) => (
            <Box key={s.label} sx={{
              flex: 1, textAlign: 'center', py: 1.25,
              borderRight: i < arr.length - 1 ? '1px solid rgba(180,120,80,.1)' : 'none',
              transition: 'background 0.15s', '&:hover': { bgcolor: s.bg },
              borderRadius: i === 0 ? '0 0 0 12px' : i === arr.length - 1 ? '0 0 12px 0' : 0,
            }}>
              <Box sx={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 32, height: 32, borderRadius: '10px',
                bgcolor: s.bg, border: `1.5px solid ${s.border}`, mb: 0.5,
              }}>
                {loading
                  ? <Skeleton variant="text" width={16} height={20} />
                  : <Typography sx={{ fontSize: 15, fontWeight: 900, color: s.color, lineHeight: 1 }}>{s.value}</Typography>
                }
              </Box>
              <Typography sx={{ fontSize: 11, color: '#b08878', fontWeight: 600, display: 'block' }}>{s.label}</Typography>
            </Box>
          ))}
        </Box>
      </Card>
    </Box>
  );
};