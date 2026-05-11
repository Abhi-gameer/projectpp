import React, { useState } from 'react';
import {
  Box, Typography, Button, Grid, Divider,
  Dialog, DialogContent, DialogActions,
  IconButton, Chip, LinearProgress, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Tooltip,
} from '@mui/material';
import {
  Download as DownloadIcon,
  History as HistoryIcon,
  Close as CloseIcon,
  AccountBalanceWallet as WalletIcon,
  TrendingUp as TrendingIcon,
  ArrowDownward as ArrowDownIcon,
  CheckCircle as CheckCircleIcon,
  Receipt as ReceiptIcon,
  WorkOutline as WorkIcon,
  LocalHospital as MedicalIcon,
  DirectionsBus as TransportIcon,
  Star as StarIcon,
  AccountBalance as TaxIcon,
  AttachMoney as MoneyIcon,
} from '@mui/icons-material';

// ─── Inject keyframes (same as TaskSheet) ─────────────────────────────────────
function injectCSS() {
  if (document.getElementById('salary-widget-css')) return;
  const s = document.createElement('style');
  s.id = 'salary-widget-css';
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
interface SalaryData {
  employeeId: string; employeeName: string;
  salaryMonth: string; lastCreditedDate: string;
  grossSalary: number; basicSalary: number; hra: number;
  allowances: { transport: number; medical: number; special: number };
  deductions: { pf: number; tax: number; other: number };
  netSalary: number;
}

interface PayslipRow {
  id: number; month: string; grossPay: number;
  deductions: number; netPay: number;
  creditedDate: string; status: 'processed' | 'pending';
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

// ─── Design tokens (TaskSheet palette) ────────────────────────────────────────
const GLASS_CARD: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
};

const _inputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px', fontSize: 14,
    bgcolor: 'rgba(255,255,255,0.7)',
    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
    '&:hover fieldset': { borderColor: '#f97316' },
    '&.Mui-focused fieldset': { borderColor: '#f97316' },
  },
  '& .MuiInputLabel-root.Mui-focused': { color: '#f97316' },
};

// ─── Summary Tile — mirrors TaskSheet SummaryTile exactly ─────────────────────
const SummaryTile: React.FC<{
  label: string; value: string; color: string; bg: string; border: string; icon: React.ReactNode;
}> = ({ label, value, color, bg, border, icon }) => (
  <Box sx={{
    flex: 1, minWidth: 140, p: 1.75, borderRadius: '12px',
    background: 'rgba(255,255,255,0.55)',
    backdropFilter: 'blur(10px)',
    border: `1px solid ${border}`,
    display: 'flex', alignItems: 'center', gap: 1.5,
    transition: 'transform 0.15s, box-shadow 0.15s',
    '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 6px 18px ${border}` },
  }}>
    <Box sx={{ p: 0.75, borderRadius: '8px', bgcolor: bg, color, display: 'flex' }}>{icon}</Box>
    <Box>
      <Typography sx={{ fontSize: 18, fontWeight: 800, color, lineHeight: 1.1 }}>{value}</Typography>
      <Typography sx={{ fontSize: 11, color: '#9a7060', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {label}
      </Typography>
    </Box>
  </Box>
);

// ─── Table header / cell helpers ──────────────────────────────────────────────
const TH: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <TableCell sx={{
    fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
    letterSpacing: 0.6, color: '#9a7060',
    borderBottom: '1px solid rgba(180,120,80,.15)',
    py: 1.25, bgcolor: 'rgba(249,115,22,.03)',
  }}>
    {children}
  </TableCell>
);

const TD: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <TableCell sx={{
    fontSize: 13, color: '#2d1a10',
    borderBottom: '1px solid rgba(180,120,80,.08)',
    py: 1.25,
  }}>
    {children}
  </TableCell>
);

// ─── Breakdown row (Payslip dialog) ───────────────────────────────────────────
const BreakdownRow: React.FC<{
  icon: React.ReactNode; label: string; value: number; color: string;
}> = ({ icon, label, value, color }) => (
  <Box sx={{
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    py: 1, px: 1.5, borderRadius: '10px', mb: 0.75,
    bgcolor: 'rgba(255,255,255,0.6)',
    border: '1px solid rgba(180,120,80,.1)',
    transition: 'transform 0.15s', '&:hover': { transform: 'translateX(3px)' },
  }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box sx={{ p: 0.5, borderRadius: '8px', bgcolor: `${color}18`, color, display: 'flex' }}>{icon}</Box>
      <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#5c3a1e' }}>{label}</Typography>
    </Box>
    <Typography sx={{ fontSize: 13, fontWeight: 700, color }}>{fmt(value)}</Typography>
  </Box>
);

// ─── Dialog Header (matches TaskSheet / LoanAndReimbursement) ──────────────────
const DialogHeader: React.FC<{
  title: string; subtitle: string; icon: React.ReactNode; onClose: () => void;
}> = ({ title, subtitle, icon, onClose }) => (
  <Box sx={{
    background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
    p: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Box sx={{ p: 0.9, borderRadius: '10px', bgcolor: 'rgba(255,255,255,0.2)', display: 'flex' }}>{icon}</Box>
      <Box>
        <Typography sx={{ fontWeight: 800, color: '#fff', fontSize: 16 }}>{title}</Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.75)', fontSize: 12 }}>{subtitle}</Typography>
      </Box>
    </Box>
    <IconButton onClick={onClose}
      sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.15)' } }}>
      <CloseIcon fontSize="small" />
    </IconButton>
  </Box>
);

// ─── Section Card wrapper ─────────────────────────────────────────────────────
const SectionCard: React.FC<{
  iconBg: string; iconColor: string; icon: React.ReactNode;
  title: string; subtitle: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  delay?: number;
}> = ({ iconBg, iconColor, icon, title, subtitle, actions, children, delay = 0 }) => (
  <Box sx={{
    ...GLASS_CARD,
    mb: 2.5,
    opacity: 0, animation: 'fadeUp 0.4s ease forwards',
    animationDelay: `${delay}ms`,
    overflow: 'hidden',
  }}>
    <Box sx={{
      px: 3, py: 2.25,
      background: 'linear-gradient(135deg,rgba(249,115,22,.08),rgba(251,146,60,.05))',
      borderBottom: '1px solid rgba(180,120,80,.1)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5,
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{ p: 0.9, borderRadius: '10px', bgcolor: iconBg, display: 'flex' }}>
          {React.cloneElement(icon as React.ReactElement, { sx: { color: iconColor, fontSize: 20 } })}
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: 16, color: '#2d1a10', lineHeight: 1.2 }}>{title}</Typography>
          <Typography sx={{ fontSize: 12, color: '#9a7060' }}>{subtitle}</Typography>
        </Box>
      </Box>
      {actions && <Box sx={{ display: 'flex', gap: 1 }}>{actions}</Box>}
    </Box>
    <Box sx={{ p: 3 }}>{children}</Box>
  </Box>
);

// ─── Component ────────────────────────────────────────────────────────────────
const SalaryWidget: React.FC = () => {
  injectCSS();

  const [openHistory, setOpenHistory] = useState(false);
  const [openPayslip, setOpenPayslip] = useState(false);

  const getToken = () => {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const raw = localStorage.getItem(localStorage.key(i) || '') || '';
        if (raw.startsWith('ey') && raw.split('.').length === 3) return raw;
        try { const p = JSON.parse(raw); const dig = (o: any): string => { for (const v of Object.values(o||{})) { if (typeof v==='string'&&v.startsWith('ey')&&v.split('.').length===3) return v; if (typeof v==='object'){const f=dig(v);if(f)return f;} } return ''; }; const t=dig(p); if(t)return t; } catch {}
      }
    } catch {} return '';
  };

  const defaultSalary: SalaryData = {
    employeeId: '—', employeeName: '—',
    salaryMonth: new Date().toLocaleString('en-IN',{month:'long',year:'numeric'}),
    lastCreditedDate: '—',
    grossSalary: 0, basicSalary: 0, hra: 0,
    allowances: { transport: 0, medical: 0, special: 0 },
    deductions: { pf: 0, tax: 0, other: 0 },
    netSalary: 0,
  };

  const [salaryData, setSalaryData] = useState<SalaryData>(defaultSalary);
  const [payslipHistory, setPayslipHistory] = useState<PayslipRow[]>([]);
  const [salaryLoading, setSalaryLoading] = useState(true);

  React.useEffect(() => {
    const token = getToken();
    const headers: any = token ? { Authorization: `Bearer ${token}` } : {};
    // Fetch current salary — maps users table columns to SalaryData shape
    fetch('/api/salary', { headers })
      .then(r => r.ok ? r.json() : null)
      .then((data: any) => {
        if (data) {
          const basic     = parseFloat(data.basic_salary  ?? data.basicSalary)  || 0;
          const hra       = parseFloat(data.hra)                                 || 0;
          const transport = parseFloat(data.transport_allowance ?? data.allowances?.transport) || 0;
          const medical   = parseFloat(data.medical_allowance   ?? data.allowances?.medical)   || 0;
          const special   = parseFloat(data.special_allowance   ?? data.allowances?.special)   || 0;
          const pf        = parseFloat(data.pf_deduction  ?? data.deductions?.pf)   || 0;
          const tax       = parseFloat(data.tax_deduction ?? data.deductions?.tax)   || 0;
          const other     = parseFloat(data.other_deductions ?? data.deductions?.other) || 0;

          const gross  = basic + hra + transport + medical + special;
          const net    = gross - pf - tax - other;

          setSalaryData({
            employeeId:      data.employee_id   || data.employeeId   || '—',
            employeeName:    data.employee_name || data.employeeName ||
                             `${data.first_name || ''} ${data.last_name || ''}`.trim() || '—',
            salaryMonth:     data.salary_month  || data.salaryMonth  ||
                             new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
            lastCreditedDate: data.last_credited_date || data.lastCreditedDate || '—',
            grossSalary:  data.gross_salary ?? data.grossSalary ?? gross,
            basicSalary:  basic,
            hra,
            allowances:   { transport, medical, special },
            deductions:   { pf, tax, other },
            netSalary:    data.net_salary ?? data.netSalary ?? net,
          });
        }
      })
      .catch(() => {})
      .finally(() => setSalaryLoading(false));

    // Fetch payslip history; if empty, auto-generate current month then re-fetch
    const fetchHistory = () =>
      fetch('/api/salary/history', { headers })
        .then(r => r.ok ? r.json() : [])
        .then((rows: any[]) => {
          if (rows.length) {
            setPayslipHistory(rows.map((r: any) => ({
              id:          r.id,
              month:       new Date(r.year, r.month - 1).toLocaleString('en-IN',{month:'long',year:'numeric'}),
              grossPay:    parseFloat(r.gross_pay)   || 0,
              deductions:  parseFloat(r.deductions)  || 0,
              netPay:      parseFloat(r.net_pay)     || 0,
              creditedDate: r.credited_date ? new Date(r.credited_date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '—',
              status:      r.status || 'processed',
            })));
          } else {
            // Auto-generate this month's payslip then fetch again
            fetch('/api/salary/payslip/generate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...headers },
              body: JSON.stringify({}),
            }).then(() => fetchHistory()).catch(() => {});
          }
        })
        .catch(() => {});

    fetchHistory();
  }, []);

  const totalAllowances = salaryData.allowances.transport + salaryData.allowances.medical + salaryData.allowances.special;
  const totalDeductions = salaryData.deductions.pf + salaryData.deductions.tax + salaryData.deductions.other;
  const totalEarnings   = salaryData.basicSalary + salaryData.hra + totalAllowances;
  const grossToNet = salaryData.grossSalary > 0
    ? Math.round((salaryData.netSalary / salaryData.grossSalary) * 100)
    : 0;

  const ytdEarnings   = payslipHistory.reduce((s, p) => s + p.grossPay, 0);
  const ytdDeductions = payslipHistory.reduce((s, p) => s + p.deductions, 0);
  // Tax paid YTD: use tax_deduction per month × number of payslips processed
  const ytdTax        = salaryData.deductions.tax * payslipHistory.filter(p => p.status === 'processed').length;
  const ytdNet        = payslipHistory.reduce((s, p) => s + p.netPay, 0);

  const salaryStructure = [
    { label: 'Basic Salary',      value: salaryData.basicSalary,        color: '#f97316' },
    { label: 'HRA',               value: salaryData.hra,                color: '#7c3aed' },
    { label: 'Special Allowance', value: salaryData.allowances.special, color: '#059669' },
    { label: 'PF (Employee)',     value: salaryData.deductions.pf,       color: '#b91c1c' },
    { label: 'PF (Employer)',     value: salaryData.deductions.pf,       color: '#b91c1c' },
    { label: 'Professional Tax',  value: salaryData.deductions.tax,          color: '#d97706' },
    { label: 'Gross Salary',      value: salaryData.grossSalary,        color: '#059669' },
    { label: 'Net Salary',        value: salaryData.netSalary,          color: '#15803d' },
  ];

  const handleDownload = () => alert('Payslip download initiated!');

  // Shared outlined button style
  const outlinedBtnSx = {
    borderRadius: '10px', textTransform: 'none', fontWeight: 600, fontSize: 12,
    borderColor: 'rgba(180,120,80,.3)', color: '#9a7060',
    '&:hover': { borderColor: '#f97316', color: '#f97316', bgcolor: 'rgba(249,115,22,.05)' },
  };

  const gradientBtnSx = {
    borderRadius: '10px', textTransform: 'none', fontWeight: 700,
    background: 'linear-gradient(135deg,#f97316,#fb923c)',
    boxShadow: '0 4px 14px rgba(249,115,22,.35)',
    '&:hover': {
      background: 'linear-gradient(135deg,#ea580c,#f97316)',
      boxShadow: '0 6px 18px rgba(249,115,22,.45)',
      transform: 'translateY(-1px)',
    },
    transition: 'all .2s',
  };

  return (
    <>
      <Box sx={{ p: { xs: 2, md: 3 } }}>
        {salaryLoading && (
          <Box sx={{ textAlign: 'center', py: 4, color: '#f97316' }}>
            <Typography>Loading salary data…</Typography>
          </Box>
        )}

        {/* ── YTD Summary Tiles ── */}
        <Box sx={{
          display: 'flex', gap: 1.5, mb: 3, flexWrap: { xs: 'wrap', sm: 'nowrap' },
          opacity: 0, animation: 'fadeUp 0.35s ease forwards',
        }}>
          <SummaryTile label="YTD Earnings"   value={fmt(ytdEarnings)}   color="#f97316" bg="rgba(249,115,22,.1)"  border="rgba(249,115,22,.3)"  icon={<MoneyIcon    sx={{ fontSize: 18 }} />} />
          <SummaryTile label="YTD Deductions" value={fmt(ytdDeductions)} color="#b91c1c" bg="rgba(239,68,68,.08)"  border="rgba(239,68,68,.25)"  icon={<ArrowDownIcon sx={{ fontSize: 18 }} />} />
          <SummaryTile label="YTD Tax Paid"   value={fmt(ytdTax)}        color="#7c3aed" bg="rgba(139,92,246,.1)"  border="rgba(139,92,246,.25)" icon={<TaxIcon       sx={{ fontSize: 18 }} />} />
          <SummaryTile label="YTD Net Paid"   value={fmt(ytdNet)}        color="#15803d" bg="rgba(34,197,94,.1)"   border="rgba(34,197,94,.25)"  icon={<WalletIcon    sx={{ fontSize: 18 }} />} />
        </Box>

        {/* ── Salary Structure ── */}
        <SectionCard
          iconBg="rgba(249,115,22,.1)" iconColor="#f97316" icon={<WalletIcon />}
          title="Salary Structure" subtitle="Current monthly breakdown"
          delay={80}
        >
          {/* Grid of structure items */}
          <Box sx={{
            display: 'flex', flexWrap: 'wrap',
            border: '1px solid rgba(180,120,80,.12)',
            borderRadius: '12px', overflow: 'hidden', mb: 2.5,
          }}>
            {salaryStructure.map((item, i) => (
              <Box key={item.label} sx={{
                flex: '1 1 110px', minWidth: 100,
                px: 2, py: 1.75,
                borderRight: i < salaryStructure.length - 1 ? '1px solid rgba(180,120,80,.1)' : 'none',
                bgcolor: 'rgba(255,255,255,0.5)',
                '&:hover': { bgcolor: 'rgba(249,115,22,.04)' },
                transition: 'background 0.15s',
              }}>
                <Typography sx={{ fontSize: 11, color: '#9a7060', fontWeight: 600, mb: 0.5, whiteSpace: 'nowrap' }}>
                  {item.label}
                </Typography>
                <Typography sx={{ fontSize: 17, fontWeight: 900, color: item.color, lineHeight: 1 }}>
                  {fmt(item.value)}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* Gross-to-Net ratio bar */}
          <Box sx={{
            px: 2.5, py: 2, borderRadius: '12px',
            bgcolor: 'rgba(34,197,94,.04)',
            border: '1px solid rgba(34,197,94,.2)',
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#15803d' }}>Gross to Net Ratio</Typography>
              <Typography sx={{ fontSize: 13, fontWeight: 800, color: '#15803d' }}>{grossToNet}%</Typography>
            </Box>
            <LinearProgress variant="determinate" value={grossToNet} sx={{
              height: 10, borderRadius: 5,
              bgcolor: 'rgba(34,197,94,.15)',
              '& .MuiLinearProgress-bar': {
                borderRadius: 5,
                background: 'linear-gradient(90deg,#f97316,#15803d)',
              },
            }} />
          </Box>
        </SectionCard>

        {/* ── Payslip History Table ── */}
        <SectionCard
          iconBg="rgba(249,115,22,.1)" iconColor="#f97316" icon={<ReceiptIcon />}
          title="Payslip History" subtitle="Download your monthly payslips"
          delay={160}
          actions={
            <>
              <Button variant="outlined" size="small" startIcon={<HistoryIcon />}
                onClick={() => setOpenHistory(true)} sx={outlinedBtnSx}>
                Salary History
              </Button>
              <Button variant="outlined" size="small" startIcon={<TrendingIcon />}
                onClick={() => setOpenPayslip(true)} sx={outlinedBtnSx}>
                Full Payslip
              </Button>
            </>
          }
        >
          <TableContainer sx={{
            borderRadius: '12px',
            border: '1px solid rgba(180,120,80,.12)',
            background: 'rgba(255,255,255,0.5)',
            backdropFilter: 'blur(8px)',
          }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {['Month', 'Gross Pay', 'Deductions', 'Net Pay', 'Credited', 'Status', 'Download'].map(h => (
                    <TH key={h}>{h}</TH>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {payslipHistory.map((p, i) => (
                  <TableRow key={p.id} sx={{
                    opacity: 0, animation: 'cardIn 0.3s ease forwards',
                    animationDelay: `${i * 55}ms`,
                    '&:hover': { bgcolor: 'rgba(249,115,22,.03)' },
                    '&:last-child td': { border: 0 },
                  }}>
                    <TD>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: 13, color: '#2d1a10' }}>{p.month}</Typography>
                        {i === 0 && (
                          <Chip label="Latest" size="small" sx={{
                            bgcolor: 'rgba(249,115,22,.1)', color: '#f97316',
                            border: '1px solid rgba(249,115,22,.3)',
                            fontWeight: 700, fontSize: 10, height: 18,
                          }} />
                        )}
                      </Box>
                    </TD>
                    <TD><Typography sx={{ fontSize: 13, color: '#15803d', fontWeight: 600 }}>{fmt(p.grossPay)}</Typography></TD>
                    <TD><Typography sx={{ fontSize: 13, color: '#b91c1c', fontWeight: 600 }}>{fmt(p.deductions)}</Typography></TD>
                    <TD><Typography sx={{ fontSize: 13, fontWeight: 800, color: '#2d1a10' }}>{fmt(p.netPay)}</Typography></TD>
                    <TD><Typography sx={{ fontSize: 12, color: '#9a7060' }}>{p.creditedDate}</Typography></TD>
                    <TD>
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5,
                        px: 1.25, py: 0.3, borderRadius: '20px',
                        bgcolor: 'rgba(34,197,94,.08)', border: '1px solid rgba(34,197,94,.25)' }}>
                        <CheckCircleIcon sx={{ fontSize: 11, color: '#15803d' }} />
                        <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#15803d', textTransform: 'capitalize' }}>
                          {p.status}
                        </Typography>
                      </Box>
                    </TD>
                    <TD>
                      <Tooltip title="Download PDF">
                        <IconButton size="small" onClick={handleDownload} sx={{
                          color: '#f97316', bgcolor: 'rgba(249,115,22,.07)',
                          border: '1px solid rgba(249,115,22,.2)',
                          borderRadius: '8px',
                          '&:hover': { bgcolor: 'rgba(249,115,22,.15)' },
                        }}>
                          <DownloadIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </Tooltip>
                    </TD>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </SectionCard>
      </Box>

      {/* ════════════ SALARY HISTORY DIALOG ════════════ */}
      <Dialog open={openHistory} onClose={() => setOpenHistory(false)} maxWidth="sm" fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px', overflow: 'hidden',
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.85)',
          },
        }}>
        <DialogHeader
          title="Salary History"
          subtitle="Monthly net salary overview"
          icon={<HistoryIcon sx={{ color: '#fff', fontSize: 20 }} />}
          onClose={() => setOpenHistory(false)}
        />
        <DialogContent sx={{ p: 3 }}>
          {payslipHistory.map((item, idx) => (
            <Box key={idx} sx={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              p: 2, mb: 1.5, borderRadius: '12px',
              bgcolor: idx === 0 ? 'rgba(249,115,22,.05)' : 'rgba(255,255,255,0.5)',
              border: `1.5px solid ${idx === 0 ? 'rgba(249,115,22,.25)' : 'rgba(180,120,80,.12)'}`,
              opacity: 0, animation: 'cardIn 0.3s ease forwards',
              animationDelay: `${idx * 50}ms`,
              transition: 'transform 0.15s', '&:hover': { transform: 'translateX(3px)' },
            }}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.25 }}>
                  <Typography fontWeight={700} fontSize={14} sx={{ color: '#2d1a10' }}>{item.month}</Typography>
                  {idx === 0 && (
                    <Chip label="Latest" size="small" sx={{
                      bgcolor: 'rgba(249,115,22,.1)', color: '#f97316',
                      border: '1px solid rgba(249,115,22,.3)',
                      fontWeight: 700, fontSize: 10, height: 18,
                    }} />
                  )}
                </Box>
                <Typography fontSize={12} sx={{ color: '#9a7060' }}>Credited: {item.creditedDate}</Typography>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography fontWeight={800} fontSize={16} sx={{ color: '#f97316' }}>{fmt(item.netPay)}</Typography>
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, mt: 0.3,
                  px: 1, py: 0.15, borderRadius: '20px',
                  bgcolor: 'rgba(34,197,94,.08)', border: '1px solid rgba(34,197,94,.22)' }}>
                  <CheckCircleIcon sx={{ fontSize: 10, color: '#15803d' }} />
                  <Typography sx={{ fontSize: 10, fontWeight: 600, color: '#15803d' }}>Credited</Typography>
                </Box>
              </Box>
            </Box>
          ))}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setOpenHistory(false)} variant="outlined" sx={{
            borderRadius: '10px', textTransform: 'none', fontWeight: 600,
            borderColor: 'rgba(180,120,80,.3)', color: '#9a7060',
            '&:hover': { borderColor: '#f97316', color: '#f97316', bgcolor: 'rgba(249,115,22,.05)' },
          }}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* ════════════ FULL PAYSLIP DIALOG ════════════ */}
      <Dialog open={openPayslip} onClose={() => setOpenPayslip(false)} maxWidth="sm" fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px', overflow: 'hidden',
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.85)',
          },
        }}>
        <DialogHeader
          title={`Payslip — ${salaryData.salaryMonth}`}
          subtitle="Detailed salary breakdown"
          icon={<ReceiptIcon sx={{ color: '#fff', fontSize: 20 }} />}
          onClose={() => setOpenPayslip(false)}
        />
        <DialogContent sx={{ p: 3 }}>

          {/* Employee info panel */}
          <Box sx={{
            p: 2, mb: 2.5, borderRadius: '12px',
            bgcolor: 'rgba(249,115,22,.05)',
            border: '1px solid rgba(249,115,22,.2)',
          }}>
            <Grid container spacing={1}>
              {[
                ['Employee', salaryData.employeeName],
                ['Employee ID', salaryData.employeeId],
                ['Month', salaryData.salaryMonth],
                ['Credit Date', salaryData.lastCreditedDate],
              ].map(([k, v]) => (
                <Grid size={6} key={k}>
                  <Typography sx={{ fontSize: 11, color: '#9a7060', textTransform: 'uppercase', letterSpacing: 0.4 }}>{k}</Typography>
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#2d1a10' }}>{v}</Typography>
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* Earnings */}
          <Typography sx={{ fontWeight: 700, fontSize: 13, color: '#15803d', mb: 1 }}>Earnings</Typography>
          <Box sx={{ p: 1.5, borderRadius: '12px', bgcolor: 'rgba(34,197,94,.03)', border: '1px solid rgba(34,197,94,.15)', mb: 2 }}>
            <BreakdownRow icon={<WorkIcon sx={{ fontSize: 14 }} />}      label="Basic Salary"     value={salaryData.basicSalary}          color="#f97316" />
            <BreakdownRow icon={<StarIcon sx={{ fontSize: 14 }} />}      label="HRA"              value={salaryData.hra}                  color="#7c3aed" />
            <BreakdownRow icon={<TransportIcon sx={{ fontSize: 14 }} />} label="Transport Allow." value={salaryData.allowances.transport} color="#0891b2" />
            <BreakdownRow icon={<MedicalIcon sx={{ fontSize: 14 }} />}   label="Medical Allow."   value={salaryData.allowances.medical}   color="#15803d" />
            <BreakdownRow icon={<TrendingIcon sx={{ fontSize: 14 }} />}  label="Special Allow."   value={salaryData.allowances.special}   color="#d97706" />
            <Divider sx={{ my: 1, borderColor: 'rgba(34,197,94,.2)' }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 0.5 }}>
              <Typography fontWeight={700} fontSize={13} color="#15803d">Total Earnings</Typography>
              <Typography fontWeight={800} fontSize={13} color="#15803d">{fmt(totalEarnings)}</Typography>
            </Box>
          </Box>

          {/* Deductions */}
          <Typography sx={{ fontWeight: 700, fontSize: 13, color: '#b91c1c', mb: 1 }}>Deductions</Typography>
          <Box sx={{ p: 1.5, borderRadius: '12px', bgcolor: 'rgba(239,68,68,.03)', border: '1px solid rgba(239,68,68,.15)', mb: 2.5 }}>
            <BreakdownRow icon={<WalletIcon sx={{ fontSize: 14 }} />}  label="Provident Fund" value={salaryData.deductions.pf}    color="#b91c1c" />
            <BreakdownRow icon={<ReceiptIcon sx={{ fontSize: 14 }} />} label="Income Tax"     value={salaryData.deductions.tax}   color="#9f1239" />
            <BreakdownRow icon={<StarIcon sx={{ fontSize: 14 }} />}    label="Other"          value={salaryData.deductions.other} color="#7c3aed" />
            <Divider sx={{ my: 1, borderColor: 'rgba(239,68,68,.2)' }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 0.5 }}>
              <Typography fontWeight={700} fontSize={13} color="#b91c1c">Total Deductions</Typography>
              <Typography fontWeight={800} fontSize={13} color="#b91c1c">{fmt(totalDeductions)}</Typography>
            </Box>
          </Box>

          {/* Net Salary — orange gradient pill */}
          <Box sx={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            p: 2.5, borderRadius: '14px',
            background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
            boxShadow: '0 6px 20px rgba(249,115,22,.35)',
          }}>
            <Typography fontWeight={700} fontSize={16} color="#fff">Net Salary</Typography>
            <Typography fontWeight={900} fontSize={26} color="#fff">{fmt(salaryData.netSalary)}</Typography>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={() => setOpenPayslip(false)} variant="outlined" sx={{
            borderRadius: '10px', textTransform: 'none', fontWeight: 600,
            borderColor: 'rgba(180,120,80,.3)', color: '#9a7060',
            '&:hover': { borderColor: '#f97316', color: '#f97316', bgcolor: 'rgba(249,115,22,.05)' },
          }}>Close</Button>
          <Button onClick={handleDownload} variant="contained" startIcon={<DownloadIcon />} sx={gradientBtnSx}>
            Download PDF
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SalaryWidget;