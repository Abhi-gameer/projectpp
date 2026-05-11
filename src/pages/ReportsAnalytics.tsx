import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Grid, Paper, Chip, Avatar,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  MenuItem, TextField, Alert,
} from '@mui/material';
import {
  People, CalendarToday, AttachMoney, Download,
  BeachAccess, VerifiedUser, Print, TrendingUp,
} from '@mui/icons-material';

function injectCSS() {
  if (document.getElementById('hrms-ob-css')) return;
  const s = document.createElement('style');
  s.id = 'hrms-ob-css';
  s.textContent = `
    @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
    @keyframes pgIn   { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
    * { box-sizing: border-box; }
  `;
  document.head.appendChild(s);
}

const CARD_SX: any = {
  border:'1px solid rgba(255,255,255,0.85)', borderRadius:'18px',
  background:'rgba(255,255,255,0.62)', backdropFilter:'blur(20px) saturate(160%)',
  boxShadow:'0 4px 24px rgba(160,80,40,.08)', animation:'fadeUp .4s both',
};
const FIELD_SX = {
  '& .MuiOutlinedInput-root': {
    borderRadius:'10px', background:'rgba(255,255,255,0.72)',
    '& fieldset':{ borderColor:'rgba(180,120,80,.3)' },
    '&:hover fieldset':{ borderColor:'#f97316' },
    '&.Mui-focused fieldset':{ borderColor:'#f97316' },
  },
  '& label.Mui-focused':{ color:'#f97316' },
};
const BTN_PRIMARY: any = {
  borderRadius:'10px', textTransform:'none', fontWeight:700,
  background:'linear-gradient(135deg,#f97316,#fb923c)',
  boxShadow:'0 4px 14px rgba(249,115,22,.35)',
  '&:hover':{ background:'linear-gradient(135deg,#ea6c0a,#f97316)', transform:'translateY(-1px)' },
};
const TH = ({ label }: { label: string }) => (
  <TableCell sx={{
    color:'#7c4a1e', fontWeight:700, fontSize:'0.74rem', textTransform:'uppercase',
    letterSpacing:'0.07em', py:2, whiteSpace:'nowrap',
    borderBottom:'1px solid rgba(249,115,22,.15)',
    background:'linear-gradient(135deg,rgba(249,115,22,.09),rgba(251,146,60,.04))',
  }}>{label}</TableCell>
);
const AV_SX = { background:'linear-gradient(135deg,#f97316,#fb923c)', color:'#fff', fontWeight:700 };

const EMPLOYEE_REPORT = [
  { name:'Arjun Sharma', dept:'Engineering', role:'Senior Dev',     joined:'Jan 2022', status:'Active'   },
  { name:'Priya Nair',   dept:'Design',      role:'UI/UX Designer', joined:'Mar 2022', status:'Active'   },
  { name:'Rahul Mehta',  dept:'Marketing',   role:'Manager',        joined:'Jun 2021', status:'Active'   },
  { name:'Sneha Patel',  dept:'HR',          role:'HR Executive',   joined:'Sep 2023', status:'Active'   },
  { name:'Kiran Reddy',  dept:'Engineering', role:'Backend Dev',    joined:'Nov 2022', status:'Inactive' },
  { name:'Meera Iyer',   dept:'Finance',     role:'Analyst',        joined:'Feb 2023', status:'Active'   },
];
const ATTENDANCE_REPORT = [
  { name:'Arjun Sharma', dept:'Engineering', present:22, absent:0, half:0, leaves:2, pct:100 },
  { name:'Priya Nair',   dept:'Design',      present:20, absent:1, half:1, leaves:2, pct:90  },
  { name:'Rahul Mehta',  dept:'Marketing',   present:18, absent:3, half:1, leaves:2, pct:82  },
  { name:'Sneha Patel',  dept:'HR',          present:21, absent:0, half:1, leaves:2, pct:95  },
  { name:'Kiran Reddy',  dept:'Engineering', present:19, absent:2, half:1, leaves:2, pct:86  },
  { name:'Meera Iyer',   dept:'Finance',     present:22, absent:0, half:0, leaves:2, pct:100 },
];
const PAYROLL_REPORT = [
  { name:'Arjun Sharma', dept:'Engineering', gross:95000, deductions:12000, net:83000, status:'Paid'    },
  { name:'Priya Nair',   dept:'Design',      gross:72000, deductions:9000,  net:63000, status:'Paid'    },
  { name:'Rahul Mehta',  dept:'Marketing',   gross:88000, deductions:11000, net:77000, status:'Paid'    },
  { name:'Sneha Patel',  dept:'HR',          gross:62000, deductions:8000,  net:54000, status:'Pending' },
  { name:'Kiran Reddy',  dept:'Engineering', gross:78000, deductions:10000, net:68000, status:'Paid'    },
  { name:'Meera Iyer',   dept:'Finance',     gross:85000, deductions:11000, net:74000, status:'Paid'    },
];
const HEADCOUNT = [
  { dept:'Engineering', headcount:12, male:8, female:4, growth:'+2' },
  { dept:'Design',      headcount:6,  male:3, female:3, growth:'+1' },
  { dept:'Marketing',   headcount:9,  male:5, female:4, growth:'0'  },
  { dept:'HR',          headcount:5,  male:1, female:4, growth:'+1' },
  { dept:'Finance',     headcount:7,  male:4, female:3, growth:'0'  },
  { dept:'Operations',  headcount:8,  male:6, female:2, growth:'+3' },
];
const LEAVE_REPORT = [
  { name:'Arjun Sharma', casual:2, sick:1, earned:5, total:8,  balance:12 },
  { name:'Priya Nair',   casual:3, sick:0, earned:3, total:6,  balance:14 },
  { name:'Rahul Mehta',  casual:5, sick:2, earned:4, total:11, balance:9  },
  { name:'Sneha Patel',  casual:1, sick:1, earned:2, total:4,  balance:16 },
  { name:'Kiran Reddy',  casual:4, sick:3, earned:5, total:12, balance:8  },
  { name:'Meera Iyer',   casual:2, sick:0, earned:3, total:5,  balance:15 },
];
const COMPLIANCE = [
  { item:'PF Compliance',           status:'Compliant',      due:'Mar 31, 2024', pct:100 },
  { item:'ESI Filing',              status:'Compliant',      due:'Apr 15, 2024', pct:100 },
  { item:'TDS Deduction',           status:'Compliant',      due:'Mar 07, 2024', pct:100 },
  { item:'Labour Law Audit',        status:'Pending',        due:'Apr 30, 2024', pct:60  },
  { item:'Fire Safety Certificate', status:'Due Soon',       due:'Mar 20, 2024', pct:80  },
  { item:'ISO Certification',       status:'Non-Compliant',  due:'Feb 28, 2024', pct:30  },
];

const REPORT_TYPES = [
  { key:'employee',   label:'Employee Report',    icon:<People sx={{fontSize:18}}/>,       },
  { key:'attendance', label:'Attendance Report',  icon:<CalendarToday sx={{fontSize:18}}/> },
  { key:'payroll',    label:'Payroll Report',      icon:<AttachMoney sx={{fontSize:18}}/>,  },
  { key:'headcount',  label:'Headcount Analysis', icon:<TrendingUp sx={{fontSize:18}}/>,   },
  { key:'leave',      label:'Leave Report',        icon:<BeachAccess sx={{fontSize:18}}/>,  },
  { key:'compliance', label:'Compliance Report',  icon:<VerifiedUser sx={{fontSize:18}}/>, },
];

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const YEARS  = [2022,2023,2024,2025];

const statusChip = (s: string) => {
  const m: Record<string,any> = {
    Active:          { bg:'rgba(34,197,94,.12)',  color:'#15803d', border:'rgba(34,197,94,.3)'  },
    Inactive:        { bg:'rgba(239,68,68,.12)',  color:'#b91c1c', border:'rgba(239,68,68,.3)'  },
    Paid:            { bg:'rgba(34,197,94,.12)',  color:'#15803d', border:'rgba(34,197,94,.3)'  },
    Pending:         { bg:'rgba(249,115,22,.12)', color:'#c2410c', border:'rgba(249,115,22,.3)' },
    Compliant:       { bg:'rgba(34,197,94,.12)',  color:'#15803d', border:'rgba(34,197,94,.3)'  },
    'Due Soon':      { bg:'rgba(251,191,36,.12)', color:'#92400e', border:'rgba(251,191,36,.3)' },
    'Non-Compliant': { bg:'rgba(239,68,68,.12)',  color:'#b91c1c', border:'rgba(239,68,68,.3)'  },
  };
  const c = m[s] || m.Pending;
  return <Chip label={s} size="small" sx={{ bgcolor:c.bg, color:c.color, border:`1px solid ${c.border}`, borderRadius:'8px', fontWeight:700, fontSize:'.72rem' }} />;
};

export const ReportsAnalytics: React.FC = () => {
  const [active, setActive] = useState('employee');
  const [month,  setMonth]  = useState(new Date().getMonth());
  const [year,   setYear]   = useState(new Date().getFullYear());
  const [msg,    setMsg]    = useState<string|null>(null);

  useEffect(() => { injectCSS(); }, []);

  const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;

  const KPIs = [
    { label:'Total Employees', val:47,    sub:'6 departments',    delay:'0s'   },
    { label:'Present Today',   val:42,    sub:'89.3% attendance', delay:'.07s' },
    { label:'Monthly Payroll', val:'₹38L',sub:'March 2024',       delay:'.14s' },
    { label:'Open Leaves',     val:8,     sub:'Pending approval', delay:'.21s' },
    { label:'Compliance',      val:'87%', sub:'3 items pending',  delay:'.28s' },
    { label:'New Hires (YTD)', val:7,     sub:'This year',        delay:'.35s' },
  ];

  return (
    <Box sx={{
      width: '100%',
      minHeight: '100vh',
      background:'linear-gradient(135deg,#f5ede8 0%,#ede0d8 40%,#f0e8e2 100%)',
      position:'relative',
      overflow: 'hidden',
      '&::before':{ content:'""', position:'absolute', top:-80, left:-80, width:320, height:320, borderRadius:'50%', background:'radial-gradient(circle,rgba(249,115,22,.13) 0%,transparent 70%)', filter:'blur(40px)', pointerEvents:'none' },
      '&::after': { content:'""', position:'absolute', bottom:-80, right:-60, width:360, height:360, borderRadius:'50%', background:'radial-gradient(circle,rgba(251,146,60,.09) 0%,transparent 70%)', filter:'blur(48px)', pointerEvents:'none' },
    }}>

      {/* Banner */}
      <Box sx={{ background:'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))', backdropFilter:'blur(12px)', py:3, textAlign:'center', boxShadow:'0 4px 24px rgba(249,115,22,.25)', position:'relative', zIndex:1 }}>
        <Typography sx={{ color:'#fff', fontWeight:800, fontSize:'1.35rem', letterSpacing:'-0.2px' }}>Reports & Analytics</Typography>
        <Typography sx={{ color:'rgba(255,255,255,0.82)', mt:.5, fontSize:'.88rem' }}>Generate and export detailed organisational reports</Typography>
      </Box>

      <Box sx={{ position:'relative', zIndex:1, px:3, py:3 }}>

        {msg && <Alert severity="success" onClose={() => setMsg(null)} sx={{ mb:3, borderRadius:'12px', bgcolor:'rgba(255,255,255,.75)', backdropFilter:'blur(12px)' }}>{msg}</Alert>}

        {/* ── KPI strip: 6 equal-height cards filling full width ── */}
        <Box sx={{ display:'flex', gap:2, mb:3, width:'100%' }}>
          {KPIs.map((k, i) => (
            <Paper
              key={k.label}
              elevation={0}
              sx={{
                ...CARD_SX,
                animationDelay: k.delay,
                // ✅ flex:1 makes every card the same width; fixed height makes them same height
                flex: 1,
                height: 110,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                p: 2,
                textAlign: 'center',
                transition: 'all .25s',
                '&:hover':{ transform:'translateY(-4px)', boxShadow:'0 12px 32px rgba(160,80,40,.14)' },
              }}
            >
              <Typography sx={{ fontSize:'1.7rem', fontWeight:800, color:'#f97316', lineHeight:1 }}>{k.val}</Typography>
              <Typography variant="body2" sx={{ color:'#5a3a2a', fontWeight:700, mt:.4, fontSize:'.8rem' }}>{k.label}</Typography>
              <Typography variant="caption" sx={{ color:'#b08878' }}>{k.sub}</Typography>
            </Paper>
          ))}
        </Box>

        {/* ── Main content: sidebar + report panel filling full width ── */}
        <Box sx={{ display:'flex', gap:2, width:'100%', alignItems:'flex-start' }}>

          {/* Sidebar */}
          <Paper elevation={0} sx={{ ...CARD_SX, animationDelay:'.2s', p:2, width:220, flexShrink:0 }}>
            <Typography sx={{ color:'#9a7060', fontWeight:700, mb:2, fontSize:'.75rem', textTransform:'uppercase', letterSpacing:'.06em' }}>Report Type</Typography>
            {REPORT_TYPES.map(r => (
              <Box key={r.key} onClick={() => setActive(r.key)} sx={{
                display:'flex', alignItems:'center', gap:1.5, p:1.5, mb:1,
                borderRadius:'12px', cursor:'pointer', transition:'all .18s',
                background: active===r.key ? 'linear-gradient(135deg,rgba(249,115,22,.15),rgba(251,146,60,.08))' : 'transparent',
                border: active===r.key ? '1px solid rgba(249,115,22,.3)' : '1px solid transparent',
                '&:hover':{ background:'rgba(249,115,22,.08)', border:'1px solid rgba(249,115,22,.2)' },
              }}>
                <Box sx={{ width:34, height:34, borderRadius:'10px', background: active===r.key?'linear-gradient(135deg,#f97316,#fb923c)':'rgba(180,120,80,.12)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, transition:'all .18s' }}>
                  {React.cloneElement(r.icon as React.ReactElement, { sx:{ fontSize:17, color: active===r.key?'#fff':'#b08878' } })}
                </Box>
                <Typography variant="body2" sx={{ color: active===r.key?'#c2410c':'#5a3a2a', fontWeight: active===r.key?700:500 }}>
                  {r.label}
                </Typography>
              </Box>
            ))}
          </Paper>

          {/* Report panel — takes all remaining width */}
          <Paper elevation={0} sx={{ ...CARD_SX, animationDelay:'.25s', overflow:'hidden', flex:1, minWidth:0 }}>

            {/* Toolbar */}
            <Box sx={{ px:3, py:2.5, borderBottom:'1px solid rgba(180,120,80,.12)', display:'flex', flexWrap:'wrap', gap:2, alignItems:'center' }}>
              <Typography sx={{ color:'#5a3a2a', fontWeight:700, mr:'auto' }}>
                {REPORT_TYPES.find(r=>r.key===active)?.label}
              </Typography>
              <TextField size="small" select label="Month" value={month} onChange={e=>setMonth(Number(e.target.value))} sx={{ ...FIELD_SX, width:130 }}>
                {MONTHS.map((m,i)=><MenuItem key={i} value={i}>{m}</MenuItem>)}
              </TextField>
              <TextField size="small" select label="Year" value={year} onChange={e=>setYear(Number(e.target.value))} sx={{ ...FIELD_SX, width:100 }}>
                {YEARS.map(y=><MenuItem key={y} value={y}>{y}</MenuItem>)}
              </TextField>
              <Button variant="outlined" startIcon={<Print/>} size="small"
                sx={{ borderRadius:'9px', textTransform:'none', fontWeight:600, borderColor:'rgba(249,115,22,.4)', color:'#f97316', '&:hover':{ bgcolor:'rgba(249,115,22,.08)' } }}>
                Print
              </Button>
              <Button variant="contained" startIcon={<Download/>} size="small"
                onClick={()=>setMsg(`${REPORT_TYPES.find(r=>r.key===active)?.label} exported!`)}
                sx={{ ...BTN_PRIMARY }}>
                Export
              </Button>
            </Box>

            {/* Employee */}
            {active==='employee' && (
              <TableContainer><Table>
                <TableHead><TableRow><TH label="Name"/><TH label="Department"/><TH label="Role"/><TH label="Joined"/><TH label="Status"/></TableRow></TableHead>
                <TableBody>
                  {EMPLOYEE_REPORT.map((r,i)=>(
                    <TableRow key={r.name} hover sx={{ '&:hover':{ background:'rgba(249,115,22,.04)' },'& td':{ borderBottom:'1px solid rgba(180,120,80,.08)',color:'#5a3a2a' }, animation:`fadeUp .35s ${i*.04}s both` }}>
                      <TableCell><Box sx={{display:'flex',alignItems:'center',gap:1.5}}><Avatar sx={{...AV_SX,width:32,height:32,fontSize:'.78rem'}}>{r.name.charAt(0)}</Avatar><Typography variant="body2" sx={{color:'#2d1a10',fontWeight:600}}>{r.name}</Typography></Box></TableCell>
                      <TableCell>{r.dept}</TableCell>
                      <TableCell><Typography variant="body2" sx={{color:'#9a7060'}}>{r.role}</Typography></TableCell>
                      <TableCell>{r.joined}</TableCell>
                      <TableCell>{statusChip(r.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table></TableContainer>
            )}

            {/* Attendance */}
            {active==='attendance' && (
              <TableContainer><Table>
                <TableHead><TableRow><TH label="Employee"/><TH label="Dept"/><TH label="Present"/><TH label="Absent"/><TH label="Half"/><TH label="Leaves"/><TH label="Attendance %"/></TableRow></TableHead>
                <TableBody>
                  {ATTENDANCE_REPORT.map((r,i)=>(
                    <TableRow key={r.name} hover sx={{ '&:hover':{ background:'rgba(249,115,22,.04)' },'& td':{ borderBottom:'1px solid rgba(180,120,80,.08)' }, animation:`fadeUp .35s ${i*.04}s both` }}>
                      <TableCell><Box sx={{display:'flex',alignItems:'center',gap:1.5}}><Avatar sx={{...AV_SX,width:32,height:32,fontSize:'.78rem'}}>{r.name.charAt(0)}</Avatar><Typography variant="body2" sx={{color:'#2d1a10',fontWeight:600}}>{r.name}</Typography></Box></TableCell>
                      <TableCell sx={{color:'#5a3a2a'}}>{r.dept}</TableCell>
                      <TableCell><Typography sx={{color:'#15803d',fontWeight:700}}>{r.present}</Typography></TableCell>
                      <TableCell><Typography sx={{color:'#b91c1c',fontWeight:700}}>{r.absent}</Typography></TableCell>
                      <TableCell><Typography sx={{color:'#92400e',fontWeight:700}}>{r.half}</Typography></TableCell>
                      <TableCell sx={{color:'#5a3a2a'}}>{r.leaves}</TableCell>
                      <TableCell>
                        <Box sx={{display:'flex',alignItems:'center',gap:1.5}}>
                          <Box sx={{flexGrow:1,height:6,borderRadius:3,bgcolor:'rgba(180,120,80,.12)',overflow:'hidden'}}>
                            <Box sx={{height:'100%',borderRadius:3,background:r.pct>=90?'linear-gradient(90deg,#22c55e,#4ade80)':r.pct>=75?'linear-gradient(90deg,#f97316,#fb923c)':'linear-gradient(90deg,#ef4444,#f87171)',width:`${r.pct}%`}}/>
                          </Box>
                          <Typography variant="body2" sx={{color:'#f97316',fontWeight:700,minWidth:36}}>{r.pct}%</Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table></TableContainer>
            )}

            {/* Payroll */}
            {active==='payroll' && (
              <TableContainer><Table>
                <TableHead><TableRow><TH label="Employee"/><TH label="Dept"/><TH label="Gross"/><TH label="Deductions"/><TH label="Net Salary"/><TH label="Status"/></TableRow></TableHead>
                <TableBody>
                  {PAYROLL_REPORT.map((r,i)=>(
                    <TableRow key={r.name} hover sx={{ '&:hover':{ background:'rgba(249,115,22,.04)' },'& td':{ borderBottom:'1px solid rgba(180,120,80,.08)' }, animation:`fadeUp .35s ${i*.04}s both` }}>
                      <TableCell><Box sx={{display:'flex',alignItems:'center',gap:1.5}}><Avatar sx={{...AV_SX,width:32,height:32,fontSize:'.78rem'}}>{r.name.charAt(0)}</Avatar><Typography variant="body2" sx={{color:'#2d1a10',fontWeight:600}}>{r.name}</Typography></Box></TableCell>
                      <TableCell sx={{color:'#5a3a2a'}}>{r.dept}</TableCell>
                      <TableCell><Typography sx={{color:'#2d1a10',fontWeight:600}}>{fmt(r.gross)}</Typography></TableCell>
                      <TableCell><Typography sx={{color:'#b91c1c',fontWeight:600}}>-{fmt(r.deductions)}</Typography></TableCell>
                      <TableCell><Typography sx={{color:'#f97316',fontWeight:800}}>{fmt(r.net)}</Typography></TableCell>
                      <TableCell>{statusChip(r.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table></TableContainer>
            )}

            {/* Headcount */}
            {active==='headcount' && (
              <Box sx={{p:3}}>
                <Grid container spacing={2.5} sx={{mb:3}}>
                  {[{label:'Total Headcount',val:47},{label:'Male',val:27},{label:'Female',val:20},{label:'YTD Hires',val:7}].map(k=>(
                    <Grid item xs={6} sm={3} key={k.label}>
                      <Box sx={{p:2.5,borderRadius:'14px',bgcolor:'rgba(249,115,22,.06)',border:'1px solid rgba(249,115,22,.15)',textAlign:'center'}}>
                        <Typography sx={{fontSize:'2rem',fontWeight:800,color:'#f97316'}}>{k.val}</Typography>
                        <Typography variant="body2" sx={{color:'#5a3a2a',fontWeight:600}}>{k.label}</Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
                <TableContainer><Table>
                  <TableHead><TableRow><TH label="Department"/><TH label="Headcount"/><TH label="Male"/><TH label="Female"/><TH label="Growth"/><TH label="Share"/></TableRow></TableHead>
                  <TableBody>
                    {HEADCOUNT.map((r,i)=>(
                      <TableRow key={r.dept} hover sx={{ '&:hover':{ background:'rgba(249,115,22,.04)' },'& td':{ borderBottom:'1px solid rgba(180,120,80,.08)',color:'#5a3a2a' }, animation:`fadeUp .35s ${i*.04}s both` }}>
                        <TableCell sx={{fontWeight:600,color:'#2d1a10 !important'}}>{r.dept}</TableCell>
                        <TableCell><Typography sx={{color:'#f97316',fontWeight:800}}>{r.headcount}</Typography></TableCell>
                        <TableCell>{r.male}</TableCell>
                        <TableCell>{r.female}</TableCell>
                        <TableCell><Chip label={r.growth} size="small" sx={{bgcolor:r.growth==='0'?'rgba(180,120,80,.1)':'rgba(34,197,94,.12)',color:r.growth==='0'?'#9a7060':'#15803d',borderRadius:'7px',fontWeight:700}}/></TableCell>
                        <TableCell>
                          <Box sx={{display:'flex',alignItems:'center',gap:1}}>
                            <Box sx={{width:80,height:6,borderRadius:3,bgcolor:'rgba(180,120,80,.12)',overflow:'hidden'}}><Box sx={{height:'100%',borderRadius:3,background:'linear-gradient(90deg,#f97316,#fb923c)',width:`${Math.round((r.headcount/47)*100)}%`}}/></Box>
                            <Typography variant="caption" sx={{color:'#f97316',fontWeight:700}}>{Math.round((r.headcount/47)*100)}%</Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table></TableContainer>
              </Box>
            )}

            {/* Leave */}
            {active==='leave' && (
              <TableContainer><Table>
                <TableHead><TableRow><TH label="Employee"/><TH label="Casual"/><TH label="Sick"/><TH label="Earned"/><TH label="Total Used"/><TH label="Balance"/></TableRow></TableHead>
                <TableBody>
                  {LEAVE_REPORT.map((r,i)=>(
                    <TableRow key={r.name} hover sx={{ '&:hover':{ background:'rgba(249,115,22,.04)' },'& td':{ borderBottom:'1px solid rgba(180,120,80,.08)' }, animation:`fadeUp .35s ${i*.04}s both` }}>
                      <TableCell><Box sx={{display:'flex',alignItems:'center',gap:1.5}}><Avatar sx={{...AV_SX,width:32,height:32,fontSize:'.78rem'}}>{r.name.charAt(0)}</Avatar><Typography variant="body2" sx={{color:'#2d1a10',fontWeight:600}}>{r.name}</Typography></Box></TableCell>
                      <TableCell sx={{color:'#5a3a2a'}}>{r.casual}</TableCell>
                      <TableCell sx={{color:'#5a3a2a'}}>{r.sick}</TableCell>
                      <TableCell sx={{color:'#5a3a2a'}}>{r.earned}</TableCell>
                      <TableCell><Typography sx={{color:'#f97316',fontWeight:700}}>{r.total}</Typography></TableCell>
                      <TableCell><Chip label={`${r.balance} days`} size="small" sx={{bgcolor:'rgba(34,197,94,.12)',color:'#15803d',border:'1px solid rgba(34,197,94,.3)',borderRadius:'8px',fontWeight:700}}/></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table></TableContainer>
            )}

            {/* Compliance */}
            {active==='compliance' && (
              <Box sx={{p:3}}>
                <Box sx={{mb:3,p:2.5,borderRadius:'14px',bgcolor:'rgba(249,115,22,.06)',border:'1px solid rgba(249,115,22,.15)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <Box>
                    <Typography sx={{color:'#2d1a10',fontWeight:700}}>Overall Compliance Score</Typography>
                    <Typography variant="body2" sx={{color:'#9a7060'}}>Based on 6 compliance items</Typography>
                  </Box>
                  <Typography sx={{fontSize:'2.5rem',fontWeight:800,color:'#f97316'}}>87%</Typography>
                </Box>
                {COMPLIANCE.map((r,i)=>(
                  <Box key={r.item} sx={{mb:2,p:2.5,borderRadius:'14px',bgcolor:'rgba(255,255,255,.5)',border:'1px solid rgba(180,120,80,.12)',animation:`fadeUp .35s ${i*.05}s both`}}>
                    <Box sx={{display:'flex',justifyContent:'space-between',alignItems:'center',mb:1.2}}>
                      <Box>
                        <Typography variant="body2" sx={{color:'#2d1a10',fontWeight:700}}>{r.item}</Typography>
                        <Typography variant="caption" sx={{color:'#b08878'}}>Due: {r.due}</Typography>
                      </Box>
                      {statusChip(r.status)}
                    </Box>
                    <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                      <Box sx={{flexGrow:1,height:7,borderRadius:3,bgcolor:'rgba(180,120,80,.12)',overflow:'hidden'}}>
                        <Box sx={{height:'100%',borderRadius:3,background:r.pct===100?'linear-gradient(90deg,#22c55e,#4ade80)':r.pct>=70?'linear-gradient(90deg,#f97316,#fb923c)':'linear-gradient(90deg,#ef4444,#f87171)',width:`${r.pct}%`,transition:'width .8s ease'}}/>
                      </Box>
                      <Typography variant="body2" sx={{color:'#f97316',fontWeight:700,minWidth:36}}>{r.pct}%</Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};