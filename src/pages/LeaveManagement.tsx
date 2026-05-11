// src/pages/LeaveManagement.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, Paper, Avatar, Alert, IconButton,
  Divider, TextField, MenuItem,
} from '@mui/material';
import {
  CheckCircle, Cancel, Visibility, EventBusy,
  CalendarToday, Person, HourglassEmpty, WbSunny, Brightness3,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { leaveAPI } from '../services/api';

// ── CSS animations ─────────────────────────────────────────────────────────────
function injectCSS() {
  if (document.getElementById('hrms-leave-css')) return;
  const s = document.createElement('style');
  s.id = 'hrms-leave-css';
  s.textContent = `
    @keyframes fadeUp {
      from { opacity:0; transform:translateY(12px); }
      to   { opacity:1; transform:translateY(0); }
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

// ── Main component ─────────────────────────────────────────────────────────────
export const LeaveManagement: React.FC = () => {
  const { user } = useAuth();

  const [requests,    setRequests]   = useState<any[]>([]);
  const [loading,     setLoading]    = useState(true);
  const [msg,         setMsg]        = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [filter,      setFilter]     = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  // View detail dialog
  const [viewDlg,    setViewDlg]    = useState(false);
  const [selected,   setSelected]   = useState<any>(null);

  // Confirm approve/reject dialog
  const [confirmDlg, setConfirmDlg] = useState(false);
  const [action,     setAction]     = useState<'approved' | 'rejected' | null>(null);
  const [actionReq,  setActionReq]  = useState<any>(null);
  const [busy,       setBusy]       = useState(false);

  useEffect(() => { injectCSS(); fetchRequests(); }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await leaveAPI.getRequests();
      setRequests(res.data);
    } catch {
      setMsg({ type: 'error', text: 'Failed to load leave requests' });
    } finally {
      setLoading(false);
    }
  };

  const openAction = (req: any, act: 'approved' | 'rejected') => {
    setActionReq(req); setAction(act); setConfirmDlg(true);
  };

  const handleAction = async () => {
    if (!actionReq || !action) return;
    setBusy(true);
    try {
      await leaveAPI.updateStatus(actionReq.id, action);
      setMsg({
        type: action === 'approved' ? 'success' : 'error',
        text: `Leave request ${action} for ${actionReq.employee_name}`,
      });
      setConfirmDlg(false);
      setViewDlg(false);
      fetchRequests();
    } catch (err: any) {
      const serverMsg = err?.response?.data?.message || 'Failed to update status';
      setMsg({ type: 'error', text: serverMsg });
    } finally {
      setBusy(false);
    }
  };

  const filtered = requests.filter(r => filter === 'all' || r.status === filter);

  const counts = {
    all:      requests.length,
    pending:  requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
  };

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
          Leave Requests
        </Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.82)', mt: 0.5, fontSize: '.88rem' }}>
          Review and manage employee leave requests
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

        {/* ── Clickable stat cards ── */}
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

        {/* ── Main table ── */}
        <Paper elevation={0} sx={{ ...CARD_SX, animation: 'fadeUp .4s .28s both', overflow: 'hidden' }}>

          {/* Table header bar */}
          <Box sx={{ px: 3, py: 2.5, borderBottom: '1px solid rgba(180,120,80,.12)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.05rem' }}>
                Leave Requests
              </Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>
                {filtered.length} {filter === 'all' ? 'total' : filter} request{filtered.length !== 1 ? 's' : ''}
              </Typography>
            </Box>
            <TextField select size="small" value={filter} onChange={e => setFilter(e.target.value as any)}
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
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TH label="S.No" />
                  <TH label="Employee" />
                  <TH label="Leave Type" />
                  <TH label="From" />
                  <TH label="To" />
                  <TH label="Days" />
                  <TH label="Session" />
                  <TH label="Status" />
                  <TH label="Applied On" />
                  <TH label="Actions" />
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={10} sx={{ textAlign: 'center', py: 7 }}>
                      <HourglassEmpty sx={{ fontSize: 40, color: 'rgba(180,120,80,.3)', display: 'block', mx: 'auto', mb: 1 }} />
                      <Typography sx={{ color: '#b08878' }}>Loading requests…</Typography>
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} sx={{ textAlign: 'center', py: 8 }}>
                      <EventBusy sx={{ fontSize: 46, color: 'rgba(180,120,80,.22)', display: 'block', mx: 'auto', mb: 1.5 }} />
                      <Typography sx={{ color: '#b08878', fontWeight: 600 }}>
                        No {filter === 'all' ? '' : filter} leave requests
                      </Typography>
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

                      {/* # */}
                      <TableCell>
                        <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700 }}>
                          {idx + 1}
                        </Typography>
                      </TableCell>

                      {/* Employee */}
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                          <Avatar sx={{ width: 34, height: 34, fontSize: '.82rem', fontWeight: 800,
                            background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff' }}>
                            {req.employee_name?.charAt(0)?.toUpperCase() || <Person sx={{ fontSize: 16 }} />}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" sx={{ color: '#2d1a10', fontWeight: 700, lineHeight: 1.2 }}>
                              {req.employee_name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#b08878' }}>{req.employee_id}</Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      {/* Leave type */}
                      <TableCell>
                        <Chip label={req.leave_type_name || 'Leave'} size="small"
                          sx={{ bgcolor: 'rgba(249,115,22,.1)', color: '#c2410c', borderRadius: '8px', fontWeight: 700, fontSize: '.72rem' }} />
                      </TableCell>

                      {/* From */}
                      <TableCell sx={{ color: '#5a3a2a', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {formatDate(req.start_date)}
                      </TableCell>

                      {/* To */}
                      <TableCell sx={{ color: '#5a3a2a', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {formatDate(req.end_date)}
                      </TableCell>

                      {/* Days */}
                      <TableCell>
                        <Chip label={`${req.days_requested}d`} size="small"
                          sx={{ bgcolor: 'rgba(14,165,233,.1)', color: '#0369a1', borderRadius: '7px', fontWeight: 700, fontSize: '.72rem' }} />
                      </TableCell>

                      {/* Session */}
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: .5 }}>
                          {sess.icon}
                          <Typography variant="caption" sx={{ fontWeight: 600, color: '#5a3a2a' }}>
                            {sess.label}
                          </Typography>
                        </Box>
                      </TableCell>

                      {/* Status */}
                      <TableCell>{statusChip(req.status)}</TableCell>

                      {/* Applied on */}
                      <TableCell sx={{ color: '#b08878', fontSize: '.82rem', whiteSpace: 'nowrap' }}>
                        {formatDate(req.created_at)}
                      </TableCell>

                      {/* Actions */}
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: .6, alignItems: 'center' }}>
                          {/* View — always */}
                          <IconButton size="small" title="View Details"
                            onClick={() => { setSelected(req); setViewDlg(true); }}
                            sx={{ bgcolor: 'rgba(249,115,22,.08)', color: '#f97316', borderRadius: '8px',
                              '&:hover': { bgcolor: 'rgba(249,115,22,.2)', transform: 'scale(1.1)' } }}>
                            <Visibility fontSize="small" />
                          </IconButton>

                          {/* Approve / Reject — pending only */}
                          {req.status === 'pending' && (
                            <>
                              <IconButton size="small" title="Approve"
                                onClick={() => openAction(req, 'approved')}
                                sx={{ bgcolor: 'rgba(34,197,94,.08)', color: '#16a34a', borderRadius: '8px',
                                  '&:hover': { bgcolor: 'rgba(34,197,94,.2)', transform: 'scale(1.1)' } }}>
                                <CheckCircle fontSize="small" />
                              </IconButton>
                              <IconButton size="small" title="Reject"
                                onClick={() => openAction(req, 'rejected')}
                                sx={{ bgcolor: 'rgba(239,68,68,.08)', color: '#dc2626', borderRadius: '8px',
                                  '&:hover': { bgcolor: 'rgba(239,68,68,.2)', transform: 'scale(1.1)' } }}>
                                <Cancel fontSize="small" />
                              </IconButton>
                            </>
                          )}
                        </Box>
                      </TableCell>

                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>

      {/* ══════════════════════ VIEW DETAIL DIALOG ════════════════════════════ */}
      <Dialog open={viewDlg} onClose={() => setViewDlg(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: '20px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>

        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#f97316,#fb923c,#fbbf24)' }} />

        <DialogTitle sx={{ pb: 1.5, pt: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 52, height: 52, background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff', fontWeight: 800, fontSize: '1.15rem' }}>
              {selected?.employee_name?.charAt(0)?.toUpperCase()}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.2 }}>
                {selected?.employee_name}
              </Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>
                {selected?.employee_id}
              </Typography>
            </Box>
            {selected && statusChip(selected.status)}
          </Box>
        </DialogTitle>

        <DialogContent sx={{ px: 3.5, pb: 1 }}>
          <Divider sx={{ mb: 2.5, borderColor: 'rgba(180,120,80,.12)' }} />

          {/* From / To */}
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(249,115,22,.06)', border: '1px solid rgba(249,115,22,.2)' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>
                From Date
              </Typography>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1rem' }}>
                {selected && formatDate(selected.start_date)}
              </Typography>
            </Box>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(249,115,22,.06)', border: '1px solid rgba(249,115,22,.2)' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>
                To Date
              </Typography>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1rem' }}>
                {selected && formatDate(selected.end_date)}
              </Typography>
            </Box>
          </Box>

          {/* Leave type / Session / Days */}
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mb: 2 }}>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(139,92,246,.06)', border: '1px solid rgba(139,92,246,.2)' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>
                Leave Type
              </Typography>
              <Typography sx={{ color: '#6d28d9', fontWeight: 700, fontSize: '.9rem' }}>
                {selected?.leave_type_name || 'Leave'}
              </Typography>
            </Box>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(14,165,233,.06)', border: '1px solid rgba(14,165,233,.2)' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>
                Session
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: .6 }}>
                {selected && sessionLabel(selected.session_type || selected.leave_session || '').icon}
                <Typography sx={{ color: '#0369a1', fontWeight: 700, fontSize: '.9rem' }}>
                  {selected && sessionLabel(selected.session_type || selected.leave_session || '').label}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(34,197,94,.06)', border: '1px solid rgba(34,197,94,.2)' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>
                Duration
              </Typography>
              <Typography sx={{ color: '#15803d', fontWeight: 800, fontSize: '1.05rem' }}>
                {selected?.days_requested} day{selected?.days_requested !== 1 ? 's' : ''}
              </Typography>
            </Box>
          </Box>

          {/* Reason / Description */}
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

        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2, borderTop: '1px solid rgba(180,120,80,.1)', gap: 1.5 }}>
          <Button onClick={() => setViewDlg(false)}
            sx={{ borderRadius: '10px', px: 3, color: '#9a7060', textTransform: 'none', fontWeight: 600,
              '&:hover': { bgcolor: 'rgba(180,120,80,.07)' } }}>
            Close
          </Button>

          {selected?.status === 'pending' && (
            <>
              <Button variant="contained" startIcon={<Cancel />}
                onClick={() => { setViewDlg(false); openAction(selected, 'rejected'); }}
                sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 3,
                  bgcolor: '#dc2626', '&:hover': { bgcolor: '#b91c1c', transform: 'translateY(-1px)' },
                  boxShadow: '0 4px 14px rgba(239,68,68,.3)' }}>
                Reject
              </Button>
              <Button variant="contained" startIcon={<CheckCircle />}
                onClick={() => { setViewDlg(false); openAction(selected, 'approved'); }}
                sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 3,
                  background: 'linear-gradient(135deg,#22c55e,#16a34a)',
                  boxShadow: '0 4px 14px rgba(34,197,94,.35)',
                  '&:hover': { background: 'linear-gradient(135deg,#16a34a,#15803d)', transform: 'translateY(-1px)' } }}>
                Approve
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* ══════════════════════ CONFIRM DIALOG ════════════════════════════════ */}
      <Dialog open={confirmDlg} onClose={() => !busy && setConfirmDlg(false)} maxWidth="xs" fullWidth
        PaperProps={{ sx: { borderRadius: '18px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>

        <Box sx={{ height: 5, background: action === 'approved'
          ? 'linear-gradient(90deg,#22c55e,#16a34a)'
          : 'linear-gradient(90deg,#ef4444,#dc2626)' }} />

        <DialogTitle sx={{ pt: 3.5, pb: 1 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{
              width: 62, height: 62, borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: action === 'approved' ? 'linear-gradient(135deg,#22c55e,#16a34a)' : 'linear-gradient(135deg,#ef4444,#dc2626)',
              boxShadow: action === 'approved' ? '0 8px 24px rgba(34,197,94,.35)' : '0 8px 24px rgba(239,68,68,.35)',
            }}>
              {action === 'approved'
                ? <CheckCircle sx={{ color: '#fff', fontSize: 34 }} />
                : <Cancel      sx={{ color: '#fff', fontSize: 34 }} />
              }
            </Box>
            <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem', textAlign: 'center' }}>
              {action === 'approved' ? 'Approve Leave Request?' : 'Reject Leave Request?'}
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ px: 3.5, pb: 1, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: '#5a3a2a', lineHeight: 1.8 }}>
            You are about to{' '}
            <strong style={{ color: action === 'approved' ? '#16a34a' : '#dc2626' }}>{action}</strong>{' '}
            the leave request from{' '}
            <strong style={{ color: '#f97316' }}>{actionReq?.employee_name}</strong>{' '}
            for <strong>{actionReq?.days_requested} day{actionReq?.days_requested !== 1 ? 's' : ''}</strong>
            <br />
            <span style={{ color: '#b08878', fontSize: '.88rem' }}>
              {formatDate(actionReq?.start_date)} → {formatDate(actionReq?.end_date)}
            </span>
          </Typography>
        </DialogContent>

        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2.5, gap: 1.5 }}>
          <Button fullWidth onClick={() => setConfirmDlg(false)} disabled={busy}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, color: '#9a7060',
              border: '1px solid rgba(180,120,80,.25)', '&:hover': { bgcolor: 'rgba(180,120,80,.07)' } }}>
            Cancel
          </Button>
          <Button fullWidth variant="contained" onClick={handleAction} disabled={busy}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 700,
              background: action === 'approved'
                ? 'linear-gradient(135deg,#22c55e,#16a34a)'
                : 'linear-gradient(135deg,#ef4444,#dc2626)',
              boxShadow: action === 'approved'
                ? '0 4px 14px rgba(34,197,94,.35)'
                : '0 4px 14px rgba(239,68,68,.35)',
              '&:hover': { transform: 'translateY(-1px)' },
            }}>
            {busy ? 'Processing…' : action === 'approved' ? 'Yes, Approve' : 'Yes, Reject'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default LeaveManagement;