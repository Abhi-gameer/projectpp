import React, { useState, useMemo, useEffect } from 'react';
import {
  Box, Typography, Button, Dialog, DialogContent,
  TextField, Grid, IconButton, Tooltip, Paper,
} from '@mui/material';
import {
  FlightTakeoff, Add, Close, LocationOnOutlined,
  CalendarTodayOutlined, CurrencyRupeeOutlined, WorkOutlineOutlined,
  AccessTimeOutlined, CheckCircleOutlined, CancelOutlined,
  HourglassEmptyOutlined, BlockOutlined, VisibilityOutlined,
  SendOutlined, AirplanemodeActive,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

// ─── Inject keyframes ──────────────────────────────────────────────────────────
function injectCSS() {
  if (document.getElementById('travel-req-css')) return;
  const s = document.createElement('style');
  s.id = 'travel-req-css';
  s.textContent = `
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(12px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(s);
}

// ─── Types ────────────────────────────────────────────────────────────────────
type TravelStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

interface TravelRequest {
  id: number; destination: string; startDate: string; endDate: string;
  purpose: string; estimatedCost: number; status: TravelStatus;
  submittedDate: string; travelMode: string;
  reviewedBy?: string; reviewNote?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtCost = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
const tripDays = (s: string, e: string) =>
  Math.max(1, Math.round((new Date(e).getTime() - new Date(s).getTime()) / 86400000) + 1);

// ─── Glassmorphism card ───────────────────────────────────────────────────────
const CARD: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
};

// ─── Status config — warm palette ─────────────────────────────────────────────
const statusCfg: Record<TravelStatus, { label: string; color: string; bg: string; border: string; dot: string }> = {
  pending:   { label: 'Pending',   color: '#d97706', bg: 'rgba(251,191,36,.08)', border: 'rgba(251,191,36,.35)', dot: '#f59e0b' },
  approved:  { label: 'Approved',  color: '#059669', bg: 'rgba(34,197,94,.08)',  border: 'rgba(34,197,94,.25)',  dot: '#10b981' },
  rejected:  { label: 'Rejected',  color: '#dc2626', bg: 'rgba(239,68,68,.07)',  border: 'rgba(239,68,68,.22)',  dot: '#ef4444' },
  cancelled: { label: 'Cancelled', color: '#9a7060', bg: 'rgba(180,120,80,.07)', border: 'rgba(180,120,80,.22)', dot: '#b08878' },
};

const TRAVEL_MODES = ['Flight', 'Train', 'Bus', 'Car', 'Other'];
const EMPTY_FORM = { destination: '', startDate: '', endDate: '', purpose: '', estimatedCost: '', travelMode: 'Flight' };

// ─── Shared input style ───────────────────────────────────────────────────────
const inputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    bgcolor: 'rgba(255,255,255,0.7)',
    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
    '&:hover fieldset': { borderColor: '#f97316' },
    '&.Mui-focused fieldset': { borderColor: '#f97316' },
  },
  '& .MuiInputLabel-root.Mui-focused': { color: '#f97316' },
  '& .MuiInputBase-input': { color: '#2d1a10' },
};

// ─── Stat card ────────────────────────────────────────────────────────────────
const StatCard: React.FC<{ label: string; value: number; accent: string; accentBg: string; sub: string }> =
  ({ label, value, accent, accentBg, sub }) => (
  <Box sx={{
    flex: 1, py: 2.5, px: 3, borderRadius: '16px',
    background: 'rgba(255,255,255,0.62)',
    backdropFilter: 'blur(20px) saturate(160%)',
    border: '1px solid rgba(255,255,255,0.85)',
    borderTop: `4px solid ${accent}`,
    boxShadow: '0 4px 20px rgba(160,80,40,.06)',
    transition: 'all 0.2s',
    '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${accent}28` },
  }}>
    <Box sx={{ display: 'inline-flex', p: 0.9, borderRadius: '10px', bgcolor: accentBg, mb: 1.5 }}>
      <AirplanemodeActive sx={{ fontSize: 18, color: accent, transform: 'rotate(45deg)' }} />
    </Box>
    <Typography sx={{ fontSize: 28, fontWeight: 900, color: accent, lineHeight: 1 }}>
      {String(value).padStart(2, '0')}
    </Typography>
    <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#2d1a10', mt: 0.5, textTransform: 'uppercase', letterSpacing: 0.5 }}>
      {label}
    </Typography>
    <Typography sx={{ fontSize: 11, color: '#b08878', mt: 0.25 }}>{sub}</Typography>
  </Box>
);

// ─── Status badge ─────────────────────────────────────────────────────────────
const StatusBadge: React.FC<{ status: TravelStatus }> = ({ status }) => {
  const s = statusCfg[status];
  return (
    <Box sx={{
      display: 'inline-flex', alignItems: 'center', gap: 0.6,
      px: 1.25, py: 0.3, borderRadius: '20px',
      bgcolor: s.bg, border: `1px solid ${s.border}`,
    }}>
      <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: s.dot, flexShrink: 0 }} />
      <Typography sx={{ fontSize: 11, fontWeight: 700, color: s.color, textTransform: 'capitalize' }}>
        {s.label}
      </Typography>
    </Box>
  );
};

// ─── Ticket card ──────────────────────────────────────────────────────────────
const TicketCard: React.FC<{
  req: TravelRequest; onView: (r: TravelRequest) => void; onCancel: (id: number) => void;
}> = ({ req, onView, onCancel }) => {
  const sc   = statusCfg[req.status];
  const days = tripDays(req.startDate, req.endDate);

  const accentGrad =
    req.status === 'approved'  ? 'linear-gradient(180deg,#059669,#10b981)' :
    req.status === 'rejected'  ? 'linear-gradient(180deg,#dc2626,#ef4444)' :
    req.status === 'cancelled' ? 'linear-gradient(180deg,#9a7060,#b08878)' :
                                 'linear-gradient(180deg,#f97316,#fb923c)';

  return (
    <Box sx={{
      mb: 2, borderRadius: '16px', overflow: 'hidden',
      background: 'rgba(255,255,255,0.62)',
      backdropFilter: 'blur(16px) saturate(160%)',
      border: '1px solid rgba(255,255,255,0.85)',
      boxShadow: '0 2px 12px rgba(160,80,40,.06)',
      transition: 'all 0.2s',
      '&:hover': { boxShadow: '0 8px 28px rgba(160,80,40,.12)', transform: 'translateY(-2px)' },
      display: 'flex',
    }}>
      {/* Left accent strip */}
      <Box sx={{ width: 5, flexShrink: 0, background: accentGrad }} />

      {/* Main content */}
      <Box sx={{ flex: 1, p: 2.5, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>

            {/* Destination + badges */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.75, flexWrap: 'wrap' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <AirplanemodeActive sx={{ fontSize: 18, color: '#f97316', transform: 'rotate(45deg)' }} />
                <Typography sx={{ fontSize: 17, fontWeight: 800, color: '#2d1a10', letterSpacing: 0.5 }}>
                  {req.destination.toUpperCase()}
                </Typography>
              </Box>

              <StatusBadge status={req.status} />

              <Box sx={{
                px: 1, py: 0.25, borderRadius: '20px',
                bgcolor: 'rgba(249,115,22,.08)', border: '1px solid rgba(249,115,22,.3)',
              }}>
                <Typography sx={{ fontSize: 10, fontWeight: 700, color: '#f97316' }}>
                  ✈ {req.travelMode}
                </Typography>
              </Box>
            </Box>

            {/* Purpose */}
            <Typography sx={{
              fontSize: 13, color: '#9a7060', mb: 1.25, lineHeight: 1.6,
              display: '-webkit-box', WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical', overflow: 'hidden',
            }}>
              {req.purpose}
            </Typography>

            {/* Meta row */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2.5, alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                <CalendarTodayOutlined sx={{ fontSize: 12, color: 'rgba(180,120,80,.5)' }} />
                <Typography sx={{ fontSize: 11, color: '#9a7060', fontWeight: 600 }}>
                  {fmtDate(req.startDate)} → {fmtDate(req.endDate)}
                </Typography>
                <Box sx={{
                  ml: 0.5, px: 0.75, py: 0.1, borderRadius: '6px',
                  bgcolor: 'rgba(249,115,22,.08)', border: '1px solid rgba(249,115,22,.25)',
                }}>
                  <Typography sx={{ fontSize: 9, fontWeight: 800, color: '#f97316' }}>{days}D</Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                <CurrencyRupeeOutlined sx={{ fontSize: 12, color: 'rgba(180,120,80,.5)' }} />
                <Typography sx={{ fontSize: 11, color: '#9a7060', fontWeight: 700 }}>
                  {fmtCost(req.estimatedCost)}
                </Typography>
              </Box>
              <Typography sx={{ fontSize: 11, color: '#b08878' }}>
                Filed {fmtDate(req.submittedDate)}
              </Typography>
            </Box>

            {/* Manager note */}
            {req.reviewNote && (
              <Box sx={{
                mt: 1.25, px: 1.5, py: 0.9, borderRadius: '10px',
                bgcolor: req.status === 'approved' ? 'rgba(34,197,94,.06)' : 'rgba(239,68,68,.05)',
                border: `1px dashed ${req.status === 'approved' ? 'rgba(34,197,94,.3)' : 'rgba(239,68,68,.25)'}`,
              }}>
                <Typography sx={{
                  fontSize: 11, fontStyle: 'italic',
                  color: req.status === 'approved' ? '#059669' : '#dc2626',
                }}>
                  💬 <strong>{req.reviewedBy}</strong>: "{req.reviewNote}"
                </Typography>
              </Box>
            )}
          </Box>

          {/* Action icons */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, flexShrink: 0 }}>
            <Tooltip title="View details">
              <IconButton size="small" onClick={() => onView(req)}
                sx={{
                  width: 32, height: 32, borderRadius: '10px',
                  bgcolor: 'rgba(249,115,22,.08)', border: '1.5px solid rgba(249,115,22,.3)', color: '#f97316',
                  '&:hover': { bgcolor: 'rgba(249,115,22,.15)', transform: 'scale(1.1)' },
                  transition: 'all 0.15s',
                }}>
                <VisibilityOutlined sx={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
            {req.status === 'pending' && (
              <Tooltip title="Cancel request">
                <IconButton size="small" onClick={() => onCancel(req.id)}
                  sx={{
                    width: 32, height: 32, borderRadius: '10px',
                    bgcolor: 'rgba(239,68,68,.07)', border: '1.5px solid rgba(239,68,68,.22)', color: '#dc2626',
                    '&:hover': { bgcolor: 'rgba(239,68,68,.14)', transform: 'scale(1.1)' },
                    transition: 'all 0.15s',
                  }}>
                  <Close sx={{ fontSize: 15 }} />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Box>
      </Box>

      {/* Ticket stub */}
      <Box sx={{
        width: 70, flexShrink: 0,
        background: 'rgba(255,255,255,0.35)',
        borderLeft: '1.5px dashed rgba(180,120,80,.2)',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', gap: 1, p: 1,
      }}>
        <Box sx={{ transform: 'rotate(-90deg)', whiteSpace: 'nowrap' }}>
          <Typography sx={{ fontSize: 9, fontWeight: 800, color: '#b08878', letterSpacing: 1.5, textTransform: 'uppercase' }}>
            #{String(req.id).padStart(4, '0')}
          </Typography>
        </Box>
        <Box sx={{
          width: 36, height: 36, borderRadius: '50%',
          bgcolor: sc.bg, border: `1.5px solid ${sc.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {req.status === 'approved'  ? <CheckCircleOutlined    sx={{ fontSize: 18, color: '#059669' }} /> :
           req.status === 'rejected'  ? <CancelOutlined         sx={{ fontSize: 18, color: '#dc2626' }} /> :
           req.status === 'cancelled' ? <BlockOutlined          sx={{ fontSize: 18, color: '#9a7060' }} /> :
                                        <HourglassEmptyOutlined sx={{ fontSize: 18, color: '#d97706' }} />}
        </Box>
        <Typography sx={{
          fontSize: 8, color: '#b08878', textTransform: 'uppercase',
          letterSpacing: 0.8, transform: 'rotate(-90deg)', whiteSpace: 'nowrap',
        }}>
          {days}d trip
        </Typography>
      </Box>
    </Box>
  );
};

// ─── Main ─────────────────────────────────────────────────────────────────────
export const TravelRequestPage: React.FC = () => {
  useEffect(() => { injectCSS(); }, []);

  const { user } = useAuth();

  const [requests, setRequests] = useState<TravelRequest[]>([
    { id: 1, destination: 'Mumbai', startDate: '2024-03-15', endDate: '2024-03-17',
      purpose: 'Quarterly client review meeting with key stakeholders from the finance team',
      estimatedCost: 25000, status: 'approved', submittedDate: '2024-02-20', travelMode: 'Flight',
      reviewedBy: 'Jane Smith (Manager)', reviewNote: 'Approved. Please book tickets in advance.' },
    { id: 2, destination: 'Bangalore', startDate: '2024-03-20', endDate: '2024-03-22',
      purpose: 'Tech conference attendance — DevSummit 2024',
      estimatedCost: 18000, status: 'pending', submittedDate: '2024-02-22', travelMode: 'Flight' },
    { id: 3, destination: 'Pune', startDate: '2024-02-05', endDate: '2024-02-06',
      purpose: 'Partnership discussion with vendor team regarding Q2 procurement',
      estimatedCost: 8000, status: 'rejected', submittedDate: '2024-01-28', travelMode: 'Train',
      reviewedBy: 'Jane Smith (Manager)', reviewNote: 'Trip can be handled via video call.' },
    { id: 4, destination: 'Delhi', startDate: '2024-01-10', endDate: '2024-01-12',
      purpose: 'Annual HR summit and policy briefing session',
      estimatedCost: 32000, status: 'approved', submittedDate: '2023-12-28', travelMode: 'Flight',
      reviewedBy: 'Rahul Verma (Admin)', reviewNote: 'Approved for the summit.' },
  ]);

  const [activeTab,  setActiveTab]  = useState<'all' | 'pending' | 'approved' | 'history'>('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [detailReq,  setDetailReq]  = useState<TravelRequest | null>(null);
  const [formData,   setFormData]   = useState({ ...EMPTY_FORM });
  const [formError,  setFormError]  = useState('');
  const [nextId,     setNextId]     = useState(100);

  const total    = requests.length;
  const pending  = requests.filter(r => r.status === 'pending').length;
  const approved = requests.filter(r => r.status === 'approved').length;
  const rejected = requests.filter(r => r.status === 'rejected').length;

  const filtered = useMemo(() => {
    if (activeTab === 'pending')  return requests.filter(r => r.status === 'pending');
    if (activeTab === 'approved') return requests.filter(r => r.status === 'approved');
    if (activeTab === 'history')  return requests.filter(r => r.status === 'rejected' || r.status === 'cancelled');
    return requests;
  }, [requests, activeTab]);

  const handleSubmit = () => {
    if (!formData.destination.trim()) { setFormError('Destination is required.'); return; }
    if (!formData.startDate)          { setFormError('Start date is required.'); return; }
    if (!formData.endDate)            { setFormError('End date is required.'); return; }
    if (!formData.purpose.trim())     { setFormError('Purpose is required.'); return; }
    setRequests(prev => [{
      id: nextId, destination: formData.destination, startDate: formData.startDate,
      endDate: formData.endDate, purpose: formData.purpose,
      estimatedCost: Number(formData.estimatedCost) || 0,
      travelMode: formData.travelMode, status: 'pending',
      submittedDate: new Date().toISOString().split('T')[0],
    }, ...prev]);
    setNextId(n => n + 1);
    setFormData({ ...EMPTY_FORM }); setFormError(''); setOpenDialog(false);
  };

  const handleCancel = (id: number) =>
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'cancelled' } : r));

  const u         = (user || {}) as any;
  const firstName = (u.firstName || u.first_name || '').trim();
  const lastName  = (u.lastName  || u.last_name  || '').trim();
  const fullName  = [firstName, lastName].filter(Boolean).join(' ') || 'Employee';
  const empId     = u.employeeId || u.employee_id || '—';
  const dept      = u.department || u.dept || '—';

  const tabs: { key: typeof activeTab; label: string; count: number }[] = [
    { key: 'all',      label: 'All Requests', count: total    },
    { key: 'pending',  label: 'Pending',       count: pending  },
    { key: 'approved', label: 'Approved',      count: approved },
    { key: 'history',  label: 'History',       count: rejected },
  ];

  return (
    // ── Warm earthy background ──
    <Box sx={{ p: 3, minHeight: '100vh', background: 'linear-gradient(135deg,#f5ede8 0%,#ede0d8 40%,#f0e8e2 100%)' }}>

      {/* ── Orange banner header — same as DataMigration ── */}
      <Box sx={{
        background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
        backdropFilter: 'blur(12px)',
        borderRadius: '20px',
        py: 3, px: 3, mb: 3,
        boxShadow: '0 4px 24px rgba(249,115,22,.25)',
        position: 'relative', overflow: 'hidden',
      }}>
        <Box sx={{ position: 'absolute', right: -20, top: -20, opacity: 0.1 }}>
          <AirplanemodeActive sx={{ fontSize: 140, color: '#fff', transform: 'rotate(45deg)' }} />
        </Box>
        <Typography sx={{
          fontWeight: 800, fontSize: '1.35rem', color: '#fff', mb: 0.5, position: 'relative',
        }}>
          Travel Requests
        </Typography>
        <Typography sx={{ fontSize: '.88rem', color: 'rgba(255,255,255,.82)', position: 'relative' }}>
          {fullName} · {empId} · {dept}
        </Typography>
      </Box>

      {/* ── Stat cards ── */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', animation: 'fadeUp .4s both' }}>
        <StatCard label="Total Trips"    value={total}    accent="#f97316" accentBg="rgba(249,115,22,.12)" sub="All time requests"  />
        <StatCard label="Pending Review" value={pending}  accent="#d97706" accentBg="rgba(251,191,36,.12)" sub="Awaiting approval"  />
        <StatCard label="Approved"       value={approved} accent="#059669" accentBg="rgba(34,197,94,.1)"   sub="Ready to travel"    />
        <StatCard label="Rejected"       value={rejected} accent="#dc2626" accentBg="rgba(239,68,68,.1)"   sub="Not approved"       />
      </Box>

      {/* ── Main glassmorphism card ── */}
      <Paper elevation={0} sx={{ ...CARD, overflow: 'hidden', animation: 'fadeUp .5s both' }}>

        {/* Tab bar + New Request button */}
        <Box sx={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid rgba(180,120,80,.12)',
          px: 2,
          background: 'rgba(255,255,255,0.4)',
          flexWrap: 'wrap', gap: 1,
        }}>
          <Box sx={{ display: 'flex' }}>
            {tabs.map(t => (
              <Box key={t.key} onClick={() => setActiveTab(t.key)} sx={{
                px: 2.5, py: 1.75, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 1,
                borderBottom: activeTab === t.key ? '3px solid #f97316' : '3px solid transparent',
                transition: 'all 0.15s',
                '&:hover': { bgcolor: 'rgba(249,115,22,.04)' },
              }}>
                <Typography sx={{
                  fontSize: 13,
                  fontWeight: activeTab === t.key ? 800 : 500,
                  color: activeTab === t.key ? '#f97316' : '#9a7060',
                }}>
                  {t.label}
                </Typography>
                <Box sx={{
                  px: 0.75, py: 0.1, borderRadius: '10px', minWidth: 20, textAlign: 'center',
                  bgcolor: activeTab === t.key ? 'rgba(249,115,22,.12)' : 'rgba(180,120,80,.08)',
                }}>
                  <Typography sx={{
                    fontSize: 10, fontWeight: 700,
                    color: activeTab === t.key ? '#f97316' : '#b08878',
                  }}>
                    {t.count}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>

          <Button
            variant="contained" startIcon={<Add />}
            onClick={() => { setFormData({ ...EMPTY_FORM }); setFormError(''); setOpenDialog(true); }}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 700, fontSize: 13,
              my: 1, px: 2.5,
              background: 'linear-gradient(135deg,#f97316,#fb923c)',
              boxShadow: '0 4px 14px rgba(249,115,22,.35)',
              '&:hover': {
                background: 'linear-gradient(135deg,#ea580c,#f97316)',
                boxShadow: '0 6px 20px rgba(249,115,22,.45)',
                transform: 'translateY(-1px)',
              },
              transition: 'all 0.2s ease',
            }}
          >
            New Request
          </Button>
        </Box>

        {/* Request list */}
        <Box sx={{ p: 3 }}>
          {filtered.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 7 }}>
              <Box sx={{
                width: 72, height: 72, borderRadius: '50%',
                bgcolor: 'rgba(249,115,22,.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 2,
              }}>
                <AirplanemodeActive sx={{ fontSize: 36, color: 'rgba(249,115,22,.4)', transform: 'rotate(45deg)' }} />
              </Box>
              <Typography sx={{ fontWeight: 700, fontSize: 16, color: '#9a7060', mb: 0.5 }}>
                No requests found
              </Typography>
              <Typography sx={{ fontSize: 13, color: '#b08878', mb: 3 }}>
                {activeTab === 'all' ? 'Submit your first travel request.' : 'Nothing in this category yet.'}
              </Typography>
              {activeTab === 'all' && (
                <Button variant="outlined" size="small" startIcon={<Add />}
                  onClick={() => setOpenDialog(true)}
                  sx={{
                    borderRadius: '10px', textTransform: 'none', fontWeight: 600,
                    borderColor: 'rgba(249,115,22,.3)', color: '#f97316',
                    '&:hover': { borderColor: '#f97316', bgcolor: 'rgba(249,115,22,.06)' },
                  }}>
                  New Request
                </Button>
              )}
            </Box>
          ) : (
            filtered.map(r => (
              <TicketCard key={r.id} req={r} onView={setDetailReq} onCancel={handleCancel} />
            ))
          )}
        </Box>
      </Paper>

      {/* ════════════ SUBMIT DIALOG ════════════ */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px', overflow: 'hidden',
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.85)',
          },
        }}>

        {/* Dialog header — orange gradient */}
        <Box sx={{
          background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
          p: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ p: 0.9, borderRadius: '10px', bgcolor: 'rgba(255,255,255,0.2)', display: 'flex' }}>
              <FlightTakeoff sx={{ color: '#fff', fontSize: 20 }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, color: '#fff', fontSize: 16 }}>New Travel Request</Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.75)', fontSize: 12 }}>Fill in your trip details below</Typography>
            </Box>
          </Box>
          <IconButton onClick={() => setOpenDialog(false)}
            sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.15)' } }}>
            <Close />
          </IconButton>
        </Box>

        <DialogContent sx={{ p: 3 }}>
          {formError && (
            <Box sx={{ mb: 2, px: 2, py: 1.25, borderRadius: '10px', bgcolor: 'rgba(239,68,68,.07)', border: '1px solid rgba(239,68,68,.22)' }}>
              <Typography sx={{ fontSize: 12, color: '#dc2626', fontWeight: 600 }}>⚠ {formError}</Typography>
            </Box>
          )}
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField fullWidth required autoFocus label="Destination City"
                placeholder="e.g. Mumbai, Delhi, Bangalore"
                value={formData.destination}
                onChange={e => { setFormData({ ...formData, destination: e.target.value }); setFormError(''); }}
                InputProps={{ startAdornment: <LocationOnOutlined sx={{ mr: 1, color: 'rgba(180,120,80,.5)', fontSize: 18 }} /> }}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth required type="date" label="Departure Date"
                InputLabelProps={{ shrink: true }} value={formData.startDate}
                onChange={e => { setFormData({ ...formData, startDate: e.target.value }); setFormError(''); }}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth required type="date" label="Return Date"
                InputLabelProps={{ shrink: true }} value={formData.endDate}
                onChange={e => { setFormData({ ...formData, endDate: e.target.value }); setFormError(''); }}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth required multiline rows={3} label="Purpose of Travel"
                placeholder="Describe the business purpose of this trip..."
                value={formData.purpose}
                onChange={e => { setFormData({ ...formData, purpose: e.target.value }); setFormError(''); }}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth type="number" label="Estimated Cost (₹)"
                placeholder="0" value={formData.estimatedCost}
                onChange={e => setFormData({ ...formData, estimatedCost: e.target.value })}
                InputProps={{ startAdornment: <CurrencyRupeeOutlined sx={{ mr: 0.5, color: 'rgba(180,120,80,.5)', fontSize: 18 }} /> }}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth select label="Travel Mode" value={formData.travelMode}
                onChange={e => setFormData({ ...formData, travelMode: e.target.value })}
                SelectProps={{ native: true }} sx={inputSx}>
                {TRAVEL_MODES.map(m => <option key={m} value={m}>{m}</option>)}
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>

        <Box sx={{ px: 3, pb: 3, display: 'flex', gap: 1.5, justifyContent: 'flex-end' }}>
          <Button onClick={() => setOpenDialog(false)} variant="outlined"
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 600,
              borderColor: 'rgba(180,120,80,.3)', color: '#9a7060',
              '&:hover': { borderColor: '#f97316', color: '#f97316', bgcolor: 'rgba(249,115,22,.05)' },
            }}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} variant="contained" startIcon={<SendOutlined />}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 700,
              background: 'linear-gradient(135deg,#f97316,#fb923c)',
              boxShadow: '0 4px 14px rgba(249,115,22,.35)',
              '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)', boxShadow: '0 6px 20px rgba(249,115,22,.45)' },
            }}>
            Submit Request
          </Button>
        </Box>
      </Dialog>

      {/* ════════════ DETAIL DIALOG ════════════ */}
      <Dialog open={!!detailReq} onClose={() => setDetailReq(null)} maxWidth="sm" fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px', overflow: 'hidden',
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.85)',
          },
        }}>
        {detailReq && (() => {
          const sc   = statusCfg[detailReq.status];
          const days = tripDays(detailReq.startDate, detailReq.endDate);
          return (
            <>
              {/* Detail header — orange gradient */}
              <Box sx={{
                background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
                p: 3, position: 'relative', overflow: 'hidden',
              }}>
                <Box sx={{ position: 'absolute', right: -20, top: -20, opacity: 0.1 }}>
                  <AirplanemodeActive sx={{ fontSize: 140, color: '#fff', transform: 'rotate(45deg)' }} />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' }}>
                  <Box>
                    <Typography sx={{ color: 'rgba(255,255,255,0.65)', fontSize: 11, fontWeight: 700,
                      textTransform: 'uppercase', letterSpacing: 1.5, mb: 0.5 }}>
                      Destination
                    </Typography>
                    <Typography sx={{ color: '#fff', fontWeight: 900, fontSize: 26, letterSpacing: 1 }}>
                      {detailReq.destination.toUpperCase()}
                    </Typography>
                    <Typography sx={{ color: 'rgba(255,255,255,0.65)', fontSize: 12, mt: 0.5 }}>
                      {fmtDate(detailReq.startDate)} → {fmtDate(detailReq.endDate)} · {days} day{days > 1 ? 's' : ''}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <StatusBadge status={detailReq.status} />
                    <Typography sx={{ color: '#fff', fontWeight: 900, fontSize: 22, display: 'block', mt: 1 }}>
                      {fmtCost(detailReq.estimatedCost)}
                    </Typography>
                    <Typography sx={{ color: 'rgba(255,255,255,0.55)', fontSize: 10 }}>Estimated Cost</Typography>
                  </Box>
                </Box>
                <IconButton onClick={() => setDetailReq(null)}
                  sx={{ position: 'absolute', top: 12, right: 12, color: 'rgba(255,255,255,0.7)',
                    '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.15)' } }}>
                  <Close fontSize="small" />
                </IconButton>
              </Box>

              <DialogContent sx={{ p: 3 }}>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  {[
                    { label: 'Purpose',     value: detailReq.purpose,                icon: <WorkOutlineOutlined sx={{ fontSize: 14 }} />, xs: 12 },
                    { label: 'Travel Mode', value: detailReq.travelMode,             icon: <FlightTakeoff       sx={{ fontSize: 14 }} />, xs: 6  },
                    { label: 'Filed On',    value: fmtDate(detailReq.submittedDate), icon: <AccessTimeOutlined  sx={{ fontSize: 14 }} />, xs: 6  },
                  ].map(({ label, value, icon, xs }) => (
                    <Grid item xs={xs as any} key={label}>
                      <Box sx={{
                        p: 1.5, borderRadius: '12px',
                        bgcolor: 'rgba(255,255,255,0.6)',
                        backdropFilter: 'blur(8px)',
                        border: '1px solid rgba(180,120,80,.15)',
                      }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5, color: '#b08878' }}>
                          {icon}
                          <Typography sx={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: '#b08878' }}>
                            {label}
                          </Typography>
                        </Box>
                        <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#2d1a10' }}>{value}</Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>

                {/* Status strip */}
                <Box sx={{
                  p: 1.5, borderRadius: '12px', bgcolor: sc.bg,
                  border: `1px solid ${sc.border}`,
                  display: 'flex', alignItems: 'center', gap: 1.5,
                  mb: detailReq.reviewNote ? 1.5 : 0,
                }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: sc.dot, flexShrink: 0 }} />
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 700, color: sc.color }}>{sc.label}</Typography>
                    <Typography sx={{ fontSize: 11, color: sc.color, opacity: 0.75 }}>
                      {detailReq.status === 'pending'   && 'Awaiting manager review'}
                      {detailReq.status === 'approved'  && 'Your trip has been approved ✓'}
                      {detailReq.status === 'rejected'  && 'This request was not approved'}
                      {detailReq.status === 'cancelled' && 'You withdrew this request'}
                    </Typography>
                  </Box>
                </Box>

                {detailReq.reviewNote && (
                  <Box sx={{
                    p: 1.5, borderRadius: '12px',
                    bgcolor: detailReq.status === 'approved' ? 'rgba(34,197,94,.06)' : 'rgba(239,68,68,.05)',
                    border: `1px dashed ${detailReq.status === 'approved' ? 'rgba(34,197,94,.3)' : 'rgba(239,68,68,.25)'}`,
                  }}>
                    <Typography sx={{ fontSize: 10, fontWeight: 700, mb: 0.4,
                      textTransform: 'uppercase', letterSpacing: 0.8,
                      color: detailReq.status === 'approved' ? '#059669' : '#dc2626' }}>
                      Manager's Note
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: '#9a7060', fontStyle: 'italic' }}>
                      "{detailReq.reviewNote}" — <strong style={{ color: '#2d1a10' }}>{detailReq.reviewedBy}</strong>
                    </Typography>
                  </Box>
                )}
              </DialogContent>

              <Box sx={{ px: 3, pb: 3, display: 'flex', gap: 1.5, justifyContent: 'flex-end' }}>
                <Button onClick={() => setDetailReq(null)} variant="outlined"
                  sx={{
                    borderRadius: '10px', textTransform: 'none', fontWeight: 600,
                    borderColor: 'rgba(180,120,80,.3)', color: '#9a7060',
                    '&:hover': { borderColor: '#f97316', color: '#f97316', bgcolor: 'rgba(249,115,22,.05)' },
                  }}>
                  Close
                </Button>
                {detailReq.status === 'pending' && (
                  <Button variant="contained"
                    onClick={() => { handleCancel(detailReq.id); setDetailReq(null); }}
                    sx={{
                      borderRadius: '10px', textTransform: 'none', fontWeight: 700,
                      background: 'linear-gradient(135deg,#dc2626,#ef4444)',
                      boxShadow: '0 4px 14px rgba(220,38,38,.3)',
                      '&:hover': { background: 'linear-gradient(135deg,#b91c1c,#dc2626)' },
                    }}>
                    Cancel Request
                  </Button>
                )}
              </Box>
            </>
          );
        })()}
      </Dialog>

    </Box>
  );
};