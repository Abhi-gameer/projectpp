import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Grid, Paper, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, IconButton, Alert, Tabs, Tab, Tooltip, Switch,
} from '@mui/material';
import {
  NotificationsActive, Email, Payment, BeachAccess,
  Campaign, Delete, Send, Add,
  MarkEmailRead, VolumeOff, Settings,
} from '@mui/icons-material';

function injectCSS() {
  if (document.getElementById('hrms-ob-css')) return;
  const s = document.createElement('style');
  s.id = 'hrms-ob-css';
  s.textContent = `
    @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
    @keyframes pgIn   { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
    @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:.4} }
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

type NType   = 'email'|'payroll'|'leave'|'announcement';
type NStatus = 'sent'|'scheduled'|'draft';
interface Notif { id:number; title:string; message:string; type:NType; recipients:string; time:string; status:NStatus; read:boolean; }

const INITIAL: Notif[] = [
  { id:1, title:'Payroll Processed – March 2024',      message:'Salary for March 2024 has been credited to all employees.',                              type:'payroll',      recipients:'All Employees', time:'Mar 10, 2024 · 10:00 AM', status:'sent',      read:true  },
  { id:2, title:'Leave Approved – Priya Nair',         message:'Your casual leave for Mar 14 has been approved.',                                        type:'leave',        recipients:'Priya Nair',    time:'Mar 09, 2024 · 03:45 PM', status:'sent',      read:false },
  { id:3, title:'Office Closed – Holi (Mar 25)',        message:'Office will remain closed on March 25 on account of Holi.',                             type:'announcement', recipients:'All Employees', time:'Mar 08, 2024 · 09:00 AM', status:'sent',      read:true  },
  { id:4, title:'TDS Filing Reminder',                 message:'Please submit investment declarations before March 31.',                                  type:'email',        recipients:'All Employees', time:'Mar 07, 2024 · 11:00 AM', status:'sent',      read:false },
  { id:5, title:'Payroll Run – April 2024',            message:'April payroll is scheduled to be processed on Apr 5.',                                   type:'payroll',      recipients:'Finance Team',  time:'Apr 05, 2024 · 08:00 AM', status:'scheduled', read:false },
  { id:6, title:'Q1 Performance Review Reminder',     message:'Performance reviews for Q1 2024 begin next week. Please complete self-assessments.',       type:'announcement', recipients:'All Employees', time:'Apr 10, 2024 · 10:00 AM', status:'scheduled', read:false },
  { id:7, title:'Welcome Email – Sneha Patel',         message:'Draft onboarding welcome email for new HR Executive.',                                   type:'email',        recipients:'Sneha Patel',   time:'—',                       status:'draft',     read:false },
];

const EMAIL_SETTINGS = [
  { key:'payroll',       label:'Payroll Notifications',  desc:'Notify when payroll is processed',     enabled:true  },
  { key:'leave',         label:'Leave Approvals',         desc:'Notify on leave request updates',       enabled:true  },
  { key:'attendance',    label:'Attendance Alerts',       desc:'Daily attendance summary to managers',  enabled:false },
  { key:'onboarding',    label:'Onboarding Alerts',       desc:'Notify HR when a new employee joins',   enabled:true  },
  { key:'compliance',    label:'Compliance Reminders',    desc:'Alerts for upcoming deadlines',         enabled:true  },
  { key:'announcements', label:'Company Announcements',   desc:'Broadcast messages to all employees',   enabled:true  },
];

const TYPE_COLOR: Record<NType,string> = { email:'#3b82f6', payroll:'#22c55e', leave:'#f59e0b', announcement:'#f97316' };
const TYPE_ICON = (t: NType, size=18) => {
  const sx = { fontSize:size };
  if (t==='email')   return <Email sx={{...sx, color:'#3b82f6'}} />;
  if (t==='payroll') return <Payment sx={{...sx, color:'#22c55e'}} />;
  if (t==='leave')   return <BeachAccess sx={{...sx, color:'#f59e0b'}} />;
  return <Campaign sx={{...sx, color:'#f97316'}} />;
};

const statusChip = (s: NStatus) => {
  const m: Record<NStatus,any> = {
    sent:      { bg:'rgba(34,197,94,.12)',  color:'#15803d', border:'rgba(34,197,94,.3)',  label:'Sent'      },
    scheduled: { bg:'rgba(249,115,22,.12)', color:'#c2410c', border:'rgba(249,115,22,.3)', label:'Scheduled' },
    draft:     { bg:'rgba(180,120,80,.12)', color:'#9a7060', border:'rgba(180,120,80,.3)', label:'Draft'     },
  };
  const c = m[s];
  return <Chip label={c.label} size="small" sx={{ bgcolor:c.bg, color:c.color, border:`1px solid ${c.border}`, borderRadius:'8px', fontWeight:700, fontSize:'.72rem' }} />;
};

const RECIPIENTS = ['All Employees','Engineering Team','Design Team','Marketing Team','HR Team','Finance Team','Management'];

export const NotificationsAlerts: React.FC = () => {
  const [notifs,   setNotifs]   = useState<Notif[]>(INITIAL);
  const [settings, setSettings] = useState(EMAIL_SETTINGS.map(e=>({...e})));
  const [tab,      setTab]      = useState(0);
  const [compose,  setCompose]  = useState(false);
  const [msg,      setMsg]      = useState<{type:'success'|'error';text:string}|null>(null);
  const [form,     setForm]     = useState({ title:'', message:'', type:'announcement' as NType, recipients:'All Employees' });

  useEffect(() => { injectCSS(); }, []);

  const unread  = notifs.filter(n=>!n.read).length;
  const markAll = () => setNotifs(p=>p.map(n=>({...n,read:true})));
  const remove  = (id:number) => { setNotifs(p=>p.filter(n=>n.id!==id)); setMsg({type:'success',text:'Deleted'}); };
  const sendDraft = (id:number) => { setNotifs(p=>p.map(n=>n.id===id?{...n,status:'sent',read:false}:n)); setMsg({type:'success',text:'Sent!'}); };
  const toggle  = (key:string) => setSettings(p=>p.map(s=>s.key===key?{...s,enabled:!s.enabled}:s));

  const send = () => {
    if (!form.title||!form.message) { setMsg({type:'error',text:'Please fill all fields'}); return; }
    const n: Notif = { id:Date.now(), ...form, time:new Date().toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}), status:'sent', read:false };
    setNotifs(p=>[n,...p]);
    setMsg({type:'success',text:'Notification sent!'}); setCompose(false);
    setForm({title:'',message:'',type:'announcement',recipients:'All Employees'});
  };

  const filtered = notifs.filter(n =>
    tab===0 ? true : tab===1 ? n.status==='sent' : tab===2 ? n.status==='scheduled' : n.status==='draft'
  );

  const KPIs = [
    { label:'Total Sent',  val:notifs.filter(n=>n.status==='sent').length,      sub:'All notifications', delay:'0s'   },
    { label:'Unread',      val:unread,                                           sub:'Pending read',      delay:'.07s' },
    { label:'Scheduled',   val:notifs.filter(n=>n.status==='scheduled').length,  sub:'Upcoming alerts',   delay:'.14s' },
    { label:'Drafts',      val:notifs.filter(n=>n.status==='draft').length,      sub:'Not sent yet',      delay:'.21s' },
  ];

  return (
    <Box sx={{
      width:'100%',
      minHeight:'100vh',
      background:'linear-gradient(135deg,#f5ede8 0%,#ede0d8 40%,#f0e8e2 100%)',
      position:'relative',
      overflow:'hidden',
      '&::before':{ content:'""', position:'absolute', top:-80, left:-80, width:320, height:320, borderRadius:'50%', background:'radial-gradient(circle,rgba(249,115,22,.13) 0%,transparent 70%)', filter:'blur(40px)', pointerEvents:'none' },
      '&::after': { content:'""', position:'absolute', bottom:-80, right:-60, width:360, height:360, borderRadius:'50%', background:'radial-gradient(circle,rgba(251,146,60,.09) 0%,transparent 70%)', filter:'blur(48px)', pointerEvents:'none' },
    }}>

      {/* Banner */}
      <Box sx={{ background:'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))', backdropFilter:'blur(12px)', py:3, textAlign:'center', boxShadow:'0 4px 24px rgba(249,115,22,.25)', position:'relative', zIndex:1 }}>
        <Typography sx={{ color:'#fff', fontWeight:800, fontSize:'1.35rem', letterSpacing:'-0.2px' }}>Notifications & Alerts</Typography>
        <Typography sx={{ color:'rgba(255,255,255,0.82)', mt:.5, fontSize:'.88rem' }}>Manage system notifications, email alerts and announcements</Typography>
      </Box>

      <Box sx={{ position:'relative', zIndex:1, px:3, py:3 }}>

        {msg && <Alert severity={msg.type} onClose={()=>setMsg(null)} sx={{ mb:3, borderRadius:'12px', bgcolor:'rgba(255,255,255,.75)', backdropFilter:'blur(12px)' }}>{msg.text}</Alert>}

        {/* ── KPI strip: 4 equal cards filling full width ── */}
        <Box sx={{ display:'flex', gap:2, mb:3, width:'100%' }}>
          {KPIs.map(k => (
            <Paper key={k.label} elevation={0} sx={{
              ...CARD_SX,
              animationDelay: k.delay,
              // ✅ flex:1 = equal width; fixed height = equal height
              flex: 1,
              height: 130,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              p: 2.5,
              transition: 'all .25s',
              '&:hover':{ transform:'translateY(-4px)', boxShadow:'0 12px 32px rgba(160,80,40,.14)' },
            }}>
              <Box sx={{ width:40, height:40, borderRadius:'12px', background:'linear-gradient(135deg,#f97316,#fb923c)', display:'flex', alignItems:'center', justifyContent:'center', mb:1.5, boxShadow:'0 4px 12px rgba(249,115,22,.3)' }}>
                <NotificationsActive sx={{ color:'#fff', fontSize:22 }} />
              </Box>
              <Typography sx={{ fontSize:'1.9rem', fontWeight:800, color:'#f97316', lineHeight:1 }}>{k.val}</Typography>
              <Typography variant="body2" sx={{ color:'#5a3a2a', fontWeight:700, mt:.4 }}>{k.label}</Typography>
              <Typography variant="caption" sx={{ color:'#b08878' }}>{k.sub}</Typography>
            </Paper>
          ))}
        </Box>

        {/* ── Main content: feed + sidebar filling full width ── */}
        <Box sx={{ display:'flex', gap:2, width:'100%', alignItems:'flex-start' }}>

          {/* Notification feed — takes all remaining width */}
          <Paper elevation={0} sx={{ ...CARD_SX, animationDelay:'.25s', overflow:'hidden', flex:1, minWidth:0 }}>

            <Box sx={{ px:3, py:2.5, borderBottom:'1px solid rgba(180,120,80,.12)', display:'flex', alignItems:'center', gap:2, flexWrap:'wrap' }}>
              <Typography sx={{ color:'#5a3a2a', fontWeight:700, mr:'auto' }}>
                Notifications
                {unread>0 && <Chip label={`${unread} unread`} size="small" sx={{ ml:1.5, bgcolor:'rgba(249,115,22,.15)', color:'#c2410c', border:'1px solid rgba(249,115,22,.3)', borderRadius:'8px', fontWeight:700 }} />}
              </Typography>
              <Button size="small" startIcon={<MarkEmailRead/>} onClick={markAll}
                sx={{ borderRadius:'9px', textTransform:'none', fontWeight:600, border:'1px solid rgba(249,115,22,.4)', color:'#f97316', '&:hover':{ bgcolor:'rgba(249,115,22,.08)' } }}>
                Mark all read
              </Button>
              <Button variant="contained" startIcon={<Add/>} onClick={()=>setCompose(true)} sx={{ ...BTN_PRIMARY }}>
                New Notification
              </Button>
            </Box>

            <Box sx={{ px:2, borderBottom:'1px solid rgba(180,120,80,.10)' }}>
              <Tabs value={tab} onChange={(_,v)=>setTab(v)}
                TabIndicatorProps={{ style:{ background:'linear-gradient(90deg,#f97316,#fb923c)', height:3, borderRadius:2 } }}
                sx={{ '& .MuiTab-root':{ textTransform:'none', fontWeight:600, color:'#9a7060', fontSize:'.85rem', minHeight:44, '&.Mui-selected':{ color:'#f97316', fontWeight:700 } } }}>
                <Tab label="All" /><Tab label="Sent" /><Tab label="Scheduled" /><Tab label="Drafts" />
              </Tabs>
            </Box>

            <Box sx={{ maxHeight:540, overflow:'auto', '&::-webkit-scrollbar':{ width:4 }, '&::-webkit-scrollbar-thumb':{ bgcolor:'rgba(180,120,80,.2)', borderRadius:2 } }}>
              {filtered.length===0 ? (
                <Box sx={{ textAlign:'center', py:7 }}>
                  <NotificationsActive sx={{ fontSize:48, color:'rgba(180,120,80,.25)', display:'block', mx:'auto', mb:1 }} />
                  <Typography sx={{ color:'#b08878' }}>No notifications here</Typography>
                </Box>
              ) : filtered.map((n,i)=>(
                <Box key={n.id} onClick={()=>setNotifs(p=>p.map(x=>x.id===n.id?{...x,read:true}:x))} sx={{
                  px:3, py:2.5, display:'flex', gap:2, alignItems:'flex-start',
                  borderBottom:'1px solid rgba(180,120,80,.08)',
                  bgcolor: n.read?'transparent':'rgba(249,115,22,.035)',
                  cursor:'pointer', transition:'all .16s',
                  '&:hover':{ bgcolor:'rgba(249,115,22,.06)' },
                  animation:`fadeUp .35s ${i*.04}s both`,
                }}>
                  <Box sx={{ width:40, height:40, borderRadius:'12px', bgcolor:`${TYPE_COLOR[n.type]}18`, border:`1px solid ${TYPE_COLOR[n.type]}30`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    {TYPE_ICON(n.type)}
                  </Box>
                  <Box sx={{ flexGrow:1, minWidth:0 }}>
                    <Box sx={{ display:'flex', alignItems:'center', gap:1, mb:.4 }}>
                      {!n.read && <Box sx={{ width:7, height:7, borderRadius:'50%', bgcolor:'#f97316', flexShrink:0, animation:'pulse 2s infinite' }} />}
                      <Typography variant="body2" sx={{ color:'#2d1a10', fontWeight:n.read?600:700, lineHeight:1.3 }}>{n.title}</Typography>
                    </Box>
                    <Typography variant="caption" sx={{ color:'#9a7060', display:'block', mb:.8, lineHeight:1.45 }}>{n.message}</Typography>
                    <Box sx={{ display:'flex', alignItems:'center', gap:1.5, flexWrap:'wrap' }}>
                      <Typography variant="caption" sx={{ color:'#b08878' }}>{n.time}</Typography>
                      <Chip label={n.recipients} size="small" sx={{ bgcolor:'rgba(249,115,22,.09)', color:'#c2410c', borderRadius:'6px', fontWeight:600, fontSize:'.68rem', height:18 }} />
                      {statusChip(n.status)}
                    </Box>
                  </Box>
                  <Box sx={{ display:'flex', gap:.3, flexShrink:0 }}>
                    {n.status==='draft' && (
                      <Tooltip title="Send now">
                        <IconButton size="small" onClick={e=>{e.stopPropagation();sendDraft(n.id)}} sx={{ color:'#b08878', '&:hover':{ bgcolor:'rgba(34,197,94,.10)', color:'#22c55e' } }}><Send fontSize="small"/></IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title="Delete">
                      <IconButton size="small" onClick={e=>{e.stopPropagation();remove(n.id)}} sx={{ color:'#b08878', '&:hover':{ bgcolor:'rgba(239,68,68,.10)', color:'#ef4444' } }}><Delete fontSize="small"/></IconButton>
                    </Tooltip>
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>

          {/* Right sidebar — fixed width */}
          <Box sx={{ width:300, flexShrink:0, display:'flex', flexDirection:'column', gap:2 }}>

            {/* Alert Settings */}
            <Paper elevation={0} sx={{ ...CARD_SX, animationDelay:'.32s', p:3 }}>
              <Box sx={{ display:'flex', alignItems:'center', gap:1.5, mb:3 }}>
                <Settings sx={{ color:'#f97316', fontSize:20 }} />
                <Typography sx={{ color:'#5a3a2a', fontWeight:700 }}>Alert Settings</Typography>
              </Box>
              {settings.map((s,i)=>(
                <Box key={s.key} sx={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  p:1.8, mb:1.5, borderRadius:'12px',
                  bgcolor: s.enabled?'rgba(249,115,22,.06)':'rgba(255,255,255,.45)',
                  border: s.enabled?'1px solid rgba(249,115,22,.18)':'1px solid rgba(180,120,80,.12)',
                  transition:'all .18s', animation:`fadeUp .35s ${i*.05}s both`,
                }}>
                  <Box sx={{ flexGrow:1, mr:1 }}>
                    <Typography variant="body2" sx={{ color:'#2d1a10', fontWeight:600 }}>{s.label}</Typography>
                    <Typography variant="caption" sx={{ color:'#9a7060' }}>{s.desc}</Typography>
                  </Box>
                  <Switch checked={s.enabled} onChange={()=>toggle(s.key)} size="small"
                    sx={{ '& .MuiSwitch-switchBase.Mui-checked':{ color:'#f97316' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track':{ bgcolor:'rgba(249,115,22,.4)' } }} />
                </Box>
              ))}
              <Box sx={{ mt:2.5, pt:2.5, borderTop:'1px solid rgba(180,120,80,.12)' }}>
                <Button fullWidth variant="outlined" startIcon={<VolumeOff/>}
                  onClick={()=>{ setSettings(p=>p.map(s=>({...s,enabled:false}))); setMsg({type:'success',text:'All notifications muted'}); }}
                  sx={{ borderRadius:'10px', textTransform:'none', fontWeight:600, borderColor:'rgba(239,68,68,.35)', color:'#ef4444', '&:hover':{ bgcolor:'rgba(239,68,68,.07)' } }}>
                  Mute All Notifications
                </Button>
              </Box>
            </Paper>

            {/* By Type breakdown */}
            <Paper elevation={0} sx={{ ...CARD_SX, animationDelay:'.4s', p:3 }}>
              <Typography sx={{ color:'#5a3a2a', fontWeight:700, mb:2.5 }}>By Type</Typography>
              {(['email','payroll','leave','announcement'] as NType[]).map(t=>{
                const count = notifs.filter(n=>n.type===t).length;
                const labels: Record<NType,string> = { email:'Email Alerts', payroll:'Payroll', leave:'Leave', announcement:'Announcements' };
                return (
                  <Box key={t} sx={{ mb:2.2 }}>
                    <Box sx={{ display:'flex', justifyContent:'space-between', mb:.7 }}>
                      <Box sx={{ display:'flex', alignItems:'center', gap:1 }}>{TYPE_ICON(t,17)}<Typography variant="body2" sx={{ color:'#5a3a2a', fontWeight:600 }}>{labels[t]}</Typography></Box>
                      <Typography variant="body2" sx={{ color:'#f97316', fontWeight:700 }}>{count}</Typography>
                    </Box>
                    <Box sx={{ height:5, borderRadius:3, bgcolor:'rgba(180,120,80,.12)', overflow:'hidden' }}>
                      <Box sx={{ height:'100%', borderRadius:3, bgcolor:TYPE_COLOR[t], width:`${Math.round((count/notifs.length)*100)}%`, transition:'width .8s ease' }} />
                    </Box>
                  </Box>
                );
              })}
            </Paper>

          </Box>
        </Box>
      </Box>

      {/* Compose Dialog */}
      <Dialog open={compose} onClose={()=>setCompose(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx:{ borderRadius:'18px', border:'1px solid rgba(255,255,255,0.85)', background:'rgba(255,255,255,0.95)', backdropFilter:'blur(24px)', boxShadow:'0 20px 60px rgba(160,80,40,.18)' } }}>
        <DialogTitle sx={{ color:'#2d1a10', fontWeight:700, borderBottom:'1px solid rgba(180,120,80,.12)', pb:2 }}>Compose Notification</DialogTitle>
        <DialogContent sx={{ pt:3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="Type" value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value as NType}))} sx={FIELD_SX}>
                <MenuItem value="announcement">📢 Announcement</MenuItem>
                <MenuItem value="email">📧 Email Alert</MenuItem>
                <MenuItem value="payroll">💰 Payroll</MenuItem>
                <MenuItem value="leave">🌴 Leave</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="Recipients" value={form.recipients} onChange={e=>setForm(p=>({...p,recipients:e.target.value}))} sx={FIELD_SX}>
                {RECIPIENTS.map(r=><MenuItem key={r} value={r}>{r}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Subject / Title *" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} placeholder="e.g. Salary credited for March 2024" sx={FIELD_SX} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Message *" multiline rows={4} value={form.message} onChange={e=>setForm(p=>({...p,message:e.target.value}))} placeholder="Write your notification message here…" sx={FIELD_SX} />
            </Grid>
          </Grid>
          {form.title && (
            <Box sx={{ mt:2.5, p:2.5, borderRadius:'12px', bgcolor:'rgba(249,115,22,.06)', border:'1px solid rgba(249,115,22,.15)' }}>
              <Typography variant="caption" sx={{ color:'#b08878', fontWeight:700, textTransform:'uppercase', letterSpacing:'.05em' }}>Preview</Typography>
              <Box sx={{ display:'flex', gap:1.5, mt:1.2, alignItems:'flex-start' }}>
                <Box sx={{ width:36, height:36, borderRadius:'10px', bgcolor:`${TYPE_COLOR[form.type]}18`, border:`1px solid ${TYPE_COLOR[form.type]}30`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  {TYPE_ICON(form.type)}
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ color:'#2d1a10', fontWeight:700 }}>{form.title}</Typography>
                  {form.message && <Typography variant="caption" sx={{ color:'#9a7060' }}>{form.message.slice(0,100)}{form.message.length>100?'…':''}</Typography>}
                  <Box sx={{ mt:.5 }}><Chip label={form.recipients} size="small" sx={{ bgcolor:'rgba(249,115,22,.09)', color:'#c2410c', borderRadius:'6px', fontWeight:600, fontSize:'.68rem', height:18 }} /></Box>
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px:3, pb:3, pt:2, borderTop:'1px solid rgba(180,120,80,.12)', gap:1 }}>
          <Button onClick={()=>setCompose(false)} sx={{ borderRadius:'10px', px:3, color:'#9a7060', textTransform:'none' }}>Cancel</Button>
          <Button onClick={()=>{ const d:Notif={id:Date.now(),...form,time:'—',status:'draft',read:false}; setNotifs(p=>[d,...p]); setMsg({type:'success',text:'Saved as draft'}); setCompose(false); }}
            variant="outlined" sx={{ borderRadius:'10px', px:3, textTransform:'none', fontWeight:600, borderColor:'rgba(180,120,80,.35)', color:'#9a7060' }}>
            Save Draft
          </Button>
          <Button onClick={send} variant="contained" startIcon={<Send/>} sx={{ ...BTN_PRIMARY, px:4 }}>Send Now</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};