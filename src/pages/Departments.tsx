import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Grid, Paper, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, IconButton, Chip,
  Avatar, CircularProgress, Alert, Divider, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, InputAdornment,
} from '@mui/material';
import {
  Add, Edit, Delete, Business, People, Person,
  TrendingUp, AccountTree, Visibility, Search, Close,
  Email, Phone, WorkOutline,
} from '@mui/icons-material';
import { Department } from '../types';
import { departmentAPI, employeeAPI } from '../services/api';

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
  `;
  document.head.appendChild(s);
}

const CARD_SX: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
  animation: 'fadeUp .4s both',
};

const FIELD_SX = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    background: 'rgba(255,255,255,0.72)',
    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
    '&:hover fieldset': { borderColor: '#f97316' },
    '&.Mui-focused fieldset': { borderColor: '#f97316' },
  },
  '& label.Mui-focused': { color: '#f97316' },
};

const BTN_PRIMARY: any = {
  borderRadius: '10px', textTransform: 'none', fontWeight: 700,
  background: 'linear-gradient(135deg,#f97316,#fb923c)',
  boxShadow: '0 4px 14px rgba(249,115,22,.35)',
  '&:hover': { background: 'linear-gradient(135deg,#ea6c0a,#f97316)', transform: 'translateY(-1px)', boxShadow: '0 6px 20px rgba(249,115,22,.5)' },
};

const DEPT_COLORS = [
  'linear-gradient(135deg,#f97316,#fb923c)',
  'linear-gradient(135deg,#8b5cf6,#a78bfa)',
  'linear-gradient(135deg,#06b6d4,#22d3ee)',
  'linear-gradient(135deg,#22c55e,#4ade80)',
  'linear-gradient(135deg,#ec4899,#f472b6)',
  'linear-gradient(135deg,#f59e0b,#fbbf24)',
];

const TH = ({ children }: { children: React.ReactNode }) => (
  <TableCell sx={{
    color: '#7c4a1e', fontWeight: 700, fontSize: '0.73rem',
    textTransform: 'uppercase', letterSpacing: '0.07em', py: 1.5,
    borderBottom: '1px solid rgba(249,115,22,.15)',
    background: 'linear-gradient(135deg,rgba(249,115,22,.08),rgba(251,146,60,.03))',
    whiteSpace: 'nowrap',
  }}>{children}</TableCell>
);

const statusChip = (status: string) => {
  const map: Record<string, { bg: string; color: string; label: string }> = {
    active:     { bg: 'rgba(34,197,94,.12)',  color: '#15803d', label: 'Active'    },
    inactive:   { bg: 'rgba(239,68,68,.12)',  color: '#b91c1c', label: 'Inactive'  },
    probation:  { bg: 'rgba(249,115,22,.12)', color: '#c2410c', label: 'Probation' },
    terminated: { bg: 'rgba(180,120,80,.12)', color: '#7c4a1e', label: 'Terminated'},
  };
  const m = map[status?.toLowerCase()] || map.active;
  return <Chip label={m.label} size="small" sx={{ bgcolor: m.bg, color: m.color, borderRadius: '8px', fontWeight: 700, fontSize: '.7rem' }} />;
};

export const Departments: React.FC = () => {
  const [departments,   setDepartments]   = useState<Department[]>([]);
  const [loading,       setLoading]       = useState(true);
  const [open,          setOpen]          = useState(false);
  const [editing,       setEditing]       = useState<Department | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Department | null>(null);
  const [msg,           setMsg]           = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [form,          setForm]          = useState({ name: '', description: '', headOfDepartment: '' });

  // Employee list dialog
  const [empDlg,        setEmpDlg]        = useState(false);
  const [empDlgDept,    setEmpDlgDept]    = useState<Department | null>(null);
  const [empDlgColor,   setEmpDlgColor]   = useState('');
  const [deptEmployees, setDeptEmployees] = useState<any[]>([]);
  const [empLoading,    setEmpLoading]    = useState(false);
  const [empSearch,     setEmpSearch]     = useState('');

  useEffect(() => { injectCSS(); }, []);
  useEffect(() => { fetchDepartments(); }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const response = await departmentAPI.getAll();
      const data: Department[] = response.data;
      setDepartments(Array.from(new Map(data.map(d => [d.id, d])).values()));
    } catch { setMsg({ type: 'error', text: 'Failed to load departments' }); }
    finally { setLoading(false); }
  };

  const openDlg = (dept?: Department) => {
    setEditing(dept || null);
    setForm(dept
      ? { name: dept.name, description: dept.description, headOfDepartment: dept.head_of_department || dept.headOfDepartment || '' }
      : { name: '', description: '', headOfDepartment: '' });
    setOpen(true);
  };

  const save = async () => {
    try {
      const payload = { name: form.name, description: form.description, head_of_department: form.headOfDepartment };
      editing ? await departmentAPI.update(editing.id, payload) : await departmentAPI.create(payload);
      setMsg({ type: 'success', text: editing ? 'Department updated!' : 'Department created!' });
      await fetchDepartments(); setOpen(false);
    } catch { setMsg({ type: 'error', text: 'Failed to save department' }); }
  };

  const remove = async (id: number) => {
    try {
      await departmentAPI.delete(id);
      setDepartments(p => p.filter(d => d.id !== id));
      setMsg({ type: 'success', text: 'Department deleted' });
      setDeleteConfirm(null);
    } catch { setMsg({ type: 'error', text: 'Failed to delete department' }); }
  };

  const openEmpDlg = async (dept: Department, color: string) => {
    setEmpDlgDept(dept);
    setEmpDlgColor(color);
    setEmpSearch('');
    setEmpDlg(true);
    setEmpLoading(true);
    try {
      const res = await employeeAPI.getAll({ department_id: dept.id });
      const all: any[] = res.data?.employees ?? res.data ?? [];
      const filtered = all.filter((e: any) => {
        const dId   = e.department_id ?? e.departmentId;
        const dName = (e.department ?? e.department_name ?? '').toLowerCase();
        return dId === dept.id || dName === dept.name.toLowerCase();
      });
      setDeptEmployees(filtered.length > 0 ? filtered : all);
    } catch {
      setDeptEmployees([]);
    } finally {
      setEmpLoading(false);
    }
  };

  const totalEmployees = departments.reduce((s, d) => s + (d.employee_count ?? d.employeeCount ?? 0), 0);

  const filteredEmps = deptEmployees.filter(e => {
    const q = empSearch.toLowerCase();
    return (
      (e.name ?? e.full_name ?? '').toLowerCase().includes(q) ||
      (e.email ?? '').toLowerCase().includes(q) ||
      (e.role ?? e.position ?? e.job_title ?? '').toLowerCase().includes(q) ||
      String(e.employee_id ?? e.employeeId ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg,#f5ede8 0%,#ede0d8 40%,#f0e8e2 100%)',
      position: 'relative',
      '&::before': { content: '""', position: 'absolute', top: -80, left: -80, width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle,rgba(249,115,22,.13) 0%,transparent 70%)', filter: 'blur(40px)', pointerEvents: 'none' },
      '&::after':  { content: '""', position: 'absolute', bottom: -80, right: -60, width: 360, height: 360, borderRadius: '50%', background: 'radial-gradient(circle,rgba(251,146,60,.09) 0%,transparent 70%)', filter: 'blur(48px)', pointerEvents: 'none' },
    }}>

      {/* Banner */}
      <Box sx={{ background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))', backdropFilter: 'blur(12px)', py: 3, textAlign: 'center', boxShadow: '0 4px 24px rgba(249,115,22,.25)', position: 'relative', zIndex: 1 }}>
        <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.35rem' }}>Departments</Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.82)', mt: .5, fontSize: '.88rem' }}>Manage your organisation's departments and teams</Typography>
      </Box>

      <Box sx={{ position: 'relative', zIndex: 1, px: { xs: 2, sm: 5, md: 8 }, py: 4 }}>

        {msg && <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 3, borderRadius: '12px', bgcolor: 'rgba(255,255,255,.75)', backdropFilter: 'blur(12px)' }}>{msg.text}</Alert>}

        {/* ── Stat cards — same flex layout as LeaveManagement ── */}
        <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
          {([
            { label: 'Total Departments', val: departments.length,   color: '#f97316' },
            { label: 'Total Employees',   val: totalEmployees,        color: '#f97316' },
            { label: 'Avg Team Size',     val: departments.length ? Math.round(totalEmployees / departments.length) : 0, color: '#f97316' },
            { label: 'Dept Heads',        val: departments.filter(d => d.head_of_department || d.headOfDepartment).length, color: '#16a34a' },
          ] as const).map((s, i) => (
            <Paper key={s.label} elevation={0}
              sx={{
                ...CARD_SX, flex: '1 1 130px', p: 2.5, textAlign: 'center',
                animation: `fadeUp .4s ${i * .07}s both`,
                transition: 'all .2s',
                '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 12px 32px rgba(160,80,40,.14)' },
              }}>
              <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>
                {s.val}
              </Typography>
              <Typography variant="body2" sx={{ color: '#b08878', mt: .5, fontWeight: 600 }}>
                {s.label}
              </Typography>
            </Paper>
          ))}
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
          <Button variant="contained" startIcon={<Add />} onClick={() => openDlg()} sx={{ ...BTN_PRIMARY, px: 3, py: 1.1 }}>Add Department</Button>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress sx={{ color: '#f97316' }} /></Box>
        ) : departments.length === 0 ? (
          <Paper elevation={0} sx={{ ...CARD_SX, textAlign: 'center', py: 8, px: 4 }}>
            <Business sx={{ fontSize: 64, color: 'rgba(180,120,80,.25)', mb: 2 }} />
            <Typography sx={{ color: '#9a7060', fontWeight: 600 }}>No departments yet</Typography>
            <Typography variant="body2" sx={{ color: '#b08878', mt: .5 }}>Click "Add Department" to create your first one</Typography>
          </Paper>
        ) : (
          <Grid container spacing={3} alignItems="stretch">
            {departments.map((dept, idx) => {
              const empCount = dept.employee_count ?? dept.employeeCount ?? 0;
              const head     = dept.head_of_department || dept.headOfDepartment;
              const color    = DEPT_COLORS[idx % DEPT_COLORS.length];
              return (
                <Grid item xs={12} md={6} lg={3} key={dept.id} sx={{ display: 'flex' }}>
                  <Paper elevation={0} sx={{
                    ...CARD_SX, animationDelay: `${idx * .06}s`,
                    p: 0, overflow: 'hidden', width: '100%', display: 'flex', flexDirection: 'column',
                    minHeight: 380,
                    '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 16px 40px rgba(160,80,40,.16)', border: '1px solid rgba(249,115,22,.3)', transition: 'all .25s' },
                  }}>
                    <Box sx={{ height: 5, background: color }} />

                    <Box sx={{ p: 3, flexGrow: 1 }}>
                      {/* Header */}
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2.5 }}>
                        <Avatar sx={{ mr: 2, width: 50, height: 50, borderRadius: '14px', background: color, boxShadow: '0 4px 12px rgba(160,80,40,.2)', fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>
                          {dept.name.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography sx={{ color: '#2d1a10', fontWeight: 700, fontSize: '1rem', mb: .5, lineHeight: 1.2 }}>{dept.name}</Typography>
                          <Chip
                            label={`${empCount} employee${empCount !== 1 ? 's' : ''}`}
                            size="small"
                            icon={<People sx={{ fontSize: '13px !important', color: '#c2410c !important' }} />}
                            onClick={() => openEmpDlg(dept, color)}
                            sx={{ bgcolor: 'rgba(249,115,22,.12)', color: '#c2410c', border: '1px solid rgba(249,115,22,.25)', borderRadius: '8px', fontWeight: 600, fontSize: '.72rem', cursor: 'pointer', '&:hover': { bgcolor: 'rgba(249,115,22,.22)' } }}
                          />
                        </Box>
                        <Box sx={{ display: 'flex', gap: .3, ml: 1 }}>
                          <IconButton size="small" onClick={() => openDlg(dept)} sx={{ color: '#b08878', '&:hover': { bgcolor: 'rgba(249,115,22,.10)', color: '#f97316' } }}><Edit fontSize="small" /></IconButton>
                          <IconButton size="small" onClick={() => setDeleteConfirm(dept)} sx={{ color: '#b08878', '&:hover': { bgcolor: 'rgba(239,68,68,.10)', color: '#ef4444' } }}><Delete fontSize="small" /></IconButton>
                        </Box>
                      </Box>

                      {/* Description */}
                      <Typography variant="body2" sx={{ color: '#7c5a4a', lineHeight: 1.65, mb: 2.5, height: '4.95em', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {dept.description || 'No description provided.'}
                      </Typography>

                      {/* Head */}
                      <Box sx={{ pt: 2, borderTop: '1px solid rgba(180,120,80,.12)' }}>
                        <Typography variant="caption" sx={{ color: '#b08878', textTransform: 'uppercase', letterSpacing: '.06em', fontWeight: 700 }}>Head of Department</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: .6 }}>
                          <Avatar sx={{ width: 26, height: 26, fontSize: '.7rem', background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff', fontWeight: 700 }}>{head ? head.charAt(0).toUpperCase() : '?'}</Avatar>
                          <Typography variant="body2" sx={{ color: head ? '#2d1a10' : '#c9a898', fontWeight: 600 }}>{head || 'Not assigned'}</Typography>
                        </Box>
                      </Box>
                    </Box>

                    {/* Footer */}
                    <Box sx={{ px: 3, pb: 2.5 }}>
                      {empCount > 0 && totalEmployees > 0 && (
                        <Box sx={{ mb: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: .6 }}>
                            <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 600 }}>Team share</Typography>
                            <Typography variant="caption" sx={{ color: '#f97316', fontWeight: 700 }}>{Math.round((empCount / totalEmployees) * 100)}%</Typography>
                          </Box>
                          <Box sx={{ height: 5, borderRadius: 3, bgcolor: 'rgba(180,120,80,.12)', overflow: 'hidden' }}>
                            <Box sx={{ height: '100%', borderRadius: 3, background: color, width: `${Math.round((empCount / totalEmployees) * 100)}%`, transition: 'width .8s ease' }} />
                          </Box>
                        </Box>
                      )}

                      <Button
                        fullWidth variant="outlined" startIcon={<Visibility />}
                        onClick={() => openEmpDlg(dept, color)}
                        sx={{
                          borderRadius: '10px', textTransform: 'none', fontWeight: 600,
                          borderColor: 'rgba(249,115,22,.35)', color: '#f97316', fontSize: '.82rem',
                          '&:hover': { bgcolor: 'rgba(249,115,22,.08)', borderColor: '#f97316' },
                        }}
                      >
                        View Employees{empCount > 0 ? ` (${empCount})` : ''}
                      </Button>
                    </Box>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Box>

      {/* ══ Employee List Dialog ══════════════════════════════════════════════ */}
      <Dialog open={empDlg} onClose={() => setEmpDlg(false)} maxWidth="md" fullWidth
        PaperProps={{ sx: { borderRadius: '20px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', boxShadow: '0 24px 64px rgba(160,80,40,.2)', overflow: 'hidden' } }}>

        <Box sx={{ height: 6, background: empDlgColor }} />

        <DialogTitle sx={{ pb: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 48, height: 48, borderRadius: '14px', background: empDlgColor, fontSize: '1.2rem', fontWeight: 800, color: '#fff', boxShadow: '0 4px 14px rgba(160,80,40,.2)' }}>
              {empDlgDept?.name.charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ flexGrow: 1 }}>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.2 }}>{empDlgDept?.name}</Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>{empDlgDept?.description}</Typography>
            </Box>
            <IconButton onClick={() => setEmpDlg(false)} sx={{ color: '#b08878', '&:hover': { bgcolor: 'rgba(239,68,68,.08)', color: '#ef4444' } }}><Close /></IconButton>
          </Box>

          <Box sx={{ display: 'flex', gap: 1.5, mt: 2, flexWrap: 'wrap' }}>
            <Chip
              icon={<People sx={{ fontSize: '14px !important', color: '#c2410c !important' }} />}
              label={`${empDlgDept?.employee_count ?? empDlgDept?.employeeCount ?? 0} Employees`}
              size="small"
              sx={{ bgcolor: 'rgba(249,115,22,.1)', color: '#c2410c', borderRadius: '8px', fontWeight: 700, fontSize: '.75rem' }}
            />
            {(empDlgDept?.head_of_department || empDlgDept?.headOfDepartment) && (
              <Chip
                icon={<Person sx={{ fontSize: '14px !important', color: '#7c4a1e !important' }} />}
                label={`Head: ${empDlgDept?.head_of_department || empDlgDept?.headOfDepartment}`}
                size="small"
                sx={{ bgcolor: 'rgba(180,120,80,.1)', color: '#7c4a1e', borderRadius: '8px', fontWeight: 600, fontSize: '.75rem' }}
              />
            )}
          </Box>
          <Divider sx={{ mt: 2, borderColor: 'rgba(180,120,80,.12)' }} />
        </DialogTitle>

        <DialogContent sx={{ pt: 2, px: 3 }}>
          <TextField
            fullWidth placeholder="Search by name, email, role or ID…"
            value={empSearch} onChange={e => setEmpSearch(e.target.value)}
            sx={{ ...FIELD_SX, mb: 2 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: '#b08878', fontSize: 20 }} /></InputAdornment> }}
          />

          {empLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 6, flexDirection: 'column', gap: 2 }}>
              <CircularProgress sx={{ color: '#f97316' }} />
              <Typography variant="body2" sx={{ color: '#b08878' }}>Loading employees…</Typography>
            </Box>
          ) : filteredEmps.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <People sx={{ fontSize: 56, color: 'rgba(180,120,80,.2)', mb: 1.5 }} />
              <Typography sx={{ color: '#9a7060', fontWeight: 600 }}>
                {empSearch ? 'No employees match your search' : 'No employees in this department'}
              </Typography>
              <Typography variant="body2" sx={{ color: '#b08878', mt: .5 }}>
                {empSearch ? 'Try a different keyword' : 'Assign employees to this department from Manage Employees'}
              </Typography>
            </Box>
          ) : (
            <TableContainer sx={{ borderRadius: '14px', border: '1px solid rgba(180,120,80,.1)', overflow: 'hidden' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TH>#</TH>
                    <TH>Employee</TH>
                    <TH>ID</TH>
                    <TH>Role / Position</TH>
                    <TH>Email</TH>
                    <TH>Phone</TH>
                    <TH>Status</TH>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredEmps.map((emp: any, idx: number) => {
                    const firstName = emp.first_name ?? '';
                    const lastName  = emp.last_name ?? '';
                    const fullName  = (firstName + ' ' + lastName).trim();
                    const name   = emp.name ?? emp.full_name ?? (fullName || 'Unknown');
                    const empId  = emp.employee_id ?? emp.employeeId ?? emp.id ?? '-';
                    const role   = emp.role ?? emp.position ?? emp.job_title ?? emp.designation ?? '-';
                    const email  = emp.email ?? emp.work_email ?? '-';
                    const phone  = emp.phone ?? emp.mobile ?? emp.contact_number ?? '-';
                    const status = emp.status ?? emp.employment_status ?? 'active';

                    return (
                      <TableRow key={emp.id ?? idx} hover sx={{
                        '&:hover': { background: 'rgba(249,115,22,.04)' },
                        '& td': { borderBottom: '1px solid rgba(180,120,80,.08)', color: '#5a3a2a' },
                        animation: `fadeUp .3s ${idx * .03}s both`,
                      }}>
                        <TableCell><Typography variant="body2" sx={{ color: '#b08878', fontWeight: 600 }}>{idx + 1}</Typography></TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ width: 36, height: 36, fontSize: '.8rem', fontWeight: 700, background: empDlgColor, color: '#fff' }}>
                              {name.charAt(0).toUpperCase()}
                            </Avatar>
                            <Typography variant="body2" sx={{ color: '#2d1a10', fontWeight: 700 }}>{name}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell><Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#f97316', fontWeight: 600, fontSize: '.8rem' }}>{empId}</Typography></TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: .7 }}>
                            <WorkOutline sx={{ fontSize: 14, color: '#b08878' }} />
                            <Typography variant="body2">{role}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: .7 }}>
                            <Email sx={{ fontSize: 13, color: '#b08878' }} />
                            <Typography variant="body2" sx={{ fontSize: '.8rem' }}>{email}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: .7 }}>
                            <Phone sx={{ fontSize: 13, color: '#b08878' }} />
                            <Typography variant="body2" sx={{ fontSize: '.8rem' }}>{phone}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{statusChip(status)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, pt: 2, borderTop: '1px solid rgba(180,120,80,.12)', justifyContent: 'space-between' }}>
          <Typography variant="body2" sx={{ color: '#b08878' }}>
            {filteredEmps.length} of {deptEmployees.length} employee{deptEmployees.length !== 1 ? 's' : ''}
            {empSearch ? ` matching "${empSearch}"` : ''}
          </Typography>
          <Button onClick={() => setEmpDlg(false)} sx={{ borderRadius: '10px', px: 3, color: '#9a7060', textTransform: 'none', fontWeight: 600 }}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* ══ Add / Edit Dialog ════════════════════════════════════════════════ */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: '18px', border: '1px solid rgba(255,255,255,0.85)', background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(24px)', boxShadow: '0 20px 60px rgba(160,80,40,.18)' } }}>
        <DialogTitle sx={{ color: '#2d1a10', fontWeight: 700, borderBottom: '1px solid rgba(180,120,80,.12)', pb: 2 }}>
          {editing ? 'Edit Department' : 'Add New Department'}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12}><TextField fullWidth label="Department Name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Engineering" sx={FIELD_SX} /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Description" multiline rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Brief description of this department's responsibilities…" sx={FIELD_SX} /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Head of Department" value={form.headOfDepartment} onChange={e => setForm(p => ({ ...p, headOfDepartment: e.target.value }))} placeholder="Full name of the department head" sx={FIELD_SX} /></Grid>
          </Grid>
          {form.name && (
            <Box sx={{ mt: 2.5, p: 2, borderRadius: '12px', bgcolor: 'rgba(249,115,22,.06)', border: '1px solid rgba(249,115,22,.15)', display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ width: 40, height: 40, borderRadius: '10px', background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff', fontWeight: 800, fontSize: '1rem' }}>{form.name.charAt(0).toUpperCase()}</Avatar>
              <Box>
                <Typography sx={{ color: '#2d1a10', fontWeight: 700 }}>{form.name}</Typography>
                {form.headOfDepartment && <Typography variant="caption" sx={{ color: '#9a7060' }}>Head: {form.headOfDepartment}</Typography>}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 2, borderTop: '1px solid rgba(180,120,80,.12)' }}>
          <Button onClick={() => setOpen(false)} sx={{ borderRadius: '10px', px: 3, color: '#9a7060', textTransform: 'none' }}>Cancel</Button>
          <Button onClick={save} variant="contained" disabled={!form.name || !form.description} sx={{ ...BTN_PRIMARY, px: 4 }}>{editing ? 'Update Department' : 'Create Department'}</Button>
        </DialogActions>
      </Dialog>

      {/* ══ Delete Confirm Dialog ════════════════════════════════════════════ */}
      <Dialog open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} maxWidth="xs" fullWidth
        PaperProps={{ sx: { borderRadius: '18px', border: '1px solid rgba(255,255,255,0.85)', background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(24px)', boxShadow: '0 20px 60px rgba(160,80,40,.18)' } }}>
        <DialogTitle sx={{ color: '#2d1a10', fontWeight: 700, borderBottom: '1px solid rgba(180,120,80,.12)', pb: 2 }}>Delete Department</DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Typography sx={{ color: '#5a3a2a' }}>Are you sure you want to delete <strong>{deleteConfirm?.name}</strong>?</Typography>
          {(deleteConfirm?.employee_count ?? deleteConfirm?.employeeCount ?? 0) > 0 && (
            <Box sx={{ mt: 1.5, p: 2, borderRadius: '10px', bgcolor: 'rgba(239,68,68,.06)', border: '1px solid rgba(239,68,68,.2)' }}>
              <Typography variant="body2" sx={{ color: '#b91c1c', fontWeight: 600 }}>⚠ This department has {deleteConfirm?.employee_count ?? deleteConfirm?.employeeCount} employee(s) assigned to it.</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 2, borderTop: '1px solid rgba(180,120,80,.12)' }}>
          <Button onClick={() => setDeleteConfirm(null)} sx={{ borderRadius: '10px', px: 3, color: '#9a7060', textTransform: 'none' }}>Cancel</Button>
          <Button onClick={() => remove(deleteConfirm!.id)} variant="contained"
            sx={{ borderRadius: '10px', px: 4, textTransform: 'none', fontWeight: 700, bgcolor: '#ef4444', boxShadow: '0 4px 14px rgba(239,68,68,.3)', '&:hover': { bgcolor: '#dc2626', transform: 'translateY(-1px)' } }}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};