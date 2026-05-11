import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, MenuItem,
  Avatar, Chip, Paper, Alert, Select, FormControl,
  IconButton, Tooltip, Tabs, Tab, CircularProgress,
} from '@mui/material';
import { Edit, Search, People, Delete, PersonAdd, Badge, School, Work } from '@mui/icons-material';
import { employeeAPI } from '../services/api'; // kept for other potential usages

function injectCSS() {
  if (document.getElementById('hrms-rr-css')) return;
  const s = document.createElement('style');
  s.id = 'hrms-rr-css';
  s.textContent = '@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}';
  document.head.appendChild(s);
}

const CARD: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
};

const FSX = {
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

const TH = ({ label }: { label: string }) => (
  <TableCell sx={{
    color: '#7c4a1e', fontWeight: 700, fontSize: '0.74rem',
    textTransform: 'uppercase', letterSpacing: '0.07em', py: 2,
    borderBottom: '1px solid rgba(249,115,22,.15)',
    background: 'linear-gradient(135deg,rgba(249,115,22,.09),rgba(251,146,60,.04))',
    whiteSpace: 'nowrap',
  }}>{label}</TableCell>
);

const ROLE_CFG: Record<string, { bg: string; color: string; border: string; label: string }> = {
  project_manager:  { bg: 'rgba(168,85,247,.12)',  color: '#6b21a8', border: 'rgba(168,85,247,.3)',  label: 'Project Manager'  },
  team_lead:        { bg: 'rgba(234,179,8,.12)',   color: '#854d0e', border: 'rgba(234,179,8,.3)',   label: 'Team Lead'        },
  senior_employee:  { bg: 'rgba(20,184,166,.12)',  color: '#0f766e', border: 'rgba(20,184,166,.3)',  label: 'Senior Employee'  },
  guide:            { bg: 'rgba(245,158,11,.12)',  color: '#92400e', border: 'rgba(245,158,11,.3)',  label: 'Guide'            },
  senior_developer: { bg: 'rgba(6,182,212,.12)',   color: '#0e7490', border: 'rgba(6,182,212,.3)',   label: 'Senior Developer' },
};

function RoleChip({ role }: { role: string }) {
  if (!role) return <Chip label="No Role" size="small" sx={{ bgcolor: 'rgba(180,120,80,.1)', color: '#b08878', borderRadius: '8px', fontWeight: 700, fontSize: '.7rem', border: '1px dashed rgba(180,120,80,.3)' }} />;
  const v = ROLE_CFG[role.toLowerCase()] ?? { bg: 'rgba(180,120,80,.1)', color: '#7c4a1e', border: 'rgba(180,120,80,.2)', label: role };
  return <Chip label={v.label} size="small" sx={{ bgcolor: v.bg, color: v.color, border: `1px solid ${v.border}`, borderRadius: '8px', fontWeight: 700, fontSize: '.7rem' }} />;
}

function getCategory(emp: any): string {
  // Normalise both DB (lowercase) and mock (Title Case) values
  const cat = (emp.category || '').toLowerCase();
  const role = (emp.role || '').toLowerCase();
  if (cat === 'intern'  || role === 'intern')  return 'Intern';
  if (cat === 'trainee' || role === 'trainee') return 'Trainee';
  return 'Employee'; // employee, manager, admin, team_lead, etc. all go under Employee tab
}

const ROLES = ['project_manager', 'team_lead', 'senior_employee', 'guide', 'senior_developer'];

const MOCK: any[] = [
  //  Employees 
  { id:1,  employee_id:'EMP001', first_name:'Ravi',      last_name:'Kumar',      role:'employee', category:'Employee', department_name:'Information Technology', position:'Software Engineer',        reporting_manager_id: 3,    reporting_manager_name: 'Karthik Menon' },
  { id:4,  employee_id:'EMP004', first_name:'Sneha',     last_name:'Reddy',      role:'employee', category:'Employee', department_name:'Finance',                position:'Finance Executive',        reporting_manager_id: 2,    reporting_manager_name: 'Priya Sharma' },
  { id:5,  employee_id:'EMP005', first_name:'Suresh',    last_name:'Babu',       role:'employee', category:'Employee', department_name:'Human Resources',        position:'HR Executive',             reporting_manager_id: 2,    reporting_manager_name: 'Priya Sharma' },
  { id:6,  employee_id:'EMP006', first_name:'Anitha',    last_name:'Krishnan',   role:'employee', category:'Employee', department_name:'Information Technology', position:'Frontend Developer',       reporting_manager_id: 3,    reporting_manager_name: 'Karthik Menon' },
  { id:7,  employee_id:'EMP007', first_name:'Lakshmi',   last_name:'Nair',       role:'employee', category:'Employee', department_name:'Marketing',              position:'Marketing Executive',      reporting_manager_id: null, reporting_manager_name: '' },
  { id:8,  employee_id:'EMP008', first_name:'Deepak',    last_name:'Verma',      role:'employee', category:'Employee', department_name:'Information Technology', position:'Backend Developer',        reporting_manager_id: 3,    reporting_manager_name: 'Karthik Menon' },
  { id:9,  employee_id:'EMP009', first_name:'Shalini',   last_name:'Pillai',     role:'employee', category:'Employee', department_name:'Finance',                position:'Accounts Manager',         reporting_manager_id: null, reporting_manager_name: '' },
  { id:10, employee_id:'EMP010', first_name:'Mohan',     last_name:'Raj',        role:'employee', category:'Employee', department_name:'Information Technology', position:'QA Engineer',              reporting_manager_id: 3,    reporting_manager_name: 'Karthik Menon' },
  { id:11, employee_id:'EMP011', first_name:'Kavitha',   last_name:'Subramani',  role:'admin',    category:'Employee', department_name:'Human Resources',        position:'HR Admin',                 reporting_manager_id: null, reporting_manager_name: '' },
  { id:12, employee_id:'EMP012', first_name:'Ajay',      last_name:'Menon',      role:'employee', category:'Employee', department_name:'Marketing',              position:'Digital Marketing Lead',   reporting_manager_id: null, reporting_manager_name: '' },
  //  Interns 
  { id:13, employee_id:'INT001', first_name:'Arjun',     last_name:'Nair',       role:'intern',   category:'Intern',   department_name:'Information Technology', position:'Software Intern',          reporting_manager_id: 3,    reporting_manager_name: 'Karthik Menon' },
  { id:14, employee_id:'INT002', first_name:'Rahul',     last_name:'Das',        role:'intern',   category:'Intern',   department_name:'Finance',                position:'Finance Intern',           reporting_manager_id: 9,    reporting_manager_name: 'Shalini Pillai' },
  { id:15, employee_id:'INT003', first_name:'Vijay',     last_name:'Rajan',      role:'intern',   category:'Intern',   department_name:'Finance',                position:'Accounts Intern',          reporting_manager_id: null, reporting_manager_name: '' },
  { id:16, employee_id:'INT004', first_name:'Pooja',     last_name:'Singh',      role:'intern',   category:'Intern',   department_name:'Information Technology', position:'UI/UX Intern',             reporting_manager_id: 3,    reporting_manager_name: 'Karthik Menon' },
  { id:17, employee_id:'INT005', first_name:'Nikhil',    last_name:'Sharma',     role:'intern',   category:'Intern',   department_name:'Marketing',              position:'Social Media Intern',      reporting_manager_id: 12,   reporting_manager_name: 'Ajay Menon' },
  { id:18, employee_id:'INT006', first_name:'Aishwarya', last_name:'Rao',        role:'intern',   category:'Intern',   department_name:'Human Resources',        position:'HR Intern',                reporting_manager_id: 2,    reporting_manager_name: 'Priya Sharma' },
  { id:19, employee_id:'INT007', first_name:'Sanjay',    last_name:'Mehta',      role:'intern',   category:'Intern',   department_name:'Information Technology', position:'Data Science Intern',      reporting_manager_id: null, reporting_manager_name: '' },
  { id:20, employee_id:'INT008', first_name:'Tanvi',     last_name:'Joshi',      role:'intern',   category:'Intern',   department_name:'Finance',                position:'Tax Intern',               reporting_manager_id: null, reporting_manager_name: '' },
  { id:21, employee_id:'INT009', first_name:'Rohan',     last_name:'Patel',      role:'intern',   category:'Intern',   department_name:'Information Technology', position:'Backend Intern',           reporting_manager_id: 3,    reporting_manager_name: 'Karthik Menon' },
  { id:22, employee_id:'INT010', first_name:'Preethi',   last_name:'Suresh',     role:'intern',   category:'Intern',   department_name:'Marketing',              position:'Content Intern',           reporting_manager_id: 12,   reporting_manager_name: 'Ajay Menon' },
  //  Trainees 
  { id:23, employee_id:'TRN001', first_name:'Divya',     last_name:'Pillai',     role:'trainee',  category:'Trainee',  department_name:'Marketing',              position:'Marketing Trainee',        reporting_manager_id: 12,   reporting_manager_name: 'Ajay Menon' },
  { id:24, employee_id:'TRN002', first_name:'Meena',     last_name:'Iyer',       role:'trainee',  category:'Trainee',  department_name:'Marketing',              position:'Brand Trainee',            reporting_manager_id: 2,    reporting_manager_name: 'Priya Sharma' },
  { id:25, employee_id:'TRN003', first_name:'Kiran',     last_name:'Kumar',      role:'trainee',  category:'Trainee',  department_name:'Information Technology', position:'Dev Trainee',              reporting_manager_id: 3,    reporting_manager_name: 'Karthik Menon' },
  { id:26, employee_id:'TRN004', first_name:'Swetha',    last_name:'Reddy',      role:'trainee',  category:'Trainee',  department_name:'Finance',                position:'Finance Trainee',          reporting_manager_id: null, reporting_manager_name: '' },
  { id:27, employee_id:'TRN005', first_name:'Arun',      last_name:'Venkat',     role:'trainee',  category:'Trainee',  department_name:'Human Resources',        position:'HR Trainee',               reporting_manager_id: 2,    reporting_manager_name: 'Priya Sharma' },
  { id:28, employee_id:'TRN006', first_name:'Bhavana',   last_name:'Nair',       role:'trainee',  category:'Trainee',  department_name:'Information Technology', position:'QA Trainee',               reporting_manager_id: null, reporting_manager_name: '' },
  { id:29, employee_id:'TRN007', first_name:'Harish',    last_name:'Krishnan',   role:'trainee',  category:'Trainee',  department_name:'Marketing',              position:'Digital Trainee',          reporting_manager_id: 12,   reporting_manager_name: 'Ajay Menon' },
  { id:30, employee_id:'TRN008', first_name:'Nisha',     last_name:'Thomas',     role:'trainee',  category:'Trainee',  department_name:'Finance',                position:'Audit Trainee',            reporting_manager_id: 9,    reporting_manager_name: 'Shalini Pillai' },
];

export const ReportingRoles: React.FC = () => {
  const [employees,  setEmployees]  = useState<any[]>([]);
  const [managers,   setManagers]   = useState<any[]>([]);
  const [tab,        setTab]        = useState(0);
  const [search,     setSearch]     = useState('');
  const [open,       setOpen]       = useState(false);
  const [delDlg,     setDelDlg]     = useState(false);
  const [sel,        setSel]        = useState<any>(null);
  const [form,       setForm]       = useState({ reporting_manager_id: '', role: '', project: '' });
  const [busy,       setBusy]       = useState(false);
  const [loading,    setLoading]    = useState(true);
  const [msg,        setMsg]        = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Try multiple common token storage keys
  function getAuthToken(): string | null {
    const keys = ['token', 'hrms_token', 'authToken', 'auth_token', 'access_token', 'jwt'];
    for (const k of keys) {
      const v = localStorage.getItem(k) || sessionStorage.getItem(k);
      if (v) return v;
    }
    return null;
  }

  // fetchAll defined as regular function (hoisted) so useEffect can call it safely
  async function fetchAll() {
    setLoading(true);
    try {
      const token = getAuthToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const [empRes, mgrRes] = await Promise.all([
        fetch('/api/reporting-roles/employees', { headers }),
        fetch('/api/reporting-roles/managers',  { headers }),
      ]);

      if (empRes.ok) {
        const data = await empRes.json();
        const normalised = data.map((e: any) => ({
          ...e,
          role: e.role || e.category || 'employee',
        }));
        setEmployees(normalised);
      } else {
        console.error('employees fetch failed:', empRes.status, await empRes.text().catch(() => ''));
      }

      if (mgrRes.ok) {
        const data = await mgrRes.json();
        setManagers(data);
      } else {
        console.error('managers fetch failed:', mgrRes.status, await mgrRes.text().catch(() => ''));
      }
    } catch (err) {
      console.error('fetchAll error:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { injectCSS(); fetchAll(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openAssign = (emp: any) => {
    setSel(emp);
    setForm({ reporting_manager_id: String(emp.reporting_manager_id || ''), role: emp.role || '', project: emp.project || '' });
    setOpen(true);
  };

  const openDelete = (emp: any) => { setSel(emp); setDelDlg(true); };

  const getManagerName = (mid: string) => {
    const m = managers.find(m => String(m.id) === String(mid));
    return m ? `${m.first_name} ${m.last_name}` : '';
  };

  function updateLocal(id: number, patch: any) {
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...patch } : e));
  }

  const save = async () => {
    setBusy(true);
    try {
      const token = getAuthToken();
      const res = await fetch(`/api/reporting-roles/${sel.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reporting_manager_id: form.reporting_manager_id ? Number(form.reporting_manager_id) : null,
          role: form.role,
          project: form.project,
        }),
      });

      if (res.ok) {
        const { employee } = await res.json();
        // Merge server response back into local state
        const patch = {
          reporting_manager_id:   employee?.reporting_manager_id   ?? null,
          reporting_manager_name: employee?.reporting_manager_name ?? '',
          role: form.role,
          project: form.project,
        };
        updateLocal(sel.id, patch);
        setMsg({ type: 'success', text: `${sel.first_name} ${sel.last_name} updated successfully!` });
      } else {
        const err = await res.json().catch(() => ({}));
        setMsg({ type: 'error', text: err.message || 'Failed to update. Please try again.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Network error. Please try again.' });
    }
    setOpen(false); setBusy(false);
  };

  const doDelete = async () => {
    setBusy(true);
    try {
      const token = getAuthToken();
      const res = await fetch(`/api/reporting-roles/${sel.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reporting_manager_id: null, role: '', project: '' }),
      });

      if (res.ok) {
        updateLocal(sel.id, { reporting_manager_id: null, reporting_manager_name: '', role: '' });
        setMsg({ type: 'success', text: `Role cleared for ${sel.first_name} ${sel.last_name}` });
      } else {
        const err = await res.json().catch(() => ({}));
        setMsg({ type: 'error', text: err.message || 'Failed to clear role.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Network error. Please try again.' });
    }
    setDelDlg(false); setBusy(false);
  };

  const empList      = employees.filter(e => getCategory(e) === 'Employee');
  const internList   = employees.filter(e => getCategory(e) === 'Intern');
  const traineeList  = employees.filter(e => getCategory(e) === 'Trainee');

  const SECTIONS = [
    { label: 'Employees',  list: empList,     color: '#16a34a', bg: 'rgba(34,197,94,.1)',   icon: <Work sx={{ fontSize: 18 }} />,      idPrefix: 'EMP' },
    { label: 'Interns',    list: internList,  color: '#6d28d9', bg: 'rgba(139,92,246,.1)',  icon: <School sx={{ fontSize: 18 }} />,    idPrefix: 'INT' },
    { label: 'Trainees',   list: traineeList, color: '#0369a1', bg: 'rgba(14,165,233,.1)',  icon: <Badge sx={{ fontSize: 18 }} />,     idPrefix: 'TRN' },
  ];

  const activeList = SECTIONS[tab].list.filter(e => {
    const q = search.toLowerCase();
    return !q || [e.first_name, e.last_name, e.employee_id, e.department_name, e.position]
      .some(f => f?.toLowerCase().includes(q));
  });

  const stats = {
    total:      employees.length,
    employee:   empList.length,
    intern:     internList.length,
    trainee:    traineeList.length,
    unassigned: employees.filter(e => !e.role).length,
  };

  function renderTable(list: any[]) {
    if (loading) return (
      <Box sx={{ textAlign: 'center', py: 7 }}>
        <CircularProgress size={36} sx={{ color: '#f97316', mb: 2 }} />
        <Typography sx={{ color: '#b08878', fontWeight: 600, display: 'block' }}>Loading...</Typography>
      </Box>
    );
    if (list.length === 0) return (
      <Box sx={{ textAlign: 'center', py: 7 }}>
        <People sx={{ fontSize: 44, color: 'rgba(180,120,80,.2)', display: 'block', mx: 'auto', mb: 1.5 }} />
        <Typography sx={{ color: '#b08878', fontWeight: 600 }}>No records found</Typography>
      </Box>
    );
    return (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TH label="S.NO" />
              <TH label="Name" />
              <TH label="ID" />
              <TH label="Department" />
              <TH label="Position" />
              <TH label="Reporting Manager" />
              <TH label="Role" />
              <TH label="Actions" />
            </TableRow>
          </TableHead>
          <TableBody>
            {list.map((emp, i) => (
              <TableRow key={emp.id} hover sx={{
                animation: `fadeUp .3s ${i * .04}s both`,
                '&:hover': { background: 'rgba(249,115,22,.04)' },
                '& td': { borderBottom: '1px solid rgba(180,120,80,.08)', py: 1.8 },
              }}>
                <TableCell>
                  <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700 }}>{i + 1}</Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                    <Avatar sx={{ width: 34, height: 34, fontSize: '.82rem', fontWeight: 800,
                      background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff' }}>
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
                <TableCell>
                  <Chip label={emp.employee_id} size="small"
                    sx={{ bgcolor: 'rgba(249,115,22,.1)', color: '#c2410c', borderRadius: '8px', fontWeight: 700, fontSize: '.7rem' }} />
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ color: '#5a3a2a', fontWeight: 600 }}>
                    {emp.department_name || '-'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ color: '#5a3a2a' }}>{emp.position || '-'}</Typography>
                </TableCell>
                <TableCell>
                  {emp.reporting_manager_name
                    ? <Box sx={{ display: 'flex', alignItems: 'center', gap: .8 }}>
                        <Avatar sx={{ width: 24, height: 24, fontSize: '.65rem', fontWeight: 800,
                          background: 'linear-gradient(135deg,#8b5cf6,#7c3aed)', color: '#fff' }}>
                          {emp.reporting_manager_name?.charAt(0)}
                        </Avatar>
                        <Typography variant="body2" sx={{ color: '#2d1a10', fontWeight: 600 }}>
                          {emp.reporting_manager_name}
                        </Typography>
                      </Box>
                    : <Typography variant="body2" sx={{ color: '#c9a898', fontStyle: 'italic', fontSize: '.82rem' }}>
                        Not assigned
                      </Typography>
                  }
                </TableCell>
                <TableCell><RoleChip role={emp.role} /></TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: .6 }}>
                    <Button size="small" variant="contained" startIcon={<PersonAdd sx={{ fontSize: '14px !important' }} />}
                      onClick={() => openAssign(emp)}
                      sx={{
                        borderRadius: '8px', textTransform: 'none', fontWeight: 700,
                        fontSize: '.72rem', px: 1.2, py: .4, minWidth: 0,
                        background: 'linear-gradient(135deg,#f97316,#fb923c)',
                        boxShadow: 'none',
                        '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)' },
                      }}>
                      Assign Role
                    </Button>
                    <Tooltip title="Remove role & manager">
                      <span>
                        <IconButton size="small" onClick={() => openDelete(emp)}
                          disabled={!emp.role && !emp.reporting_manager_id}
                          sx={{ bgcolor: 'rgba(239,68,68,.08)', color: '#dc2626', borderRadius: '8px',
                            '&:hover': { bgcolor: 'rgba(239,68,68,.2)' },
                            '&.Mui-disabled': { opacity: .3 } }}>
                          <Delete fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg,#f5ede8 0%,#ede0d8 40%,#f0e8e2 100%)' }}>

      <Box sx={{ background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
        backdropFilter: 'blur(12px)', py: 3, textAlign: 'center', boxShadow: '0 4px 24px rgba(249,115,22,.25)' }}>
        <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.35rem' }}>Reporting Roles</Typography>
        <Typography sx={{ color: 'rgba(255,255,255,.82)', mt: .5, fontSize: '.88rem' }}>
          Assign roles and managers for Employees, Interns and Trainees
        </Typography>
      </Box>

      <Box sx={{ px: { xs: 2, sm: 5, md: 8 }, py: 4 }}>

        {msg && <Alert severity={msg.type} onClose={() => setMsg(null)}
          sx={{ mb: 3, borderRadius: '12px', bgcolor: 'rgba(255,255,255,.75)' }}>{msg.text}</Alert>}

        {/* Stat cards */}
        <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
          {[
            { label: 'Total',      val: stats.total,      color: '#f97316' },
            { label: 'Employees',  val: stats.employee,   color: '#16a34a' },
            { label: 'Interns',    val: stats.intern,     color: '#6d28d9' },
            { label: 'Trainees',   val: stats.trainee,    color: '#0369a1' },
            { label: 'Unassigned', val: stats.unassigned, color: '#dc2626' },
          ].map((s, i) => (
            <Paper key={s.label} elevation={0} sx={{ ...CARD, flex: '1 1 110px', p: 2, textAlign: 'center',
              animation: `fadeUp .4s ${i * .06}s both`,
              '&:hover': { transform: 'translateY(-3px)', transition: 'all .2s' } }}>
              <Typography sx={{ fontSize: '1.8rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.val}</Typography>
              <Typography variant="body2" sx={{ color: '#b08878', mt: .4, fontWeight: 600, fontSize: '.8rem' }}>{s.label}</Typography>
            </Paper>
          ))}
        </Box>

        {/* Main tabbed card */}
        <Paper elevation={0} sx={{ ...CARD, overflow: 'hidden', animation: 'fadeUp .4s .28s both' }}>

          {/* Tab bar + search */}
          <Box sx={{ px: 3, pt: 1, borderBottom: '1px solid rgba(180,120,80,.12)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>

            <Tabs value={tab} onChange={(_, v) => { setTab(v); setSearch(''); }}
              TabIndicatorProps={{ style: { background: 'linear-gradient(90deg,#f97316,#fb923c)', height: 3, borderRadius: 2 } }}
              sx={{ '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, minHeight: 52, color: '#9a7060',
                '&.Mui-selected': { color: '#f97316', fontWeight: 700 } } }}>
              {SECTIONS.map((s, i) => (
                <Tab key={s.label} iconPosition="start"
                  icon={React.cloneElement(s.icon, { sx: { fontSize: 17, color: tab === i ? s.color : '#b08878' } })}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: .8 }}>
                      {s.label}
                      <Box sx={{ width: 20, height: 20, borderRadius: '50%',
                        bgcolor: tab === i ? s.color : 'rgba(180,120,80,.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Typography sx={{ fontSize: '.65rem', color: tab === i ? '#fff' : '#b08878', fontWeight: 800, lineHeight: 1 }}>
                          {s.list.length}
                        </Typography>
                      </Box>
                    </Box>
                  }
                />
              ))}
            </Tabs>

            {/* Search */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1,
              border: '1px solid rgba(180,120,80,.3)', borderRadius: '12px',
              bgcolor: 'rgba(255,255,255,.85)', px: 1.5, py: .6, mb: .5 }}>
              <Search sx={{ fontSize: 17, color: '#b08878' }} />
              <input
                value={search} onChange={e => setSearch(e.target.value)}
                placeholder={`Search ${SECTIONS[tab].label.toLowerCase()}...`}
                style={{ border: 'none', outline: 'none', background: 'transparent',
                  fontSize: '.88rem', color: '#2d1a10', width: 180, fontFamily: 'inherit' }}
              />
            </Box>
          </Box>

          {/* Section header strip */}
          <Box sx={{ px: 3, py: 1.5, display: 'flex', alignItems: 'center', gap: 1.5,
            bgcolor: `${SECTIONS[tab].bg}`, borderBottom: '1px solid rgba(180,120,80,.08)' }}>
            {React.cloneElement(SECTIONS[tab].icon, { sx: { fontSize: 18, color: SECTIONS[tab].color } })}
            <Typography sx={{ color: SECTIONS[tab].color, fontWeight: 700, fontSize: '.9rem' }}>
              {SECTIONS[tab].label} ({activeList.length} {search ? 'found' : 'total'})
            </Typography>
            {SECTIONS[tab].list.filter(e => !e.role).length > 0 && (
              <Chip label={`${SECTIONS[tab].list.filter(e => !e.role).length} without role`}
                size="small" sx={{ bgcolor: 'rgba(239,68,68,.1)', color: '#dc2626', borderRadius: '8px', fontWeight: 700, fontSize: '.68rem' }} />
            )}
          </Box>

          {renderTable(activeList)}
        </Paper>
      </Box>

      {/* Assign Dialog */}
      <Dialog open={open} onClose={() => !busy && setOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: '20px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>
        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#f97316,#fb923c,#fbbf24)' }} />
        <DialogTitle sx={{ pb: 1.5, pt: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 46, height: 46, background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff', fontWeight: 800 }}>
              {sel?.first_name?.charAt(0)}
            </Avatar>
            <Box>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.05rem' }}>{sel?.first_name} {sel?.last_name}</Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: .3 }}>
                <Typography variant="caption" sx={{ color: '#b08878' }}>{sel?.employee_id}</Typography>
                <Chip label={getCategory(sel || {})} size="small"
                  sx={{ bgcolor: 'rgba(249,115,22,.1)', color: '#c2410c', borderRadius: '6px', fontWeight: 700, fontSize: '.65rem', height: 18 }} />
              </Box>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ px: 3.5, pb: 1 }}>
          <Box sx={{ borderTop: '1px solid rgba(180,120,80,.12)', pt: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>

            <TextField fullWidth select label="Assign Role *" value={form.role}
              onChange={e => setForm(p => ({ ...p, role: e.target.value }))} sx={FSX}>
              <MenuItem value=""><Typography sx={{ color: '#c9a898', fontStyle: 'italic' }}>Select a role</Typography></MenuItem>
              {ROLES.map(r => (
                <MenuItem key={r} value={r}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <RoleChip role={r} />
                    <Typography variant="body2" sx={{ color: '#5a3a2a', textTransform: 'capitalize' }}>{r}</Typography>
                  </Box>
                </MenuItem>
              ))}
            </TextField>

            <TextField fullWidth select label="Reporting Manager" value={form.reporting_manager_id}
              onChange={e => setForm(p => ({ ...p, reporting_manager_id: e.target.value }))} sx={FSX}>
              <MenuItem value=""><Typography sx={{ color: '#c9a898', fontStyle: 'italic' }}>No Manager</Typography></MenuItem>
              {managers.filter(m => m.id !== sel?.id).map(m => (
                <MenuItem key={m.id} value={String(m.id)}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ width: 28, height: 28, fontSize: '.7rem', fontWeight: 800,
                      background: 'linear-gradient(135deg,#8b5cf6,#7c3aed)', color: '#fff' }}>
                      {m.first_name?.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="body2" sx={{ color: '#2d1a10', fontWeight: 700 }}>{m.first_name} {m.last_name}</Typography>
                      <Typography variant="caption" sx={{ color: '#b08878' }}>{m.position}  {m.department_name}</Typography>
                    </Box>
                  </Box>
                </MenuItem>
              ))}
            </TextField>

            <TextField fullWidth label="Project / Team (optional)" value={form.project}
              onChange={e => setForm(p => ({ ...p, project: e.target.value }))}
              placeholder="e.g. Project Alpha, Mobile Team..." sx={FSX} />

            {form.role && (
              <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(249,115,22,.06)', border: '1px solid rgba(249,115,22,.18)' }}>
                <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: 1 }}>
                  Preview
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Typography variant="body2" sx={{ color: '#5a3a2a', fontWeight: 600 }}>{sel?.first_name} {sel?.last_name}</Typography>
                  <Typography variant="caption" sx={{ color: '#b08878' }}>assigned as</Typography>
                  <RoleChip role={form.role} />
                  {form.reporting_manager_id && <>
                    <Typography variant="caption" sx={{ color: '#b08878' }}>reporting to</Typography>
                    <Typography variant="body2" sx={{ color: '#f97316', fontWeight: 700 }}>{getManagerName(form.reporting_manager_id)}</Typography>
                  </>}
                </Box>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2, borderTop: '1px solid rgba(180,120,80,.1)', gap: 1.5 }}>
          <Button onClick={() => setOpen(false)} disabled={busy}
            sx={{ borderRadius: '10px', px: 3, color: '#9a7060', textTransform: 'none', fontWeight: 600 }}>Cancel</Button>
          <Button onClick={save} variant="contained" disabled={!form.role || busy}
            sx={{ borderRadius: '10px', px: 4, textTransform: 'none', fontWeight: 700,
              background: 'linear-gradient(135deg,#f97316,#fb923c)', boxShadow: '0 4px 14px rgba(249,115,22,.35)',
              '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)', transform: 'translateY(-1px)' },
              '&.Mui-disabled': { opacity: .5 } }}>
            {busy ? 'Saving...' : 'Save Assignment'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={delDlg} onClose={() => !busy && setDelDlg(false)} maxWidth="xs" fullWidth
        PaperProps={{ sx: { borderRadius: '18px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>
        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#ef4444,#dc2626)' }} />
        <DialogTitle sx={{ pt: 3.5, pb: 1 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 60, height: 60, borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'linear-gradient(135deg,#ef4444,#dc2626)', boxShadow: '0 8px 24px rgba(239,68,68,.35)' }}>
              <Delete sx={{ color: '#fff', fontSize: 28 }} />
            </Box>
            <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem', textAlign: 'center' }}>Remove Role Assignment?</Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ px: 3.5, pb: 1, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: '#5a3a2a', lineHeight: 1.8 }}>
            This will clear the role and reporting manager for{" "}
            <strong style={{ color: '#f97316' }}>{sel?.first_name} {sel?.last_name}</strong>.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2.5, gap: 1.5 }}>
          <Button fullWidth onClick={() => setDelDlg(false)} disabled={busy}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, color: '#9a7060',
              border: '1px solid rgba(180,120,80,.25)' }}>Cancel</Button>
          <Button fullWidth variant="contained" onClick={doDelete} disabled={busy}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700,
              background: 'linear-gradient(135deg,#ef4444,#dc2626)',
              boxShadow: '0 4px 14px rgba(239,68,68,.3)',
              '&:hover': { background: 'linear-gradient(135deg,#dc2626,#b91c1c)' } }}>
            {busy ? 'Removing...' : 'Yes, Remove'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default ReportingRoles;