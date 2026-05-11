import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, Paper, Avatar, Alert, IconButton,
  Divider, TextField, Tabs, Tab,
} from '@mui/material';
import { Add, CheckCircle, Cancel, AccessTime, Person, HourglassEmpty } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { attendanceAPI } from '../services/api';

// ── CSS ───────────────────────────────────────────────────────────────────────
function injectCSS() {
  if (document.getElementById('hrms-att-req-css')) return;
  const s = document.createElement('style');
  s.id = 'hrms-att-req-css';
  s.textContent = `@keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }`;
  document.head.appendChild(s);
}

// ── Style tokens (same as LeaveManagement) ────────────────────────────────────
const CARD_SX: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
};

const FIELD_SX = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    background: 'rgba(255,255,255,0.72)',
    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
    '&:hover fieldset': { borderColor: '#f97316' },
    '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: 2 },
  },
  '& label.Mui-focused': { color: '#f97316' },
  '& .MuiInputLabel-root': { color: '#9a7060' },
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

const StatusChip = ({ status }: { status: string }) => {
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

const fmt = (d: string) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

// ── Component ─────────────────────────────────────────────────────────────────
export const AttendanceRequests: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [tab,      setTab]      = useState(0);
  const [filter,   setFilter]   = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [msg,      setMsg]      = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [open,     setOpen]     = useState(false);
  const [busy,     setBusy]     = useState(false);

  // Confirm dialog
  const [confirmDlg, setConfirmDlg] = useState(false);
  const [actionReq,  setActionReq]  = useState<any>(null);
  const [action,     setAction]     = useState<'approved' | 'rejected' | null>(null);

  const [formData, setFormData] = useState({
    date:      new Date().toISOString().split('T')[0],
    check_in:  '',
    check_out: '',
    reason:    '',
  });

  useEffect(() => { injectCSS(); fetchRequests(); }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await attendanceAPI.getRequests();
      setRequests(res.data || []);
    } catch {
      setMsg({ type: 'error', text: 'Failed to load attendance requests' });
    } finally { setLoading(false); }
  };

  const handleSubmit = async () => {
    if (!formData.reason.trim()) { setMsg({ type: 'error', text: 'Please provide a reason' }); return; }
    setBusy(true);
    try {
      await attendanceAPI.createRequest(formData);
      setMsg({ type: 'success', text: 'Attendance correction request submitted!' });
      setOpen(false);
      setFormData({ date: new Date().toISOString().split('T')[0], check_in: '', check_out: '', reason: '' });
      fetchRequests();
    } catch { setMsg({ type: 'error', text: 'Failed to submit request' }); }
    finally { setBusy(false); }
  };

  const openAction = (req: any, act: 'approved' | 'rejected') => {
    setActionReq(req); setAction(act); setConfirmDlg(true);
  };

  const handleAction = async () => {
    if (!actionReq || !action) return;
    setBusy(true);
    try {
      await attendanceAPI.updateStatus(actionReq.id, action);
      setMsg({ type: action === 'approved' ? 'success' : 'error', text: `Request ${action}` });
      setConfirmDlg(false);
      fetchRequests();
    } catch { setMsg({ type: 'error', text: 'Failed to update status' }); }
    finally { setBusy(false); }
  };

  const isAdmin = user?.role === 'admin' || user?.role === 'manager';
  const myReqs  = requests.filter((r: any) => r.user_id === user?.id);
  const allReqs = requests;
  const activeList = (tab === 0 ? myReqs : allReqs).filter(r => filter === 'all' || r.status === filter);

  const counts = {
    all:      (tab === 0 ? myReqs : allReqs).length,
    pending:  (tab === 0 ? myReqs : allReqs).filter(r => r.status === 'pending').length,
    approved: (tab === 0 ? myReqs : allReqs).filter(r => r.status === 'approved').length,
    rejected: (tab === 0 ? myReqs : allReqs).filter(r => r.status === 'rejected').length,
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg,#f5ede8 0%,#ede0d8 40%,#f0e8e2 100%)',
      position: 'relative',
      '&::before': { content:'""', position:'absolute', top:-80, left:-80, width:320, height:320, borderRadius:'50%', background:'radial-gradient(circle,rgba(249,115,22,.13) 0%,transparent 70%)', filter:'blur(40px)', pointerEvents:'none' },
      '&::after':  { content:'""', position:'absolute', bottom:-80, right:-60, width:360, height:360, borderRadius:'50%', background:'radial-gradient(circle,rgba(251,146,60,.09) 0%,transparent 70%)', filter:'blur(48px)', pointerEvents:'none' },
    }}>

      {/* ── Orange Banner ── */}
      <Box sx={{
        background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
        backdropFilter: 'blur(12px)', py: 3, textAlign: 'center',
        boxShadow: '0 4px 24px rgba(249,115,22,.25)', position: 'relative', zIndex: 1,
      }}>
        <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.35rem' }}>
          Attendance Requests
        </Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.82)', mt: 0.5, fontSize: '.88rem' }}>
          Submit and manage attendance correction requests
        </Typography>
      </Box>

      <Box sx={{ position: 'relative', zIndex: 1, px: { xs: 2, sm: 5, md: 8 }, py: 4 }}>

        {msg && (
          <Alert severity={msg.type} onClose={() => setMsg(null)}
            sx={{ mb: 3, borderRadius: '12px', bgcolor: 'rgba(255,255,255,.75)', backdropFilter: 'blur(12px)' }}>
            {msg.text}
          </Alert>
        )}

        {/* ── Tabs ── */}
        {isAdmin && (
          <Box sx={{ ...CARD_SX, mb: 3, overflow: 'hidden' }}>
            <Tabs value={tab} onChange={(_, v) => { setTab(v); setFilter('all'); }}
              sx={{
                px: 2,
                '& .MuiTab-root': { fontWeight: 600, color: '#9a7060', textTransform: 'none', fontSize: '.9rem' },
                '& .Mui-selected': { color: '#f97316 !important' },
                '& .MuiTabs-indicator': { backgroundColor: '#f97316' },
              }}>
              <Tab label="My Requests" />
              <Tab label="All Requests" />
            </Tabs>
          </Box>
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
            </Paper>
          ))}
        </Box>

        {/* ── Table card ── */}
        <Paper elevation={0} sx={{ ...CARD_SX, overflow: 'hidden', animation: 'fadeUp .4s .28s both' }}>

          {/* Table header row */}
          <Box sx={{ px: 3, py: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, borderBottom: '1px solid rgba(180,120,80,.12)' }}>
            <Typography sx={{ color: '#5a3a2a', fontWeight: 700, fontSize: '1.05rem' }}>
              {tab === 0 ? 'My Attendance Requests' : 'All Attendance Requests'}
              <Chip label={`${activeList.length} records`} size="small"
                sx={{ ml: 1.5, bgcolor: 'rgba(249,115,22,.1)', color: '#c2410c', fontWeight: 700, fontSize: '.7rem' }} />
            </Typography>
            <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}
              sx={{
                borderRadius: '10px', textTransform: 'none', fontWeight: 700,
                background: 'linear-gradient(135deg,#f97316,#fb923c)',
                boxShadow: '0 4px 14px rgba(249,115,22,.35)',
                '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)', transform: 'translateY(-1px)' },
              }}>
              Request Correction
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  {tab === 1 && <TH label="Employee" />}
                  <TH label="Date" />
                  <TH label="Check In" />
                  <TH label="Check Out" />
                  <TH label="Reason" />
                  <TH label="Status" />
                  <TH label="Requested On" />
                  {tab === 1 && isAdmin && <TH label="Actions" />}
                </TableRow>
              </TableHead>
              <TableBody>
                {activeList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} sx={{ textAlign: 'center', py: 6, color: '#b08878' }}>
                      <HourglassEmpty sx={{ fontSize: 40, color: 'rgba(180,120,80,.3)', display: 'block', mx: 'auto', mb: 1 }} />
                      No requests found
                    </TableCell>
                  </TableRow>
                ) : activeList.map((req: any, idx: number) => (
                  <TableRow key={req.id} hover sx={{
                    animation: `fadeUp .3s ${idx * .03}s both`,
                    '&:hover': { background: 'rgba(249,115,22,.04)' },
                    '& td': { borderBottom: '1px solid rgba(180,120,80,.08)', color: '#5a3a2a' },
                  }}>
                    {tab === 1 && (
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ width: 32, height: 32, fontSize: '.8rem', fontWeight: 700, background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff' }}>
                            {req.employee_name?.charAt(0) ?? 'E'}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#2d1a10' }}>{req.employee_name}</Typography>
                            <Typography variant="caption" sx={{ color: '#b08878' }}>{req.employee_id}</Typography>
                          </Box>
                        </Box>
                      </TableCell>
                    )}
                    <TableCell sx={{ fontWeight: 500 }}>{fmt(req.date)}</TableCell>
                    <TableCell>{req.check_in || '—'}</TableCell>
                    <TableCell>{req.check_out || '—'}</TableCell>
                    <TableCell sx={{ maxWidth: 200 }}>
                      <Typography variant="body2" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {req.reason}
                      </Typography>
                    </TableCell>
                    <TableCell><StatusChip status={req.status} /></TableCell>
                    <TableCell>{fmt(req.created_at)}</TableCell>
                    {tab === 1 && isAdmin && (
                      <TableCell>
                        {req.status === 'pending' && (
                          <Box sx={{ display: 'flex', gap: 0.5 }}>
                            <IconButton size="small" onClick={() => openAction(req, 'approved')}
                              sx={{ color: '#15803d', bgcolor: 'rgba(34,197,94,.1)', borderRadius: '8px', '&:hover': { bgcolor: 'rgba(34,197,94,.2)' } }}>
                              <CheckCircle fontSize="small" />
                            </IconButton>
                            <IconButton size="small" onClick={() => openAction(req, 'rejected')}
                              sx={{ color: '#b91c1c', bgcolor: 'rgba(239,68,68,.1)', borderRadius: '8px', '&:hover': { bgcolor: 'rgba(239,68,68,.2)' } }}>
                              <Cancel fontSize="small" />
                            </IconButton>
                          </Box>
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

      {/* ── Request Correction Dialog ── */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: '18px', border: '1px solid rgba(255,255,255,0.85)', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', boxShadow: '0 20px 60px rgba(160,80,40,.18)', overflow: 'hidden' } }}>
        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#f97316,#fb923c)' }} />
        <DialogTitle sx={{ color: '#2d1a10', fontWeight: 700, borderBottom: '1px solid rgba(180,120,80,.12)', pb: 2 }}>
          Request Attendance Correction
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField fullWidth label="Date" type="date" value={formData.date}
              onChange={e => setFormData({ ...formData, date: e.target.value })}
              InputLabelProps={{ shrink: true }} sx={FIELD_SX} />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField fullWidth label="Check In Time" type="time" value={formData.check_in}
                onChange={e => setFormData({ ...formData, check_in: e.target.value })}
                InputLabelProps={{ shrink: true }} sx={FIELD_SX} />
              <TextField fullWidth label="Check Out Time" type="time" value={formData.check_out}
                onChange={e => setFormData({ ...formData, check_out: e.target.value })}
                InputLabelProps={{ shrink: true }} sx={FIELD_SX} />
            </Box>
            <TextField fullWidth multiline rows={4} required label="Reason for Correction"
              placeholder="Describe why you need this correction…"
              value={formData.reason} onChange={e => setFormData({ ...formData, reason: e.target.value })}
              sx={FIELD_SX} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 2, borderTop: '1px solid rgba(180,120,80,.12)', gap: 1.5 }}>
          <Button onClick={() => setOpen(false)}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, color: '#9a7060' }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSubmit} disabled={busy}
            sx={{
              borderRadius: '10px', px: 4, textTransform: 'none', fontWeight: 700,
              background: 'linear-gradient(135deg,#f97316,#fb923c)',
              boxShadow: '0 4px 14px rgba(249,115,22,.35)',
              '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)' },
            }}>
            {busy ? 'Submitting...' : 'Submit Request'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Confirm Action Dialog ── */}
      <Dialog open={confirmDlg} onClose={() => !busy && setConfirmDlg(false)} maxWidth="xs" fullWidth
        PaperProps={{ sx: { borderRadius: '18px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>
        <Box sx={{ height: 5, background: action === 'approved' ? 'linear-gradient(90deg,#22c55e,#4ade80)' : 'linear-gradient(90deg,#ef4444,#f87171)' }} />
        <DialogTitle sx={{ pt: 3, pb: 1, textAlign: 'center' }}>
          <Box sx={{
            width: 56, height: 56, borderRadius: '16px', mx: 'auto', mb: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: action === 'approved' ? 'linear-gradient(135deg,#22c55e,#4ade80)' : 'linear-gradient(135deg,#ef4444,#f87171)',
            boxShadow: action === 'approved' ? '0 8px 24px rgba(34,197,94,.3)' : '0 8px 24px rgba(239,68,68,.3)',
          }}>
            {action === 'approved' ? <CheckCircle sx={{ color: '#fff', fontSize: 28 }} /> : <Cancel sx={{ color: '#fff', fontSize: 28 }} />}
          </Box>
          <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.05rem' }}>
            {action === 'approved' ? 'Approve Request?' : 'Reject Request?'}
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center', pb: 1 }}>
          <Typography variant="body2" sx={{ color: '#5a3a2a', lineHeight: 1.8 }}>
            {action === 'approved' ? 'This will approve the attendance correction for' : 'This will reject the request for'}{' '}
            <strong style={{ color: '#f97316' }}>{actionReq?.employee_name}</strong>.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1.5 }}>
          <Button fullWidth onClick={() => setConfirmDlg(false)} disabled={busy}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, color: '#9a7060', border: '1px solid rgba(180,120,80,.25)' }}>
            Cancel
          </Button>
          <Button fullWidth variant="contained" onClick={handleAction} disabled={busy}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 700,
              background: action === 'approved' ? 'linear-gradient(135deg,#22c55e,#4ade80)' : 'linear-gradient(135deg,#ef4444,#f87171)',
              boxShadow: action === 'approved' ? '0 4px 14px rgba(34,197,94,.3)' : '0 4px 14px rgba(239,68,68,.3)',
            }}>
            {busy ? 'Processing...' : action === 'approved' ? 'Yes, Approve' : 'Yes, Reject'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};