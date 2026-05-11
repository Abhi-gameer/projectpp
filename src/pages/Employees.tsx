import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, IconButton, Button, TextField,
  InputAdornment, Avatar, Menu, MenuItem, ToggleButtonGroup, ToggleButton,
  Dialog, DialogTitle, DialogContent, DialogActions, Alert, CircularProgress,
} from '@mui/material';
import {
  Search, MoreVert, Edit, PersonOff, Person, Add,
  Business, School, Psychology, PeopleAlt,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { employeeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';

function injectCSS() {
  if (document.getElementById('hrms-ob-css')) return;
  const s = document.createElement('style');
  s.id = 'hrms-ob-css';
  s.textContent = `
    @keyframes fadeUp {
      from { opacity:0; transform:translateY(12px); }
      to   { opacity:1; transform:translateY(0); }
    }
  `;
  document.head.appendChild(s);
}

const CARD_SX = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
  animation: 'fadeUp .4s both',
};

const AV_SX = {
  background: 'linear-gradient(135deg,#f97316,#fb923c)',
  color: '#fff',
  fontWeight: 700,
};

const TH = ({ label }: { label: string }) => (
  <TableCell sx={{
    color: '#7c4a1e', fontWeight: 700, fontSize: '0.76rem',
    textTransform: 'uppercase', letterSpacing: '0.06em', py: 2,
    borderBottom: '1px solid rgba(249,115,22,.15)',
    background: 'linear-gradient(135deg,rgba(249,115,22,.09),rgba(251,146,60,.04))',
    whiteSpace: 'nowrap',
  }}>{label}</TableCell>
);

interface EmpRow {
  id: number;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  position: string;
  joinDate: string;
  status: string;
  category: string;
}

export const Employees: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<EmpRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'employee' | 'intern' | 'trainee'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedEmp, setSelectedEmp] = useState<EmpRow | null>(null);

  // Edit dialog
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ first_name: '', last_name: '', email: '', position: '', join_date: '' });
  const [editLoading, setEditLoading] = useState(false);
  const [editMsg, setEditMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Global alert
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => { injectCSS(); }, []);
  useEffect(() => { fetchEmployees(); }, []);

  useEffect(() => {
    if (alert) { const t = setTimeout(() => setAlert(null), 4000); return () => clearTimeout(t); }
  }, [alert]);

  useEffect(() => {
    if (editMsg) { const t = setTimeout(() => setEditMsg(null), 4000); return () => clearTimeout(t); }
  }, [editMsg]);

  const token = () => localStorage.getItem('token') || '';

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await employeeAPI.getAll();
      const mapped: EmpRow[] = response.data.map((emp: any) => ({
        id: emp.id,
        employeeId: emp.employee_id || '',
        firstName: emp.first_name || '',
        lastName: emp.last_name || '',
        email: emp.email || '',
        department: emp.department_name || 'N/A',
        position: emp.position || '',
        joinDate: emp.join_date || '',
        status: emp.onboarding_status || emp.status || 'active',
        // use category from employee_onboarding; fallback to role
        category: (emp.category || emp.role || 'employee').toLowerCase(),
      }));
      setEmployees(mapped);
    } catch (err) {
      console.error('Failed to fetch employees:', err);
    } finally {
      setLoading(false);
    }
  };

  const isActive = (e: EmpRow) => e.status === 'active' || e.status === 'completed';

  const filtered = employees.filter(emp => {
    const cat = emp.category;
    const matchesFilter =
      filter === 'all' ||
      (filter === 'employee' && (cat === 'employee' || cat === '')) ||
      (filter === 'intern' && cat === 'intern') ||
      (filter === 'trainee' && cat === 'trainee');
    const q = searchTerm.toLowerCase();
    const matchesSearch = !q ||
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(q) ||
      emp.employeeId.toLowerCase().includes(q) ||
      emp.department.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const counts = {
    all:      employees.length,
    employee: employees.filter(e => e.category === 'employee' || e.category === '').length,
    intern:   employees.filter(e => e.category === 'intern').length,
    trainee:  employees.filter(e => e.category === 'trainee').length,
    active:   employees.filter(isActive).length,
  };

  const catChip = (cat: string) => {
    const label = cat ? cat.charAt(0).toUpperCase() + cat.slice(1) : 'Employee';
    const colors: Record<string, { bg: string; color: string }> = {
      intern:   { bg: 'rgba(139,92,246,.12)', color: '#6d28d9' },
      trainee:  { bg: 'rgba(34,197,94,.12)',  color: '#15803d' },
      employee: { bg: 'rgba(14,165,233,.12)', color: '#0369a1' },
    };
    const c = colors[cat] || colors.employee;
    return <Chip label={label} size="small" sx={{ bgcolor: c.bg, color: c.color, borderRadius: '8px', fontWeight: 700, fontSize: '.7rem' }} />;
  };

  const statusChip = (emp: EmpRow) => isActive(emp)
    ? <Chip label="Active" size="small" sx={{ bgcolor: 'rgba(34,197,94,.12)', color: '#15803d', border: '1px solid rgba(34,197,94,.3)', borderRadius: '8px', fontWeight: 600, fontSize: '.72rem' }} />
    : <Chip label="Inactive" size="small" sx={{ bgcolor: 'rgba(239,68,68,.10)', color: '#b91c1c', border: '1px solid rgba(239,68,68,.2)', borderRadius: '8px', fontWeight: 600, fontSize: '.72rem' }} />;

  const openEdit = (emp: EmpRow) => {
    setAnchorEl(null);
    setEditForm({
      first_name: emp.firstName,
      last_name: emp.lastName,
      email: emp.email,
      position: emp.position,
      join_date: emp.joinDate ? emp.joinDate.split('T')[0] : '',
    });
    setSelectedEmp(emp);
    setEditOpen(true);
  };

  const submitEdit = async () => {
    if (!selectedEmp) return;
    setEditLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/employees/${selectedEmp.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Update failed');
      setEditOpen(false);
      setAlert({ type: 'success', text: 'Employee updated successfully!' });
      fetchEmployees();
    } catch (err: any) {
      setEditMsg({ type: 'error', text: err.message });
    } finally {
      setEditLoading(false);
    }
  };

  const toggleStatus = async (emp: EmpRow) => {
    setAnchorEl(null);
    const newStatus = isActive(emp) ? 'inactive' : 'active';
    try {
      const res = await fetch(`${API_BASE}/api/employees/${emp.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Status update failed');
      setAlert({ type: 'success', text: `${emp.firstName} ${isActive(emp) ? 'deactivated' : 'activated'} successfully.` });
      fetchEmployees();
    } catch (err: any) {
      setAlert({ type: 'error', text: err.message });
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5ede8 0%, #ede0d8 40%, #f0e8e2 100%)',
      position: 'relative',
    }}>
      {/* Banner */}
      <Box sx={{
        background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
        backdropFilter: 'blur(12px)', py: 3, textAlign: 'center',
        boxShadow: '0 4px 24px rgba(249,115,22,.25)', position: 'relative', zIndex: 1,
      }}>
        <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.35rem' }}>Manage Employees</Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.82)', mt: 0.5, fontSize: '.88rem' }}>
          View and manage all staff members
        </Typography>
      </Box>

      <Box sx={{ position: 'relative', zIndex: 1, px: { xs: 2, sm: 5, md: 8 }, py: 4 }}>

        {alert && (
          <Alert severity={alert.type} onClose={() => setAlert(null)} sx={{ mb: 2, borderRadius: '12px' }}>
            {alert.text}
          </Alert>
        )}

        {/* Stat cards */}
        <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
          {([
            { label: 'Total Staff',  val: counts.all,      color: '#f97316' },
            { label: 'Employees',    val: counts.employee, color: '#0369a1' },
            { label: 'Interns',      val: counts.intern,   color: '#6d28d9' },
            { label: 'Trainees',     val: counts.trainee,  color: '#15803d' },
            { label: 'Active',       val: counts.active,   color: '#16a34a' },
          ]).map((s, i) => (
            <Paper key={s.label} elevation={0} sx={{
              ...CARD_SX, flex: '1 1 110px', p: 2.5, textAlign: 'center',
              animation: `fadeUp .4s ${i * .07}s both`, transition: 'all .2s',
              '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 12px 32px rgba(160,80,40,.14)' },
            }}>
              <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.val}</Typography>
              <Typography variant="body2" sx={{ color: '#b08878', mt: .5, fontWeight: 600 }}>{s.label}</Typography>
            </Paper>
          ))}
        </Box>

        {/* Toolbar */}
        <Paper elevation={0} sx={{ ...CARD_SX, p: 2.5, mb: 3, animationDelay: '.2s' }}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <ToggleButtonGroup value={filter} exclusive onChange={(_, v) => v && setFilter(v)} size="small"
              sx={{
                flexWrap: 'wrap', gap: .5,
                '& .MuiToggleButton-root': {
                  borderRadius: '10px !important', border: '1px solid rgba(249,115,22,.25) !important',
                  px: 2, py: .8, color: '#9a7060', fontWeight: 600, fontSize: '.82rem', textTransform: 'none',
                  '&.Mui-selected': { background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff', boxShadow: '0 3px 10px rgba(249,115,22,.3)' },
                  '&:hover': { bgcolor: 'rgba(249,115,22,.08)' },
                },
              }}>
              <ToggleButton value="all"><Business sx={{ mr: .8, fontSize: 16 }} />All ({counts.all})</ToggleButton>
              <ToggleButton value="employee"><Person sx={{ mr: .8, fontSize: 16 }} />Employees ({counts.employee})</ToggleButton>
              <ToggleButton value="intern"><School sx={{ mr: .8, fontSize: 16 }} />Interns ({counts.intern})</ToggleButton>
              <ToggleButton value="trainee"><Psychology sx={{ mr: .8, fontSize: 16 }} />Trainees ({counts.trainee})</ToggleButton>
            </ToggleButtonGroup>

            <TextField placeholder="Search by name, ID or department…" value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)} size="small"
              InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: '#b08878', fontSize: 20 }} /></InputAdornment> }}
              sx={{
                flex: 1, minWidth: 220,
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px', background: 'rgba(255,255,255,0.72)',
                  '& fieldset': { borderColor: 'rgba(180,120,80,.25)' },
                  '&:hover fieldset': { borderColor: '#f97316' },
                  '&.Mui-focused fieldset': { borderColor: '#f97316' },
                },
              }}
            />

            {(user?.role === 'admin' || user?.role === 'manager') && (
              <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/onboarding')}
                sx={{
                  borderRadius: '12px', px: 3, py: 1.2, fontWeight: 700, textTransform: 'none', flexShrink: 0,
                  background: 'linear-gradient(135deg,#f97316,#fb923c)',
                  boxShadow: '0 4px 14px rgba(249,115,22,.35)',
                  '&:hover': { background: 'linear-gradient(135deg,#ea6c0a,#f97316)', transform: 'translateY(-1px)' },
                }}>
                Add Employee
              </Button>
            )}
          </Box>
        </Paper>

        {/* Table */}
        {loading ? (
          <Paper elevation={0} sx={{ ...CARD_SX, p: 8, textAlign: 'center' }}>
            <CircularProgress sx={{ color: '#f97316' }} />
            <Typography sx={{ color: '#9a7060', mt: 2 }}>Loading employees…</Typography>
          </Paper>
        ) : filtered.length === 0 ? (
          <Paper elevation={0} sx={{ ...CARD_SX, p: 8, textAlign: 'center' }}>
            <PeopleAlt sx={{ fontSize: 48, color: 'rgba(180,120,80,.3)', mb: 2 }} />
            <Typography sx={{ color: '#9a7060', fontSize: '1.05rem', fontWeight: 600 }}>
              No {filter !== 'all' ? filter + 's' : 'employees'} found
            </Typography>
            <Typography variant="body2" sx={{ color: '#b08878', mt: 0.5 }}>
              Try adjusting your filters or search term
            </Typography>
          </Paper>
        ) : (
          <Paper elevation={0} sx={{ ...CARD_SX, overflow: 'hidden' }}>
            <Box sx={{ px: 3, py: 2, borderBottom: '1px solid rgba(180,120,80,.10)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography sx={{ color: '#5a3a2a', fontWeight: 700, fontSize: '.95rem' }}>
                {filtered.length} {filter !== 'all' ? filter + (filtered.length !== 1 ? 's' : '') : 'staff members'}
              </Typography>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 600 }}>{counts.active} active</Typography>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TH label="Employee" /><TH label="ID" /><TH label="Category" />
                    <TH label="Department" /><TH label="Position" /><TH label="Join Date" />
                    <TH label="Status" /><TH label="Actions" />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.map((emp, idx) => (
                    <TableRow key={emp.id} hover sx={{
                      '&:hover': { background: 'rgba(249,115,22,.04)' },
                      '& td': { borderBottom: '1px solid rgba(180,120,80,.08)', color: '#5a3a2a' },
                      animation: `fadeUp .35s ${idx * 0.04}s both`,
                    }}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar sx={{ ...AV_SX, mr: 1.8, width: 36, height: 36, fontSize: '.85rem' }}>
                            {(emp.firstName || '?').charAt(0).toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" sx={{ color: '#2d1a10', fontWeight: 700, lineHeight: 1.2 }}>
                              {emp.firstName} {emp.lastName}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#b08878' }}>{emp.email}</Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: '#9a7060', fontFamily: 'monospace', fontSize: '.82rem', fontWeight: 600 }}>
                          {emp.employeeId}
                        </Typography>
                      </TableCell>
                      <TableCell>{catChip(emp.category)}</TableCell>
                      <TableCell><Typography variant="body2">{emp.department}</Typography></TableCell>
                      <TableCell><Typography variant="body2">{emp.position || 'N/A'}</Typography></TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {emp.joinDate ? new Date(emp.joinDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>{statusChip(emp)}</TableCell>
                      <TableCell>
                        <IconButton size="small"
                          onClick={e => { setAnchorEl(e.currentTarget); setSelectedEmp(emp); }}
                          sx={{ color: '#b08878', '&:hover': { bgcolor: 'rgba(249,115,22,.10)', color: '#f97316' } }}>
                          <MoreVert fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        )}
      </Box>

      {/* Actions menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)}
        onClose={() => { setAnchorEl(null); setSelectedEmp(null); }}
        PaperProps={{ sx: { borderRadius: '14px', border: '1px solid rgba(255,255,255,0.85)', background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)', boxShadow: '0 8px 32px rgba(160,80,40,.15)', minWidth: 180, p: 0.5 } }}>
        <MenuItem onClick={() => selectedEmp && openEdit(selectedEmp)}
          sx={{ borderRadius: '9px', mx: .5, color: '#5a3a2a', fontSize: '.88rem', fontWeight: 600, '&:hover': { bgcolor: 'rgba(249,115,22,.08)' } }}>
          <Edit sx={{ mr: 1.2, fontSize: 17, color: '#f97316' }} />Edit Employee
        </MenuItem>
        <MenuItem onClick={() => selectedEmp && toggleStatus(selectedEmp)}
          sx={{ borderRadius: '9px', mx: .5, color: '#5a3a2a', fontSize: '.88rem', fontWeight: 600, '&:hover': { bgcolor: 'rgba(239,68,68,.06)' } }}>
          {selectedEmp && isActive(selectedEmp)
            ? <><PersonOff sx={{ mr: 1.2, fontSize: 17, color: '#ef4444' }} />Deactivate</>
            : <><Person sx={{ mr: 1.2, fontSize: 17, color: '#22c55e' }} />Activate</>}
        </MenuItem>
      </Menu>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onClose={() => !editLoading && setEditOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: '20px', background: 'rgba(255,255,255,.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>
        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#f97316,#fb923c,#fbbf24)' }} />
        <DialogTitle sx={{ pt: 3, pb: 1.5, color: '#2d1a10', fontWeight: 800 }}>
          Edit Employee
          {selectedEmp && (
            <Typography variant="caption" sx={{ display: 'block', color: '#b08878', fontWeight: 500, mt: .3 }}>
              {selectedEmp.employeeId} — {selectedEmp.firstName} {selectedEmp.lastName}
            </Typography>
          )}
        </DialogTitle>
        <DialogContent sx={{ px: 3.5, pb: 1 }}>
          {editMsg && (
            <Alert severity={editMsg.type} sx={{ mb: 2, borderRadius: '10px' }}>{editMsg.text}</Alert>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField label="First Name" fullWidth size="small" value={editForm.first_name}
                onChange={e => setEditForm(f => ({ ...f, first_name: e.target.value }))}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }} />
              <TextField label="Last Name" fullWidth size="small" value={editForm.last_name}
                onChange={e => setEditForm(f => ({ ...f, last_name: e.target.value }))}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }} />
            </Box>
            <TextField label="Email" fullWidth size="small" type="email" value={editForm.email}
              onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }} />
            <TextField label="Position" fullWidth size="small" value={editForm.position}
              onChange={e => setEditForm(f => ({ ...f, position: e.target.value }))}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }} />
            <TextField label="Join Date" fullWidth size="small" type="date" value={editForm.join_date}
              onChange={e => setEditForm(f => ({ ...f, join_date: e.target.value }))}
              InputLabelProps={{ shrink: true }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3.5, pb: 3, pt: 2, gap: 1.5 }}>
          <Button onClick={() => setEditOpen(false)} disabled={editLoading}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, color: '#9a7060', border: '1px solid rgba(180,120,80,.25)', px: 3 }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={submitEdit} disabled={editLoading}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 4,
              background: 'linear-gradient(135deg,#f97316,#fb923c)',
              '&:hover': { background: 'linear-gradient(135deg,#ea6c0a,#f97316)' } }}>
            {editLoading ? <CircularProgress size={18} sx={{ color: '#fff' }} /> : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};