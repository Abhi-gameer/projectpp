import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Chip,
  Button, Dialog, DialogContent,
  DialogActions, TextField, MenuItem, Snackbar,
  IconButton, Alert, Divider,
} from '@mui/material';
import {
  HealthAndSafety, AttachMoney, CalendarToday,
  AddCircleOutline, Close,
} from '@mui/icons-material';

// ─── Inject keyframes (same as TaskSheet) ─────────────────────────────────────
function injectCSS() {
  if (document.getElementById('benefits-tracker-css')) return;
  const s = document.createElement('style');
  s.id = 'benefits-tracker-css';
  s.textContent = `
    @keyframes cardIn {
      from { opacity: 0; transform: translateY(10px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(12px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(s);
}

// ─── Types ────────────────────────────────────────────────────────────────────
interface BenefitRequest {
  benefitType: string;
  reason: string;
  urgency: string;
}

const EMPTY_FORM: BenefitRequest = { benefitType: '', reason: '', urgency: 'normal' };

const BENEFIT_OPTIONS = [
  'Health Insurance', 'Dental Insurance', 'Vision Insurance',
  'Life Insurance', 'Disability Insurance', 'Paid Time Off Extension',
  'Maternity / Paternity Leave', 'Wellness Allowance',
  'Education / Training Allowance', 'Travel Allowance', 'Other',
];

// ─── Design tokens ────────────────────────────────────────────────────────────
const GLASS_CARD: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
};

const inputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px', fontSize: 14,
    bgcolor: 'rgba(255,255,255,0.7)',
    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
    '&:hover fieldset': { borderColor: '#f97316' },
    '&.Mui-focused fieldset': { borderColor: '#f97316' },
  },
  '& .MuiInputLabel-root.Mui-focused': { color: '#f97316' },
  '& .MuiInputBase-input': { color: '#2d1a10' },
};

// ─── Benefit Card ─────────────────────────────────────────────────────────────
const BenefitCard: React.FC<{
  name: string; type: string; status: string;
  coverage: string; icon: React.ReactNode; index: number;
}> = ({ name, type, status, coverage, icon, index }) => {
  const isActive = status === 'Active';
  return (
    <Box sx={{
      ...GLASS_CARD,
      p: 2.5,
      height: '100%', display: 'flex', flexDirection: 'column',
      opacity: 0, animation: 'cardIn 0.35s ease forwards',
      animationDelay: `${index * 70}ms`,
      transition: 'transform 0.2s, box-shadow 0.2s',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: '0 10px 32px rgba(160,80,40,.13)',
      },
    }}>
      {/* Icon pill */}
      <Box sx={{
        width: 48, height: 48, borderRadius: '12px', mb: 2,
        background: 'linear-gradient(135deg,rgba(249,115,22,.85),rgba(251,146,60,.8))',
        boxShadow: '0 4px 14px rgba(249,115,22,.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#fff',
      }}>
        {icon}
      </Box>

      <Typography sx={{ fontWeight: 800, fontSize: 15, color: '#2d1a10', mb: 0.5 }}>
        {name}
      </Typography>

      <Typography sx={{ fontSize: 12, color: '#9a7060', mb: 0.4 }}>
        Type: <span style={{ color: '#5c3a1e', fontWeight: 600 }}>{type}</span>
      </Typography>

      <Typography sx={{ fontSize: 12, color: '#9a7060', mb: 2 }}>
        Coverage: <span style={{ color: '#2d1a10', fontWeight: 700 }}>{coverage}</span>
      </Typography>

      <Box sx={{ mt: 'auto' }}>
        <Chip
          label={status}
          size="small"
          sx={{
            bgcolor: isActive ? 'rgba(34,197,94,.08)' : 'rgba(251,191,36,.08)',
            color: isActive ? '#15803d' : '#d97706',
            border: `1px solid ${isActive ? 'rgba(34,197,94,.25)' : 'rgba(251,191,36,.35)'}`,
            fontWeight: 700, fontSize: 11,
          }}
        />
      </Box>
    </Box>
  );
};

// ─── Component ────────────────────────────────────────────────────────────────
const BenefitsTracker: React.FC = () => {
  injectCSS();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form,       setForm]       = useState<BenefitRequest>({ ...EMPTY_FORM });
  const [formError,  setFormError]  = useState('');
  const [snack,      setSnack]      = useState({ open: false, msg: '', sev: 'success' as 'success' | 'error' });

  const getToken = () => {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const raw = localStorage.getItem(localStorage.key(i) || '') || '';
        if (raw.startsWith('ey') && raw.split('.').length === 3) return raw;
        try { const p = JSON.parse(raw); const dig = (o: any): string => { for (const v of Object.values(o||{})) { if (typeof v==='string'&&v.startsWith('ey')&&v.split('.').length===3) return v; if (typeof v==='object'){const f=dig(v);if(f)return f;} } return ''; }; const t=dig(p); if(t)return t; } catch {}
      }
    } catch {} return '';
  };

  const iconFor = (type: string) => type === 'Leave' ? <CalendarToday /> : type === 'Insurance' ? <AttachMoney /> : <HealthAndSafety />;

  const [benefits, setBenefits] = useState([
    { name: 'Health Insurance', type: 'Medical',   status: 'Active',    coverage: '₹5,00,000',  icon: <HealthAndSafety /> },
    { name: 'Dental Insurance', type: 'Medical',   status: 'Active',    coverage: '₹1,00,000',  icon: <HealthAndSafety /> },
    { name: 'Life Insurance',   type: 'Insurance', status: 'Active',    coverage: '₹10,00,000', icon: <AttachMoney />     },
    { name: 'Paid Time Off',    type: 'Leave',     status: 'Available', coverage: '21 days',    icon: <CalendarToday />   },
  ]);

  // Load benefits from API
  useEffect(() => {
    const token = getToken();
    fetch('/api/benefits', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && Array.isArray(data) && data.length > 0) {
          setBenefits(data.map((b: any) => ({ ...b, icon: iconFor(b.type) })));
        }
      })
      .catch(() => {});
  }, []);

  const handleOpen  = () => { setForm({ ...EMPTY_FORM }); setFormError(''); setDialogOpen(true); };
  const handleClose = () => { setDialogOpen(false); setFormError(''); };

  const handleSubmit = async () => {
    if (!form.benefitType)    { setFormError('Please select a benefit type.'); return; }
    if (!form.reason.trim())  { setFormError('Please provide a reason for your request.'); return; }
    const token = getToken();
    try {
      await fetch('/api/benefits/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ benefit_type: form.benefitType, reason: form.reason, urgency: form.urgency }),
      });
    } catch {}
    setDialogOpen(false);
    setForm({ ...EMPTY_FORM });
    setFormError('');
    setSnack({ open: true, msg: `Your request for "${form.benefitType}" has been submitted! HR will contact you shortly.`, sev: 'success' });
  };

  return (
    <Box sx={{ p: 3 }}>

      {/* ── Main wrapper card ── */}
      <Box sx={{
        ...GLASS_CARD,
        overflow: 'hidden',
        opacity: 0, animation: 'fadeUp 0.4s ease forwards',
      }}>

        {/* ── Card header ── */}
        <Box sx={{
          px: 3, py: 2.25,
          background: 'linear-gradient(135deg,rgba(249,115,22,.08),rgba(251,146,60,.05))',
          borderBottom: '1px solid rgba(180,120,80,.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: 1.5,
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ p: 0.9, borderRadius: '10px', bgcolor: 'rgba(249,115,22,.1)', display: 'flex' }}>
              <HealthAndSafety sx={{ color: '#f97316', fontSize: 20 }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 17, color: '#2d1a10' }}>
                Benefits Tracker
              </Typography>
              <Typography sx={{ fontSize: 12, color: '#9a7060' }}>
                View and manage your employee benefits
              </Typography>
            </Box>
          </Box>

          <Button
            variant="contained"
            size="small"
            startIcon={<AddCircleOutline />}
            onClick={handleOpen}
            sx={{
              borderRadius: '10px', fontWeight: 700, fontSize: 12, textTransform: 'none',
              background: 'linear-gradient(135deg,#f97316,#fb923c)',
              boxShadow: '0 4px 14px rgba(249,115,22,.35)',
              '&:hover': {
                background: 'linear-gradient(135deg,#ea580c,#f97316)',
                boxShadow: '0 6px 18px rgba(249,115,22,.45)',
                transform: 'translateY(-1px)',
              },
              transition: 'all .2s',
            }}
          >
            Request Benefits
          </Button>
        </Box>

        {/* ── Benefit cards ── */}
        <Box sx={{ p: 3 }}>
          <Grid container spacing={2.5}>
            {benefits.map((b, i) => (
              <Grid item xs={12} sm={6} md={3} key={i}>
                <BenefitCard {...b} index={i} />
              </Grid>
            ))}
          </Grid>

          <Divider sx={{ my: 3, borderColor: 'rgba(180,120,80,.1)' }} />

          {/* ── Request banner ── */}
          <Box sx={{
            p: 2.5, borderRadius: '14px',
            background: 'linear-gradient(135deg,rgba(249,115,22,.06),rgba(251,146,60,.04))',
            border: '1px solid rgba(249,115,22,.18)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 2,
            opacity: 0, animation: 'fadeUp 0.4s ease forwards', animationDelay: '280ms',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ p: 0.75, borderRadius: '8px', bgcolor: 'rgba(249,115,22,.1)', display: 'flex' }}>
                <AddCircleOutline sx={{ color: '#f97316', fontSize: 18 }} />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: 14, color: '#2d1a10' }}>
                  Need Additional Benefits?
                </Typography>
                <Typography sx={{ fontSize: 12, color: '#9a7060' }}>
                  Submit a request and HR will get back to you within 2–3 business days
                </Typography>
              </Box>
            </Box>
            <Button
              variant="outlined"
              size="small"
              startIcon={<AddCircleOutline />}
              onClick={handleOpen}
              sx={{
                borderRadius: '10px', fontWeight: 700, fontSize: 12, textTransform: 'none',
                borderColor: 'rgba(249,115,22,.4)', color: '#f97316',
                '&:hover': {
                  borderColor: '#f97316', bgcolor: 'rgba(249,115,22,.07)',
                  transform: 'translateY(-1px)',
                },
                transition: 'all .2s',
              }}
            >
              Request Benefits
            </Button>
          </Box>
        </Box>
      </Box>

      {/* ══ REQUEST BENEFITS DIALOG ══ */}
      <Dialog
        open={dialogOpen}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px', overflow: 'hidden',
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.85)',
          },
        }}
      >
        {/* Dialog header — orange gradient */}
        <Box sx={{
          background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
          p: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ p: 0.9, borderRadius: '10px', bgcolor: 'rgba(255,255,255,0.2)', display: 'flex' }}>
              <AddCircleOutline sx={{ color: '#fff', fontSize: 20 }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, color: '#fff', fontSize: 16 }}>Request Benefits</Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.75)', fontSize: 12 }}>
                Fill in the details and HR will review your request
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={handleClose}
            sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.15)' } }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>

        <DialogContent sx={{ p: 3 }}>
          {formError && (
            <Box sx={{ mb: 2, px: 1.5, py: 1, borderRadius: '10px', bgcolor: 'rgba(239,68,68,.07)', border: '1px solid rgba(239,68,68,.2)' }}>
              <Typography sx={{ fontSize: 12, color: '#b91c1c', fontWeight: 600 }}>⚠ {formError}</Typography>
            </Box>
          )}

          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField
                select fullWidth required label="Benefit Type"
                value={form.benefitType}
                onChange={e => { setForm({ ...form, benefitType: e.target.value }); setFormError(''); }}
                sx={inputSx}
              >
                {BENEFIT_OPTIONS.map(opt => (
                  <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                select fullWidth label="Urgency"
                value={form.urgency}
                onChange={e => setForm({ ...form, urgency: e.target.value })}
                sx={inputSx}
              >
                <MenuItem value="low">Low — General inquiry</MenuItem>
                <MenuItem value="normal">Normal — Standard request</MenuItem>
                <MenuItem value="high">High — Needed soon</MenuItem>
                <MenuItem value="urgent">Urgent — Immediate need</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth required multiline rows={4}
                label="Reason for Request"
                placeholder="Describe why you need this benefit and any relevant details…"
                value={form.reason}
                onChange={e => { setForm({ ...form, reason: e.target.value }); setFormError(''); }}
                sx={inputSx}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={handleClose} variant="outlined" sx={{
            borderRadius: '10px', textTransform: 'none', fontWeight: 600,
            borderColor: 'rgba(180,120,80,.3)', color: '#9a7060',
            '&:hover': { borderColor: '#f97316', color: '#f97316', bgcolor: 'rgba(249,115,22,.05)' },
          }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSubmit} sx={{
            borderRadius: '10px', textTransform: 'none', fontWeight: 700,
            background: 'linear-gradient(135deg,#f97316,#fb923c)',
            boxShadow: '0 4px 14px rgba(249,115,22,.35)',
            '&:hover': {
              background: 'linear-gradient(135deg,#ea580c,#f97316)',
              boxShadow: '0 6px 18px rgba(249,115,22,.45)',
            },
          }}>
            Submit Request
          </Button>
        </DialogActions>
      </Dialog>

      {/* ══ SNACKBAR ══ */}
      <Snackbar
        open={snack.open}
        autoHideDuration={5000}
        onClose={() => setSnack(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnack(s => ({ ...s, open: false }))}
          severity={snack.sev}
          sx={{
            borderRadius: '12px',
            bgcolor: 'rgba(34,197,94,.1)',
            color: '#15803d',
            border: '1px solid rgba(34,197,94,.25)',
            fontWeight: 600, fontSize: 13,
          }}
        >
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default BenefitsTracker;