import React, { useState, useEffect, useRef } from 'react';
import {
  Box, Typography, Button, Grid, Paper, Chip, Avatar,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, IconButton, Alert, Tabs, Tab, Tooltip,
} from '@mui/material';
import {
  Upload, Download, Delete, Visibility, FolderOpen,
  Description, PictureAsPdf, Image, Article,
  CheckCircle, Schedule, Search,
} from '@mui/icons-material';
import { InputAdornment } from '@mui/material';

// ── CSS animations ─────────────────────────────────────────────────────────────
function injectCSS() {
  if (document.getElementById('hrms-ob-css')) return;
  const s = document.createElement('style');
  s.id = 'hrms-ob-css';
  s.textContent = `
    @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
    @keyframes pgIn   { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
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
  borderRadius: '10px',
  textTransform: 'none',
  fontWeight: 700,
  background: 'linear-gradient(135deg,#f97316,#fb923c)',
  boxShadow: '0 4px 14px rgba(249,115,22,.35)',
  '&:hover': { background: 'linear-gradient(135deg,#ea6c0a,#f97316)', transform: 'translateY(-1px)' },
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

type DocStatus = 'Verified' | 'Pending' | 'Expired';

interface Doc {
  id: number; name: string; employee: string; dept: string;
  type: string; size: string; uploaded: string; status: DocStatus; category: string;
}

const INITIAL_DOCS: Doc[] = [
  { id: 1,  name: 'Employment Contract - Arjun Sharma.pdf',  employee: 'Arjun Sharma', dept: 'Engineering', type: 'pdf', size: '1.2 MB', uploaded: 'Jan 10, 2024', status: 'Verified', category: 'Contracts'  },
  { id: 2,  name: 'Aadhaar Card - Priya Nair.pdf',           employee: 'Priya Nair',   dept: 'Design',      type: 'pdf', size: '0.8 MB', uploaded: 'Feb 03, 2024', status: 'Verified', category: 'ID Proofs'  },
  { id: 3,  name: 'Degree Certificate - Rahul Mehta.pdf',    employee: 'Rahul Mehta',  dept: 'Marketing',   type: 'pdf', size: '2.1 MB', uploaded: 'Feb 15, 2024', status: 'Pending',  category: 'Education'  },
  { id: 4,  name: 'Offer Letter - Sneha Patel.docx',         employee: 'Sneha Patel',  dept: 'HR',          type: 'doc', size: '0.3 MB', uploaded: 'Mar 01, 2024', status: 'Verified', category: 'Contracts'  },
  { id: 5,  name: 'PAN Card - Kiran Reddy.jpg',              employee: 'Kiran Reddy',  dept: 'Engineering', type: 'img', size: '0.5 MB', uploaded: 'Mar 05, 2024', status: 'Verified', category: 'ID Proofs'  },
  { id: 6,  name: 'Payslip March 2024 - Meera Iyer.pdf',    employee: 'Meera Iyer',   dept: 'Finance',     type: 'pdf', size: '0.4 MB', uploaded: 'Mar 10, 2024', status: 'Verified', category: 'Payslips'   },
  { id: 7,  name: 'NDA Agreement - Arjun Sharma.pdf',        employee: 'Arjun Sharma', dept: 'Engineering', type: 'pdf', size: '0.9 MB', uploaded: 'Jan 12, 2024', status: 'Verified', category: 'Contracts'  },
  { id: 8,  name: 'Experience Letter - Rahul Mehta.pdf',     employee: 'Rahul Mehta',  dept: 'Marketing',   type: 'pdf', size: '0.6 MB', uploaded: 'Feb 20, 2024', status: 'Expired',  category: 'Education'  },
];

const CATEGORIES = ['All', 'Contracts', 'ID Proofs', 'Education', 'Payslips', 'Policies'];

const fileIcon = (type: string) => {
  if (type === 'pdf') return <PictureAsPdf sx={{ fontSize: 20, color: '#ef4444' }} />;
  if (type === 'img') return <Image sx={{ fontSize: 20, color: '#06b6d4' }} />;
  if (type === 'doc') return <Article sx={{ fontSize: 20, color: '#3b82f6' }} />;
  return <Description sx={{ fontSize: 20, color: '#9a7060' }} />;
};

const statusChip = (s: DocStatus) => {
  const m: Record<DocStatus, any> = {
    Verified: { bg: 'rgba(34,197,94,.12)',  color: '#15803d', border: 'rgba(34,197,94,.3)',  icon: <CheckCircle sx={{ fontSize: 12 }} /> },
    Pending:  { bg: 'rgba(249,115,22,.12)', color: '#c2410c', border: 'rgba(249,115,22,.3)', icon: <Schedule sx={{ fontSize: 12 }} /> },
    Expired:  { bg: 'rgba(239,68,68,.12)',  color: '#b91c1c', border: 'rgba(239,68,68,.3)',  icon: null },
  };
  const c = m[s];
  return (
    <Chip label={s} size="small"
      sx={{ bgcolor: c.bg, color: c.color, border: `1px solid ${c.border}`, borderRadius: '8px', fontWeight: 700, fontSize: '.72rem' }} />
  );
};

export const DocumentManagement: React.FC = () => {
  const [docs,    setDocs]    = useState<Doc[]>(INITIAL_DOCS);
  const [tab,     setTab]     = useState(0);
  const [cat,     setCat]     = useState('All');
  const [search,  setSearch]  = useState('');
  const [upload,  setUpload]  = useState(false);
  const [preview, setPreview] = useState<Doc | null>(null);
  const [delDoc,  setDelDoc]  = useState<Doc | null>(null);
  const [msg,     setMsg]     = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [form,    setForm]    = useState({ name: '', employee: '', dept: '', category: 'Contracts' });
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { injectCSS(); }, []);

  const filtered = docs.filter(d => {
    const matchCat    = cat === 'All' || d.category === cat;
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
                        d.employee.toLowerCase().includes(search.toLowerCase()) ||
                        d.dept.toLowerCase().includes(search.toLowerCase());
    const matchTab    = tab === 0 || (tab === 1 && d.status === 'Verified') || (tab === 2 && d.status === 'Pending') || (tab === 3 && d.status === 'Expired');
    return matchCat && matchSearch && matchTab;
  });

  const handleUpload = () => {
    if (!form.name || !form.employee) { setMsg({ type: 'error', text: 'Please fill all required fields' }); return; }
    const newDoc: Doc = {
      id: Date.now(), name: form.name, employee: form.employee, dept: form.dept,
      type: 'pdf', size: '0.5 MB',
      uploaded: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'Pending', category: form.category as Doc['category'],
    };
    setDocs(p => [newDoc, ...p]);
    setMsg({ type: 'success', text: 'Document uploaded successfully!' });
    setUpload(false);
    setForm({ name: '', employee: '', dept: '', category: 'Contracts' });
  };

  const verify = (id: number) => {
    setDocs(p => p.map(d => d.id === id ? { ...d, status: 'Verified' } : d));
    setMsg({ type: 'success', text: 'Document verified!' });
  };

  const remove = (id: number) => {
    setDocs(p => p.filter(d => d.id !== id));
    setMsg({ type: 'success', text: 'Document deleted' });
    setDelDoc(null);
  };

  const KPIs = [
    { label: 'Total Documents', val: docs.length,                                   sub: 'All files',        delay: '0s'    },
    { label: 'Verified',        val: docs.filter(d => d.status === 'Verified').length, sub: 'Authenticated', delay: '.07s'  },
    { label: 'Pending Review',  val: docs.filter(d => d.status === 'Pending').length,  sub: 'Awaiting check', delay: '.14s' },
    { label: 'Expired',         val: docs.filter(d => d.status === 'Expired').length,  sub: 'Need renewal',   delay: '.21s' },
  ];

  const DEPTS = ['Engineering', 'Design', 'Marketing', 'HR', 'Finance', 'Operations'];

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
          Document Management
        </Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.82)', mt: 0.5, fontSize: '.88rem' }}>
          Upload, store, verify and manage company documents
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

        {/* ── KPI cards ── */}
        <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
          {KPIs.map((k, i) => (
            <Paper key={k.label} elevation={0} sx={{
              ...CARD_SX, flex: '1 1 130px', p: 2.5, textAlign: 'center',
              animation: `fadeUp .4s ${i * .07}s both`,
              transition: 'all .2s',
              '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 12px 32px rgba(160,80,40,.14)' },
            }}>
              <Box sx={{
                width: 40, height: 40, borderRadius: '12px',
                background: 'linear-gradient(135deg,#f97316,#fb923c)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                mb: 1.5, mx: 'auto', boxShadow: '0 4px 12px rgba(249,115,22,.3)',
              }}>
                <FolderOpen sx={{ color: '#fff', fontSize: 22 }} />
              </Box>
              <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: '#f97316', lineHeight: 1 }}>
                {k.val}
              </Typography>
              <Typography variant="body2" sx={{ color: '#b08878', mt: .5, fontWeight: 600 }}>
                {k.label}
              </Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>{k.sub}</Typography>
            </Paper>
          ))}
        </Box>

        {/* ── Main panel ── */}
        <Paper elevation={0} sx={{ ...CARD_SX, animation: 'fadeUp .4s .28s both', overflow: 'hidden' }}>

          {/* Toolbar */}
          <Box sx={{
            px: 3, py: 2.5, borderBottom: '1px solid rgba(180,120,80,.12)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2,
          }}>
            <Box>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.05rem' }}>
                Documents
              </Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>
                {filtered.length} document{filtered.length !== 1 ? 's' : ''}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <TextField size="small" placeholder="Search documents…" value={search} onChange={e => setSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: '#b08878', fontSize: 18 }} /></InputAdornment> }}
                sx={{ ...FIELD_SX, width: 220,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '10px', fontSize: '.88rem', bgcolor: 'rgba(255,255,255,.8)',
                    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                    '&:hover fieldset': { borderColor: '#f97316' },
                    '&.Mui-focused fieldset': { borderColor: '#f97316' },
                  },
                }} />
              <TextField size="small" select value={cat} onChange={e => setCat(e.target.value)}
                sx={{ ...FIELD_SX, minWidth: 150,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '10px', fontSize: '.88rem', bgcolor: 'rgba(255,255,255,.8)',
                    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                    '&:hover fieldset': { borderColor: '#f97316' },
                    '&.Mui-focused fieldset': { borderColor: '#f97316' },
                  },
                }}>
                {CATEGORIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
              <input ref={fileRef} type="file" hidden onChange={() => {}} />
              <Button variant="contained" startIcon={<Upload />} onClick={() => setUpload(true)} sx={{ ...BTN_PRIMARY, px: 3 }}>
                Upload Document
              </Button>
            </Box>
          </Box>

          {/* Tabs */}
          <Box sx={{ px: 2, borderBottom: '1px solid rgba(180,120,80,.10)' }}>
            <Tabs value={tab} onChange={(_, v) => setTab(v)}
              TabIndicatorProps={{ style: { background: 'linear-gradient(90deg,#f97316,#fb923c)', height: 3, borderRadius: 2 } }}
              sx={{ '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, color: '#9a7060', fontSize: '.85rem', minHeight: 44, '&.Mui-selected': { color: '#f97316', fontWeight: 700 } } }}>
              <Tab label={`All (${docs.length})`} />
              <Tab label={`Verified (${docs.filter(d => d.status === 'Verified').length})`} />
              <Tab label={`Pending (${docs.filter(d => d.status === 'Pending').length})`} />
              <Tab label={`Expired (${docs.filter(d => d.status === 'Expired').length})`} />
            </Tabs>
          </Box>

          {/* Table */}
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TH label="S.No" />
                  <TH label="Document" />
                  <TH label="Employee" />
                  <TH label="Department" />
                  <TH label="Category" />
                  <TH label="Size" />
                  <TH label="Uploaded" />
                  <TH label="Status" />
                  <TH label="Actions" />
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} sx={{ textAlign: 'center', py: 8 }}>
                      <FolderOpen sx={{ fontSize: 46, color: 'rgba(180,120,80,.22)', display: 'block', mx: 'auto', mb: 1.5 }} />
                      <Typography sx={{ color: '#b08878', fontWeight: 600 }}>No documents found</Typography>
                    </TableCell>
                  </TableRow>
                ) : filtered.map((doc, i) => (
                  <TableRow key={doc.id} hover sx={{
                    animation: `fadeUp .35s ${i * .03}s both`,
                    '&:hover': { background: 'rgba(249,115,22,.04)' },
                    '& td': { borderBottom: '1px solid rgba(180,120,80,.08)', py: 1.8 },
                  }}>

                    {/* S.No */}
                    <TableCell>
                      <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700 }}>
                        {i + 1}
                      </Typography>
                    </TableCell>

                    {/* Document */}
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                        {fileIcon(doc.type)}
                        <Typography variant="body2" sx={{ color: '#2d1a10', fontWeight: 700, lineHeight: 1.2, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {doc.name}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Employee */}
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                        <Avatar sx={{
                          width: 34, height: 34, fontSize: '.82rem', fontWeight: 800,
                          background: 'linear-gradient(135deg,#f97316,#fb923c)', color: '#fff',
                        }}>
                          {doc.employee.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ color: '#2d1a10', fontWeight: 700, lineHeight: 1.2 }}>
                            {doc.employee}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#b08878' }}>{doc.dept}</Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    {/* Department */}
                    <TableCell sx={{ color: '#5a3a2a', fontWeight: 600 }}>{doc.dept}</TableCell>

                    {/* Category */}
                    <TableCell>
                      <Chip label={doc.category} size="small"
                        sx={{ bgcolor: 'rgba(249,115,22,.1)', color: '#c2410c', borderRadius: '8px', fontWeight: 700, fontSize: '.72rem' }} />
                    </TableCell>

                    {/* Size */}
                    <TableCell sx={{ color: '#5a3a2a', fontWeight: 600 }}>{doc.size}</TableCell>

                    {/* Uploaded */}
                    <TableCell sx={{ color: '#b08878', fontSize: '.82rem', whiteSpace: 'nowrap' }}>{doc.uploaded}</TableCell>

                    {/* Status */}
                    <TableCell>{statusChip(doc.status)}</TableCell>

                    {/* Actions */}
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: .6, alignItems: 'center' }}>
                        <Tooltip title="Preview">
                          <IconButton size="small" onClick={() => setPreview(doc)}
                            sx={{ bgcolor: 'rgba(249,115,22,.08)', color: '#f97316', borderRadius: '8px',
                              '&:hover': { bgcolor: 'rgba(249,115,22,.2)', transform: 'scale(1.1)' } }}>
                            <Visibility fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Download">
                          <IconButton size="small" onClick={() => setMsg({ type: 'success', text: `Downloading ${doc.name}` })}
                            sx={{ bgcolor: 'rgba(34,197,94,.08)', color: '#16a34a', borderRadius: '8px',
                              '&:hover': { bgcolor: 'rgba(34,197,94,.2)', transform: 'scale(1.1)' } }}>
                            <Download fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {doc.status === 'Pending' && (
                          <Tooltip title="Verify">
                            <IconButton size="small" onClick={() => verify(doc.id)}
                              sx={{ bgcolor: 'rgba(14,165,233,.08)', color: '#0369a1', borderRadius: '8px',
                                '&:hover': { bgcolor: 'rgba(14,165,233,.2)', transform: 'scale(1.1)' } }}>
                              <CheckCircle fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title="Delete">
                          <IconButton size="small" onClick={() => setDelDoc(doc)}
                            sx={{ bgcolor: 'rgba(239,68,68,.08)', color: '#dc2626', borderRadius: '8px',
                              '&:hover': { bgcolor: 'rgba(239,68,68,.2)', transform: 'scale(1.1)' } }}>
                            <Delete fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>

                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>

      {/* ══════════════════════ UPLOAD DIALOG ═════════════════════════════════ */}
      <Dialog open={upload} onClose={() => setUpload(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: '20px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>
        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#f97316,#fb923c,#fbbf24)' }} />
        <DialogTitle sx={{ pb: 1.5, pt: 3, color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem' }}>
          Upload Document
        </DialogTitle>
        <DialogContent sx={{ px: 3.5, pb: 1 }}>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid item xs={12}>
              <Box onClick={() => fileRef.current?.click()} sx={{
                border: '2px dashed rgba(249,115,22,.35)', borderRadius: '14px', p: 4,
                textAlign: 'center', cursor: 'pointer', bgcolor: 'rgba(249,115,22,.04)',
                transition: 'all .18s', '&:hover': { borderColor: '#f97316', bgcolor: 'rgba(249,115,22,.08)' },
              }}>
                <Upload sx={{ fontSize: 40, color: '#f97316', mb: 1 }} />
                <Typography sx={{ color: '#5a3a2a', fontWeight: 600 }}>Click to upload file</Typography>
                <Typography variant="caption" sx={{ color: '#b08878' }}>PDF, DOC, JPG, PNG up to 10MB</Typography>
              </Box>
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Document Name *" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} sx={FIELD_SX} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Employee Name *" value={form.employee} onChange={e => setForm(p => ({ ...p, employee: e.target.value }))} sx={FIELD_SX} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="Department" value={form.dept} onChange={e => setForm(p => ({ ...p, dept: e.target.value }))} sx={FIELD_SX}>
                {DEPTS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth select label="Category" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} sx={FIELD_SX}>
                {CATEGORIES.filter(c => c !== 'All').map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2, borderTop: '1px solid rgba(180,120,80,.1)', gap: 1.5 }}>
          <Button onClick={() => setUpload(false)}
            sx={{ borderRadius: '10px', px: 3, color: '#9a7060', textTransform: 'none', fontWeight: 600,
              '&:hover': { bgcolor: 'rgba(180,120,80,.07)' } }}>
            Cancel
          </Button>
          <Button onClick={handleUpload} variant="contained" sx={{ ...BTN_PRIMARY, px: 4 }}>
            Upload
          </Button>
        </DialogActions>
      </Dialog>

      {/* ══════════════════════ PREVIEW DIALOG ════════════════════════════════ */}
      <Dialog open={!!preview} onClose={() => setPreview(null)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: '20px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>
        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#f97316,#fb923c,#fbbf24)' }} />
        <DialogTitle sx={{ pb: 1.5, pt: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {preview && fileIcon(preview.type)}
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.2 }}>
                {preview?.name}
              </Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>{preview?.employee}</Typography>
            </Box>
            {preview && statusChip(preview.status)}
          </Box>
        </DialogTitle>
        <DialogContent sx={{ px: 3.5, pb: 1 }}>
          {preview && (
            <Grid container spacing={2}>
              {([
                ['Employee',   preview.employee],
                ['Department', preview.dept],
                ['Category',   preview.category],
                ['File Size',  preview.size],
                ['Uploaded',   preview.uploaded],
                ['Status',     preview.status],
              ] as [string, string][]).map(([k, v]) => (
                <Grid item xs={6} key={k}>
                  <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>{k}</Typography>
                  <Typography sx={{ color: '#2d1a10', fontWeight: 700, fontSize: '.9rem' }}>{v}</Typography>
                </Grid>
              ))}
              <Grid item xs={12}>
                <Box sx={{ mt: 1, p: 3, borderRadius: '12px', bgcolor: 'rgba(249,115,22,.05)', border: '1px solid rgba(249,115,22,.15)', textAlign: 'center' }}>
                  <PictureAsPdf sx={{ fontSize: 56, color: 'rgba(239,68,68,.4)' }} />
                  <Typography variant="body2" sx={{ color: '#9a7060', mt: 1 }}>Document preview not available</Typography>
                </Box>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2, borderTop: '1px solid rgba(180,120,80,.1)', gap: 1.5 }}>
          <Button onClick={() => setPreview(null)}
            sx={{ borderRadius: '10px', px: 3, color: '#9a7060', textTransform: 'none', fontWeight: 600,
              '&:hover': { bgcolor: 'rgba(180,120,80,.07)' } }}>
            Close
          </Button>
          <Button variant="contained" startIcon={<Download />}
            onClick={() => setMsg({ type: 'success', text: `Downloading ${preview?.name}` })}
            sx={{ ...BTN_PRIMARY, px: 4 }}>
            Download
          </Button>
        </DialogActions>
      </Dialog>

      {/* ══════════════════════ DELETE CONFIRM ════════════════════════════════ */}
      <Dialog open={!!delDoc} onClose={() => setDelDoc(null)} maxWidth="xs" fullWidth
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
              Delete Document?
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ px: 3.5, pb: 1, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: '#5a3a2a', lineHeight: 1.8 }}>
            Are you sure you want to delete{' '}
            <strong style={{ color: '#f97316' }}>{delDoc?.name}</strong>?
            <br />
            <span style={{ color: '#b08878', fontSize: '.88rem' }}>This action cannot be undone.</span>
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2.5, gap: 1.5 }}>
          <Button fullWidth onClick={() => setDelDoc(null)}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, color: '#9a7060',
              border: '1px solid rgba(180,120,80,.25)', '&:hover': { bgcolor: 'rgba(180,120,80,.07)' } }}>
            Cancel
          </Button>
          <Button fullWidth variant="contained" onClick={() => remove(delDoc!.id)}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700,
              background: 'linear-gradient(135deg,#ef4444,#dc2626)',
              boxShadow: '0 4px 14px rgba(239,68,68,.35)',
              '&:hover': { transform: 'translateY(-1px)' } }}>
            Yes, Delete
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default DocumentManagement;