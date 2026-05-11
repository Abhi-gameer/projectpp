// src/pages/ApplyLeave.tsx
// Employee-only — apply for leave & view own leave history

import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, Paper, Avatar, Alert, TextField,
  MenuItem, Divider, Grid,
} from '@mui/material';
import {
  Add, EventBusy, CalendarToday, HourglassEmpty,
  WbSunny, Brightness3, SendRounded, CloseRounded,
  CheckCircle, Cancel, Visibility,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

// ── Backend base URL — React dev server (3000) and API server (3001) are separate
const API = 'http://localhost:3001';

// ── CSS animations ─────────────────────────────────────────────────────────────
function injectCSS() {
  if (document.getElementById('hrms-apply-leave-css')) return;
  const s = document.createElement('style');
  s.id = 'hrms-apply-leave-css';
  s.textContent = `
    @keyframes fadeUp {
      from { opacity:0; transform:translateY(12px); }
      to   { opacity:1; transform:translateY(0); }
    }
  `;
  document.head.appendChild(s);
}

// ── Style tokens ───────────────────────────────────────────────────────────────
const CARD_SX: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.68)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
};

const FIELD_SX: any = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    background: 'rgba(255,255,255,0.75)',
    fontSize: '0.95rem',
    '& fieldset': { borderColor: 'rgba(180,120,80,.28)' },
    '&:hover fieldset': { borderColor: '#f97316' },
    '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: '2px' },
  },
  '& .MuiInputLabel-root': { color: '#9a7060' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#f97316' },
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

const statusChip = (status: string) => {
  const map: Record<string, any> = {
    approved: { bg: 'rgba(34,197,94,.12)',  color: '#15803d', border: 'rgba(34,197,94,.3)',  label: 'Approved' },
    rejected: { bg: 'rgba(239,68,68,.12)',  color: '#b91c1c', border: 'rgba(239,68,68,.3)',  label: 'Rejected' },
    pending:  { bg: 'rgba(249,115,22,.12)', color: '#c2410c', border: 'rgba(249,115,22,.3)', label: 'Pending'  },
  };
  const s = map[status] || map.pending;
  return (
    <Chip label={s.label} size="small"
      sx={{ bgcolor: s.bg, color: s.color, border: `1px solid ${s.border}`, borderRadius: '8px', fontWeight: 700, fontSize: '.72rem' }} />
  );
};

const formatDate = (d: string) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

const sessionLabel = (val: string) => {
  if (val === 'morning')   return { label: 'Morning',   icon: <WbSunny    sx={{ fontSize: 15, color: '#f97316' }} /> };
  if (val === 'afternoon') return { label: 'Afternoon', icon: <Brightness3 sx={{ fontSize: 15, color: '#8b5cf6' }} /> };
  return                          { label: 'Full Day',  icon: <CalendarToday sx={{ fontSize: 15, color: '#0ea5e9' }} /> };
};

const LEAVE_TYPES = [
  'Casual Leave', 'Sick Leave', 'Earned Leave', 'Maternity Leave',
  'Paternity Leave', 'Compensatory Off', 'Loss of Pay', 'Other',
];

const SESSION_TYPES = [
  { value: 'full_day',  label: 'Full Day'  },
  { value: 'morning',   label: 'Morning'   },
  { value: 'afternoon', label: 'Afternoon' },
];

const EMPTY_FORM = {
  leave_type_name: '',
  start_date: '',
  end_date: '',
  session_type: 'full_day',
  reason: '',
};

// ─── Main component ────────────────────────────────────────────────────────────
export const ApplyLeave: React.FC = () => {
  // ✅ FIX 1: Pull token directly from AuthContext — no more localStorage scanning
  const { user, token } = useAuth();

  const [myRequests,   setMyRequests]   = useState<any[]>([]);
  const [leaveBalance, setLeaveBalance] = useState<any[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [msg,          setMsg]          = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [filter,       setFilter]       = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  // Apply form dialog
  const [applyDlg,  setApplyDlg]  = useState(false);
  const [formData,  setFormData]  = useState({ ...EMPTY_FORM });
  const [formError, setFormError] = useState('');
  const [busy,      setBusy]      = useState(false);

  // View detail dialog
  const [viewDlg,   setViewDlg]   = useState(false);
  const [selected,  setSelected]  = useState<any>(null);

  useEffect(() => { injectCSS(); fetchMyRequests(); fetchLeaveBalance(); }, []);

  // ✅ FIX 2: authHeaders helper — always uses the live token from context
  const authHeaders = () => ({
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  const fetchMyRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/leave`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setMyRequests(Array.isArray(data) ? data : []);
      } else {
        console.error('GET /api/leave failed:', res.status, await res.text());
      }
    } catch (err) {
      console.error('fetchMyRequests error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaveBalance = async () => {
    try {
      const res = await fetch(`${API}/api/leave/balance`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setLeaveBalance(Array.isArray(data) ? data : []);
      }
    } catch {
      // balance cards silently hidden if unavailable
    }
  };

  const openApply = () => {
    setFormData({ ...EMPTY_FORM });
    setFormError('');
    setApplyDlg(true);
  };

  const validate = () => {
    if (!formData.leave_type_name) { setFormError('Please select a leave type.'); return false; }
    if (!formData.start_date)      { setFormError('Please select a start date.'); return false; }
    if (!formData.end_date)        { setFormError('Please select an end date.');   return false; }
    if (formData.end_date < formData.start_date) { setFormError('End date cannot be before start date.'); return false; }
    return true;
  };

  const calcDays = () => {
    if (!formData.start_date || !formData.end_date) return 0;
    const diff = Math.ceil(
      (new Date(formData.end_date).getTime() - new Date(formData.start_date).getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;
    if (formData.session_type === 'morning' || formData.session_type === 'afternoon') {
      return 0.5;
    }
    return diff > 0 ? diff : 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    // ✅ FIX 3: Guard — if no token, show a real error instead of silent fail
    if (!token) {
      setFormError('You are not logged in. Please refresh the page and log in again.');
      return;
    }

    setBusy(true);

    const days = calcDays();
    const payload = {
      leave_type_name: formData.leave_type_name,
      leave_type:      formData.leave_type_name,
      start_date:      formData.start_date,
      end_date:        formData.end_date,
      from_date:       formData.start_date,
      to_date:         formData.end_date,
      session_type:    formData.session_type,
      leave_session:   formData.session_type,
      days_requested:  days,
      no_of_days:      days,
      reason:          formData.reason,
      description:     formData.reason,
      status:          'pending',
    };

    try {
      const res = await fetch(`${API}/api/leave`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });

      // ✅ FIX 4: Read response body for proper error messages
      const resData = await res.json().catch(() => null);

      if (!res.ok) {
        // Show the actual server error message (e.g. "Invalid token", SQL error, etc.)
        setFormError(resData?.message || `Submission failed (${res.status}). Please try again.`);
        setBusy(false);
        return;
      }

      // ✅ Success — refresh from server (no fake optimistic record that hides DB failures)
      setMsg({ type: 'success', text: 'Leave request submitted successfully!' });
      setApplyDlg(false);
      await fetchMyRequests();
      await fetchLeaveBalance();
    } catch (err: any) {
      // Network-level error (server down, no internet)
      console.error('Leave submit error:', err);
      setFormError('Network error — could not reach the server. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const filtered = myRequests.filter(r => filter === 'all' || r.status === filter);

  const counts = {
    all:      myRequests.length,
    pending:  myRequests.filter(r => r.status === 'pending').length,
    approved: myRequests.filter(r => r.status === 'approved').length,
    rejected: myRequests.filter(r => r.status === 'rejected').length,
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg,#f5ede8 0%,#ede0d8 40%,#f0e8e2 100%)',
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
        backdropFilter: 'blur(12px)', py: 3,
        boxShadow: '0 4px 24px rgba(249,115,22,.25)', position: 'relative', zIndex: 1,
      }}>
        <Box sx={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          px: { xs: 2, sm: 5, md: 8 }, flexWrap: 'wrap', gap: 2,
        }}>
          <Box>
            <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.35rem', letterSpacing: '-0.2px' }}>
              Apply Leave
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.82)', mt: 0.5, fontSize: '.88rem' }}>
              Submit a new leave request or track your existing applications
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={openApply}
            sx={{
              borderRadius: '12px', fontWeight: 700, px: 3, py: 1.3,
              background: 'rgba(255,255,255,0.22)',
              border: '1.5px solid rgba(255,255,255,0.5)',
              color: '#fff', backdropFilter: 'blur(8px)',
              boxShadow: '0 4px 14px rgba(0,0,0,.12)',
              '&:hover': {
                background: 'rgba(255,255,255,0.35)',
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 20px rgba(0,0,0,.15)',
              },
            }}
          >
            Apply for Leave
          </Button>
        </Box>
      </Box>

      {/* ── Body ── */}
      <Box sx={{ position: 'relative', zIndex: 1, px: { xs: 2, sm: 5, md: 8 }, py: 4 }}>

        {msg && (
          <Alert severity={msg.type} onClose={() => setMsg(null)}
            sx={{ mb: 3, borderRadius: '12px', bgcolor: 'rgba(255,255,255,.75)', backdropFilter: 'blur(12px)' }}>
            {msg.text}
          </Alert>
        )}

        {/* ── Stat cards ── */}
        <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
          {([
            { key: 'all',      label: 'Total',    color: '#f97316' },
            { key: 'pending',  label: 'Pending',  color: '#f97316' },
            { key: 'approved', label: 'Approved', color: '#16a34a' },
            { key: 'rejected', label: 'Rejected', color: '#dc2626' },
          ] as const).map((s, i) => (
            <Paper key={s.key} elevation={0} onClick={() => setFilter(s.key)}
              sx={{
                ...CARD_SX, flex: '1 1 130px', p: 2.5, textAlign: 'center', cursor: 'pointer',
                animation: `fadeUp .4s ${i * .07}s both`,
                outline: filter === s.key ? `2.5px solid ${s.color}` : '2.5px solid transparent',
                transition: 'all .2s',
                '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 12px 32px rgba(160,80,40,.14)' },
              }}>
              <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>
                {counts[s.key]}
              </Typography>
              <Typography variant="body2" sx={{ color: '#b08878', mt: .5, fontWeight: 600 }}>
                {s.label}
              </Typography>
              {filter === s.key && (
                <Box sx={{ height: 3, borderRadius: 2, bgcolor: s.color, mt: 1, mx: 'auto', width: 28 }} />
              )}
            </Paper>
          ))}
        </Box>

        {/* ── Leave Balance cards (from DB) ── */}
        {leaveBalance.length > 0 && (
          <Box sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color: '#9a7060', mb: 1.5, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Leave Balance — {new Date().getFullYear()}
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {leaveBalance.map((b: any) => {
                const balance  = parseFloat(b.balance_days) || (b.entitled_days - parseFloat(b.used_days) - parseFloat(b.pending_days));
                const pct      = b.entitled_days > 0 ? Math.round((balance / b.entitled_days) * 100) : 0;
                const barColor = pct > 50 ? '#16a34a' : pct > 20 ? '#f97316' : '#dc2626';
                return (
                  <Paper key={b.id} elevation={0} sx={{
                    ...CARD_SX, flex: '1 1 170px', p: 2.5,
                    animation: 'fadeUp .4s .15s both',
                  }}>
                    <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: '#9a7060', mb: 0.5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {b.leave_type_name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
                      <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: barColor, lineHeight: 1 }}>
                        {balance % 1 === 0 ? balance : balance.toFixed(1)}
                      </Typography>
                      <Typography sx={{ fontSize: '0.82rem', color: '#b08878', fontWeight: 600 }}>
                        / {b.entitled_days} days
                      </Typography>
                    </Box>
                    <Box sx={{ mt: 1.2, height: 5, borderRadius: 3, bgcolor: 'rgba(180,120,80,0.12)', overflow: 'hidden' }}>
                      <Box sx={{ height: '100%', width: `${Math.max(0, Math.min(100, pct))}%`, bgcolor: barColor, borderRadius: 3, transition: 'width 0.6s ease' }} />
                    </Box>
                    {parseFloat(b.pending_days) > 0 && (
                      <Typography sx={{ fontSize: '0.72rem', color: '#f97316', mt: 0.5, fontWeight: 600 }}>
                        {b.pending_days} pending approval
                      </Typography>
                    )}
                  </Paper>
                );
              })}
            </Box>
          </Box>
        )}

        {/* ── My leave requests table ── */}
        <Paper elevation={0} sx={{ ...CARD_SX, animation: 'fadeUp .4s .28s both', overflow: 'hidden' }}>

          <Box sx={{
            px: 3, py: 2.5, borderBottom: '1px solid rgba(180,120,80,.12)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2,
          }}>
            <Box>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.05rem' }}>
                My Leave Requests
              </Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>
                {myRequests.length} total request{myRequests.length !== 1 ? 's' : ''}
              </Typography>
            </Box>
          </Box>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TH label="S.No" />
                  <TH label="Leave Type" />
                  <TH label="From" />
                  <TH label="To" />
                  <TH label="Days" />
                  <TH label="Session" />
                  <TH label="Status" />
                  <TH label="Applied On" />
                  <TH label="Details" />
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} sx={{ textAlign: 'center', py: 7 }}>
                      <HourglassEmpty sx={{ fontSize: 40, color: 'rgba(180,120,80,.3)', display: 'block', mx: 'auto', mb: 1 }} />
                      <Typography sx={{ color: '#b08878' }}>Loading your requests…</Typography>
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} sx={{ textAlign: 'center', py: 8 }}>
                      <EventBusy sx={{ fontSize: 46, color: 'rgba(180,120,80,.22)', display: 'block', mx: 'auto', mb: 1.5 }} />
                      <Typography sx={{ color: '#b08878', fontWeight: 600 }}>
                        No {filter === 'all' ? '' : filter} leave requests yet
                      </Typography>
                      <Button
                        variant="outlined" startIcon={<Add />} onClick={openApply}
                        sx={{ mt: 2, borderRadius: '10px', borderColor: 'rgba(249,115,22,.4)', color: '#f97316',
                          '&:hover': { borderColor: '#f97316', bgcolor: 'rgba(249,115,22,.06)' } }}>
                        Apply for Leave
                      </Button>
                    </TableCell>
                  </TableRow>
                ) : filtered.map((req: any, idx: number) => {
                  const sess = sessionLabel(req.session_type || req.leave_session || '');
                  return (
                    <TableRow key={req.id} hover sx={{
                      animation: `fadeUp .35s ${idx * .03}s both`,
                      '&:hover': { background: 'rgba(249,115,22,.04)' },
                      '& td': { borderBottom: '1px solid rgba(180,120,80,.08)', py: 1.8 },
                    }}>

                      <TableCell>
                        <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700 }}>
                          {idx + 1}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip label={req.leave_type_name || 'Leave'} size="small"
                          sx={{ bgcolor: 'rgba(249,115,22,.1)', color: '#c2410c', borderRadius: '8px', fontWeight: 700, fontSize: '.72rem' }} />
                      </TableCell>

                      <TableCell sx={{ color: '#5a3a2a', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {formatDate(req.start_date)}
                      </TableCell>

                      <TableCell sx={{ color: '#5a3a2a', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {formatDate(req.end_date)}
                      </TableCell>

                      <TableCell>
                        <Chip label={`${req.days_requested}d`} size="small"
                          sx={{ bgcolor: 'rgba(14,165,233,.1)', color: '#0369a1', borderRadius: '7px', fontWeight: 700, fontSize: '.72rem' }} />
                      </TableCell>

                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: .5 }}>
                          {sess.icon}
                          <Typography variant="caption" sx={{ fontWeight: 600, color: '#5a3a2a' }}>
                            {sess.label}
                          </Typography>
                        </Box>
                      </TableCell>

                      <TableCell>{statusChip(req.status)}</TableCell>

                      <TableCell sx={{ color: '#b08878', fontSize: '.82rem', whiteSpace: 'nowrap' }}>
                        {formatDate(req.created_at)}
                      </TableCell>

                      <TableCell>
                        <Button size="small" startIcon={<Visibility sx={{ fontSize: 15 }} />}
                          onClick={() => { setSelected(req); setViewDlg(true); }}
                          sx={{ borderRadius: '8px', fontSize: '.75rem', fontWeight: 600,
                            bgcolor: 'rgba(249,115,22,.08)', color: '#f97316', textTransform: 'none',
                            '&:hover': { bgcolor: 'rgba(249,115,22,.18)' } }}>
                          View
                        </Button>
                      </TableCell>

                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>

      {/* ══════════════════ APPLY LEAVE DIALOG ════════════════════════════════ */}
      <Dialog open={applyDlg} onClose={() => !busy && setApplyDlg(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: '20px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>

        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#f97316,#fb923c,#fbbf24)' }} />

        <DialogTitle sx={{ pb: 1, pt: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{
                width: 44, height: 44, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'linear-gradient(135deg,#f97316,#fb923c)',
                boxShadow: '0 4px 14px rgba(249,115,22,.35)',
              }}>
                <SendRounded sx={{ color: '#fff', fontSize: 22 }} />
              </Box>
              <Box>
                <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.2 }}>
                  Apply for Leave
                </Typography>
                <Typography variant="caption" sx={{ color: '#b08878' }}>
                  Fill in the details below and submit
                </Typography>
              </Box>
            </Box>
            <Button onClick={() => setApplyDlg(false)} disabled={busy}
              sx={{ minWidth: 0, p: .8, borderRadius: '10px', color: '#b08878',
                '&:hover': { bgcolor: 'rgba(180,120,80,.1)', color: '#5a3a2a' } }}>
              <CloseRounded />
            </Button>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ px: 3.5, pb: 1 }}>
          <Divider sx={{ mb: 3, borderColor: 'rgba(180,120,80,.12)' }} />

          {formError && (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: '12px' }}>
              {formError}
            </Alert>
          )}

          <Grid container spacing={2.5}>

            {/* Leave Type */}
            <Grid item xs={12}>
              <TextField
                select fullWidth required
                label="Leave Type"
                value={formData.leave_type_name}
                onChange={e => { setFormData({ ...formData, leave_type_name: e.target.value }); setFormError(''); }}
                sx={FIELD_SX}
              >
                {LEAVE_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>

            {/* From / To */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth required
                label="From Date" type="date"
                value={formData.start_date}
                onChange={e => { setFormData({ ...formData, start_date: e.target.value }); setFormError(''); }}
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: new Date().toISOString().split('T')[0] }}
                sx={FIELD_SX}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth required
                label="To Date" type="date"
                value={formData.end_date}
                onChange={e => { setFormData({ ...formData, end_date: e.target.value }); setFormError(''); }}
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: formData.start_date || new Date().toISOString().split('T')[0] }}
                sx={FIELD_SX}
              />
            </Grid>

            {/* Session */}
            <Grid item xs={12} sm={6}>
              <TextField
                select fullWidth
                label="Session Type"
                value={formData.session_type}
                onChange={e => setFormData({ ...formData, session_type: e.target.value })}
                sx={FIELD_SX}
              >
                {SESSION_TYPES.map(s => <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>)}
              </TextField>
            </Grid>

            {/* Duration preview */}
            <Grid item xs={12} sm={6}>
              <Box sx={{
                height: '100%', minHeight: 56, px: 2, borderRadius: '12px',
                background: 'rgba(249,115,22,.07)', border: '1px solid rgba(249,115,22,.22)',
                display: 'flex', flexDirection: 'column', justifyContent: 'center',
              }}>
                <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em' }}>
                  Duration
                </Typography>
                <Typography sx={{ color: '#f97316', fontWeight: 800, fontSize: '1.1rem' }}>
                  {calcDays() > 0 ? `${calcDays()} day${calcDays() !== 1 ? 's' : ''}` : '—'}
                </Typography>
              </Box>
            </Grid>

            {/* Reason */}
            <Grid item xs={12}>
              <TextField
                fullWidth multiline rows={3}
                label="Reason (optional)"
                placeholder="Briefly describe the reason for your leave…"
                value={formData.reason}
                onChange={e => setFormData({ ...formData, reason: e.target.value })}
                sx={FIELD_SX}
              />
            </Grid>

          </Grid>
        </DialogContent>

        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2.5, borderTop: '1px solid rgba(180,120,80,.1)', gap: 1.5 }}>
          <Button fullWidth onClick={() => setApplyDlg(false)} disabled={busy}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, color: '#9a7060',
              border: '1px solid rgba(180,120,80,.25)', '&:hover': { bgcolor: 'rgba(180,120,80,.07)' } }}>
            Cancel
          </Button>
          <Button fullWidth variant="contained" onClick={handleSubmit} disabled={busy}
            startIcon={<SendRounded />}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 700,
              background: 'linear-gradient(135deg,#f97316,#ea580c)',
              boxShadow: '0 4px 14px rgba(249,115,22,.4)',
              '&:hover': { background: 'linear-gradient(135deg,#ea580c,#c2410c)', transform: 'translateY(-1px)' },
            }}>
            {busy ? 'Submitting…' : 'Submit Request'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ══════════════════ VIEW DETAIL DIALOG ════════════════════════════════ */}
      <Dialog open={viewDlg} onClose={() => setViewDlg(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: '20px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>

        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#f97316,#fb923c,#fbbf24)' }} />

        <DialogTitle sx={{ pb: 1.5, pt: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 52, height: 52, background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff', fontWeight: 800, fontSize: '1.15rem' }}>
              {user?.firstName?.charAt(0)?.toUpperCase()}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.2 }}>
                {user?.firstName} {user?.lastName}
              </Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>
                {selected?.leave_type_name || 'Leave Request'}
              </Typography>
            </Box>
            {selected && statusChip(selected.status)}
          </Box>
        </DialogTitle>

        <DialogContent sx={{ px: 3.5, pb: 1 }}>
          <Divider sx={{ mb: 2.5, borderColor: 'rgba(180,120,80,.12)' }} />

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(249,115,22,.06)', border: '1px solid rgba(249,115,22,.2)' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>From Date</Typography>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1rem' }}>{selected && formatDate(selected.start_date)}</Typography>
            </Box>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(249,115,22,.06)', border: '1px solid rgba(249,115,22,.2)' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>To Date</Typography>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1rem' }}>{selected && formatDate(selected.end_date)}</Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mb: 2 }}>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(139,92,246,.06)', border: '1px solid rgba(139,92,246,.2)' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>Leave Type</Typography>
              <Typography sx={{ color: '#6d28d9', fontWeight: 700, fontSize: '.9rem' }}>{selected?.leave_type_name || 'Leave'}</Typography>
            </Box>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(14,165,233,.06)', border: '1px solid rgba(14,165,233,.2)' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>Session</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: .6 }}>
                {selected && sessionLabel(selected.session_type || selected.leave_session || '').icon}
                <Typography sx={{ color: '#0369a1', fontWeight: 700, fontSize: '.9rem' }}>
                  {selected && sessionLabel(selected.session_type || selected.leave_session || '').label}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(34,197,94,.06)', border: '1px solid rgba(34,197,94,.2)' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>Duration</Typography>
              <Typography sx={{ color: '#15803d', fontWeight: 800, fontSize: '1.05rem' }}>
                {selected?.days_requested} day{selected?.days_requested !== 1 ? 's' : ''}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ p: 2.5, borderRadius: '12px', bgcolor: 'rgba(255,255,255,.7)', border: '1px solid rgba(180,120,80,.15)', mb: 2 }}>
            <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: 1 }}>
              Reason / Description
            </Typography>
            <Typography sx={{ color: '#5a3a2a', lineHeight: 1.8, fontSize: '.95rem' }}>
              {selected?.reason
                ? selected.reason
                : <span style={{ color: '#c9a898', fontStyle: 'italic' }}>No reason provided</span>
              }
            </Typography>
          </Box>

          <Typography variant="caption" sx={{ color: '#b08878', display: 'block', textAlign: 'right' }}>
            Applied on: {selected && formatDate(selected.created_at)}
          </Typography>
        </DialogContent>

        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2, borderTop: '1px solid rgba(180,120,80,.1)' }}>
          <Button fullWidth onClick={() => setViewDlg(false)}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, color: '#9a7060',
              border: '1px solid rgba(180,120,80,.25)', '&:hover': { bgcolor: 'rgba(180,120,80,.07)' } }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default ApplyLeave;