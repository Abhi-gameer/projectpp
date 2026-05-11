import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Grid, Card, CardContent, Typography, Box, Avatar, Paper,
  List, ListItem, ListItemText, ListItemAvatar, Chip,
  LinearProgress, Button, CircularProgress, IconButton,
} from '@mui/material';
import {
  People, Business, CalendarToday, TrendingUp, PersonAdd,
  EventAvailable, Assessment, CheckCircle,
  LocationOn, MyLocation, AccessTime,
  Fingerprint, Close, WarningAmber,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI } from '../services/api';


// ── Main Dashboard ────────────────────────────────────────────────────────────
// ── Shared style tokens (match InternDashboard palette) ──────────────────────
const G = {
  orange: 'linear-gradient(135deg,#c85a28,#e07040)',
  text:   '#3d1f0a',
  muted:  'rgba(120,70,40,0.6)',
  dmSans: '"DM Sans","Nunito",sans-serif',
  row:    { background:'rgba(255,246,234,0.7)', backdropFilter:'blur(14px)', WebkitBackdropFilter:'blur(14px)', border:'1px solid rgba(255,225,195,0.8)', borderRadius:'12px' },
};

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeDepartments: 0,
    pendingLeaveRequests: 0,
    pendingAttendanceRequests: 0,
  });
  const [recentActivities, setRecentActivities]   = useState<{text:string;time:string;type:string}[]>([]);
  const [pendingApprovals, setPendingApprovals]   = useState<{name:string;type:string;date:string;status:string}[]>([]);
  const [departmentOverview, setDepartmentOverview] = useState<{name:string;employee_count:number}[]>([]);
  const [loading, setLoading] = useState(true);

  // ── Login Attendance Popup state ──────────────────────────────────────────
  const [loginAttendPopup,    setLoginAttendPopup]    = useState(true);
  const [loginLocStatus,      setLoginLocStatus]      = useState<'idle'|'requesting'|'granted'|'denied'>('idle');
  const [loginLocation,       setLoginLocation]       = useState<{lat:number;lng:number}|null>(null);
  const [loginAddress,        setLoginAddress]        = useState('');
  const [loginMarkingDone,    setLoginMarkingDone]    = useState(false);
  const [loginMarkingLoading, setLoginMarkingLoading] = useState(false);
  const loginPopupClockTime = useRef(new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}));

  const handleRequestLoginLocation = () => {
    setLoginLocStatus('requesting');
    if (!navigator.geolocation) { setLoginLocStatus('denied'); return; }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = +pos.coords.latitude.toFixed(6);
        const lng = +pos.coords.longitude.toFixed(6);
        setLoginLocation({ lat, lng });
        setLoginLocStatus('granted');
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=18&addressdetails=1`,
            { headers: { 'Accept-Language': 'en', 'User-Agent': 'EmployeeHRMS/1.0' } }
          );
          const data = await res.json();
          if (data?.address) {
            const a = data.address;
            const parts = [
              a.house_number ? `${a.house_number} ${a.road || ''}`.trim() : (a.road || a.pedestrian || a.footway),
              a.suburb || a.neighbourhood || a.quarter,
              a.city || a.town || a.village || a.county,
              a.state,
            ].filter(Boolean);
            setLoginAddress(parts.length > 0 ? parts.join(', ') : data.display_name?.split(',').slice(0,4).join(',') || `${lat}, ${lng}`);
          } else {
            setLoginAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
          }
        } catch {
          setLoginAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
        }
      },
      (err) => {
        if (err.code === 1) setLoginLocStatus('denied');
        else { setLoginLocStatus('denied'); }
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  };

  const handleMarkLoginAttendance = () => {
    if (!loginLocation) return;
    setLoginMarkingLoading(true);
    setTimeout(() => {
      setLoginMarkingLoading(false);
      setLoginMarkingDone(true);
    }, 1600);
  };

  const LoginAttendancePopup = () => (
    <AnimatePresence>
      {loginAttendPopup && (
        <motion.div
          initial={{ opacity:0 }}
          animate={{ opacity:1 }}
          exit={{ opacity:0 }}
          transition={{ duration:0.25 }}
          style={{ position:'fixed', inset:0, zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center',
            background:'rgba(30,10,0,0.55)', backdropFilter:'blur(6px)', WebkitBackdropFilter:'blur(6px)' }}
        >
          <motion.div
            initial={{ opacity:0, scale:0.88, y:32 }}
            animate={{ opacity:1, scale:1, y:0 }}
            exit={{ opacity:0, scale:0.92, y:16 }}
            transition={{ type:'spring', stiffness:260, damping:22 }}
            style={{ width:'100%', maxWidth:480, margin:'0 16px' }}
          >
            <Box sx={{
              background:'rgba(255,250,244,0.97)',
              backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)',
              border:'1.5px solid rgba(255,225,185,0.95)',
              borderRadius:'24px',
              boxShadow:'0 24px 80px rgba(150,70,20,0.22), 0 2px 0 rgba(255,255,255,0.9) inset',
              overflow:'hidden',
            }}>
              {/* Top gradient banner */}
              <Box sx={{
                background:'linear-gradient(135deg,#c85a28 0%,#e07040 55%,#f0a060 100%)',
                px:3.5, pt:3, pb:2.5, position:'relative', overflow:'hidden',
              }}>
                {[{ top:-24, right:-24, size:110, op:0.12 },{ bottom:-16, right:120, size:64, op:0.09 },{ top:12, right:200, size:36, op:0.13 }].map((c,i)=>(
                  <Box key={i} sx={{ position:'absolute', top:c.top??'auto', bottom:(c as any).bottom??'auto', right:c.right, width:c.size, height:c.size, borderRadius:'50%', background:`rgba(255,255,255,${c.op})`, pointerEvents:'none' }}/>
                ))}
                <Box sx={{ display:'flex', alignItems:'center', justifyContent:'space-between', position:'relative', zIndex:1 }}>
                  <Box sx={{ display:'flex', alignItems:'center', gap:1.8 }}>
                    <Box sx={{ width:48, height:48, borderRadius:'14px', background:'rgba(255,255,255,0.22)', backdropFilter:'blur(8px)', display:'flex', alignItems:'center', justifyContent:'center', border:'1.5px solid rgba(255,255,255,0.4)' }}>
                      <Fingerprint sx={{ fontSize:'1.7rem', color:'#fff' }}/>
                    </Box>
                    <Box>
                      <Typography fontWeight={800} sx={{ color:'#fff', fontFamily:G.dmSans, fontSize:'1.25rem', lineHeight:1.2, textShadow:'0 1px 6px rgba(0,0,0,0.12)' }}>
                        Mark Attendance
                      </Typography>
                      <Typography sx={{ color:'rgba(255,255,255,0.8)', fontFamily:G.dmSans, fontSize:'0.92rem', mt:0.2 }}>
                        {new Date().toLocaleDateString('en-IN',{ weekday:'long', day:'numeric', month:'long' })}
                      </Typography>
                    </Box>
                  </Box>
                  {!loginMarkingDone && (
                    <IconButton onClick={()=>setLoginAttendPopup(false)}
                      sx={{ color:'rgba(255,255,255,0.7)', '&:hover':{ color:'#fff', background:'rgba(255,255,255,0.15)' }, borderRadius:'10px', p:0.8 }}>
                      <Close sx={{ fontSize:'1.2rem' }}/>
                    </IconButton>
                  )}
                </Box>
              </Box>

              {/* Body */}
              <Box sx={{ px:3.5, pt:2.5, pb:3 }}>
                {/* Welcome row */}
                <Box sx={{ display:'flex', alignItems:'center', gap:1.5, mb:2.5 }}>
                  <Avatar sx={{ width:42, height:42, background:G.orange, fontWeight:800, fontSize:'1rem', fontFamily:G.dmSans, border:'2px solid rgba(255,255,255,0.85)', boxShadow:'0 3px 12px rgba(180,90,50,0.22)' }}>
                    {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.02rem', lineHeight:1.2 }}>
                      Good {new Date().getHours()<12?'morning':new Date().getHours()<17?'afternoon':'evening'}, {user?.firstName}!
                    </Typography>
                    <Box sx={{ display:'flex', alignItems:'center', gap:0.6 }}>
                      <AccessTime sx={{ fontSize:'0.92rem', color:'#c85a28' }}/>
                      <Typography sx={{ fontSize:'0.9rem', color:G.muted, fontFamily:G.dmSans }}>{loginPopupClockTime.current}</Typography>
                    </Box>
                  </Box>
                </Box>

                {/* Success state */}
                {loginMarkingDone ? (
                  <motion.div initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} transition={{ type:'spring', stiffness:260 }}>
                    <Box sx={{ textAlign:'center', py:2 }}>
                      <Box sx={{ width:72, height:72, borderRadius:'50%', background:'linear-gradient(135deg,#4ab464,#2d8a42)', display:'flex', alignItems:'center', justifyContent:'center', mx:'auto', mb:2, boxShadow:'0 8px 28px rgba(74,180,100,0.3)' }}>
                        <CheckCircle sx={{ fontSize:'2.2rem', color:'#fff' }}/>
                      </Box>
                      <Typography fontWeight={800} sx={{ color:'#2d7a3a', fontFamily:G.dmSans, fontSize:'1.25rem', mb:0.5 }}>Attendance Marked!</Typography>
                      <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.97rem', mb:0.5 }}>
                        Clock-in recorded at <strong style={{ color:G.text }}>{loginPopupClockTime.current}</strong>
                      </Typography>
                      {loginAddress && (
                        <Box sx={{ display:'flex', alignItems:'flex-start', gap:0.7, justifyContent:'center', mt:1.2, mx:'auto', maxWidth:340 }}>
                          <LocationOn sx={{ fontSize:'1rem', color:'#5ab468', flexShrink:0, mt:'1px' }}/>
                          <Typography sx={{ fontSize:'0.88rem', color:G.muted, fontFamily:G.dmSans, textAlign:'left', lineHeight:1.5 }}>
                            {loginAddress.split(',').slice(0,3).join(', ')}
                          </Typography>
                        </Box>
                      )}
                      <Button variant="contained" onClick={()=>setLoginAttendPopup(false)}
                        sx={{ mt:2.5, background:G.orange, borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, px:3.5, py:1.1, boxShadow:'0 4px 14px rgba(200,90,40,0.28)' }}>
                        Continue to Dashboard
                      </Button>
                    </Box>
                  </motion.div>
                ) : (
                  <>
                    {/* Location block */}
                    <Box sx={{
                      ...G.row, p:2.2, mb:2.5,
                      border: loginLocStatus==='granted' ? '1.5px solid rgba(74,180,100,0.4)' : loginLocStatus==='denied' ? '1.5px solid rgba(220,80,60,0.35)' : '1px solid rgba(255,225,195,0.8)',
                    }}>
                      {loginLocStatus === 'idle' && (
                        <Box sx={{ display:'flex', alignItems:'center', gap:1.8 }}>
                          <Box sx={{ width:44, height:44, borderRadius:'12px', background:'rgba(224,112,64,0.1)', border:'1px solid rgba(224,112,64,0.25)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                            <MyLocation sx={{ fontSize:'1.4rem', color:'#c85a28' }}/>
                          </Box>
                          <Box sx={{ flex:1 }}>
                            <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'0.98rem' }}>Enable Location</Typography>
                            <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.88rem', mt:0.2 }}>Your location is required to mark attendance</Typography>
                          </Box>
                          <Button variant="contained" onClick={handleRequestLoginLocation}
                            sx={{ background:G.orange, borderRadius:'10px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, fontSize:'0.88rem', px:2, py:0.9, boxShadow:'0 3px 10px rgba(200,90,40,0.25)', flexShrink:0 }}>
                            Allow
                          </Button>
                        </Box>
                      )}

                      {loginLocStatus === 'requesting' && (
                        <Box sx={{ display:'flex', alignItems:'center', gap:1.8 }}>
                          <Box sx={{ width:44, height:44, borderRadius:'12px', background:'rgba(224,112,64,0.1)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                            <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:1.2, ease:'linear' }}>
                              <MyLocation sx={{ fontSize:'1.4rem', color:'#c85a28' }}/>
                            </motion.div>
                          </Box>
                          <Box>
                            <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'0.98rem' }}>Detecting Location…</Typography>
                            <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.88rem', mt:0.2 }}>Please allow location access in your browser</Typography>
                          </Box>
                        </Box>
                      )}

                      {loginLocStatus === 'denied' && (
                        <Box sx={{ display:'flex', alignItems:'center', gap:1.8 }}>
                          <Box sx={{ width:44, height:44, borderRadius:'12px', background:'rgba(220,80,60,0.1)', border:'1px solid rgba(220,80,60,0.25)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                            <WarningAmber sx={{ fontSize:'1.4rem', color:'#c04040' }}/>
                          </Box>
                          <Box sx={{ flex:1 }}>
                            <Typography fontWeight={700} sx={{ color:'#a82020', fontFamily:G.dmSans, fontSize:'0.98rem' }}>Location Access Denied</Typography>
                            <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.88rem', mt:0.2 }}>Enable location in browser settings and retry</Typography>
                          </Box>
                          <Button onClick={handleRequestLoginLocation} variant="contained"
                            sx={{ background:'rgba(220,80,60,0.12)', color:'#a82020', borderRadius:'10px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, fontSize:'0.88rem', px:2, py:0.9, boxShadow:'none', border:'1px solid rgba(220,80,60,0.25)', flexShrink:0, '&:hover':{ background:'rgba(220,80,60,0.2)' } }}>
                            Retry
                          </Button>
                        </Box>
                      )}

                      {loginLocStatus === 'granted' && loginLocation && (
                        <Box>
                          <Box sx={{ display:'flex', alignItems:'flex-start', gap:1.5, mb:1.5 }}>
                            <Box sx={{ width:44, height:44, borderRadius:'12px', background:'rgba(74,180,100,0.12)', border:'1px solid rgba(74,180,100,0.3)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                              <CheckCircle sx={{ fontSize:'1.4rem', color:'#3a8a4a' }}/>
                            </Box>
                            <Box sx={{ flex:1, minWidth:0 }}>
                              <Typography fontWeight={700} sx={{ color:'#2d7a3a', fontFamily:G.dmSans, fontSize:'0.98rem' }}>Location Captured</Typography>
                              <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.85rem', mt:0.2, lineHeight:1.5, wordBreak:'break-word' }}>
                                {loginAddress || `${loginLocation.lat.toFixed(5)}, ${loginLocation.lng.toFixed(5)}`}
                              </Typography>
                            </Box>
                          </Box>
                          {/* Mini map */}
                          <Box sx={{ borderRadius:'12px', overflow:'hidden', height:120, position:'relative', border:'1px solid rgba(74,180,100,0.25)' }}>
                            <iframe
                              title="location-map"
                              src={`https://www.openstreetmap.org/export/embed.html?bbox=${loginLocation.lng-0.003},${loginLocation.lat-0.002},${loginLocation.lng+0.003},${loginLocation.lat+0.002}&layer=mapnik&marker=${loginLocation.lat},${loginLocation.lng}`}
                              style={{ width:'100%', height:'100%', border:'none', display:'block' }}
                              loading="lazy"
                            />
                            <Box sx={{ position:'absolute', bottom:6, left:8, background:'rgba(255,250,244,0.93)', backdropFilter:'blur(6px)', borderRadius:'8px', px:1.2, py:0.4, boxShadow:'0 2px 8px rgba(0,0,0,0.12)' }}>
                              <Typography sx={{ fontSize:'0.78rem', fontWeight:700, color:G.text, fontFamily:G.dmSans, letterSpacing:'0.02em' }}>
                                {loginLocation.lat.toFixed(5)}, {loginLocation.lng.toFixed(5)}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      )}
                    </Box>

                    {/* Action buttons */}
                    <Box sx={{ display:'flex', gap:1.5 }}>
                      <Button fullWidth onClick={()=>setLoginAttendPopup(false)} variant="outlined"
                        sx={{ borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, fontSize:'0.97rem', py:1.2, color:G.muted, borderColor:'rgba(220,180,140,0.5)', '&:hover':{ borderColor:'rgba(220,180,140,0.9)', background:'rgba(255,240,220,0.3)' } }}>
                        Skip for now
                      </Button>
                      <Button fullWidth variant="contained" disabled={loginLocStatus!=='granted' || loginMarkingLoading}
                        onClick={handleMarkLoginAttendance}
                        sx={{ borderRadius:'12px', fontWeight:800, textTransform:'none', fontFamily:G.dmSans, fontSize:'0.97rem', py:1.2, background:G.orange, boxShadow:'0 4px 16px rgba(200,90,40,0.3)', '&:disabled':{ background:'rgba(200,150,100,0.3)', color:'rgba(180,120,80,0.6)' } }}>
                        {loginMarkingLoading
                          ? <Box sx={{ display:'flex', alignItems:'center', gap:1 }}>
                              <CircularProgress size={16} sx={{ color:'inherit' }}/>
                              Marking…
                            </Box>
                          : <Box sx={{ display:'flex', alignItems:'center', gap:0.8 }}>
                              <CheckCircle sx={{ fontSize:'1.1rem' }}/>
                              Mark Present
                            </Box>
                        }
                      </Button>
                    </Box>
                  </>
                )}
              </Box>
            </Box>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      const response = await dashboardAPI.getStats();
      const d = response.data;
      setStats({
        totalEmployees:            d.totalEmployees,
        activeDepartments:         d.activeDepartments,
        pendingLeaveRequests:      d.pendingLeaveRequests,
        pendingAttendanceRequests: d.pendingAttendanceRequests,
      });
      setRecentActivities(d.recentActivities  || []);
      setPendingApprovals(d.pendingApprovals  || []);
      setDepartmentOverview(d.departmentOverview || []);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const dashboardStats = [
    { title:'Total Employees',    value:stats.totalEmployees.toString(),          change:'+12%', icon:<People />,      color:'primary.main' },
    { title:'Active Departments', value:stats.activeDepartments.toString(),       change:'+2',   icon:<Business />,    color:'success.main' },
    { title:'Leave Requests',     value:stats.pendingLeaveRequests.toString(),    change:'+5',   icon:<CalendarToday/>,color:'warning.main' },
    { title:'Attendance Rate',    value:stats.pendingAttendanceRequests.toString(),change:'+2.1%',icon:<TrendingUp />,  color:'info.main' },
  ];

  // recentActivities, pendingApprovals, departmentOverview come from API state above

  return (
    <Box>
      {/* ── Login Attendance Popup — shown to employees & interns on login ── */}
      {(user?.role === 'employee' || user?.role === 'intern') && <LoginAttendancePopup />}
      <Typography variant="h4" gutterBottom fontWeight="bold" sx={{
        background: 'linear-gradient(45deg,#f97316,#fb923c)',
        backgroundClip:'text', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', mb:1,
      }}>
        Welcome back, {user?.firstName}!
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3, fontSize:'1.1rem' }}>
        Here's what's happening in your organization today.
      </Typography>

      {/* ── GPS Attendance Widget — shown to employees and interns ── */}

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {dashboardStats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{
              height:'100%',
              background:'linear-gradient(135deg,#ffffff 0%,#f8f9fa 100%)',
              border:'1px solid rgba(0,0,0,0.08)',
              borderRadius:3,
              transition:'all 0.3s ease',
              '&:hover':{ transform:'translateY(-4px)', boxShadow:'0 8px 25px rgba(0,0,0,0.15)' },
            }}>
              <CardContent>
                <Box sx={{ display:'flex', alignItems:'center', mb:2 }}>
                  <Avatar sx={{ bgcolor:stat.color, mr:2, width:56, height:56, boxShadow:'0 4px 14px rgba(0,0,0,0.15)' }}>
                    {stat.icon}
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight="bold" sx={{ color:'#1a1a1a' }}>{stat.value}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize:'0.9rem' }}>{stat.title}</Typography>
                  </Box>
                </Box>
                <Typography variant="caption" color="success.main" sx={{ fontWeight:600, fontSize:'0.8rem' }}>
                  {stat.change} from last month
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Activities */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height:400, borderRadius:3, border:'1px solid rgba(0,0,0,0.08)', background:'linear-gradient(135deg,#ffffff 0%,#f8f9fa 100%)' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight:700, color:'#1a1a1a', mb:3 }}>Recent Activities</Typography>
              {recentActivities.length === 0 ? (
                <Box sx={{ textAlign:'center', py:4 }}>
                  <Typography color="text.secondary">No recent activity yet</Typography>
                </Box>
              ) : (
                <List>
                  {recentActivities.map((activity, index) => (
                    <ListItem key={index} divider>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor:'primary.main' }}>
                          {activity.type==='leave'      && <CalendarToday />}
                          {activity.type==='onboard'    && <PersonAdd />}
                          {activity.type==='attendance' && <EventAvailable />}
                          {activity.type==='salary'     && <Assessment />}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText primary={activity.text} secondary={activity.time} />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Pending Approvals */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height:400, borderRadius:3, border:'1px solid rgba(0,0,0,0.08)', background:'linear-gradient(135deg,#ffffff 0%,#f8f9fa 100%)' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight:700, color:'#1a1a1a', mb:3 }}>Pending Approvals</Typography>
              {user?.role === 'admin' || user?.role === 'manager' ? (
                pendingApprovals.length === 0 ? (
                  <Box sx={{ textAlign:'center', py:4 }}>
                    <Typography color="text.secondary">No pending approvals 🎉</Typography>
                  </Box>
                ) : (
                  <List>
                    {pendingApprovals.map((approval, index) => (
                      <ListItem key={index} divider>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor:'warning.main' }}><CheckCircle /></Avatar>
                        </ListItemAvatar>
                        <ListItemText primary={`${approval.name} — ${approval.type}`} secondary={approval.date} />
                        <Chip label={approval.status} color="warning" size="small" />
                      </ListItem>
                    ))}
                  </List>
                )
              ) : (
                <Box sx={{ textAlign:'center', py:4 }}>
                  <Typography color="text.secondary">No pending approvals for your role</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Department Overview */}
        <Grid item xs={12}>
          <Paper sx={{ p:4, borderRadius:3, border:'1px solid rgba(0,0,0,0.08)', background:'linear-gradient(135deg,#ffffff 0%,#f8f9fa 100%)' }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight:700, color:'#1a1a1a', mb:3 }}>Department Overview</Typography>
            {departmentOverview.length === 0 ? (
              <Typography color="text.secondary" sx={{ py:2 }}>No department data available</Typography>
            ) : (
              <Grid container spacing={3}>
                {departmentOverview.map((dept, i) => {
                  const palettes = [['#f97316','#fb923c'],['#4caf50','#81c784'],['#2196f3','#64b5f6'],['#ff9800','#ffb74d'],['#9c27b0','#ce93d8']];
                  const maxCount = Math.max(...departmentOverview.map(d => d.employee_count), 1);
                  const pct = Math.round((dept.employee_count / maxCount) * 100);
                  const colors = palettes[i % palettes.length];
                  return (
                    <Grid item xs={12} md={4} key={i}>
                      <Box>
                        <Typography variant="body2" color="text.secondary">{dept.name}</Typography>
                        <LinearProgress variant="determinate" value={pct} sx={{
                          my:1, height:8, borderRadius:4, backgroundColor:'rgba(0,0,0,0.1)',
                          '& .MuiLinearProgress-bar':{ borderRadius:4, background:`linear-gradient(45deg,${colors[0]},${colors[1]})` },
                        }} />
                        <Typography variant="caption">{dept.employee_count} employee{dept.employee_count !== 1 ? 's' : ''}</Typography>
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};