// src/pages/PayrollManagement.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Paper, Button, Chip, Avatar,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, LinearProgress, Divider, Alert, Tabs, Tab,
  InputAdornment, IconButton, Tooltip,
} from '@mui/material';
import {
  Payments, AccountBalance, Receipt, TrendingUp, People,
  CheckCircle, HourglassEmpty, Download, Visibility,
  Add, Send, BarChart, MoneyOff, AssignmentTurnedIn,
  Email, Calculate, AccountBalanceWallet, GavelRounded,
} from '@mui/icons-material';

function injectCSS() {
  if (document.getElementById('hrms-ob-css')) return;
  const s = document.createElement('style');
  s.id = 'hrms-ob-css';
  s.textContent = `
    @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
    @keyframes pgIn   { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
  `;
  document.head.appendChild(s);
}

const CARD: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
  animation: 'fadeUp .4s both',
};
const FIELD: any = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px', background: 'rgba(255,255,255,0.72)',
    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
    '&:hover fieldset': { borderColor: '#f97316' },
    '&.Mui-focused fieldset': { borderColor: '#f97316' },
  },
  '& label.Mui-focused': { color: '#f97316' },
};
const BTN: any = {
  borderRadius: '10px', textTransform: 'none', fontWeight: 700,
  background: 'linear-gradient(135deg,#f97316,#fb923c)',
  boxShadow: '0 4px 14px rgba(249,115,22,.35)',
  '&:hover': { background: 'linear-gradient(135deg,#ea6c0a,#f97316)', transform: 'translateY(-1px)' },
};
const BTN_OUT: any = {
  borderRadius: '10px', textTransform: 'none', fontWeight: 600,
  borderColor: 'rgba(249,115,22,.4)', color: '#f97316',
  '&:hover': { bgcolor: 'rgba(249,115,22,.08)', borderColor: '#f97316' },
};

const TH = ({ children }: { children: React.ReactNode }) => (
  <TableCell sx={{
    color: '#7c4a1e', fontWeight: 700, fontSize: '0.74rem',
    textTransform: 'uppercase', letterSpacing: '0.07em', py: 2,
    borderBottom: '1px solid rgba(249,115,22,.15)',
    background: 'linear-gradient(135deg,rgba(249,115,22,.09),rgba(251,146,60,.04))',
    whiteSpace: 'nowrap',
  }}>{children}</TableCell>
);

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const NOW = new Date();
const CUR_MONTH = `${MONTHS[NOW.getMonth()]} ${NOW.getFullYear()}`;

const EMP_INIT = [
  { id:1, name:'Arjun Sharma',  dept:'Engineering', role:'Senior Developer',  basic:65000, hra:26000, travel:3000, medical:1500, special:5000, pf:7800, esi:0,   pt:200, tds:5200, loan:0,    days:26, present:24, leaves:2, bank:'SBI ****4521',   status:'pending',   email:'arjun@company.com' },
  { id:2, name:'Priya Nair',    dept:'Design',      role:'UI/UX Designer',    basic:52000, hra:20800, travel:2500, medical:1500, special:4000, pf:6240, esi:0,   pt:200, tds:3800, loan:2000, days:26, present:26, leaves:0, bank:'HDFC ****8832',  status:'approved',  email:'priya@company.com' },
  { id:3, name:'Rahul Mehta',   dept:'Marketing',   role:'Marketing Manager', basic:70000, hra:28000, travel:3500, medical:1500, special:6000, pf:8400, esi:0,   pt:200, tds:6500, loan:0,    days:26, present:22, leaves:4, bank:'ICICI ****2210', status:'pending',   email:'rahul@company.com' },
  { id:4, name:'Sneha Patel',   dept:'HR',          role:'HR Executive',      basic:45000, hra:18000, travel:2000, medical:1500, special:3000, pf:5400, esi:675, pt:200, tds:2800, loan:1500, days:26, present:25, leaves:1, bank:'Axis ****9977',  status:'approved',  email:'sneha@company.com' },
  { id:5, name:'Kiran Reddy',   dept:'Engineering', role:'Backend Developer', basic:58000, hra:23200, travel:2800, medical:1500, special:4500, pf:6960, esi:0,   pt:200, tds:4500, loan:3000, days:26, present:26, leaves:0, bank:'SBI ****3344',   status:'processed', email:'kiran@company.com' },
  { id:6, name:'Meera Iyer',    dept:'Finance',     role:'Finance Analyst',   basic:55000, hra:22000, travel:2500, medical:1500, special:4200, pf:6600, esi:0,   pt:200, tds:4000, loan:0,    days:26, present:23, leaves:3, bank:'HDFC ****7761',  status:'processed', email:'meera@company.com' },
];
const LOANS_INIT = [
  { id:1, name:'Priya Nair',   amount:24000, paid:10000, emi:2000, remaining:14000, status:'active',  sanctionDate:'2024-10-01', purpose:'Personal'  },
  { id:2, name:'Sneha Patel',  amount:18000, paid:4500,  emi:1500, remaining:13500, status:'active',  sanctionDate:'2024-11-15', purpose:'Medical'   },
  { id:3, name:'Kiran Reddy',  amount:36000, paid:9000,  emi:3000, remaining:27000, status:'active',  sanctionDate:'2024-09-01', purpose:'Education' },
  { id:4, name:'Arjun Sharma', amount:50000, paid:50000, emi:0,    remaining:0,     status:'closed',  sanctionDate:'2023-06-01', purpose:'Personal'  },
];
const REIMB_INIT = [
  { id:1, name:'Rahul Mehta',  type:'Travel',  amount:4800, desc:'Client visit – Bengaluru', date:'2025-03-01', status:'pending'  },
  { id:2, name:'Arjun Sharma', type:'Medical', amount:2200, desc:'Prescription reimb.',       date:'2025-03-02', status:'approved' },
  { id:3, name:'Meera Iyer',   type:'Office',  amount:1500, desc:'Home office setup',          date:'2025-03-03', status:'rejected' },
  { id:4, name:'Sneha Patel',  type:'Travel',  amount:3200, desc:'Training seminar – Mumbai', date:'2025-03-04', status:'approved' },
];
const SUPP_INIT = [
  { id:1, name:'Arjun Sharma', type:'Arrears',       amount:8500,  month:'Feb 2025', reason:'Increment not processed', status:'pending'  },
  { id:2, name:'Rahul Mehta',  type:'Bonus',          amount:15000, month:'Mar 2025', reason:'Performance bonus Q4',    status:'approved' },
  { id:3, name:'Priya Nair',   type:'Supplementary',  amount:5000,  month:'Mar 2025', reason:'Project completion bonus', status:'pending'  },
];
const DEPT_SPEND = [
  { dept:'Engineering', amount:246000, pct:38, color:'#f97316' },
  { dept:'Marketing',   amount:109500, pct:17, color:'#8b5cf6' },
  { dept:'Design',      amount:80300,  pct:12, color:'#06b6d4' },
  { dept:'HR',          amount:69750,  pct:11, color:'#22c55e' },
  { dept:'Finance',     amount:85250,  pct:13, color:'#ec4899' },
  { dept:'Operations',  amount:57500,  pct:9,  color:'#f59e0b' },
];

type Emp = typeof EMP_INIT[0];
const gross      = (e: Emp) => e.basic + e.hra + e.travel + e.medical + e.special;
const deductions = (e: Emp) => e.pf + e.esi + e.pt + e.tds + e.loan;
const lopAmt     = (e: Emp) => { const g=gross(e); const d=Math.max(0,(e.days-e.present)-e.leaves); return Math.round((g/e.days)*d); };
const netPay     = (e: Emp) => gross(e) - deductions(e) - lopAmt(e);

const statusChip = (s: string) => {
  const map: Record<string,{bg:string;color:string;border:string;label:string}> = {
    pending:   {bg:'rgba(249,115,22,.12)',color:'#c2410c',border:'rgba(249,115,22,.3)',label:'Pending'  },
    approved:  {bg:'rgba(34,197,94,.12)', color:'#15803d',border:'rgba(34,197,94,.3)', label:'Approved' },
    processed: {bg:'rgba(59,130,246,.12)',color:'#1d4ed8',border:'rgba(59,130,246,.3)',label:'Processed'},
    rejected:  {bg:'rgba(239,68,68,.12)', color:'#b91c1c',border:'rgba(239,68,68,.3)', label:'Rejected' },
    active:    {bg:'rgba(34,197,94,.12)', color:'#15803d',border:'rgba(34,197,94,.3)', label:'Active'   },
    closed:    {bg:'rgba(180,120,80,.10)',color:'#7c4a1e',border:'rgba(180,120,80,.2)',label:'Closed'   },
  };
  const m = map[s]||map.pending;
  return <Chip label={m.label} size="small" sx={{bgcolor:m.bg,color:m.color,border:`1px solid ${m.border}`,borderRadius:'8px',fontWeight:700,fontSize:'.72rem'}}/>;
};

const TABS = ['Overview','Processing','Statutory','Loans & Reimb','Supplementary','Payslips','Analytics'];

export const PayrollManagement: React.FC = () => {
  const [tab,        setTab]        = useState(0);
  const [employees,  setEmployees]  = useState(EMP_INIT);
  const [loans,      setLoans]      = useState(LOANS_INIT);
  const [reimbs,     setReimbs]     = useState(REIMB_INIT);
  const [supps,      setSupps]      = useState(SUPP_INIT);
  const [runDlg,     setRunDlg]     = useState(false);
  const [payslipEmp, setPayslipEmp] = useState<Emp|null>(null);
  const [reimbDlg,   setReimbDlg]   = useState(false);
  const [loanDlg,    setLoanDlg]    = useState(false);
  const [suppDlg,    setSuppDlg]    = useState(false);
  const [emailDlg,   setEmailDlg]   = useState(false);
  const [processing, setProcessing] = useState(false);
  const [msg,        setMsg]        = useState<{type:'success'|'error';text:string}|null>(null);
  const [loanForm,   setLoanForm]   = useState({employee:'',amount:'',emi:'',purpose:'Personal',date:''});
  const [reimbForm,  setReimbForm]  = useState({employee:'',type:'Travel',amount:'',desc:'',date:''});
  const [suppForm,   setSuppForm]   = useState({employee:'',type:'Arrears',amount:'',month:'',reason:''});
  const [incForm,    setIncForm]    = useState({employee:'',pct:'',fixed:'',from:''});

  useEffect(() => { injectCSS(); }, []);

  const totalGross  = employees.reduce((s,e)=>s+gross(e),0);
  const totalNet    = employees.reduce((s,e)=>s+netPay(e),0);
  const totalDeducs = employees.reduce((s,e)=>s+deductions(e),0);
  const pfTotal     = employees.reduce((s,e)=>s+e.pf,0);
  const esiTotal    = employees.reduce((s,e)=>s+e.esi,0);
  const ptTotal     = employees.reduce((s,e)=>s+e.pt,0);
  const tdsTotal    = employees.reduce((s,e)=>s+e.tds,0);

  const runPayroll = () => {
    setProcessing(true);
    setTimeout(()=>{
      setEmployees(p=>p.map(e=>({...e,status:'processed' as const})));
      setProcessing(false); setRunDlg(false);
      setMsg({type:'success',text:`Payroll for ${CUR_MONTH} processed for ${employees.length} employees.`});
    },2200);
  };
  const approveReimb = (id:number) => { setReimbs(p=>p.map(r=>r.id===id?{...r,status:'approved'}:r)); setMsg({type:'success',text:'Reimbursement approved.'}); };
  const approveSupp  = (id:number) => { setSupps(p=>p.map(s=>s.id===id?{...s,status:'approved'}:s)); setMsg({type:'success',text:'Payment approved.'}); };
  const applyIncrement = () => {
    if(!incForm.employee||(!incForm.pct&&!incForm.fixed)) return;
    setEmployees(p=>p.map(e=>{
      if(e.name!==incForm.employee) return e;
      const add = (incForm.pct?Math.round(e.basic*parseFloat(incForm.pct)/100):0)+(incForm.fixed?parseInt(incForm.fixed):0);
      const nb = e.basic+add;
      return {...e,basic:nb,pf:Math.round(nb*.12),tds:Math.round(nb*.08)};
    }));
    setMsg({type:'success',text:`Increment applied for ${incForm.employee}.`});
    setIncForm({employee:'',pct:'',fixed:'',from:''});
  };
  const addLoan = () => {
    if(!loanForm.employee||!loanForm.amount) return;
    setLoans(p=>[{id:Date.now(),name:loanForm.employee,amount:parseInt(loanForm.amount),paid:0,emi:parseInt(loanForm.emi)||0,remaining:parseInt(loanForm.amount),status:'active',sanctionDate:loanForm.date||new Date().toISOString().split('T')[0],purpose:loanForm.purpose},...p]);
    setLoanDlg(false); setLoanForm({employee:'',amount:'',emi:'',purpose:'Personal',date:''}); setMsg({type:'success',text:'Loan sanctioned.'});
  };
  const addReimb = () => {
    if(!reimbForm.employee||!reimbForm.amount) return;
    setReimbs(p=>[{id:Date.now(),name:reimbForm.employee,type:reimbForm.type,amount:parseInt(reimbForm.amount),desc:reimbForm.desc,date:reimbForm.date||new Date().toISOString().split('T')[0],status:'pending'},...p]);
    setReimbDlg(false); setReimbForm({employee:'',type:'Travel',amount:'',desc:'',date:''}); setMsg({type:'success',text:'Claim submitted.'});
  };
  const addSupp = () => {
    if(!suppForm.employee||!suppForm.amount) return;
    setSupps(p=>[{id:Date.now(),name:suppForm.employee,type:suppForm.type,amount:parseInt(suppForm.amount),month:suppForm.month||CUR_MONTH,reason:suppForm.reason,status:'pending'},...p]);
    setSuppDlg(false); setSuppForm({employee:'',type:'Arrears',amount:'',month:'',reason:''}); setMsg({type:'success',text:'Supplementary payment added.'});
  };

  // ── Overview ────────────────────────────────────────────────────────────────
  const renderOverview = () => (
    <Box>
      {/* ── Stat cards — same flex layout as LeaveManagement ── */}
      <Box sx={{ display:'flex', gap:2, mb:4, flexWrap:'wrap' }}>
        {([
          { label:'Net Payroll',      val:`₹${totalNet.toLocaleString()}`,    color:'#f97316' },
          { label:'Gross Salary',     val:`₹${totalGross.toLocaleString()}`,  color:'#f97316' },
          { label:'Total Deductions', val:`₹${totalDeducs.toLocaleString()}`, color:'#ef4444' },
          { label:'Employees',        val:String(employees.length),           color:'#f97316' },
        ] as const).map((c,i)=>(
          <Paper key={c.label} elevation={0} sx={{
            ...CARD, flex:'1 1 130px', p:2.5, textAlign:'center',
            animation:`fadeUp .4s ${i*.07}s both`, transition:'all .2s',
            '&:hover':{ transform:'translateY(-3px)', boxShadow:'0 12px 32px rgba(160,80,40,.14)' },
          }}>
            <Typography sx={{ fontSize:'2rem', fontWeight:800, color:c.color, lineHeight:1 }}>{c.val}</Typography>
            <Typography variant="body2" sx={{ color:'#b08878', mt:.5, fontWeight:600 }}>{c.label}</Typography>
          </Paper>
        ))}
      </Box>
      <Grid container spacing={3} sx={{mb:3}}>
        <Grid item xs={12} md={7}>
          <Paper elevation={0} sx={{...CARD,animationDelay:'.22s',p:3}}>
            <Typography sx={{color:'#5a3a2a',fontWeight:700,mb:2.5}}>Payroll Status · {CUR_MONTH}</Typography>
            {[
              {label:'Processed',cnt:employees.filter(e=>e.status==='processed').length,color:'#3b82f6'},
              {label:'Approved', cnt:employees.filter(e=>e.status==='approved').length, color:'#22c55e'},
              {label:'Pending',  cnt:employees.filter(e=>e.status==='pending').length,  color:'#f97316'},
            ].map(s=>(
              <Box key={s.label} sx={{display:'flex',alignItems:'center',mb:2}}>
                <Box sx={{width:10,height:10,borderRadius:'50%',bgcolor:s.color,mr:1.5,flexShrink:0}}/>
                <Typography sx={{color:'#5a3a2a',fontWeight:600,minWidth:90,fontSize:'.88rem'}}>{s.label}</Typography>
                <Box sx={{flex:1,height:8,borderRadius:4,bgcolor:'rgba(180,120,80,.10)',overflow:'hidden',mx:2}}>
                  <Box sx={{height:'100%',borderRadius:4,bgcolor:s.color,width:`${(s.cnt/employees.length)*100}%`,transition:'width .8s ease'}}/>
                </Box>
                <Typography sx={{color:s.color,fontWeight:700,minWidth:24,textAlign:'right',fontSize:'.88rem'}}>{s.cnt}</Typography>
              </Box>
            ))}
            <Divider sx={{my:2.5,borderColor:'rgba(180,120,80,.12)'}}/>
            <Box sx={{display:'flex',gap:2}}>
              <Button variant="contained" onClick={()=>setRunDlg(true)} sx={{...BTN,px:3}}>Run Payroll</Button>
              <Button variant="outlined" sx={BTN_OUT}>Export Report</Button>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={5}>
          <Paper elevation={0} sx={{...CARD,animationDelay:'.28s',p:3}}>
            <Typography sx={{color:'#5a3a2a',fontWeight:700,mb:2.5}}>Salary Breakdown</Typography>
            {[
              {label:'Basic Salaries',val:employees.reduce((s,e)=>s+e.basic,0),color:'#f97316'},
              {label:'HRA',           val:employees.reduce((s,e)=>s+e.hra,0),  color:'#fb923c'},
              {label:'Allowances',    val:employees.reduce((s,e)=>s+e.travel+e.medical+e.special,0),color:'#fbbf24'},
              {label:'PF Deductions', val:pfTotal,  color:'#ef4444'},
              {label:'TDS Deducted',  val:tdsTotal, color:'#8b5cf6'},
            ].map(item=>(
              <Box key={item.label} sx={{display:'flex',justifyContent:'space-between',mb:1.5}}>
                <Box sx={{display:'flex',alignItems:'center',gap:1}}>
                  <Box sx={{width:8,height:8,borderRadius:'50%',bgcolor:item.color}}/>
                  <Typography variant="body2" sx={{color:'#5a3a2a'}}>{item.label}</Typography>
                </Box>
                <Typography variant="body2" sx={{color:item.color,fontWeight:700}}>₹{item.val.toLocaleString()}</Typography>
              </Box>
            ))}
          </Paper>
        </Grid>
      </Grid>
      <Paper elevation={0} sx={{...CARD,animationDelay:'.35s',overflow:'hidden'}}>
        <Box sx={{px:3,py:2.5,borderBottom:'1px solid rgba(180,120,80,.12)'}}>
          <Typography sx={{color:'#5a3a2a',fontWeight:700}}>Employee Payroll Summary</Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead><TableRow><TH>Employee</TH><TH>Department</TH><TH>Gross</TH><TH>Deductions</TH><TH>LOP</TH><TH>Net Pay</TH><TH>Status</TH></TableRow></TableHead>
            <TableBody>
              {employees.map((emp,idx)=>(
                <TableRow key={emp.id} hover sx={{'&:hover':{background:'rgba(249,115,22,.04)'},'& td':{borderBottom:'1px solid rgba(180,120,80,.08)',color:'#5a3a2a'},animation:`fadeUp .35s ${idx*.04}s both`}}>
                  <TableCell>
                    <Box sx={{display:'flex',alignItems:'center',gap:1.2}}>
                      <Avatar sx={{background:'linear-gradient(135deg,#f97316,#fb923c)',color:'#fff',width:32,height:32,fontSize:'.78rem',fontWeight:700}}>{emp.name.charAt(0)}</Avatar>
                      <Box>
                        <Typography variant="body2" sx={{color:'#2d1a10',fontWeight:600}}>{emp.name}</Typography>
                        <Typography variant="caption" sx={{color:'#b08878'}}>{emp.role}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{emp.dept}</TableCell>
                  <TableCell><Typography variant="body2" sx={{fontWeight:600}}>₹{gross(emp).toLocaleString()}</Typography></TableCell>
                  <TableCell><Typography variant="body2" sx={{color:'#ef4444'}}>-₹{deductions(emp).toLocaleString()}</Typography></TableCell>
                  <TableCell><Typography variant="body2" sx={{color:lopAmt(emp)>0?'#ef4444':'#22c55e',fontWeight:600}}>{lopAmt(emp)>0?`-₹${lopAmt(emp).toLocaleString()}`:'NIL'}</Typography></TableCell>
                  <TableCell><Typography variant="body2" sx={{color:'#f97316',fontWeight:700}}>₹{netPay(emp).toLocaleString()}</Typography></TableCell>
                  <TableCell>{statusChip(emp.status)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );

  // ── Processing ──────────────────────────────────────────────────────────────
  const renderProcessing = () => (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper elevation={0} sx={{...CARD,p:3}}>
            <Typography sx={{color:'#5a3a2a',fontWeight:700,mb:.5}}>Monthly Payroll Processing</Typography>
            <Typography variant="body2" sx={{color:'#b08878',mb:3}}>Configure and run payroll for {CUR_MONTH}</Typography>
            <Grid container spacing={2} sx={{mb:3}}>
              <Grid item xs={6}><TextField fullWidth select label="Payroll Month" defaultValue={NOW.getMonth()} sx={FIELD}>{MONTHS.map((m,i)=><MenuItem key={m} value={i}>{m} {NOW.getFullYear()}</MenuItem>)}</TextField></Grid>
              <Grid item xs={6}><TextField fullWidth select label="Processing Mode" defaultValue="auto" sx={FIELD}><MenuItem value="auto">Auto (Attendance-linked)</MenuItem><MenuItem value="manual">Manual Override</MenuItem></TextField></Grid>
              <Grid item xs={6}><TextField fullWidth label="Payment Date" type="date" defaultValue={`${NOW.getFullYear()}-${String(NOW.getMonth()+1).padStart(2,'0')}-28`} InputLabelProps={{shrink:true}} sx={FIELD}/></Grid>
              <Grid item xs={6}><TextField fullWidth select label="Include" defaultValue="all" sx={FIELD}><MenuItem value="all">All Employees</MenuItem><MenuItem value="active">Active Only</MenuItem><MenuItem value="dept">By Department</MenuItem></TextField></Grid>
            </Grid>
            <Box sx={{p:2.5,borderRadius:'14px',bgcolor:'rgba(249,115,22,.06)',border:'1px solid rgba(249,115,22,.15)',mb:3}}>
              <Typography sx={{color:'#c2410c',fontWeight:700,fontSize:'.85rem',mb:1.5}}>Pre-processing Checklist</Typography>
              {[['Attendance records synced',true],['Leave adjustments applied',true],['Loan deductions configured',true],['Statutory deductions ready',true],['Increment updates processed',false],['Reimbursements approved',false]].map(([label,done])=>(
                <Box key={label as string} sx={{display:'flex',alignItems:'center',gap:1.2,mb:.8}}>
                  {done?<CheckCircle sx={{color:'#22c55e',fontSize:17}}/>:<HourglassEmpty sx={{color:'#f97316',fontSize:17}}/>}
                  <Typography variant="body2" sx={{color:done?'#15803d':'#c2410c',fontWeight:600}}>{label as string}</Typography>
                </Box>
              ))}
            </Box>
            <Box sx={{display:'flex',gap:2}}>
              <Button variant="contained" onClick={()=>setRunDlg(true)} sx={{...BTN,px:4}} startIcon={<AssignmentTurnedIn/>}>Process Payroll</Button>
              <Button variant="outlined" sx={BTN_OUT}>Preview Only</Button>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{...CARD,p:3,mb:3}}>
            <Typography sx={{color:'#5a3a2a',fontWeight:700,mb:2}}>Increment Management</Typography>
            <TextField fullWidth select label="Employee" value={incForm.employee} onChange={e=>setIncForm(p=>({...p,employee:e.target.value}))} sx={{...FIELD,mb:2}}>{employees.map(e=><MenuItem key={e.id} value={e.name}>{e.name}</MenuItem>)}</TextField>
            <Grid container spacing={1.5} sx={{mb:1.5}}>
              <Grid item xs={6}><TextField fullWidth label="Increment %" type="number" value={incForm.pct} onChange={e=>setIncForm(p=>({...p,pct:e.target.value}))} sx={FIELD} InputProps={{endAdornment:<InputAdornment position="end">%</InputAdornment>}}/></Grid>
              <Grid item xs={6}><TextField fullWidth label="Fixed Amount" type="number" value={incForm.fixed} onChange={e=>setIncForm(p=>({...p,fixed:e.target.value}))} sx={FIELD} InputProps={{startAdornment:<InputAdornment position="start">₹</InputAdornment>}}/></Grid>
              <Grid item xs={12}><TextField fullWidth label="Effective From" type="date" value={incForm.from} onChange={e=>setIncForm(p=>({...p,from:e.target.value}))} InputLabelProps={{shrink:true}} sx={FIELD}/></Grid>
            </Grid>
            <Button fullWidth variant="contained" onClick={applyIncrement} sx={BTN}>Apply Increment</Button>
          </Paper>
          <Paper elevation={0} sx={{...CARD,p:3}}>
            <Typography sx={{color:'#5a3a2a',fontWeight:700,mb:1}}>Bank Transfer File</Typography>
            <Typography variant="body2" sx={{color:'#b08878',mb:2}}>Generate NEFT/RTGS salary file</Typography>
            {employees.map(emp=>(
              <Box key={emp.id} sx={{display:'flex',justifyContent:'space-between',alignItems:'center',mb:1,p:1.2,borderRadius:'8px',bgcolor:'rgba(249,115,22,.04)'}}>
                <Box>
                  <Typography variant="body2" sx={{color:'#2d1a10',fontWeight:600,fontSize:'.8rem'}}>{emp.name}</Typography>
                  <Typography variant="caption" sx={{color:'#b08878',fontFamily:'monospace'}}>{emp.bank}</Typography>
                </Box>
                <Typography variant="body2" sx={{color:'#f97316',fontWeight:700,fontSize:'.8rem'}}>₹{netPay(emp).toLocaleString()}</Typography>
              </Box>
            ))}
            <Button fullWidth variant="contained" startIcon={<AccountBalance/>} sx={{...BTN,mt:1.5}}>Generate File</Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );

  // ── Statutory ───────────────────────────────────────────────────────────────
  const renderStatutory = () => (
    <Box>
      {/* ── Stat cards — same flex layout as LeaveManagement ── */}
      <Box sx={{ display:'flex', gap:2, mb:3, flexWrap:'wrap' }}>
        {([
          { label:'Provident Fund (PF)', val:`₹${pfTotal.toLocaleString()}`,  color:'#f97316' },
          { label:'ESI',                 val:`₹${esiTotal.toLocaleString()}`,  color:'#8b5cf6' },
          { label:'Professional Tax',    val:`₹${ptTotal.toLocaleString()}`,   color:'#22c55e' },
          { label:'TDS (Income Tax)',    val:`₹${tdsTotal.toLocaleString()}`,  color:'#ef4444' },
        ] as const).map((c,i)=>(
          <Paper key={c.label} elevation={0} sx={{
            ...CARD, flex:'1 1 130px', p:2.5, textAlign:'center',
            animation:`fadeUp .4s ${i*.07}s both`, transition:'all .2s',
            '&:hover':{ transform:'translateY(-3px)', boxShadow:'0 12px 32px rgba(160,80,40,.14)' },
          }}>
            <Typography sx={{ fontSize:'2rem', fontWeight:800, color:c.color, lineHeight:1 }}>{c.val}</Typography>
            <Typography variant="body2" sx={{ color:'#b08878', mt:.5, fontWeight:600 }}>{c.label}</Typography>
          </Paper>
        ))}
      </Box>
      <Paper elevation={0} sx={{...CARD,animationDelay:'.25s',overflow:'hidden'}}>
        <Box sx={{px:3,py:2.5,borderBottom:'1px solid rgba(180,120,80,.12)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <Typography sx={{color:'#5a3a2a',fontWeight:700}}>Statutory Deductions Per Employee</Typography>
          <Button variant="outlined" startIcon={<Download/>} sx={{...BTN_OUT,fontSize:'.8rem'}}>Export Challan</Button>
        </Box>
        <TableContainer>
          <Table>
            <TableHead><TableRow><TH>Employee</TH><TH>Basic</TH><TH>PF (Emp)</TH><TH>PF (Emplr)</TH><TH>ESI</TH><TH>Prof Tax</TH><TH>TDS</TH><TH>Total</TH></TableRow></TableHead>
            <TableBody>
              {employees.map((emp,idx)=>(
                <TableRow key={emp.id} hover sx={{'&:hover':{background:'rgba(249,115,22,.04)'},'& td':{borderBottom:'1px solid rgba(180,120,80,.08)',color:'#5a3a2a'},animation:`fadeUp .35s ${idx*.04}s both`}}>
                  <TableCell>
                    <Box sx={{display:'flex',alignItems:'center',gap:1}}>
                      <Avatar sx={{background:'linear-gradient(135deg,#f97316,#fb923c)',color:'#fff',width:28,height:28,fontSize:'.7rem',fontWeight:700}}>{emp.name.charAt(0)}</Avatar>
                      <Typography variant="body2" sx={{color:'#2d1a10',fontWeight:600}}>{emp.name}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>₹{emp.basic.toLocaleString()}</TableCell>
                  <TableCell sx={{color:'#ef4444'}}>₹{emp.pf.toLocaleString()}</TableCell>
                  <TableCell sx={{color:'#f97316'}}>₹{emp.pf.toLocaleString()}</TableCell>
                  <TableCell sx={{color:'#8b5cf6'}}>₹{emp.esi.toLocaleString()}</TableCell>
                  <TableCell sx={{color:'#22c55e'}}>₹{emp.pt.toLocaleString()}</TableCell>
                  <TableCell sx={{color:'#3b82f6'}}>₹{emp.tds.toLocaleString()}</TableCell>
                  <TableCell><Typography sx={{color:'#2d1a10',fontWeight:700}}>₹{(emp.pf*2+emp.esi+emp.pt+emp.tds).toLocaleString()}</Typography></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      <Paper elevation={0} sx={{...CARD,animationDelay:'.35s',p:3,mt:3}}>
        <Typography sx={{color:'#5a3a2a',fontWeight:700,mb:2.5}}>Statutory Settings</Typography>
        <Grid container spacing={2}>
          {[
            {label:'PF Employer Contribution',value:'12%',editable:false},
            {label:'ESI Employer Contribution',value:'3.25%',editable:false},
            {label:'ESI Employee Contribution',value:'0.75%',editable:false},
            {label:'Professional Tax (Monthly)',value:'₹200',editable:true},
            {label:'Gratuity Rate',value:'4.81%',editable:false},
            {label:'Bonus Rate',value:'8.33%',editable:true},
          ].map(item=>(
            <Grid item xs={12} sm={4} key={item.label}>
              <Box sx={{p:2,borderRadius:'12px',bgcolor:'rgba(249,115,22,.05)',border:'1px solid rgba(249,115,22,.12)'}}>
                <Typography variant="caption" sx={{color:'#b08878',fontWeight:700,textTransform:'uppercase',letterSpacing:'.05em'}}>{item.label}</Typography>
                <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between',mt:.5}}>
                  <Typography sx={{color:'#f97316',fontWeight:800,fontSize:'1.1rem'}}>{item.value}</Typography>
                  {item.editable&&<Chip label="Editable" size="small" sx={{bgcolor:'rgba(34,197,94,.12)',color:'#15803d',borderRadius:'6px',fontSize:'.65rem',fontWeight:700}}/>}
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Paper>
    </Box>
  );

  // ── Loans & Reimbursements ──────────────────────────────────────────────────
  const renderLoans = () => (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{...CARD,overflow:'hidden'}}>
            <Box sx={{px:3,py:2.5,borderBottom:'1px solid rgba(180,120,80,.12)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <Typography sx={{color:'#5a3a2a',fontWeight:700}}>Employee Loans</Typography>
              <Button variant="contained" size="small" startIcon={<Add/>} onClick={()=>setLoanDlg(true)} sx={{...BTN,px:2}}>New Loan</Button>
            </Box>
            <TableContainer>
              <Table>
                <TableHead><TableRow><TH>Employee</TH><TH>Amount</TH><TH>EMI</TH><TH>Remaining</TH><TH>Status</TH></TableRow></TableHead>
                <TableBody>
                  {loans.map((l,idx)=>(
                    <TableRow key={l.id} hover sx={{'&:hover':{background:'rgba(249,115,22,.04)'},'& td':{borderBottom:'1px solid rgba(180,120,80,.08)'},animation:`fadeUp .35s ${idx*.05}s both`}}>
                      <TableCell>
                        <Typography variant="body2" sx={{color:'#2d1a10',fontWeight:600}}>{l.name}</Typography>
                        <Typography variant="caption" sx={{color:'#b08878'}}>{l.purpose} · {l.sanctionDate}</Typography>
                      </TableCell>
                      <TableCell><Typography variant="body2" sx={{fontWeight:600}}>₹{l.amount.toLocaleString()}</Typography></TableCell>
                      <TableCell><Typography variant="body2" sx={{color:'#f97316',fontWeight:600}}>₹{l.emi}/mo</Typography></TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{color:l.remaining===0?'#22c55e':'#ef4444',fontWeight:700}}>₹{l.remaining.toLocaleString()}</Typography>
                        <LinearProgress variant="determinate" value={Math.round((l.paid/l.amount)*100)} sx={{height:4,borderRadius:2,mt:.4,bgcolor:'rgba(180,120,80,.12)','& .MuiLinearProgress-bar':{borderRadius:2,background:'linear-gradient(90deg,#f97316,#fb923c)'}}}/>
                      </TableCell>
                      <TableCell>{statusChip(l.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{...CARD,overflow:'hidden'}}>
            <Box sx={{px:3,py:2.5,borderBottom:'1px solid rgba(180,120,80,.12)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <Typography sx={{color:'#5a3a2a',fontWeight:700}}>Reimbursements</Typography>
              <Button variant="contained" size="small" startIcon={<Add/>} onClick={()=>setReimbDlg(true)} sx={{...BTN,px:2}}>New Claim</Button>
            </Box>
            <TableContainer>
              <Table>
                <TableHead><TableRow><TH>Employee</TH><TH>Type</TH><TH>Amount</TH><TH>Status</TH><TH>Action</TH></TableRow></TableHead>
                <TableBody>
                  {reimbs.map((r,idx)=>(
                    <TableRow key={r.id} hover sx={{'&:hover':{background:'rgba(249,115,22,.04)'},'& td':{borderBottom:'1px solid rgba(180,120,80,.08)'},animation:`fadeUp .35s ${idx*.05}s both`}}>
                      <TableCell>
                        <Typography variant="body2" sx={{color:'#2d1a10',fontWeight:600}}>{r.name}</Typography>
                        <Typography variant="caption" sx={{color:'#b08878'}}>{r.desc}</Typography>
                      </TableCell>
                      <TableCell><Chip label={r.type} size="small" sx={{bgcolor:'rgba(249,115,22,.09)',color:'#c2410c',borderRadius:'7px',fontWeight:600,fontSize:'.7rem'}}/></TableCell>
                      <TableCell><Typography variant="body2" sx={{color:'#f97316',fontWeight:700}}>₹{r.amount.toLocaleString()}</Typography></TableCell>
                      <TableCell>{statusChip(r.status)}</TableCell>
                      <TableCell>
                        {r.status==='pending'&&<Button size="small" variant="contained" onClick={()=>approveReimb(r.id)} sx={{...BTN,px:1.5,py:.4,fontSize:'.72rem',minWidth:0}}>Approve</Button>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );

  // ── Supplementary / Arrears ─────────────────────────────────────────────────
  const renderSupplementary = () => (
    <Box>
      <Paper elevation={0} sx={{...CARD,overflow:'hidden',mb:3}}>
        <Box sx={{px:3,py:2.5,borderBottom:'1px solid rgba(180,120,80,.12)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <Box>
            <Typography sx={{color:'#5a3a2a',fontWeight:700}}>Supplementary & Arrears Payroll</Typography>
            <Typography variant="caption" sx={{color:'#b08878'}}>Retrospective calculations, arrears, bonuses and one-time payments</Typography>
          </Box>
          <Button variant="contained" startIcon={<Add/>} onClick={()=>setSuppDlg(true)} sx={{...BTN,px:2.5}}>Add Entry</Button>
        </Box>
        <TableContainer>
          <Table>
            <TableHead><TableRow><TH>Employee</TH><TH>Type</TH><TH>Amount</TH><TH>For Month</TH><TH>Reason</TH><TH>Status</TH><TH>Action</TH></TableRow></TableHead>
            <TableBody>
              {supps.map((s,idx)=>(
                <TableRow key={s.id} hover sx={{'&:hover':{background:'rgba(249,115,22,.04)'},'& td':{borderBottom:'1px solid rgba(180,120,80,.08)',color:'#5a3a2a'},animation:`fadeUp .35s ${idx*.05}s both`}}>
                  <TableCell><Typography variant="body2" sx={{color:'#2d1a10',fontWeight:600}}>{s.name}</Typography></TableCell>
                  <TableCell>
                    <Chip label={s.type} size="small" sx={{
                      bgcolor:s.type==='Arrears'?'rgba(59,130,246,.1)':s.type==='Bonus'?'rgba(34,197,94,.1)':'rgba(139,92,246,.1)',
                      color:s.type==='Arrears'?'#1d4ed8':s.type==='Bonus'?'#15803d':'#6d28d9',
                      borderRadius:'7px',fontWeight:600,fontSize:'.7rem'
                    }}/>
                  </TableCell>
                  <TableCell><Typography variant="body2" sx={{color:'#f97316',fontWeight:700}}>₹{s.amount.toLocaleString()}</Typography></TableCell>
                  <TableCell>{s.month}</TableCell>
                  <TableCell><Typography variant="body2" sx={{color:'#9a7060'}}>{s.reason}</Typography></TableCell>
                  <TableCell>{statusChip(s.status)}</TableCell>
                  <TableCell>
                    {s.status==='pending'&&<Button size="small" variant="contained" onClick={()=>approveSupp(s.id)} sx={{...BTN,px:1.5,py:.4,fontSize:'.72rem',minWidth:0}}>Approve</Button>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      <Paper elevation={0} sx={{...CARD,p:3}}>
        <Typography sx={{color:'#5a3a2a',fontWeight:700,mb:.5}}>Arrears Auto-Calculator</Typography>
        <Typography variant="body2" sx={{color:'#b08878',mb:3}}>Calculate retrospective salary arrears when increment was applied late</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}><TextField fullWidth select label="Employee" defaultValue="" sx={FIELD}>{employees.map(e=><MenuItem key={e.id} value={e.name}>{e.name}</MenuItem>)}</TextField></Grid>
          <Grid item xs={6} sm={2}><TextField fullWidth label="Old Basic (₹)" type="number" sx={FIELD}/></Grid>
          <Grid item xs={6} sm={2}><TextField fullWidth label="New Basic (₹)" type="number" sx={FIELD}/></Grid>
          <Grid item xs={6} sm={3}><TextField fullWidth label="From Month" type="month" InputLabelProps={{shrink:true}} sx={FIELD}/></Grid>
          <Grid item xs={6} sm={2}><Button fullWidth variant="contained" sx={{...BTN,height:'56px'}} startIcon={<Calculate/>}>Calculate</Button></Grid>
        </Grid>
        <Box sx={{mt:2,p:2,borderRadius:'12px',bgcolor:'rgba(249,115,22,.06)',border:'1px solid rgba(249,115,22,.15)'}}>
          <Typography variant="body2" sx={{color:'#c2410c',fontWeight:600}}>Arrears result will appear here after calculation</Typography>
        </Box>
      </Paper>
    </Box>
  );

  // ── Payslips ────────────────────────────────────────────────────────────────
  const renderPayslips = () => (
    <Box>
      <Paper elevation={0} sx={{...CARD,overflow:'hidden'}}>
        <Box sx={{px:3,py:2.5,borderBottom:'1px solid rgba(180,120,80,.12)',display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:1}}>
          <Typography sx={{color:'#5a3a2a',fontWeight:700}}>Payslip Generation & Distribution</Typography>
          <Box sx={{display:'flex',gap:1.5}}>
            <Button variant="outlined" startIcon={<Download/>} sx={BTN_OUT}>Download All</Button>
            <Button variant="contained" startIcon={<Email/>} onClick={()=>setEmailDlg(true)} sx={BTN}>Email All Payslips</Button>
          </Box>
        </Box>
        <TableContainer>
          <Table>
            <TableHead><TableRow><TH>Employee</TH><TH>Department</TH><TH>Gross</TH><TH>Deductions</TH><TH>Net Pay</TH><TH>Month</TH><TH>Actions</TH></TableRow></TableHead>
            <TableBody>
              {employees.map((emp,idx)=>(
                <TableRow key={emp.id} hover sx={{'&:hover':{background:'rgba(249,115,22,.04)'},'& td':{borderBottom:'1px solid rgba(180,120,80,.08)',color:'#5a3a2a'},animation:`fadeUp .35s ${idx*.04}s both`}}>
                  <TableCell>
                    <Box sx={{display:'flex',alignItems:'center',gap:1.2}}>
                      <Avatar sx={{background:'linear-gradient(135deg,#f97316,#fb923c)',color:'#fff',width:32,height:32,fontSize:'.78rem',fontWeight:700}}>{emp.name.charAt(0)}</Avatar>
                      <Typography variant="body2" sx={{color:'#2d1a10',fontWeight:600}}>{emp.name}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{emp.dept}</TableCell>
                  <TableCell>₹{gross(emp).toLocaleString()}</TableCell>
                  <TableCell sx={{color:'#ef4444'}}>₹{deductions(emp).toLocaleString()}</TableCell>
                  <TableCell><Typography sx={{color:'#f97316',fontWeight:700}}>₹{netPay(emp).toLocaleString()}</Typography></TableCell>
                  <TableCell><Chip label={CUR_MONTH} size="small" sx={{bgcolor:'rgba(249,115,22,.1)',color:'#c2410c',borderRadius:'8px',fontWeight:600,fontSize:'.7rem'}}/></TableCell>
                  <TableCell>
                    <Box sx={{display:'flex',gap:.5}}>
                      <Tooltip title="View Payslip"><IconButton size="small" onClick={()=>setPayslipEmp(emp)} sx={{color:'#f97316','&:hover':{bgcolor:'rgba(249,115,22,.1)'}}}><Visibility fontSize="small"/></IconButton></Tooltip>
                      <Tooltip title="Download PDF"><IconButton size="small" sx={{color:'#22c55e','&:hover':{bgcolor:'rgba(34,197,94,.1)'}}}><Download fontSize="small"/></IconButton></Tooltip>
                      <Tooltip title="Send Email"><IconButton size="small" sx={{color:'#3b82f6','&:hover':{bgcolor:'rgba(59,130,246,.1)'}}}><Send fontSize="small"/></IconButton></Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );

  // ── Analytics ───────────────────────────────────────────────────────────────
  const renderAnalytics = () => (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{...CARD,p:3}}>
            <Typography sx={{color:'#5a3a2a',fontWeight:700,mb:3}}>Payroll by Department</Typography>
            {DEPT_SPEND.map((d,i)=>(
              <Box key={d.dept} sx={{mb:2.5}}>
                <Box sx={{display:'flex',justifyContent:'space-between',mb:.7}}>
                  <Box sx={{display:'flex',alignItems:'center',gap:1}}>
                    <Box sx={{width:9,height:9,borderRadius:'50%',bgcolor:d.color}}/>
                    <Typography variant="body2" sx={{color:'#5a3a2a',fontWeight:600}}>{d.dept}</Typography>
                  </Box>
                  <Box sx={{display:'flex',gap:2}}>
                    <Typography variant="body2" sx={{color:'#9a7060'}}>₹{d.amount.toLocaleString()}</Typography>
                    <Typography variant="body2" sx={{color:d.color,fontWeight:700,minWidth:36,textAlign:'right'}}>{d.pct}%</Typography>
                  </Box>
                </Box>
                <Box sx={{height:8,borderRadius:4,bgcolor:'rgba(180,120,80,.12)',overflow:'hidden'}}>
                  <Box sx={{height:'100%',borderRadius:4,background:`linear-gradient(90deg,${d.color},${d.color}aa)`,width:`${d.pct}%`,transition:'width 1s ease'}}/>
                </Box>
              </Box>
            ))}
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{...CARD,animationDelay:'.1s',p:3}}>
            <Typography sx={{color:'#5a3a2a',fontWeight:700,mb:3}}>Monthly Payroll Trend</Typography>
            <Box sx={{display:'flex',alignItems:'flex-end',gap:1,height:160}}>
              {[580,620,595,640,610,658,670,645,680,700,720,740].map((v,i)=>{
                const pct=Math.round((v/740)*100);
                return (
                  <Box key={i} sx={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:.5}}>
                    <Box sx={{width:'100%',borderRadius:'6px 6px 0 0',background:'linear-gradient(180deg,#f97316,#fb923c)',height:`${pct}%`,animation:`fadeUp .4s ${i*.04}s both`,'&:hover':{background:'linear-gradient(180deg,#ea6c0a,#f97316)',transition:'all .18s'}}}/>
                    <Typography sx={{fontSize:'.58rem',color:'#b08878',fontWeight:600}}>{MONTHS[i]}</Typography>
                  </Box>
                );
              })}
            </Box>
            <Divider sx={{my:2,borderColor:'rgba(180,120,80,.12)'}}/>
            <Box sx={{display:'flex',gap:3}}>
              {[{label:'Avg Monthly',val:'₹6,48,000'},{label:'YTD Total',val:'₹77,76,000'},{label:'YoY Growth',val:'+12.4%'}].map(s=>(
                <Box key={s.label}>
                  <Typography variant="caption" sx={{color:'#b08878',display:'block',fontWeight:700,textTransform:'uppercase',letterSpacing:'.05em'}}>{s.label}</Typography>
                  <Typography sx={{color:'#f97316',fontWeight:800,fontSize:'1rem'}}>{s.val}</Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{...CARD,animationDelay:'.15s',p:3}}>
            <Typography sx={{color:'#5a3a2a',fontWeight:700,mb:3}}>Headcount Analysis</Typography>
            <Grid container spacing={2} sx={{mb:2}}>
              {[
                {label:'Total Headcount',    val:employees.length,                                              color:'#f97316'},
                {label:'Processed This Month',val:employees.filter(e=>e.status==='processed').length,          color:'#3b82f6'},
                {label:'Employees on LOP',   val:employees.filter(e=>lopAmt(e)>0).length,                     color:'#ef4444'},
                {label:'Avg Cost/Employee',  val:`₹${Math.round(totalGross/employees.length).toLocaleString()}`,color:'#22c55e'},
              ].map(c=>(
                <Grid item xs={6} key={c.label}>
                  <Box sx={{p:1.8,borderRadius:'12px',bgcolor:'rgba(249,115,22,.05)',border:'1px solid rgba(249,115,22,.1)',textAlign:'center'}}>
                    <Typography sx={{color:c.color,fontWeight:800,fontSize:'1.4rem'}}>{c.val}</Typography>
                    <Typography variant="caption" sx={{color:'#9a7060',fontWeight:600}}>{c.label}</Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{...CARD,animationDelay:'.2s',p:3}}>
            <Box sx={{display:'flex',justifyContent:'space-between',alignItems:'center',mb:3}}>
              <Typography sx={{color:'#5a3a2a',fontWeight:700}}>Payroll Reconciliation</Typography>
              <Button variant="outlined" startIcon={<Download/>} sx={{...BTN_OUT,fontSize:'.8rem'}}>Export CSV</Button>
            </Box>
            <Grid container spacing={2}>
              {[
                {label:'Total Gross Payroll',  val:`₹${totalGross.toLocaleString()}`,  color:'#5a3a2a'},
                {label:'Total PF (Employee)',   val:`₹${pfTotal.toLocaleString()}`,     color:'#ef4444'},
                {label:'Total PF (Employer)',   val:`₹${pfTotal.toLocaleString()}`,     color:'#f97316'},
                {label:'Total TDS Deducted',    val:`₹${tdsTotal.toLocaleString()}`,    color:'#8b5cf6'},
                {label:'Net Payroll Disbursed', val:`₹${totalNet.toLocaleString()}`,    color:'#22c55e'},
                {label:'Employees Processed',   val:String(employees.filter(e=>e.status==='processed').length), color:'#3b82f6'},
              ].map(stat=>(
                <Grid item xs={6} key={stat.label}>
                  <Box sx={{p:1.8,borderRadius:'12px',bgcolor:'rgba(255,255,255,.7)',border:'1px solid rgba(180,120,80,.12)',textAlign:'center'}}>
                    <Typography sx={{fontSize:'1.15rem',fontWeight:800,color:stat.color}}>{stat.val}</Typography>
                    <Typography variant="caption" sx={{color:'#9a7060',fontWeight:600}}>{stat.label}</Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );

  const VIEWS = [
    renderOverview(),
    renderProcessing(),
    renderStatutory(),
    renderLoans(),
    renderSupplementary(),
    renderPayslips(),
    renderAnalytics(),
  ];

  return (
    <Box sx={{
      minHeight:'100vh',
      background:'linear-gradient(135deg,#f5ede8 0%,#ede0d8 40%,#f0e8e2 100%)',
      position:'relative',
      '&::before':{content:'""',position:'absolute',top:-80,left:-80,width:320,height:320,borderRadius:'50%',background:'radial-gradient(circle,rgba(249,115,22,.13) 0%,transparent 70%)',filter:'blur(40px)',pointerEvents:'none'},
      '&::after': {content:'""',position:'absolute',bottom:-80,right:-60,width:360,height:360,borderRadius:'50%',background:'radial-gradient(circle,rgba(251,146,60,.09) 0%,transparent 70%)',filter:'blur(48px)',pointerEvents:'none'},
    }}>
      {/* Banner */}
      <Box sx={{background:'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',backdropFilter:'blur(12px)',py:3,textAlign:'center',boxShadow:'0 4px 24px rgba(249,115,22,.25)',position:'relative',zIndex:1}}>
        <Typography sx={{color:'#fff',fontWeight:800,fontSize:'1.35rem'}}>Payroll Management</Typography>
        <Typography sx={{color:'rgba(255,255,255,0.82)',mt:.5,fontSize:'.88rem'}}>Automate salary processing · {CUR_MONTH}</Typography>
      </Box>

      <Box sx={{position:'relative',zIndex:1,px:{xs:2,sm:4,md:6},py:4}}>
        {msg && <Alert severity={msg.type} onClose={()=>setMsg(null)} sx={{mb:3,borderRadius:'12px',bgcolor:'rgba(255,255,255,.75)',backdropFilter:'blur(12px)'}}>{msg.text}</Alert>}

        <Paper elevation={0} sx={{...CARD,mb:3,p:.5,overflow:'hidden'}}>
          <Tabs value={tab} onChange={(_,v)=>setTab(v)} variant="scrollable" scrollButtons="auto"
            TabIndicatorProps={{style:{background:'linear-gradient(90deg,#f97316,#fb923c)',height:3,borderRadius:2}}}
            sx={{'& .MuiTab-root':{textTransform:'none',fontWeight:600,color:'#9a7060',fontSize:'.88rem',minHeight:48,'&.Mui-selected':{color:'#f97316',fontWeight:700}}}}>
            {TABS.map(t=><Tab key={t} label={t}/>)}
          </Tabs>
        </Paper>

        <Box key={tab} sx={{animation:'pgIn .35s both'}}>
          {VIEWS[tab]}
        </Box>
      </Box>

      {/* Run Payroll Dialog */}
      <Dialog open={runDlg} onClose={()=>!processing&&setRunDlg(false)} maxWidth="sm" fullWidth
        PaperProps={{sx:{borderRadius:'18px',background:'rgba(255,255,255,0.95)',backdropFilter:'blur(24px)',boxShadow:'0 20px 60px rgba(160,80,40,.18)'}}}>
        <DialogTitle sx={{color:'#2d1a10',fontWeight:700,borderBottom:'1px solid rgba(180,120,80,.12)'}}>Confirm Payroll Run</DialogTitle>
        <DialogContent sx={{pt:3}}>
          {processing?(
            <Box sx={{textAlign:'center',py:3}}>
              <Typography sx={{color:'#5a3a2a',fontWeight:600,mb:2}}>Processing payroll for {employees.length} employees…</Typography>
              <LinearProgress sx={{borderRadius:4,height:8,bgcolor:'rgba(180,120,80,.15)','& .MuiLinearProgress-bar':{background:'linear-gradient(90deg,#f97316,#fb923c)',borderRadius:4}}}/>
            </Box>
          ):(
            <Box>
              <Alert severity="warning" sx={{borderRadius:'12px',mb:2}}>This will process salaries for <strong>{employees.length} employees</strong> for {CUR_MONTH}.</Alert>
              <Grid container spacing={2}>
                {[['Month',CUR_MONTH],['Employees',employees.length],['Total Gross',`₹${totalGross.toLocaleString()}`],['Net Payable',`₹${totalNet.toLocaleString()}`]].map(([l,v])=>(
                  <Grid item xs={6} key={l as string}>
                    <Box sx={{p:1.5,bgcolor:'rgba(249,115,22,.06)',borderRadius:'10px',border:'1px solid rgba(249,115,22,.15)'}}>
                      <Typography variant="caption" sx={{color:'#b08878',fontWeight:700,textTransform:'uppercase'}}>{l}</Typography>
                      <Typography sx={{color:'#f97316',fontWeight:800}}>{v}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </DialogContent>
        {!processing&&(
          <DialogActions sx={{px:3,pb:3,borderTop:'1px solid rgba(180,120,80,.12)',pt:2}}>
            <Button onClick={()=>setRunDlg(false)} sx={{borderRadius:'10px',px:3,color:'#9a7060',textTransform:'none'}}>Cancel</Button>
            <Button variant="contained" onClick={runPayroll} sx={{...BTN,px:4}}>Confirm & Process</Button>
          </DialogActions>
        )}
      </Dialog>

      {/* Payslip Dialog */}
      <Dialog open={!!payslipEmp} onClose={()=>setPayslipEmp(null)} maxWidth="sm" fullWidth
        PaperProps={{sx:{borderRadius:'18px',background:'rgba(255,255,255,0.97)',backdropFilter:'blur(24px)',boxShadow:'0 20px 60px rgba(160,80,40,.18)'}}}>
        <DialogTitle sx={{borderBottom:'1px solid rgba(180,120,80,.12)',pb:2}}>
          <Box sx={{display:'flex',alignItems:'center',gap:1.5}}>
            <Avatar sx={{background:'linear-gradient(135deg,#f97316,#fb923c)',color:'#fff',fontWeight:700}}>{payslipEmp?.name.charAt(0)}</Avatar>
            <Box>
              <Typography sx={{color:'#2d1a10',fontWeight:700}}>{payslipEmp?.name}</Typography>
              <Typography variant="caption" sx={{color:'#b08878'}}>{payslipEmp?.role} · {payslipEmp?.dept}</Typography>
            </Box>
          </Box>
        </DialogTitle>
        {payslipEmp&&(
          <DialogContent sx={{pt:3}}>
            <Box sx={{p:2,bgcolor:'rgba(249,115,22,.06)',borderRadius:'12px',border:'1px solid rgba(249,115,22,.15)',mb:3,textAlign:'center'}}>
              <Typography variant="caption" sx={{color:'#b08878',fontWeight:700,textTransform:'uppercase'}}>Net Pay — {CUR_MONTH}</Typography>
              <Typography sx={{color:'#f97316',fontWeight:800,fontSize:'2rem'}}>₹{netPay(payslipEmp).toLocaleString()}</Typography>
            </Box>
            <Typography sx={{color:'#5a3a2a',fontWeight:700,mb:1.5}}>Earnings</Typography>
            {[['Basic Salary',payslipEmp.basic],['HRA',payslipEmp.hra],['Travel Allowance',payslipEmp.travel],['Medical Allowance',payslipEmp.medical],['Special Allowance',payslipEmp.special]].map(([l,v])=>(
              <Box key={l as string} sx={{display:'flex',justifyContent:'space-between',mb:.8,pb:.8,borderBottom:'1px solid rgba(180,120,80,.08)'}}>
                <Typography variant="body2" sx={{color:'#5a3a2a'}}>{l}</Typography>
                <Typography variant="body2" sx={{color:'#22c55e',fontWeight:600}}>₹{(v as number).toLocaleString()}</Typography>
              </Box>
            ))}
            <Box sx={{display:'flex',justifyContent:'space-between',mb:2.5}}>
              <Typography sx={{color:'#2d1a10',fontWeight:700}}>Gross Earnings</Typography>
              <Typography sx={{color:'#22c55e',fontWeight:800}}>₹{gross(payslipEmp).toLocaleString()}</Typography>
            </Box>
            <Typography sx={{color:'#5a3a2a',fontWeight:700,mb:1.5}}>Deductions</Typography>
            {[['PF (Employee)',payslipEmp.pf],['ESI',payslipEmp.esi],['Professional Tax',payslipEmp.pt],['Income Tax (TDS)',payslipEmp.tds],['Loan EMI',payslipEmp.loan]].map(([l,v])=>(
              <Box key={l as string} sx={{display:'flex',justifyContent:'space-between',mb:.8,pb:.8,borderBottom:'1px solid rgba(180,120,80,.08)'}}>
                <Typography variant="body2" sx={{color:'#5a3a2a'}}>{l}</Typography>
                <Typography variant="body2" sx={{color:'#ef4444',fontWeight:600}}>-₹{(v as number).toLocaleString()}</Typography>
              </Box>
            ))}
            {lopAmt(payslipEmp)>0&&(
              <Box sx={{display:'flex',justifyContent:'space-between',mb:.8,pb:.8,borderBottom:'1px solid rgba(180,120,80,.08)'}}>
                <Typography variant="body2" sx={{color:'#5a3a2a'}}>LOP Deduction</Typography>
                <Typography variant="body2" sx={{color:'#ef4444',fontWeight:600}}>-₹{lopAmt(payslipEmp).toLocaleString()}</Typography>
              </Box>
            )}
            <Box sx={{display:'flex',justifyContent:'space-between',mt:1}}>
              <Typography sx={{color:'#2d1a10',fontWeight:700}}>Net Pay</Typography>
              <Typography sx={{color:'#f97316',fontWeight:800,fontSize:'1.1rem'}}>₹{netPay(payslipEmp).toLocaleString()}</Typography>
            </Box>
          </DialogContent>
        )}
        <DialogActions sx={{px:3,pb:3,borderTop:'1px solid rgba(180,120,80,.12)',pt:2}}>
          <Button onClick={()=>setPayslipEmp(null)} sx={{borderRadius:'10px',px:3,color:'#9a7060',textTransform:'none'}}>Close</Button>
          <Button variant="outlined" startIcon={<Download/>} sx={BTN_OUT}>Download PDF</Button>
          <Button variant="contained" startIcon={<Send/>} sx={{...BTN,px:3}}>Email</Button>
        </DialogActions>
      </Dialog>

      {/* Loan Dialog */}
      <Dialog open={loanDlg} onClose={()=>setLoanDlg(false)} maxWidth="xs" fullWidth
        PaperProps={{sx:{borderRadius:'18px',background:'rgba(255,255,255,0.95)',backdropFilter:'blur(24px)',boxShadow:'0 20px 60px rgba(160,80,40,.18)'}}}>
        <DialogTitle sx={{color:'#2d1a10',fontWeight:700,borderBottom:'1px solid rgba(180,120,80,.12)'}}>Sanction New Loan</DialogTitle>
        <DialogContent sx={{pt:3}}>
          <Grid container spacing={2}>
            <Grid item xs={12}><TextField fullWidth select label="Employee" value={loanForm.employee} onChange={e=>setLoanForm(p=>({...p,employee:e.target.value}))} sx={FIELD}>{employees.map(e=><MenuItem key={e.id} value={e.name}>{e.name}</MenuItem>)}</TextField></Grid>
            <Grid item xs={6}><TextField fullWidth label="Loan Amount" type="number" value={loanForm.amount} onChange={e=>setLoanForm(p=>({...p,amount:e.target.value}))} sx={FIELD} InputProps={{startAdornment:<InputAdornment position="start">₹</InputAdornment>}}/></Grid>
            <Grid item xs={6}><TextField fullWidth label="Monthly EMI" type="number" value={loanForm.emi} onChange={e=>setLoanForm(p=>({...p,emi:e.target.value}))} sx={FIELD} InputProps={{startAdornment:<InputAdornment position="start">₹</InputAdornment>}}/></Grid>
            <Grid item xs={6}><TextField fullWidth select label="Purpose" value={loanForm.purpose} onChange={e=>setLoanForm(p=>({...p,purpose:e.target.value}))} sx={FIELD}>{['Personal','Medical','Education','Home','Emergency'].map(p=><MenuItem key={p} value={p}>{p}</MenuItem>)}</TextField></Grid>
            <Grid item xs={6}><TextField fullWidth label="Sanction Date" type="date" InputLabelProps={{shrink:true}} value={loanForm.date} onChange={e=>setLoanForm(p=>({...p,date:e.target.value}))} sx={FIELD}/></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{px:3,pb:3,borderTop:'1px solid rgba(180,120,80,.12)',pt:2}}>
          <Button onClick={()=>setLoanDlg(false)} sx={{borderRadius:'10px',px:3,color:'#9a7060',textTransform:'none'}}>Cancel</Button>
          <Button variant="contained" onClick={addLoan} sx={{...BTN,px:4}}>Sanction Loan</Button>
        </DialogActions>
      </Dialog>

      {/* Reimbursement Dialog */}
      <Dialog open={reimbDlg} onClose={()=>setReimbDlg(false)} maxWidth="xs" fullWidth
        PaperProps={{sx:{borderRadius:'18px',background:'rgba(255,255,255,0.95)',backdropFilter:'blur(24px)',boxShadow:'0 20px 60px rgba(160,80,40,.18)'}}}>
        <DialogTitle sx={{color:'#2d1a10',fontWeight:700,borderBottom:'1px solid rgba(180,120,80,.12)'}}>Add Reimbursement Claim</DialogTitle>
        <DialogContent sx={{pt:3}}>
          <Grid container spacing={2}>
            <Grid item xs={12}><TextField fullWidth select label="Employee" value={reimbForm.employee} onChange={e=>setReimbForm(p=>({...p,employee:e.target.value}))} sx={FIELD}>{employees.map(e=><MenuItem key={e.id} value={e.name}>{e.name}</MenuItem>)}</TextField></Grid>
            <Grid item xs={6}><TextField fullWidth select label="Type" value={reimbForm.type} onChange={e=>setReimbForm(p=>({...p,type:e.target.value}))} sx={FIELD}>{['Travel','Medical','Office','Internet','Training'].map(t=><MenuItem key={t} value={t}>{t}</MenuItem>)}</TextField></Grid>
            <Grid item xs={6}><TextField fullWidth label="Amount" type="number" value={reimbForm.amount} onChange={e=>setReimbForm(p=>({...p,amount:e.target.value}))} sx={FIELD} InputProps={{startAdornment:<InputAdornment position="start">₹</InputAdornment>}}/></Grid>
            <Grid item xs={12}><TextField fullWidth label="Description" value={reimbForm.desc} onChange={e=>setReimbForm(p=>({...p,desc:e.target.value}))} sx={FIELD}/></Grid>
            <Grid item xs={12}><TextField fullWidth label="Date" type="date" InputLabelProps={{shrink:true}} value={reimbForm.date} onChange={e=>setReimbForm(p=>({...p,date:e.target.value}))} sx={FIELD}/></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{px:3,pb:3,borderTop:'1px solid rgba(180,120,80,.12)',pt:2}}>
          <Button onClick={()=>setReimbDlg(false)} sx={{borderRadius:'10px',px:3,color:'#9a7060',textTransform:'none'}}>Cancel</Button>
          <Button variant="contained" onClick={addReimb} sx={{...BTN,px:4}}>Submit Claim</Button>
        </DialogActions>
      </Dialog>

      {/* Supplementary Dialog */}
      <Dialog open={suppDlg} onClose={()=>setSuppDlg(false)} maxWidth="xs" fullWidth
        PaperProps={{sx:{borderRadius:'18px',background:'rgba(255,255,255,0.95)',backdropFilter:'blur(24px)',boxShadow:'0 20px 60px rgba(160,80,40,.18)'}}}>
        <DialogTitle sx={{color:'#2d1a10',fontWeight:700,borderBottom:'1px solid rgba(180,120,80,.12)'}}>Add Supplementary Payment</DialogTitle>
        <DialogContent sx={{pt:3}}>
          <Grid container spacing={2}>
            <Grid item xs={12}><TextField fullWidth select label="Employee" value={suppForm.employee} onChange={e=>setSuppForm(p=>({...p,employee:e.target.value}))} sx={FIELD}>{employees.map(e=><MenuItem key={e.id} value={e.name}>{e.name}</MenuItem>)}</TextField></Grid>
            <Grid item xs={6}><TextField fullWidth select label="Type" value={suppForm.type} onChange={e=>setSuppForm(p=>({...p,type:e.target.value}))} sx={FIELD}>{['Arrears','Bonus','Supplementary','Ex-Gratia','Incentive'].map(t=><MenuItem key={t} value={t}>{t}</MenuItem>)}</TextField></Grid>
            <Grid item xs={6}><TextField fullWidth label="Amount" type="number" value={suppForm.amount} onChange={e=>setSuppForm(p=>({...p,amount:e.target.value}))} sx={FIELD} InputProps={{startAdornment:<InputAdornment position="start">₹</InputAdornment>}}/></Grid>
            <Grid item xs={12}><TextField fullWidth label="For Month" type="month" InputLabelProps={{shrink:true}} value={suppForm.month} onChange={e=>setSuppForm(p=>({...p,month:e.target.value}))} sx={FIELD}/></Grid>
            <Grid item xs={12}><TextField fullWidth label="Reason" value={suppForm.reason} onChange={e=>setSuppForm(p=>({...p,reason:e.target.value}))} sx={FIELD}/></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{px:3,pb:3,borderTop:'1px solid rgba(180,120,80,.12)',pt:2}}>
          <Button onClick={()=>setSuppDlg(false)} sx={{borderRadius:'10px',px:3,color:'#9a7060',textTransform:'none'}}>Cancel</Button>
          <Button variant="contained" onClick={addSupp} sx={{...BTN,px:4}}>Add Payment</Button>
        </DialogActions>
      </Dialog>

      {/* Mass Email Dialog */}
      <Dialog open={emailDlg} onClose={()=>setEmailDlg(false)} maxWidth="xs" fullWidth
        PaperProps={{sx:{borderRadius:'18px',background:'rgba(255,255,255,0.95)',backdropFilter:'blur(24px)',boxShadow:'0 20px 60px rgba(160,80,40,.18)'}}}>
        <DialogTitle sx={{color:'#2d1a10',fontWeight:700,borderBottom:'1px solid rgba(180,120,80,.12)'}}>Email All Payslips</DialogTitle>
        <DialogContent sx={{pt:3}}>
          <Alert severity="info" sx={{borderRadius:'12px',mb:2}}>Payslips will be sent to <strong>{employees.length} employees</strong> for {CUR_MONTH}.</Alert>
          {employees.map(e=>(
            <Box key={e.id} sx={{display:'flex',justifyContent:'space-between',mb:.8,p:1,borderRadius:'8px',bgcolor:'rgba(249,115,22,.04)'}}>
              <Typography variant="body2" sx={{color:'#2d1a10',fontWeight:600}}>{e.name}</Typography>
              <Typography variant="caption" sx={{color:'#b08878'}}>{e.email}</Typography>
            </Box>
          ))}
        </DialogContent>
        <DialogActions sx={{px:3,pb:3,borderTop:'1px solid rgba(180,120,80,.12)',pt:2}}>
          <Button onClick={()=>setEmailDlg(false)} sx={{borderRadius:'10px',px:3,color:'#9a7060',textTransform:'none'}}>Cancel</Button>
          <Button variant="contained" startIcon={<Email/>} onClick={()=>{setEmailDlg(false);setMsg({type:'success',text:`Payslips emailed to all ${employees.length} employees.`});}} sx={{...BTN,px:4}}>Send All</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};