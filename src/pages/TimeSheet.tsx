// src/pages/TimeSheet.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Box, Typography, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, Avatar,
  IconButton, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, Alert, TextField, InputAdornment, Divider,
  Select, MenuItem, FormControl, Tabs, Tab, CircularProgress,
} from '@mui/material';
import {
  CheckCircle, Cancel, Search, AccessTime, EventBusy,
  Notes, ChevronLeft, ChevronRight, Visibility,
  Assessment, Assignment,
} from '@mui/icons-material';

const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3001';

function injectCSS() {
  if (document.getElementById('hrms-ts-css')) return;
  const s = document.createElement('style');
  s.id = 'hrms-ts-css';
  s.textContent = `
    @keyframes fadeUp {
      from { opacity:0; transform:translateY(12px); }
      to   { opacity:1; transform:translateY(0); }
    }
  `;
  document.head.appendChild(s);
}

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

const CATS = ['All', 'Employee', 'Intern', 'Trainee'];
const RPP  = 8;

function calcHrs(login: string, logout: string) {
  if (!login || !logout) return '—';
  const [lh, lm] = login.split(':').map(Number);
  const [oh, om] = logout.split(':').map(Number);
  const m = (oh * 60 + om) - (lh * 60 + lm);
  return m <= 0 ? '0h 0m' : `${Math.floor(m / 60)}h ${m % 60}m`;
}

function fDate(d: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

const statusColor = (s: string) => s === 'approved' ? '#15803d' : s === 'rejected' ? '#b91c1c' : '#c2410c';
const statusBg    = (s: string) => s === 'approved' ? 'rgba(34,197,94,.12)' : s === 'rejected' ? 'rgba(239,68,68,.12)' : 'rgba(249,115,22,.12)';
const catColor    = (c: string) => {
  const l = (c || '').toLowerCase();
  return l === 'employee' ? '#0369a1' : l === 'intern' ? '#6d28d9' : '#15803d';
};
const catBg = (c: string) => {
  const l = (c || '').toLowerCase();
  return l === 'employee' ? 'rgba(14,165,233,.1)' : l === 'intern' ? 'rgba(139,92,246,.1)' : 'rgba(34,197,94,.1)';
};

export const TimeSheet: React.FC = () => {
  useEffect(() => { injectCSS(); }, []);
  const { token: ctxToken } = useAuth() as any;

  const [tab, setTab] = useState(0);

  // Month for report tab
  const todayMonth = new Date().toISOString().slice(0, 7);
  const [reportMonth, setReportMonth] = useState(todayMonth);

  // ── Report tab state ────────────────────────────────────────────────────────
  const [reportData, setReportData] = useState<any[]>([]);
  const [reportLoading, setReportLoading] = useState(true);
  const [rSearch, setRSearch] = useState('');
  const [rCat,    setRCat]    = useState('All');
  const [rPage,   setRPage]   = useState(1);
  const [rDlg,    setRDlg]    = useState(false);
  const [rSel,    setRSel]    = useState<any>(null);

  // ── Request tab state ───────────────────────────────────────────────────────
  const [reqs,    setReqs]    = useState<any[]>([]);
  const [reqLoading, setReqLoading] = useState(true);
  const [qSearch, setQSearch] = useState('');
  const [qCat,    setQCat]    = useState('All');
  const [qStat,   setQStat]   = useState('all');
  const [qPage,   setQPage]   = useState(1);
  const [qDlg,    setQDlg]    = useState(false);
  const [qSel,    setQSel]    = useState<any>(null);
  const [cfm,     setCfm]     = useState(false);
  const [act,     setAct]     = useState<'approved' | 'rejected' | null>(null);
  const [actR,    setActR]    = useState<any>(null);
  const [busy,    setBusy]    = useState(false);
  const [msg,     setMsg]     = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (msg) { const t = setTimeout(() => setMsg(null), 4000); return () => clearTimeout(t); }
  }, [msg]);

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

  // ── Fetch report data ───────────────────────────────────────────────────────
  const fetchReport = useCallback(async () => {
    try {
      setReportLoading(true);
      const res = await fetch(`${API_BASE}/api/attendance/all-report?month=${reportMonth}`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      if (!res.ok) throw new Error('Failed to fetch report');
      const data = await res.json();
      // Map DB fields to what the UI expects
      const mapped = data.map((r: any) => ({
        id:       r.id,
        emp_id:   r.employee_id || '',
        name:     r.employee_name || '',
        dept:     r.department_name || 'N/A',
        cat:      (r.category || 'employee').charAt(0).toUpperCase() + (r.category || 'employee').slice(1),
        date:     r.date || '',
        login:    r.check_in  || '',
        logout:   r.check_out || '',
        status:   r.status || '',
      }));
      setReportData(mapped);
    } catch (err) {
      console.error('Report fetch error:', err);
    } finally {
      setReportLoading(false);
    }
  }, [reportMonth]);

  // ── Fetch attendance requests ───────────────────────────────────────────────
  const fetchRequests = useCallback(async () => {
    try {
      setReqLoading(true);
      const res = await fetch(`${API_BASE}/api/attendance-requests`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      if (!res.ok) throw new Error('Failed to fetch requests');
      const data = await res.json();
      const mapped = data.map((r: any) => ({
        id:       r.id,
        emp_id:   r.employee_id || '',
        name:     r.employee_name || '',
        dept:     r.department_name || 'N/A',
        cat:      (r.category || 'employee').charAt(0).toUpperCase() + (r.category || 'employee').slice(1),
        date:     r.date || '',
        login:    r.check_in  ? String(r.check_in).substring(0, 5)  : '',
        logout:   r.check_out ? String(r.check_out).substring(0, 5) : '',
        reason:   r.reason || '',
        status:   r.status || 'pending',
      }));
      setReqs(mapped);
    } catch (err) {
      console.error('Request fetch error:', err);
    } finally {
      setReqLoading(false);
    }
  }, []);

  useEffect(() => { fetchReport(); }, [fetchReport, ctxToken]);
  useEffect(() => { fetchRequests(); }, [fetchRequests, ctxToken]);

  // ── Filtered / paginated lists ──────────────────────────────────────────────
  const q1 = rSearch.toLowerCase();
  const rFiltered = reportData.filter(r => {
    const mc = rCat === 'All' || r.cat === rCat;
    const mq = !q1 || [r.emp_id, r.name, r.dept, r.date].some((f: string) => (f || '').toLowerCase().includes(q1));
    return mc && mq;
  });

  const q2 = qSearch.toLowerCase();
  const qFiltered = reqs.filter(r => {
    const mc = qCat === 'All' || r.cat === qCat;
    const ms = qStat === 'all' || r.status === qStat;
    const mq = !q2 || [r.emp_id, r.name, r.dept, r.reason, r.date].some((f: string) => (f || '').toLowerCase().includes(q2));
    return mc && ms && mq;
  });

  const rTotal = Math.max(1, Math.ceil(rFiltered.length / RPP));
  const qTotal = Math.max(1, Math.ceil(qFiltered.length / RPP));
  const rRows  = rFiltered.slice((rPage - 1) * RPP, rPage * RPP);
  const qRows  = qFiltered.slice((qPage - 1) * RPP, qPage * RPP);

  const pendingCnt = reqs.filter(r => r.status === 'pending').length;

  const rCnts: Record<string, number> = {
    All:      reportData.length,
    Employee: reportData.filter(r => r.cat === 'Employee').length,
    Intern:   reportData.filter(r => r.cat === 'Intern').length,
    Trainee:  reportData.filter(r => r.cat === 'Trainee').length,
  };
  const qCnts = {
    pending:  reqs.filter(r => r.status === 'pending').length,
    approved: reqs.filter(r => r.status === 'approved').length,
    rejected: reqs.filter(r => r.status === 'rejected').length,
  };

  const openAct = (req: any, a: 'approved' | 'rejected') => { setActR(req); setAct(a); setCfm(true); };

  const doAction = async () => {
    if (!actR || !act) return;
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/api/attendance-requests/${actR.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ status: act }),
      });
      if (!res.ok) throw new Error('Update failed');
      // Optimistic update
      setReqs(prev => prev.map(r => r.id === actR.id ? { ...r, status: act } : r));
      setMsg({ type: act === 'approved' ? 'success' : 'error', text: `Request ${act} for ${actR.name}` });
      setCfm(false);
      setQDlg(false);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const SEL_SX = {
    minWidth: 130, borderRadius: '12px', fontSize: '.88rem', bgcolor: 'rgba(255,255,255,.85)',
    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(180,120,80,.3)' },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#f97316' },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#f97316', borderWidth: 2 },
  };

  const TF_SX = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px', fontSize: '.88rem', bgcolor: 'rgba(255,255,255,.85)',
      '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
      '&:hover fieldset': { borderColor: '#f97316' },
      '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: 2 },
    },
  };

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5ede8 0%, #ede0d8 40%, #f0e8e2 100%)' }}>

      {/* Banner */}
      <Box sx={{
        background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
        backdropFilter: 'blur(12px)', py: 3, textAlign: 'center',
        boxShadow: '0 4px 24px rgba(249,115,22,.25)',
      }}>
        <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.35rem' }}>Time Sheet</Typography>
        <Typography sx={{ color: 'rgba(255,255,255,.82)', mt: .5, fontSize: '.88rem' }}>
          Attendance reports and correction request management
        </Typography>
      </Box>

      <Box sx={{ px: { xs: 2, sm: 5, md: 8 }, pt: 3, pb: 4 }}>

        {msg && (
          <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 3, borderRadius: '12px', bgcolor: 'rgba(255,255,255,.75)' }}>
            {msg.text}
          </Alert>
        )}

        {/* Tab bar */}
        <Paper elevation={0} sx={{ ...CARD_SX, mb: 3, overflow: 'hidden' }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)}
            TabIndicatorProps={{ style: { background: 'linear-gradient(90deg,#f97316,#fb923c)', height: 3, borderRadius: 2 } }}
            sx={{ px: 2, '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, color: '#9a7060', minHeight: 52, '&.Mui-selected': { color: '#f97316', fontWeight: 700 } } }}>
            <Tab icon={<Assessment sx={{ fontSize: 18 }} />} iconPosition="start" label="Timesheet Report" />
            <Tab iconPosition="start" label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Assignment sx={{ fontSize: 18 }} />
                Timesheet Request
                {pendingCnt > 0 && (
                  <Box sx={{ width: 20, height: 20, borderRadius: '50%', bgcolor: '#f97316', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography sx={{ fontSize: '.62rem', color: '#fff', fontWeight: 800, lineHeight: 1 }}>{pendingCnt}</Typography>
                  </Box>
                )}
              </Box>
            } />
          </Tabs>
        </Paper>

        {/* ── REPORT TAB ── */}
        {tab === 0 && (
          <Box>
            {/* Month picker */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
              <TextField size="small" type="month" value={reportMonth} label="Month"
                onChange={e => { setReportMonth(e.target.value); setRPage(1); }}
                InputLabelProps={{ shrink: true }}
                sx={{ minWidth: 180, ...TF_SX }} />
            </Box>

            {/* category cards */}
            <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
              {CATS.map((c, i) => (
                <Paper key={c} elevation={0} onClick={() => { setRCat(c); setRPage(1); }}
                  sx={{ ...CARD_SX, flex: '1 1 110px', p: 2, textAlign: 'center', cursor: 'pointer',
                    animation: `fadeUp .4s ${i * .06}s both`,
                    outline: rCat === c ? '2.5px solid #f97316' : '2.5px solid transparent', transition: 'all .2s',
                    '&:hover': { transform: 'translateY(-3px)' } }}>
                  <Typography sx={{ fontSize: '1.8rem', fontWeight: 800, color: '#f97316', lineHeight: 1 }}>{rCnts[c]}</Typography>
                  <Typography variant="body2" sx={{ color: '#b08878', mt: .4, fontWeight: 600, fontSize: '.8rem' }}>
                    {c === 'All' ? 'All Records' : `${c}s`}
                  </Typography>
                  {rCat === c && <Box sx={{ height: 3, borderRadius: 2, bgcolor: '#f97316', mt: .8, mx: 'auto', width: 24 }} />}
                </Paper>
              ))}
            </Box>

            <Paper elevation={0} sx={{ ...CARD_SX, overflow: 'hidden' }}>
              {/* toolbar */}
              <Box sx={{ px: 3, py: 2.5, borderBottom: '1px solid rgba(180,120,80,.12)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Box>
                  <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1rem' }}>Attendance Records</Typography>
                  <Typography variant="caption" sx={{ color: '#b08878' }}>{rFiltered.length} records</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                  <TextField size="small" placeholder="Search" value={rSearch}
                    onChange={e => { setRSearch(e.target.value); setRPage(1); }}
                    InputProps={{ startAdornment: <Search sx={{ color: '#b08878', fontSize: 18, mr: .5 }} /> }}
                    sx={{ minWidth: 200, ...TF_SX }} />
                  <FormControl size="small">
                    <Select value={rCat} onChange={e => { setRCat(e.target.value); setRPage(1); }} sx={SEL_SX}>
                      {CATS.map(c => <MenuItem key={c} value={c}>{c === 'All' ? 'All Categories' : `${c}s`}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              {reportLoading ? (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <CircularProgress sx={{ color: '#f97316' }} />
                  <Typography sx={{ color: '#b08878', mt: 1.5, fontWeight: 600 }}>Loading records…</Typography>
                </Box>
              ) : (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TH label="S.No" /><TH label="Employee" /><TH label="Emp ID" /><TH label="Department" />
                        <TH label="Category" /><TH label="Date" /><TH label="Login" /><TH label="Logout" />
                        <TH label="Hours" /><TH label="View" />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {rRows.length === 0
                        ? <TableRow><TableCell colSpan={10} sx={{ textAlign: 'center', py: 6 }}>
                            <EventBusy sx={{ fontSize: 40, color: 'rgba(180,120,80,.25)', display: 'block', mx: 'auto', mb: 1 }} />
                            <Typography sx={{ color: '#b08878' }}>No records found for this month</Typography>
                          </TableCell></TableRow>
                        : rRows.map((r, i) => (
                          <TableRow key={r.id} hover sx={{ '&:hover': { background: 'rgba(249,115,22,.04)' }, '& td': { borderBottom: '1px solid rgba(180,120,80,.08)', py: 1.6 } }}>
                            <TableCell><Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700 }}>{(rPage - 1) * RPP + i + 1}</Typography></TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Avatar sx={{ width: 30, height: 30, fontSize: '.75rem', fontWeight: 800, background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff' }}>
                                  {(r.name || '?').charAt(0)}
                                </Avatar>
                                <Typography variant="body2" sx={{ color: '#2d1a10', fontWeight: 700 }}>{r.name}</Typography>
                              </Box>
                            </TableCell>
                            <TableCell><Chip label={r.emp_id || '—'} size="small" sx={{ bgcolor: 'rgba(249,115,22,.1)', color: '#c2410c', borderRadius: '8px', fontWeight: 700, fontSize: '.7rem' }} /></TableCell>
                            <TableCell><Typography variant="body2" sx={{ color: '#5a3a2a', fontWeight: 600 }}>{r.dept}</Typography></TableCell>
                            <TableCell><Chip label={r.cat} size="small" sx={{ bgcolor: catBg(r.cat), color: catColor(r.cat), borderRadius: '8px', fontWeight: 700, fontSize: '.7rem' }} /></TableCell>
                            <TableCell sx={{ color: '#5a3a2a', fontWeight: 600, whiteSpace: 'nowrap' }}>{fDate(r.date)}</TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: .5 }}>
                                <AccessTime sx={{ fontSize: 13, color: '#16a34a' }} />
                                <Typography variant="body2" sx={{ color: '#16a34a', fontWeight: 700 }}>{r.login || '—'}</Typography>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: .5 }}>
                                <AccessTime sx={{ fontSize: 13, color: '#dc2626' }} />
                                <Typography variant="body2" sx={{ color: '#dc2626', fontWeight: 700 }}>{r.logout || '—'}</Typography>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Chip label={r.login && r.logout ? calcHrs(r.login, r.logout) : '—'} size="small"
                                sx={{ bgcolor: 'rgba(14,165,233,.1)', color: '#0369a1', borderRadius: '8px', fontWeight: 700, fontSize: '.7rem' }} />
                            </TableCell>
                            <TableCell>
                              <IconButton size="small" onClick={() => { setRSel(r); setRDlg(true); }}
                                sx={{ bgcolor: 'rgba(249,115,22,.08)', color: '#f97316', borderRadius: '8px', '&:hover': { bgcolor: 'rgba(249,115,22,.2)' } }}>
                                <Visibility fontSize="small" />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))
                      }
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {/* pagination */}
              {!reportLoading && (
                <Box sx={{ px: 3, py: 2, borderTop: '1px solid rgba(180,120,80,.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                  <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 600 }}>
                    Showing {rFiltered.length === 0 ? 0 : (rPage - 1) * RPP + 1}–{Math.min(rPage * RPP, rFiltered.length)} of {rFiltered.length}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton size="small" disabled={rPage === 1} onClick={() => setRPage(p => p - 1)}
                      sx={{ borderRadius: '9px', border: '1px solid rgba(249,115,22,.2)', color: rPage === 1 ? '#d4b0a0' : '#f97316', '&.Mui-disabled': { opacity: .4 } }}>
                      <ChevronLeft fontSize="small" />
                    </IconButton>
                    {Array.from({ length: Math.min(rTotal, 7) }, (_, i) => i + 1).map(p => (
                      <IconButton key={p} size="small" onClick={() => setRPage(p)}
                        sx={{ borderRadius: '9px', width: 30, height: 30, fontSize: '.8rem', fontWeight: 700,
                          background: rPage === p ? 'linear-gradient(135deg,#f97316,#fb923c)' : 'transparent',
                          color: rPage === p ? '#fff' : '#9a7060', border: rPage === p ? 'none' : '1px solid rgba(180,120,80,.2)' }}>
                        {p}
                      </IconButton>
                    ))}
                    <IconButton size="small" disabled={rPage === rTotal} onClick={() => setRPage(p => p + 1)}
                      sx={{ borderRadius: '9px', border: '1px solid rgba(249,115,22,.2)', color: rPage === rTotal ? '#d4b0a0' : '#f97316', '&.Mui-disabled': { opacity: .4 } }}>
                      <ChevronRight fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              )}
            </Paper>
          </Box>
        )}

        {/* ── REQUEST TAB ── */}
        {tab === 1 && (
          <Box>
            {/* status cards */}
            <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
              {[
                { key: 'all',      label: 'Total',    val: reqs.length,    color: '#f97316' },
                { key: 'pending',  label: 'Pending',  val: qCnts.pending,  color: '#f97316' },
                { key: 'approved', label: 'Approved', val: qCnts.approved, color: '#16a34a' },
                { key: 'rejected', label: 'Rejected', val: qCnts.rejected, color: '#dc2626' },
              ].map((s, i) => (
                <Paper key={s.key} elevation={0} onClick={() => { setQStat(s.key); setQPage(1); }}
                  sx={{ ...CARD_SX, flex: '1 1 110px', p: 2, textAlign: 'center', cursor: 'pointer',
                    animation: `fadeUp .4s ${i * .06}s both`,
                    outline: qStat === s.key ? `2.5px solid ${s.color}` : '2.5px solid transparent', transition: 'all .2s',
                    '&:hover': { transform: 'translateY(-3px)' } }}>
                  <Typography sx={{ fontSize: '1.8rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.val}</Typography>
                  <Typography variant="body2" sx={{ color: '#b08878', mt: .4, fontWeight: 600, fontSize: '.8rem' }}>{s.label}</Typography>
                  {qStat === s.key && <Box sx={{ height: 3, borderRadius: 2, bgcolor: s.color, mt: .8, mx: 'auto', width: 24 }} />}
                </Paper>
              ))}
            </Box>

            <Paper elevation={0} sx={{ ...CARD_SX, overflow: 'hidden' }}>
              {/* toolbar */}
              <Box sx={{ px: 3, py: 2.5, borderBottom: '1px solid rgba(180,120,80,.12)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Box>
                  <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1rem' }}>Correction Requests</Typography>
                  <Typography variant="caption" sx={{ color: '#b08878' }}>{qFiltered.length} requests</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                  <TextField size="small" placeholder="Search" value={qSearch}
                    onChange={e => { setQSearch(e.target.value); setQPage(1); }}
                    InputProps={{ startAdornment: <Search sx={{ color: '#b08878', fontSize: 18, mr: .5 }} /> }}
                    sx={{ minWidth: 200, ...TF_SX }} />
                  <FormControl size="small">
                    <Select value={qCat} onChange={e => { setQCat(e.target.value); setQPage(1); }} sx={SEL_SX}>
                      {CATS.map(c => <MenuItem key={c} value={c}>{c === 'All' ? 'All Categories' : `${c}s`}</MenuItem>)}
                    </Select>
                  </FormControl>
                  <FormControl size="small">
                    <Select value={qStat} onChange={e => { setQStat(e.target.value); setQPage(1); }} sx={SEL_SX}>
                      <MenuItem value="all">All Status</MenuItem>
                      <MenuItem value="pending">Pending</MenuItem>
                      <MenuItem value="approved">Approved</MenuItem>
                      <MenuItem value="rejected">Rejected</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              {reqLoading ? (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <CircularProgress sx={{ color: '#f97316' }} />
                  <Typography sx={{ color: '#b08878', mt: 1.5, fontWeight: 600 }}>Loading requests…</Typography>
                </Box>
              ) : (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TH label="S.No" /><TH label="Employee" /><TH label="Emp ID" /><TH label="Department" />
                        <TH label="Category" /><TH label="Date" /><TH label="Login" /><TH label="Logout" />
                        <TH label="Reason" /><TH label="Status" /><TH label="Action" />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {qRows.length === 0
                        ? <TableRow><TableCell colSpan={11} sx={{ textAlign: 'center', py: 6 }}>
                            <EventBusy sx={{ fontSize: 40, color: 'rgba(180,120,80,.25)', display: 'block', mx: 'auto', mb: 1 }} />
                            <Typography sx={{ color: '#b08878' }}>No requests found</Typography>
                          </TableCell></TableRow>
                        : qRows.map((r, i) => (
                          <TableRow key={r.id} hover sx={{ '&:hover': { background: 'rgba(249,115,22,.04)' }, '& td': { borderBottom: '1px solid rgba(180,120,80,.08)', py: 1.6 } }}>
                            <TableCell><Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700 }}>{(qPage - 1) * RPP + i + 1}</Typography></TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Avatar sx={{ width: 30, height: 30, fontSize: '.75rem', fontWeight: 800, background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff' }}>
                                  {(r.name || '?').charAt(0)}
                                </Avatar>
                                <Typography variant="body2" sx={{ color: '#2d1a10', fontWeight: 700 }}>{r.name}</Typography>
                              </Box>
                            </TableCell>
                            <TableCell><Chip label={r.emp_id || '—'} size="small" sx={{ bgcolor: 'rgba(249,115,22,.1)', color: '#c2410c', borderRadius: '8px', fontWeight: 700, fontSize: '.7rem' }} /></TableCell>
                            <TableCell><Typography variant="body2" sx={{ color: '#5a3a2a', fontWeight: 600 }}>{r.dept}</Typography></TableCell>
                            <TableCell><Chip label={r.cat} size="small" sx={{ bgcolor: catBg(r.cat), color: catColor(r.cat), borderRadius: '8px', fontWeight: 700, fontSize: '.7rem' }} /></TableCell>
                            <TableCell sx={{ color: '#5a3a2a', fontWeight: 600, whiteSpace: 'nowrap' }}>{fDate(r.date)}</TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: .5 }}>
                                <AccessTime sx={{ fontSize: 13, color: '#16a34a' }} />
                                <Typography variant="body2" sx={{ color: '#16a34a', fontWeight: 700 }}>{r.login || '—'}</Typography>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: .5 }}>
                                <AccessTime sx={{ fontSize: 13, color: '#dc2626' }} />
                                <Typography variant="body2" sx={{ color: '#dc2626', fontWeight: 700 }}>{r.logout || '—'}</Typography>
                              </Box>
                            </TableCell>
                            <TableCell sx={{ maxWidth: 160 }}>
                              <Typography variant="body2" sx={{ color: '#9a7060', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 150 }}>{r.reason}</Typography>
                            </TableCell>
                            <TableCell>
                              <Chip label={r.status.charAt(0).toUpperCase() + r.status.slice(1)} size="small"
                                sx={{ bgcolor: statusBg(r.status), color: statusColor(r.status), borderRadius: '8px', fontWeight: 700, fontSize: '.7rem' }} />
                            </TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', gap: .5, alignItems: 'center' }}>
                                <IconButton size="small" onClick={() => { setQSel(r); setQDlg(true); }}
                                  sx={{ bgcolor: 'rgba(249,115,22,.08)', color: '#f97316', borderRadius: '8px', '&:hover': { bgcolor: 'rgba(249,115,22,.2)' } }}>
                                  <Visibility fontSize="small" />
                                </IconButton>
                                {r.status === 'pending' && (
                                  <>
                                    <Button size="small" variant="contained" onClick={() => openAct(r, 'approved')}
                                      sx={{ borderRadius: '7px', textTransform: 'none', fontWeight: 700, fontSize: '.68rem', px: .9, py: .3, minWidth: 0, lineHeight: 1.6,
                                        background: 'linear-gradient(135deg,#22c55e,#16a34a)', boxShadow: 'none', '&:hover': { background: 'linear-gradient(135deg,#16a34a,#15803d)' } }}>
                                      Approve
                                    </Button>
                                    <Button size="small" variant="contained" onClick={() => openAct(r, 'rejected')}
                                      sx={{ borderRadius: '7px', textTransform: 'none', fontWeight: 700, fontSize: '.68rem', px: .9, py: .3, minWidth: 0, lineHeight: 1.6,
                                        bgcolor: '#dc2626', boxShadow: 'none', '&:hover': { bgcolor: '#b91c1c' } }}>
                                      Reject
                                    </Button>
                                  </>
                                )}
                              </Box>
                            </TableCell>
                          </TableRow>
                        ))
                      }
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {/* pagination */}
              {!reqLoading && (
                <Box sx={{ px: 3, py: 2, borderTop: '1px solid rgba(180,120,80,.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                  <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 600 }}>
                    Showing {qFiltered.length === 0 ? 0 : (qPage - 1) * RPP + 1}–{Math.min(qPage * RPP, qFiltered.length)} of {qFiltered.length}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton size="small" disabled={qPage === 1} onClick={() => setQPage(p => p - 1)}
                      sx={{ borderRadius: '9px', border: '1px solid rgba(249,115,22,.2)', color: qPage === 1 ? '#d4b0a0' : '#f97316', '&.Mui-disabled': { opacity: .4 } }}>
                      <ChevronLeft fontSize="small" />
                    </IconButton>
                    {Array.from({ length: Math.min(qTotal, 7) }, (_, i) => i + 1).map(p => (
                      <IconButton key={p} size="small" onClick={() => setQPage(p)}
                        sx={{ borderRadius: '9px', width: 30, height: 30, fontSize: '.8rem', fontWeight: 700,
                          background: qPage === p ? 'linear-gradient(135deg,#f97316,#fb923c)' : 'transparent',
                          color: qPage === p ? '#fff' : '#9a7060', border: qPage === p ? 'none' : '1px solid rgba(180,120,80,.2)' }}>
                        {p}
                      </IconButton>
                    ))}
                    <IconButton size="small" disabled={qPage === qTotal} onClick={() => setQPage(p => p + 1)}
                      sx={{ borderRadius: '9px', border: '1px solid rgba(249,115,22,.2)', color: qPage === qTotal ? '#d4b0a0' : '#f97316', '&.Mui-disabled': { opacity: .4 } }}>
                      <ChevronRight fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              )}
            </Paper>
          </Box>
        )}
      </Box>

      {/* ── Report Detail Dialog ── */}
      <Dialog open={rDlg} onClose={() => setRDlg(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: '20px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>
        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#f97316,#fb923c,#fbbf24)' }} />
        <DialogTitle sx={{ pb: 1.5, pt: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 48, height: 48, background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff', fontWeight: 800 }}>
              {(rSel?.name || '?').charAt(0)}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem' }}>{rSel?.name}</Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>{rSel?.emp_id}  {rSel?.dept}</Typography>
            </Box>
            {rSel && <Chip label={rSel.cat} size="small" sx={{ bgcolor: catBg(rSel.cat), color: catColor(rSel.cat), borderRadius: '8px', fontWeight: 700, fontSize: '.7rem' }} />}
          </Box>
        </DialogTitle>
        <DialogContent sx={{ px: 3.5, pb: 2 }}>
          <Divider sx={{ mb: 2.5, borderColor: 'rgba(180,120,80,.12)' }} />
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mb: 2 }}>
            {[
              { label: 'Date',        val: rSel && fDate(rSel.date), color: '#f97316', bg: 'rgba(249,115,22,.06)', br: 'rgba(249,115,22,.18)' },
              { label: 'Login Time',  val: rSel?.login || '—',       color: '#16a34a', bg: 'rgba(34,197,94,.06)',  br: 'rgba(34,197,94,.18)'  },
              { label: 'Logout Time', val: rSel?.logout || '—',      color: '#dc2626', bg: 'rgba(239,68,68,.06)',  br: 'rgba(239,68,68,.18)'  },
            ].map(f => (
              <Box key={f.label} sx={{ p: 2, borderRadius: '12px', bgcolor: f.bg, border: `1px solid ${f.br}` }}>
                <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>{f.label}</Typography>
                <Typography sx={{ color: f.color, fontWeight: 800 }}>{f.val}</Typography>
              </Box>
            ))}
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(14,165,233,.06)', border: '1px solid rgba(14,165,233,.18)' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>Total Hours</Typography>
              <Typography sx={{ color: '#0369a1', fontWeight: 800 }}>
                {rSel?.login && rSel?.logout ? calcHrs(rSel.login, rSel.logout) : '—'}
              </Typography>
            </Box>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(139,92,246,.06)', border: '1px solid rgba(139,92,246,.18)' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>Department</Typography>
              <Typography sx={{ color: '#6d28d9', fontWeight: 700 }}>{rSel?.dept}</Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3.5, pb: 3, borderTop: '1px solid rgba(180,120,80,.1)' }}>
          <Button onClick={() => setRDlg(false)} sx={{ borderRadius: '10px', px: 4, color: '#9a7060', textTransform: 'none', fontWeight: 600 }}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* ── Request Detail Dialog ── */}
      <Dialog open={qDlg} onClose={() => setQDlg(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: '20px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>
        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#f97316,#fb923c,#fbbf24)' }} />
        <DialogTitle sx={{ pb: 1.5, pt: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 48, height: 48, background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff', fontWeight: 800 }}>
              {(qSel?.name || '?').charAt(0)}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem' }}>{qSel?.name}</Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>{qSel?.emp_id}  {qSel?.dept}</Typography>
            </Box>
            {qSel && <Chip label={qSel.status.charAt(0).toUpperCase() + qSel.status.slice(1)} size="small"
              sx={{ bgcolor: statusBg(qSel.status), color: statusColor(qSel.status), borderRadius: '8px', fontWeight: 700, fontSize: '.7rem' }} />}
          </Box>
        </DialogTitle>
        <DialogContent sx={{ px: 3.5, pb: 1 }}>
          <Divider sx={{ mb: 2.5, borderColor: 'rgba(180,120,80,.12)' }} />
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mb: 2 }}>
            {[
              { label: 'Date',        val: qSel && fDate(qSel.date), color: '#f97316', bg: 'rgba(249,115,22,.06)', br: 'rgba(249,115,22,.18)' },
              { label: 'Login Time',  val: qSel?.login || '—',       color: '#16a34a', bg: 'rgba(34,197,94,.06)',  br: 'rgba(34,197,94,.18)'  },
              { label: 'Logout Time', val: qSel?.logout || '—',      color: '#dc2626', bg: 'rgba(239,68,68,.06)',  br: 'rgba(239,68,68,.18)'  },
            ].map(f => (
              <Box key={f.label} sx={{ p: 2, borderRadius: '12px', bgcolor: f.bg, border: `1px solid ${f.br}` }}>
                <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>{f.label}</Typography>
                <Typography sx={{ color: f.color, fontWeight: 800 }}>{f.val}</Typography>
              </Box>
            ))}
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(14,165,233,.06)', border: '1px solid rgba(14,165,233,.18)' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>Total Hours</Typography>
              <Typography sx={{ color: '#0369a1', fontWeight: 800 }}>
                {qSel?.login && qSel?.logout ? calcHrs(qSel.login, qSel.logout) : '—'}
              </Typography>
            </Box>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(139,92,246,.06)', border: '1px solid rgba(139,92,246,.18)' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>Category</Typography>
              {qSel && <Chip label={qSel.cat} size="small" sx={{ bgcolor: catBg(qSel.cat), color: catColor(qSel.cat), borderRadius: '8px', fontWeight: 700, fontSize: '.7rem' }} />}
            </Box>
          </Box>
          <Box sx={{ p: 2.5, borderRadius: '12px', bgcolor: 'rgba(255,255,255,.7)', border: '1px solid rgba(180,120,80,.15)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Notes sx={{ color: '#f97316', fontSize: 18 }} />
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em' }}>Reason</Typography>
            </Box>
            <Typography sx={{ color: '#5a3a2a', lineHeight: 1.8 }}>{qSel?.reason || '—'}</Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2, borderTop: '1px solid rgba(180,120,80,.1)', gap: 1.5 }}>
          <Button onClick={() => setQDlg(false)} sx={{ borderRadius: '10px', px: 3, color: '#9a7060', textTransform: 'none', fontWeight: 600 }}>Close</Button>
          {qSel?.status === 'pending' && (
            <>
              <Button variant="contained" startIcon={<Cancel />} onClick={() => { setQDlg(false); openAct(qSel, 'rejected'); }}
                sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 3, bgcolor: '#dc2626', '&:hover': { bgcolor: '#b91c1c' } }}>Reject</Button>
              <Button variant="contained" startIcon={<CheckCircle />} onClick={() => { setQDlg(false); openAct(qSel, 'approved'); }}
                sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 3, background: 'linear-gradient(135deg,#22c55e,#16a34a)', '&:hover': { background: 'linear-gradient(135deg,#16a34a,#15803d)' } }}>Approve</Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* ── Confirm Action Dialog ── */}
      <Dialog open={cfm} onClose={() => !busy && setCfm(false)} maxWidth="xs" fullWidth
        PaperProps={{ sx: { borderRadius: '18px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>
        <Box sx={{ height: 5, background: act === 'approved' ? 'linear-gradient(90deg,#22c55e,#16a34a)' : 'linear-gradient(90deg,#ef4444,#dc2626)' }} />
        <DialogTitle sx={{ pt: 3.5, pb: 1 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 60, height: 60, borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: act === 'approved' ? 'linear-gradient(135deg,#22c55e,#16a34a)' : 'linear-gradient(135deg,#ef4444,#dc2626)' }}>
              {act === 'approved' ? <CheckCircle sx={{ color: '#fff', fontSize: 32 }} /> : <Cancel sx={{ color: '#fff', fontSize: 32 }} />}
            </Box>
            <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem', textAlign: 'center' }}>
              {act === 'approved' ? 'Approve Request?' : 'Reject Request?'}
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ px: 3.5, pb: 1, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: '#5a3a2a', lineHeight: 1.8 }}>
            You are about to <strong style={{ color: act === 'approved' ? '#16a34a' : '#dc2626' }}>{act}</strong> the
            request from <strong style={{ color: '#f97316' }}>{actR?.name}</strong> for <strong>{actR && fDate(actR.date)}</strong>.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2.5, gap: 1.5 }}>
          <Button fullWidth onClick={() => setCfm(false)} disabled={busy}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, color: '#9a7060', border: '1px solid rgba(180,120,80,.25)' }}>Cancel</Button>
          <Button fullWidth variant="contained" onClick={doAction} disabled={busy}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700,
              background: act === 'approved' ? 'linear-gradient(135deg,#22c55e,#16a34a)' : 'linear-gradient(135deg,#ef4444,#dc2626)' }}>
            {busy ? <CircularProgress size={18} sx={{ color: '#fff' }} /> : act === 'approved' ? 'Yes, Approve' : 'Yes, Reject'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default TimeSheet;