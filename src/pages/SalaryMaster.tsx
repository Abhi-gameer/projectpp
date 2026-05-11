import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Grid, Avatar, Chip,
  InputAdornment, Divider, Paper, Alert, IconButton, Tooltip,
  MenuItem, Autocomplete,
} from '@mui/material';
import { Edit, AttachMoney, TrendingUp, Person, Add, Delete, Search } from '@mui/icons-material';

function injectCSS() {
  if (document.getElementById('hrms-sm-css')) return;
  const s = document.createElement('style');
  s.id = 'hrms-sm-css';
  s.textContent = `
    @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  `;
  document.head.appendChild(s);
}

// ── Mock salary data — always visible ────────────────────────────────────────
const MOCK_EMPLOYEES: any[] = [
  { id:1,  employee_id:'EMP001', first_name:'Ravi',      last_name:'Kumar',     department_name:'Information Technology', position:'Software Engineer',         salary:55000,  basic_salary:35000, hra:8000,  transport_allowance:2000, medical_allowance:1500, special_allowance:3500, pf_deduction:2100, tax_deduction:1800, other_deductions:0,    status:'active'   },
  { id:2,  employee_id:'EMP004', first_name:'Sneha',     last_name:'Reddy',     department_name:'Finance',                position:'Finance Executive',         salary:48000,  basic_salary:30000, hra:7000,  transport_allowance:1500, medical_allowance:1000, special_allowance:2500, pf_deduction:1800, tax_deduction:1200, other_deductions:0,    status:'active'   },
  { id:3,  employee_id:'EMP005', first_name:'Suresh',    last_name:'Babu',      department_name:'Human Resources',        position:'HR Executive',             salary:42000,  basic_salary:27000, hra:6000,  transport_allowance:1500, medical_allowance:1000, special_allowance:2000, pf_deduction:1620, tax_deduction:980,  other_deductions:0,    status:'active'   },
  { id:4,  employee_id:'EMP006', first_name:'Anitha',    last_name:'Krishnan',  department_name:'Information Technology', position:'Frontend Developer',        salary:52000,  basic_salary:33000, hra:7500,  transport_allowance:2000, medical_allowance:1500, special_allowance:3000, pf_deduction:1980, tax_deduction:1520, other_deductions:0,    status:'active'   },
  { id:5,  employee_id:'EMP007', first_name:'Lakshmi',   last_name:'Nair',      department_name:'Marketing',              position:'Marketing Executive',       salary:40000,  basic_salary:25000, hra:5500,  transport_allowance:1500, medical_allowance:1000, special_allowance:2000, pf_deduction:1500, tax_deduction:900,  other_deductions:0,    status:'active'   },
  { id:6,  employee_id:'EMP008', first_name:'Deepak',    last_name:'Verma',     department_name:'Information Technology', position:'Backend Developer',         salary:58000,  basic_salary:37000, hra:8500,  transport_allowance:2000, medical_allowance:1500, special_allowance:3500, pf_deduction:2220, tax_deduction:1780, other_deductions:0,    status:'active'   },
  { id:7,  employee_id:'INT001', first_name:'Arjun',     last_name:'Nair',      department_name:'Information Technology', position:'Software Intern',           salary:15000,  basic_salary:10000, hra:2000,  transport_allowance:1000, medical_allowance:500,  special_allowance:500,  pf_deduction:600,  tax_deduction:0,    other_deductions:0,    status:'active'   },
  { id:8,  employee_id:'INT002', first_name:'Rahul',     last_name:'Das',       department_name:'Finance',                position:'Finance Intern',            salary:12000,  basic_salary:8000,  hra:1500,  transport_allowance:1000, medical_allowance:500,  special_allowance:500,  pf_deduction:480,  tax_deduction:0,    other_deductions:0,    status:'active'   },
  { id:9,  employee_id:'TRN001', first_name:'Divya',     last_name:'Pillai',    department_name:'Marketing',              position:'Marketing Trainee',         salary:18000,  basic_salary:12000, hra:2500,  transport_allowance:1000, medical_allowance:500,  special_allowance:1000, pf_deduction:720,  tax_deduction:0,    other_deductions:0,    status:'active'   },
  { id:10, employee_id:'TRN002', first_name:'Meena',     last_name:'Iyer',      department_name:'Marketing',              position:'Brand Trainee',             salary:18000,  basic_salary:12000, hra:2500,  transport_allowance:1000, medical_allowance:500,  special_allowance:1000, pf_deduction:720,  tax_deduction:0,    other_deductions:0,    status:'active'   },
];

const DEPARTMENTS = ['Information Technology', 'Human Resources', 'Finance', 'Marketing'];

const CARD_SX = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
  animation: 'fadeUp .4s both',
};

const FIELD_SX = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px', fontSize: '1rem',
    background: 'rgba(255,255,255,0.72)',
    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
    '&:hover fieldset': { borderColor: '#f97316' },
    '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: 2 },
  },
  '& label.Mui-focused': { color: '#f97316' },
  '& .MuiInputLabel-root': { color: '#9a7060' },
};

const AV_SX = { background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff' };

// ── Matched to LeaveManagement: letterSpacing '0.07em', py: 2 ────────────────
const TH = ({ label }: { label: string }) => (
  <TableCell sx={{
    color: '#7c4a1e', fontWeight: 700, fontSize: '0.74rem',
    textTransform: 'uppercase', letterSpacing: '0.07em', py: 2,
    borderBottom: '1px solid rgba(249,115,22,.15)',
    background: 'linear-gradient(135deg,rgba(249,115,22,.09),rgba(251,146,60,.04))',
    whiteSpace: 'nowrap',
  }}>{label}</TableCell>
);

// ── EField MUST be defined OUTSIDE the component to prevent re-mount on every keystroke ──
const EField = ({
  label, field, f, setF,
}: {
  label: string; field: string; f: any; setF: React.Dispatch<React.SetStateAction<any>>;
}) => (
  <Grid size={{ xs: 12, sm: 6 }}>
    <TextField
      fullWidth
      label={label}
      type="number"
      value={f[field]}
      onChange={e => setF((p: any) => ({ ...p, [field]: e.target.value }))}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <Typography sx={{ color: '#b08878', fontWeight: 600 }}>₹</Typography>
          </InputAdornment>
        ),
      }}
      sx={FIELD_SX}
    />
  </Grid>
);

const emptyForm = {
  employee_id: '', first_name: '', last_name: '',
  department_name: '', position: '', status: 'active',
  basic_salary: '', hra: '', transport_allowance: '',
  medical_allowance: '', special_allowance: '',
  pf_deduction: '', tax_deduction: '', other_deductions: '',
};

export const SalaryMaster: React.FC = () => {
  const [employees,    setEmployees]    = useState<any[]>([]);
  const [allUsers,     setAllUsers]     = useState<any[]>([]);   // for Employee ID dropdown
  const [search,       setSearch]       = useState('');
  const [open,         setOpen]         = useState(false);
  const [addOpen,      setAddOpen]      = useState(false);
  const [delOpen,      setDelOpen]      = useState(false);
  const [sel,          setSel]          = useState<any>(null);
  const [msg,          setMsg]          = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [form, setForm] = useState({
    basic_salary: '', hra: '', transport_allowance: '',
    medical_allowance: '', special_allowance: '',
    pf_deduction: '', tax_deduction: '', other_deductions: '',
  });

  const [addForm, setAddForm] = useState({ ...emptyForm });

  useEffect(() => { injectCSS(); fetchAll(); fetchAllUsers(); }, []);

  // ── Fetch salary master records ────────────────────────────────────────────
  const fetchAll = async () => {
    try {
      const token = localStorage.getItem('token');
      const r = await fetch('/api/salary-master', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (r.ok) {
        const data = await r.json();
        if (data.length > 0) {
          setEmployees(data);
          return;
        }
      }
    } catch {}
    // Fallback to mock if API unreachable
    setEmployees(MOCK_EMPLOYEES);
  };

  // ── Fetch real users from 'users' table for Employee ID dropdown ──────────
  // Uses dedicated endpoint that queries users table (NOT employee_onboarding)
  const fetchAllUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const r = await fetch('/api/salary-master/users-list', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (r.ok) {
        const data = await r.json();
        if (Array.isArray(data) && data.length > 0) {
          setAllUsers(data);
          return;
        }
      }
    } catch (err) {
      console.warn('fetchAllUsers failed, using mock data', err);
    }
    // Only fall back to mock if API is completely unreachable
    setAllUsers(MOCK_EMPLOYEES);
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  const n = (v: any) => parseFloat(v) || 0;
  const calcNet = (f: any) =>
    n(f.basic_salary) + n(f.hra) + n(f.transport_allowance) + n(f.medical_allowance) + n(f.special_allowance)
    - n(f.pf_deduction) - n(f.tax_deduction) - n(f.other_deductions);

  const gross = n(form.basic_salary) + n(form.hra) + n(form.transport_allowance) + n(form.medical_allowance) + n(form.special_allowance);
  const net   = gross - n(form.pf_deduction) - n(form.tax_deduction) - n(form.other_deductions);

  const addGross = n(addForm.basic_salary) + n(addForm.hra) + n(addForm.transport_allowance) + n(addForm.medical_allowance) + n(addForm.special_allowance);
  const addNet   = addGross - n(addForm.pf_deduction) - n(addForm.tax_deduction) - n(addForm.other_deductions);

  // ── Filtered list ──────────────────────────────────────────────────────────
  const filtered = employees.filter(e => {
    const q = search.toLowerCase();
    return !q || [e.first_name, e.last_name, e.employee_id, e.department_name, e.position]
      .some(f => f?.toLowerCase().includes(q));
  });

  // ── Stats ──────────────────────────────────────────────────────────────────
  const totalBudget = employees.reduce((s, e) => s + n(e.salary), 0);
  const avgSalary   = employees.length ? Math.round(totalBudget / employees.length) : 0;

  // ── Employee ID dropdown selection — auto-fill name/dept/position ──────────
  const handleEmployeeSelect = (selectedUser: any | null) => {
    if (!selectedUser) {
      setAddForm(p => ({ ...p, employee_id: '', first_name: '', last_name: '', department_name: '', position: '' }));
      return;
    }
    setAddForm(p => ({
      ...p,
      employee_id:     selectedUser.employee_id || '',
      first_name:      selectedUser.first_name  || '',
      last_name:       selectedUser.last_name   || '',
      department_name: selectedUser.department_name || '',
      position:        selectedUser.position    || '',
    }));
  };

  // ── Edit dialog ────────────────────────────────────────────────────────────
  const openEdit = (emp: any) => {
    setSel(emp);
    setForm({
      basic_salary:        String(emp.basic_salary        ?? ''),
      hra:                 String(emp.hra                 ?? ''),
      transport_allowance: String(emp.transport_allowance ?? ''),
      medical_allowance:   String(emp.medical_allowance   ?? ''),
      special_allowance:   String(emp.special_allowance   ?? ''),
      pf_deduction:        String(emp.pf_deduction        ?? ''),
      tax_deduction:       String(emp.tax_deduction       ?? ''),
      other_deductions:    String(emp.other_deductions    ?? ''),
    });
    setOpen(true);
  };

  const saveEdit = async () => {
    const netSalary = calcNet(form);
    const updated = { ...form, salary: netSalary };
    try {
      const token = localStorage.getItem('token');
      if (sel.id && !String(sel.id).startsWith('user-')) {
        // Record exists in salary_master table — update it
        await fetch(`/api/salary-master/${sel.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(form),
        });
      } else {
        // This is a user-table record — promote it to salary_master
        // NOTE: do NOT include 'salary' — it's a GENERATED column in MySQL
        const { salary: _omit, ...formWithoutSalary } = { ...sel, ...form } as any;
        await fetch('/api/salary-master', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(formWithoutSalary),
        });
      }
      await fetchAll();
    } catch {
      setEmployees(prev => prev.map(e => e.id === sel.id ? { ...e, ...updated } : e));
    }
    setMsg({ type: 'success', text: `Salary updated for ${sel.first_name} ${sel.last_name}!` });
    setOpen(false);
  };

  // ── Add dialog ─────────────────────────────────────────────────────────────
  const saveAdd = async () => {
    if (!addForm.first_name || !addForm.last_name || !addForm.employee_id) {
      setMsg({ type: 'error', text: 'Please select an Employee ID (or fill Employee ID, First Name and Last Name)' });
      return;
    }

    // ✅ FIX: Do NOT send 'salary' field — it's a GENERATED ALWAYS AS STORED column in MySQL.
    // Sending it causes: "The value specified for generated column 'salary' in table 'salary_master' is not allowed."
    const {
      employee_id, first_name, last_name, department_name, position, status,
      basic_salary, hra, transport_allowance, medical_allowance, special_allowance,
      pf_deduction, tax_deduction, other_deductions,
    } = addForm;

    const payload = {
      employee_id, first_name, last_name, department_name, position, status,
      basic_salary, hra, transport_allowance, medical_allowance, special_allowance,
      pf_deduction, tax_deduction, other_deductions,
      // 'salary' intentionally omitted — MySQL computes it automatically
    };

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/salary-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await fetchAll();
        setMsg({ type: 'success', text: `${addForm.first_name} ${addForm.last_name} added and saved to salary_master!` });
      } else {
        const err = await res.json();
        setMsg({ type: 'error', text: err.message || 'Failed to save salary record' });
        return;
      }
    } catch {
      // Offline fallback — add to local state only
      const newEmp = {
        ...addForm,
        id: Date.now(),
        salary: addNet,
        basic_salary: n(addForm.basic_salary), hra: n(addForm.hra),
        transport_allowance: n(addForm.transport_allowance), medical_allowance: n(addForm.medical_allowance),
        special_allowance: n(addForm.special_allowance), pf_deduction: n(addForm.pf_deduction),
        tax_deduction: n(addForm.tax_deduction), other_deductions: n(addForm.other_deductions),
      };
      setEmployees(prev => [newEmp, ...prev]);
      setMsg({ type: 'success', text: `${addForm.first_name} ${addForm.last_name} added (offline mode)` });
    }
    setAddForm({ ...emptyForm });
    setAddOpen(false);
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const confirmDelete = (emp: any) => { setSel(emp); setDelOpen(true); };
  const doDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/salary-master/${sel.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchAll();
    } catch {
      setEmployees(prev => prev.filter(e => e.id !== sel.id));
    }
    setMsg({ type: 'success', text: `${sel.first_name} ${sel.last_name} removed from salary master.` });
    setDelOpen(false);
  };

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

      {/* Banner */}
      <Box sx={{
        background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
        backdropFilter: 'blur(12px)', py: 3, textAlign: 'center',
        boxShadow: '0 4px 24px rgba(249,115,22,.25)', position: 'relative', zIndex: 1,
      }}>
        <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.35rem', letterSpacing: '-0.2px' }}>
          Salary Master
        </Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.82)', mt: 0.5, fontSize: '.88rem' }}>
          Manage employee salary structures &amp; payroll
        </Typography>
      </Box>

      <Box sx={{ position: 'relative', zIndex: 1, px: { xs: 2, sm: 5, md: 8 }, py: 4 }}>

        {msg && (
          <Alert severity={msg.type} onClose={() => setMsg(null)}
            sx={{ mb: 3, borderRadius: '12px', bgcolor: 'rgba(255,255,255,.75)', backdropFilter: 'blur(12px)' }}>
            {msg.text}
          </Alert>
        )}

        {/* ── Stat cards ── */}
        <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
          {[
            { icon: <AttachMoney sx={{ color: '#fff', fontSize: 22 }} />, label: 'Total Budget',    val: `₹${totalBudget.toLocaleString('en-IN')}`, color: '#f97316' },
            { icon: <TrendingUp  sx={{ color: '#fff', fontSize: 22 }} />, label: 'Average Salary',  val: `₹${avgSalary.toLocaleString('en-IN')}`,   color: '#f97316' },
            { icon: <Person      sx={{ color: '#fff', fontSize: 22 }} />, label: 'Total Employees', val: String(employees.length),                  color: '#f97316' },
          ].map((c, i) => (
            <Paper key={c.label} elevation={0}
              sx={{
                ...CARD_SX, flex: '1 1 130px', p: 2.5, textAlign: 'center',
                animation: `fadeUp .4s ${i * .07}s both`,
                transition: 'all .2s',
                '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 12px 32px rgba(160,80,40,.14)' },
              }}>
              <Box sx={{
                width: 40, height: 40, borderRadius: '12px',
                background: 'linear-gradient(135deg,#f97316,#fb923c)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(249,115,22,.3)', mx: 'auto', mb: 1.5,
              }}>
                {c.icon}
              </Box>
              <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: c.color, lineHeight: 1 }}>
                {c.val}
              </Typography>
              <Typography variant="body2" sx={{ color: '#b08878', mt: .5, fontWeight: 600 }}>
                {c.label}
              </Typography>
            </Paper>
          ))}
        </Box>

        {/* Table Card */}
        <Paper elevation={0} sx={{ ...CARD_SX, animationDelay: '.2s', overflow: 'hidden' }}>

          {/* Table Header Row */}
          <Box sx={{
            px: 3, py: 2.5, borderBottom: '1px solid rgba(180,120,80,.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2,
          }}>
            <Box>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.05rem' }}>
                Employee Salary Details
              </Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>
                {filtered.length} record{filtered.length !== 1 ? 's' : ''}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <TextField size="small" placeholder="Search employees..." value={search}
                onChange={e => setSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: '#b08878', fontSize: 18 }} /></InputAdornment> }}
                sx={{ ...FIELD_SX, width: 220,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '10px', fontSize: '.88rem', bgcolor: 'rgba(255,255,255,.8)',
                    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                    '&:hover fieldset': { borderColor: '#f97316' },
                    '&.Mui-focused fieldset': { borderColor: '#f97316' },
                  },
                }} />
              <Button variant="contained" startIcon={<Add />} onClick={() => setAddOpen(true)}
                sx={{
                  borderRadius: '10px', textTransform: 'none', fontWeight: 700, whiteSpace: 'nowrap',
                  background: 'linear-gradient(135deg,#f97316,#fb923c)',
                  boxShadow: '0 4px 14px rgba(249,115,22,.35)',
                  '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)', transform: 'translateY(-1px)' },
                }}>
                Add Salary
              </Button>
            </Box>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TH label="S.No" /><TH label="Employee" /><TH label="Department" />
                  <TH label="Position" /><TH label="Gross" /><TH label="Deductions" />
                  <TH label="Net Salary" /><TH label="Status" /><TH label="Actions" />
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} sx={{ textAlign: 'center', py: 7, color: '#b08878' }}>
                      No employees found
                    </TableCell>
                  </TableRow>
                ) : filtered.map((emp, idx) => {
                  const empGross = n(emp.basic_salary) + n(emp.hra) + n(emp.transport_allowance) + n(emp.medical_allowance) + n(emp.special_allowance);
                  const empDed   = n(emp.pf_deduction) + n(emp.tax_deduction) + n(emp.other_deductions);
                  const empNet   = empGross > 0 ? empGross - empDed : n(emp.salary);
                  return (
                    <TableRow key={emp.id} hover sx={{
                      animation: `fadeUp .35s ${idx * .03}s both`,
                      '&:hover': { background: 'rgba(249,115,22,.04)' },
                      '& td': { borderBottom: '1px solid rgba(180,120,80,.08)', py: 1.8, color: '#5a3a2a' },
                    }}>
                      <TableCell>
                        <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700 }}>
                          {idx + 1}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                          <Avatar sx={{ ...AV_SX, width: 34, height: 34, fontSize: '.82rem', fontWeight: 800 }}>
                            {emp.first_name?.charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" sx={{ color: '#2d1a10', fontWeight: 700, lineHeight: 1.2 }}>
                              {emp.first_name} {emp.last_name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#b08878' }}>{emp.employee_id}</Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontSize: '.88rem' }}>{emp.department_name || '—'}</TableCell>
                      <TableCell sx={{ fontSize: '.88rem' }}>{emp.position || '—'}</TableCell>
                      <TableCell>
                        <Typography sx={{ color: '#15803d', fontWeight: 600, fontSize: '.9rem' }}>
                          ₹{empGross > 0 ? empGross.toLocaleString('en-IN') : n(emp.salary).toLocaleString('en-IN')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ color: '#ef4444', fontWeight: 600, fontSize: '.9rem' }}>
                          ₹{empDed.toLocaleString('en-IN')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ color: '#f97316', fontWeight: 700, fontSize: '.95rem' }}>
                          ₹{empNet.toLocaleString('en-IN')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={emp.status === 'active' ? 'Active' : emp.status || 'Active'}
                          size="small"
                          sx={emp.status === 'inactive'
                            ? { bgcolor: 'rgba(239,68,68,.12)', color: '#b91c1c', border: '1px solid rgba(239,68,68,.3)', borderRadius: '8px', fontWeight: 700, fontSize: '.72rem' }
                            : { bgcolor: 'rgba(34,197,94,.12)',  color: '#15803d', border: '1px solid rgba(34,197,94,.3)',  borderRadius: '8px', fontWeight: 700, fontSize: '.72rem' }
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: .6, alignItems: 'center' }}>
                          <Tooltip title="Edit Salary">
                            <IconButton size="small" onClick={() => openEdit(emp)}
                              sx={{ bgcolor: 'rgba(249,115,22,.08)', color: '#f97316', borderRadius: '8px',
                                '&:hover': { bgcolor: 'rgba(249,115,22,.2)', transform: 'scale(1.1)' } }}>
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton size="small" onClick={() => confirmDelete(emp)}
                              sx={{ bgcolor: 'rgba(239,68,68,.08)', color: '#dc2626', borderRadius: '8px',
                                '&:hover': { bgcolor: 'rgba(239,68,68,.2)', transform: 'scale(1.1)' } }}>
                              <Delete fontSize="small" />
                            </IconButton>
                          </Tooltip>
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

      {/* ── EDIT SALARY DIALOG ──────────────────────────────────────────────── */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth
        PaperProps={{ sx: { borderRadius: '18px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', boxShadow: '0 20px 60px rgba(160,80,40,.18)', overflow: 'hidden' } }}>
        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#f97316,#fb923c,#fbbf24)' }} />
        <DialogTitle sx={{ color: '#2d1a10', fontWeight: 700, borderBottom: '1px solid rgba(180,120,80,.12)', pb: 2 }}>
          Edit Salary Structure
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {sel && (
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, p: 2, borderRadius: '12px', bgcolor: 'rgba(249,115,22,.06)', border: '1px solid rgba(249,115,22,.15)' }}>
              <Avatar sx={{ ...AV_SX, mr: 2, width: 42, height: 42, fontWeight: 800 }}>{sel.first_name?.charAt(0)}</Avatar>
              <Box>
                <Typography sx={{ color: '#2d1a10', fontWeight: 700 }}>{sel.first_name} {sel.last_name}</Typography>
                <Typography variant="body2" sx={{ color: '#9a7060' }}>{sel.position} · {sel.department_name}</Typography>
              </Box>
            </Box>
          )}
          <Typography sx={{ color: '#22c55e', fontWeight: 700, mb: 2, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '.06em' }}>Earnings</Typography>
          <Grid container spacing={2}>
            <EField label="Basic Salary"        field="basic_salary"        f={form} setF={setForm} />
            <EField label="HRA"                 field="hra"                 f={form} setF={setForm} />
            <EField label="Transport Allowance" field="transport_allowance" f={form} setF={setForm} />
            <EField label="Medical Allowance"   field="medical_allowance"   f={form} setF={setForm} />
            <EField label="Special Allowance"   field="special_allowance"   f={form} setF={setForm} />
          </Grid>
          <Divider sx={{ my: 3, borderColor: 'rgba(180,120,80,.15)' }} />
          <Typography sx={{ color: '#ef4444', fontWeight: 700, mb: 2, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '.06em' }}>Deductions</Typography>
          <Grid container spacing={2}>
            <EField label="PF Deduction"     field="pf_deduction"     f={form} setF={setForm} />
            <EField label="Tax Deduction"    field="tax_deduction"    f={form} setF={setForm} />
            <EField label="Other Deductions" field="other_deductions" f={form} setF={setForm} />
          </Grid>
          <Box sx={{ mt: 3, p: 3, borderRadius: '14px', background: 'linear-gradient(135deg,rgba(249,115,22,.10),rgba(251,146,60,.06))', border: '1px solid rgba(249,115,22,.2)', textAlign: 'center' }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 4, mb: 1 }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="caption" sx={{ color: '#b08878' }}>Gross</Typography>
                <Typography sx={{ color: '#15803d', fontWeight: 700 }}>₹{gross.toLocaleString('en-IN')}</Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="caption" sx={{ color: '#b08878' }}>Deductions</Typography>
                <Typography sx={{ color: '#ef4444', fontWeight: 700 }}>₹{(n(form.pf_deduction) + n(form.tax_deduction) + n(form.other_deductions)).toLocaleString('en-IN')}</Typography>
              </Box>
            </Box>
            <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#f97316' }}>
              Net Salary: ₹{net.toLocaleString('en-IN')}
            </Typography>
            <Typography variant="body2" sx={{ color: '#9a7060', mt: 0.5 }}>Monthly take-home after all deductions</Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2, borderTop: '1px solid rgba(180,120,80,.1)', gap: 1.5 }}>
          <Button onClick={() => setOpen(false)}
            sx={{ borderRadius: '10px', px: 3, color: '#9a7060', textTransform: 'none', fontWeight: 600,
              '&:hover': { bgcolor: 'rgba(180,120,80,.07)' } }}>
            Cancel
          </Button>
          <Button onClick={saveEdit} variant="contained"
            sx={{ borderRadius: '10px', px: 4, textTransform: 'none', fontWeight: 700,
              background: 'linear-gradient(135deg,#f97316,#fb923c)',
              boxShadow: '0 4px 14px rgba(249,115,22,.35)',
              '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)', transform: 'translateY(-1px)' } }}>
            Update Salary
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── ADD SALARY DIALOG ───────────────────────────────────────────────── */}
      <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth="md" fullWidth
        PaperProps={{ sx: { borderRadius: '18px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', boxShadow: '0 20px 60px rgba(160,80,40,.18)', overflow: 'hidden' } }}>
        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#22c55e,#4ade80)' }} />
        <DialogTitle sx={{ color: '#2d1a10', fontWeight: 700, borderBottom: '1px solid rgba(180,120,80,.12)', pb: 2 }}>
          Add New Salary Record
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Typography sx={{ color: '#7c4a1e', fontWeight: 700, mb: 2, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '.06em' }}>Employee Info</Typography>
          <Grid container spacing={2} sx={{ mb: 1 }}>

            {/* ── Employee ID Dropdown with auto-fetch ── */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <Autocomplete
                options={allUsers}
                getOptionLabel={(opt: any) => `${opt.employee_id} — ${opt.first_name} ${opt.last_name}`}
                onChange={(_e, val) => handleEmployeeSelect(val)}
                isOptionEqualToValue={(opt: any, val: any) => opt.employee_id === val.employee_id}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Employee ID *"
                    placeholder="Search or select..."
                    sx={FIELD_SX}
                  />
                )}
                renderOption={(props, option: any) => (
                  <Box component="li" {...props} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start !important', py: 1 }}>
                    <Typography sx={{ fontWeight: 700, color: '#2d1a10', fontSize: '.9rem' }}>
                      {option.employee_id}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#9a7060' }}>
                      {option.first_name} {option.last_name} · {option.department_name || option.position || ''}
                    </Typography>
                  </Box>
                )}
                noOptionsText="No employees found"
                sx={{ '& .MuiAutocomplete-popupIndicator': { color: '#f97316' } }}
              />
            </Grid>

            {/* First Name — auto-filled, still editable */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField fullWidth required label="First Name" value={addForm.first_name}
                onChange={e => setAddForm(p => ({ ...p, first_name: e.target.value }))} sx={FIELD_SX} />
            </Grid>

            {/* Last Name — auto-filled, still editable */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField fullWidth required label="Last Name" value={addForm.last_name}
                onChange={e => setAddForm(p => ({ ...p, last_name: e.target.value }))} sx={FIELD_SX} />
            </Grid>

            {/* Department — auto-filled via dropdown, still editable */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth select label="Department" value={addForm.department_name}
                onChange={e => setAddForm(p => ({ ...p, department_name: e.target.value }))} sx={FIELD_SX}>
                {DEPARTMENTS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
              </TextField>
            </Grid>

            {/* Position — auto-filled, still editable */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Position" value={addForm.position}
                onChange={e => setAddForm(p => ({ ...p, position: e.target.value }))} sx={FIELD_SX} />
            </Grid>

          </Grid>
          <Divider sx={{ my: 2.5, borderColor: 'rgba(180,120,80,.15)' }} />
          <Typography sx={{ color: '#22c55e', fontWeight: 700, mb: 2, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '.06em' }}>Earnings</Typography>
          <Grid container spacing={2}>
            <EField label="Basic Salary"        field="basic_salary"        f={addForm} setF={setAddForm} />
            <EField label="HRA"                 field="hra"                 f={addForm} setF={setAddForm} />
            <EField label="Transport Allowance" field="transport_allowance" f={addForm} setF={setAddForm} />
            <EField label="Medical Allowance"   field="medical_allowance"   f={addForm} setF={setAddForm} />
            <EField label="Special Allowance"   field="special_allowance"   f={addForm} setF={setAddForm} />
          </Grid>
          <Divider sx={{ my: 2.5, borderColor: 'rgba(180,120,80,.15)' }} />
          <Typography sx={{ color: '#ef4444', fontWeight: 700, mb: 2, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '.06em' }}>Deductions</Typography>
          <Grid container spacing={2}>
            <EField label="PF Deduction"     field="pf_deduction"     f={addForm} setF={setAddForm} />
            <EField label="Tax Deduction"    field="tax_deduction"    f={addForm} setF={setAddForm} />
            <EField label="Other Deductions" field="other_deductions" f={addForm} setF={setAddForm} />
          </Grid>
          <Box sx={{ mt: 3, p: 3, borderRadius: '14px', background: 'linear-gradient(135deg,rgba(34,197,94,.08),rgba(74,222,128,.05))', border: '1px solid rgba(34,197,94,.2)', textAlign: 'center' }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 4, mb: 1 }}>
              <Box>
                <Typography variant="caption" sx={{ color: '#b08878' }}>Gross</Typography>
                <Typography sx={{ color: '#15803d', fontWeight: 700 }}>₹{addGross.toLocaleString('en-IN')}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: '#b08878' }}>Deductions</Typography>
                <Typography sx={{ color: '#ef4444', fontWeight: 700 }}>₹{(n(addForm.pf_deduction) + n(addForm.tax_deduction) + n(addForm.other_deductions)).toLocaleString('en-IN')}</Typography>
              </Box>
            </Box>
            <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#22c55e' }}>
              Net Salary: ₹{addNet.toLocaleString('en-IN')}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2, borderTop: '1px solid rgba(180,120,80,.1)', gap: 1.5 }}>
          <Button onClick={() => setAddOpen(false)}
            sx={{ borderRadius: '10px', px: 3, color: '#9a7060', textTransform: 'none', fontWeight: 600,
              '&:hover': { bgcolor: 'rgba(180,120,80,.07)' } }}>
            Cancel
          </Button>
          <Button onClick={saveAdd} variant="contained"
            sx={{ borderRadius: '10px', px: 4, textTransform: 'none', fontWeight: 700,
              background: 'linear-gradient(135deg,#22c55e,#4ade80)', color: '#fff',
              boxShadow: '0 4px 14px rgba(34,197,94,.35)',
              '&:hover': { background: 'linear-gradient(135deg,#16a34a,#22c55e)', transform: 'translateY(-1px)' } }}>
            Add Employee
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── DELETE CONFIRM DIALOG ───────────────────────────────────────────── */}
      <Dialog open={delOpen} onClose={() => setDelOpen(false)} maxWidth="xs" fullWidth
        PaperProps={{ sx: { borderRadius: '18px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>
        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#ef4444,#dc2626)' }} />
        <DialogTitle sx={{ pt: 3.5, pb: 1 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{
              width: 62, height: 62, borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'linear-gradient(135deg,#ef4444,#dc2626)',
              boxShadow: '0 8px 24px rgba(239,68,68,.35)',
            }}>
              <Delete sx={{ color: '#fff', fontSize: 34 }} />
            </Box>
            <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem', textAlign: 'center' }}>
              Delete Salary Record?
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ px: 3.5, pb: 1, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: '#5a3a2a', lineHeight: 1.8 }}>
            This will remove the salary record for{' '}
            <strong style={{ color: '#f97316' }}>{sel?.first_name} {sel?.last_name}</strong>.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2.5, gap: 1.5 }}>
          <Button fullWidth onClick={() => setDelOpen(false)}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, color: '#9a7060',
              border: '1px solid rgba(180,120,80,.25)', '&:hover': { bgcolor: 'rgba(180,120,80,.07)' } }}>
            Cancel
          </Button>
          <Button fullWidth variant="contained" onClick={doDelete}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 700,
              background: 'linear-gradient(135deg,#ef4444,#dc2626)',
              boxShadow: '0 4px 14px rgba(239,68,68,.35)',
              '&:hover': { transform: 'translateY(-1px)' },
            }}>
            Yes, Delete
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};