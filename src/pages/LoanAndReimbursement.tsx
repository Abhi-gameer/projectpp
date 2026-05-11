import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Grid, Chip,
  Dialog, DialogContent, DialogActions, TextField, IconButton,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Tab, Tabs, Snackbar, Alert, Divider, Tooltip,
} from '@mui/material';
import {
  AttachMoney as MoneyIcon,
  AccountBalance as BankIcon,
  Receipt as ReceiptIcon,
  Add as AddIcon,
  CheckCircle as CheckIcon,
  HourglassEmpty as PendingIcon,
  Cancel as RejectIcon,
  Download as DownloadIcon,
  Close,
} from '@mui/icons-material';

// ─── Inject keyframes (same as TaskSheet) ─────────────────────────────────────
function injectCSS() {
  if (document.getElementById('loan-sheet-css')) return;
  const s = document.createElement('style');
  s.id = 'loan-sheet-css';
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
interface Loan {
  id: number;
  type: string;
  amount: number;
  tenure: number;
  interestRate: number;
  status: 'pending' | 'approved' | 'rejected';
  applicationDate: string;
  purpose: string;
}

interface Reimbursement {
  id: number;
  type: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  submissionDate: string;
  description: string;
  billNumber: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const mockLoans: Loan[] = [
  { id: 1, type: 'Personal Loan', amount: 50000, tenure: 12, interestRate: 8.5, status: 'approved', applicationDate: '2024-01-15', purpose: 'Medical emergency' },
  { id: 2, type: 'Home Loan', amount: 200000, tenure: 60, interestRate: 7.2, status: 'pending', applicationDate: '2024-03-01', purpose: 'Home renovation' },
];

const mockReimbursements: Reimbursement[] = [
  { id: 1, type: 'Medical', amount: 5000, status: 'approved', submissionDate: '2024-02-20', description: 'Doctor consultation and medicines', billNumber: 'MED-2024-001' },
  { id: 2, type: 'Travel', amount: 2500, status: 'pending', submissionDate: '2024-03-05', description: 'Client meeting travel expenses', billNumber: 'TRV-2024-015' },
  { id: 3, type: 'Internet', amount: 999, status: 'approved', submissionDate: '2024-03-01', description: 'Work from home internet reimbursement', billNumber: 'INT-2024-008' },
];

// ─── Design tokens (TaskSheet palette) ───────────────────────────────────────
const CARD: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
};

const STATUS_CFG = {
  approved: { label: 'Approved', color: '#15803d', bg: 'rgba(34,197,94,.08)',  border: 'rgba(34,197,94,.25)',  icon: <CheckIcon   sx={{ fontSize: 14 }} /> },
  pending:  { label: 'Pending',  color: '#d97706', bg: 'rgba(251,191,36,.08)', border: 'rgba(251,191,36,.35)', icon: <PendingIcon sx={{ fontSize: 14 }} /> },
  rejected: { label: 'Rejected', color: '#b91c1c', bg: 'rgba(239,68,68,.08)',  border: 'rgba(239,68,68,.25)',  icon: <RejectIcon  sx={{ fontSize: 14 }} /> },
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

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

// ─── Summary Tile (mirrors TaskSheet SummaryTile) ─────────────────────────────
const SummaryTile: React.FC<{
  label: string; value: string | number; color: string; bg: string; border: string; icon: React.ReactNode;
}> = ({ label, value, color, bg, border, icon }) => (
  <Box sx={{
    flex: 1, p: 1.75, borderRadius: '12px',
    background: 'rgba(255,255,255,0.55)',
    backdropFilter: 'blur(10px)',
    border: `1px solid ${border}`,
    display: 'flex', alignItems: 'center', gap: 1.5,
    transition: 'transform 0.15s, box-shadow 0.15s',
    '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 6px 18px ${border}` },
  }}>
    <Box sx={{ p: 0.75, borderRadius: '8px', bgcolor: bg, color, display: 'flex' }}>
      {icon}
    </Box>
    <Box>
      <Typography sx={{ fontSize: 18, fontWeight: 800, color, lineHeight: 1.1 }}>{value}</Typography>
      <Typography sx={{ fontSize: 11, color: '#9a7060', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {label}
      </Typography>
    </Box>
  </Box>
);

// ─── Status Chip ──────────────────────────────────────────────────────────────
const StatusChip: React.FC<{ status: 'pending' | 'approved' | 'rejected' }> = ({ status }) => {
  const cfg = STATUS_CFG[status];
  return (
    <Chip
      icon={cfg.icon as any}
      label={cfg.label}
      size="small"
      sx={{
        bgcolor: cfg.bg,
        color: cfg.color,
        border: `1px solid ${cfg.border}`,
        fontWeight: 700,
        fontSize: 11,
        '& .MuiChip-icon': { color: cfg.color, ml: '6px' },
      }}
    />
  );
};

// ─── Styled Table Head Cell ───────────────────────────────────────────────────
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

const TD: React.FC<{ children: React.ReactNode; align?: 'left' | 'right' }> = ({ children, align }) => (
  <TableCell align={align} sx={{
    fontSize: 13, color: '#2d1a10',
    borderBottom: '1px solid rgba(180,120,80,.08)',
    py: 1.25,
  }}>
    {children}
  </TableCell>
);

// ─── Component ────────────────────────────────────────────────────────────────
const LoanAndReimbursement: React.FC = () => {
  injectCSS();

  const [activeTab, setActiveTab] = useState(0);
  const [loans] = useState<Loan[]>(mockLoans);
  const [reimbursements] = useState<Reimbursement[]>(mockReimbursements);
  const [openLoanDialog, setOpenLoanDialog] = useState(false);
  const [openReimbDialog, setOpenReimbDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  const [loanForm, setLoanForm] = useState({ type: 'Personal Loan', amount: '', tenure: '12', purpose: '' });
  const [reimbForm, setReimbForm] = useState({ type: 'Medical', amount: '', description: '', billNumber: '' });

  const handleLoanSubmit = () => {
    setSnackbar({ open: true, message: 'Loan application submitted successfully!', severity: 'success' });
    setOpenLoanDialog(false);
    setLoanForm({ type: 'Personal Loan', amount: '', tenure: '12', purpose: '' });
  };

  const handleReimbSubmit = () => {
    setSnackbar({ open: true, message: 'Reimbursement submitted successfully!', severity: 'success' });
    setOpenReimbDialog(false);
    setReimbForm({ type: 'Medical', amount: '', description: '', billNumber: '' });
  };

  // Summary values
  const activeLoans      = loans.filter(l => l.status === 'approved').length;
  const pendingTotal     = loans.filter(l => l.status === 'pending').length + reimbursements.filter(r => r.status === 'pending').length;
  const totalReimbursed  = reimbursements.filter(r => r.status === 'approved').reduce((s, r) => s + r.amount, 0);
  const totalLoanAmount  = loans.filter(l => l.status === 'approved').reduce((s, l) => s + l.amount, 0);

  // ── Dialog header shared style ──────────────────────────────────────────────
  const DialogHeader: React.FC<{ title: string; subtitle: string; icon: React.ReactNode; onClose: () => void }> = ({ title, subtitle, icon, onClose }) => (
    <Box sx={{
      background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
      p: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{ p: 0.9, borderRadius: '10px', bgcolor: 'rgba(255,255,255,0.2)', display: 'flex' }}>
          {icon}
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 800, color: '#fff', fontSize: 16 }}>{title}</Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.75)', fontSize: 12 }}>{subtitle}</Typography>
        </Box>
      </Box>
      <IconButton onClick={onClose}
        sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.15)' } }}>
        <Close fontSize="small" />
      </IconButton>
    </Box>
  );

  return (
    <Box sx={{ p: 3, minHeight: '100vh' }}>

      {/* ── Main Card ── */}
      <Card sx={{ ...CARD, overflow: 'hidden', opacity: 0, animation: 'fadeUp 0.4s ease forwards' }}>

        {/* ── Card Header ── */}
        <Box sx={{
          px: 3, py: 2.25,
          background: 'linear-gradient(135deg,rgba(249,115,22,.08),rgba(251,146,60,.05))',
          borderBottom: '1px solid rgba(180,120,80,.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5,
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ p: 1, borderRadius: '10px', bgcolor: 'rgba(249,115,22,.1)', display: 'flex' }}>
              <BankIcon sx={{ color: '#f97316', fontSize: 20 }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 17, color: '#2d1a10' }}>
                Loan &amp; Reimbursement
              </Typography>
              <Typography sx={{ fontSize: 12, color: '#9a7060' }}>
                Manage your loans and expense reimbursements
              </Typography>
            </Box>
          </Box>

          {/* Action button changes with tab */}
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={() => activeTab === 0 ? setOpenLoanDialog(true) : setOpenReimbDialog(true)}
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
            {activeTab === 0 ? 'Apply for Loan' : 'Submit Reimbursement'}
          </Button>
        </Box>

        <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>

          {/* ── Summary Tiles ── */}
          <Box sx={{ display: 'flex', gap: 1.5, mb: 3, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
            <SummaryTile label="Active Loans"      value={activeLoans}            color="#f97316" bg="rgba(249,115,22,.1)"  border="rgba(249,115,22,.3)"  icon={<MoneyIcon   sx={{ fontSize: 18 }} />} />
            <SummaryTile label="Pending"            value={pendingTotal}           color="#d97706" bg="rgba(251,191,36,.1)"  border="rgba(251,191,36,.3)"  icon={<PendingIcon sx={{ fontSize: 18 }} />} />
            <SummaryTile label="Total Reimbursed"  value={formatCurrency(totalReimbursed)}  color="#15803d" bg="rgba(34,197,94,.1)"   border="rgba(34,197,94,.25)"  icon={<ReceiptIcon sx={{ fontSize: 18 }} />} />
            <SummaryTile label="Loan Sanctioned"   value={formatCurrency(totalLoanAmount)}  color="#7c3aed" bg="rgba(139,92,246,.1)"  border="rgba(139,92,246,.25)" icon={<BankIcon    sx={{ fontSize: 18 }} />} />
          </Box>

          <Divider sx={{ mb: 2.5, borderColor: 'rgba(180,120,80,.1)' }} />

          {/* ── Tabs ── */}
          <Tabs
            value={activeTab}
            onChange={(_, v) => setActiveTab(v)}
            sx={{
              mb: 2.5,
              '& .MuiTabs-indicator': { bgcolor: '#f97316', height: 3, borderRadius: 2 },
              '& .MuiTab-root': {
                textTransform: 'none', fontWeight: 700, fontSize: 13,
                color: '#9a7060', minHeight: 40,
                '&.Mui-selected': { color: '#f97316' },
              },
            }}
          >
            <Tab label="My Loans" />
            <Tab label="Reimbursements" />
          </Tabs>

          {/* ── Loans Table ── */}
          {activeTab === 0 && (
            <TableContainer sx={{
              borderRadius: '12px',
              border: '1px solid rgba(180,120,80,.12)',
              background: 'rgba(255,255,255,0.5)',
              backdropFilter: 'blur(8px)',
            }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TH>ID</TH>
                    <TH>Type</TH>
                    <TH>Amount</TH>
                    <TH>Tenure</TH>
                    <TH>Interest</TH>
                    <TH>Purpose</TH>
                    <TH>Date</TH>
                    <TH>Status</TH>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loans.map((loan, i) => (
                    <TableRow
                      key={loan.id}
                      sx={{
                        opacity: 0, animation: 'cardIn 0.3s ease forwards',
                        animationDelay: `${i * 55}ms`,
                        '&:hover': { bgcolor: 'rgba(249,115,22,.03)' },
                        '&:last-child td': { border: 0 },
                      }}
                    >
                      <TD><Typography sx={{ fontSize: 12, fontWeight: 700, color: '#f97316' }}>#{loan.id}</Typography></TD>
                      <TD>{loan.type}</TD>
                      <TD><Typography sx={{ fontWeight: 700, color: '#2d1a10', fontSize: 13 }}>{formatCurrency(loan.amount)}</Typography></TD>
                      <TD>{loan.tenure} mo.</TD>
                      <TD>{loan.interestRate}%</TD>
                      <TD><Typography sx={{ fontSize: 12, color: '#6b4c3b', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{loan.purpose}</Typography></TD>
                      <TD><Typography sx={{ fontSize: 12, color: '#9a7060' }}>{new Date(loan.applicationDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Typography></TD>
                      <TD><StatusChip status={loan.status} /></TD>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {/* ── Reimbursements Table ── */}
          {activeTab === 1 && (
            <TableContainer sx={{
              borderRadius: '12px',
              border: '1px solid rgba(180,120,80,.12)',
              background: 'rgba(255,255,255,0.5)',
              backdropFilter: 'blur(8px)',
            }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TH>ID</TH>
                    <TH>Type</TH>
                    <TH>Bill No.</TH>
                    <TH>Description</TH>
                    <TH>Amount</TH>
                    <TH>Date</TH>
                    <TH>Status</TH>
                    <TH>Action</TH>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reimbursements.map((r, i) => (
                    <TableRow
                      key={r.id}
                      sx={{
                        opacity: 0, animation: 'cardIn 0.3s ease forwards',
                        animationDelay: `${i * 55}ms`,
                        '&:hover': { bgcolor: 'rgba(249,115,22,.03)' },
                        '&:last-child td': { border: 0 },
                      }}
                    >
                      <TD><Typography sx={{ fontSize: 12, fontWeight: 700, color: '#f97316' }}>#{r.id}</Typography></TD>
                      <TD>{r.type}</TD>
                      <TD><Typography sx={{ fontSize: 12, fontFamily: 'monospace', color: '#6b4c3b' }}>{r.billNumber}</Typography></TD>
                      <TD><Typography sx={{ fontSize: 12, color: '#6b4c3b', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.description}</Typography></TD>
                      <TD><Typography sx={{ fontWeight: 700, color: '#2d1a10', fontSize: 13 }}>{formatCurrency(r.amount)}</Typography></TD>
                      <TD><Typography sx={{ fontSize: 12, color: '#9a7060' }}>{new Date(r.submissionDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Typography></TD>
                      <TD><StatusChip status={r.status} /></TD>
                      <TD>
                        <Tooltip title="Download receipt">
                          <IconButton size="small" sx={{
                            color: '#f97316', bgcolor: 'rgba(249,115,22,.07)',
                            '&:hover': { bgcolor: 'rgba(249,115,22,.15)' },
                            borderRadius: '8px',
                          }}>
                            <DownloadIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </TD>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}

        </CardContent>
      </Card>

      {/* ── Loan Application Dialog ── */}
      <Dialog
        open={openLoanDialog}
        onClose={() => setOpenLoanDialog(false)}
        maxWidth="sm" fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px', overflow: 'hidden',
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.85)',
          },
        }}
      >
        <DialogHeader
          title="Apply for Loan"
          subtitle="Fill in your loan application details"
          icon={<BankIcon sx={{ color: '#fff', fontSize: 20 }} />}
          onClose={() => setOpenLoanDialog(false)}
        />
        <DialogContent sx={{ p: 3 }}>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField fullWidth select label="Loan Type" value={loanForm.type}
                onChange={e => setLoanForm({ ...loanForm, type: e.target.value })}
                SelectProps={{ native: true }} sx={inputSx}>
                <option value="Personal Loan">Personal Loan</option>
                <option value="Home Loan">Home Loan</option>
                <option value="Vehicle Loan">Vehicle Loan</option>
                <option value="Education Loan">Education Loan</option>
                <option value="Medical Loan">Medical Loan</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Amount (₹)" type="number" value={loanForm.amount}
                onChange={e => setLoanForm({ ...loanForm, amount: e.target.value })} sx={inputSx} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Tenure (months)" type="number" value={loanForm.tenure}
                onChange={e => setLoanForm({ ...loanForm, tenure: e.target.value })} sx={inputSx} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline rows={3} label="Purpose"
                placeholder="Describe the purpose of your loan..."
                value={loanForm.purpose}
                onChange={e => setLoanForm({ ...loanForm, purpose: e.target.value })} sx={inputSx} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={() => setOpenLoanDialog(false)} variant="outlined" sx={{
            borderRadius: '10px', textTransform: 'none', fontWeight: 600,
            borderColor: 'rgba(180,120,80,.3)', color: '#9a7060',
            '&:hover': { borderColor: '#f97316', color: '#f97316', bgcolor: 'rgba(249,115,22,.05)' },
          }}>Cancel</Button>
          <Button onClick={handleLoanSubmit} variant="contained" sx={{
            borderRadius: '10px', textTransform: 'none', fontWeight: 700,
            background: 'linear-gradient(135deg,#f97316,#fb923c)',
            boxShadow: '0 4px 14px rgba(249,115,22,.35)',
            '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)', boxShadow: '0 6px 18px rgba(249,115,22,.45)' },
          }}>Submit Application</Button>
        </DialogActions>
      </Dialog>

      {/* ── Reimbursement Dialog ── */}
      <Dialog
        open={openReimbDialog}
        onClose={() => setOpenReimbDialog(false)}
        maxWidth="sm" fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px', overflow: 'hidden',
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.85)',
          },
        }}
      >
        <DialogHeader
          title="Submit Reimbursement"
          subtitle="Fill in your reimbursement details"
          icon={<ReceiptIcon sx={{ color: '#fff', fontSize: 20 }} />}
          onClose={() => setOpenReimbDialog(false)}
        />
        <DialogContent sx={{ p: 3 }}>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField fullWidth select label="Reimbursement Type" value={reimbForm.type}
                onChange={e => setReimbForm({ ...reimbForm, type: e.target.value })}
                SelectProps={{ native: true }} sx={inputSx}>
                <option value="Medical">Medical</option>
                <option value="Travel">Travel</option>
                <option value="Internet">Internet</option>
                <option value="Food">Food</option>
                <option value="Other">Other</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Bill Number" value={reimbForm.billNumber}
                onChange={e => setReimbForm({ ...reimbForm, billNumber: e.target.value })} sx={inputSx} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Amount (₹)" type="number" value={reimbForm.amount}
                onChange={e => setReimbForm({ ...reimbForm, amount: e.target.value })} sx={inputSx} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline rows={3} label="Description"
                placeholder="Describe the expense..."
                value={reimbForm.description}
                onChange={e => setReimbForm({ ...reimbForm, description: e.target.value })} sx={inputSx} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={() => setOpenReimbDialog(false)} variant="outlined" sx={{
            borderRadius: '10px', textTransform: 'none', fontWeight: 600,
            borderColor: 'rgba(180,120,80,.3)', color: '#9a7060',
            '&:hover': { borderColor: '#f97316', color: '#f97316', bgcolor: 'rgba(249,115,22,.05)' },
          }}>Cancel</Button>
          <Button onClick={handleReimbSubmit} variant="contained" sx={{
            borderRadius: '10px', textTransform: 'none', fontWeight: 700,
            background: 'linear-gradient(135deg,#f97316,#fb923c)',
            boxShadow: '0 4px 14px rgba(249,115,22,.35)',
            '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)', boxShadow: '0 6px 18px rgba(249,115,22,.45)' },
          }}>Submit Request</Button>
        </DialogActions>
      </Dialog>

      {/* ── Snackbar ── */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          severity={snackbar.severity}
          sx={{
            borderRadius: '12px',
            bgcolor: snackbar.severity === 'success' ? 'rgba(34,197,94,.1)' : 'rgba(239,68,68,.1)',
            color: snackbar.severity === 'success' ? '#15803d' : '#b91c1c',
            border: `1px solid ${snackbar.severity === 'success' ? 'rgba(34,197,94,.25)' : 'rgba(239,68,68,.25)'}`,
            fontWeight: 600, fontSize: 13,
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default LoanAndReimbursement;