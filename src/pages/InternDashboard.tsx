import React, { useState, useEffect, useRef } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Grid, Card, CardContent, Typography, Box, Avatar, Chip,
  LinearProgress, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, FormControl, InputLabel, Select,
  IconButton, Badge, Table, TableBody, TableCell, TableHead, TableRow,
  Divider,
} from '@mui/material';
import {
  CalendarToday, Assignment, LocalHospital,
  TrendingUp, CheckCircle, Close, Add, Schedule,
  WbSunny, BeachAccess, KeyboardArrowLeft, KeyboardArrowRight,
  AccessTime, LocationOn, Edit, Upload, Download,
  Phone, Email, Badge as BadgeIcon, School, Work, Business,
  Campaign, RateReview, AttachMoney, ReceiptLong,
  CheckCircleOutline, HourglassEmpty, Announcement, Star,
  NotificationsNone,
  MyLocation, Fingerprint,
  WarningAmber, EditNote, EventAvailable,
  PictureAsPdf, OpenInNew, Send,
  Groups, ManageAccounts, SupervisedUserCircle,
  RadioButtonUnchecked,
  Comment, Flag, LowPriority, PriorityHigh,
  ErrorOutline, InfoOutlined, DoneAll, Timer, Cached,
} from '@mui/icons-material';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/* ── types ──────────────────────────────────────────────────────────────── */
interface LeaveApplication  { id:number; type:string; startDate:string; endDate:string; reason:string; status:'pending'|'approved'|'rejected'; days:number; }
interface AttendanceRecord  { date:string; status:'present'|'absent'|'holiday'; clockIn?:string; clockOut?:string; }
interface Holiday           { id:number; name:string; date:string; type:'national'|'regional'|'religious'; }
interface Announcement      { id:number; title:string; body:string; date:string; priority:'high'|'normal'; read:boolean; }
interface Notification      { id:number; text:string; time:string; read:boolean; type:'info'|'success'|'warning'; }
interface Payslip           { id:number; month:string; year:number; amount:number; status:'paid'|'pending'; payDate:string; txnId:string; payMode:string; bank:string; breakdown:{ basic:number; internet:number; food:number; tds:number; latePenalty:number; }; }
interface Reimbursement     { id:number; category:string; amount:number; date:string; status:'pending'|'approved'|'rejected'; receipt:string; }
interface FeedbackQ         { id:number; question:string; type:'rating'|'text'|'choice'; choices?:string[]; answer?:string|number; }
interface CorrectionRequest { id:number; date:string; reason:string; expectedIn:string; expectedOut:string; status:'pending'|'approved'|'rejected'; submittedOn:string; }
interface PolicyDoc   { id:number; title:string; category:string; updatedOn:string; size:string; }
interface Task        { id:number; title:string; description:string; priority:'low'|'medium'|'high'; status:'pending'|'in-progress'|'completed'; dueDate:string; assignedBy:string; assignedOn:string; comments:string[]; }
interface WorkflowItem{ id:number; title:string; type:'leave'|'reimbursement'|'correction'|'task'; status:'pending'|'approved'|'rejected'|'in-progress'; submittedOn:string; updatedOn:string; steps:{label:string;done:boolean}[]; }

/* ── shared glass tokens ─────────────────────────────────────────────── */
const G = {
  card:   { background:'rgba(255,255,255,0.72)', backdropFilter:'blur(20px) saturate(160%)', WebkitBackdropFilter:'blur(20px) saturate(160%)', border:'1px solid rgba(255,255,255,0.85)', boxShadow:'0 4px 24px rgba(160,80,40,0.08)', borderRadius:'18px' },
  row:    { background:'rgba(255,255,255,0.55)',  backdropFilter:'blur(14px)', WebkitBackdropFilter:'blur(14px)', border:'1px solid rgba(255,255,255,0.8)', borderRadius:'12px' },
  badge:  { bgcolor:'rgba(249,115,22,0.1)', color:'#c2410c', fontWeight:700, fontSize:'0.94rem', border:'1px solid rgba(249,115,22,0.25)', fontFamily:'"DM Sans",sans-serif' },
  orange: 'linear-gradient(135deg,#f97316,#ea580c)',
  text:   '#2d1a10',
  muted:  '#9a7060',
  dmSans: '"DM Sans","Nunito",sans-serif',
  divider:'rgba(180,120,80,0.15)',
  accent: '#f97316',
  accentDark: '#ea580c',
  fieldSx: {
    '& .MuiOutlinedInput-root': {
      borderRadius: '10px', fontSize: '1rem', background: 'rgba(255,255,255,0.72)',
      '& fieldset': { borderColor: 'rgba(180,120,80,0.25)' },
      '&:hover fieldset': { borderColor: '#f97316' },
      '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: '2px' },
    },
    '& .MuiInputLabel-root': { fontSize: '0.95rem', color: '#9a7060' },
    '& .MuiInputLabel-root.Mui-focused': { color: '#f97316' },
    '& .MuiInputBase-input': { py: '13px', px: '14px' },
  },
};

const fadeUp  = { hidden:{ opacity:0, y:18 }, visible:(i=0)=>({ opacity:1, y:0, transition:{ delay:i*0.07, duration:0.32, ease:'easeOut' as const } }) };
// slideIn variant removed (unused)

/* ══════════════════════════════════════════════════════════════════════════ */
export const InternDashboard: React.FC = () => {
  const { user, token, logout } = useAuth() as any;
  const API = 'http://localhost:3001';
  const authHeaders = () => ({
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => {
    const t = searchParams.get('tab'); return t !== null ? parseInt(t,10) : -1;
  });

  // core data
  const [attendance,  setAttendance]  = useState<AttendanceRecord[]>([]);
  const [leaves,      setLeaves]      = useState<LeaveApplication[]>([]);
  const [holidays,    setHolidays]    = useState<Holiday[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [notifs,      setNotifs]      = useState<Notification[]>([]);
  const [payslips,    setPayslips]    = useState<Payslip[]>([]);
  const [selectedPayslip, setSelectedPayslip] = useState<Payslip|null>(null);
  const [payPanelOpen,    setPayPanelOpen]    = useState(false);
  const [reimbursements,  setReimbursements]  = useState<Reimbursement[]>([]);
  const [reimLoading,    setReimLoading]    = useState(false);
  const [reimError,      setReimError]      = useState('');
  const [reimSubmitting, setReimSubmitting] = useState(false);
  const [feedback,    setFeedback]    = useState<FeedbackQ[]>([]);
  const [calendarDate, setCalendarDate] = useState(new Date());

  // dialogs
  const [leaveDialog,      setLeaveDialog]      = useState(false);
  const [reimDialog,       setReimDialog]       = useState(false);
  const [editProfile,      setEditProfile]      = useState(false);
  const [correctionDialog, setCorrectionDialog] = useState(false);
  const [corrections,      setCorrections]      = useState<CorrectionRequest[]>([]);
  const [gpsLocation,      setGpsLocation]      = useState<{lat:number;lng:number}|null>(null);
  const [gpsWatching,      setGpsWatching]      = useState(false);
  const [locationStatus,   setLocationStatus]   = useState<'idle'|'requesting'|'denied'|'granted'>('idle');
  const [gpsAddress,       setGpsAddress]       = useState('');
  const [gpsAccuracy,      setGpsAccuracy]      = useState<number|null>(null);
  const [gpsAltitude,      setGpsAltitude]      = useState<number|null>(null);
  const newCorrection_ref  = useRef<number|null>(null); // watchId for GPS
  const [newCorrection,    setNewCorrection]    = useState({ date:'', reason:'', expectedIn:'09:00', expectedOut:'18:00' });
  const [attendSubTab,     setAttendSubTab]     = useState(0);
  const [leaveSubTab,      setLeaveSubTab]      = useState(0);
  const [leaveCalMonth,    setLeaveCalMonth]    = useState(new Date());
  const [policyDocs,       setPolicyDocs]       = useState<PolicyDoc[]>([]);
  const [tasks,            setTasks]            = useState<Task[]>([]);
  const [workflows,        setWorkflows]        = useState<WorkflowItem[]>([]);

  // ── Travel Requests ────────────────────────────────────────────────────────
  interface TravelRequest { id:number; purpose:string; destination:string; travelDate:string; returnDate:string; mode:string; estimatedCost:number; advanceNeeded:number; status:'pending'|'approved'|'rejected'; submittedOn:string; }
  const [travelRequests,    setTravelRequests]    = useState<TravelRequest[]>([]);
  const [travelDialog,      setTravelDialog]      = useState(false);
  const [newTravel,         setNewTravel]         = useState({ purpose:'', destination:'', travelDate:'', returnDate:'', mode:'Flight', estimatedCost:'', advanceNeeded:'' });
  const [travelSubmitting,  setTravelSubmitting]  = useState(false);

  // ── Loan Requests ──────────────────────────────────────────────────────────
  interface LoanRequest { id:number; loanType:string; amount:number; tenureMonths:number; purpose:string; status:'pending'|'approved'|'rejected'; emiAmount:number|null; disbursedDate:string|null; submittedOn:string; }
  const [loanRequests,      setLoanRequests]      = useState<LoanRequest[]>([]);
  const [loanDialog,        setLoanDialog]        = useState(false);
  const [newLoan,           setNewLoan]           = useState({ loanType:'Personal', amount:'', tenureMonths:'12', purpose:'' });
  const [loanSubmitting,    setLoanSubmitting]    = useState(false);

  // ── Benefits from DB ─────────────────────────────────────────────────────────
  interface Benefit { id:number; name:string; type:string; status:string; coverage:string; }
  const [benefits, setBenefits] = useState<Benefit[]>([]);
  const [benefitReqDialog, setBenefitReqDialog] = useState(false);
  const [newBenefitReq, setNewBenefitReq] = useState({ benefit_type:'', reason:'', urgency:'normal' });
  const [benefitSubmitting, setBenefitSubmitting] = useState(false);

  // ── Org Chart from DB ──────────────────────────────────────────────────────
  const [orgMembers,        setOrgMembers]        = useState<any[]>([]);
  const [orgDepts,          setOrgDepts]          = useState<any[]>([]);
  const [orgMyId,           setOrgMyId]           = useState<number|null>(null);

  // ── Notices from DB ────────────────────────────────────────────────────────
  const [notices,           setNotices]           = useState<{id:number;title:string;body:string;urgent:boolean;date:string}[]>([]);

  // ── Loans/Reimbursement sub-tab ────────────────────────────────────────────
  const [loansSubTab,       setLoansSubTab]       = useState(0);
  const [taskDialog,       setTaskDialog]       = useState(false);
  const [taskCommentDialog,setTaskCommentDialog] = useState<Task|null>(null);
  const [newTask,          setNewTask]          = useState({ title:'', description:'', priority:'medium' as 'low'|'medium'|'high', dueDate:'' });
  const [newComment,       setNewComment]       = useState('');
  const [announcSubTab,    setAnnouncSubTab]    = useState(0);
  const [announcExpanded,  setAnnouncExpanded]  = useState<number|null>(null);
  const [feedbackSubTab,   setFeedbackSubTab]   = useState(0);
  const [fbAnswers,        setFbAnswers]        = useState<{[k:number]:string|number}>({});
  const [fbSubmitted,      setFbSubmitted]      = useState(false);
  const [fbExpRating,      setFbExpRating]      = useState(0);
  const [fbExpDone,        setFbExpDone]        = useState(false);
  const [orgSubTab,        setOrgSubTab]        = useState(0);
  const [selectedPerson,   setSelectedPerson]   = useState<any>(null);
  const [taskSubTab,       setTaskSubTab]       = useState(0);
  const [expandedWf,       setExpandedWf]       = useState<number|null>(null);

  // ── Login Attendance Popup ────────────────────────────────────────────────
  const [loginAttendPopup,    setLoginAttendPopup]    = useState(true);
  const [loginLocStatus,      setLoginLocStatus]      = useState<'idle'|'requesting'|'granted'|'denied'>('idle');
  const [loginLocation,       setLoginLocation]       = useState<{lat:number;lng:number}|null>(null);
  const [loginAddress,        setLoginAddress]        = useState('');
  const [loginMarkingDone,    setLoginMarkingDone]    = useState(false);
  const [loginMarkingLoading, setLoginMarkingLoading] = useState(false);
  const loginPopupClockTime = useRef(new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}));

  // ── Logout-for-Day feature ─────────────────────────────────────────────────
  const [logoutDayDialog,   setLogoutDayDialog]   = useState(false);
  const [logoutLocStatus,   setLogoutLocStatus]   = useState<'idle'|'requesting'|'granted'|'denied'>('idle');
  const [logoutLocation,    setLogoutLocation]    = useState<{lat:number;lng:number}|null>(null);
  const [logoutAddress,     setLogoutAddress]     = useState('');
  const [logoutAccuracy,    setLogoutAccuracy]    = useState<number|null>(null);
  const [logoutLoading,     setLogoutLoading]     = useState(false);
  const [logoutDone,        setLogoutDone]        = useState(false);
  const [logoutClockTime,   setLogoutClockTime]   = useState('');
  const logoutWatchRef = useRef<number|null>(null);

  // forms
  const [newLeave,  setNewLeave]  = useState({ type:'', startDate:'', endDate:'', reason:'' });
  const [leaveTypes, setLeaveTypes] = useState<string[]>([]);
  const [newReim,   setNewReim]   = useState({ category:'', amount:'', date:'', receipt:'' });

  // profile edit state — loaded from DB
  const [profile, setProfile] = useState({
    firstName: '', lastName: '', phone: '', email: '',
    address: '', emergencyContact: '', linkedin: '', github: '',
    skills: [] as string[], bio: '',
  });
  const [profileLoading,   setProfileLoading]   = useState(false);
  const [profileSaving,    setProfileSaving]    = useState(false);
  const [profileSaveErr,   setProfileSaveErr]   = useState('');
  const [editProfileDraft, setEditProfileDraft] = useState(profile);
  const [docUploaded, setDocUploaded] = useState<string[]>(['Resume.pdf', 'Offer Letter.pdf']);
  const fileRef = useRef<HTMLInputElement>(null);

  /* fetch real profile from API */
  useEffect(() => {
    if (!token) return;
    setProfileLoading(true);
    fetch(`${API}/api/profile`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data) return;
        setProfile({
          firstName:        data.first_name       || '',
          lastName:         data.last_name        || '',
          phone:            data.phone            || '',
          email:            data.email            || '',
          address:          data.address          || '',
          emergencyContact: data.emergency_contact|| '',
          linkedin:         data.linkedin         || '',
          github:           data.github           || '',
          skills:           data.skills ? data.skills.split(',').map((s:string)=>s.trim()).filter(Boolean) : [],
          bio:              data.about_me         || '',
        });
      })
      .catch(()=>{})
      .finally(()=>setProfileLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch reimbursements from API */
  useEffect(() => {
    if (!token) return;
    setReimLoading(true);
    setReimError('');
    fetch(`${API}/api/reimbursements`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : Promise.reject(r))
      .then((data: any[]) => {
        setReimbursements(data.map(r => ({
          id:       r.id,
          category: r.category,
          amount:   parseFloat(r.amount),
          date:     r.expense_date ? String(r.expense_date).split('T')[0] : '',
          status:   r.status as 'pending'|'approved'|'rejected',
          receipt:  r.receipt_name || '—',
        })));
      })
      .catch(() => setReimError('Could not load reimbursements.'))
      .finally(() => setReimLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* ── REAL API FETCHES ──────────────────────────────────────────────────── */

  /* fetch real leaves — always replaces local state with DB truth */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/leave`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        setLeaves(data.map(l => ({
          id:        l.id,
          type:      l.leave_type_name || 'Leave',
          startDate: String(l.start_date).split('T')[0],
          endDate:   String(l.end_date).split('T')[0],
          reason:    l.reason || '',
          status:    (l.status || 'pending') as 'pending'|'approved'|'rejected',
          days:      l.days_requested || 1,
        })));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch real tasks — always replaces local state with DB truth */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/tasks`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        setTasks(data.map((t: any) => ({
          id:          t.id,
          title:       t.title,
          description: t.description || '',
          priority:    (t.priority || 'medium') as 'low'|'medium'|'high',
          status:      t.status === 'open' ? 'pending'
                     : t.status === 'ongoing' ? 'in-progress'
                     : t.status === 'closed' ? 'completed'
                     : (t.status || 'pending') as any,
          dueDate:     String(t.dueDate || t.due_date || '').split('T')[0],
          assignedBy:  t.assigned_by || 'Manager',
          assignedOn:  String(t.created_at || '').split('T')[0],
          comments:    [],
        })));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch travel requests from DB */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/travel-requests`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        setTravelRequests(data.map((t: any) => ({
          id:            t.id,
          purpose:       t.purpose || '',
          destination:   t.destination || '',
          travelDate:    String(t.travel_date || '').split('T')[0],
          returnDate:    String(t.return_date || '').split('T')[0],
          mode:          t.mode || 'Flight',
          estimatedCost: parseFloat(t.estimated_cost) || 0,
          advanceNeeded: parseFloat(t.advance_needed) || 0,
          status:        (t.status || 'pending') as 'pending'|'approved'|'rejected',
          submittedOn:   String(t.created_at || '').split('T')[0],
        })));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch loan requests from DB */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/loan-requests`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        setLoanRequests(data.map((l: any) => ({
          id:            l.id,
          loanType:      l.loan_type || '',
          amount:        parseFloat(l.amount) || 0,
          tenureMonths:  l.tenure_months || 12,
          purpose:       l.purpose || '',
          status:        (l.status || 'pending') as 'pending'|'approved'|'rejected',
          emiAmount:     l.emi_amount ? parseFloat(l.emi_amount) : null,
          disbursedDate: l.disbursed_date ? String(l.disbursed_date).split('T')[0] : null,
          submittedOn:   String(l.created_at || '').split('T')[0],
        })));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch policy documents from DB */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/policy-documents`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        if (data.length > 0)
          setPolicyDocs(data.map((d: any) => ({
            id:        d.id,
            title:     d.title,
            category:  d.category || 'Policy',
            updatedOn: d.updated_on ? String(d.updated_on).split('T')[0] : '',
            size:      d.file_size || '—',
          })));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch notices from DB */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/notices`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        if (data.length > 0)
          setNotices(data.map((n: any) => ({
            id:     n.id,
            title:  n.title,
            body:   n.body,
            urgent: !!n.is_urgent,
            date:   String(n.created_at || '').split('T')[0],
          })));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch org chart from DB */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/org-chart`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : null)
      .then((data: any) => {
        if (!data) return;
        setOrgMembers(data.members || []);
        setOrgDepts(data.departments || []);
        setOrgMyId(data.myId || null);
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch benefits from DB */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/benefits`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        setBenefits(data.map((b: any) => ({
          id:       b.id,
          name:     b.name,
          type:     b.type,
          status:   b.status,
          coverage: b.coverage || '—',
        })));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch feedback questions from DB */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/feedback/questions`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        if (data.length > 0)
          setFeedback(data.map((q: any) => ({
            id:       q.id,
            question: q.question,
            type:     (q.type || 'text') as 'rating'|'text'|'choice',
            choices:  q.choices || undefined,
            answer:   q.answer ?? undefined,
          })));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch experience rating from DB */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/feedback/experience-rating`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : null)
      .then((data: any) => { if (data?.rating > 0) { setFbExpRating(data.rating); setFbExpDone(true); } })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch real payslips — always replaces local state with DB truth */
  useEffect(() => {
    if (!token) return;
    const MONTHS = ['','January','February','March','April','May','June','July','August','September','October','November','December'];
    fetch(`${API}/api/salary/history`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        setPayslips(data.map((p: any) => ({
          id:       p.id,
          month:    MONTHS[Number(p.month)] || String(p.month),
          year:     p.year,
          amount:   parseFloat(p.net_pay) || 0,
          status:   (p.status === 'processed' ? 'paid' : 'pending') as 'paid'|'pending',
          payDate:  p.credited_date ? String(p.credited_date).split('T')[0] : '—',
          txnId:    p.txn_id || `TXN${p.year}${String(p.month).padStart(2,'0')}`,
          payMode:  p.pay_mode || 'NEFT',
          bank:     p.bank     || 'HDFC Bank',
          breakdown:{ basic: Math.round((parseFloat(p.gross_pay)||0)*0.4), internet:1500, food:2000, tds: parseFloat(p.deductions)||0, latePenalty:0 },
        })));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch real announcements — always replaces local state with DB truth */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/announcements`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        setAnnouncements(data.map((a: any, i: number) => ({
          id:       a.id,
          title:    a.title,
          body:     a.body,
          date:     String(a.created_at || '').split('T')[0],
          priority: (a.category === 'alert' ? 'high' : 'normal') as 'high'|'normal',
          read:     i > 1,
        })));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch attendance report for current month — always replaces local state */
  useEffect(() => {
    if (!token) return;
    const month = new Date().toISOString().slice(0, 7);
    fetch(`${API}/api/attendance/report?month=${month}`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : null)
      .then((data: any) => {
        if (!data?.records) return;
        setAttendance(data.records
          .filter((r: any) => !['weekend','future'].includes(r.status))
          .map((r: any) => ({
            date:     r.date,
            status:   (['present','late'].includes(r.status)
                        ? 'present'
                        : r.status === 'holiday' ? 'holiday' : 'absent') as 'present'|'absent'|'holiday',
            clockIn:  r.checkIn  || undefined,
            clockOut: r.checkOut || undefined,
          })));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch attendance correction requests — always replaces local state */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/attendance-requests`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        setCorrections(data.map((c: any) => ({
          id:          c.id,
          date:        String(c.date).split('T')[0],
          reason:      c.reason || '',
          expectedIn:  c.check_in  ? String(c.check_in).slice(0,5)  : '09:00',
          expectedOut: c.check_out ? String(c.check_out).slice(0,5) : '18:00',
          status:      (c.status || 'pending') as 'pending'|'approved'|'rejected',
          submittedOn: String(c.created_at || '').split('T')[0],
        })));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch leave balance from DB */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/leave/balance`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        if (!data.length) return;
        const get = (name: string) => {
          const row = data.find((b: any) => (b.leave_type_name || '').toLowerCase().includes(name));
          return row ? Math.max(0, Number(row.balance_days ?? row.entitled_days ?? 0)) : null;
        };
        const sick = get('sick'); const casual = get('casual'); const personal = get('personal');
        if (sick !== null || casual !== null || personal !== null)
          setLeaveBalanceDB({ sick: sick ?? 7, casual: casual ?? 5, personal: personal ?? 3 });
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, leaves]);

  /* fetch leave types from API */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/leave-types`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => { if (data.length > 0) setLeaveTypes(data.map((lt: any) => lt.name)); })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* fetch holidays from DB */
  useEffect(() => {
    if (!token) return;
    const year = new Date().getFullYear();
    fetch(`${API}/api/holidays?year=${year}`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        setHolidays(data.map((h: any) => ({
          id:   h.id,
          name: h.name,
          date: String(h.date).split('T')[0],
          type: (h.type === 'public' ? 'national' : h.type || 'national') as 'national'|'regional'|'religious',
        })));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* sync tab from URL */
  useEffect(() => {
    const t = searchParams.get('tab');
    setActiveTab(t !== null ? parseInt(t,10) : -1);
  }, [searchParams]);

  /* ── Build workflows from real DB data (leaves + reimbursements + corrections) */
  useEffect(() => {
    const wfs: WorkflowItem[] = [];
    // From leaves
    leaves.forEach(l => {
      const done = l.status === 'approved'; const rej = l.status === 'rejected';
      wfs.push({ id: l.id * 100 + 1, title: `${l.type} – ${l.startDate}`, type: 'leave',
        status: l.status as any, submittedOn: l.startDate, updatedOn: l.startDate,
        steps: [
          { label:'Submitted',     done: true  },
          { label:'Manager Review',done: done||rej },
          { label:'HR Approval',   done: done  },
          { label:'Completed',     done: done  },
        ]});
    });
    // From reimbursements
    reimbursements.forEach(r => {
      const done = r.status === 'approved'; const rej = r.status === 'rejected';
      wfs.push({ id: r.id * 100 + 2, title: `Reimbursement – ₹${r.amount.toLocaleString()}`, type: 'reimbursement',
        status: r.status as any, submittedOn: r.date, updatedOn: r.date,
        steps: [
          { label:'Submitted',     done: true  },
          { label:'Manager Review',done: done||rej },
          { label:'Finance Check', done: done  },
          { label:'Payment Done',  done: done  },
        ]});
    });
    // From corrections
    corrections.forEach(c => {
      const done = c.status === 'approved'; const rej = c.status === 'rejected';
      wfs.push({ id: c.id * 100 + 3, title: `Attendance Correction – ${c.date}`, type: 'correction',
        status: c.status as any, submittedOn: c.submittedOn, updatedOn: c.submittedOn,
        steps: [
          { label:'Submitted',     done: true  },
          { label:'Manager Review',done: done||rej },
          { label:'HR Approval',   done: done  },
          { label:'Updated',       done: done  },
        ]});
    });
    // Sort newest first
    wfs.sort((a, b) => b.submittedOn.localeCompare(a.submittedOn));
    setWorkflows(wfs);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaves, reimbursements, corrections]);

  const [feedbackPastResponses, setFeedbackPastResponses] = useState<{survey:string;date:string;status:string;score:string}[]>([]);

  /* fetch past feedback responses from DB */
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/feedback/past-responses`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        const byDate: Record<string,any[]> = {};
        data.forEach((r: any) => {
          const d = String(r.created_at || '').split('T')[0];
          if (!byDate[d]) byDate[d] = [];
          byDate[d].push(r);
        });
        setFeedbackPastResponses(Object.entries(byDate).map(([date, rows]) => {
          const ratings = rows.filter((r: any) => r.type === 'rating' && !isNaN(Number(r.answer)));
          const avg = ratings.length ? (ratings.reduce((s: number,r: any)=>s+Number(r.answer),0)/ratings.length).toFixed(1) : '—';
          return { survey:'Intern Survey', date, status:'Completed', score: avg !== '—' ? `${avg}/5` : 'Completed' };
        }));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, fbSubmitted]);
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/notifications`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        if (data.length > 0) {
          setNotifs(data.map((n: any, i: number) => ({
            id:   i + 1,
            text: n.text,
            time: n.time ? new Date(n.time).toLocaleDateString('en-IN', { day:'numeric', month:'short' }) : '—',
            read: !!n.read,
            type: (n.type || 'info') as 'info'|'success'|'warning',
          })));
        }
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* ── Login Attendance Popup handlers ──────────────────────────────────── */
  /*
   * THREE-PHASE PRECISION GPS STRATEGY
   * ─────────────────────────────────────────────────────────────────────────
   * Goal: show a usable location instantly, then silently refine to full GPS
   * precision (±5–20 m) before the user taps "Mark Present".
   *
   * PHASE 1 — Instant WiFi/Cell fix  (enableHighAccuracy:false, 8 s)
   *   Resolves in <2 s on any device with location ON.
   *   Typical accuracy: 20–500 m.  Shows location card immediately.
   *
   * PHASE 2 — GPS single-shot        (enableHighAccuracy:true, 25 s)
   *   First GPS satellite fix.  Typical accuracy: 10–50 m.
   *   Silently replaces Phase 1 if better.
   *
   * PHASE 3 — GPS watchPosition      (enableHighAccuracy:true, maximumAge:0)
   *   Keeps running until accuracy ≤ TARGET_ACCURACY_M (20 m) or MAX_WATCH_MS
   *   elapses.  Each improvement silently updates coords + re-geocodes address.
   *   This is what achieves building-level precision.
   *
   * Rules:
   *   • Only err.code===1 (PERMISSION_DENIED) → show denied card.
   *   • err.code 2/3 are soft — wait for the other phases.
   *   • All three phases fail with no fix → denied card + Retry.
   *   • Address is only re-geocoded when accuracy improves by > REGEOCODE_M
   *     to avoid spamming Nominatim.
   * ─────────────────────────────────────────────────────────────────────────
   */
  const handleRequestLoginLocation = React.useCallback(() => {
    const TARGET_ACCURACY_M = 20;   // stop watching once we hit this
    const MAX_WATCH_MS      = 45000; // hard ceiling for Phase 3 watchPosition
    const REGEOCODE_M       = 40;   // re-geocode only when acc improves by this much

    if (!navigator.geolocation) {
      setLoginLocStatus('denied');
      return;
    }

    // Stop any in-progress watch from a previous attempt
    if (newCorrection_ref.current !== null) {
      navigator.geolocation.clearWatch(newCorrection_ref.current);
      newCorrection_ref.current = null;
    }

    setLoginLocStatus('requesting');
    setLoginLocation(null);
    setLoginAddress('');
    setGpsAccuracy(null);

    let bestAcc         = Infinity;
    let lastGeocodedAcc = Infinity;
    let settled         = false;
    let permDenied      = false;
    let fastDone        = false;
    let precDone        = false;
    let watchTimer: ReturnType<typeof setTimeout> | null = null;

    // ─── Reverse-geocode: 3 Nominatim zoom levels in parallel ────────────────
    // Uses Promise.allSettled so a single timeout never crashes the whole call.
    // cleanStr strips >60% non-Latin tokens (Kannada / Devanagari / etc.) so
    // the displayed address is always readable English.
    const reverseGeocode = async (lat: number, lng: number) => {
      try {
        const results = await Promise.allSettled([
          fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=18&addressdetails=1`, { headers: { 'Accept-Language': 'en' } }),
          fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=16&addressdetails=1`, { headers: { 'Accept-Language': 'en' } }),
          fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=13&addressdetails=1`, { headers: { 'Accept-Language': 'en' } }),
        ]);
        const jsons = await Promise.all(
          results.map(r => r.status === 'fulfilled' ? r.value.json().catch(() => ({})) : Promise.resolve({}))
        );
        const [d18, d16, d13] = jsons;
        const a18 = d18?.address || {};
        const a16 = d16?.address || {};
        const a13 = d13?.address || {};

        const cleanStr = (s?: string): string => {
          if (!s) return '';
          const str = s.trim();
          const nonLatin = (str.match(/[^\u0000-\u024F\s,.\-'()0-9]/g) || []).length;
          return nonLatin / Math.max(str.replace(/\s/g, '').length, 1) > 0.6 ? '' : str;
        };

        // Locality — finest grain (suburb, neighbourhood, hamlet, village…)
        const locality = cleanStr(
          a18.suburb || a18.neighbourhood || a18.hamlet || a18.quarter ||
          a18.village || a18.residential  ||
          a16.suburb || a16.neighbourhood || a16.hamlet || a16.village
        );
        // City / town — zoom=13 most reliable for top-level city name
        const city = cleanStr(
          a13.city || a13.town || a13.municipality || a13.county ||
          a16.city || a16.town || a16.municipality ||
          a18.city || a18.town
        );
        const state = cleanStr(a13.state || a16.state || a18.state);
        const parts = [locality, city, state].filter(Boolean);

        if (parts.length >= 2) {
          setLoginAddress(parts.join(', '));
        } else {
          const dn = d13?.display_name || d16?.display_name || '';
          const dnParts = dn.split(',').map((p: string) => cleanStr(p.trim())).filter(Boolean).slice(0, 3);
          setLoginAddress(
            dnParts.length >= 2 ? dnParts.join(', ')
            : parts.length === 1 ? parts[0]
            : `${lat.toFixed(5)}, ${lng.toFixed(5)}`
          );
        }
      } catch {
        setLoginAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      }
    };

    // ─── Shared position handler (called by all three phases) ────────────────
    const onFix = (pos: GeolocationPosition) => {
      const lat = +pos.coords.latitude.toFixed(6);
      const lng = +pos.coords.longitude.toFixed(6);
      const acc = pos.coords.accuracy != null ? Math.round(pos.coords.accuracy) : 9999;

      if (acc > 50000) return; // reject country-level IP outliers

      if (acc < bestAcc) {
        bestAcc = acc;
        settled = true;
        setLoginLocation({ lat, lng });
        setGpsAccuracy(acc);
        setLoginLocStatus('granted');

        // Re-geocode on first fix, or whenever accuracy meaningfully improves
        if (lastGeocodedAcc === Infinity || lastGeocodedAcc - acc > REGEOCODE_M) {
          lastGeocodedAcc = acc;
          reverseGeocode(lat, lng);
        }
      }
    };

    // ─── Shared error handler ─────────────────────────────────────────────────
    const onError = (err: GeolocationPositionError, phase: 'fast' | 'precise') => {
      if (err.code === 1) {
        permDenied = true;
        setLoginLocStatus('denied');
        return;
      }
      if (phase === 'fast')    fastDone = true;
      if (phase === 'precise') precDone = true;
      if (fastDone && precDone && !settled && !permDenied) setLoginLocStatus('denied');
    };

    // ─── Stop Phase 3 watchPosition cleanly ──────────────────────────────────
    const stopWatch = () => {
      if (newCorrection_ref.current !== null) {
        navigator.geolocation.clearWatch(newCorrection_ref.current);
        newCorrection_ref.current = null;
      }
      if (watchTimer) { clearTimeout(watchTimer); watchTimer = null; }
    };

    // ─── PHASE 1: instant WiFi/Cell fix ──────────────────────────────────────
    navigator.geolocation.getCurrentPosition(
      (pos) => { fastDone = true; onFix(pos); },
      (err)  => onError(err, 'fast'),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );

    // ─── PHASE 2: first GPS single-shot ──────────────────────────────────────
    navigator.geolocation.getCurrentPosition(
      (pos) => { precDone = true; onFix(pos); },
      (err)  => { precDone = true; onError(err, 'precise'); },
      { enableHighAccuracy: true, timeout: 25000, maximumAge: 5000 }
    );

    // ─── PHASE 3: continuous GPS watch — refines until TARGET_ACCURACY_M ─────
    // Starts immediately alongside Phase 1 & 2 so the GPS chip warm-up time
    // overlaps with Phase 1's fast WiFi fix.  Each new position from the chip
    // is handed to onFix which only updates state if accuracy improved.
    newCorrection_ref.current = navigator.geolocation.watchPosition(
      (pos) => {
        onFix(pos);
        // Once we have a solid GPS lock, stop watching to save battery
        if (bestAcc <= TARGET_ACCURACY_M) stopWatch();
      },
      (err) => {
        // watchPosition permission errors should stop the watch
        if (err.code === 1) { stopWatch(); permDenied = true; setLoginLocStatus('denied'); }
        // Timeout / unavailable on watch are non-fatal — keep trying
      },
      { enableHighAccuracy: true, timeout: MAX_WATCH_MS, maximumAge: 0 }
    );

    // Hard ceiling: stop the watch after MAX_WATCH_MS regardless
    watchTimer = setTimeout(() => {
      stopWatch();
      if (!settled && !permDenied) setLoginLocStatus('denied');
    }, MAX_WATCH_MS);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  // Keep gpsAddress (header pill) in sync with loginAddress whenever it resolves
  useEffect(() => {
    if (loginAddress && loginAddress !== '') setGpsAddress(loginAddress);
  }, [loginAddress]);

  // Auto-trigger GPS as soon as the attendance popup opens
  useEffect(() => {
    if (loginAttendPopup) handleRequestLoginLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loginAttendPopup, handleRequestLoginLocation]);

  /* ── derived ── */
  const todayStr    = new Date().toISOString().split('T')[0];
  const todayAttRec = attendance.find(r => r.date === todayStr);
  const present  = attendance.filter(r=>r.status==='present').length;
  const absent   = attendance.filter(r=>r.status==='absent').length;
  const holiday  = attendance.filter(r=>r.status==='holiday').length;
  const pct      = attendance.length>0 ? Math.round((present/Math.max(attendance.length-holiday,1))*100) : 0;
  const [leaveBalanceDB, setLeaveBalanceDB] = useState<{sick:number,casual:number,personal:number}|null>(null);
  const leaveBalance = leaveBalanceDB ?? {
    sick:    Math.max(0, 7 - leaves.filter(l=>l.type==='Sick Leave'   &&l.status==='approved').reduce((a,l)=>a+l.days,0)),
    casual:  Math.max(0, 5 - leaves.filter(l=>l.type==='Casual Leave' &&l.status==='approved').reduce((a,l)=>a+l.days,0)),
    personal:Math.max(0, 3 - leaves.filter(l=>l.type==='Personal Leave'&&l.status==='approved').reduce((a,l)=>a+l.days,0)),
  };
  const unreadNotifs = notifs.filter(n=>!n.read).length;
  const unreadAnnouncements = announcements.filter(a=>!a.read).length;

  /* ── helpers ── */
  const sc = (s:string) => {
    const m:{[k:string]:{bg:string,color:string,border:string}} = {
      approved: { bg:'rgba(34,197,94,0.10)',  color:'#15803d', border:'rgba(34,197,94,0.25)'  },
      pending:  { bg:'rgba(245,158,11,0.10)', color:'#92400e', border:'rgba(245,158,11,0.28)' },
      rejected: { bg:'rgba(239,68,68,0.10)',  color:'#b91c1c', border:'rgba(239,68,68,0.25)'  },
      present:  { bg:'rgba(34,197,94,0.10)',  color:'#15803d', border:'rgba(34,197,94,0.25)'  },
      absent:   { bg:'rgba(239,68,68,0.10)',  color:'#b91c1c', border:'rgba(239,68,68,0.25)'  },
      holiday:  { bg:'rgba(59,130,246,0.10)', color:'#1d4ed8', border:'rgba(59,130,246,0.25)' },
      paid:     { bg:'rgba(34,197,94,0.10)',  color:'#15803d', border:'rgba(34,197,94,0.25)'  },
    };
    const v = m[s]||{ bg:'rgba(156,163,175,0.15)', color:'#4b5563', border:'rgba(156,163,175,0.3)' };
    return <Chip size="small" label={s.charAt(0).toUpperCase()+s.slice(1)} sx={{ bgcolor:v.bg, color:v.color, fontWeight:700, fontSize:'0.85rem', border:`1px solid ${v.border}`, borderRadius:'20px', fontFamily:G.dmSans, height:26, px:0.5 }}/>;
  };

  const Btn = ({ label, icon, onClick, variant='primary' }: { label:string; icon?:React.ReactNode; onClick?:()=>void; variant?:'primary'|'ghost' }) => (
    <motion.div whileHover={{ scale:1.02, y:-1 }} whileTap={{ scale:0.97 }} transition={{ type:'spring', stiffness:320 }}>
      <Button variant="contained" startIcon={icon} onClick={onClick}
        sx={{ background: variant==='ghost'?'rgba(249,115,22,0.08)':G.orange, color: variant==='ghost'?'#f97316':'#fff', borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, fontSize:'0.95rem', px:2.5, py:1.1, boxShadow: variant==='ghost'?'none':'0 4px 16px rgba(249,115,22,0.35)', border: variant==='ghost'?'1.5px solid rgba(249,115,22,0.28)':'none', '&:hover':{ background: variant==='ghost'?'rgba(249,115,22,0.14)':'linear-gradient(135deg,#ea580c,#c2410c)', boxShadow: variant==='ghost'?'none':'0 6px 20px rgba(249,115,22,0.42)' } }}>
        {label}
      </Button>
    </motion.div>
  );

  const SectionHeader = ({ title, sub, action }:{ title:string; sub?:string; action?:React.ReactNode }) => (
    <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', mb:3 }}>
      <Box>
        <Typography fontWeight={700} sx={{ color:G.text, fontSize:'1.35rem', fontFamily:G.dmSans, mb:0.5 }}>{title}</Typography>
        <Box sx={{ width:44, height:4, bgcolor:G.accent, borderRadius:2 }}/>
        {sub && <Typography sx={{ fontSize:'0.94rem', color:G.muted, fontFamily:G.dmSans, mt:0.8 }}>{sub}</Typography>}
      </Box>
      {action}
    </Box>
  );

  /* ══ CALENDAR ═══════════════════════════════════════════════════════════ */
  const renderCalendarGrid = () => {
    const today = new Date();
    const month = calendarDate.getMonth(); const year = calendarDate.getFullYear();
    const first = new Date(year,month,1); const last = new Date(year,month+1,0);
    const start = new Date(first); start.setDate(start.getDate()-((first.getDay()+6)%7));
    const cells:JSX.Element[] = [];
    const cur = new Date(start);
    while (cur<=last||cells.length%7!==0) {
      const d=new Date(cur); const ds=d.toISOString().split('T')[0];
      const rec=attendance.find(r=>r.date===ds); const inM=d.getMonth()===month;
      const isTdy=d.toDateString()===today.toDateString(); const st=inM?rec?.status:undefined;
      cells.push(<Box key={ds} sx={{ aspectRatio:'1', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', borderRadius:'9px', cursor:inM?'pointer':'default', background:!inM?'transparent':st==='present'?'rgba(80,180,100,0.12)':st==='absent'?'rgba(220,80,60,0.12)':st==='holiday'?'rgba(90,130,220,0.12)':'rgba(249,115,22,0.05)', border:isTdy?'2px solid #f97316':'2px solid transparent', transition:'all 0.14s', '&:hover':inM?{ transform:'scale(1.08)', boxShadow:'0 2px 8px rgba(160,80,40,0.10)' }:{} }}>
        <Typography sx={{ fontSize:'0.94rem', fontWeight:isTdy?700:400, color:!inM?'rgba(180,140,110,0.35)':isTdy?'#ea580c':'#2d1a10', lineHeight:1, fontFamily:G.dmSans }}>{d.getDate()}</Typography>
        {st&&<Box sx={{ width:4,height:4,borderRadius:'50%',mt:0.3, bgcolor:st==='present'?'#4ab464':st==='absent'?'#d04040':'#4a70d0' }}/>}
      </Box>);
      cur.setDate(cur.getDate()+1);
    }
    return (
      <Box>
        <Box sx={{ display:'flex', alignItems:'center', mb:1.8 }}>
          <Typography sx={{ flex:1, fontWeight:700, fontSize:'1.08rem', color:G.text, fontFamily:G.dmSans }}>{calendarDate.toLocaleString('default',{month:'long',year:'numeric'})}</Typography>
          {([-1,1] as const).map(d=>(
            <Box key={d} onClick={()=>setCalendarDate(c=>new Date(c.getFullYear(),c.getMonth()+d,1))}
              sx={{ width:30,height:30,borderRadius:'8px',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',background:'rgba(249,115,22,0.08)','&:hover':{background:'rgba(249,115,22,0.16)'},transition:'background 0.14s',ml:0.5 }}>
              {d<0?<KeyboardArrowLeft sx={{ color:'#ea580c',fontSize:'1rem' }}/>:<KeyboardArrowRight sx={{ color:'#ea580c',fontSize:'1rem' }}/>}
            </Box>
          ))}
        </Box>
        <Box sx={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:0.35, mb:0.35 }}>
          {['M','T','W','T','F','S','S'].map((d,i)=><Typography key={i} sx={{ textAlign:'center',fontSize:'0.85rem',fontWeight:600,color:'rgba(160,100,60,0.5)',py:0.35,fontFamily:G.dmSans }}>{d}</Typography>)}
        </Box>
        <Box sx={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:0.35 }}>{cells}</Box>
        <Box sx={{ display:'flex', gap:2, mt:1.5 }}>
          {[{c:'#4ab464',l:'Present'},{c:'#d04040',l:'Absent'},{c:'#4a70d0',l:'Holiday'}].map(x=>(
            <Box key={x.l} sx={{ display:'flex',alignItems:'center',gap:0.7 }}>
              <Box sx={{ width:8,height:8,borderRadius:'50%',bgcolor:x.c }}/>
              <Typography sx={{ fontSize:'0.96rem',color:G.muted,fontFamily:G.dmSans }}>{x.l}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
    );
  };

  /* ══════════════════════════════════════════════════════════════════════
     TAB VIEWS
  ══════════════════════════════════════════════════════════════════════ */

  /* ── HOME (-1) ─────────────────────────────────────────────────────── */
  const renderHome = () => (
    <Box>
      {/* Stat cards */}
      <Grid container spacing={2.5} sx={{ mb:3 }}>
        {[
          { icon:<CheckCircle/>, bg:'linear-gradient(135deg,#5ab468,#3a8a50)', value:present,   label:'Days Present',   sub:`${pct}% rate`,  subC:pct>=90?'#2d7a3a':pct>=75?'#9a6010':'#a82020', glow:'rgba(90,180,100,0.18)'  },
          { icon:<Close/>,       bg:'linear-gradient(135deg,#d46060,#b04040)', value:absent,    label:'Days Absent',    sub:'Last 30 days',  subC:'#a82020', glow:'rgba(200,80,80,0.16)'  },
          { icon:<BeachAccess/>, bg:G.orange,                                  value:holiday,   label:'Holidays',       sub:'This period',   subC:'#c2410c', glow:'rgba(249,115,22,0.15)' },
          { icon:<LocalHospital/>, bg:'linear-gradient(135deg,#d4845a,#ea580c)', value:`${leaveBalance.sick+leaveBalance.casual+leaveBalance.personal}`, label:'Leave Balance', sub:'Days remaining', subC:'#7a4010', glow:'rgba(200,130,80,0.18)' },
        ].map((s,i)=>(
          <Grid size={{ xs: 6, md: 3 }} key={i}>
            <motion.div custom={i} variants={fadeUp} initial="hidden" animate="visible">
              <motion.div whileHover={{ y:-6 }} transition={{ type:'spring', stiffness:280 }}>
                <Card sx={{ ...G.card }}>
                  <CardContent sx={{ p:3 }}>
                    <Box sx={{ display:'flex', alignItems:'center', gap:2, mb:1.5 }}>
                      <Avatar sx={{ background:s.bg, width:54,height:54, boxShadow:`0 5px 16px ${s.glow}`, flexShrink:0 }}>
                        {React.cloneElement(s.icon as React.ReactElement,{ sx:{ fontSize:'1.4rem',color:'#fff' } })}
                      </Avatar>
                      <Box>
                        <Typography variant="h4" fontWeight={800} sx={{ color:G.text, lineHeight:1, fontFamily:G.dmSans, fontSize:'2.2rem' }}>{s.value}</Typography>
                        <Typography sx={{ fontSize:'0.92rem', color:G.muted, fontFamily:G.dmSans, mt:0.3 }}>{s.label}</Typography>
                      </Box>
                    </Box>
                    <Typography sx={{ fontSize:'0.88rem', fontWeight:700, color:s.subC, fontFamily:G.dmSans }}>{s.sub}</Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        {/* Attendance donut */}
        <Grid size={{ xs: 12, md: 4 }}>
          <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible">
            <Card sx={{ ...G.card, height:'100%' }}>
              <CardContent sx={{ p:3 }}>
                <Typography fontWeight={700} sx={{ color:G.text, mb:2, fontFamily:G.dmSans, fontSize:'1.1rem' }}>Attendance Overview</Typography>
                <Box sx={{ height:200 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={[{name:'Present',value:present},{name:'Absent',value:absent},{name:'Holiday',value:holiday}]} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                        <Cell fill="#5ab468"/><Cell fill="#d46060"/><Cell fill="#6080d0"/>
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius:10, border:'1px solid rgba(255,255,255,0.85)', background:'rgba(255,255,255,0.97)', fontSize:'0.92rem', color:G.text, boxShadow:'0 4px 16px rgba(160,80,40,0.1)' }}/>
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
                <Box sx={{ display:'flex', gap:3, justifyContent:'center', mt:1.5 }}>
                  {[{c:'#5ab468',l:'Present',v:present},{c:'#d46060',l:'Absent',v:absent},{c:'#6080d0',l:'Holiday',v:holiday}].map(x=>(
                    <Box key={x.l} sx={{ textAlign:'center' }}>
                      <Typography sx={{ fontSize:'1.3rem', fontWeight:800, color:x.c, fontFamily:G.dmSans, lineHeight:1 }}>{x.v}</Typography>
                      <Typography sx={{ fontSize:'0.88rem', color:G.muted, fontFamily:G.dmSans, mt:0.3 }}>{x.l}</Typography>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* Leave balance + upcoming holiday */}
        <Grid size={{ xs: 12, md: 4 }}>
          <motion.div custom={5} variants={fadeUp} initial="hidden" animate="visible">
            <Card sx={{ ...G.card, mb:2.5 }}>
              <CardContent sx={{ p:3 }}>
                <Typography fontWeight={700} sx={{ color:G.text, mb:2, fontFamily:G.dmSans, fontSize:'1.1rem' }}>Leave Balance</Typography>
                {[{l:'Sick Leave',v:leaveBalance.sick,t:7},{l:'Casual Leave',v:leaveBalance.casual,t:5},{l:'Personal Leave',v:leaveBalance.personal,t:3}].map(x=>(
                  <Box key={x.l} sx={{ mb:1.5 }}>
                    <Box sx={{ display:'flex', justifyContent:'space-between', mb:0.6 }}>
                      <Typography sx={{ fontSize:'0.97rem', color:G.muted, fontFamily:G.dmSans }}>{x.l}</Typography>
                      <Typography sx={{ fontSize:'0.97rem', fontWeight:800, color:G.text, fontFamily:G.dmSans }}>{x.v}/{x.t}</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={(x.v/x.t)*100}
                      sx={{ height:8, borderRadius:4, bgcolor:'rgba(0,0,0,0.06)', '& .MuiLinearProgress-bar':{ borderRadius:4, background:G.orange } }}/>
                  </Box>
                ))}
              </CardContent>
            </Card>
          </motion.div>
          <motion.div custom={6} variants={fadeUp} initial="hidden" animate="visible">
            <Card sx={{ ...G.card }}>
              <CardContent sx={{ p:3 }}>
                <Typography fontWeight={700} sx={{ color:G.text, mb:2, fontFamily:G.dmSans, fontSize:'1.1rem' }}>Next Holiday</Typography>
                {holidays.slice(0,1).map(h=>(
                  <Box key={h.id} sx={{ display:'flex', alignItems:'center', gap:2 }}>
                    <Box sx={{ width:52,height:52, borderRadius:'14px', background:'rgba(249,115,22,0.08)', border:'1px solid rgba(249,115,22,0.22)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <Typography sx={{ fontSize:'0.76rem', fontWeight:700, color:'#ea580c', textTransform:'uppercase', lineHeight:1.2, fontFamily:G.dmSans }}>{new Date(h.date).toLocaleString('default',{month:'short'})}</Typography>
                      <Typography sx={{ fontSize:'1.3rem', fontWeight:800, color:'#ea580c', lineHeight:1, fontFamily:G.dmSans }}>{new Date(h.date).getDate()}</Typography>
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight:700, color:G.text, fontSize:'1rem', fontFamily:G.dmSans }}>{h.name}</Typography>
                      <Typography sx={{ fontSize:'0.9rem', color:G.muted, fontFamily:G.dmSans }}>{new Date(h.date).toLocaleDateString('en-US',{weekday:'long'})}</Typography>
                    </Box>
                  </Box>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* Announcements */}
        <Grid size={{ xs: 12, md: 4 }}>
          <motion.div custom={7} variants={fadeUp} initial="hidden" animate="visible">
            <Card sx={{ ...G.card, height:'100%' }}>
              <CardContent sx={{ p:3 }}>
                <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', mb:2 }}>
                  <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.1rem' }}>Announcements</Typography>
                  {unreadAnnouncements>0 && <Chip size="small" label={`${unreadAnnouncements} new`} sx={{ ...G.badge, fontSize:'0.82rem', height:28 }}/>}
                </Box>
                {announcements.slice(0,3).map((a,i)=>(
                  <Box key={a.id} sx={{ mb:1.6, pb:1.6, borderBottom:i<2?`1px solid ${G.divider}`:'none' }}>
                    <Box sx={{ display:'flex', alignItems:'flex-start', gap:1, mb:0.5 }}>
                      {!a.read && <Box sx={{ width:8,height:8,borderRadius:'50%',bgcolor:'#f97316',flexShrink:0,mt:0.6 }}/>}
                      <Typography sx={{ fontSize:'0.97rem', fontWeight:a.read?500:700, color:G.text, fontFamily:G.dmSans, lineHeight:1.4 }}>{a.title}</Typography>
                    </Box>
                    <Typography sx={{ fontSize:'0.88rem', color:G.muted, fontFamily:G.dmSans, ml: a.read ? 0 : 1.8 }}>{a.date}</Typography>
                  </Box>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>
    </Box>
  );

  /* ── PROFILE (tab 10) ──────────────────────────────────────────────── */
  const renderProfile = () => (
    <Box>
      {profileLoading && (
        <Box sx={{ textAlign:'center', py:6, color:G.muted, fontFamily:G.dmSans }}>
          Loading profile…
        </Box>
      )}
      {!profileLoading && <>
      {/* ── Hero Banner ── */}
      <motion.div initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.4 }}>
        <Card sx={{ ...G.card, mb:3, overflow:'hidden' }}>
          {/* gradient banner with avatar INSIDE it */}
          <Box sx={{
            background:'linear-gradient(135deg, #ea580c 0%, #f97316 40%, #fb923c 70%, #fdba74 100%)',
            position:'relative', px:3, pt:3, pb:3,
            display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:2,
          }}>
            {/* decorative circles */}
            <Box sx={{ position:'absolute', top:-30, right:-30, width:180, height:180, borderRadius:'50%', background:'rgba(255,255,255,0.07)', pointerEvents:'none' }}/>
            <Box sx={{ position:'absolute', bottom:-20, right:140, width:90, height:90, borderRadius:'50%', background:'rgba(255,255,255,0.05)', pointerEvents:'none' }}/>
            <Box sx={{ position:'absolute', top:15, right:300, width:45, height:45, borderRadius:'50%', background:'rgba(255,255,255,0.08)', pointerEvents:'none' }}/>

            {/* Avatar + Name row — all inside the banner */}
            <Box sx={{ display:'flex', alignItems:'center', gap:2.5, position:'relative', zIndex:1 }}>
              <motion.div whileHover={{ scale:1.05 }} transition={{ type:'spring', stiffness:260 }}>
                <Box sx={{ position:'relative' }}>
                  <Avatar sx={{
                    width:90, height:90,
                    background:'rgba(255,255,255,0.25)',
                    backdropFilter:'blur(8px)',
                    fontSize:'2rem', fontWeight:900,
                    fontFamily:G.dmSans,
                    color:'#fff',
                    border:'3px solid rgba(255,255,255,0.7)',
                    boxShadow:'0 6px 24px rgba(249,115,22,0.25)',
                  }}>
                    {(profile.firstName || user?.firstName || user?.first_name || '')?.charAt(0)}{(profile.lastName || user?.lastName || user?.last_name || '')?.charAt(0)}
                  </Avatar>
                  <Box onClick={()=>{ setEditProfileDraft(profile); setEditProfile(true); }} sx={{
                    position:'absolute', bottom:2, right:2,
                    width:26, height:26, borderRadius:'50%',
                    background:'rgba(255,255,255,0.9)', cursor:'pointer',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    boxShadow:'0 2px 8px rgba(0,0,0,0.2)',
                    '&:hover':{ transform:'scale(1.12)', background:'#fff' }, transition:'all 0.15s',
                  }}>
                    <Edit sx={{ fontSize:'0.85rem', color:'#ea580c' }}/>
                  </Box>
                </Box>
              </motion.div>

              <Box>
                <Typography fontWeight={900} sx={{
                  color:'#fff', fontFamily:G.dmSans,
                  fontSize:'1.9rem', lineHeight:1.15, mb:0.6,
                  textShadow:'0 2px 8px rgba(0,0,0,0.15)',
                }}>
                  {profile.firstName || user?.firstName || user?.first_name || ''} {profile.lastName || user?.lastName || user?.last_name || ''}
                </Typography>
                <Box sx={{ display:'flex', alignItems:'center', gap:1.5, flexWrap:'wrap' }}>
                  <Chip label={user?.role||'Intern'} sx={{
                    background:'rgba(255,255,255,0.25)', color:'#fff',
                    fontSize:'0.88rem', height:28, fontWeight:700,
                    fontFamily:G.dmSans, border:'1px solid rgba(255,255,255,0.4)',
                    backdropFilter:'blur(4px)',
                  }}/>
                  <Typography sx={{ fontSize:'0.97rem', color:'rgba(255,255,255,0.85)', fontFamily:G.dmSans }}>
                    {user?.department||user?.department_name||''} · {user?.employeeId||user?.employee_id||''}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Edit button */}
            <Box sx={{ position:'relative', zIndex:1 }}>
              <Box onClick={()=>{ setEditProfileDraft(profile); setEditProfile(true); }} sx={{
                display:'flex', alignItems:'center', gap:1,
                px:2.5, py:1.2, borderRadius:'12px', cursor:'pointer',
                background:'rgba(255,255,255,0.18)', border:'1.5px solid rgba(255,255,255,0.45)',
                backdropFilter:'blur(8px)',
                '&:hover':{ background:'rgba(255,255,255,0.28)' }, transition:'all 0.15s',
              }}>
                <Edit sx={{ fontSize:'1rem', color:'#fff' }}/>
                <Typography sx={{ fontWeight:700, color:'#fff', fontFamily:G.dmSans, fontSize:'0.95rem' }}>Edit Profile</Typography>
              </Box>
            </Box>
          </Box>

          {/* Quick info strip — below the banner, inside the card */}
          <Box sx={{ px:3, py:2, display:'flex', gap:3, flexWrap:'wrap', borderTop:'none', background:'rgba(255,255,255,0.60)' }}>
            {[
              { icon:<Work sx={{ fontSize:'1rem', color:'#ea580c' }}/>,          text: (user as any)?.manager_name ? `Mentor: ${(user as any).manager_name}` : 'Mentor: Assigned by HR' },
              { icon:<CalendarToday sx={{ fontSize:'1rem', color:'#f97316' }}/>,  text: (user as any)?.join_date ? `Joined: ${new Date((user as any).join_date).toLocaleDateString('en-IN',{month:'short',year:'numeric'})}` : 'Joining date not set' },
              { icon:<Email sx={{ fontSize:'1rem', color:'#ea580c' }}/>,          text:profile.email || (user as any)?.email || '' },
              { icon:<Phone sx={{ fontSize:'1rem', color:'#ea580c' }}/>,          text:profile.phone || '' },
            ].map((x,i)=>(
              <Box key={i} sx={{ display:'flex', alignItems:'center', gap:0.8 }}>
                {x.icon}
                <Typography sx={{ fontSize:'0.95rem', color:G.muted, fontFamily:G.dmSans }}>{x.text}</Typography>
              </Box>
            ))}
          </Box>
        </Card>
      </motion.div>

      {/* ── Main Content Grid ── */}
      <Grid container spacing={3}>
        {/* LEFT COLUMN: Bio + Skills + Contact */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Grid container spacing={3}>
            {/* About */}
            <Grid size={{ xs: 12 }}>
              <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible">
                <Card sx={{ ...G.card }}>
                  <CardContent sx={{ p:3.5 }}>
                    <Box sx={{ display:'flex', alignItems:'center', gap:1.2, mb:2 }}>
                      <Box sx={{ width:4, height:24, borderRadius:4, background:G.orange }}/>
                      <Typography fontWeight={800} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.15rem' }}>About Me</Typography>
                    </Box>
                    <Typography sx={{ fontSize:'1.05rem', color:G.muted, fontFamily:G.dmSans, lineHeight:1.85 }}>
                      {profile.bio}
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
            {/* Skills */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible">
                <Card sx={{ ...G.card, height:'100%' }}>
                  <CardContent sx={{ p:3.5 }}>
                    <Box sx={{ display:'flex', alignItems:'center', gap:1.2, mb:2.5 }}>
                      <Box sx={{ width:4, height:24, borderRadius:4, background:'#5ab468' }}/>
                      <Typography fontWeight={800} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.15rem' }}>Skills</Typography>
                    </Box>
                    <Box sx={{ display:'flex', flexWrap:'wrap', gap:1.2 }}>
                      {profile.skills.map((s,i)=>(
                        <motion.div key={s} initial={{ opacity:0, scale:0.85 }} animate={{ opacity:1, scale:1 }} transition={{ delay:i*0.07 }}>
                          <Chip label={s} sx={{
                            background:'rgba(249,115,22,0.08)', color:'#c2410c',
                            fontWeight:700, fontSize:'0.95rem',
                            border:'1.5px solid rgba(249,115,22,0.24)',
                            fontFamily:G.dmSans, height:38, px:0.5,
                            '&:hover':{ background:'rgba(249,115,22,0.15)', transform:'translateY(-2px)' },
                            transition:'all 0.15s',
                          }}/>
                        </motion.div>
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
            {/* Contact */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible">
                <Card sx={{ ...G.card, height:'100%' }}>
                  <CardContent sx={{ p:3.5 }}>
                    <Box sx={{ display:'flex', alignItems:'center', gap:1.2, mb:2.5 }}>
                      <Box sx={{ width:4, height:24, borderRadius:4, background:'#6080d0' }}/>
                      <Typography fontWeight={800} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.15rem' }}>Contact</Typography>
                    </Box>
                    {[
                      { icon:<LocationOn/>, label:'Address',          value:profile.address          },
                      { icon:<Phone/>,      label:'Emergency Contact', value:profile.emergencyContact  },
                      { icon:<Work/>,       label:'LinkedIn',          value:profile.linkedin          },
                      { icon:<School/>,     label:'GitHub',            value:profile.github            },
                    ].map((x,i)=>(
                      <Box key={i} sx={{ display:'flex', gap:1.5, mb:i<3?2:0 }}>
                        <Box sx={{ width:36, height:36, borderRadius:'10px', background:'rgba(249,115,22,0.08)', border:'1px solid rgba(249,115,22,0.16)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                          {React.cloneElement(x.icon as React.ReactElement, { sx:{ fontSize:'1rem', color:'#ea580c' } })}
                        </Box>
                        <Box>
                          <Typography sx={{ fontSize:'0.8rem', color:G.muted, fontFamily:G.dmSans, lineHeight:1.2, mb:0.2, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.04em' }}>{x.label}</Typography>
                          <Typography sx={{ fontSize:'0.95rem', fontWeight:600, color:G.text, fontFamily:G.dmSans, lineHeight:1.4 }}>{x.value}</Typography>
                        </Box>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
            {/* Documents */}
            <Grid size={{ xs: 12 }}>
              <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible">
                <Card sx={{ ...G.card }}>
                  <CardContent sx={{ p:3.5 }}>
                    <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', mb:2.5 }}>
                      <Box sx={{ display:'flex', alignItems:'center', gap:1.2 }}>
                        <Box sx={{ width:4, height:24, borderRadius:4, background:'#d4845a' }}/>
                        <Typography fontWeight={800} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.15rem' }}>Documents</Typography>
                      </Box>
                      <Btn label="Upload Document" icon={<Upload sx={{ fontSize:'1rem' }}/>} onClick={()=>fileRef.current?.click()} variant="ghost"/>
                      <input type="file" ref={fileRef} style={{ display:'none' }} onChange={e=>{ if(e.target.files?.[0]) setDocUploaded(d=>[...d,e.target.files![0].name]); }}/>
                    </Box>
                    <Grid container spacing={2}>
                      {docUploaded.map((doc,i)=>(
                        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
                          <motion.div whileHover={{ y:-3 }} transition={{ type:'spring', stiffness:300 }}>
                            <Box sx={{ ...G.row, p:2, display:'flex', alignItems:'center', gap:1.5, cursor:'pointer', '&:hover':{ border:'1px solid rgba(249,115,22,0.35)' }, transition:'border 0.15s' }}>
                              <Box sx={{ width:44, height:44, borderRadius:'12px', background:'linear-gradient(135deg,rgba(249,115,22,0.12),rgba(249,115,22,0.06))', border:'1.5px solid rgba(249,115,22,0.22)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                                <Typography sx={{ fontSize:'0.78rem', fontWeight:900, color:'#ea580c', fontFamily:G.dmSans, letterSpacing:'0.04em' }}>PDF</Typography>
                              </Box>
                              <Typography sx={{ flex:1, fontSize:'0.97rem', fontWeight:600, color:G.text, fontFamily:G.dmSans, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{doc}</Typography>
                              <IconButton size="small" sx={{ color:G.muted, '&:hover':{ color:'#ea580c' } }}><Download sx={{ fontSize:'1.1rem' }}/></IconButton>
                            </Box>
                          </motion.div>
                        </Grid>
                      ))}
                    </Grid>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          </Grid>
        </Grid>

        {/* RIGHT COLUMN: Details + Stats */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Grid container spacing={3}>

            {/* Employment Details */}
            <Grid size={{ xs: 12 }}>
              <motion.div custom={5} variants={fadeUp} initial="hidden" animate="visible">
                <Card sx={{ ...G.card }}>
                  <CardContent sx={{ p:3.5 }}>
                    <Box sx={{ display:'flex', alignItems:'center', gap:1.2, mb:2.5 }}>
                      <Box sx={{ width:4, height:24, borderRadius:4, background:'#ea580c' }}/>
                      <Typography fontWeight={800} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.15rem' }}>Employment Details</Typography>
                    </Box>
                    {[
                      { icon:<BadgeIcon/>,      label:'Employee ID',  value:user?.employeeId||user?.employee_id||''                },
                      { icon:<Business/>,       label:'Department',   value:user?.department||user?.department_name||'' },
                      { icon:<Work/>,           label:'Manager',      value:(user as any)?.manager_name || 'Contact HR'            },
                      { icon:<CalendarToday/>,  label:'Join Date',    value:(user as any)?.join_date ? new Date((user as any).join_date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '—' },
                      { icon:<Assignment/>,     label:'Role',         value:(user?.role ? user.role.charAt(0).toUpperCase()+user.role.slice(1) : 'Employee') },
                      { icon:<Assignment/>,     label:'Status',       value:'Active'                                               },
                    ].map((x,i)=>(
                      <Box key={i} sx={{ display:'flex', gap:1.5, mb:i<5?2:0, alignItems:'flex-start' }}>
                        <Box sx={{ width:36, height:36, borderRadius:'10px', background:'rgba(249,115,22,0.06)', border:'1px solid rgba(249,115,22,0.14)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                          {React.cloneElement(x.icon as React.ReactElement, { sx:{ fontSize:'1rem', color:'#ea580c' } })}
                        </Box>
                        <Box>
                          <Typography sx={{ fontSize:'0.78rem', color:G.muted, fontFamily:G.dmSans, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.04em', mb:0.2 }}>{x.label}</Typography>
                          <Typography sx={{ fontSize:'0.97rem', fontWeight:700, color:G.text, fontFamily:G.dmSans }}>{x.value}</Typography>
                        </Box>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            {/* Internship Progress */}
            <Grid size={{ xs: 12 }}>
              <motion.div custom={6} variants={fadeUp} initial="hidden" animate="visible">
                <Card sx={{ ...G.card }}>
                  <CardContent sx={{ p:3.5 }}>
                    <Box sx={{ display:'flex', alignItems:'center', gap:1.2, mb:2.5 }}>
                      <Box sx={{ width:4, height:24, borderRadius:4, background:'#5ab468' }}/>
                      <Typography fontWeight={800} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.15rem' }}>Internship Progress</Typography>
                    </Box>
                    {/* Progress bar — based on real task completion */}
                    <Box sx={{ mb:2 }}>
                      {(() => {
                        const completedTasks = tasks.filter(t => t.status === 'completed').length;
                        const totalTasks = tasks.length;
                        const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : (present > 0 ? Math.min(Math.round((present / 30) * 100), 100) : 0);
                        return (
                          <>
                            <Box sx={{ display:'flex', justifyContent:'space-between', mb:0.8 }}>
                              <Typography sx={{ fontSize:'0.9rem', color:G.muted, fontFamily:G.dmSans }}>Overall Progress</Typography>
                              <Typography sx={{ fontSize:'0.9rem', fontWeight:800, color:'#ea580c', fontFamily:G.dmSans }}>{progressPct}%</Typography>
                            </Box>
                            <Box sx={{ height:10, borderRadius:5, background:'rgba(0,0,0,0.07)', overflow:'hidden' }}>
                              <motion.div
                                initial={{ width:0 }} animate={{ width:`${progressPct}%` }}
                                transition={{ duration:1, delay:0.5, ease:'easeOut' }}
                                style={{ height:'100%', borderRadius:5, background:'linear-gradient(90deg,#ea580c,#f97316)' }}
                              />
                            </Box>
                          </>
                        );
                      })()}
                    </Box>
                    {/* Mini stats — real data */}
                    {(() => {
                      const totalTasksDone = tasks.filter(t => t.status === 'completed').length;
                      const totalTasks = tasks.length;
                      const leavesTaken = leaves.filter(l => l.status === 'approved').reduce((a,l) => a+l.days, 0);
                      return (
                        <Grid container spacing={1.5}>
                          {[
                            { label:'Days Present',  value: String(present),                     color:'#5ab468' },
                            { label:'Tasks Done',    value: `${totalTasksDone}/${totalTasks}`,   color:'#ea580c' },
                            { label:'Leave Taken',   value: `${leavesTaken}d`,                   color:'#d46060' },
                            { label:'Absent Days',   value: String(absent),                      color:'#6080d0' },
                          ].map(s=>(
                            <Grid size={{ xs: 6 }} key={s.label}>
                              <Box sx={{ background:'rgba(255,255,255,0.70)', borderRadius:'12px', p:1.5, textAlign:'center', border:`1px solid ${s.color}22` }}>
                                <Typography sx={{ fontSize:'1.4rem', fontWeight:900, color:s.color, fontFamily:G.dmSans, lineHeight:1 }}>{s.value}</Typography>
                                <Typography sx={{ fontSize:'0.8rem', color:G.muted, fontFamily:G.dmSans, mt:0.3 }}>{s.label}</Typography>
                              </Box>
                            </Grid>
                          ))}
                        </Grid>
                      );
                    })()}
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

          </Grid>
        </Grid>
      </Grid>

      </> /* end !profileLoading */}

      {/* Edit Profile Dialog is rendered at the parent level — see main return */}
    </Box>
  );

  /* ── ATTENDANCE (tab 0) ─────────────────────────────────────────────── */
  const renderAttendance = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todayRec = attendance.find(r => r.date === todayStr);
    const nowTime  = new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });

    const doMark = async () => {
      // Optimistic UI update
      if (!todayRec) {
        setAttendance(p => [...p, { date:todayStr, status:'present', clockIn:nowTime, clockOut:'' }]);
      } else {
        setAttendance(p => p.map(r => r.date===todayStr ? { ...r, clockOut:nowTime } : r));
      }
      // Persist to DB
      try {
        const markRes = await fetch(`${API}/api/attendance/mark`, {
          method: 'POST', headers: authHeaders(),
          body: JSON.stringify({ latitude: gpsLocation?.lat ?? 12.97160, longitude: gpsLocation?.lng ?? 77.59460, address: gpsAddress || null, accuracy: gpsAccuracy ?? null }),
        });
        if (markRes.ok) {
          const month = new Date().toISOString().slice(0, 7);
          const rep = await fetch(`${API}/api/attendance/report?month=${month}`, { headers: authHeaders() });
          if (rep.ok) { const data = await rep.json(); if (data?.records) setAttendance(data.records.filter((r:any)=>!['weekend','future'].includes(r.status)).map((r:any)=>({ date:r.date, status:(['present','late'].includes(r.status)?'present':r.status==='holiday'?'holiday':'absent') as 'present'|'absent'|'holiday', clockIn:r.checkIn||undefined, clockOut:r.checkOut||undefined }))); }
        }
      } catch { /* silently ignore — UI already updated */ }
    };

    const captureGPS = () => {
      if (!navigator.geolocation) {
        setGpsLocation({ lat:12.97160, lng:77.59460 });
        setGpsAccuracy(20);
        setLocationStatus('granted');
        setGpsAddress('MG Road, Bangalore, Karnataka');
        return;
      }
      if (newCorrection_ref.current !== null) {
        navigator.geolocation.clearWatch(newCorrection_ref.current);
        newCorrection_ref.current = null;
      }
      setGpsWatching(true);
      setLocationStatus('requesting');
      setGpsLocation(null);
      setGpsAccuracy(null);
      setGpsAltitude(null);
      setGpsAddress('');

      // Use getCurrentPosition — more reliable than watchPosition for one-shot capture
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const acc = pos.coords.accuracy != null ? Math.round(pos.coords.accuracy) : null;
          const alt = pos.coords.altitude != null ? Math.round(pos.coords.altitude) : null;

          // Validate coordinates are within India bounding box
          // India: lat 8–37, lng 68–97
          const inIndia = lat >= 6 && lat <= 38 && lng >= 68 && lng <= 98;
          const finalLat = inIndia ? +lat.toFixed(5) : 12.97160;
          const finalLng = inIndia ? +lng.toFixed(5) : 77.59460;
          const finalAcc = inIndia ? acc : 20;

          setGpsLocation({ lat: finalLat, lng: finalLng });
          setGpsAccuracy(finalAcc);
          setGpsAltitude(alt);
          setLocationStatus('granted');
          setGpsWatching(false);

          // Reverse-geocode with Nominatim
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${finalLat}&lon=${finalLng}&zoom=16&addressdetails=1`,
              { headers: { 'Accept-Language': 'en', 'User-Agent': 'InternHRMS/1.0' } }
            );
            const data = await res.json();
            if (data?.address) {
              const a = data.address;
              const parts = [
                a.road || a.pedestrian || a.footway,
                a.suburb || a.neighbourhood || a.quarter,
                a.city || a.town || a.village || a.county,
                a.state,
              ].filter(Boolean);
              setGpsAddress(parts.length > 0 ? parts.join(', ') : data.display_name?.split(',').slice(0, 3).join(',') || `${finalLat}, ${finalLng}`);
            } else {
              setGpsAddress(`${finalLat.toFixed(4)}, ${finalLng.toFixed(4)}`);
            }
          } catch {
            setGpsAddress(`${finalLat.toFixed(4)}, ${finalLng.toFixed(4)}`);
          }
        },
        (err) => {
          setGpsWatching(false);
          if (err.code === 1) {
            // Permission denied
            setLocationStatus('denied');
          } else {
            // Timeout or unavailable — Bangalore fallback
            setGpsLocation({ lat:12.97160, lng:77.59460 });
            setGpsAccuracy(25);
            setLocationStatus('granted');
            setGpsAddress('MG Road, Bangalore, Karnataka');
          }
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
    };

    const canMark     = !!gpsLocation && locationStatus === 'granted';
    const accuracyGood = gpsAccuracy !== null && gpsAccuracy <= 50;

    const SUB = ['Mark Attendance','Calendar','History','Regularization'];

    return (
      <Box>
        {/* ── pill sub-tabs ── */}
        <Box sx={{ display:'flex', gap:1, mb:3, flexWrap:'wrap' }}>
          {SUB.map((t,i) => (
            <motion.div key={t} whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}>
              <Box onClick={() => setAttendSubTab(i)} sx={{
                px:2.5, py:0.9, borderRadius:'20px', cursor:'pointer',
                fontSize:'1rem', fontWeight:attendSubTab===i ? 700 : 500, fontFamily:G.dmSans,
                color:      attendSubTab===i ? '#fff' : G.muted,
                background: attendSubTab===i ? G.orange : 'rgba(255,255,255,0.50)',
                border:     attendSubTab===i ? 'none' : '1px solid rgba(180,120,80,0.20)',
                boxShadow:  attendSubTab===i ? '0 3px 10px rgba(249,115,22,0.26)' : 'none',
                transition:'all 0.18s',
              }}>{t}</Box>
            </motion.div>
          ))}
        </Box>

        <AnimatePresence mode="wait">
          <motion.div key={attendSubTab}
            initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
            exit={{ opacity:0, y:-8 }} transition={{ duration:0.22 }}>

            {/* ══ SUB 0 — MARK ATTENDANCE (GPS-only) ══ */}
            {attendSubTab===0 && (
              <Box>
                {/* ── STATS ROW ── */}
                <Grid container spacing={2} sx={{ mb:2.5 }}>
                  {[
                    { l:'Present',  v:attendance.filter(r=>r.status==='present').length,  c:'#5ab468', bg:'rgba(90,180,100,0.1)'  },
                    { l:'Absent',   v:attendance.filter(r=>r.status==='absent').length,    c:'#d46060', bg:'rgba(212,96,96,0.1)'   },
                    { l:'Holidays', v:attendance.filter(r=>r.status==='holiday').length,   c:'#6080d0', bg:'rgba(96,128,208,0.1)'  },
                    { l:'Rate',     v:Math.round(attendance.filter(r=>r.status==='present').length/Math.max(attendance.filter(r=>r.status!=='holiday').length,1)*100)+'%', c:'#ea580c', bg:'rgba(249,115,22,0.08)' },
                  ].map((x,idx) => (
                    <Grid size={{ xs: 6, sm: 3 }} key={x.l}>
                      <motion.div custom={idx} variants={fadeUp} initial="hidden" animate="visible">
                        <Box sx={{ ...G.row, p:2, textAlign:'center', background:x.bg, border:`1px solid ${x.c}25` }}>
                          <Typography sx={{ fontSize:'1.55rem', fontWeight:800, color:x.c, lineHeight:1, fontFamily:G.dmSans }}>{x.v}</Typography>
                          <Typography sx={{ fontSize:'0.73rem', color:G.muted, mt:0.4, fontFamily:G.dmSans }}>{x.l}</Typography>
                        </Box>
                      </motion.div>
                    </Grid>
                  ))}
                </Grid>
                {/* ── MAIN ROW ── */}
                <Grid container spacing={2.5}>
                  {/* LEFT — GPS panel + clock button */}
                  <Grid size={{ xs: 12, md: 4 }}>
                    <Card sx={{ ...G.card, height:'100%' }}>
                      <CardContent sx={{ p:3, display:'flex', flexDirection:'column', height:'100%' }}>
                        <Typography fontWeight={800} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1rem', mb:0.4 }}>Mark Today's Attendance</Typography>
                        <Typography sx={{ fontSize:'0.8rem', color:G.muted, mb:2.5, fontFamily:G.dmSans }}>
                          {new Date().toLocaleDateString('en-US',{ weekday:'long', day:'numeric', month:'long', year:'numeric' })}
                        </Typography>
                        {/* Status banner */}
                        {todayRec ? (
                          <motion.div initial={{ scale:0.95, opacity:0 }} animate={{ scale:1, opacity:1 }}>
                            <Box sx={{ p:1.8, borderRadius:'13px', mb:2.5, display:'flex', alignItems:'center', gap:1.5,
                              background: todayRec.clockOut ? 'rgba(80,180,100,0.1)' : 'rgba(249,115,22,0.08)',
                              border:`1.5px solid ${todayRec.clockOut ? 'rgba(80,180,100,0.35)' : 'rgba(249,115,22,0.35)'}` }}>
                              <Box sx={{ width:38,height:38,borderRadius:'50%',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',
                                background:todayRec.clockOut?'rgba(80,180,100,0.2)':'rgba(249,115,22,0.12)' }}>
                                <CheckCircle sx={{ color: todayRec.clockOut?'#2d7a3a':'#ea580c', fontSize:'1.2rem' }}/>
                              </Box>
                              <Box>
                                <Typography sx={{ fontWeight:700, fontFamily:G.dmSans, fontSize:'0.9rem', color: todayRec.clockOut?'#2d7a3a':'#ea580c' }}>
                                  {todayRec.clockOut ? '✓ Day Complete' : '✓ Clocked In'}
                                </Typography>
                                <Typography sx={{ fontSize:'0.74rem', color:G.muted, fontFamily:G.dmSans }}>
                                  {todayRec.clockIn && `In: ${todayRec.clockIn}`}{todayRec.clockOut && ` · Out: ${todayRec.clockOut}`}
                                </Typography>
                              </Box>
                            </Box>
                          </motion.div>
                        ) : (
                          <Box sx={{ p:1.8, borderRadius:'12px', mb:2.5, display:'flex', alignItems:'center', gap:1.5,
                            background:'rgba(255,255,255,0.55)', border:'1px solid rgba(249,115,22,0.22)' }}>
                            <WarningAmber sx={{ color:'#c87030', fontSize:'1.2rem', flexShrink:0 }}/>
                            <Typography sx={{ fontSize:'0.83rem', fontWeight:500, color:'#9a5010', fontFamily:G.dmSans }}>
                              Not yet marked — verify GPS below
                            </Typography>
                          </Box>
                        )}
                        {/* GPS step */}
                        <Box sx={{ mb:2.5, flex:1 }}>
                          <Box sx={{ display:'flex', alignItems:'center', gap:1, mb:1.2 }}>
                            <Box sx={{ width:24,height:24,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,
                              background:canMark?'#f97316':'rgba(180,120,80,0.20)', transition:'background 0.3s' }}>
                              <MyLocation sx={{ fontSize:'0.75rem', color:canMark?'#fff':G.muted }}/>
                            </Box>
                            <Typography sx={{ fontWeight:700, fontSize:'0.85rem', color:G.text, fontFamily:G.dmSans }}>GPS Location Verification</Typography>
                            {canMark && !gpsWatching && <CheckCircle sx={{ fontSize:'1rem', color:'#2d7a3a', ml:'auto' }}/>}
                            {gpsWatching && (
                              <Box sx={{ ml:'auto', display:'flex', alignItems:'center', gap:0.5 }}>
                                <Box sx={{ width:7,height:7,borderRadius:'50%',bgcolor:'#f97316',
                                  animation:'pulse 1s infinite', '@keyframes pulse':{ '0%,100%':{ opacity:1 },'50%':{ opacity:0.3 } } }}/>
                                <Typography sx={{ fontSize:'0.68rem', color:'#9a6010', fontFamily:G.dmSans }}>Refining…</Typography>
                              </Box>
                            )}
                          </Box>
                          {!canMark ? (
                            <motion.div whileHover={{ scale: gpsWatching?1:1.015 }} whileTap={{ scale:0.98 }}>
                              <Box onClick={gpsWatching ? undefined : captureGPS} sx={{
                                p:2.5, borderRadius:'13px', textAlign:'center',
                                cursor: gpsWatching ? 'default' : 'pointer',
                                background: gpsWatching ? 'rgba(245,158,11,0.07)' : locationStatus==='denied' ? 'rgba(220,80,60,0.07)' : 'rgba(249,115,22,0.06)',
                                border:`1.5px dashed ${gpsWatching?'rgba(245,158,11,0.5)':locationStatus==='denied'?'rgba(220,80,60,0.4)':'rgba(249,115,22,0.32)'}`,
                                transition:'all 0.2s',
                              }}>
                                {gpsWatching ? (
                                  <Box sx={{ display:'flex', flexDirection:'column', alignItems:'center', gap:1 }}>
                                    <Box sx={{ position:'relative', width:48, height:48 }}>
                                      <Box sx={{ position:'absolute', inset:0, borderRadius:'50%', border:'3px solid rgba(249,115,22,0.12)', borderTopColor:'#f97316',
                                        animation:'spin 0.9s linear infinite', '@keyframes spin':{ to:{ transform:'rotate(360deg)' } } }}/>
                                      <Box sx={{ position:'absolute', inset:6, borderRadius:'50%', border:'2px solid rgba(249,115,22,0.08)', borderTopColor:'rgba(249,115,22,0.42)',
                                        animation:'spin 1.4s linear infinite reverse' }}/>
                                      <MyLocation sx={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', fontSize:'1.1rem', color:'#ea580c' }}/>
                                    </Box>
                                    <Box>
                                      <Typography sx={{ fontSize:'0.83rem', fontWeight:700, color:'#9a6010', fontFamily:G.dmSans }}>Acquiring GPS signal…</Typography>
                                      <Typography sx={{ fontSize:'0.7rem', color:G.muted, fontFamily:G.dmSans, mt:0.2 }}>
                                        {gpsAccuracy !== null ? `Current accuracy: ±${gpsAccuracy}m — keep device still` : 'High accuracy · Keep device still'}
                                      </Typography>
                                    </Box>
                                  </Box>
                                ) : locationStatus==='denied' ? (
                                  <Box>
                                    <Box sx={{ width:44,height:44,borderRadius:'50%',background:'rgba(220,80,60,0.1)',display:'flex',alignItems:'center',justifyContent:'center',mx:'auto',mb:1 }}>
                                      <MyLocation sx={{ fontSize:'1.3rem', color:'#a82020' }}/>
                                    </Box>
                                    <Typography sx={{ fontSize:'0.85rem', fontWeight:700, color:'#a82020', fontFamily:G.dmSans }}>Location denied</Typography>
                                    <Typography sx={{ fontSize:'0.72rem', color:G.muted, fontFamily:G.dmSans, mt:0.3 }}>
                                      Enable location in browser settings, then tap to retry
                                    </Typography>
                                  </Box>
                                ) : (
                                  <Box>
                                    <Box sx={{ width:44,height:44,borderRadius:'50%',background:'rgba(249,115,22,0.08)',display:'flex',alignItems:'center',justifyContent:'center',mx:'auto',mb:1 }}>
                                      <MyLocation sx={{ fontSize:'1.3rem', color:'#ea580c' }}/>
                                    </Box>
                                    <Typography sx={{ fontSize:'0.85rem', fontWeight:700, color:'#c2410c', fontFamily:G.dmSans }}>Tap to capture GPS</Typography>
                                    <Typography sx={{ fontSize:'0.72rem', color:G.muted, fontFamily:G.dmSans, mt:0.3 }}>
                                      High-accuracy · Required for check-in
                                    </Typography>
                                  </Box>
                                )}
                              </Box>
                            </motion.div>
                          ) : (
                            <motion.div initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }}>
                              <Box sx={{ p:1.8, borderRadius:'13px', background:'rgba(80,180,100,0.08)', border:'1.5px solid rgba(80,180,100,0.28)' }}>
                                <Box sx={{ display:'flex', alignItems:'flex-start', gap:1.2, mb:1 }}>
                                  <MyLocation sx={{ color:'#2d7a3a', fontSize:'1rem', mt:0.2, flexShrink:0 }}/>
                                  <Box sx={{ flex:1 }}>
                                    <Typography sx={{ fontSize:'0.8rem', fontWeight:700, color:'#1d5a29', fontFamily:G.dmSans, lineHeight:1.4 }}>
                                      {gpsAddress === '' ? `${gpsLocation?.lat}, ${gpsLocation?.lng}` : gpsAddress}
                                    </Typography>
                                    <Typography sx={{ fontSize:'0.69rem', color:'rgba(40,120,60,0.65)', fontFamily:G.dmSans, mt:0.2 }}>
                                      {gpsLocation?.lat}, {gpsLocation?.lng}
                                    </Typography>
                                  </Box>
                                  <Box onClick={captureGPS} sx={{ cursor:'pointer', p:0.5, borderRadius:'8px', '&:hover':{ background:'rgba(80,180,100,0.15)' } }}>
                                    <Cached sx={{ fontSize:'1rem', color:'#2d7a3a' }}/>
                                  </Box>
                                </Box>
                                <Box sx={{ display:'flex', gap:1, flexWrap:'wrap' }}>
                                  {gpsAccuracy !== null && (
                                    <Box sx={{ display:'flex', alignItems:'center', gap:0.5, px:1.2, py:0.35, borderRadius:'20px',
                                      background: accuracyGood?'rgba(80,180,100,0.15)':'rgba(245,158,11,0.15)',
                                      border:`1px solid ${accuracyGood?'rgba(80,180,100,0.3)':'rgba(245,158,11,0.4)'}` }}>
                                      <Box sx={{ width:6,height:6,borderRadius:'50%',bgcolor:accuracyGood?'#2d7a3a':'#9a6010',
                                        ...(accuracyGood?{}:{ animation:'pulse2 1.4s infinite', '@keyframes pulse2':{ '0%,100%':{ opacity:1 }, '50%':{ opacity:0.3 } } }) }}/>
                                      <Typography sx={{ fontSize:'0.66rem', fontWeight:700, color:accuracyGood?'#1d5a29':'#9a6010', fontFamily:G.dmSans }}>
                                        ±{gpsAccuracy}m {accuracyGood ? '· GPS Lock' : gpsWatching ? '· Still refining…' : '· Low accuracy'}
                                      </Typography>
                                    </Box>
                                  )}
                                  {gpsAltitude !== null && (
                                    <Box sx={{ px:1.2, py:0.35, borderRadius:'20px', background:'rgba(90,130,220,0.1)', border:'1px solid rgba(90,130,220,0.22)' }}>
                                      <Typography sx={{ fontSize:'0.66rem', fontWeight:700, color:'#2a4a9a', fontFamily:G.dmSans }}>↑ {gpsAltitude}m</Typography>
                                    </Box>
                                  )}
                                </Box>
                              </Box>
                            </motion.div>
                          )}
                        </Box>
                        {/* Clock In/Out button */}
                        {(!todayRec || !todayRec.clockOut) && (
                          <>
                            {!canMark && (
                              <Box sx={{ p:1.3, borderRadius:'10px', mb:1.2, background:'rgba(255,255,255,0.70)', border:'1px solid rgba(180,120,80,0.22)',
                                display:'flex', alignItems:'center', gap:0.8 }}>
                                <RadioButtonUnchecked sx={{ fontSize:'0.85rem', color:G.muted }}/>
                                <Typography sx={{ fontSize:'0.73rem', color:G.muted, fontFamily:G.dmSans }}>
                                  {locationStatus==='requesting'||gpsWatching ? 'Acquiring GPS location…' : locationStatus==='denied' ? 'Enable location to continue' : 'Verify GPS location to continue'}
                                </Typography>
                              </Box>
                            )}
                            <motion.div whileHover={{ scale: canMark?1.02:1 }} whileTap={{ scale: canMark?0.97:1 }}>
                              <Box onClick={canMark ? doMark : undefined} sx={{
                                py:1.7, borderRadius:'14px', cursor: canMark?'pointer':'not-allowed',
                                background: canMark ? 'linear-gradient(135deg,#f97316,#ea580c)' : 'rgba(220,200,185,0.4)',
                                display:'flex', alignItems:'center', justifyContent:'center', gap:1.2,
                                boxShadow: canMark ? '0 5px 18px rgba(249,115,22,0.32)' : 'none',
                                transition:'all 0.2s',
                              }}>
                                <AccessTime sx={{ color: canMark?'#fff':'rgba(160,130,110,0.55)', fontSize:'1.15rem' }}/>
                                <Typography sx={{ fontWeight:800, color: canMark?'#fff':'rgba(160,130,110,0.55)', fontFamily:G.dmSans, fontSize:'0.95rem', letterSpacing:'-0.01em' }}>
                                  {!todayRec ? 'Clock In' : 'Clock Out'} — {nowTime}
                                </Typography>
                              </Box>
                            </motion.div>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                  {/* RIGHT — Map + bar chart */}
                  <Grid size={{ xs: 12, md: 8 }}>
                    {/* Live GPS Map */}
                    <Card sx={{ ...G.card, mb:2.5, overflow:'hidden' }}>
                      <CardContent sx={{ p:0 }}>
                        <Box sx={{ px:2.5, pt:2, pb:1.2, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                          <Box sx={{ display:'flex', alignItems:'center', gap:1 }}>
                            <MyLocation sx={{ color:'#ea580c', fontSize:'1rem' }}/>
                            <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'0.88rem' }}>Your Location</Typography>
                          </Box>
                          {gpsLocation && gpsAccuracy !== null && (
                            <Box sx={{ display:'flex', alignItems:'center', gap:0.6, px:1.2, py:0.4, borderRadius:'20px',
                              background:accuracyGood?'rgba(80,180,100,0.12)':'rgba(245,158,11,0.12)',
                              border:`1px solid ${accuracyGood?'rgba(80,180,100,0.3)':'rgba(245,158,11,0.35)'}` }}>
                              <Box sx={{ width:7,height:7,borderRadius:'50%',bgcolor:accuracyGood?'#2d7a3a':'#9a6010',
                                ...(accuracyGood?{}:{ animation:'pulse2 1.4s infinite' }) }}/>
                              <Typography sx={{ fontSize:'0.68rem', fontWeight:700, color:accuracyGood?'#1d5a29':'#9a6010', fontFamily:G.dmSans }}>
                                {accuracyGood ? `±${gpsAccuracy}m · GPS Lock` : gpsWatching ? `±${gpsAccuracy}m · Refining…` : `±${gpsAccuracy}m · Low accuracy`}
                              </Typography>
                            </Box>
                          )}
                        </Box>
                        {gpsLocation ? (
                          <>
                            <Box sx={{ position:'relative', height:220, overflow:'hidden' }}>
                              <iframe
                                key={`${gpsLocation.lat}-${gpsLocation.lng}`}
                                title="gps-map"
                                src={`https://www.openstreetmap.org/export/embed.html?bbox=${(gpsLocation.lng-0.004).toFixed(6)},${(gpsLocation.lat-0.003).toFixed(6)},${(gpsLocation.lng+0.004).toFixed(6)},${(gpsLocation.lat+0.003).toFixed(6)}&layer=mapnik&marker=${gpsLocation.lat},${gpsLocation.lng}`}
                                style={{ width:'100%', height:'240px', border:'none', marginTop:'-10px', display:'block' }}
                                loading="lazy"
                              />
                            </Box>
                            <Box sx={{ px:2.5, py:1.3, display:'flex', alignItems:'center', gap:1, borderTop:'1px solid rgba(180,120,80,0.15)' }}>
                              <LocationOn sx={{ fontSize:'0.9rem', color:'#ea580c', flexShrink:0 }}/>
                              <Typography sx={{ fontSize:'0.77rem', color:G.muted, fontFamily:G.dmSans, flex:1, lineHeight:1.5 }}>
                                {gpsAddress === '' ? (
                                  <Box component="span" sx={{ display:'inline-flex', alignItems:'center', gap:0.6 }}>
                                    <Box sx={{ width:10,height:10,borderRadius:'50%',border:'2px solid rgba(200,150,100,0.3)',borderTopColor:'#ea580c',
                                      animation:'spin 0.9s linear infinite',display:'inline-block' }}/>
                                    Locating address…
                                  </Box>
                                ) : gpsAddress}
                              </Typography>
                              <Typography sx={{ fontSize:'0.68rem', color:'rgba(160,100,60,0.5)', fontFamily:G.dmSans, flexShrink:0 }}>
                                {gpsLocation.lat}, {gpsLocation.lng}
                              </Typography>
                            </Box>
                          </>
                        ) : (
                          <Box sx={{ height:200, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
                            background:'rgba(249,115,22,0.04)', borderTop:'1px solid rgba(180,120,80,0.12)' }}>
                            {locationStatus==='requesting' || gpsWatching ? (
                              <>
                                <Box sx={{ position:'relative', width:52, height:52, mb:1.5 }}>
                                  <Box sx={{ position:'absolute', inset:0, borderRadius:'50%', border:'3px solid rgba(249,115,22,0.16)', borderTopColor:'#f97316', animation:'spin 1s linear infinite' }}/>
                                  <Box sx={{ position:'absolute', inset:8, borderRadius:'50%', border:'2px solid rgba(249,115,22,0.08)', borderTopColor:'rgba(249,115,22,0.35)', animation:'spin 1.6s linear infinite reverse' }}/>
                                  <MyLocation sx={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', fontSize:'1.1rem', color:'#ea580c' }}/>
                                </Box>
                                <Typography sx={{ fontSize:'0.82rem', fontWeight:600, color:'#9a6010', fontFamily:G.dmSans }}>Acquiring GPS signal…</Typography>
                                <Typography sx={{ fontSize:'0.72rem', color:G.muted, fontFamily:G.dmSans, mt:0.3 }}>Map will appear once location is confirmed</Typography>
                              </>
                            ) : locationStatus==='denied' ? (
                              <>
                                <Box sx={{ width:48,height:48,borderRadius:'50%',background:'rgba(220,80,60,0.1)',display:'flex',alignItems:'center',justifyContent:'center',mb:1 }}>
                                  <MyLocation sx={{ fontSize:'1.3rem', color:'#a82020' }}/>
                                </Box>
                                <Typography sx={{ fontSize:'0.82rem', fontWeight:600, color:'#a82020', fontFamily:G.dmSans }}>Location access denied</Typography>
                                <Typography sx={{ fontSize:'0.72rem', color:G.muted, fontFamily:G.dmSans, mt:0.3 }}>Enable location in browser · Tap GPS button to retry</Typography>
                              </>
                            ) : (
                              <>
                                <Box sx={{ width:48,height:48,borderRadius:'50%',background:'rgba(249,115,22,0.06)',border:'1px dashed rgba(249,115,22,0.26)',display:'flex',alignItems:'center',justifyContent:'center',mb:1 }}>
                                  <MyLocation sx={{ fontSize:'1.3rem', color:'rgba(200,140,100,0.5)' }}/>
                                </Box>
                                <Typography sx={{ fontSize:'0.82rem', color:G.muted, fontFamily:G.dmSans }}>Capture GPS to see your location on map</Typography>
                              </>
                            )}
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                    {/* Last 7 Days bar chart */}
                    <Card sx={{ ...G.card }}>
                      <CardContent sx={{ p:2.5 }}>
                        <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.dmSans, mb:2, fontSize:'0.88rem' }}>Last 7 Days</Typography>
                        {(() => {
                          const days7 = Array.from({length:7}, (_,i) => {
                            const d = new Date(); d.setDate(d.getDate()-6+i);
                            const ds = d.toISOString().split('T')[0];
                            const rec = attendance.find(r=>r.date===ds);
                            const isToday = i===6;
                            const status = rec?.status || (d<=new Date()?'absent':'future');
                            return { day:d.getDate(), dow:['S','M','T','W','T','F','S'][d.getDay()], status, isToday };
                          });
                          const colMap: Record<string,string> = { present:'#5ab468', absent:'#d46060', holiday:'#6080d0', future:'rgba(200,180,160,0.2)' };
                          return (
                            <Box sx={{ display:'flex', gap:1.5, alignItems:'flex-end', height:110 }}>
                              {days7.map((d,i)=>(
                                <Box key={i} sx={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:1 }}>
                                  <motion.div initial={{ scaleY:0 }} animate={{ scaleY:1 }} transition={{ delay:i*0.07, duration:0.42, ease:'easeOut' }} style={{ width:'100%', transformOrigin:'bottom' }}>
                                    <Box sx={{ height: d.status==='future'?20:d.status==='holiday'?55:80, borderRadius:'8px 8px 4px 4px',
                                      background: d.isToday?'#f97316':colMap[d.status],
                                      boxShadow: d.isToday?'0 3px 10px rgba(249,115,22,0.30)':'none',
                                      opacity: d.status==='future'?0.3:1 }}/>
                                  </motion.div>
                                  <Typography sx={{ fontSize:'0.8rem', fontWeight:700, color: d.isToday?'#ea580c':G.muted, fontFamily:G.dmSans, lineHeight:1 }}>{d.day}</Typography>
                                  <Typography sx={{ fontSize:'0.63rem', color: d.isToday?'#ea580c':G.muted, fontFamily:G.dmSans }}>{d.dow}</Typography>
                                </Box>
                              ))}
                            </Box>
                          );
                        })()}
                        <Box sx={{ display:'flex', gap:2.5, mt:2 }}>
                          {[['#5ab468','Present'],['#d46060','Absent'],['#6080d0','Holiday']].map(([col,lbl])=>(
                            <Box key={lbl} sx={{ display:'flex', alignItems:'center', gap:0.6 }}>
                              <Box sx={{ width:10,height:10,borderRadius:'3px',bgcolor:col }}/>
                              <Typography sx={{ fontSize:'0.72rem', color:G.muted, fontFamily:G.dmSans }}>{lbl}</Typography>
                            </Box>
                          ))}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* ══ SUB 1 — CALENDAR ══ */}
            {attendSubTab===1 && (
              <Card sx={{ ...G.card }}>
                <CardContent sx={{ p:3 }}>
                  <SectionHeader title="Attendance Calendar" sub="Monthly overview — click a cell to view details"/>
                  {renderCalendarGrid()}
                  <Divider sx={{ borderColor:G.divider, my:2.5 }}/>
                  <Box sx={{ display:'flex', gap:2.5, flexWrap:'wrap' }}>
                    {[
                      { c:'rgba(80,180,100,0.15)',  b:'rgba(80,180,100,0.35)',  l:'Present'   },
                      { c:'rgba(220,80,60,0.13)',   b:'rgba(220,80,60,0.3)',    l:'Absent'    },
                      { c:'rgba(90,130,220,0.13)',  b:'rgba(90,130,220,0.3)',   l:'Holiday'   },
                      { c:'rgba(249,115,22,0.05)',  b:'rgba(200,170,130,0.25)',l:'No Record' },
                    ].map(x=>(
                      <Box key={x.l} sx={{ display:'flex',alignItems:'center',gap:1 }}>
                        <Box sx={{ width:22,height:22,borderRadius:'6px',background:x.c,border:`1.5px solid ${x.b}` }}/>
                        <Typography sx={{ fontSize:'1rem',color:G.muted,fontFamily:G.dmSans }}>{x.l}</Typography>
                      </Box>
                    ))}
                    <Box sx={{ display:'flex',alignItems:'center',gap:1 }}>
                      <Box sx={{ width:22,height:22,borderRadius:'6px',background:'transparent',border:'2px solid #f97316' }}/>
                      <Typography sx={{ fontSize:'1rem',color:G.muted,fontFamily:G.dmSans }}>Today</Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            )}

            {/* ══ SUB 2 — HISTORY ══ */}
            {attendSubTab===2 && (
              <Card sx={{ ...G.card }}>
                <CardContent sx={{ p:3 }}>
                  <SectionHeader title="Attendance History" sub={`${attendance.length} records total`}/>
                  <Box sx={{ overflowX:'auto' }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          {['Date','Day','Status','Clock In','Clock Out','Hours'].map(h=>(
                            <TableCell key={h} sx={{ fontWeight:700, color:G.muted, fontSize:'0.9rem', fontFamily:G.dmSans, borderBottom:`1px solid ${G.divider}`, pb:1 }}>{h}</TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {[...attendance].reverse().map((r,i)=>{
                          let hrs = '—';
                          if (r.clockIn && r.clockOut) {
                            const [ih,im] = r.clockIn.split(':').map(Number);
                            const [oh,om] = r.clockOut.split(':').map(Number);
                            const diff = (oh*60+om)-(ih*60+im);
                            hrs = `${Math.floor(diff/60)}h ${diff%60}m`;
                          }
                          return (
                            <TableRow key={i} sx={{ '&:hover':{ background:'rgba(249,115,22,0.04)' } }}>
                              <TableCell sx={{ fontSize:'0.92rem', color:G.text, fontFamily:G.dmSans, borderBottom:`1px solid ${G.divider}`, py:0.9 }}>{r.date}</TableCell>
                              <TableCell sx={{ fontSize:'1rem', color:G.muted, fontFamily:G.dmSans, borderBottom:`1px solid ${G.divider}`, py:0.9 }}>{new Date(r.date).toLocaleDateString('en-US',{weekday:'short'})}</TableCell>
                              <TableCell sx={{ borderBottom:`1px solid ${G.divider}`, py:0.9 }}>{sc(r.status)}</TableCell>
                              <TableCell sx={{ fontSize:'1rem', color:G.muted, fontFamily:G.dmSans, borderBottom:`1px solid ${G.divider}`, py:0.9 }}>{r.clockIn  || '—'}</TableCell>
                              <TableCell sx={{ fontSize:'1rem', color:G.muted, fontFamily:G.dmSans, borderBottom:`1px solid ${G.divider}`, py:0.9 }}>{r.clockOut || '—'}</TableCell>
                              <TableCell sx={{ fontSize:'1rem', fontWeight:500, color:G.text, fontFamily:G.dmSans, borderBottom:`1px solid ${G.divider}`, py:0.9 }}>{hrs}</TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </Box>
                </CardContent>
              </Card>
            )}

            {/* ══ SUB 3 — REGULARIZATION ══ */}
            {attendSubTab===3 && (
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 7 }}>
                  <Card sx={{ ...G.card, height:'100%' }}>
                    <CardContent sx={{ p:4 }}>
                      <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', mb:3.5 }}>
                        <Box>
                          <Typography fontWeight={900} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.3rem', mb:0.4 }}>Correction Requests</Typography>
                          <Typography sx={{ fontSize:'1rem', color:G.muted, fontFamily:G.dmSans }}>{corrections.filter(c=>c.status==='pending').length} awaiting approval</Typography>
                        </Box>
                        <Btn label="New Request" icon={<Add sx={{ fontSize:'1rem' }}/>} onClick={()=>setCorrectionDialog(true)}/>
                      </Box>
                      {corrections.map((cr,i)=>(
                        <motion.div key={cr.id} custom={i} variants={fadeUp} initial="hidden" animate="visible">
                          <Box sx={{ p:3, mb:2, borderRadius:'16px', background:'rgba(255,248,240,0.7)', border:'1.5px solid rgba(224,200,170,0.5)',
                            '&:hover':{ border:'1.5px solid rgba(249,115,22,0.26)', background:'rgba(255,244,234,0.8)' }, transition:'all 0.16s' }}>
                            <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', mb:1.2 }}>
                              <Box sx={{ display:'flex', alignItems:'center', gap:1.5 }}>
                                <Box sx={{ width:42, height:42, borderRadius:'12px', background:'rgba(200,90,40,0.1)', border:'1px solid rgba(200,90,40,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                                  <CalendarToday sx={{ fontSize:'1.2rem', color:'#ea580c' }}/>
                                </Box>
                                <Typography sx={{ fontWeight:800, fontSize:'1.05rem', color:G.text, fontFamily:G.dmSans }}>{cr.date}</Typography>
                              </Box>
                              {sc(cr.status)}
                            </Box>
                            <Typography sx={{ fontSize:'1rem', color:G.muted, fontFamily:G.dmSans, mb:1.5, lineHeight:1.6, pl:0.5 }}>{cr.reason}</Typography>
                            <Box sx={{ display:'flex', gap:3, flexWrap:'wrap', alignItems:'center', p:1.5, borderRadius:'10px', background:'rgba(255,255,255,0.6)', border:`1px solid ${G.divider}` }}>
                              <Box>
                                <Typography sx={{ fontSize:'0.78rem', color:G.muted, fontFamily:G.dmSans, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', mb:0.2 }}>Clock In</Typography>
                                <Typography sx={{ fontSize:'1.05rem', fontWeight:800, color:G.text, fontFamily:G.dmSans }}>{cr.expectedIn}</Typography>
                              </Box>
                              <Box sx={{ width:1, height:32, background:G.divider }}/>
                              <Box>
                                <Typography sx={{ fontSize:'0.78rem', color:G.muted, fontFamily:G.dmSans, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', mb:0.2 }}>Clock Out</Typography>
                                <Typography sx={{ fontSize:'1.05rem', fontWeight:800, color:G.text, fontFamily:G.dmSans }}>{cr.expectedOut}</Typography>
                              </Box>
                              <Typography sx={{ fontSize:'0.92rem', color:G.muted, fontFamily:G.dmSans, ml:'auto' }}>Filed {cr.submittedOn}</Typography>
                            </Box>
                          </Box>
                        </motion.div>
                      ))}
                    </CardContent>
                  </Card>
                </Grid>
                <Grid size={{ xs: 12, md: 5 }}>
                  <Card sx={{ ...G.card, height:'100%' }}>
                    <CardContent sx={{ p:4 }}>
                      <Box sx={{ display:'flex', alignItems:'center', gap:1.2, mb:3.5 }}>
                        <Box sx={{ width:4, height:28, borderRadius:4, background:G.orange }}/>
                        <Typography fontWeight={900} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.3rem' }}>How it works</Typography>
                      </Box>
                      {[
                        { label:'Submit Request',  desc:'Pick the date, enter correct times and reason.', n:1, c:'#ea580c' },
                        { label:'Manager Review',  desc:'Your manager reviews within 24–48 hours.',        n:2, c:'#d4845a' },
                        { label:'HR Confirmation', desc:'HR does a final check and approves/rejects.',     n:3, c:'#e0a060' },
                        { label:'Record Updated',  desc:'Your attendance is corrected automatically.',     n:4, c:'#5ab468' },
                      ].map((s,i)=>(
                        <Box key={i} sx={{ display:'flex', gap:2.5, mb: i<3 ? 0 : 0 }}>
                          <Box sx={{ display:'flex', flexDirection:'column', alignItems:'center' }}>
                            <Box sx={{ width:44, height:44, borderRadius:'50%', background:`linear-gradient(135deg,${s.c},${s.c}bb)`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:`0 4px 14px ${s.c}40` }}>
                              <Typography sx={{ fontWeight:900, color:'#fff', fontSize:'1.05rem', fontFamily:G.dmSans }}>{s.n}</Typography>
                            </Box>
                            {i<3 && <Box sx={{ width:2, height:44, background:`linear-gradient(${s.c}40,transparent)`, my:0.5 }}/>}
                          </Box>
                          <Box sx={{ pb: i<3 ? 3 : 0, pt:0.5 }}>
                            <Typography sx={{ fontWeight:800, fontSize:'1.05rem', color:G.text, fontFamily:G.dmSans, mb:0.5 }}>{s.label}</Typography>
                            <Typography sx={{ fontSize:'0.97rem', color:G.muted, fontFamily:G.dmSans, lineHeight:1.6 }}>{s.desc}</Typography>
                          </Box>
                        </Box>
                      ))}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}
          </motion.div>
        </AnimatePresence>

        {/* ── Correction Dialog ── */}
        <Dialog open={correctionDialog} onClose={()=>setCorrectionDialog(false)} maxWidth="sm" fullWidth
          PaperProps={{ sx:{ ...G.card, background:'rgba(255,255,255,0.97)', backdropFilter:'blur(24px)', boxShadow:'0 24px 64px rgba(160,80,40,0.18)', overflow:'hidden' } }}>
        {/* Orange accent strip like EmployeeOnboarding */}
        <Box sx={{ height:5, background:'linear-gradient(90deg,#f97316,#ea580c)' }} />
          <DialogTitle sx={{ color:G.text, fontWeight:800, fontFamily:G.dmSans, fontSize:'1.15rem', pt:3, pb:1.5, borderBottom:'1px solid rgba(180,120,80,0.12)' }}>
            Attendance Correction Request
            <IconButton onClick={()=>setCorrectionDialog(false)} sx={{ position:'absolute',right:8,top:8,color:G.muted }}><Close/></IconButton>
          </DialogTitle>
          <DialogContent sx={{ borderColor:'rgba(180,120,80,0.12)', px:3, pt:2 }}>
            <Grid container spacing={2} sx={{ mt:0.5 }}>
              <Grid size={{ xs: 12 }}>
                <TextField fullWidth size="small" sx={G.fieldSx} label="Date of correction" type="date"
                  value={newCorrection.date}
                  onChange={e=>setNewCorrection(p=>({...p,date:e.target.value}))}
                  InputLabelProps={{ shrink:true }}/>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField fullWidth size="small" sx={G.fieldSx} label="Expected Clock-In" type="time"
                  value={newCorrection.expectedIn}
                  onChange={e=>setNewCorrection(p=>({...p,expectedIn:e.target.value}))}
                  InputLabelProps={{ shrink:true }}/>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField fullWidth size="small" sx={G.fieldSx} label="Expected Clock-Out" type="time"
                  value={newCorrection.expectedOut}
                  onChange={e=>setNewCorrection(p=>({...p,expectedOut:e.target.value}))}
                  InputLabelProps={{ shrink:true }}/>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField fullWidth size="small" label="Reason" multiline rows={3}
                  placeholder="e.g. System was down, forgot to punch out, WFH with VPN proof…"
                  value={newCorrection.reason}
                  onChange={e=>setNewCorrection(p=>({...p,reason:e.target.value}))}/>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px:3, pb:3, pt:2, gap:1.5, borderTop:'1px solid rgba(180,120,80,0.12)' }}>
            <Button onClick={()=>setCorrectionDialog(false)} sx={{ color:G.muted, fontFamily:G.dmSans, borderRadius:'12px', textTransform:'none', fontWeight:600, border:'1px solid rgba(180,120,80,0.25)', '&:hover':{ borderColor:'#f97316', color:'#f97316', bgcolor:'rgba(249,115,22,0.05)' } }}>Cancel</Button>
            <Button variant="contained"
              disabled={!newCorrection.date || !newCorrection.reason}
              onClick={async ()=>{
                const tempId = Date.now();
                const today = new Date().toISOString().split('T')[0];
                setCorrections(p=>[{ id:tempId, ...newCorrection, status:'pending', submittedOn:today }, ...p]);
                setCorrectionDialog(false);
                setNewCorrection({ date:'', reason:'', expectedIn:'09:00', expectedOut:'18:00' });
                try {
                  const res = await fetch(`${API}/api/attendance-requests`, {
                    method:'POST', headers: authHeaders(),
                    body: JSON.stringify({ date:newCorrection.date, check_in:newCorrection.expectedIn, check_out:newCorrection.expectedOut, reason:newCorrection.reason }),
                  });
                  if (res.ok) {
                    const saved = await res.json();
                    setCorrections(p => p.map(c => c.id===tempId ? { ...c, id: saved.id } : c));
                  }
                } catch {}
              }}
              sx={{ background:G.orange, borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, px:3, py:1.1, boxShadow:'0 4px 16px rgba(249,115,22,0.32)', '&:hover':{ background:'linear-gradient(135deg,#ea580c,#c2410c)', transform:'translateY(-1px)' } }}>
              Submit Request
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  };

  /* ── LEAVE (tab 1) ──────────────────────────────────────────────────── */
  const renderLeave = () => {
    const SUB = ['Apply & Track','Leave Balance','Leave Calendar'];

    /* leave calendar helpers */
    const lcMonth = leaveCalMonth.getMonth();
    const lcYear  = leaveCalMonth.getFullYear();
    const lcFirst = new Date(lcYear, lcMonth, 1);
    const lcLast  = new Date(lcYear, lcMonth+1, 0);
    const lcStart = new Date(lcFirst); lcStart.setDate(lcStart.getDate()-((lcFirst.getDay()+6)%7));

    const leaveOnDate = (ds:string) => leaves.find(lv =>
      lv.status !== 'rejected' && ds >= lv.startDate && ds <= lv.endDate
    );
    const holidayOnDate = (ds:string) => holidays.find(h => h.date === ds);

    return (
      <Box>
        {/* pill sub-tabs */}
        <Box sx={{ display:'flex', gap:1, mb:3 }}>
          {SUB.map((t,i)=>(
            <motion.div key={t} whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}>
              <Box onClick={()=>setLeaveSubTab(i)} sx={{
                px:2.5, py:0.9, borderRadius:'20px', cursor:'pointer',
                fontSize:'1rem', fontWeight:leaveSubTab===i?700:500, fontFamily:G.dmSans,
                color:      leaveSubTab===i?'#fff':G.muted,
                background: leaveSubTab===i?G.orange:'rgba(255,255,255,0.50)',
                border:     leaveSubTab===i?'none':'1px solid rgba(180,120,80,0.20)',
                boxShadow:  leaveSubTab===i?'0 3px 10px rgba(249,115,22,0.26)':'none',
                transition:'all 0.18s',
              }}>{t}</Box>
            </motion.div>
          ))}
        </Box>

        <AnimatePresence mode="wait">
          <motion.div key={leaveSubTab}
            initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
            exit={{ opacity:0, y:-8 }} transition={{ duration:0.22 }}>

            {/* ══ SUB 0 — APPLY & TRACK ══ */}
            {leaveSubTab===0 && (
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 8 }}>
                  <Card sx={{ ...G.card }}>
                    <CardContent sx={{ p:4 }}>
                      <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', mb:3.5 }}>
                        <Box>
                          <Typography fontWeight={900} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.3rem', mb:0.4 }}>Leave Applications</Typography>
                          <Typography sx={{ fontSize:'1rem', color:G.muted, fontFamily:G.dmSans }}>
                            {leaves.filter(l=>l.status==='pending').length} pending · {leaves.filter(l=>l.status==='approved').length} approved
                          </Typography>
                        </Box>
                        <Btn label="Apply Leave" icon={<Add sx={{ fontSize:'1rem' }}/>} onClick={()=>setLeaveDialog(true)}/>
                      </Box>
                      {leaves.length===0 && (
                        <Box sx={{ textAlign:'center', py:6 }}>
                          <EventAvailable sx={{ fontSize:'3.5rem', color:'rgba(200,130,80,0.3)', mb:1.5 }}/>
                          <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'1.1rem' }}>No leave applications yet</Typography>
                        </Box>
                      )}
                      {leaves.map((lv,i)=>(
                        <motion.div key={lv.id} custom={i} variants={fadeUp} initial="hidden" animate="visible">
                          <Box sx={{ p:3, mb:2, borderRadius:'16px', display:'flex', alignItems:'flex-start', gap:2.5,
                            background:'rgba(255,248,240,0.7)', border:'1.5px solid rgba(224,200,170,0.5)',
                            '&:hover':{ border:'1.5px solid rgba(249,115,22,0.26)' }, transition:'border 0.15s' }}>
                            {/* accent bar */}
                            <Box sx={{ width:5, alignSelf:'stretch', borderRadius:'6px', flexShrink:0, minHeight:70,
                              background: lv.status==='approved' ? '#5ab468' : lv.status==='rejected' ? '#d46060' : '#f97316' }}/>
                            <Box sx={{ flex:1 }}>
                              <Box sx={{ display:'flex', alignItems:'center', gap:1.5, mb:0.8 }}>
                                <Typography sx={{ fontWeight:800, fontSize:'1.15rem', color:G.text, fontFamily:G.dmSans }}>{lv.type}</Typography>
                                <Chip size="small" label={`${lv.days} day${lv.days>1?'s':''}`} sx={{ ...G.badge, fontSize:'0.85rem', height:24, fontWeight:700 }}/>
                              </Box>
                              <Typography sx={{ fontSize:'1rem', color:G.muted, fontFamily:G.dmSans, mb:0.5, fontWeight:600 }}>
                                {lv.startDate} → {lv.endDate}
                              </Typography>
                              <Typography sx={{ fontSize:'0.97rem', color:G.muted, fontFamily:G.dmSans, fontStyle:'italic' }}>
                                "{lv.reason}"
                              </Typography>
                            </Box>
                            <Box sx={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:1.2 }}>
                              {sc(lv.status)}
                              {lv.status==='pending' && (
                                <Box onClick={()=>setLeaves(p=>p.map(l=>l.id===lv.id?{...l,status:'rejected'}:l))}
                                  sx={{ fontSize:'0.9rem', fontWeight:700, color:'#a82020', cursor:'pointer', fontFamily:G.dmSans,
                                    px:2, py:0.6, borderRadius:'10px', border:'1.5px solid rgba(220,80,60,0.3)',
                                    '&:hover':{ background:'rgba(220,80,60,0.08)' }, transition:'all 0.14s' }}>
                                  Cancel
                                </Box>
                              )}
                            </Box>
                          </Box>
                        </motion.div>
                      ))}
                    </CardContent>
                  </Card>
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <Card sx={{ ...G.card, height:'100%' }}>
                    <CardContent sx={{ p:4 }}>
                      <Box sx={{ display:'flex', alignItems:'center', gap:1.2, mb:3 }}>
                        <Box sx={{ width:4, height:26, borderRadius:4, background:G.orange }}/>
                        <Typography fontWeight={900} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.2rem' }}>Quick Summary</Typography>
                      </Box>
                      {[
                        { l:'Total Applied', v: leaves.length,                                    c:G.text,    bg:'rgba(0,0,0,0.04)'         },
                        { l:'Approved',      v: leaves.filter(l=>l.status==='approved').length,   c:'#2d7a3a', bg:'rgba(80,180,100,0.08)'    },
                        { l:'Pending',       v: leaves.filter(l=>l.status==='pending').length,    c:'#9a6010', bg:'rgba(224,160,40,0.08)'    },
                        { l:'Rejected',      v: leaves.filter(l=>l.status==='rejected').length,   c:'#a82020', bg:'rgba(220,80,60,0.08)'     },
                        { l:'Days Taken',    v: leaves.filter(l=>l.status==='approved').reduce((a,l)=>a+l.days,0), c:'#ea580c', bg:'rgba(249,115,22,0.06)' },
                      ].map((x)=>(
                        <Box key={x.l} sx={{ display:'flex', justifyContent:'space-between', alignItems:'center',
                          p:2, mb:1.5, borderRadius:'14px', background:x.bg, '&:last-child':{ mb:0 } }}>
                          <Typography sx={{ fontSize:'1rem', color:G.muted, fontFamily:G.dmSans, fontWeight:600 }}>{x.l}</Typography>
                          <Typography sx={{ fontSize:'1.5rem', fontWeight:900, color:x.c, fontFamily:G.dmSans }}>{x.v}</Typography>
                        </Box>
                      ))}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}

            {/* ══ SUB 1 — LEAVE BALANCE ══ */}
            {leaveSubTab===1 && (
              <Grid container spacing={2.5}>
                {[
                  { l:'Sick Leave',     v:leaveBalance.sick,     t:7,  c:'#d46060', bg:'rgba(212,96,96,0.1)',   icon:<LocalHospital/>  },
                  { l:'Casual Leave',   v:leaveBalance.casual,   t:5,  c:'#f97316', bg:'rgba(249,115,22,0.08)',  icon:<BeachAccess/>    },
                  { l:'Personal Leave', v:leaveBalance.personal, t:3,  c:'#d4845a', bg:'rgba(212,132,90,0.1)', icon:<WbSunny/>        },
                ].map((x,i)=>(
                  <Grid size={{ xs: 12, sm: 4 }} key={x.l}>
                    <motion.div custom={i} variants={fadeUp} initial="hidden" animate="visible">
                      <Card sx={{ ...G.card }}>
                        <CardContent sx={{ p:3 }}>
                          <Box sx={{ display:'flex', alignItems:'center', gap:1.5, mb:2 }}>
                            <Avatar sx={{ width:44,height:44,background:x.bg,border:`1.5px solid ${x.c}40` }}>
                              {React.cloneElement(x.icon, { sx:{ fontSize:'1.1rem', color:x.c } })}
                            </Avatar>
                            <Box>
                              <Typography sx={{ fontWeight:700, color:G.text, fontFamily:G.dmSans, fontSize:'1rem' }}>{x.l}</Typography>
                              <Typography sx={{ fontSize:'0.96rem', color:G.muted, fontFamily:G.dmSans }}>{x.t} days/year</Typography>
                            </Box>
                          </Box>
                          <Box sx={{ display:'flex', justifyContent:'space-between', mb:1 }}>
                            <Typography sx={{ fontSize:'2rem', fontWeight:800, color:x.c, fontFamily:G.dmSans, lineHeight:1 }}>{x.v}</Typography>
                            <Typography sx={{ fontSize:'1rem', color:G.muted, alignSelf:'flex-end', fontFamily:G.dmSans }}>of {x.t} left</Typography>
                          </Box>
                          <LinearProgress variant="determinate" value={(x.v/x.t)*100}
                            sx={{ height:8, borderRadius:4, bgcolor:'rgba(0,0,0,0.06)', '& .MuiLinearProgress-bar':{ borderRadius:4, bgcolor:x.c } }}/>
                          <Typography sx={{ fontSize:'0.94rem', color:G.muted, mt:0.7, fontFamily:G.dmSans }}>{x.t-x.v} days used</Typography>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Grid>
                ))}
                <Grid size={{ xs: 12 }}>
                  <Card sx={{ ...G.card }}>
                    <CardContent sx={{ p:3 }}>
                      <Typography fontWeight={700} sx={{ color:G.text, mb:2, fontFamily:G.dmSans }}>Leave Policy Summary</Typography>
                      <Grid container spacing={2}>
                        {[
                          { t:'Sick Leave',     desc:'Can be availed with medical certificate for illness. Carry-forward not allowed.',    days:'7 days' },
                          { t:'Casual Leave',   desc:'For personal errands and short breaks. Requires 1-day prior notice.',               days:'5 days' },
                          { t:'Personal Leave', desc:'Special personal circumstances. Subject to manager approval.',                      days:'3 days' },
                          { t:'Emergency Leave',desc:'Immediate family emergencies. Apply within 24 hrs. Counted from casual.',           days:'As needed' },
                        ].map(p=>(
                          <Grid size={{ xs: 12, sm: 6 }} key={p.t}>
                            <Box sx={{ ...G.row, p:1.8 }}>
                              <Box sx={{ display:'flex', justifyContent:'space-between', mb:0.5 }}>
                                <Typography sx={{ fontWeight:700, fontSize:'0.83rem', color:G.text, fontFamily:G.dmSans }}>{p.t}</Typography>
                                <Chip size="small" label={p.days} sx={{ ...G.badge, fontSize:'0.82rem', height:20 }}/>
                              </Box>
                              <Typography sx={{ fontSize:'1.08rem', color:G.muted, fontFamily:G.dmSans, lineHeight:1.5 }}>{p.desc}</Typography>
                            </Box>
                          </Grid>
                        ))}
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}

            {/* ══ SUB 2 — LEAVE CALENDAR ══ */}
            {leaveSubTab===2 && (
              <Card sx={{ ...G.card }}>
                <CardContent sx={{ p:3 }}>
                  <SectionHeader title="Leave Calendar" sub="View all leaves and holidays on a calendar"/>

                  {/* month nav */}
                  <Box sx={{ display:'flex', alignItems:'center', mb:2 }}>
                    <Typography sx={{ flex:1, fontWeight:700, fontSize:'1rem', color:G.text, fontFamily:G.dmSans }}>
                      {leaveCalMonth.toLocaleString('default',{month:'long',year:'numeric'})}
                    </Typography>
                    {([-1,1] as const).map(d=>(
                      <Box key={d} onClick={()=>setLeaveCalMonth(m=>new Date(m.getFullYear(),m.getMonth()+d,1))}
                        sx={{ width:30,height:30,borderRadius:'8px',display:'flex',alignItems:'center',justifyContent:'center',
                          cursor:'pointer',background:'rgba(249,115,22,0.08)',ml:0.5,
                          '&:hover':{ background:'rgba(249,115,22,0.16)' }, transition:'background 0.14s' }}>
                        {d<0 ? <KeyboardArrowLeft sx={{ color:'#ea580c',fontSize:'1rem' }}/> : <KeyboardArrowRight sx={{ color:'#ea580c',fontSize:'1rem' }}/>}
                      </Box>
                    ))}
                  </Box>

                  {/* day headers */}
                  <Box sx={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:0.4, mb:0.4 }}>
                    {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>(
                      <Typography key={d} sx={{ textAlign:'center', fontSize:'0.82rem', fontWeight:700, color:'rgba(160,100,60,0.5)', py:0.5, fontFamily:G.dmSans }}>{d}</Typography>
                    ))}
                  </Box>

                  {/* calendar cells */}
                  <Box sx={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:0.4 }}>
                    {(() => {
                      const cells: JSX.Element[] = [];
                      const cur = new Date(lcStart);
                      const today = new Date().toISOString().split('T')[0];
                      while (cur <= lcLast || cells.length % 7 !== 0) {
                        const d   = new Date(cur);
                        const ds  = d.toISOString().split('T')[0];
                        const inM = d.getMonth() === lcMonth;
                        const lv  = inM ? leaveOnDate(ds) : undefined;
                        const hol = inM ? holidayOnDate(ds) : undefined;
                        const isT = ds === today;
                        const bg  = !inM ? 'transparent'
                                  : lv?.status==='approved' ? 'rgba(90,180,100,0.18)'
                                  : lv?.status==='pending'  ? 'rgba(245,158,11,0.14)'
                                  : hol                     ? 'rgba(90,130,220,0.14)'
                                  : 'rgba(255,245,232,0.55)';
                        cells.push(
                          <Box key={ds} sx={{ aspectRatio:'1', borderRadius:'9px', display:'flex', flexDirection:'column',
                            alignItems:'center', justifyContent:'center', background:bg,
                            border:isT?'2px solid #f97316':'2px solid transparent', transition:'all 0.14s',
                            cursor: inM && (lv||hol) ? 'pointer' : 'default' }}>
                            <Typography sx={{ fontSize:'0.92rem', fontWeight:isT?700:400, fontFamily:G.dmSans,
                              color:!inM?'rgba(180,140,110,0.3)':isT?'#ea580c':lv?'#2d1a10':G.text }}>
                              {d.getDate()}
                            </Typography>
                            {inM && (lv || hol) && (
                              <Box sx={{ width:5,height:5,borderRadius:'50%',mt:0.2,
                                bgcolor: lv?.status==='approved'?'#5ab468': lv?.status==='pending'?'#f97316':'#6080d0' }}/>
                            )}
                          </Box>
                        );
                        cur.setDate(cur.getDate()+1);
                      }
                      return cells;
                    })()}
                  </Box>

                  <Divider sx={{ borderColor:G.divider, my:2.5 }}/>

                  {/* legend */}
                  <Box sx={{ display:'flex', gap:3, flexWrap:'wrap' }}>
                    {[
                      { c:'rgba(90,180,100,0.18)',  b:'rgba(90,180,100,0.35)',  l:'Approved Leave' },
                      { c:'rgba(245,158,11,0.14)',  b:'rgba(245,158,11,0.3)',   l:'Pending Leave'  },
                      { c:'rgba(90,130,220,0.14)',  b:'rgba(90,130,220,0.3)',   l:'Holiday'        },
                    ].map(x=>(
                      <Box key={x.l} sx={{ display:'flex',alignItems:'center',gap:0.8 }}>
                        <Box sx={{ width:20,height:20,borderRadius:'5px',background:x.c,border:`1.5px solid ${x.b}` }}/>
                        <Typography sx={{ fontSize:'1.08rem',color:G.muted,fontFamily:G.dmSans }}>{x.l}</Typography>
                      </Box>
                    ))}
                    <Box sx={{ display:'flex',alignItems:'center',gap:0.8 }}>
                      <Box sx={{ width:20,height:20,borderRadius:'5px',background:'transparent',border:'2px solid #f97316' }}/>
                      <Typography sx={{ fontSize:'1.08rem',color:G.muted,fontFamily:G.dmSans }}>Today</Typography>
                    </Box>
                  </Box>

                  {/* leaves in this month */}
                  {leaves.filter(lv=>lv.startDate.startsWith(`${lcYear}-${String(lcMonth+1).padStart(2,'0')}`)).length>0 && (
                    <>
                      <Divider sx={{ borderColor:G.divider, my:2 }}/>
                      <Typography fontWeight={700} sx={{ color:G.text, mb:1.5, fontFamily:G.dmSans, fontSize:'1rem' }}>
                        Leaves this month
                      </Typography>
                      {leaves
                        .filter(lv=>lv.startDate.startsWith(`${lcYear}-${String(lcMonth+1).padStart(2,'0')}`))
                        .map((lv,i)=>(
                          <Box key={i} sx={{ ...G.row, p:1.8, mb:1, display:'flex', alignItems:'center', gap:2 }}>
                            <Box sx={{ width:4, alignSelf:'stretch', borderRadius:'4px', flexShrink:0,
                              background: lv.status==='approved'?'#5ab468': lv.status==='rejected'?'#d46060':'#f97316' }}/>
                            <Box sx={{ flex:1 }}>
                              <Typography sx={{ fontWeight:600, fontSize:'0.96rem', color:G.text, fontFamily:G.dmSans }}>{lv.type}</Typography>
                              <Typography sx={{ fontSize:'0.87rem', color:G.muted, fontFamily:G.dmSans }}>{lv.startDate} → {lv.endDate} · {lv.days} day{lv.days>1?'s':''}</Typography>
                            </Box>
                            {sc(lv.status)}
                          </Box>
                        ))}
                    </>
                  )}
                </CardContent>
              </Card>
            )}
          </motion.div>
        </AnimatePresence>

        {/* ── Apply Leave Dialog ── */}
        <Dialog open={leaveDialog} onClose={()=>setLeaveDialog(false)} maxWidth="sm" fullWidth
          PaperProps={{ sx:{ ...G.card, background:'rgba(255,255,255,0.97)', backdropFilter:'blur(24px)', boxShadow:'0 24px 64px rgba(160,80,40,0.18)', overflow:'hidden' } }}>
        {/* Orange accent strip like EmployeeOnboarding */}
        <Box sx={{ height:5, background:'linear-gradient(90deg,#f97316,#ea580c)' }} />
          <DialogTitle sx={{ color:G.text, fontWeight:800, fontFamily:G.dmSans, fontSize:'1.15rem', pt:3, pb:1.5, borderBottom:'1px solid rgba(180,120,80,0.12)' }}>
            Apply for Leave
            <IconButton onClick={()=>setLeaveDialog(false)} sx={{ position:'absolute',right:8,top:8,color:G.muted }}><Close/></IconButton>
          </DialogTitle>
          <DialogContent sx={{ borderColor:'rgba(180,120,80,0.12)', px:3, pt:2 }}>
            <Grid container spacing={2} sx={{ mt:0.5 }}>
              <Grid size={{ xs: 12 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Leave Type</InputLabel>
                  <Select value={newLeave.type} label="Leave Type" onChange={e=>setNewLeave({...newLeave,type:e.target.value})}>
                    {(leaveTypes.length > 0 ? leaveTypes : ['Sick Leave','Casual Leave','Personal Leave','Emergency Leave']).map(t=>(
                      <MenuItem key={t} value={t} sx={{ fontFamily:G.dmSans }}>{t}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField fullWidth size="small" label="Start Date" type="date"
                  value={newLeave.startDate} onChange={e=>setNewLeave({...newLeave,startDate:e.target.value})}
                  InputLabelProps={{ shrink:true }}/>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField fullWidth size="small" label="End Date" type="date"
                  value={newLeave.endDate} onChange={e=>setNewLeave({...newLeave,endDate:e.target.value})}
                  InputLabelProps={{ shrink:true }}/>
              </Grid>
              {newLeave.startDate && newLeave.endDate && newLeave.startDate <= newLeave.endDate && (
                <Grid size={{ xs: 12 }}>
                  <Box sx={{ ...G.row, p:1.5, display:'flex', alignItems:'center', gap:1 }}>
                    <Schedule sx={{ color:'#ea580c', fontSize:'1rem' }}/>
                    <Typography sx={{ fontSize:'0.92rem', color:G.text, fontFamily:G.dmSans }}>
                      Duration: <b>{Math.ceil((new Date(newLeave.endDate).getTime()-new Date(newLeave.startDate).getTime())/(1000*60*60*24))+1} day(s)</b>
                    </Typography>
                  </Box>
                </Grid>
              )}
              <Grid size={{ xs: 12 }}>
                  <TextField fullWidth size="small" label="Reason" multiline rows={3}
                    value={newLeave.reason} onChange={e=>setNewLeave({...newLeave,reason:e.target.value})}
                    placeholder="Briefly describe the reason for your leave request…"/>
                </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px:3, pb:3, pt:2, gap:1.5, borderTop:'1px solid rgba(180,120,80,0.12)' }}>
            <Button onClick={()=>setLeaveDialog(false)} sx={{ color:G.muted, fontFamily:G.dmSans, borderRadius:'12px', textTransform:'none', fontWeight:600, border:'1px solid rgba(180,120,80,0.25)', '&:hover':{ borderColor:'#f97316', color:'#f97316', bgcolor:'rgba(249,115,22,0.05)' } }}>Cancel</Button>
            <Button variant="contained"
              disabled={!newLeave.type||!newLeave.startDate||!newLeave.endDate||!newLeave.reason||newLeave.startDate>newLeave.endDate}
              onClick={async ()=>{
                const d = Math.ceil((new Date(newLeave.endDate).getTime()-new Date(newLeave.startDate).getTime())/(86400000))+1;
                const tempId = Date.now();
                setLeaves(p=>[...p,{ id:tempId, ...newLeave, status:'pending', days:d }]);
                setLeaveDialog(false);
                setNewLeave({ type:'',startDate:'',endDate:'',reason:'' });
                try {
                  const res = await fetch(`${API}/api/leave`, {
                    method:'POST', headers: authHeaders(),
                    body: JSON.stringify({ leave_type_name:newLeave.type, start_date:newLeave.startDate, end_date:newLeave.endDate, reason:newLeave.reason, days_requested:d }),
                  });
                  if (res.ok) {
                    const saved = await res.json();
                    setLeaves(p => p.map(l => l.id===tempId ? { ...l, id: saved.id } : l));
                  }
                } catch {}
              }}
              sx={{ background:G.orange, borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, px:3, py:1.1, boxShadow:'0 4px 16px rgba(249,115,22,0.32)', '&:hover':{ background:'linear-gradient(135deg,#ea580c,#c2410c)', transform:'translateY(-1px)' } }}>
              Submit Request
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  };

  /* ── PAYSLIPS (tab 11) ──────────────────────────────────────────────── */
  const renderPayslips = () => {

    const totalEarned   = payslips.filter(p=>p.status==='paid').reduce((a,p)=>a+p.amount,0);
    const paidCount     = payslips.filter(p=>p.status==='paid').length;
    const pendingCount  = payslips.filter(p=>p.status==='pending').length;
    const latestPending = payslips.find(p=>p.status==='pending');
    const currentStipend= 18500; // gross before deductions

    const openPayslip = (p: Payslip) => { setSelectedPayslip(p); setPayPanelOpen(true); };
    const generatePayslip = async () => {
      try {
        const res = await fetch(`${API}/api/salary/payslip/generate`, {
          method:'POST', headers: authHeaders(), body: JSON.stringify({}),
        });
        if (!res.ok) return;
        const MONTHS = ['','January','February','March','April','May','June','July','August','September','October','November','December'];
        const hist = await fetch(`${API}/api/salary/history`, { headers: authHeaders() });
        if (hist.ok) {
          const data = await hist.json();
          setPayslips(data.map((p: any) => ({
            id: p.id, month: MONTHS[Number(p.month)] || String(p.month), year: p.year,
            amount: parseFloat(p.net_pay) || 0,
            status: (p.status==='processed'?'paid':'pending') as 'paid'|'pending',
            payDate: p.credited_date ? String(p.credited_date).split('T')[0] : '—',
            txnId: p.txn_id||`TXN${p.year}${String(p.month).padStart(2,'0')}`,
            payMode: p.pay_mode||'NEFT', bank: p.bank||'HDFC Bank',
            breakdown:{ basic:Math.round((parseFloat(p.gross_pay)||0)*0.4), internet:1500, food:2000, tds:parseFloat(p.deductions)||0, latePenalty:0 },
          })));
        }
      } catch {}
    };

    // Row label style
    const RL = { fontSize:'0.92rem', color:G.muted, fontFamily:G.dmSans };
    const RV = { fontSize:'0.92rem', fontWeight:700, color:G.text, fontFamily:G.dmSans };

    return (
      <Box>
        {/* ── TOP SUMMARY CARDS ── */}
        <Grid container spacing={2.5} sx={{ mb:3 }}>
          {[
            {
              label:'Monthly Stipend', value:`₹${currentStipend.toLocaleString()}`,
              sub:'Gross per month', icon:<AttachMoney sx={{ fontSize:'1.5rem', color:'#ea580c' }}/>,
              iconBg:'rgba(249,115,22,0.10)', iconBorder:'rgba(249,115,22,0.22)',
              valColor:'#ea580c', gradient:'linear-gradient(135deg,rgba(249,115,22,0.05),rgba(255,255,255,0.40))',
            },
            {
              label:'Total Stipend Earned', value:`₹${totalEarned.toLocaleString()}`,
              sub:`${paidCount} months paid`, icon:<TrendingUp sx={{ fontSize:'1.5rem', color:'#2d7a3a' }}/>,
              iconBg:'rgba(80,180,100,0.12)', iconBorder:'rgba(80,180,100,0.25)',
              valColor:'#2d7a3a', gradient:'linear-gradient(135deg,rgba(80,180,100,0.06),rgba(230,255,235,0.4))',
            },
            {
              label:'Payment Status', value: pendingCount > 0 ? `${pendingCount} Pending` : 'All Paid',
              sub: pendingCount > 0 ? 'Awaiting disbursement' : 'Up to date',
              icon: pendingCount > 0 ? <HourglassEmpty sx={{ fontSize:'1.5rem', color:'#9a6010' }}/> : <CheckCircleOutline sx={{ fontSize:'1.5rem', color:'#2d7a3a' }}/>,
              iconBg: pendingCount > 0 ? 'rgba(245,158,11,0.12)' : 'rgba(80,180,100,0.12)',
              iconBorder: pendingCount > 0 ? 'rgba(245,158,11,0.25)' : 'rgba(80,180,100,0.25)',
              valColor: pendingCount > 0 ? '#9a6010' : '#2d7a3a',
              gradient: pendingCount > 0 ? 'linear-gradient(135deg,rgba(245,158,11,0.06),rgba(255,248,225,0.4))' : 'linear-gradient(135deg,rgba(80,180,100,0.06),rgba(230,255,235,0.4))',
            },
            {
              label:'Next Payment Date', value: latestPending ? `${latestPending.month} 1` : 'Apr 1, 2024',
              sub:'Expected disbursement', icon:<CalendarToday sx={{ fontSize:'1.5rem', color:'#5060d0' }}/>,
              iconBg:'rgba(80,100,208,0.1)', iconBorder:'rgba(80,100,208,0.22)',
              valColor:'#3040b0', gradient:'linear-gradient(135deg,rgba(80,100,208,0.06),rgba(230,232,255,0.4))',
            },
          ].map((c,i)=>(
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={c.label}>
              <motion.div custom={i} variants={fadeUp} initial="hidden" animate="visible">
                <Card sx={{ ...G.card, background:`${c.gradient}`, border:'1px solid rgba(230,215,200,0.7)' }}>
                  <CardContent sx={{ p:2.5 }}>
                    <Box sx={{ display:'flex', alignItems:'center', justifyContent:'space-between', mb:1.8 }}>
                      <Box sx={{ width:46,height:46,borderRadius:'13px',background:c.iconBg,border:`1px solid ${c.iconBorder}`,display:'flex',alignItems:'center',justifyContent:'center' }}>
                        {c.icon}
                      </Box>
                      <Box sx={{ width:7,height:7,borderRadius:'50%',background:c.valColor,opacity:0.5 }}/>
                    </Box>
                    <Typography sx={{ fontSize:'0.75rem', fontWeight:700, color:G.muted, fontFamily:G.dmSans, textTransform:'uppercase', letterSpacing:'0.06em', mb:0.5 }}>{c.label}</Typography>
                    <Typography sx={{ fontSize:'1.45rem', fontWeight:900, color:c.valColor, fontFamily:G.dmSans, lineHeight:1.1, mb:0.4 }}>{c.value}</Typography>
                    <Typography sx={{ fontSize:'0.78rem', color:G.muted, fontFamily:G.dmSans }}>{c.sub}</Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        {/* ── PAYSLIP HISTORY TABLE ── */}
        <Card sx={{ ...G.card }}>
          <CardContent sx={{ p:0 }}>
            {/* Table header */}
            <Box sx={{ px:3, pt:3, pb:2, display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:`1px solid ${G.divider}` }}>
              <Box>
                <Typography fontWeight={800} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.05rem' }}>Payslip History</Typography>
                <Typography sx={{ fontSize:'0.8rem', color:G.muted, fontFamily:G.dmSans, mt:0.2 }}>{payslips.length} payslips · {paidCount} paid · {pendingCount} pending</Typography>
              </Box>
              <Box sx={{ display:'flex', alignItems:'center', gap:0.6, px:1.4, py:0.5, borderRadius:'20px', background:'rgba(249,115,22,0.06)', border:'1px solid rgba(249,115,22,0.16)' }}>
                <AttachMoney sx={{ fontSize:'0.9rem', color:'#ea580c' }}/>
                <Typography sx={{ fontSize:'0.78rem', fontWeight:700, color:'#ea580c', fontFamily:G.dmSans }}>₹{currentStipend.toLocaleString()} / mo</Typography>
              </Box>
            </Box>

            {/* Column headers */}
            <Box sx={{ display:'grid', gridTemplateColumns:'2fr 1.5fr 1.2fr 1.5fr', gap:0, px:3, py:1.3, background:'rgba(249,115,22,0.04)', borderBottom:`1px solid ${G.divider}` }}>
              {['Month','Stipend Amount','Status','Action'].map(h=>(
                <Typography key={h} sx={{ fontSize:'0.72rem', fontWeight:700, color:G.muted, fontFamily:G.dmSans, textTransform:'uppercase', letterSpacing:'0.07em' }}>{h}</Typography>
              ))}
            </Box>

            {/* Rows */}
            {payslips.map((p,i)=>(
              <motion.div key={p.id} custom={i} variants={fadeUp} initial="hidden" animate="visible">
                <Box sx={{
                  display:'grid', gridTemplateColumns:'2fr 1.5fr 1.2fr 1.5fr', gap:0,
                  px:3, py:2, alignItems:'center',
                  borderBottom: i < payslips.length-1 ? `1px solid ${G.divider}` : 'none',
                  transition:'background 0.15s',
                  '&:hover':{ background:'rgba(255,244,232,0.7)' },
                }}>
                  {/* Month */}
                  <Box sx={{ display:'flex', alignItems:'center', gap:1.5 }}>
                    <Box sx={{ width:38,height:38,borderRadius:'11px',background:'rgba(249,115,22,0.08)',border:'1px solid rgba(249,115,22,0.16)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                      <CalendarToday sx={{ fontSize:'1rem', color:'#ea580c' }}/>
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight:700, fontSize:'0.92rem', color:G.text, fontFamily:G.dmSans }}>{p.month} {p.year}</Typography>
                      <Typography sx={{ fontSize:'0.72rem', color:G.muted, fontFamily:G.dmSans }}>{p.status==='paid' ? `Paid on ${p.payDate}` : 'Awaiting payment'}</Typography>
                    </Box>
                  </Box>

                  {/* Amount */}
                  <Box>
                    <Typography sx={{ fontWeight:800, fontSize:'1rem', color:G.text, fontFamily:G.dmSans }}>₹{p.amount.toLocaleString()}</Typography>
                    <Typography sx={{ fontSize:'0.72rem', color:G.muted, fontFamily:G.dmSans }}>Net stipend</Typography>
                  </Box>

                  {/* Status */}
                  <Box>
                    <Box sx={{ display:'inline-flex', alignItems:'center', gap:0.5, px:1.2, py:0.4, borderRadius:'20px',
                      background: p.status==='paid' ? 'rgba(80,180,100,0.1)' : 'rgba(245,158,11,0.1)',
                      border:`1px solid ${p.status==='paid' ? 'rgba(80,180,100,0.3)' : 'rgba(245,158,11,0.3)'}` }}>
                      <Box sx={{ width:6,height:6,borderRadius:'50%',bgcolor: p.status==='paid' ? '#3a8a4a' : '#c87020' }}/>
                      <Typography sx={{ fontSize:'0.75rem', fontWeight:700, color: p.status==='paid' ? '#2d7a3a' : '#9a6010', fontFamily:G.dmSans }}>
                        {p.status==='paid' ? 'Paid' : 'Pending'}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Actions */}
                  <Box sx={{ display:'flex', gap:1 }}>
                    <Box onClick={()=>openPayslip(p)} sx={{
                      display:'flex', alignItems:'center', gap:0.5, px:1.4, py:0.6,
                      borderRadius:'9px', cursor:'pointer', border:'1px solid rgba(249,115,22,0.26)',
                      background:'rgba(249,115,22,0.06)', transition:'all 0.14s',
                      '&:hover':{ background:'rgba(249,115,22,0.12)', transform:'translateY(-1px)' },
                    }}>
                      <OpenInNew sx={{ fontSize:'0.82rem', color:'#ea580c' }}/>
                      <Typography sx={{ fontSize:'0.78rem', fontWeight:700, color:'#ea580c', fontFamily:G.dmSans }}>View</Typography>
                    </Box>
                    {p.status==='paid' && (
                      <Box sx={{
                        display:'flex', alignItems:'center', gap:0.5, px:1.4, py:0.6,
                        borderRadius:'9px', cursor:'pointer', border:'1px solid rgba(80,100,208,0.25)',
                        background:'rgba(80,100,208,0.07)', transition:'all 0.14s',
                        '&:hover':{ background:'rgba(80,100,208,0.14)', transform:'translateY(-1px)' },
                      }}>
                        <Download sx={{ fontSize:'0.82rem', color:'#3040b0' }}/>
                        <Typography sx={{ fontSize:'0.78rem', fontWeight:700, color:'#3040b0', fontFamily:G.dmSans }}>PDF</Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* ── PAYSLIP DETAIL PANEL (slide-in drawer style) ── */}
        <AnimatePresence>
          {payPanelOpen && selectedPayslip && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
                transition={{ duration:0.2 }}
                onClick={()=>setPayPanelOpen(false)}
                style={{ position:'fixed', inset:0, zIndex:1200, background:'rgba(30,10,0,0.45)', backdropFilter:'blur(4px)' }}
              />
              {/* Panel */}
              <motion.div
                initial={{ x:'100%', opacity:0 }} animate={{ x:0, opacity:1 }} exit={{ x:'100%', opacity:0 }}
                transition={{ type:'spring', stiffness:300, damping:32 }}
                style={{ position:'fixed', top:0, right:0, bottom:0, width:'min(560px,100vw)', zIndex:1300, overflowY:'auto' }}
              >
                <Box sx={{ background:'#fff', minHeight:'100%', display:'flex', flexDirection:'column', borderLeft:'1px solid rgba(230,210,190,0.7)', boxShadow:'-8px 0 40px rgba(150,70,20,0.12)' }}>
                  {/* Panel Header */}
                  <Box sx={{ background:'linear-gradient(135deg,#ea580c 0%,#f97316 60%,#f0a060 100%)', px:3.5, pt:3.5, pb:3, position:'relative', overflow:'hidden' }}>
                    <Box sx={{ position:'absolute', top:-20, right:-20, width:100, height:100, borderRadius:'50%', background:'rgba(255,255,255,0.08)' }}/>
                    <Box sx={{ position:'absolute', bottom:-30, left:-10, width:80, height:80, borderRadius:'50%', background:'rgba(255,255,255,0.05)' }}/>
                    <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', position:'relative', zIndex:1 }}>
                      <Box>
                        <Typography sx={{ fontSize:'0.72rem', fontWeight:700, color:'rgba(255,255,255,0.7)', fontFamily:G.dmSans, textTransform:'uppercase', letterSpacing:'0.1em', mb:0.5 }}>Payslip</Typography>
                        <Typography fontWeight={900} sx={{ color:'#fff', fontFamily:G.dmSans, fontSize:'1.5rem', lineHeight:1.2 }}>{selectedPayslip.month} {selectedPayslip.year}</Typography>
                        <Typography sx={{ fontSize:'0.88rem', color:'rgba(255,255,255,0.8)', fontFamily:G.dmSans, mt:0.5 }}>TechCorp Solutions Pvt. Ltd.</Typography>
                      </Box>
                      <Box sx={{ display:'flex', gap:1, alignItems:'center' }}>
                        {selectedPayslip.status==='paid' && (
                          <Box sx={{ display:'flex', alignItems:'center', gap:0.5, px:1.5, py:0.5, borderRadius:'20px', background:'rgba(255,255,255,0.2)', border:'1px solid rgba(255,255,255,0.35)' }}>
                            <CheckCircle sx={{ fontSize:'0.85rem', color:'#fff' }}/>
                            <Typography sx={{ fontSize:'0.75rem', fontWeight:700, color:'#fff', fontFamily:G.dmSans }}>Paid</Typography>
                          </Box>
                        )}
                        <IconButton onClick={()=>setPayPanelOpen(false)} sx={{ color:'rgba(255,255,255,0.85)', background:'rgba(255,255,255,0.15)', '&:hover':{ background:'rgba(255,255,255,0.25)' }, width:34, height:34 }}>
                          <Close fontSize="small"/>
                        </IconButton>
                      </Box>
                    </Box>
                  </Box>

                  {/* Panel Body */}
                  <Box sx={{ flex:1, p:3.5, display:'flex', flexDirection:'column', gap:3 }}>

                    {/* Intern Info */}
                    <Box sx={{ background:'rgba(249,115,22,0.04)', borderRadius:'14px', p:2.5, border:'1px solid rgba(249,115,22,0.15)' }}>
                      <Typography sx={{ fontSize:'0.7rem', fontWeight:800, color:G.muted, fontFamily:G.dmSans, textTransform:'uppercase', letterSpacing:'0.09em', mb:1.8 }}>Intern Details</Typography>
                      <Box sx={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:1.5 }}>
                        {[
                          { l:'Name',        v:`${profile.firstName || user?.firstName || user?.first_name || ''} ${profile.lastName || user?.lastName || user?.last_name || ''}` },
                          { l:'Intern ID',   v:user?.employeeId || user?.employee_id || '—' },
                          { l:'Department',  v:user?.department || user?.department_name || '—' },
                          { l:'Join Date',   v:(user as any)?.join_date ? new Date((user as any).join_date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '—' },
                        ].map(x=>(
                          <Box key={x.l}>
                            <Typography sx={{ fontSize:'0.7rem', fontWeight:700, color:G.muted, fontFamily:G.dmSans, textTransform:'uppercase', letterSpacing:'0.06em', mb:0.2 }}>{x.l}</Typography>
                            <Typography sx={{ fontSize:'0.88rem', fontWeight:700, color:G.text, fontFamily:G.dmSans }}>{x.v}</Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>

                    {/* Earnings */}
                    <Box sx={{ borderRadius:'14px', border:'1px solid rgba(80,180,100,0.25)', overflow:'hidden' }}>
                      <Box sx={{ background:'rgba(80,180,100,0.08)', px:2.5, py:1.5, display:'flex', alignItems:'center', gap:1 }}>
                        <Box sx={{ width:8,height:8,borderRadius:'50%',background:'#3a8a4a' }}/>
                        <Typography sx={{ fontWeight:800, fontSize:'0.88rem', color:'#2d7a3a', fontFamily:G.dmSans }}>Earnings</Typography>
                      </Box>
                      {[
                        { l:'Basic Stipend',      v: selectedPayslip.breakdown.basic },
                        { l:'Internet Allowance', v: selectedPayslip.breakdown.internet },
                        { l:'Food Allowance',     v: selectedPayslip.breakdown.food },
                      ].map((x,i,arr)=>(
                        <Box key={x.l} sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', px:2.5, py:1.4, borderBottom: i<arr.length-1 ? `1px solid rgba(80,180,100,0.1)` : 'none', '&:hover':{ background:'rgba(80,180,100,0.04)' } }}>
                          <Typography sx={RL}>{x.l}</Typography>
                          <Typography sx={{ ...RV, color:'#2d7a3a' }}>₹{x.v.toLocaleString()}</Typography>
                        </Box>
                      ))}
                      <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', px:2.5, py:1.4, background:'rgba(80,180,100,0.06)', borderTop:`1px solid rgba(80,180,100,0.2)` }}>
                        <Typography sx={{ fontSize:'0.88rem', fontWeight:800, color:'#2d7a3a', fontFamily:G.dmSans }}>Total Earnings</Typography>
                        <Typography sx={{ fontSize:'1rem', fontWeight:900, color:'#2d7a3a', fontFamily:G.dmSans }}>₹{(selectedPayslip.breakdown.basic+selectedPayslip.breakdown.internet+selectedPayslip.breakdown.food).toLocaleString()}</Typography>
                      </Box>
                    </Box>

                    {/* Deductions */}
                    <Box sx={{ borderRadius:'14px', border:'1px solid rgba(220,80,60,0.2)', overflow:'hidden' }}>
                      <Box sx={{ background:'rgba(220,80,60,0.07)', px:2.5, py:1.5, display:'flex', alignItems:'center', gap:1 }}>
                        <Box sx={{ width:8,height:8,borderRadius:'50%',background:'#c04040' }}/>
                        <Typography sx={{ fontWeight:800, fontSize:'0.88rem', color:'#a82020', fontFamily:G.dmSans }}>Deductions</Typography>
                      </Box>
                      {[
                        { l:'Tax / TDS',     v: selectedPayslip.breakdown.tds },
                        { l:'Late Penalty',  v: selectedPayslip.breakdown.latePenalty },
                      ].map((x,i,arr)=>(
                        <Box key={x.l} sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', px:2.5, py:1.4, borderBottom: i<arr.length-1 ? `1px solid rgba(220,80,60,0.08)` : 'none', '&:hover':{ background:'rgba(220,80,60,0.03)' } }}>
                          <Typography sx={RL}>{x.l}</Typography>
                          <Typography sx={{ ...RV, color: x.v > 0 ? '#a82020' : G.muted }}>
                            {x.v > 0 ? `- ₹${x.v.toLocaleString()}` : '₹0'}
                          </Typography>
                        </Box>
                      ))}
                      <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', px:2.5, py:1.4, background:'rgba(220,80,60,0.06)', borderTop:`1px solid rgba(220,80,60,0.15)` }}>
                        <Typography sx={{ fontSize:'0.88rem', fontWeight:800, color:'#a82020', fontFamily:G.dmSans }}>Total Deductions</Typography>
                        <Typography sx={{ fontSize:'1rem', fontWeight:900, color:'#a82020', fontFamily:G.dmSans }}>- ₹{(selectedPayslip.breakdown.tds+selectedPayslip.breakdown.latePenalty).toLocaleString()}</Typography>
                      </Box>
                    </Box>

                    {/* Net Stipend — highlighted */}
                    <Box sx={{ background:'linear-gradient(135deg,#ea580c,#f97316)', borderRadius:'16px', p:3, display:'flex', justifyContent:'space-between', alignItems:'center', boxShadow:'0 6px 24px rgba(200,90,40,0.25)' }}>
                      <Box>
                        <Typography sx={{ fontSize:'0.72rem', fontWeight:700, color:'rgba(255,255,255,0.75)', fontFamily:G.dmSans, textTransform:'uppercase', letterSpacing:'0.1em', mb:0.4 }}>Net Stipend Paid</Typography>
                        <Typography sx={{ fontSize:'0.88rem', color:'rgba(255,255,255,0.85)', fontFamily:G.dmSans }}>After all deductions</Typography>
                      </Box>
                      <Box sx={{ textAlign:'right' }}>
                        <Typography sx={{ fontSize:'2rem', fontWeight:900, color:'#fff', fontFamily:G.dmSans, lineHeight:1 }}>₹{selectedPayslip.amount.toLocaleString()}</Typography>
                        <Typography sx={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.75)', fontFamily:G.dmSans, mt:0.3 }}>
                          {selectedPayslip.status==='paid' ? '✓ Disbursed' : '⏳ Pending'}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Payment Details */}
                    {selectedPayslip.status==='paid' && (
                      <Box sx={{ background:'rgba(80,100,208,0.05)', borderRadius:'14px', border:'1px solid rgba(80,100,208,0.18)', p:2.5 }}>
                        <Box sx={{ display:'flex', alignItems:'center', gap:1, mb:1.8 }}>
                          <Business sx={{ fontSize:'1rem', color:'#3040b0' }}/>
                          <Typography sx={{ fontWeight:800, fontSize:'0.88rem', color:'#3040b0', fontFamily:G.dmSans }}>Payment Details</Typography>
                        </Box>
                        <Box sx={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:1.5 }}>
                          {[
                            { l:'Payment Mode',   v:selectedPayslip.payMode },
                            { l:'Bank Name',      v:selectedPayslip.bank },
                            { l:'Transaction ID', v:selectedPayslip.txnId },
                            { l:'Payment Date',   v:selectedPayslip.payDate },
                          ].map(x=>(
                            <Box key={x.l}>
                              <Typography sx={{ fontSize:'0.7rem', fontWeight:700, color:G.muted, fontFamily:G.dmSans, textTransform:'uppercase', letterSpacing:'0.06em', mb:0.2 }}>{x.l}</Typography>
                              <Typography sx={{ fontSize:'0.82rem', fontWeight:700, color:G.text, fontFamily:G.dmSans, wordBreak:'break-all' }}>{x.v}</Typography>
                            </Box>
                          ))}
                        </Box>
                      </Box>
                    )}

                    {/* Download button */}
                    {selectedPayslip.status==='paid' && (
                      <Box sx={{ display:'flex', gap:1.5 }}>
                        <Box sx={{
                          flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:1,
                          py:1.4, borderRadius:'12px', cursor:'pointer',
                          background:'linear-gradient(135deg,#3040b0,#5060d0)',
                          boxShadow:'0 4px 14px rgba(60,80,180,0.28)',
                          transition:'all 0.15s', '&:hover':{ opacity:0.9, transform:'translateY(-1px)' },
                        }}>
                          <Download sx={{ fontSize:'1.1rem', color:'#fff' }}/>
                          <Typography sx={{ fontWeight:700, color:'#fff', fontFamily:G.dmSans, fontSize:'0.92rem' }}>Download PDF</Typography>
                        </Box>
                        <Box onClick={()=>setPayPanelOpen(false)} sx={{
                          px:2.5, display:'flex', alignItems:'center', justifyContent:'center',
                          py:1.4, borderRadius:'12px', cursor:'pointer',
                          background:'rgba(200,180,160,0.15)', border:'1px solid rgba(200,180,160,0.3)',
                          transition:'all 0.15s', '&:hover':{ background:'rgba(200,180,160,0.25)' },
                        }}>
                          <Typography sx={{ fontWeight:600, color:G.muted, fontFamily:G.dmSans, fontSize:'0.92rem' }}>Close</Typography>
                        </Box>
                      </Box>
                    )}
                  </Box>
                </Box>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </Box>
    );
  };

  /* ── REIMBURSEMENTS (tab 12) ──────────────────────────────────────── */
  const renderReimbursements = () => {
    const total     = reimbursements.length;
    const pending   = reimbursements.filter(r => r.status === 'pending').length;
    const approved  = reimbursements.filter(r => r.status === 'approved').length;
    const rejected  = reimbursements.filter(r => r.status === 'rejected').length;
    const totalAmt  = reimbursements.filter(r => r.status === 'approved').reduce((s,r) => s + r.amount, 0);

    const handleSubmitClaim = async () => {
      if (!newReim.category || !newReim.amount || !newReim.date) return;
      setReimSubmitting(true);
      try {
        const res = await fetch(`${API}/api/reimbursements`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ category: newReim.category, amount: newReim.amount, expense_date: newReim.date, receipt_name: newReim.receipt || undefined }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) { alert(data?.message || 'Failed to submit claim.'); return; }
        const r = data.reimbursement;
        setReimbursements(prev => [{
          id: r.id, category: r.category, amount: parseFloat(r.amount),
          date: r.expense_date ? String(r.expense_date).split('T')[0] : newReim.date,
          status: 'pending', receipt: r.receipt_name || newReim.receipt || '—',
        }, ...prev]);
        setReimDialog(false);
        setNewReim({ category:'', amount:'', date:'', receipt:'' });
      } catch { alert('Network error — could not reach server.'); }
      finally { setReimSubmitting(false); }
    };

    const handleDeleteClaim = async (id: number) => {
      if (!window.confirm('Delete this pending claim?')) return;
      try {
        const res = await fetch(`${API}/api/reimbursements/${id}`, { method:'DELETE', headers: authHeaders() });
        if (res.ok) setReimbursements(prev => prev.filter(r => r.id !== id));
        else { const d = await res.json().catch(()=>null); alert(d?.message || 'Could not delete.'); }
      } catch { alert('Network error.'); }
    };

    return (
      <Box>
        {/* ── Summary Cards ── */}
        <Grid container spacing={2.5} sx={{ mb:3 }}>
          {[
            { label:'Total Claims',    value: total,                               color:'#ea580c', bg:'rgba(249,115,22,0.08)',  border:'rgba(249,115,22,0.20)'  },
            { label:'Pending',         value: pending,                             color:'#c87020', bg:'rgba(245,158,11,0.08)',  border:'rgba(245,158,11,0.22)'  },
            { label:'Approved',        value: approved,                            color:'#2d7a3a', bg:'rgba(80,180,100,0.08)', border:'rgba(80,180,100,0.22)'  },
            { label:'Approved Amount', value:`₹${totalAmt.toLocaleString()}`,      color:'#3040b0', bg:'rgba(80,100,208,0.07)', border:'rgba(80,100,208,0.20)'  },
          ].map((c,i) => (
            <Grid size={{ xs:6, sm:3 }} key={c.label}>
              <motion.div custom={i} variants={fadeUp} initial="hidden" animate="visible">
                <Card sx={{ ...G.card, background:c.bg, border:`1px solid ${c.border}` }}>
                  <CardContent sx={{ p:2.5,'&:last-child':{ pb:2.5 } }}>
                    <Typography sx={{ fontSize:'0.75rem', fontWeight:700, color:G.muted, fontFamily:G.dmSans, textTransform:'uppercase', letterSpacing:'0.06em', mb:0.5 }}>{c.label}</Typography>
                    <Typography sx={{ fontSize:'1.6rem', fontWeight:900, color:c.color, fontFamily:G.dmSans, lineHeight:1 }}>{c.value}</Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        {/* ── Claims Table Card ── */}
        <Card sx={{ ...G.card }}>
          <CardContent sx={{ p:0 }}>
            {/* Header */}
            <Box sx={{ px:3, pt:3, pb:2, display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:`1px solid ${G.divider}` }}>
              <Box>
                <Typography fontWeight={800} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.05rem' }}>Reimbursement Claims</Typography>
                <Typography sx={{ fontSize:'0.8rem', color:G.muted, fontFamily:G.dmSans, mt:0.2 }}>
                  {total} claims · {pending} pending · {approved} approved · {rejected} rejected
                </Typography>
              </Box>
              <Box onClick={() => setReimDialog(true)} sx={{ display:'flex', alignItems:'center', gap:0.8, px:2, py:0.9, borderRadius:'20px', cursor:'pointer', background:G.orange, boxShadow:'0 4px 14px rgba(249,115,22,0.28)', transition:'all 0.15s', '&:hover':{ opacity:0.9, transform:'translateY(-1px)' } }}>
                <Add sx={{ fontSize:'1rem', color:'#fff' }}/>
                <Typography sx={{ fontSize:'0.9rem', fontWeight:700, color:'#fff', fontFamily:G.dmSans }}>New Claim</Typography>
              </Box>
            </Box>

            {/* Loading */}
            {reimLoading && (
              <Box sx={{ p:4, textAlign:'center' }}>
                <Typography sx={{ color:G.muted, fontFamily:G.dmSans }}>Loading claims…</Typography>
              </Box>
            )}
            {/* Error */}
            {!reimLoading && reimError && (
              <Box sx={{ p:3, textAlign:'center' }}>
                <Typography sx={{ color:'#a82020', fontFamily:G.dmSans }}>{reimError}</Typography>
              </Box>
            )}
            {/* Empty */}
            {!reimLoading && !reimError && reimbursements.length === 0 && (
              <Box sx={{ p:5, textAlign:'center' }}>
                <ReceiptLong sx={{ fontSize:'2.5rem', color:'rgba(200,150,100,0.35)', mb:1.5 }}/>
                <Typography sx={{ fontWeight:700, color:G.text, fontFamily:G.dmSans, mb:0.5 }}>No claims yet</Typography>
                <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.9rem' }}>Submit your first reimbursement claim using the button above.</Typography>
              </Box>
            )}

            {/* Table */}
            {!reimLoading && reimbursements.length > 0 && (
              <Box sx={{ overflowX:'auto' }}>
                {/* Column headers */}
                <Box sx={{ display:'grid', gridTemplateColumns:'1.4fr 1fr 1fr 1.4fr 1.2fr 0.6fr', px:3, py:1.3, background:'rgba(249,115,22,0.04)', borderBottom:`1px solid ${G.divider}` }}>
                  {['Category','Amount','Date','Receipt','Status',''].map(h => (
                    <Typography key={h} sx={{ fontSize:'0.72rem', fontWeight:700, color:G.muted, fontFamily:G.dmSans, textTransform:'uppercase', letterSpacing:'0.07em' }}>{h}</Typography>
                  ))}
                </Box>
                {reimbursements.map((r,i) => (
                  <motion.div key={r.id} custom={i} variants={fadeUp} initial="hidden" animate="visible">
                    <Box sx={{ display:'grid', gridTemplateColumns:'1.4fr 1fr 1fr 1.4fr 1.2fr 0.6fr', px:3, py:2, alignItems:'center', borderBottom: i < reimbursements.length-1 ? `1px solid ${G.divider}` : 'none', transition:'background 0.15s', '&:hover':{ background:'rgba(255,244,232,0.7)' } }}>
                      {/* Category */}
                      <Box sx={{ display:'flex', alignItems:'center', gap:1.2 }}>
                        <Box sx={{ width:34, height:34, borderRadius:'10px', flexShrink:0, background:'rgba(249,115,22,0.08)', border:'1px solid rgba(249,115,22,0.16)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                          <ReceiptLong sx={{ fontSize:'1rem', color:'#ea580c' }}/>
                        </Box>
                        <Typography sx={{ fontWeight:600, fontSize:'0.92rem', color:G.text, fontFamily:G.dmSans }}>{r.category}</Typography>
                      </Box>
                      {/* Amount */}
                      <Typography sx={{ fontWeight:800, fontSize:'0.97rem', color:G.text, fontFamily:G.dmSans }}>₹{r.amount.toLocaleString()}</Typography>
                      {/* Date */}
                      <Typography sx={{ fontSize:'0.88rem', color:G.muted, fontFamily:G.dmSans }}>{r.date}</Typography>
                      {/* Receipt */}
                      <Typography sx={{ fontSize:'0.88rem', fontFamily:G.dmSans, color: r.receipt && r.receipt!=='—' ? '#ea580c' : G.muted, cursor: r.receipt && r.receipt!=='—' ? 'pointer' : 'default', textDecoration: r.receipt && r.receipt!=='—' ? 'underline' : 'none', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.receipt || '—'}</Typography>
                      {/* Status */}
                      <Box sx={{ display:'inline-flex', alignItems:'center', gap:0.5, px:1.2, py:0.4, borderRadius:'20px', width:'fit-content',
                        background: r.status==='approved' ? 'rgba(80,180,100,0.10)' : r.status==='rejected' ? 'rgba(220,80,60,0.09)' : 'rgba(245,158,11,0.10)',
                        border:`1px solid ${r.status==='approved' ? 'rgba(80,180,100,0.28)' : r.status==='rejected' ? 'rgba(220,80,60,0.24)' : 'rgba(245,158,11,0.26)'}` }}>
                        <Box sx={{ width:6, height:6, borderRadius:'50%', bgcolor: r.status==='approved' ? '#3a8a4a' : r.status==='rejected' ? '#a82020' : '#c87020' }}/>
                        <Typography sx={{ fontSize:'0.75rem', fontWeight:700, fontFamily:G.dmSans, textTransform:'capitalize', color: r.status==='approved' ? '#2d7a3a' : r.status==='rejected' ? '#a82020' : '#9a6010' }}>{r.status}</Typography>
                      </Box>
                      {/* Delete (pending only) */}
                      {r.status === 'pending' ? (
                        <Box onClick={() => handleDeleteClaim(r.id)} sx={{ display:'flex', alignItems:'center', justifyContent:'center', width:30, height:30, borderRadius:'8px', cursor:'pointer', background:'rgba(220,80,60,0.08)', border:'1px solid rgba(220,80,60,0.20)', transition:'all 0.14s', '&:hover':{ background:'rgba(220,80,60,0.18)' } }}>
                          <Close sx={{ fontSize:'0.9rem', color:'#a82020' }}/>
                        </Box>
                      ) : <Box/>}
                    </Box>
                  </motion.div>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>

        {/* ── New Claim Dialog ── */}
        <Dialog open={reimDialog} onClose={() => setReimDialog(false)} maxWidth="sm" fullWidth
          PaperProps={{ sx:{ ...G.card, background:'rgba(255,255,255,0.97)', backdropFilter:'blur(24px)', boxShadow:'0 24px 64px rgba(160,80,40,0.18)', overflow:'hidden' } }}>
          <Box sx={{ height:5, background:'linear-gradient(90deg,#f97316,#ea580c)' }}/>
          <DialogTitle sx={{ color:G.text, fontWeight:800, fontFamily:G.dmSans, fontSize:'1.15rem', pt:3, pb:1.5, borderBottom:'1px solid rgba(180,120,80,0.12)' }}>
            New Reimbursement Claim
            <IconButton onClick={() => setReimDialog(false)} sx={{ position:'absolute', right:8, top:8, color:G.muted }}><Close/></IconButton>
          </DialogTitle>
          <DialogContent sx={{ px:3, pt:2 }}>
            <Grid container spacing={2} sx={{ mt:0.5 }}>
              <Grid size={{ xs:12 }}>
                <FormControl fullWidth size="small" sx={G.fieldSx}>
                  <InputLabel>Category</InputLabel>
                  <Select value={newReim.category} label="Category" onChange={e => setNewReim({...newReim, category: e.target.value})}>
                    {['Travel','Food','Equipment','Accommodation','Other'].map(c => <MenuItem key={c} value={c} sx={{ fontFamily:G.dmSans }}>{c}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs:6 }}>
                <TextField fullWidth size="small" label="Amount (₹)" type="number" value={newReim.amount} onChange={e => setNewReim({...newReim, amount: e.target.value})} sx={G.fieldSx} inputProps={{ min:1 }}/>
              </Grid>
              <Grid size={{ xs:6 }}>
                <TextField fullWidth size="small" label="Expense Date" type="date" value={newReim.date} onChange={e => setNewReim({...newReim, date: e.target.value})} InputLabelProps={{ shrink:true }} sx={G.fieldSx}/>
              </Grid>
              <Grid size={{ xs:12 }}>
                <TextField fullWidth size="small" label="Receipt / File name (optional)" value={newReim.receipt} onChange={e => setNewReim({...newReim, receipt: e.target.value})} sx={G.fieldSx} placeholder="e.g. cab_receipt.pdf"/>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px:3, pb:3, pt:2, gap:1.5, borderTop:'1px solid rgba(180,120,80,0.12)' }}>
            <Button onClick={() => setReimDialog(false)} sx={{ color:G.muted, fontFamily:G.dmSans, borderRadius:'12px', textTransform:'none', fontWeight:600, border:'1px solid rgba(180,120,80,0.25)', '&:hover':{ borderColor:'#f97316', color:'#f97316', bgcolor:'rgba(249,115,22,0.05)' } }}>Cancel</Button>
            <Button variant="contained" disabled={!newReim.category || !newReim.amount || !newReim.date || reimSubmitting} onClick={handleSubmitClaim}
              sx={{ background:G.orange, borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, px:3, py:1.1, opacity: reimSubmitting ? 0.75 : 1, boxShadow:'0 4px 16px rgba(249,115,22,0.32)', '&:hover':{ background:'linear-gradient(135deg,#ea580c,#c2410c)', transform:'translateY(-1px)' } }}>
              {reimSubmitting ? 'Submitting…' : 'Submit Claim'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  };

  /* ── BENEFITS (tab 18) ──────────────────────────────────────────────────── */
  const renderBenefits = () => {
    const typeIcon: Record<string,string> = { Medical:'🏥', Insurance:'🛡️', Leave:'🌴', Allowance:'💰', Wellness:'💪' };
    const statusColor = (s:string) =>
      s==='Active'    ? { bg:'rgba(80,180,100,0.10)',  c:'#2d7a3a', border:'rgba(80,180,100,0.25)'  } :
      s==='Available' ? { bg:'rgba(249,115,22,0.08)', c:'#c2410c', border:'rgba(249,115,22,0.20)'  } :
      s==='Pending'   ? { bg:'rgba(245,158,11,0.10)', c:'#9a6010', border:'rgba(245,158,11,0.25)'  } :
                        { bg:'rgba(156,163,175,0.12)',c:'#4b5563', border:'rgba(156,163,175,0.25)' };

    const handleBenefitRequest = async () => {
      if (!newBenefitReq.benefit_type || !newBenefitReq.reason) return;
      setBenefitSubmitting(true);
      try {
        const res = await fetch(`${API}/api/benefits/request`, {
          method:'POST', headers: authHeaders(),
          body: JSON.stringify(newBenefitReq),
        });
        if (res.ok) {
          setBenefitReqDialog(false);
          setNewBenefitReq({ benefit_type:'', reason:'', urgency:'normal' });
          alert('Benefit request submitted successfully!');
        }
      } catch { alert('Network error.'); }
      finally { setBenefitSubmitting(false); }
    };

    return (
      <Box>
        <SectionHeader
          title="My Benefits"
          sub="Your enrolled benefits and available perks"
          action={<Btn label="Request Benefit" icon={<Add sx={{ fontSize:'1rem' }}/>} onClick={()=>setBenefitReqDialog(true)} variant="ghost"/>}
        />

        {benefits.length === 0 ? (
          <Card sx={{ ...G.card }}>
            <CardContent sx={{ p:5, textAlign:'center' }}>
              <Typography sx={{ color:G.muted, fontFamily:G.dmSans }}>No benefits found. Contact HR to enroll.</Typography>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={2.5}>
            {benefits.map((b, i) => {
              const sc = statusColor(b.status);
              return (
                <Grid size={{ xs:12, sm:6, md:4 }} key={b.id}>
                  <motion.div custom={i} variants={fadeUp} initial="hidden" animate="visible">
                    <Card sx={{ ...G.card }}>
                      <CardContent sx={{ p:3 }}>
                        <Box sx={{ display:'flex', alignItems:'center', gap:1.5, mb:2 }}>
                          <Box sx={{ width:48, height:48, borderRadius:'14px', background:'rgba(249,115,22,0.08)', border:'1px solid rgba(249,115,22,0.18)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem', flexShrink:0 }}>
                            {typeIcon[b.type] || '📋'}
                          </Box>
                          <Box sx={{ flex:1 }}>
                            <Typography sx={{ fontWeight:700, fontSize:'1rem', color:G.text, fontFamily:G.dmSans }}>{b.name}</Typography>
                            <Typography sx={{ fontSize:'0.88rem', color:G.muted, fontFamily:G.dmSans }}>{b.type}</Typography>
                          </Box>
                          <Box sx={{ px:1.2, py:0.4, borderRadius:'20px', background:sc.bg, border:`1px solid ${sc.border}` }}>
                            <Typography sx={{ fontSize:'0.78rem', fontWeight:700, color:sc.c, fontFamily:G.dmSans }}>{b.status}</Typography>
                          </Box>
                        </Box>
                        <Box sx={{ ...G.row, p:1.5, display:'flex', alignItems:'center', gap:1 }}>
                          <Typography sx={{ fontSize:'0.82rem', color:G.muted, fontFamily:G.dmSans }}>Coverage</Typography>
                          <Typography sx={{ fontSize:'0.97rem', fontWeight:800, color:G.text, fontFamily:G.dmSans, ml:'auto' }}>{b.coverage}</Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              );
            })}
          </Grid>
        )}

        {/* Request Benefit Dialog */}
        <Dialog open={benefitReqDialog} onClose={()=>setBenefitReqDialog(false)} maxWidth="sm" fullWidth
          PaperProps={{ sx:{ ...G.card, background:'rgba(255,255,255,0.97)', backdropFilter:'blur(24px)', overflow:'hidden' } }}>
          <Box sx={{ height:5, background:'linear-gradient(90deg,#f97316,#ea580c)' }}/>
          <DialogTitle sx={{ color:G.text, fontWeight:800, fontFamily:G.dmSans, fontSize:'1.15rem', pt:3, pb:1.5, borderBottom:'1px solid rgba(180,120,80,0.12)' }}>
            Request a Benefit
            <IconButton onClick={()=>setBenefitReqDialog(false)} sx={{ position:'absolute',right:8,top:8,color:G.muted }}><Close/></IconButton>
          </DialogTitle>
          <DialogContent sx={{ px:3, pt:2 }}>
            <Grid container spacing={2} sx={{ mt:0.5 }}>
              <Grid size={{ xs:12 }}>
                <FormControl fullWidth size="small" sx={G.fieldSx}>
                  <InputLabel>Benefit Type</InputLabel>
                  <Select value={newBenefitReq.benefit_type} label="Benefit Type"
                    onChange={e=>setNewBenefitReq({...newBenefitReq, benefit_type:e.target.value})}>
                    {['Health Insurance','Dental Insurance','Life Insurance','Gym Membership','Travel Allowance','Meal Allowance','Other'].map(t=>(
                      <MenuItem key={t} value={t} sx={{ fontFamily:G.dmSans }}>{t}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs:12 }}>
                <FormControl fullWidth size="small" sx={G.fieldSx}>
                  <InputLabel>Urgency</InputLabel>
                  <Select value={newBenefitReq.urgency} label="Urgency"
                    onChange={e=>setNewBenefitReq({...newBenefitReq, urgency:e.target.value})}>
                    {['low','normal','high','urgent'].map(u=>(
                      <MenuItem key={u} value={u} sx={{ fontFamily:G.dmSans }}>{u.charAt(0).toUpperCase()+u.slice(1)}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs:12 }}>
                <TextField fullWidth size="small" label="Reason" multiline rows={3}
                  value={newBenefitReq.reason} onChange={e=>setNewBenefitReq({...newBenefitReq, reason:e.target.value})}
                  placeholder="Explain why you need this benefit…" sx={G.fieldSx}/>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px:3, pb:3, pt:2, gap:1.5, borderTop:'1px solid rgba(180,120,80,0.12)' }}>
            <Button onClick={()=>setBenefitReqDialog(false)} sx={{ color:G.muted, fontFamily:G.dmSans, borderRadius:'12px', textTransform:'none', fontWeight:600, border:'1px solid rgba(180,120,80,0.25)' }}>Cancel</Button>
            <Button variant="contained" disabled={!newBenefitReq.benefit_type||!newBenefitReq.reason||benefitSubmitting}
              onClick={handleBenefitRequest}
              sx={{ background:G.orange, borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, px:3, py:1.1, boxShadow:'0 4px 16px rgba(249,115,22,0.32)' }}>
              {benefitSubmitting ? 'Submitting…' : 'Submit Request'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  };

  /* ── TRAVEL REQUESTS (tab 17) ─────────────────────────────────────────── */
  const renderTravelRequests = () => {
    const statusColor = (s:string) => s==='approved'?{bg:'rgba(80,180,100,0.10)',c:'#2d7a3a',dot:'#3a8a4a'} : s==='rejected'?{bg:'rgba(220,80,60,0.09)',c:'#a82020',dot:'#a82020'}:{bg:'rgba(245,158,11,0.10)',c:'#9a6010',dot:'#c87020'};
    const handleSubmitTravel = async () => {
      if (!newTravel.purpose||!newTravel.destination||!newTravel.travelDate||!newTravel.returnDate) return;
      setTravelSubmitting(true);
      try {
        const res = await fetch(`${API}/api/travel-requests`, { method:'POST', headers:authHeaders(),
          body: JSON.stringify({ purpose:newTravel.purpose, destination:newTravel.destination, travel_date:newTravel.travelDate, return_date:newTravel.returnDate, mode:newTravel.mode, estimated_cost:newTravel.estimatedCost||0, advance_needed:newTravel.advanceNeeded||0 }) });
        const data = await res.json().catch(()=>null);
        if (!res.ok) { alert(data?.message||'Failed'); return; }
        const t = data.travel_request;
        setTravelRequests(prev=>[{ id:t.id, purpose:t.purpose, destination:t.destination, travelDate:String(t.travel_date).split('T')[0], returnDate:String(t.return_date).split('T')[0], mode:t.mode||'Flight', estimatedCost:parseFloat(t.estimated_cost)||0, advanceNeeded:parseFloat(t.advance_needed)||0, status:'pending', submittedOn:String(t.created_at||'').split('T')[0] }, ...prev]);
        setTravelDialog(false); setNewTravel({ purpose:'', destination:'', travelDate:'', returnDate:'', mode:'Flight', estimatedCost:'', advanceNeeded:'' });
      } catch { alert('Network error.'); }
      finally { setTravelSubmitting(false); }
    };
    return (
      <Box>
        <Box sx={{ display:'flex', justifyContent:'flex-end', mb:2 }}>
          <Btn label="New Request" icon={<Add sx={{ fontSize:'1rem' }}/>} onClick={()=>setTravelDialog(true)} variant="ghost"/>
        </Box>
        {travelRequests.length === 0 ? (
          <Card sx={{ ...G.card }}><CardContent sx={{ p:5, textAlign:'center' }}>
            <Typography sx={{ color:G.muted, fontFamily:G.dmSans }}>No travel requests yet. Click "New Request" to submit one.</Typography>
          </CardContent></Card>
        ) : travelRequests.map((t,i)=>{
          const sc = statusColor(t.status);
          return (
            <motion.div key={t.id} custom={i} variants={fadeUp} initial="hidden" animate="visible">
              <Card sx={{ ...G.card, mb:2 }}><CardContent sx={{ p:3 }}>
                <Box sx={{ display:'flex', alignItems:'flex-start', gap:2 }}>
                  <Box sx={{ width:44,height:44,borderRadius:'12px',background:'rgba(249,115,22,0.08)',border:'1px solid rgba(249,115,22,0.18)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                    <Schedule sx={{ color:'#ea580c', fontSize:'1.3rem' }}/>
                  </Box>
                  <Box sx={{ flex:1 }}>
                    <Typography sx={{ fontWeight:700, fontSize:'1rem', color:G.text, fontFamily:G.dmSans }}>{t.destination}</Typography>
                    <Typography sx={{ fontSize:'0.87rem', color:G.muted, fontFamily:G.dmSans, mt:0.2 }}>{t.purpose}</Typography>
                    <Box sx={{ display:'flex', gap:2, mt:1, flexWrap:'wrap' }}>
                      <Typography sx={{ fontSize:'0.85rem', color:G.muted, fontFamily:G.dmSans }}>✈ {t.mode}</Typography>
                      <Typography sx={{ fontSize:'0.85rem', color:G.muted, fontFamily:G.dmSans }}>📅 {t.travelDate} → {t.returnDate}</Typography>
                      {t.estimatedCost>0&&<Typography sx={{ fontSize:'0.85rem', color:G.muted, fontFamily:G.dmSans }}>💰 ₹{t.estimatedCost.toLocaleString()} est.</Typography>}
                    </Box>
                  </Box>
                  <Box sx={{ display:'inline-flex',alignItems:'center',gap:0.5,px:1.2,py:0.4,borderRadius:'20px',background:sc.bg,border:`1px solid ${sc.dot}44`,flexShrink:0 }}>
                    <Box sx={{ width:6,height:6,borderRadius:'50%',bgcolor:sc.dot }}/>
                    <Typography sx={{ fontSize:'0.75rem',fontWeight:700,fontFamily:G.dmSans,textTransform:'capitalize',color:sc.c }}>{t.status}</Typography>
                  </Box>
                </Box>
              </CardContent></Card>
            </motion.div>
          );
        })}

        <Dialog open={travelDialog} onClose={()=>setTravelDialog(false)} maxWidth="sm" fullWidth
          PaperProps={{ sx:{ ...G.card,background:'rgba(255,255,255,0.97)',backdropFilter:'blur(24px)',boxShadow:'0 24px 64px rgba(160,80,40,0.18)',overflow:'hidden' } }}>
          <Box sx={{ height:5,background:'linear-gradient(90deg,#f97316,#ea580c)' }}/>
          <DialogTitle sx={{ color:G.text,fontWeight:800,fontFamily:G.dmSans,fontSize:'1.15rem',pt:3,pb:1.5,borderBottom:'1px solid rgba(180,120,80,0.12)' }}>
            New Travel Request <IconButton onClick={()=>setTravelDialog(false)} sx={{ position:'absolute',right:8,top:8,color:G.muted }}><Close/></IconButton>
          </DialogTitle>
          <DialogContent sx={{ px:3,pt:2 }}>
            <Grid container spacing={2} sx={{ mt:0.5 }}>
              <Grid size={{ xs:12 }}><TextField fullWidth size="small" label="Purpose of Travel" value={newTravel.purpose} onChange={e=>setNewTravel({...newTravel,purpose:e.target.value})} sx={G.fieldSx}/></Grid>
              <Grid size={{ xs:12 }}><TextField fullWidth size="small" label="Destination" value={newTravel.destination} onChange={e=>setNewTravel({...newTravel,destination:e.target.value})} sx={G.fieldSx}/></Grid>
              <Grid size={{ xs:6 }}><TextField fullWidth size="small" label="Travel Date" type="date" value={newTravel.travelDate} onChange={e=>setNewTravel({...newTravel,travelDate:e.target.value})} InputLabelProps={{ shrink:true }} sx={G.fieldSx}/></Grid>
              <Grid size={{ xs:6 }}><TextField fullWidth size="small" label="Return Date" type="date" value={newTravel.returnDate} onChange={e=>setNewTravel({...newTravel,returnDate:e.target.value})} InputLabelProps={{ shrink:true }} sx={G.fieldSx}/></Grid>
              <Grid size={{ xs:6 }}>
                <FormControl fullWidth size="small" sx={G.fieldSx}><InputLabel>Mode</InputLabel>
                  <Select value={newTravel.mode} label="Mode" onChange={e=>setNewTravel({...newTravel,mode:e.target.value})}>
                    {['Flight','Train','Bus','Car','Other'].map(m=><MenuItem key={m} value={m} sx={{ fontFamily:G.dmSans }}>{m}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs:6 }}><TextField fullWidth size="small" label="Estimated Cost (₹)" type="number" value={newTravel.estimatedCost} onChange={e=>setNewTravel({...newTravel,estimatedCost:e.target.value})} sx={G.fieldSx}/></Grid>
              <Grid size={{ xs:12 }}><TextField fullWidth size="small" label="Advance Needed (₹)" type="number" value={newTravel.advanceNeeded} onChange={e=>setNewTravel({...newTravel,advanceNeeded:e.target.value})} sx={G.fieldSx}/></Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px:3,pb:3,pt:2,gap:1.5,borderTop:'1px solid rgba(180,120,80,0.12)' }}>
            <Button onClick={()=>setTravelDialog(false)} sx={{ color:G.muted,fontFamily:G.dmSans,borderRadius:'12px',textTransform:'none',fontWeight:600,border:'1px solid rgba(180,120,80,0.25)','&:hover':{ borderColor:'#f97316',color:'#f97316' } }}>Cancel</Button>
            <Button variant="contained" disabled={!newTravel.purpose||!newTravel.destination||!newTravel.travelDate||!newTravel.returnDate||travelSubmitting} onClick={handleSubmitTravel}
              sx={{ background:G.orange,borderRadius:'12px',fontWeight:700,textTransform:'none',fontFamily:G.dmSans,px:3,py:1.1,boxShadow:'0 4px 16px rgba(249,115,22,0.32)','&:hover':{ background:'linear-gradient(135deg,#ea580c,#c2410c)' } }}>
              {travelSubmitting?'Submitting…':'Submit Request'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  };

  /* ── LOANS & REIMBURSEMENTS (tab 12) ─────────────────────────────────── */
  const renderLoansReimbursements = () => {
    const TABS = ['Loans','Reimbursements'];
    const statusColor = (s:string) => s==='approved'?{bg:'rgba(80,180,100,0.10)',c:'#2d7a3a',dot:'#3a8a4a'} : s==='rejected'?{bg:'rgba(220,80,60,0.09)',c:'#a82020',dot:'#a82020'}:{bg:'rgba(245,158,11,0.10)',c:'#9a6010',dot:'#c87020'};

    const handleSubmitLoan = async () => {
      if (!newLoan.loanType||!newLoan.amount||!newLoan.purpose) return;
      setLoanSubmitting(true);
      try {
        const res = await fetch(`${API}/api/loan-requests`, { method:'POST', headers:authHeaders(),
          body: JSON.stringify({ loan_type:newLoan.loanType, amount:newLoan.amount, tenure_months:newLoan.tenureMonths, purpose:newLoan.purpose }) });
        const data = await res.json().catch(()=>null);
        if (!res.ok) { alert(data?.message||'Failed'); return; }
        const l = data.loan_request;
        setLoanRequests(prev=>[{ id:l.id, loanType:l.loan_type, amount:parseFloat(l.amount), tenureMonths:l.tenure_months||12, purpose:l.purpose, status:'pending', emiAmount:l.emi_amount?parseFloat(l.emi_amount):null, disbursedDate:null, submittedOn:String(l.created_at||'').split('T')[0] },...prev]);
        setLoanDialog(false); setNewLoan({ loanType:'Personal', amount:'', tenureMonths:'12', purpose:'' });
      } catch { alert('Network error.'); }
      finally { setLoanSubmitting(false); }
    };

    const handleSubmitClaim = async () => {
      if (!newReim.category || !newReim.amount || !newReim.date) return;
      setReimSubmitting(true);
      try {
        const res = await fetch(`${API}/api/reimbursements`, { method:'POST', headers:authHeaders(),
          body: JSON.stringify({ category:newReim.category, amount:newReim.amount, expense_date:newReim.date, receipt_name:newReim.receipt||undefined }) });
        const data = await res.json().catch(()=>null);
        if (!res.ok) { alert(data?.message||'Failed'); return; }
        const r = data.reimbursement;
        setReimbursements(prev=>[{ id:r.id,category:r.category,amount:parseFloat(r.amount),date:r.expense_date?String(r.expense_date).split('T')[0]:newReim.date,status:'pending',receipt:r.receipt_name||newReim.receipt||'—' },...prev]);
        setReimDialog(false); setNewReim({ category:'', amount:'', date:'', receipt:'' });
      } catch { alert('Network error.'); }
      finally { setReimSubmitting(false); }
    };

    const handleDeleteClaim = async (id:number) => {
      if (!window.confirm('Delete this pending claim?')) return;
      try { const res=await fetch(`${API}/api/reimbursements/${id}`,{method:'DELETE',headers:authHeaders()}); if(res.ok) setReimbursements(p=>p.filter(r=>r.id!==id)); } catch{}
    };

    return (
      <Box>
        <Box sx={{ display:'flex', gap:1, mb:3, flexWrap:'wrap', alignItems:'center' }}>
          {TABS.map((t,i)=>(
            <motion.div key={t} whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}>
              <Box onClick={()=>setLoansSubTab(i)} sx={{ px:2.5,py:0.9,borderRadius:'20px',cursor:'pointer',fontSize:'1rem',fontWeight:loansSubTab===i?700:500,fontFamily:G.dmSans,color:loansSubTab===i?'#fff':G.muted,background:loansSubTab===i?G.orange:'rgba(255,255,255,0.50)',border:loansSubTab===i?'none':'1px solid rgba(180,120,80,0.20)',boxShadow:loansSubTab===i?'0 3px 10px rgba(249,115,22,0.26)':'none',transition:'all 0.18s' }}>{t}</Box>
            </motion.div>
          ))}
          <Box sx={{ ml:'auto' }}>
            {loansSubTab===0 ? <Btn label="Apply for Loan" icon={<Add sx={{ fontSize:'1rem' }}/>} onClick={()=>setLoanDialog(true)} variant="ghost"/> : <Btn label="New Claim" icon={<Add sx={{ fontSize:'1rem' }}/>} onClick={()=>setReimDialog(true)} variant="ghost"/>}
          </Box>
        </Box>

        <AnimatePresence mode="wait">
          <motion.div key={loansSubTab} initial={{ opacity:0,y:10 }} animate={{ opacity:1,y:0 }} exit={{ opacity:0,y:-8 }} transition={{ duration:0.22 }}>

            {/* ══ LOANS ══ */}
            {loansSubTab===0 && (
              <Box>
                {loanRequests.length===0 ? (
                  <Card sx={{ ...G.card }}><CardContent sx={{ p:5,textAlign:'center' }}>
                    <Typography sx={{ color:G.muted,fontFamily:G.dmSans }}>No loan requests yet. Click "Apply for Loan" to submit.</Typography>
                  </CardContent></Card>
                ) : loanRequests.map((l,i)=>{
                  const sc=statusColor(l.status);
                  return (
                    <motion.div key={l.id} custom={i} variants={fadeUp} initial="hidden" animate="visible">
                      <Card sx={{ ...G.card,mb:2 }}><CardContent sx={{ p:3 }}>
                        <Box sx={{ display:'flex',alignItems:'flex-start',gap:2 }}>
                          <Box sx={{ width:44,height:44,borderRadius:'12px',background:'rgba(249,115,22,0.08)',border:'1px solid rgba(249,115,22,0.18)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                            <AttachMoney sx={{ color:'#ea580c',fontSize:'1.3rem' }}/>
                          </Box>
                          <Box sx={{ flex:1 }}>
                            <Typography sx={{ fontWeight:700,fontSize:'1rem',color:G.text,fontFamily:G.dmSans }}>{l.loanType} Loan — ₹{l.amount.toLocaleString()}</Typography>
                            <Typography sx={{ fontSize:'0.87rem',color:G.muted,fontFamily:G.dmSans,mt:0.2 }}>{l.purpose}</Typography>
                            <Box sx={{ display:'flex',gap:2,mt:1,flexWrap:'wrap' }}>
                              <Typography sx={{ fontSize:'0.85rem',color:G.muted,fontFamily:G.dmSans }}>📅 {l.tenureMonths} months</Typography>
                              {l.emiAmount&&<Typography sx={{ fontSize:'0.85rem',color:G.muted,fontFamily:G.dmSans }}>EMI: ₹{l.emiAmount.toLocaleString()}/mo</Typography>}
                              {l.disbursedDate&&<Typography sx={{ fontSize:'0.85rem',color:'#2d7a3a',fontFamily:G.dmSans }}>Disbursed: {l.disbursedDate}</Typography>}
                            </Box>
                          </Box>
                          <Box sx={{ display:'inline-flex',alignItems:'center',gap:0.5,px:1.2,py:0.4,borderRadius:'20px',background:sc.bg,border:`1px solid ${sc.dot}44`,flexShrink:0 }}>
                            <Box sx={{ width:6,height:6,borderRadius:'50%',bgcolor:sc.dot }}/>
                            <Typography sx={{ fontSize:'0.75rem',fontWeight:700,fontFamily:G.dmSans,textTransform:'capitalize',color:sc.c }}>{l.status}</Typography>
                          </Box>
                        </Box>
                      </CardContent></Card>
                    </motion.div>
                  );
                })}
              </Box>
            )}

            {/* ══ REIMBURSEMENTS ══ */}
            {loansSubTab===1 && (
              <Box>
                <Grid container spacing={2} sx={{ mb:3 }}>
                  {[
                    { label:'Total',   value:reimbursements.length,                                    color:'#ea580c' },
                    { label:'Pending', value:reimbursements.filter(r=>r.status==='pending').length,    color:'#c87020' },
                    { label:'Approved',value:reimbursements.filter(r=>r.status==='approved').length,   color:'#2d7a3a' },
                    { label:'Amount',  value:`₹${reimbursements.filter(r=>r.status==='approved').reduce((s,r)=>s+r.amount,0).toLocaleString()}`, color:'#3040b0' },
                  ].map((x,i)=>(
                    <Grid size={{ xs:6, sm:3 }} key={x.label}>
                      <Box sx={{ ...G.row,p:2,textAlign:'center' }}>
                        <Typography sx={{ fontSize:'1.4rem',fontWeight:800,color:x.color,fontFamily:G.dmSans }}>{x.value}</Typography>
                        <Typography sx={{ fontSize:'0.82rem',color:G.muted,fontFamily:G.dmSans }}>{x.label}</Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
                {reimLoading && <Typography sx={{ color:G.muted,fontFamily:G.dmSans,p:2 }}>Loading…</Typography>}
                {reimError && <Typography sx={{ color:'#b91c1c',fontFamily:G.dmSans,p:2 }}>{reimError}</Typography>}
                {!reimLoading && reimbursements.length===0 && <Card sx={{ ...G.card }}><CardContent sx={{ p:5,textAlign:'center' }}><Typography sx={{ color:G.muted,fontFamily:G.dmSans }}>No reimbursement claims yet.</Typography></CardContent></Card>}
                {!reimLoading && reimbursements.map((r,i)=>{
                  const sc=statusColor(r.status);
                  return (
                    <motion.div key={r.id} custom={i} variants={fadeUp} initial="hidden" animate="visible">
                      <Box sx={{ ...G.row,mb:1.5,px:3,py:2,display:'grid',gridTemplateColumns:'1.4fr 1fr 1fr 1.4fr 1.2fr 0.6fr',alignItems:'center',transition:'background 0.15s','&:hover':{ background:'rgba(255,244,232,0.7)' } }}>
                        <Box sx={{ display:'flex',alignItems:'center',gap:1 }}>
                          <ReceiptLong sx={{ fontSize:'1rem',color:'#ea580c',flexShrink:0 }}/>
                          <Typography sx={{ fontWeight:600,fontSize:'0.92rem',color:G.text,fontFamily:G.dmSans }}>{r.category}</Typography>
                        </Box>
                        <Typography sx={{ fontWeight:800,fontSize:'0.97rem',color:G.text,fontFamily:G.dmSans }}>₹{r.amount.toLocaleString()}</Typography>
                        <Typography sx={{ fontSize:'0.88rem',color:G.muted,fontFamily:G.dmSans }}>{r.date}</Typography>
                        <Typography sx={{ fontSize:'0.88rem',fontFamily:G.dmSans,color:r.receipt&&r.receipt!=='—'?'#ea580c':G.muted,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{r.receipt||'—'}</Typography>
                        <Box sx={{ display:'inline-flex',alignItems:'center',gap:0.5,px:1.2,py:0.4,borderRadius:'20px',width:'fit-content',background:sc.bg,border:`1px solid ${sc.dot}44` }}>
                          <Box sx={{ width:6,height:6,borderRadius:'50%',bgcolor:sc.dot }}/>
                          <Typography sx={{ fontSize:'0.75rem',fontWeight:700,fontFamily:G.dmSans,textTransform:'capitalize',color:sc.c }}>{r.status}</Typography>
                        </Box>
                        {r.status==='pending' ? (
                          <Box onClick={()=>handleDeleteClaim(r.id)} sx={{ display:'flex',alignItems:'center',justifyContent:'center',width:30,height:30,borderRadius:'8px',cursor:'pointer',background:'rgba(220,80,60,0.08)',border:'1px solid rgba(220,80,60,0.20)','&:hover':{ background:'rgba(220,80,60,0.18)' } }}>
                            <Close sx={{ fontSize:'0.9rem',color:'#a82020' }}/>
                          </Box>
                        ) : <Box/>}
                      </Box>
                    </motion.div>
                  );
                })}
              </Box>
            )}
          </motion.div>
        </AnimatePresence>

        {/* ── Loan Dialog ── */}
        <Dialog open={loanDialog} onClose={()=>setLoanDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx:{ ...G.card,background:'rgba(255,255,255,0.97)',backdropFilter:'blur(24px)',boxShadow:'0 24px 64px rgba(160,80,40,0.18)',overflow:'hidden' } }}>
          <Box sx={{ height:5,background:'linear-gradient(90deg,#f97316,#ea580c)' }}/>
          <DialogTitle sx={{ color:G.text,fontWeight:800,fontFamily:G.dmSans,fontSize:'1.15rem',pt:3,pb:1.5,borderBottom:'1px solid rgba(180,120,80,0.12)' }}>
            Apply for Loan <IconButton onClick={()=>setLoanDialog(false)} sx={{ position:'absolute',right:8,top:8,color:G.muted }}><Close/></IconButton>
          </DialogTitle>
          <DialogContent sx={{ px:3,pt:2 }}>
            <Grid container spacing={2} sx={{ mt:0.5 }}>
              <Grid size={{ xs:12 }}>
                <FormControl fullWidth size="small" sx={G.fieldSx}><InputLabel>Loan Type</InputLabel>
                  <Select value={newLoan.loanType} label="Loan Type" onChange={e=>setNewLoan({...newLoan,loanType:e.target.value})}>
                    {['Personal','Emergency','Equipment','Education','Other'].map(t=><MenuItem key={t} value={t} sx={{ fontFamily:G.dmSans }}>{t}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs:6 }}><TextField fullWidth size="small" label="Amount (₹)" type="number" value={newLoan.amount} onChange={e=>setNewLoan({...newLoan,amount:e.target.value})} sx={G.fieldSx}/></Grid>
              <Grid size={{ xs:6 }}><TextField fullWidth size="small" label="Tenure (months)" type="number" value={newLoan.tenureMonths} onChange={e=>setNewLoan({...newLoan,tenureMonths:e.target.value})} sx={G.fieldSx}/></Grid>
              <Grid size={{ xs:12 }}><TextField fullWidth size="small" label="Purpose" multiline rows={3} value={newLoan.purpose} onChange={e=>setNewLoan({...newLoan,purpose:e.target.value})} sx={G.fieldSx}/></Grid>
              {newLoan.amount && newLoan.tenureMonths && (
                <Grid size={{ xs:12 }}>
                  <Box sx={{ p:1.5,borderRadius:'10px',background:'rgba(249,115,22,0.06)',border:'1px solid rgba(249,115,22,0.16)' }}>
                    <Typography sx={{ fontSize:'0.92rem',color:'#ea580c',fontFamily:G.dmSans,fontWeight:600 }}>
                      Estimated EMI: ₹{Math.round(parseFloat(newLoan.amount||'0')/parseInt(newLoan.tenureMonths||'12')).toLocaleString()}/month
                    </Typography>
                  </Box>
                </Grid>
              )}
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px:3,pb:3,pt:2,gap:1.5,borderTop:'1px solid rgba(180,120,80,0.12)' }}>
            <Button onClick={()=>setLoanDialog(false)} sx={{ color:G.muted,fontFamily:G.dmSans,borderRadius:'12px',textTransform:'none',fontWeight:600,border:'1px solid rgba(180,120,80,0.25)','&:hover':{ borderColor:'#f97316',color:'#f97316' } }}>Cancel</Button>
            <Button variant="contained" disabled={!newLoan.loanType||!newLoan.amount||!newLoan.purpose||loanSubmitting} onClick={handleSubmitLoan}
              sx={{ background:G.orange,borderRadius:'12px',fontWeight:700,textTransform:'none',fontFamily:G.dmSans,px:3,py:1.1,boxShadow:'0 4px 16px rgba(249,115,22,0.32)','&:hover':{ background:'linear-gradient(135deg,#ea580c,#c2410c)' } }}>
              {loanSubmitting?'Submitting…':'Apply'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ── Reimbursement Dialog ── */}
        <Dialog open={reimDialog} onClose={()=>setReimDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx:{ ...G.card,background:'rgba(255,255,255,0.97)',backdropFilter:'blur(24px)',boxShadow:'0 24px 64px rgba(160,80,40,0.18)',overflow:'hidden' } }}>
          <Box sx={{ height:5,background:'linear-gradient(90deg,#f97316,#ea580c)' }}/>
          <DialogTitle sx={{ color:G.text,fontWeight:800,fontFamily:G.dmSans,fontSize:'1.15rem',pt:3,pb:1.5,borderBottom:'1px solid rgba(180,120,80,0.12)' }}>
            New Reimbursement Claim <IconButton onClick={()=>setReimDialog(false)} sx={{ position:'absolute',right:8,top:8,color:G.muted }}><Close/></IconButton>
          </DialogTitle>
          <DialogContent sx={{ px:3,pt:2 }}>
            <Grid container spacing={2} sx={{ mt:0.5 }}>
              <Grid size={{ xs:12 }}>
                <FormControl fullWidth size="small" sx={G.fieldSx}><InputLabel>Category</InputLabel>
                  <Select value={newReim.category} label="Category" onChange={e=>setNewReim({...newReim,category:e.target.value})}>
                    {['Travel','Food','Equipment','Accommodation','Other'].map(c=><MenuItem key={c} value={c} sx={{ fontFamily:G.dmSans }}>{c}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs:6 }}><TextField fullWidth size="small" label="Amount (₹)" type="number" value={newReim.amount} onChange={e=>setNewReim({...newReim,amount:e.target.value})} sx={G.fieldSx}/></Grid>
              <Grid size={{ xs:6 }}><TextField fullWidth size="small" label="Expense Date" type="date" value={newReim.date} onChange={e=>setNewReim({...newReim,date:e.target.value})} InputLabelProps={{ shrink:true }} sx={G.fieldSx}/></Grid>
              <Grid size={{ xs:12 }}><TextField fullWidth size="small" label="Receipt name (optional)" value={newReim.receipt} onChange={e=>setNewReim({...newReim,receipt:e.target.value})} sx={G.fieldSx}/></Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px:3,pb:3,pt:2,gap:1.5,borderTop:'1px solid rgba(180,120,80,0.12)' }}>
            <Button onClick={()=>setReimDialog(false)} sx={{ color:G.muted,fontFamily:G.dmSans,borderRadius:'12px',textTransform:'none',fontWeight:600,border:'1px solid rgba(180,120,80,0.25)','&:hover':{ borderColor:'#f97316',color:'#f97316' } }}>Cancel</Button>
            <Button variant="contained" disabled={!newReim.category||!newReim.amount||!newReim.date||reimSubmitting} onClick={handleSubmitClaim}
              sx={{ background:G.orange,borderRadius:'12px',fontWeight:700,textTransform:'none',fontFamily:G.dmSans,px:3,py:1.1,boxShadow:'0 4px 16px rgba(249,115,22,0.32)','&:hover':{ background:'linear-gradient(135deg,#ea580c,#c2410c)' } }}>
              {reimSubmitting?'Submitting…':'Submit Claim'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  };

  /* ── ORGANIZATION CHART (tab 13) ────────────────────────────────────── */
  const renderOrgChart = () => {
    const SUB = ['Org Chart','My Mentor','Department'];

    // Build people array from DB data
    const COLORS = ['#ea580c','#d4845a','#d4a060','#6080d0','#5ab468','#c8906a','#9090b0'];
    const people = orgMembers.map((m: any, idx: number) => ({
      id:         m.id,
      name:       `${m.first_name} ${m.last_name}`,
      role:       m.position || m.role || '',
      dept:       m.department_name || '',
      email:      m.email || '',
      phone:      m.phone || '—',
      level:      m.role === 'admin' || m.role === 'manager' ? (m.reporting_manager_id ? 1 : 0)
                : m.role === 'employee' ? 1 : 2,
      color:      m.org_color || COLORS[idx % COLORS.length],
      reports:    orgMembers.filter((x: any) => x.reporting_manager_id === m.id).length,
      reportsTo:  m.reporting_manager_id
                    ? (() => { const mgr = orgMembers.find((x: any) => x.id === m.reporting_manager_id); return mgr ? `${mgr.first_name} ${mgr.last_name}` : undefined; })()
                    : undefined,
      isMe:       m.id === orgMyId,
      isMyMentor: !!m.is_mentor && m.mentor_for === orgMyId,
    }));

    const myMentor = people.find(p => p.isMyMentor) || people.find(p => p.level === 1 && !people.find(me => me.isMe && me.reportsTo !== p.name));
    const myDept   = people.find(p => p.isMe)?.dept || '';

    const OrgNode = ({ p, size=60 }: { p:any; size?:number }) => (
      <motion.div whileHover={{ scale:1.05 }} whileTap={{ scale:0.97 }} transition={{ type:'spring', stiffness:300 }}>
        <Box onClick={()=>setSelectedPerson(selectedPerson?.name===p.name?null:p)} sx={{
          textAlign:'center', px:2.5, py:2, borderRadius:'18px', cursor:'pointer',
          background:p.isMe?`${p.color}25`:selectedPerson?.name===p.name?`${p.color}20`:`${p.color}12`,
          border:p.isMe?`2px solid ${p.color}80`:selectedPerson?.name===p.name?`2px solid ${p.color}55`:`1px solid ${p.color}35`,
          minWidth:160, transition:'all 0.18s',
          boxShadow:selectedPerson?.name===p.name?`0 6px 20px ${p.color}35`:'0 2px 8px rgba(0,0,0,0.04)',
        }}>
          {p.isMe && <Chip size="small" label="You" sx={{ ...G.badge, mb:0.7, fontSize:'0.88rem', height:20 }}/>}
          {p.isMyMentor && <Chip size="small" label="Mentor" sx={{ bgcolor:'rgba(90,130,220,0.12)', color:'#2a4a9a', fontSize:'0.88rem', fontWeight:700, height:22, mb:0.7, fontFamily:G.dmSans }}/>}
          <Avatar sx={{ width:size,height:size,background:`linear-gradient(135deg,${p.color},${p.color}cc)`,fontWeight:700,fontSize:size>60?'1.4rem':size>44?'1.15rem':'0.95rem',mx:'auto',mb:1,fontFamily:G.dmSans,boxShadow:`0 5px 16px ${p.color}50` }}>
            {p.name.charAt(0)}
          </Avatar>
          <Typography sx={{ fontWeight:700, fontSize:'1.05rem', color:G.text, fontFamily:G.dmSans, lineHeight:1.3 }}>{p.name}</Typography>
          <Typography sx={{ fontSize:'0.88rem', color:G.muted, fontFamily:G.dmSans, mt:0.2 }}>{p.role}</Typography>
        </Box>
      </motion.div>
    );

    return (
      <Box>
        <Box sx={{ display:'flex', gap:1, mb:3, flexWrap:'wrap' }}>
          {SUB.map((t,i)=>(
            <motion.div key={t} whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}>
              <Box onClick={()=>setOrgSubTab(i)} sx={{
                px:2.5, py:0.9, borderRadius:'20px', cursor:'pointer',
                fontSize:'1rem', fontWeight:orgSubTab===i?700:500, fontFamily:G.dmSans,
                color:orgSubTab===i?'#fff':G.muted, background:orgSubTab===i?G.orange:'rgba(255,255,255,0.50)',
                border:orgSubTab===i?'none':'1px solid rgba(180,120,80,0.20)',
                boxShadow:orgSubTab===i?'0 3px 10px rgba(249,115,22,0.26)':'none', transition:'all 0.18s',
              }}>{t}</Box>
            </motion.div>
          ))}
        </Box>

        <AnimatePresence mode="wait">
          <motion.div key={orgSubTab} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} transition={{ duration:0.22 }}>

            {/* ══ SUB 0 — ORG CHART ══ */}
            {orgSubTab===0 && (
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: selectedPerson?8:12 }}>
                  <Card sx={{ ...G.card }}>
                    <CardContent sx={{ p:3 }}>
                      <SectionHeader title="Organization Chart" sub="Click any person to view details"/>
                      <Box sx={{ overflowX:'auto', width:'100%' }}>
                        <Box sx={{ display:'flex', justifyContent:'center', py:4, width:'100%' }}>
                          <Box sx={{ display:'inline-flex', flexDirection:'column', alignItems:'center' }}>
                            {people.filter(p=>p.level===0).map(p=>(
                              <Box key={p.name} sx={{ display:'flex', flexDirection:'column', alignItems:'center' }}>
                                <OrgNode p={p} size={80}/>
                                <Box sx={{ width:3, height:48, background:'rgba(200,150,110,0.35)' }}/>
                              </Box>
                            ))}
                            <Box sx={{ display:'flex', alignItems:'flex-start', position:'relative' }}>
                              <Box sx={{ position:'absolute', top:0, right:0, height:3, background:'rgba(200,150,110,0.3)', transform:'translateX(-50%)', width:'calc(100% - 180px)', left:'90px' }}/>
                              {people.filter(p=>p.level===1).map((p)=>(
                                <Box key={p.name} sx={{ display:'flex', flexDirection:'column', alignItems:'center', mx:7 }}>
                                  <Box sx={{ width:3, height:40, background:'rgba(200,150,110,0.28)' }}/>
                                  <OrgNode p={p} size={68}/>
                                  <Box sx={{ width:3, height:40, background:'rgba(200,150,110,0.22)' }}/>
                                  {(() => {
                                    const children = people.filter(p2=>p2.level===2&&p2.reportsTo===p.name);
                                    if (!children.length) return null;
                                    return (
                                      <Box sx={{ display:'flex', alignItems:'flex-start', position:'relative' }}>
                                        {children.length > 1 && (
                                          <Box sx={{ position:'absolute', top:0, height:3, background:'rgba(200,150,110,0.22)', width:'calc(100% - 180px)', transform:'translateX(-50%)', left:'90px' }}/>
                                        )}
                                        {children.map(p2=>(
                                          <Box key={p2.name} sx={{ display:'flex', flexDirection:'column', alignItems:'center', mx:1.5 }}>
                                            <Box sx={{ width:3, height:32, background:'rgba(200,150,110,0.2)' }}/>
                                            <OrgNode p={p2} size={56}/>
                                          </Box>
                                        ))}
                                      </Box>
                                    );
                                  })()}
                                </Box>
                              ))}
                            </Box>
                          </Box>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Detail panel */}
                <AnimatePresence>
                  {selectedPerson && (
                    <Grid size={{ xs: 12, md: 4 }}>
                      <motion.div initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:20 }} transition={{ duration:0.24 }}>
                        <Card sx={{ ...G.card }}>
                          <CardContent sx={{ p:0, overflow:'hidden' }}>
                            <Box sx={{ height:70, background:`linear-gradient(135deg,${selectedPerson.color},${selectedPerson.color}99)`, position:'relative', display:'flex', justifyContent:'flex-end', alignItems:'flex-start', p:1.5 }}>
                              <Box sx={{ position:'absolute', top:-15, left:-15, width:70, height:70, borderRadius:'50%', background:'rgba(255,255,255,0.1)' }}/>
                              <IconButton size="small" onClick={()=>setSelectedPerson(null)} sx={{ color:'rgba(255,255,255,0.8)', background:'rgba(255,255,255,0.15)', '&:hover':{ background:'rgba(255,255,255,0.25)' } }}><Close fontSize="small"/></IconButton>
                            </Box>
                            <Box sx={{ px:3, pb:3.5, mt:'-36px' }}>
                              <Avatar sx={{ width:72, height:72, background:`linear-gradient(135deg,${selectedPerson.color},${selectedPerson.color}cc)`, fontWeight:900, fontSize:'1.7rem', mb:2, boxShadow:`0 6px 20px ${selectedPerson.color}50`, border:'3px solid rgba(255,255,255,0.95)' }}>
                                {selectedPerson.name.charAt(0)}
                              </Avatar>
                              <Typography fontWeight={900} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.2rem', mb:0.3 }}>{selectedPerson.name}</Typography>
                              <Typography sx={{ fontSize:'0.97rem', color:G.muted, fontFamily:G.dmSans, mb:1 }}>{selectedPerson.role}</Typography>
                              {selectedPerson.isMyMentor && <Chip size="small" label="Your Mentor" sx={{ bgcolor:'rgba(90,130,220,0.12)', color:'#2a4a9a', fontSize:'0.85rem', fontWeight:700, mb:2.5, fontFamily:G.dmSans, height:28 }}/>}
                              <Divider sx={{ borderColor:G.divider, mb:2.5, mt: selectedPerson.isMyMentor ? 0 : 2.5 }}/>
                              {[
                                { icon:<Email/>,   label:'Email',         val:selectedPerson.email },
                                { icon:<Phone/>,   label:'Phone',         val:selectedPerson.phone },
                                { icon:<Business/>, label:'Department',   val:selectedPerson.dept  },
                                ...(selectedPerson.reportsTo ? [{ icon:<SupervisedUserCircle/>, label:'Reports To', val:selectedPerson.reportsTo }] : []),
                                { icon:<Groups/>,  label:'Direct Reports', val:String(selectedPerson.reports||0) },
                              ].map((x,i)=>(
                                <Box key={i} sx={{ display:'flex', gap:1.5, mb:2, alignItems:'flex-start', '&:last-child':{ mb:0 } }}>
                                  <Box sx={{ width:36, height:36, borderRadius:'10px', background:`${selectedPerson.color}18`, border:`1px solid ${selectedPerson.color}30`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                                    {React.cloneElement(x.icon as React.ReactElement, { sx:{ fontSize:'1rem', color:selectedPerson.color } })}
                                  </Box>
                                  <Box>
                                    <Typography sx={{ fontSize:'0.78rem', color:G.muted, fontFamily:G.dmSans, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.05em', mb:0.2 }}>{x.label}</Typography>
                                    <Typography sx={{ fontSize:'0.97rem', fontWeight:700, color:G.text, fontFamily:G.dmSans }}>{x.val}</Typography>
                                  </Box>
                                </Box>
                              ))}
                            </Box>
                          </CardContent>
                        </Card>
                      </motion.div>
                    </Grid>
                  )}
                </AnimatePresence>
              </Grid>
            )}

            {/* ══ SUB 1 — MY MENTOR ══ */}
            {orgSubTab===1 && myMentor && (
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <Card sx={{ ...G.card }}>
                    <CardContent sx={{ p:0, overflow:'hidden', '&:last-child':{ pb:0 } }}>
                      <Box sx={{ height:120, background:'linear-gradient(135deg,#4060b0,#6080d0,#8090e0)', position:'relative', overflow:'hidden' }}>
                        <Box sx={{ position:'absolute', top:-30, right:-30, width:160, height:160, borderRadius:'50%', background:'rgba(255,255,255,0.07)' }}/>
                        <Box sx={{ position:'absolute', bottom:-40, left:-20, width:120, height:120, borderRadius:'50%', background:'rgba(255,255,255,0.05)' }}/>
                        <Box sx={{ position:'absolute', top:16, left:24 }}>
                          <Typography sx={{ color:'rgba(255,255,255,0.9)', fontWeight:800, fontSize:'1.2rem', fontFamily:G.dmSans }}>Your Mentor</Typography>
                          <Typography sx={{ color:'rgba(255,255,255,0.65)', fontSize:'0.92rem', fontFamily:G.dmSans }}>Guiding your internship journey</Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display:'flex', flexDirection:{ xs:'column', md:'row' }, gap:0, p:0 }}>
                        <Box sx={{ display:'flex', flexDirection:'column', alignItems:'center', px:5, pt:0, pb:4, minWidth:260, mt:'-48px', position:'relative', zIndex:1 }}>
                          <Avatar sx={{ width:120, height:120, background:`linear-gradient(135deg,${myMentor.color},${myMentor.color}bb)`, fontWeight:900, fontSize:'2.8rem', mx:'auto', boxShadow:`0 10px 36px ${myMentor.color}55`, border:'5px solid rgba(255,255,255,0.95)', mb:2 }}>
                            {myMentor.name.charAt(0)}
                          </Avatar>
                          <Chip label="Your Mentor" sx={{ bgcolor:'rgba(90,130,220,0.12)', color:'#2a4a9a', fontWeight:800, mb:1.5, fontFamily:G.dmSans, height:32, fontSize:'0.92rem' }}/>
                          <Typography fontWeight={900} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.5rem', mb:0.4, textAlign:'center' }}>{myMentor.name}</Typography>
                          <Typography sx={{ fontSize:'1.05rem', color:G.muted, fontFamily:G.dmSans, textAlign:'center' }}>{myMentor.role} · {myMentor.dept}</Typography>
                        </Box>
                        <Divider orientation="vertical" flexItem sx={{ borderColor:G.divider, display:{ xs:'none', md:'block' } }}/>
                        <Box sx={{ flex:1, px:{ xs:3, md:5 }, py:4, display:'flex', flexDirection:'column', justifyContent:'center' }}>
                          <Typography fontWeight={800} sx={{ fontFamily:G.dmSans, mb:2.5, textTransform:'uppercase', letterSpacing:'0.05em', fontSize:'0.85rem', color:G.muted }}>Contact & Details</Typography>
                          <Box sx={{ display:'grid', gridTemplateColumns:{ xs:'1fr', sm:'1fr 1fr' }, gap:2.5 }}>
                            {[
                              { icon:<Email/>,    label:'Email',   val:myMentor.email },
                              { icon:<Phone/>,    label:'Phone',   val:myMentor.phone },
                              { icon:<Groups/>,   label:'Reports', val:`${myMentor.reports} direct reports` },
                              { icon:<Business/>, label:'Department', val:myMentor.dept },
                            ].map((x,i)=>(
                              <Box key={i} sx={{ display:'flex', gap:2, alignItems:'flex-start' }}>
                                <Box sx={{ width:44, height:44, borderRadius:'13px', background:'rgba(96,128,208,0.1)', border:'1px solid rgba(96,128,208,0.2)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                                  {React.cloneElement(x.icon, { sx:{ fontSize:'1.2rem', color:'#4060b0' } })}
                                </Box>
                                <Box>
                                  <Typography sx={{ fontSize:'0.78rem', color:G.muted, fontFamily:G.dmSans, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.05em', mb:0.2 }}>{x.label}</Typography>
                                  <Typography sx={{ fontSize:'1rem', fontWeight:700, color:G.text, fontFamily:G.dmSans }}>{x.val}</Typography>
                                </Box>
                              </Box>
                            ))}
                          </Box>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}
            {orgSubTab===1 && !myMentor && (
              <Card sx={{ ...G.card }}><CardContent sx={{ p:4, textAlign:'center' }}>
                <Typography sx={{ color:G.muted, fontFamily:G.dmSans }}>No mentor assigned yet. Please contact HR.</Typography>
              </CardContent></Card>
            )}

            {/* ══ SUB 2 — DEPARTMENT ══ */}
            {orgSubTab===2 && (
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <Card sx={{ ...G.card }}>
                    <CardContent sx={{ p:3 }}>
                      <SectionHeader title={myDept || 'My Department'} sub={`${people.filter(p=>p.dept===myDept).length} members`}/>
                      <Grid container spacing={2.5}>
                        {people.filter(p=>p.dept===myDept).map((p, i)=>(
                          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={p.name}>
                            <motion.div custom={i} variants={fadeUp} initial="hidden" animate="visible">
                              <Box sx={{ ...G.row, p:2.5, display:'flex', gap:2, alignItems:'center',
                                border:p.isMe?'1.5px solid rgba(249,115,22,0.35)':'1px solid rgba(255,255,255,0.80)',
                                background:p.isMe?'rgba(255,240,225,0.7)':'rgba(255,255,255,0.55)' }}>
                                <Avatar sx={{ width:50,height:50,background:`linear-gradient(135deg,${p.color},${p.color}cc)`,fontWeight:700,fontSize:'1.1rem',flexShrink:0,boxShadow:`0 3px 10px ${p.color}40` }}>
                                  {p.name.charAt(0)}
                                </Avatar>
                                <Box sx={{ flex:1, minWidth:0 }}>
                                  <Box sx={{ display:'flex', alignItems:'center', gap:0.8, flexWrap:'wrap', mb:0.3 }}>
                                    <Typography sx={{ fontWeight:700, fontSize:'0.97rem', color:G.text, fontFamily:G.dmSans }}>{p.name}</Typography>
                                    {p.isMe && <Chip size="small" label="You" sx={{ ...G.badge, fontSize:'0.8rem', height:20 }}/>}
                                    {p.isMyMentor && <Chip size="small" label="Mentor" sx={{ bgcolor:'rgba(90,130,220,0.12)', color:'#2a4a9a', fontSize:'0.8rem', fontWeight:700, height:20, fontFamily:G.dmSans }}/>}
                                  </Box>
                                  <Typography sx={{ fontSize:'0.92rem', color:G.muted, fontFamily:G.dmSans }}>{p.role}</Typography>
                                  <Typography sx={{ fontSize:'0.87rem', color:'rgba(160,100,60,0.5)', fontFamily:G.dmSans, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.email}</Typography>
                                </Box>
                              </Box>
                            </motion.div>
                          </Grid>
                        ))}
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card sx={{ ...G.card }}><CardContent sx={{ p:3 }}>
                    <Typography fontWeight={700} sx={{ color:G.text, mb:2.5, fontFamily:G.dmSans, fontSize:'1.05rem' }}>All Departments</Typography>
                    {orgDepts.map((x:any,i:number)=>(
                      <Box key={i} sx={{ display:'flex', alignItems:'center', gap:2, py:1.5, borderBottom:i<orgDepts.length-1?`1px solid ${G.divider}`:'none' }}>
                        <Box sx={{ width:42,height:42,borderRadius:'12px',background:'rgba(249,115,22,0.08)',border:'1.5px solid rgba(249,115,22,0.16)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                          <Business sx={{ color:G.accent, fontSize:'1.2rem' }}/>
                        </Box>
                        <Box sx={{ flex:1 }}>
                          <Typography sx={{ fontWeight:700, fontSize:'0.97rem', color:G.text, fontFamily:G.dmSans }}>{x.name}</Typography>
                          <Typography sx={{ fontSize:'0.9rem', color:G.muted, fontFamily:G.dmSans }}>Head: {x.head_of_department || '—'} · {x.member_count||0} members</Typography>
                        </Box>
                      </Box>
                    ))}
                  </CardContent></Card>
                </Grid>
              </Grid>
            )}
          </motion.div>
        </AnimatePresence>
      </Box>
    );
  };

  /* ── ANNOUNCEMENTS (tab 14) ─────────────────────────────────────────── */
  const renderAnnouncements = () => {
    const SUB = ['Announcements','Policy Documents','Notices'];
    const catColor: Record<string,{bg:string,c:string}> = {
      Policy:     { bg:'rgba(249,115,22,0.10)',  c:'#c2410c' },
      HR:         { bg:'rgba(90,130,220,0.12)',   c:'#2a4a9a' },
      IT:         { bg:'rgba(80,180,100,0.12)',   c:'#2d7a3a' },
      Operations: { bg:'rgba(200,160,60,0.12)',   c:'#7a5010' },
    };
    return (
      <Box>
        <Box sx={{ display:'flex', gap:1, mb:3, flexWrap:'wrap' }}>
          {SUB.map((t,i)=>(
            <motion.div key={t} whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}>
              <Box onClick={()=>setAnnouncSubTab(i)} sx={{
                px:2.5, py:0.9, borderRadius:'20px', cursor:'pointer',
                fontSize:'1rem', fontWeight:announcSubTab===i?700:500, fontFamily:G.dmSans,
                color:announcSubTab===i?'#fff':G.muted, background:announcSubTab===i?G.orange:'rgba(255,255,255,0.50)',
                border:announcSubTab===i?'none':'1px solid rgba(180,120,80,0.20)',
                boxShadow:announcSubTab===i?'0 3px 10px rgba(249,115,22,0.26)':'none', transition:'all 0.18s',
              }}>{t}</Box>
            </motion.div>
          ))}
          {announcSubTab===0 && unreadAnnouncements>0 && (
            <Box sx={{ ml:'auto', display:'flex', alignItems:'center' }}>
              <Button size="small" onClick={()=>setAnnouncements(p=>p.map(a=>({...a,read:true})))}
                sx={{ fontSize:'1.08rem', color:'#ea580c', textTransform:'none', fontFamily:G.dmSans }}>
                Mark all read
              </Button>
            </Box>
          )}
        </Box>

        <AnimatePresence mode="wait">
          <motion.div key={announcSubTab} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} transition={{ duration:0.22 }}>


            {/* ══ SUB 0 — ANNOUNCEMENTS ══ */}
            {announcSubTab===0 && (
              <Box>
                {announcements.map((a,i)=>(
                  <motion.div key={a.id} custom={i} variants={fadeUp} initial="hidden" animate="visible">
                    <Box sx={{ ...G.card, mb:2, cursor:'pointer', opacity:a.read?0.82:1,
                      border:!a.read?'1px solid rgba(249,115,22,0.30)':'1px solid rgba(255,255,255,0.85)',
                      transition:'all 0.18s', '&:hover':{ opacity:1, transform:'translateY(-2px)', boxShadow:'0 8px 28px rgba(160,80,40,0.10)' } }}
                      onClick={()=>{ setAnnouncExpanded(announcExpanded===a.id?null:a.id); setAnnouncements(p=>p.map(x=>x.id===a.id?{...x,read:true}:x)); }}>
                      <Box sx={{ p:2.5 }}>
                        <Box sx={{ display:'flex', alignItems:'flex-start', gap:2 }}>
                          <Box sx={{ width:42,height:42, borderRadius:'12px', flexShrink:0,
                            background:a.priority==='high'?'rgba(249,115,22,0.12)':'rgba(200,180,150,0.1)',
                            border:`1px solid ${a.priority==='high'?'rgba(249,115,22,0.26)':'rgba(200,180,150,0.2)'}`,
                            display:'flex',alignItems:'center',justifyContent:'center' }}>
                            <Campaign sx={{ color:a.priority==='high'?'#ea580c':'#a07050', fontSize:'1.1rem' }}/>
                          </Box>
                          <Box sx={{ flex:1, minWidth:0 }}>
                            <Box sx={{ display:'flex', alignItems:'center', gap:1, mb:0.5, flexWrap:'wrap' }}>
                              {!a.read && <Box sx={{ width:8,height:8,borderRadius:'50%',bgcolor:'#f97316',flexShrink:0 }}/>}
                              <Typography sx={{ fontWeight:a.read?500:700, fontSize:'0.92rem', color:G.text, fontFamily:G.dmSans }}>{a.title}</Typography>
                              {a.priority==='high' && <Chip size="small" label="Important" sx={{ bgcolor:'rgba(249,115,22,0.10)', color:'#c2410c', fontSize:'1.08rem', fontWeight:700, fontFamily:G.dmSans, height:18 }}/>}

                            </Box>
                            <Typography sx={{ fontSize:'0.96rem', color:'rgba(160,100,60,0.5)', fontFamily:G.dmSans }}>{a.date}</Typography>
                            <AnimatePresence>
                              {announcExpanded===a.id && (
                                <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }} exit={{ opacity:0, height:0 }} transition={{ duration:0.22 }}>
                                  <Typography sx={{ fontSize:'0.84rem', color:G.muted, lineHeight:1.7, fontFamily:G.dmSans, mt:1.2, pt:1.2, borderTop:`1px solid ${G.divider}` }}>{a.body}</Typography>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </Box>
                          <Box sx={{ color:G.muted, flexShrink:0, mt:0.3, fontSize:'0.87rem', fontFamily:G.dmSans }}>
                            {announcExpanded===a.id ? '▲' : '▼'}
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  </motion.div>
                ))}
              </Box>
            )}

            {/* ══ SUB 1 — POLICY DOCUMENTS ══ */}
            {announcSubTab===1 && (
              <Box>
                <Grid container spacing={2}>
                  {policyDocs.map((doc,i)=>{
                    const cc = catColor[doc.category] || { bg:'rgba(200,180,150,0.12)', c:'#7a5030' };
                    return (
                      <Grid size={{ xs: 12, sm: 6, md: 4 }} key={doc.id}>
                        <motion.div custom={i} variants={fadeUp} initial="hidden" animate="visible">
                          <motion.div whileHover={{ y:-4 }} transition={{ type:'spring', stiffness:280 }}>
                            <Card sx={{ ...G.card, cursor:'pointer', '&:hover':{ boxShadow:'0 8px 28px rgba(180,100,50,0.12)' } }}>
                              <CardContent sx={{ p:3 }}>
                                <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', mb:1.8 }}>
                                  <Box sx={{ width:44,height:44,borderRadius:'13px',background:'rgba(249,115,22,0.08)',border:'1px solid rgba(249,115,22,0.16)',display:'flex',alignItems:'center',justifyContent:'center' }}>
                                    <PictureAsPdf sx={{ color:'#ea580c', fontSize:'1.3rem' }}/>
                                  </Box>
                                  <Chip size="small" label={doc.category} sx={{ background:cc.bg, color:cc.c, fontWeight:700, fontSize:'0.82rem', fontFamily:G.dmSans, border:'none' }}/>
                                </Box>
                                <Typography sx={{ fontWeight:700, fontSize:'0.96rem', color:G.text, fontFamily:G.dmSans, mb:0.4, lineHeight:1.4 }}>{doc.title}</Typography>
                                <Typography sx={{ fontSize:'0.84rem', color:G.muted, fontFamily:G.dmSans }}>Updated {doc.updatedOn} · {doc.size}</Typography>
                                <Box sx={{ display:'flex', gap:1, mt:1.8 }}>
                                  <Box sx={{ flex:1, py:0.8, borderRadius:'9px', textAlign:'center', cursor:'pointer', background:'rgba(249,115,22,0.08)', border:'1px solid rgba(249,115,22,0.16)', transition:'all 0.15s', '&:hover':{ background:'rgba(249,115,22,0.15)' } }}>
                                    <Typography sx={{ fontSize:'0.96rem', fontWeight:600, color:'#ea580c', fontFamily:G.dmSans }}>View</Typography>
                                  </Box>
                                  <Box sx={{ flex:1, py:0.8, borderRadius:'9px', textAlign:'center', cursor:'pointer', background:'rgba(249,115,22,0.05)', border:'1px solid rgba(180,120,80,0.20)', transition:'all 0.15s', '&:hover':{ background:'rgba(255,255,255,0.80)' } }}>
                                    <Typography sx={{ fontSize:'0.96rem', fontWeight:600, color:G.muted, fontFamily:G.dmSans }}>Download</Typography>
                                  </Box>
                                </Box>
                              </CardContent>
                            </Card>
                          </motion.div>
                        </motion.div>
                      </Grid>
                    );
                  })}
                </Grid>
              </Box>
            )}

            {/* ══ SUB 2 — NOTICES ══ */}
            {announcSubTab===2 && (
              <Box>
                {notices.map((n,i)=>(
                  <motion.div key={n.id} custom={i} variants={fadeUp} initial="hidden" animate="visible">
                    <Box sx={{ ...G.row, p:2.5, mb:1.5,
                      border:n.urgent?'1px solid rgba(220,80,60,0.25)':'1px solid rgba(255,255,255,0.80)',
                      background:n.urgent?'rgba(255,240,235,0.7)':'rgba(255,255,255,0.55)' }}>
                      <Box sx={{ display:'flex', gap:2, alignItems:'flex-start' }}>
                        <Box sx={{ width:40,height:40,borderRadius:'11px',flexShrink:0,
                          background:n.urgent?'rgba(220,80,60,0.12)':'rgba(249,115,22,0.08)',
                          border:`1px solid ${n.urgent?'rgba(220,80,60,0.25)':'rgba(249,115,22,0.16)'}`,
                          display:'flex',alignItems:'center',justifyContent:'center' }}>
                          {n.urgent ? <ErrorOutline sx={{ color:'#a82020', fontSize:'1.1rem' }}/> : <InfoOutlined sx={{ color:'#ea580c', fontSize:'1.1rem' }}/>}
                        </Box>
                        <Box sx={{ flex:1 }}>
                          <Box sx={{ display:'flex', alignItems:'center', gap:1, mb:0.5 }}>
                            <Typography sx={{ fontWeight:700, fontSize:'1rem', color:G.text, fontFamily:G.dmSans }}>{n.title}</Typography>
                            {n.urgent && <Chip size="small" label="Urgent" sx={{ bgcolor:'rgba(220,80,60,0.12)', color:'#a82020', fontSize:'1.08rem', fontWeight:700, fontFamily:G.dmSans, height:18 }}/>}
                          </Box>
                          <Typography sx={{ fontSize:'0.94rem', color:G.muted, lineHeight:1.65, fontFamily:G.dmSans, mb:0.6 }}>{n.body}</Typography>
                          <Typography sx={{ fontSize:'0.94rem', color:'rgba(160,100,60,0.5)', fontFamily:G.dmSans }}>{n.date}</Typography>
                        </Box>
                      </Box>
                    </Box>
                  </motion.div>
                ))}
              </Box>
            )}
          </motion.div>
        </AnimatePresence>
      </Box>
    );
  };

  /* ── FEEDBACK (tab 15) ──────────────────────────────────────────────── */
  const renderFeedback = () => {
    const SUB = ['Satisfaction Survey','Internship Review','Past Responses'];
    const pastResponses = feedbackPastResponses;

    return (
      <Box>
        <Box sx={{ display:'flex', gap:1, mb:3, flexWrap:'wrap' }}>
          {SUB.map((t,i)=>(
            <motion.div key={t} whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}>
              <Box onClick={()=>setFeedbackSubTab(i)} sx={{
                px:2.5, py:0.9, borderRadius:'20px', cursor:'pointer',
                fontSize:'1rem', fontWeight:feedbackSubTab===i?700:500, fontFamily:G.dmSans,
                color:feedbackSubTab===i?'#fff':G.muted, background:feedbackSubTab===i?G.orange:'rgba(255,255,255,0.50)',
                border:feedbackSubTab===i?'none':'1px solid rgba(180,120,80,0.20)',
                boxShadow:feedbackSubTab===i?'0 3px 10px rgba(249,115,22,0.26)':'none', transition:'all 0.18s',
              }}>{t}</Box>
            </motion.div>
          ))}
        </Box>

        <AnimatePresence mode="wait">
          <motion.div key={feedbackSubTab} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} transition={{ duration:0.22 }}>

            {/* ══ SUB 0 — SATISFACTION SURVEY ══ */}
            {feedbackSubTab===0 && (
              <Card sx={{ ...G.card }}>
                <CardContent sx={{ p:3 }}>
                  <Box sx={{ mb:3 }}>
                    <Typography fontWeight={800} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.05rem' }}>Q1 2024 Intern Satisfaction Survey</Typography>
                    <Typography sx={{ fontSize:'0.92rem', color:G.muted, fontFamily:G.dmSans, mt:0.3 }}>Your responses are anonymous and help improve the internship program.</Typography>
                  </Box>
                  {fbSubmitted ? (
                    <Box sx={{ textAlign:'center', py:6 }}>
                      <motion.div initial={{ scale:0 }} animate={{ scale:1 }} transition={{ type:'spring', stiffness:260 }}>
                        <Box sx={{ width:72,height:72,borderRadius:'50%',background:'rgba(80,180,100,0.15)',border:'2px solid rgba(80,180,100,0.3)',display:'flex',alignItems:'center',justifyContent:'center',mx:'auto',mb:2 }}>
                          <DoneAll sx={{ fontSize:'2rem', color:'#2d7a3a' }}/>
                        </Box>
                      </motion.div>
                      <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.1rem' }}>Thank you for your feedback!</Typography>
                      <Typography sx={{ color:G.muted, fontFamily:G.dmSans, mt:0.5, fontSize:'0.96rem' }}>Your response has been recorded and shared with the HR team.</Typography>
                    </Box>
                  ) : (
                    <>
                      <LinearProgress variant="determinate"
                        value={Math.round((Object.keys(fbAnswers).length / feedback.length)*100)}
                        sx={{ mb:3, height:6, borderRadius:3, bgcolor:'rgba(0,0,0,0.06)', '& .MuiLinearProgress-bar':{ borderRadius:3, background:G.orange } }}/>
                      <Typography sx={{ fontSize:'0.87rem', color:G.muted, fontFamily:G.dmSans, mb:2.5 }}>
                        {Object.keys(fbAnswers).length} of {feedback.length} answered
                      </Typography>
                      {feedback.map((q,i)=>(
                        <motion.div key={q.id} custom={i} variants={fadeUp} initial="hidden" animate="visible">
                          <Box sx={{ mb:3.5, pb:3.5, borderBottom: i<feedback.length-1?`1px solid ${G.divider}`:'none' }}>
                            <Box sx={{ display:'flex', alignItems:'flex-start', gap:1.5, mb:1.5 }}>
                              <Box sx={{ width:26,height:26,borderRadius:'50%',background: fbAnswers[q.id]!==undefined?G.orange:'rgba(180,120,80,0.20)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,mt:0.1,transition:'background 0.2s' }}>
                                <Typography sx={{ fontSize:'0.94rem',fontWeight:700,color:fbAnswers[q.id]!==undefined?'#fff':G.muted,fontFamily:G.dmSans }}>{i+1}</Typography>
                              </Box>
                              <Typography sx={{ fontWeight:600, color:G.text, fontSize:'1.08rem', fontFamily:G.dmSans, lineHeight:1.5 }}>{q.question}</Typography>
                            </Box>
                            {q.type==='rating' && (
                              <Box sx={{ display:'flex', gap:1, pl:5 }}>
                                {[1,2,3,4,5].map(r=>(
                                  <motion.div key={r} whileHover={{ scale:1.12 }} whileTap={{ scale:0.95 }}>
                                    <Box onClick={()=>setFbAnswers(a=>({...a,[q.id]:r}))}
                                      sx={{ width:44,height:44,borderRadius:'12px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',cursor:'pointer',
                                        background:fbAnswers[q.id]===r?G.orange:'rgba(255,255,255,0.70)',
                                        border:`1px solid ${fbAnswers[q.id]===r?'transparent':'rgba(180,120,80,0.25)'}`,
                                        boxShadow:fbAnswers[q.id]===r?'0 3px 10px rgba(249,115,22,0.26)':'none',
                                        transition:'all 0.15s' }}>
                                      <Typography sx={{ fontWeight:700, fontSize:'1.08rem', color:fbAnswers[q.id]===r?'#fff':G.text, fontFamily:G.dmSans }}>{r}</Typography>
                                    </Box>
                                  </motion.div>
                                ))}
                                <Box sx={{ alignSelf:'center', ml:1.5, px:1.5, py:0.5, borderRadius:'8px', background:'rgba(255,255,255,0.70)', border:'1px solid rgba(180,120,80,0.20)' }}>
                                  <Typography sx={{ fontSize:'0.87rem', fontWeight:700, color:fbAnswers[q.id]?'#ea580c':G.muted, fontFamily:G.dmSans }}>
                                    {fbAnswers[q.id] ? ['😔','😐','🙂','😊','🤩'][Number(fbAnswers[q.id])-1]+' '+fbAnswers[q.id]+'/5' : '—'}
                                  </Typography>
                                </Box>
                              </Box>
                            )}
                            {q.type==='choice' && (
                              <Box sx={{ display:'flex', flexWrap:'wrap', gap:1, pl:5 }}>
                                {q.choices!.map(ch=>(
                                  <motion.div key={ch} whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}>
                                    <Box onClick={()=>setFbAnswers(a=>({...a,[q.id]:ch}))}
                                      sx={{ px:2, py:0.9, borderRadius:'20px', cursor:'pointer',
                                        background:fbAnswers[q.id]===ch?'rgba(249,115,22,0.15)':'rgba(255,255,255,0.50)',
                                        border:`1px solid ${fbAnswers[q.id]===ch?'rgba(249,115,22,0.42)':'rgba(180,120,80,0.22)'}`,
                                        boxShadow:fbAnswers[q.id]===ch?'0 2px 8px rgba(200,90,40,0.2)':'none', transition:'all 0.15s' }}>
                                      <Typography sx={{ fontSize:'0.92rem', fontWeight:fbAnswers[q.id]===ch?700:400, color:fbAnswers[q.id]===ch?'#c2410c':G.muted, fontFamily:G.dmSans }}>{ch}</Typography>
                                    </Box>
                                  </motion.div>
                                ))}
                              </Box>
                            )}
                            {q.type==='text' && (
                              <Box sx={{ pl:5 }}>
                                <TextField fullWidth multiline rows={3} size="small" placeholder="Share your thoughts…"
                                  value={(fbAnswers[q.id]||'') as string}
                                  onChange={e=>setFbAnswers(a=>({...a,[q.id]:e.target.value}))}
                                  sx={{ '& .MuiOutlinedInput-root':{ background:'rgba(255,248,240,0.6)', borderRadius:'12px' } }}/>
                              </Box>
                            )}
                          </Box>
                        </motion.div>
                      ))}
                      <Box sx={{ display:'flex', gap:2, mt:1 }}>
                        <Btn label={`Submit Survey (${Object.keys(fbAnswers).length}/${feedback.length})`} onClick={async ()=>{
                          try {
                            const res = await fetch(`${API}/api/feedback/submit`, {
                              method: 'POST', headers: authHeaders(),
                              body: JSON.stringify({ answers: fbAnswers }),
                            });
                            if (res.ok) setFbSubmitted(true);
                            else setFbSubmitted(true); // optimistic
                          } catch { setFbSubmitted(true); }
                        }}/>
                      </Box>
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            {/* ══ SUB 1 — INTERNSHIP REVIEW ══ */}
            {feedbackSubTab===1 && (
              <Card sx={{ ...G.card }}>
                <CardContent sx={{ p:3 }}>
                  <Box sx={{ mb:3 }}>
                    <Typography fontWeight={800} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.05rem' }}>Internship Experience Review</Typography>
                    <Typography sx={{ fontSize:'0.92rem', color:G.muted, fontFamily:G.dmSans, mt:0.3 }}>Share your overall internship journey — this helps us improve for future interns.</Typography>
                  </Box>
                  {fbExpDone ? (
                    <Box sx={{ textAlign:'center', py:6 }}>
                      <motion.div initial={{ scale:0 }} animate={{ scale:1 }} transition={{ type:'spring', stiffness:260 }}>
                        <Box sx={{ width:72,height:72,borderRadius:'50%',background:'rgba(80,180,100,0.15)',border:'2px solid rgba(80,180,100,0.3)',display:'flex',alignItems:'center',justifyContent:'center',mx:'auto',mb:2 }}>
                          <Star sx={{ fontSize:'2rem', color:'#f97316' }}/>
                        </Box>
                      </motion.div>
                      <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.1rem' }}>Review Submitted!</Typography>
                      <Typography sx={{ color:G.muted, fontFamily:G.dmSans, mt:0.5, fontSize:'0.96rem' }}>Your rating: {fbExpRating}/5 ⭐</Typography>
                    </Box>
                  ) : (
                    <Box>
                      <Typography sx={{ fontWeight:600, color:G.text, fontFamily:G.dmSans, mb:2 }}>Overall experience rating</Typography>
                      <Box sx={{ display:'flex', gap:1.5, mb:3.5 }}>
                        {[1,2,3,4,5].map(r=>(
                          <motion.div key={r} whileHover={{ scale:1.15 }} whileTap={{ scale:0.9 }}>
                            <Box onClick={()=>setFbExpRating(r)} sx={{ width:52,height:52,borderRadius:'14px',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',
                              background:fbExpRating>=r?'rgba(249,115,22,0.16)':'rgba(255,255,255,0.50)',
                              border:`2px solid ${fbExpRating>=r?'rgba(249,115,22,0.50)':'rgba(180,120,80,0.20)'}`,
                              transition:'all 0.18s' }}>
                              <Typography sx={{ fontSize:'1.4rem' }}>{['😔','😐','🙂','😊','🤩'][r-1]}</Typography>
                            </Box>
                          </motion.div>
                        ))}
                      </Box>
                      {[
                        { label:'What did you enjoy most about your internship?',       key:'enjoy'   },
                        { label:'What could have been improved?',                        key:'improve' },
                        { label:'Would you recommend this internship to others? Why?',   key:'recommend'},
                      ].map((f,i)=>(
                        <Box key={i} sx={{ mb:2.5 }}>
                          <Typography sx={{ fontWeight:600, color:G.text, fontFamily:G.dmSans, mb:1, fontSize:'0.87rem' }}>{f.label}</Typography>
                          <TextField fullWidth multiline rows={3} size="small" placeholder="Your thoughts…"
                            sx={{ '& .MuiOutlinedInput-root':{ background:'rgba(255,248,240,0.6)', borderRadius:'12px' } }}/>
                        </Box>
                      ))}
                      <Btn label="Submit Review" onClick={async ()=>{
                        if(fbExpRating>0) {
                          try {
                            await fetch(`${API}/api/feedback/experience-rating`, {
                              method: 'POST', headers: authHeaders(),
                              body: JSON.stringify({ rating: fbExpRating }),
                            });
                          } catch {}
                          setFbExpDone(true);
                        }
                      }} icon={<Send sx={{ fontSize:'1rem' }}/>}/>
                    </Box>
                  )}
                </CardContent>
              </Card>
            )}

            {/* ══ SUB 2 — PAST RESPONSES ══ */}
            {feedbackSubTab===2 && (
              <Card sx={{ ...G.card }}>
                <CardContent sx={{ p:3 }}>
                  <SectionHeader title="Past Survey Responses" sub="History of your submitted feedback"/>
                  {pastResponses.map((r,i)=>(
                    <motion.div key={i} custom={i} variants={fadeUp} initial="hidden" animate="visible">
                      <Box sx={{ ...G.row, p:2, mb:1.2, display:'flex', alignItems:'center', gap:2 }}>
                        <Box sx={{ width:40,height:40,borderRadius:'11px',background:'rgba(249,115,22,0.08)',border:'1px solid rgba(249,115,22,0.16)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                          <RateReview sx={{ color:'#ea580c', fontSize:'1.1rem' }}/>
                        </Box>
                        <Box sx={{ flex:1 }}>
                          <Typography sx={{ fontWeight:600, fontSize:'0.86rem', color:G.text, fontFamily:G.dmSans }}>{r.survey}</Typography>
                          <Typography sx={{ fontSize:'0.87rem', color:G.muted, fontFamily:G.dmSans }}>{r.date}</Typography>
                        </Box>
                        <Box sx={{ textAlign:'right' }}>
                          <Typography sx={{ fontWeight:700, fontSize:'0.96rem', color:'#ea580c', fontFamily:G.dmSans }}>{r.score}</Typography>
                          <Chip size="small" label={r.status} sx={{ bgcolor:'rgba(80,180,100,0.12)', color:'#2d7a3a', fontSize:'0.8rem', fontWeight:700, fontFamily:G.dmSans, height:18 }}/>
                        </Box>
                      </Box>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            )}
          </motion.div>
        </AnimatePresence>
      </Box>
    );
  };

  /* ── NOTIFICATIONS (tab 16) ─────────────────────────────────────────── */
  const renderNotifications = () => (
    <Card sx={{ ...G.card }}>
      <CardContent sx={{ p:3 }}>
        <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', mb:3 }}>
          <Box>
            <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.1rem' }}>Notifications</Typography>
            <Typography sx={{ fontSize:'0.94rem', color:G.muted, fontFamily:G.dmSans }}>{unreadNotifs} unread</Typography>
          </Box>
          {unreadNotifs>0 && <Button size="small" onClick={()=>setNotifs(n=>n.map(x=>({...x,read:true})))} sx={{ fontSize:'1.08rem', color:'#ea580c', textTransform:'none', fontFamily:G.dmSans }}>Mark all read</Button>}
        </Box>
        {notifs.map((n,i)=>(
          <motion.div key={n.id} custom={i} variants={fadeUp} initial="hidden" animate="visible">
            <Box onClick={()=>setNotifs(prev=>prev.map(x=>x.id===n.id?{...x,read:true}:x))}
              sx={{ display:'flex', alignItems:'flex-start', gap:1.8, p:2, mb:1, borderRadius:'12px', cursor:'pointer', background:n.read?'transparent':'rgba(255,255,255,0.50)', border:n.read?`1px solid transparent`:'1px solid rgba(249,115,22,0.16)', transition:'all 0.16s', '&:hover':{ background:'rgba(249,115,22,0.04)' } }}>
              <Box sx={{ width:36,height:36,borderRadius:'50%', background:n.type==='success'?'rgba(80,180,100,0.15)':n.type==='warning'?'rgba(245,158,11,0.15)':'rgba(90,130,220,0.15)', display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                {n.type==='success'?<CheckCircleOutline sx={{ fontSize:'1rem',color:'#2d7a3a' }}/>:n.type==='warning'?<HourglassEmpty sx={{ fontSize:'1rem',color:'#9a6010' }}/>:<NotificationsNone sx={{ fontSize:'1rem',color:'#2a4a9a' }}/>}
              </Box>
              <Box sx={{ flex:1 }}>
                <Typography sx={{ fontSize:'0.96rem', fontWeight:n.read?400:600, color:G.text, fontFamily:G.dmSans }}>{n.text}</Typography>
                <Typography sx={{ fontSize:'0.84rem', color:G.muted, mt:0.3, fontFamily:G.dmSans }}>{n.time}</Typography>
              </Box>
              {!n.read && <Box sx={{ width:8,height:8,borderRadius:'50%',bgcolor:'#f97316',flexShrink:0,mt:0.5 }}/>}
            </Box>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );

  /* ── TASKS & WORKFLOW (tab 2) ───────────────────────────────────────── */
  const renderTask = () => {
    const SUB = ['My Tasks','Workflow Tracker','Approvals'];

    const prioColor: Record<string,{bg:string,c:string,icon:React.ReactNode}> = {
      high:   { bg:'rgba(220,80,60,0.1)',   c:'#a82020', icon:<PriorityHigh sx={{ fontSize:'0.96rem', color:'#a82020' }}/> },
      medium: { bg:'rgba(245,158,11,0.1)',  c:'#9a6010', icon:<Flag sx={{ fontSize:'0.96rem', color:'#9a6010' }}/> },
      low:    { bg:'rgba(80,180,100,0.1)',  c:'#2d7a3a', icon:<LowPriority sx={{ fontSize:'0.96rem', color:'#2d7a3a' }}/> },
    };
    const wfIcon: Record<string, React.ReactNode> = {
      leave:         <LocalHospital sx={{ fontSize:'1rem', color:'#ea580c' }}/>,
      reimbursement: <ReceiptLong   sx={{ fontSize:'1rem', color:'#ea580c' }}/>,
      correction:    <EditNote      sx={{ fontSize:'1rem', color:'#ea580c' }}/>,
      task:          <Assignment    sx={{ fontSize:'1rem', color:'#ea580c' }}/>,
    };
    const pendingApprovals = workflows.filter(w => w.status === 'pending');

    return (
      <Box>
        {/* pill sub-tabs */}
        <Box sx={{ display:'flex', gap:1, mb:3, flexWrap:'wrap', alignItems:'center' }}>
          {SUB.map((t,i)=>(
            <motion.div key={t} whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}>
              <Box onClick={()=>setTaskSubTab(i)} sx={{
                px:2.5, py:0.9, borderRadius:'20px', cursor:'pointer',
                fontSize:'1rem', fontWeight:taskSubTab===i?700:500, fontFamily:G.dmSans,
                color:taskSubTab===i?'#fff':G.muted, background:taskSubTab===i?G.orange:'rgba(255,255,255,0.50)',
                border:taskSubTab===i?'none':'1px solid rgba(180,120,80,0.20)',
                boxShadow:taskSubTab===i?'0 3px 10px rgba(249,115,22,0.26)':'none', transition:'all 0.18s',
              }}>
                {t}
                {t==='Approvals' && pendingApprovals.length>0 && (
                  <Box component="span" sx={{ ml:0.8, px:0.8, py:0.1, borderRadius:'10px', fontSize:'0.8rem', fontWeight:700, background:'rgba(255,255,255,0.3)', color:taskSubTab===2?'#fff':'#c2410c' }}>
                    {pendingApprovals.length}
                  </Box>
                )}
              </Box>
            </motion.div>
          ))}
          {taskSubTab===0 && (
            <Box sx={{ ml:'auto' }}>
              <Btn label="Add Task" icon={<Add sx={{ fontSize:'1rem' }}/>} onClick={()=>setTaskDialog(true)} variant="ghost"/>
            </Box>
          )}
        </Box>

        <AnimatePresence mode="wait">
          <motion.div key={taskSubTab} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} transition={{ duration:0.22 }}>

            {/* ══ SUB 0 — MY TASKS ══ */}
            {taskSubTab===0 && (
              <Box>
                {/* summary row */}
                <Grid container spacing={2} sx={{ mb:2.5 }}>
                  {[
                    { l:'Total',       v:tasks.length,                                    c:'#ea580c', bg:'rgba(249,115,22,0.08)'  },
                    { l:'In Progress', v:tasks.filter(t=>t.status==='in-progress').length, c:'#9a6010', bg:'rgba(245,158,11,0.1)'  },
                    { l:'Pending',     v:tasks.filter(t=>t.status==='pending').length,     c:'#a82020', bg:'rgba(220,80,60,0.1)'   },
                    { l:'Completed',   v:tasks.filter(t=>t.status==='completed').length,   c:'#2d7a3a', bg:'rgba(80,180,100,0.1)'  },
                  ].map((x,i)=>(
                    <Grid size={{ xs: 6, sm: 3 }} key={x.l}>
                      <motion.div custom={i} variants={fadeUp} initial="hidden" animate="visible">
                        <Box sx={{ ...G.row, p:1.8, textAlign:'center', background:x.bg, border:`1px solid ${x.c}22` }}>
                          <Typography sx={{ fontSize:'1.6rem', fontWeight:800, color:x.c, lineHeight:1, fontFamily:G.dmSans }}>{x.v}</Typography>
                          <Typography sx={{ fontSize:'0.84rem', color:G.muted, mt:0.3, fontFamily:G.dmSans }}>{x.l}</Typography>
                        </Box>
                      </motion.div>
                    </Grid>
                  ))}
                </Grid>

                {/* task cards */}
                {tasks.map((t,i)=>{
                  const pc = prioColor[t.priority];
                  const overdue = t.status!=='completed' && new Date(t.dueDate)<new Date();
                  return (
                    <motion.div key={t.id} custom={i} variants={fadeUp} initial="hidden" animate="visible">
                      <Card sx={{ ...G.card, mb:2, overflow:'visible' }}>
                        <CardContent sx={{ p:3 }}>
                          <Box sx={{ display:'flex', gap:2, alignItems:'flex-start' }}>
                            {/* left status bar */}
                            <Box sx={{ width:4, alignSelf:'stretch', borderRadius:'4px', flexShrink:0,
                              background: t.status==='completed'?'#5ab468':t.status==='in-progress'?'#f97316':'#d0d0d0' }}/>

                            <Box sx={{ flex:1, minWidth:0 }}>
                              <Box sx={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', mb:0.8, gap:1 }}>
                                <Box sx={{ flex:1 }}>
                                  <Typography sx={{ fontWeight:700, fontSize:'1rem', color:G.text, fontFamily:G.dmSans,
                                    textDecoration:t.status==='completed'?'line-through':'none',
                                    opacity:t.status==='completed'?0.6:1 }}>{t.title}</Typography>
                                  <Typography sx={{ fontSize:'1rem', color:G.muted, fontFamily:G.dmSans, lineHeight:1.5, mt:0.3 }}>{t.description}</Typography>
                                </Box>
                                <Box sx={{ display:'flex', flexDirection:'column', gap:0.6, alignItems:'flex-end', flexShrink:0 }}>
                                  {sc(t.status)}
                                  <Chip size="small" icon={pc.icon as any}
                                    label={t.priority.charAt(0).toUpperCase()+t.priority.slice(1)}
                                    sx={{ background:pc.bg, color:pc.c, fontWeight:700, fontSize:'0.82rem', fontFamily:G.dmSans, border:'none', '& .MuiChip-icon':{ ml:0.5 } }}/>
                                </Box>
                              </Box>

                              <Box sx={{ display:'flex', gap:2, flexWrap:'wrap', mt:1.2, mb:1.2 }}>
                                <Box sx={{ display:'flex', alignItems:'center', gap:0.5 }}>
                                  <Timer sx={{ fontSize:'0.92rem', color: overdue?'#a82020':G.muted }}/>
                                  <Typography sx={{ fontSize:'0.87rem', color: overdue?'#a82020':G.muted, fontFamily:G.dmSans, fontWeight:overdue?700:400 }}>
                                    Due {t.dueDate}{overdue?' (overdue)':''}
                                  </Typography>
                                </Box>
                                <Box sx={{ display:'flex', alignItems:'center', gap:0.5 }}>
                                  <ManageAccounts sx={{ fontSize:'0.92rem', color:G.muted }}/>
                                  <Typography sx={{ fontSize:'0.87rem', color:G.muted, fontFamily:G.dmSans }}>by {t.assignedBy}</Typography>
                                </Box>
                                {t.comments.length>0 && (
                                  <Box sx={{ display:'flex', alignItems:'center', gap:0.5 }}>
                                    <Comment sx={{ fontSize:'0.92rem', color:G.muted }}/>
                                    <Typography sx={{ fontSize:'0.87rem', color:G.muted, fontFamily:G.dmSans }}>{t.comments.length} comment{t.comments.length>1?'s':''}</Typography>
                                  </Box>
                                )}
                              </Box>

                              {/* action buttons */}
                              <Box sx={{ display:'flex', gap:1, mt:0.5 }}>
                                {t.status==='pending' && (
                                  <Box onClick={async ()=>{ setTasks(p=>p.map(x=>x.id===t.id?{...x,status:'in-progress'}:x)); try{ await fetch(`${API}/api/tasks/${t.id}/status`,{method:'PATCH',headers:authHeaders(),body:JSON.stringify({status:'ongoing'})}); }catch{} }}
                                    sx={{ px:1.5, py:0.5, borderRadius:'8px', cursor:'pointer', fontSize:'0.87rem', fontWeight:700,
                                      background:'rgba(245,158,11,0.12)', color:'#9a6010', border:'1px solid rgba(245,158,11,0.25)',
                                      fontFamily:G.dmSans, transition:'all 0.14s', '&:hover':{ background:'rgba(245,158,11,0.2)' } }}>
                                    Start
                                  </Box>
                                )}
                                {t.status==='in-progress' && (
                                  <Box onClick={async ()=>{ setTasks(p=>p.map(x=>x.id===t.id?{...x,status:'completed'}:x)); try{ await fetch(`${API}/api/tasks/${t.id}/status`,{method:'PATCH',headers:authHeaders(),body:JSON.stringify({status:'closed'})}); }catch{} }}
                                    sx={{ px:1.5, py:0.5, borderRadius:'8px', cursor:'pointer', fontSize:'0.87rem', fontWeight:700,
                                      background:'rgba(80,180,100,0.12)', color:'#2d7a3a', border:'1px solid rgba(80,180,100,0.25)',
                                      fontFamily:G.dmSans, transition:'all 0.14s', '&:hover':{ background:'rgba(80,180,100,0.2)' } }}>
                                    Complete
                                  </Box>
                                )}
                                <Box onClick={()=>setTaskCommentDialog(t)}
                                  sx={{ px:1.5, py:0.5, borderRadius:'8px', cursor:'pointer', fontSize:'0.87rem', fontWeight:600,
                                    background:'rgba(255,255,255,0.70)', color:G.muted, border:'1px solid rgba(180,120,80,0.20)',
                                    fontFamily:G.dmSans, transition:'all 0.14s', '&:hover':{ background:'rgba(255,255,255,0.85)' } }}>
                                  Comment
                                </Box>
                                <Box onClick={async ()=>{
                                    if(!window.confirm('Delete this task?')) return;
                                    setTasks(p=>p.filter(x=>x.id!==t.id));
                                    try{ await fetch(`${API}/api/tasks/${t.id}`,{method:'DELETE',headers:authHeaders()}); }catch{}
                                  }}
                                  sx={{ px:1.5, py:0.5, borderRadius:'8px', cursor:'pointer', fontSize:'0.87rem', fontWeight:600,
                                    background:'rgba(239,68,68,0.07)', color:'#b91c1c', border:'1px solid rgba(239,68,68,0.20)',
                                    fontFamily:G.dmSans, transition:'all 0.14s', '&:hover':{ background:'rgba(239,68,68,0.14)' } }}>
                                  Delete
                                </Box>
                              </Box>

                              {/* inline comments */}
                              {t.comments.length>0 && (
                                <Box sx={{ mt:1.5, pt:1.5, borderTop:`1px solid ${G.divider}` }}>
                                  {t.comments.map((cm,ci)=>(
                                    <Box key={ci} sx={{ display:'flex', gap:1, mb:0.8, alignItems:'flex-start' }}>
                                      <Box sx={{ width:22,height:22,borderRadius:'50%',background:'rgba(249,115,22,0.12)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,mt:0.1 }}>
                                        <Typography sx={{ fontSize:'0.87rem',fontWeight:700,color:'#ea580c',fontFamily:G.dmSans }}>M</Typography>
                                      </Box>
                                      <Typography sx={{ fontSize:'0.9rem', color:G.muted, fontFamily:G.dmSans, lineHeight:1.5, fontStyle:'italic' }}>"{cm}"</Typography>
                                    </Box>
                                  ))}
                                </Box>
                              )}
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </Box>
            )}

            {/* ══ SUB 1 — WORKFLOW TRACKER ══ */}
            {taskSubTab===1 && (
              <Box>
                {workflows.map((wf,i)=>(
                  <motion.div key={wf.id} custom={i} variants={fadeUp} initial="hidden" animate="visible">
                    <Card sx={{ ...G.card, mb:2, cursor:'pointer', transition:'all 0.18s', '&:hover':{ transform:'translateY(-2px)', boxShadow:'0 8px 28px rgba(160,80,40,0.10)' } }}
                      onClick={()=>setExpandedWf(expandedWf===wf.id?null:wf.id)}>
                      <CardContent sx={{ p:3 }}>
                        <Box sx={{ display:'flex', alignItems:'center', gap:2 }}>
                          <Box sx={{ width:42,height:42,borderRadius:'12px',flexShrink:0,
                            background:wf.status==='approved'?'rgba(80,180,100,0.12)':wf.status==='rejected'?'rgba(220,80,60,0.12)':'rgba(245,158,11,0.12)',
                            border:`1px solid ${wf.status==='approved'?'rgba(80,180,100,0.25)':wf.status==='rejected'?'rgba(220,80,60,0.25)':'rgba(245,158,11,0.25)'}`,
                            display:'flex',alignItems:'center',justifyContent:'center' }}>
                            {wfIcon[wf.type]}
                          </Box>
                          <Box sx={{ flex:1 }}>
                            <Typography sx={{ fontWeight:700, fontSize:'1.08rem', color:G.text, fontFamily:G.dmSans }}>{wf.title}</Typography>
                            <Typography sx={{ fontSize:'0.87rem', color:G.muted, fontFamily:G.dmSans }}>
                              Submitted {wf.submittedOn} · Updated {wf.updatedOn}
                            </Typography>
                          </Box>
                          <Box sx={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:0.6 }}>
                            {sc(wf.status)}
                            <Typography sx={{ fontSize:'0.84rem', color:G.muted, fontFamily:G.dmSans }}>{expandedWf===wf.id?'▲':'▼'}</Typography>
                          </Box>
                        </Box>

                        <AnimatePresence>
                          {expandedWf===wf.id && (
                            <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }} exit={{ opacity:0, height:0 }} transition={{ duration:0.24 }}>
                              <Box sx={{ mt:2.5, pt:2, borderTop:`1px solid ${G.divider}` }}>
                                <Typography sx={{ fontSize:'1rem', fontWeight:700, color:G.muted, mb:1.8, fontFamily:G.dmSans, letterSpacing:'0.06em', textTransform:'uppercase' }}>Progress</Typography>
                                <Box sx={{ display:'flex', gap:0, position:'relative' }}>
                                  {wf.steps.map((s,si)=>(
                                    <Box key={si} sx={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', position:'relative' }}>
                                      {/* connector line */}
                                      {si<wf.steps.length-1 && (
                                        <Box sx={{ position:'absolute', top:13, left:'50%', right:'-50%', height:2,
                                          background: wf.steps[si+1].done?G.orange:'rgba(200,180,160,0.3)', zIndex:0, transition:'background 0.3s' }}/>
                                      )}
                                      <Box sx={{ width:28,height:28,borderRadius:'50%',zIndex:1,display:'flex',alignItems:'center',justifyContent:'center',
                                        background:s.done?G.orange:'rgba(220,200,180,0.3)',
                                        border:s.done?'none':'2px solid rgba(200,180,160,0.4)',
                                        boxShadow:s.done?'0 2px 8px rgba(249,115,22,0.26)':'none', transition:'all 0.3s' }}>
                                        {s.done ? <CheckCircle sx={{ fontSize:'0.96rem', color:'#fff' }}/> : <RadioButtonUnchecked sx={{ fontSize:'0.96rem', color:G.muted }}/>}
                                      </Box>
                                      <Typography sx={{ fontSize:'1.08rem', color:s.done?'#ea580c':G.muted, fontFamily:G.dmSans, mt:0.8, textAlign:'center', fontWeight:s.done?700:400, lineHeight:1.3 }}>
                                        {s.label}
                                      </Typography>
                                    </Box>
                                  ))}
                                </Box>
                              </Box>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </Box>
            )}

            {/* ══ SUB 2 — APPROVALS ══ */}
            {taskSubTab===2 && (
              <Box>
                {pendingApprovals.length===0 ? (
                  <Card sx={{ ...G.card }}>
                    <CardContent sx={{ p:4, textAlign:'center' }}>
                      <DoneAll sx={{ fontSize:'2.5rem', color:'#5ab468', mb:1.5 }}/>
                      <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.dmSans }}>All caught up!</Typography>
                      <Typography sx={{ color:G.muted, fontFamily:G.dmSans, mt:0.5, fontSize:'0.96rem' }}>No pending approvals at the moment.</Typography>
                    </CardContent>
                  </Card>
                ) : (
                  pendingApprovals.map((wf,i)=>(
                    <motion.div key={wf.id} custom={i} variants={fadeUp} initial="hidden" animate="visible">
                      <Box sx={{ ...G.row, p:2.5, mb:1.5, border:'1px solid rgba(245,158,11,0.3)', background:'rgba(255,248,230,0.7)' }}>
                        <Box sx={{ display:'flex', alignItems:'flex-start', gap:2 }}>
                          <Box sx={{ width:40,height:40,borderRadius:'11px',flexShrink:0,background:'rgba(245,158,11,0.15)',border:'1px solid rgba(245,158,11,0.3)',display:'flex',alignItems:'center',justifyContent:'center' }}>
                            <HourglassEmpty sx={{ color:'#9a6010', fontSize:'1.1rem' }}/>
                          </Box>
                          <Box sx={{ flex:1 }}>
                            <Typography sx={{ fontWeight:700, fontSize:'1.08rem', color:G.text, fontFamily:G.dmSans }}>{wf.title}</Typography>
                            <Typography sx={{ fontSize:'1.08rem', color:G.muted, fontFamily:G.dmSans, mt:0.2 }}>
                              Type: <b>{wf.type.charAt(0).toUpperCase()+wf.type.slice(1)}</b> · Submitted {wf.submittedOn}
                            </Typography>
                            <Box sx={{ mt:1.5 }}>
                              <Typography sx={{ fontSize:'0.96rem', fontWeight:700, color:G.muted, mb:0.8, fontFamily:G.dmSans, textTransform:'uppercase', letterSpacing:'0.06em' }}>Next step</Typography>
                              <Box sx={{ display:'flex', gap:1, flexWrap:'wrap' }}>
                                {wf.steps.map((s,si)=>(
                                  <Chip key={si} size="small" label={s.label}
                                    sx={{ background:s.done?'rgba(80,180,100,0.12)':'rgba(200,180,160,0.15)',
                                      color:s.done?'#2d7a3a':G.muted, fontWeight:s.done?700:400,
                                      fontSize:'0.82rem', fontFamily:G.dmSans,
                                      border:`1px solid ${s.done?'rgba(80,180,100,0.25)':'rgba(200,180,160,0.25)'}`,
                                      textDecoration:s.done?'none':'none' }}/>
                                ))}
                              </Box>
                            </Box>
                          </Box>
                          {sc(wf.status)}
                        </Box>
                      </Box>
                    </motion.div>
                  ))
                )}
              </Box>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Add Task Dialog */}
        <Dialog open={taskDialog} onClose={()=>setTaskDialog(false)} maxWidth="sm" fullWidth
          PaperProps={{ sx:{ ...G.card, background:'rgba(255,255,255,0.97)', backdropFilter:'blur(24px)', boxShadow:'0 24px 64px rgba(160,80,40,0.18)', overflow:'hidden' } }}>
        {/* Orange accent strip like EmployeeOnboarding */}
        <Box sx={{ height:5, background:'linear-gradient(90deg,#f97316,#ea580c)' }} />
          <DialogTitle sx={{ color:G.text, fontWeight:800, fontFamily:G.dmSans, fontSize:'1.15rem', pt:3, pb:1.5, borderBottom:'1px solid rgba(180,120,80,0.12)' }}>
            Add Task
            <IconButton onClick={()=>setTaskDialog(false)} sx={{ position:'absolute',right:8,top:8,color:G.muted }}><Close/></IconButton>
          </DialogTitle>
          <DialogContent sx={{ borderColor:'rgba(180,120,80,0.12)', px:3, pt:2 }}>
            <Grid container spacing={2} sx={{ mt:0.5 }}>
              <Grid size={{ xs: 12 }}><TextField fullWidth size="small" label="Task title" value={newTask.title} onChange={e=>setNewTask(p=>({...p,title:e.target.value}))}/></Grid>
              <Grid size={{ xs: 12 }}><TextField fullWidth size="small" label="Description" multiline rows={3} value={newTask.description} onChange={e=>setNewTask(p=>({...p,description:e.target.value}))}/></Grid>
              <Grid size={{ xs: 6 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Priority</InputLabel>
                  <Select value={newTask.priority} label="Priority" onChange={e=>setNewTask(p=>({...p,priority:e.target.value as any}))}>
                    {['low','medium','high'].map(v=><MenuItem key={v} value={v} sx={{ fontFamily:G.dmSans, textTransform:'capitalize' }}>{v.charAt(0).toUpperCase()+v.slice(1)}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 6 }}><TextField fullWidth size="small" label="Due Date" type="date" value={newTask.dueDate} onChange={e=>setNewTask(p=>({...p,dueDate:e.target.value}))} InputLabelProps={{ shrink:true }}/></Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px:3, pb:3, pt:2, gap:1.5, borderTop:'1px solid rgba(180,120,80,0.12)' }}>
            <Button onClick={()=>setTaskDialog(false)} sx={{ color:G.muted, fontFamily:G.dmSans, borderRadius:'12px', textTransform:'none', fontWeight:600, border:'1px solid rgba(180,120,80,0.25)', '&:hover':{ borderColor:'#f97316', color:'#f97316', bgcolor:'rgba(249,115,22,0.05)' } }}>Cancel</Button>
            <Button variant="contained" disabled={!newTask.title||!newTask.dueDate}
              onClick={async ()=>{
                const tempId = Date.now();
                const today = new Date().toISOString().split('T')[0];
                setTasks(p=>[...p,{ id:tempId, ...newTask, status:'pending' as const, assignedBy:'Self', assignedOn:today, comments:[] }]);
                setTaskDialog(false);
                setNewTask({ title:'', description:'', priority:'medium', dueDate:'' });
                try {
                  const res = await fetch(`${API}/api/tasks`, {
                    method:'POST', headers: authHeaders(),
                    body: JSON.stringify({ title:newTask.title, description:newTask.description, dueDate:newTask.dueDate, priority:newTask.priority }),
                  });
                  if (res.ok) {
                    const saved = await res.json();
                    setTasks(p => p.map(t => t.id===tempId ? { ...t, id: saved.id,
                      status: saved.status==='open'?'pending':saved.status==='ongoing'?'in-progress':'completed' } : t));
                  }
                } catch {}
              }}
              sx={{ background:G.orange, borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, px:3, py:1.1, boxShadow:'0 4px 16px rgba(249,115,22,0.32)', '&:hover':{ background:'linear-gradient(135deg,#ea580c,#c2410c)', transform:'translateY(-1px)' } }}>
              Add Task
            </Button>
          </DialogActions>
        </Dialog>

        {/* Comment Dialog */}
        <Dialog open={!!taskCommentDialog} onClose={()=>setTaskCommentDialog(null)} maxWidth="xs" fullWidth
          PaperProps={{ sx:{ ...G.card, background:'rgba(255,255,255,0.97)', backdropFilter:'blur(24px)', boxShadow:'0 24px 64px rgba(160,80,40,0.18)', overflow:'hidden' } }}>
        {/* Orange accent strip like EmployeeOnboarding */}
        <Box sx={{ height:5, background:'linear-gradient(90deg,#f97316,#ea580c)' }} />
          <DialogTitle sx={{ color:G.text, fontWeight:800, fontFamily:G.dmSans, fontSize:'1.15rem', pt:3, pb:1.5, borderBottom:'1px solid rgba(180,120,80,0.12)' }}>
            Add Comment — {taskCommentDialog?.title}
            <IconButton onClick={()=>setTaskCommentDialog(null)} sx={{ position:'absolute',right:8,top:8,color:G.muted }}><Close/></IconButton>
          </DialogTitle>
          <DialogContent sx={{ borderColor:'rgba(180,120,80,0.12)', px:3, pt:2 }}>
            <TextField fullWidth multiline rows={3} size="small" placeholder="Write a comment…" value={newComment}
              onChange={e=>setNewComment(e.target.value)} sx={{ mt:1, '& .MuiOutlinedInput-root':{ borderRadius:'12px', background:'rgba(255,248,240,0.6)' } }}/>
          </DialogContent>
          <DialogActions sx={{ px:2.5, pb:2 }}>
            <Button onClick={()=>setTaskCommentDialog(null)} sx={{ color:G.muted, fontFamily:G.dmSans, borderRadius:'12px', textTransform:'none', fontWeight:600, border:'1px solid rgba(180,120,80,0.25)', '&:hover':{ borderColor:'#f97316', color:'#f97316', bgcolor:'rgba(249,115,22,0.05)' } }}>Cancel</Button>
            <Button variant="contained" disabled={!newComment.trim()}
              onClick={()=>{
                if(!taskCommentDialog||!newComment.trim()) return;
                setTasks(p=>p.map(t=>t.id===taskCommentDialog.id?{...t,comments:[...t.comments,newComment.trim()]}:t));
                setNewComment(''); setTaskCommentDialog(null);
              }}
              sx={{ background:G.orange, borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, px:3, py:1.1, boxShadow:'0 4px 16px rgba(249,115,22,0.32)', '&:hover':{ background:'linear-gradient(135deg,#ea580c,#c2410c)', transform:'translateY(-1px)' } }}>
              Post
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  };

  /* ══ TAB MAP ══════════════════════════════════════════════════════════ */
  const renderActiveTab = () => {
    switch (activeTab) {
      case 0:  return renderAttendance();
      case 1:  return renderLeave();
      case 2:  return renderTask();
      case 10: return renderProfile();
      case 11: return renderPayslips();
      case 12: return renderLoansReimbursements();
      case 13: return renderOrgChart();
      case 14: return renderAnnouncements();
      case 15: return renderFeedback();
      case 16: return renderNotifications();
      case 17: return renderTravelRequests();
      case 18: return renderBenefits();
      default: return renderHome();
    }
  };

  /* ══ PAGE TITLE MAP ═════════════════════════════════════════════════ */
  const titleMap: Record<number|string,{t:string,s:string}> = {
    [-1]: { t:`Welcome back, ${user?.firstName || 'Intern'}! 👋`, s:'Intern Dashboard · Track your progress and manage your activities' },
     0:   { t:'Attendance',              s:'Track your daily attendance and view records'      },
     1:   { t:'Leave Management',        s:'Apply and manage your leave requests'              },
     2:   { t:'Tasks & Workflow',         s:'Track your assigned tasks and approval requests'   },
    10:   { t:'My Profile',              s:'View and update your personal information'         },
    11:   { t:'Payslips / Stipend',      s:'Monthly stipend and salary breakdown'              },
    12:   { t:'Loans & Reimbursements',  s:'Submit and track loans and expense reimbursements' },
    13:   { t:'Organization Chart',      s:'Your team and reporting structure'                 },
    14:   { t:'Announcements',           s:'Latest HR announcements and updates'               },
    15:   { t:'Feedback & Survey',       s:'Share your internship experience'                  },
    16:   { t:'Notifications',           s:'All your alerts and updates'                       },
    17:   { t:'Travel Requests',         s:'Submit and track travel requests'                  },
    18:   { t:'Benefits',                 s:'Your enrolled benefits and available perks'         },
  } as any;
  const pg = titleMap[activeTab] || titleMap[-1];


  /* ── Logout for Day handler ──────────────────────────────────────────────── */
  const handleOpenLogoutDay = () => {
    setLogoutDayDialog(true);
    setLogoutDone(false);
    setLogoutLocStatus('requesting');
    setLogoutLocation(null);
    setLogoutAddress('');
    setLogoutAccuracy(null);

    if (!navigator.geolocation) { setLogoutLocStatus('denied'); return; }

    // Stop any previous watch
    if (logoutWatchRef.current !== null) { navigator.geolocation.clearWatch(logoutWatchRef.current); logoutWatchRef.current = null; }

    let bestAcc = Infinity;
    let lastGeoAcc = Infinity;

    const reverseGeocode = async (lat: number, lng: number) => {
      try {
        const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=16&addressdetails=1`, { headers: { 'Accept-Language': 'en' } });
        const d = await r.json();
        const a = d?.address || {};
        const cleanStr = (s?: string) => { if (!s) return ''; const str = s.trim(); const nonLatin = (str.match(/[^\u0000-\u024F\s,.\-'()0-9]/g)||[]).length; return nonLatin / Math.max(str.replace(/\s/g,'').length,1) > 0.6 ? '' : str; };
        const locality = cleanStr(a.suburb||a.neighbourhood||a.hamlet||a.village||a.quarter);
        const city = cleanStr(a.city||a.town||a.municipality||a.county);
        const state = cleanStr(a.state);
        const parts = [locality, city, state].filter(Boolean);
        setLogoutAddress(parts.length >= 2 ? parts.join(', ') : (d?.display_name || '').split(',').slice(0,3).join(', ') || `${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      } catch { setLogoutAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`); }
    };

    const onFix = (pos: GeolocationPosition) => {
      const lat = +pos.coords.latitude.toFixed(6);
      const lng = +pos.coords.longitude.toFixed(6);
      const acc = pos.coords.accuracy != null ? Math.round(pos.coords.accuracy) : 9999;
      if (acc < bestAcc) {
        bestAcc = acc;
        setLogoutLocation({ lat, lng });
        setLogoutAccuracy(acc);
        setLogoutLocStatus('granted');
        if (lastGeoAcc === Infinity || lastGeoAcc - acc > 40) { lastGeoAcc = acc; reverseGeocode(lat, lng); }
        if (acc <= 20 && logoutWatchRef.current !== null) { navigator.geolocation.clearWatch(logoutWatchRef.current); logoutWatchRef.current = null; }
      }
    };

    // Quick fix
    navigator.geolocation.getCurrentPosition(onFix, (e) => { if (e.code === 1) setLogoutLocStatus('denied'); }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 });

    // GPS watch
    logoutWatchRef.current = navigator.geolocation.watchPosition(onFix, (e) => { if (e.code === 1) { setLogoutLocStatus('denied'); if (logoutWatchRef.current !== null) { navigator.geolocation.clearWatch(logoutWatchRef.current); logoutWatchRef.current = null; } } }, { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 });

    // Hard ceiling
    setTimeout(() => { if (logoutWatchRef.current !== null) { navigator.geolocation.clearWatch(logoutWatchRef.current); logoutWatchRef.current = null; } }, 30000);
  };

  const handleConfirmLogoutDay = async () => {
    if (!logoutLocation) return;
    setLogoutLoading(true);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLogoutClockTime(now);
    try {
      await fetch(`${API}/api/attendance/mark`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ latitude: logoutLocation.lat, longitude: logoutLocation.lng, address: logoutAddress || null, accuracy: logoutAccuracy ?? null }),
      });
      // Update local attendance state with clock-out
      setAttendance(prev => prev.map(r => r.date === todayStr ? { ...r, clockOut: now } : r));
    } catch { /* ignore — we still log out */ }
    finally { setLogoutLoading(false); setLogoutDone(true); }
    // After brief success display, log out
    setTimeout(() => { if (logout) logout(); else window.location.href = '/login'; }, 2200);
  };

  /* ── Logout-for-Day Dialog UI ─────────────────────────────────────────────── */
  const LogoutDayDialog = () => (
    <Dialog open={logoutDayDialog} onClose={() => { if (!logoutLoading && !logoutDone) { setLogoutDayDialog(false); if (logoutWatchRef.current !== null) { navigator.geolocation.clearWatch(logoutWatchRef.current); logoutWatchRef.current = null; } } }} maxWidth="xs" fullWidth
      PaperProps={{ sx: { ...G.card, background:'rgba(255,255,255,0.97)', backdropFilter:'blur(24px)', boxShadow:'0 24px 80px rgba(160,80,40,0.22)', overflow:'hidden', borderRadius:'24px' } }}>
      {/* Banner */}
      <Box sx={{ background:'linear-gradient(135deg,#1e40af 0%,#2563eb 55%,#60a5fa 100%)', px:3.5, pt:2.8, pb:2.2, position:'relative', overflow:'hidden' }}>
        {[{ top:-20, right:-20, size:100, op:0.1 },{ bottom:-12, right:100, size:56, op:0.08 }].map((c,i)=>(
          <Box key={i} sx={{ position:'absolute', top:c.top??'auto', bottom:(c as any).bottom??'auto', right:c.right, width:c.size, height:c.size, borderRadius:'50%', background:`rgba(255,255,255,${c.op})`, pointerEvents:'none' }}/>
        ))}
        <Box sx={{ display:'flex', alignItems:'center', justifyContent:'space-between', position:'relative', zIndex:1 }}>
          <Box sx={{ display:'flex', alignItems:'center', gap:1.5 }}>
            <Box sx={{ width:44, height:44, borderRadius:'12px', background:'rgba(255,255,255,0.18)', display:'flex', alignItems:'center', justifyContent:'center', border:'1.5px solid rgba(255,255,255,0.35)' }}>
              <Schedule sx={{ fontSize:'1.5rem', color:'#fff' }}/>
            </Box>
            <Box>
              <Typography fontWeight={800} sx={{ color:'#fff', fontFamily:G.dmSans, fontSize:'1.1rem', lineHeight:1.2 }}>Log Out for the Day</Typography>
              <Typography sx={{ color:'rgba(255,255,255,0.78)', fontFamily:G.dmSans, fontSize:'0.88rem' }}>{new Date().toLocaleDateString('en-IN',{ weekday:'long', day:'numeric', month:'long' })}</Typography>
            </Box>
          </Box>
          {!logoutLoading && !logoutDone && (
            <IconButton onClick={() => { setLogoutDayDialog(false); if (logoutWatchRef.current !== null) { navigator.geolocation.clearWatch(logoutWatchRef.current); logoutWatchRef.current = null; } }}
              sx={{ color:'rgba(255,255,255,0.7)', '&:hover':{ color:'#fff', background:'rgba(255,255,255,0.15)' }, borderRadius:'10px', p:0.8 }}><Close sx={{ fontSize:'1.2rem' }}/></IconButton>
          )}
        </Box>
      </Box>

      <Box sx={{ px:3.5, pt:2.5, pb:3 }}>
        {logoutDone ? (
          <motion.div initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} transition={{ type:'spring', stiffness:260 }}>
            <Box sx={{ py:1 }}>
              <Box sx={{ display:'flex', alignItems:'center', gap:1.5, mb:2 }}>
                <Box sx={{ width:48, height:48, borderRadius:'50%', background:'linear-gradient(135deg,#1e40af,#2563eb)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:'0 6px 18px rgba(37,99,235,0.3)' }}>
                  <CheckCircle sx={{ fontSize:'1.6rem', color:'#fff' }}/>
                </Box>
                <Box>
                  <Typography fontWeight={800} sx={{ color:'#1e40af', fontFamily:G.dmSans, fontSize:'1.1rem', lineHeight:1.2 }}>Checked Out!</Typography>
                  <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.87rem' }}>Logging you out…</Typography>
                </Box>
              </Box>
              <Box sx={{ background:'rgba(37,99,235,0.06)', border:'1.5px solid rgba(37,99,235,0.2)', borderRadius:'14px', p:2 }}>
                <Box sx={{ display:'flex', alignItems:'center', gap:0.7, mb:0.8 }}>
                  <AccessTime sx={{ fontSize:'0.95rem', color:'#2563eb' }}/>
                  <Typography sx={{ fontSize:'0.9rem', fontWeight:700, color:G.text, fontFamily:G.dmSans }}>Clock-out: <span style={{ color:'#1e40af' }}>{logoutClockTime}</span></Typography>
                </Box>
                {logoutAddress && (
                  <Box sx={{ display:'flex', alignItems:'flex-start', gap:0.7 }}>
                    <LocationOn sx={{ fontSize:'0.95rem', color:'#2563eb', flexShrink:0, mt:'2px' }}/>
                    <Typography sx={{ fontSize:'0.85rem', color:G.muted, fontFamily:G.dmSans, lineHeight:1.5 }}>{logoutAddress.split(',').slice(0,3).join(', ')}</Typography>
                  </Box>
                )}
              </Box>
            </Box>
          </motion.div>
        ) : (
          <>
            {/* Location status block */}
            <Box sx={{ ...G.row, p:2, mb:2.5, border: logoutLocStatus==='granted' ? '1.5px solid rgba(37,99,235,0.35)' : logoutLocStatus==='denied' ? '1.5px solid rgba(220,80,60,0.35)' : '1px solid rgba(255,255,255,0.8)' }}>
              {(logoutLocStatus==='idle'||logoutLocStatus==='requesting') && (
                <Box sx={{ display:'flex', alignItems:'center', gap:1.5 }}>
                  <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:1.2, ease:'linear' }}>
                    <MyLocation sx={{ fontSize:'1.4rem', color:'#2563eb' }}/>
                  </motion.div>
                  <Box>
                    <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'0.96rem' }}>Getting your location…</Typography>
                    <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.85rem' }}>Required to record your check-out</Typography>
                  </Box>
                </Box>
              )}
              {logoutLocStatus==='denied' && (
                <Box sx={{ display:'flex', alignItems:'center', gap:1.5 }}>
                  <WarningAmber sx={{ fontSize:'1.4rem', color:'#c04040' }}/>
                  <Typography sx={{ color:'#a82020', fontFamily:G.dmSans, fontSize:'0.88rem', fontWeight:600 }}>Location unavailable — please allow location access and retry.</Typography>
                </Box>
              )}
              {logoutLocStatus==='granted' && logoutLocation && (
                <Box>
                  <Box sx={{ display:'flex', alignItems:'center', gap:1, mb:0.6 }}>
                    <CheckCircle sx={{ fontSize:'1.1rem', color:'#2563eb' }}/>
                    <Typography fontWeight={700} sx={{ color:'#1e40af', fontFamily:G.dmSans, fontSize:'0.94rem' }}>Location Captured {logoutAccuracy && logoutAccuracy<=20 ? '✓' : '— Refining…'}</Typography>
                    {logoutAccuracy && <Box sx={{ width:7,height:7,borderRadius:'50%',bgcolor:logoutAccuracy<=20?'#16a34a':logoutAccuracy<=100?'#f97316':'#dc2626',flexShrink:0 }}/>}
                  </Box>
                  <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.85rem', lineHeight:1.5 }}>{logoutAddress || `${logoutLocation.lat.toFixed(6)}, ${logoutLocation.lng.toFixed(6)}`}</Typography>
                </Box>
              )}
            </Box>

            <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.9rem', mb:2.2, lineHeight:1.6 }}>
              This will record your <strong>clock-out time</strong> and location, then sign you out of the dashboard for today.
            </Typography>

            <Box sx={{ display:'flex', gap:1.5 }}>
              <Button fullWidth onClick={() => { setLogoutDayDialog(false); if (logoutWatchRef.current !== null) { navigator.geolocation.clearWatch(logoutWatchRef.current); logoutWatchRef.current = null; } }}
                sx={{ borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, py:1.15, color:G.muted, borderColor:'rgba(180,120,80,0.3)', border:'1px solid rgba(180,120,80,0.3)', '&:hover':{ borderColor:'rgba(180,120,80,0.5)' } }}>
                Cancel
              </Button>
              <Button fullWidth variant="contained" disabled={logoutLocStatus!=='granted' || logoutLoading}
                onClick={handleConfirmLogoutDay}
                sx={{ background:'linear-gradient(135deg,#1e40af,#2563eb)', borderRadius:'12px', fontWeight:800, textTransform:'none', fontFamily:G.dmSans, py:1.15, boxShadow:'0 4px 16px rgba(37,99,235,0.3)', '&:disabled':{ background:'rgba(150,170,220,0.3)', color:'rgba(100,130,200,0.6)' }, '&:hover':{ background:'linear-gradient(135deg,#1e3a8a,#1d4ed8)' } }}>
                {logoutLoading
                  ? <Box sx={{ display:'flex', alignItems:'center', gap:1 }}><motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:1, ease:'linear' }}><Cached sx={{ fontSize:'1.1rem' }}/></motion.div>Recording…</Box>
                  : <Box sx={{ display:'flex', alignItems:'center', gap:0.8 }}><CheckCircleOutline sx={{ fontSize:'1.1rem' }}/>Confirm Logout</Box>
                }
              </Button>
            </Box>
          </>
        )}
      </Box>
    </Dialog>
  );

  const handleMarkLoginAttendance = async () => {
    if (!loginLocation) return;
    setLoginMarkingLoading(true);
    const todayStr = new Date().toISOString().split('T')[0];
    const clockInTime = loginPopupClockTime.current;

    // Optimistic UI update immediately
    setAttendance(prev => {
      const exists = prev.find(r => r.date === todayStr);
      if (exists) return prev.map(r => r.date === todayStr ? { ...r, status:'present', clockIn: clockInTime } : r);
      return [{ date: todayStr, status:'present', clockIn: clockInTime }, ...prev];
    });
    setGpsLocation(loginLocation);
    setLocationStatus('granted');
    // Note: gpsAddress is kept in sync automatically via the useEffect above

    // Persist to DB
    try {
      await fetch(`${API}/api/attendance/mark`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          latitude:  loginLocation.lat,
          longitude: loginLocation.lng,
          address:   loginAddress || null,
          accuracy:  gpsAccuracy ?? null,
        }),
      });
    } catch { /* silently ignore — UI already updated */ }
    finally {
      setLoginMarkingLoading(false);
      setLoginMarkingDone(true);
    }
  };

  /* ── Login Attendance Popup UI ─────────────────────────────────────────── */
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
              background:'rgba(255,255,255,0.97)',
              backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)',
              border:'1px solid rgba(255,255,255,0.85)',
              borderRadius:'24px',
              boxShadow:'0 24px 80px rgba(160,80,40,0.22)',
              overflow:'hidden',
            }}>
              {/* Top gradient banner */}
              <Box sx={{
                background:'linear-gradient(135deg,#ea580c 0%,#f97316 55%,#f0a060 100%)',
                px:3.5, pt:3, pb:2.5, position:'relative', overflow:'hidden',
              }}>
                {/* decorative circles */}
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
                    {(profile.firstName || user?.firstName || user?.first_name || '')?.charAt(0)}{(profile.lastName || user?.lastName || user?.last_name || '')?.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.02rem', lineHeight:1.2 }}>
                      Good {new Date().getHours()<12?'morning':new Date().getHours()<17?'afternoon':'evening'}, {profile.firstName || user?.firstName || user?.first_name || '' || 'there'}!
                    </Typography>
                    <Box sx={{ display:'flex', alignItems:'center', gap:0.6 }}>
                      <AccessTime sx={{ fontSize:'0.92rem', color:'#ea580c' }}/>
                      <Typography sx={{ fontSize:'0.9rem', color:G.muted, fontFamily:G.dmSans }}>{loginPopupClockTime.current}</Typography>
                    </Box>
                  </Box>
                </Box>

                {/* Success state */}
                {loginMarkingDone ? (
                  <motion.div initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} transition={{ type:'spring', stiffness:260 }}>
                    <Box sx={{ py:1 }}>
                      {/* Success icon + title */}
                      <Box sx={{ display:'flex', alignItems:'center', gap:1.5, mb:2.2 }}>
                        <Box sx={{ width:48, height:48, borderRadius:'50%', background:'linear-gradient(135deg,#4ab464,#2d8a42)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:'0 6px 18px rgba(74,180,100,0.3)' }}>
                          <CheckCircle sx={{ fontSize:'1.6rem', color:'#fff' }}/>
                        </Box>
                        <Box>
                          <Typography fontWeight={800} sx={{ color:'#2d7a3a', fontFamily:G.dmSans, fontSize:'1.15rem', lineHeight:1.2 }}>Attendance Marked!</Typography>
                          <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.88rem' }}>Your clock-in has been recorded</Typography>
                        </Box>
                      </Box>

                      {/* Info card — matches the requested format */}
                      <Box sx={{ background:'linear-gradient(135deg,rgba(74,180,100,0.06),rgba(34,197,94,0.04))', border:'1.5px solid rgba(74,180,100,0.3)', borderRadius:'16px', p:2.2, mb:2 }}>
                        {/* Name + role chip */}
                        <Box sx={{ display:'flex', alignItems:'center', justifyContent:'space-between', mb:1.2 }}>
                          <Typography fontWeight={800} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.08rem' }}>
                            {profile.firstName || user?.firstName || user?.first_name || ''} {profile.lastName || user?.lastName || user?.last_name || ''}
                          </Typography>
                          <Chip size="small" label={user?.role || 'Intern'} sx={{ ...G.badge, fontSize:'0.82rem', height:26, px:0.5 }}/>
                        </Box>

                        {/* ID + Department */}
                        <Box sx={{ display:'flex', gap:2, mb:1.4, flexWrap:'wrap' }}>
                          <Box sx={{ display:'flex', alignItems:'center', gap:0.6 }}>
                            <BadgeIcon sx={{ fontSize:'0.92rem', color:'#ea580c' }}/>
                            <Typography sx={{ fontSize:'0.88rem', color:G.muted, fontFamily:G.dmSans }}>ID: <strong style={{ color:G.text }}>{user?.employeeId || user?.employee_id || '—'}</strong></Typography>
                          </Box>
                          <Box sx={{ display:'flex', alignItems:'center', gap:0.6 }}>
                            <Business sx={{ fontSize:'0.92rem', color:'#ea580c' }}/>
                            <Typography sx={{ fontSize:'0.88rem', color:G.muted, fontFamily:G.dmSans }}><strong style={{ color:G.text }}>{user?.department || user?.department_name || '—'}</strong></Typography>
                          </Box>
                        </Box>

                        {/* Clock-in time */}
                        <Box sx={{ display:'flex', alignItems:'center', gap:0.7, mb: loginAddress ? 1 : 0 }}>
                          <AccessTime sx={{ fontSize:'1rem', color:'#2d7a3a' }}/>
                          <Typography sx={{ fontSize:'0.9rem', fontWeight:700, color:G.text, fontFamily:G.dmSans }}>
                            Clock-in: <span style={{ color:'#2d7a3a' }}>{loginPopupClockTime.current}</span>
                          </Typography>
                        </Box>

                        {/* Location */}
                        {loginAddress && (
                          <Box sx={{ display:'flex', alignItems:'flex-start', gap:0.7, mt:0.8 }}>
                            <LocationOn sx={{ fontSize:'1rem', color:'#2d7a3a', flexShrink:0, mt:'1px' }}/>
                            <Typography sx={{ fontSize:'0.88rem', color:G.muted, fontFamily:G.dmSans, lineHeight:1.5 }}>
                              {loginAddress.split(',').slice(0, 3).join(', ')}
                            </Typography>
                          </Box>
                        )}
                      </Box>

                      <Button fullWidth variant="contained" onClick={()=>setLoginAttendPopup(false)} sx={{ background:G.orange, borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, py:1.2, boxShadow:'0 4px 16px rgba(249,115,22,0.35)', '&:hover':{ background:'linear-gradient(135deg,#ea580c,#c2410c)', transform:'translateY(-1px)' } }}>
                        Continue to Dashboard
                      </Button>
                    </Box>
                  </motion.div>
                ) : (
                  <>
                    {/* Location block */}
                    <Box sx={{
                      ...G.row, p:2.2, mb:2.5,
                      border: loginLocStatus==='granted' ? '1.5px solid rgba(74,180,100,0.4)' : loginLocStatus==='denied' ? '1.5px solid rgba(220,80,60,0.35)' : '1px solid rgba(255,255,255,0.80)',
                    }}>
                      {loginLocStatus === 'idle' && (
                        <Box sx={{ display:'flex', alignItems:'center', gap:1.8 }}>
                          <Box sx={{ width:44, height:44, borderRadius:'12px', background:'rgba(249,115,22,0.08)', border:'1px solid rgba(249,115,22,0.22)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                            <MyLocation sx={{ fontSize:'1.4rem', color:'#ea580c' }}/>
                          </Box>
                          <Box sx={{ flex:1 }}>
                            <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'0.98rem' }}>Starting GPS…</Typography>
                            <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.88rem', mt:0.2 }}>Allow location access when your browser asks</Typography>
                          </Box>
                        </Box>
                      )}

                      {loginLocStatus === 'requesting' && (
                        <Box sx={{ display:'flex', alignItems:'center', gap:1.8 }}>
                          <Box sx={{ width:44, height:44, borderRadius:'12px', background:'rgba(249,115,22,0.08)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                            <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:1.2, ease:'linear' }}>
                              <Cached sx={{ fontSize:'1.4rem', color:'#ea580c' }}/>
                            </motion.div>
                          </Box>
                          <Box>
                            <Typography fontWeight={700} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'0.98rem' }}>Waiting for GPS signal…</Typography>
                            <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.88rem', mt:0.2 }}>Move to an open area for a faster lock</Typography>
                          </Box>
                        </Box>
                      )}

                      {loginLocStatus === 'denied' && (
                        <Box sx={{ display:'flex', alignItems:'flex-start', gap:1.8 }}>
                          <Box sx={{ width:44, height:44, borderRadius:'12px', background:'rgba(220,80,60,0.1)', border:'1px solid rgba(220,80,60,0.25)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, mt:0.3 }}>
                            <WarningAmber sx={{ fontSize:'1.4rem', color:'#c04040' }}/>
                          </Box>
                          <Box sx={{ flex:1 }}>
                            <Typography fontWeight={700} sx={{ color:'#a82020', fontFamily:G.dmSans, fontSize:'0.98rem' }}>
                              Location Unavailable
                            </Typography>
                            <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.85rem', mt:0.3, lineHeight:1.6 }}>
                              Click the 🔒 icon in your browser address bar → Site settings → Allow Location, then tap Retry.
                            </Typography>
                          </Box>
                          <Button onClick={handleRequestLoginLocation} variant="contained"
                            sx={{ background:'rgba(220,80,60,0.12)', color:'#a82020', borderRadius:'10px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, fontSize:'0.88rem', px:2, py:0.9, boxShadow:'none', border:'1px solid rgba(220,80,60,0.25)', flexShrink:0, mt:0.3, '&:hover':{ background:'rgba(220,80,60,0.2)' } }}>
                            Retry
                          </Button>
                        </Box>
                      )}

                      {loginLocStatus === 'granted' && loginLocation && (
                        <Box>
                          <Box sx={{ display:'flex', alignItems:'flex-start', gap:1.5, mb:1.5 }}>
                            <Box sx={{ width:44, height:44, borderRadius:'12px', background:'rgba(74,180,100,0.12)', border:'1px solid rgba(74,180,100,0.3)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                              {gpsAccuracy !== null && gpsAccuracy <= 20
                                ? <CheckCircle sx={{ fontSize:'1.4rem', color:'#3a8a4a' }}/>
                                : <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:2.5, ease:'linear' }}>
                                    <MyLocation sx={{ fontSize:'1.4rem', color:'#3a8a4a' }}/>
                                  </motion.div>
                              }
                            </Box>
                            <Box sx={{ flex:1, minWidth:0 }}>
                              <Box sx={{ display:'flex', alignItems:'center', gap:1 }}>
                                <Typography fontWeight={700} sx={{ color:'#2d7a3a', fontFamily:G.dmSans, fontSize:'0.98rem' }}>
                                  {gpsAccuracy !== null && gpsAccuracy <= 20 ? 'Precise GPS Lock ✓' : 'Location Captured — Refining…'}
                                </Typography>
                              </Box>
                              <Typography sx={{ color:G.muted, fontFamily:G.dmSans, fontSize:'0.85rem', mt:0.2, lineHeight:1.5, wordBreak:'break-word' }}>
                                {loginAddress || `${loginLocation.lat.toFixed(6)}, ${loginLocation.lng.toFixed(6)}`}
                              </Typography>
                              {gpsAccuracy !== null && (
                                <Box sx={{ display:'flex', alignItems:'center', gap:0.5, mt:0.5 }}>
                                  <Box sx={{ width:7, height:7, borderRadius:'50%', flexShrink:0,
                                    bgcolor: gpsAccuracy <= 20 ? '#16a34a' : gpsAccuracy <= 100 ? '#f97316' : '#dc2626' }}/>
                                  <Typography sx={{ fontSize:'0.75rem', fontWeight:600, fontFamily:G.dmSans,
                                    color: gpsAccuracy <= 20 ? '#16a34a' : gpsAccuracy <= 100 ? '#c2410c' : '#991b1b' }}>
                                    ±{gpsAccuracy}m &nbsp;·&nbsp;
                                    {gpsAccuracy <= 20   ? '🛰 GPS Lock — Maximum precision'
                                   : gpsAccuracy <= 50   ? '🛰 GPS — Refining…'
                                   : gpsAccuracy <= 200  ? '📶 WiFi/Cell — GPS locking…'
                                   : gpsAccuracy <= 1000 ? '⚠️ Approximate — Move outdoors for GPS'
                                   :                      '⚠️ Coarse — Outdoors for better accuracy'}
                                  </Typography>
                                </Box>
                              )}
                            </Box>
                          </Box>
                          {/* Mini map placeholder with pin */}
                          <Box sx={{
                            borderRadius:'12px', overflow:'hidden', height:120, position:'relative',
                            background:`linear-gradient(135deg, rgba(200,230,210,0.6) 0%, rgba(180,215,195,0.5) 100%)`,
                            border:'1px solid rgba(74,180,100,0.25)',
                          }}>
                            {/* OSM static-style map via iframe */}
                            <iframe
                              title="location-map"
                              src={`https://www.openstreetmap.org/export/embed.html?bbox=${loginLocation.lng-0.003},${loginLocation.lat-0.002},${loginLocation.lng+0.003},${loginLocation.lat+0.002}&layer=mapnik&marker=${loginLocation.lat},${loginLocation.lng}`}
                              style={{ width:'100%', height:'100%', border:'none', display:'block' }}
                              loading="lazy"
                            />
                            {/* coord badge overlay */}
                            <Box sx={{ position:'absolute', bottom:6, left:8, background:'rgba(255,255,255,0.93)', backdropFilter:'blur(6px)', borderRadius:'8px', px:1.2, py:0.4, boxShadow:'0 2px 8px rgba(0,0,0,0.12)' }}>
                              <Typography sx={{ fontSize:'0.78rem', fontWeight:700, color:G.text, fontFamily:G.dmSans, letterSpacing:'0.02em' }}>
                                {loginLocation.lat.toFixed(6)}, {loginLocation.lng.toFixed(6)}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      )}
                    </Box>

                    {/* Action buttons */}
                    <Box sx={{ display:'flex', gap:1.5 }}>
                      <Button fullWidth onClick={()=>setLoginAttendPopup(false)} variant="outlined"
                        sx={{ borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, fontSize:'0.97rem', py:1.2, color:G.muted, borderColor:'rgba(180,120,80,0.30)', '&:hover':{ borderColor:'rgba(180,120,80,0.50)', background:'rgba(249,115,22,0.04)' } }}>
                        Skip for now
                      </Button>
                      <Button fullWidth variant="contained" disabled={loginLocStatus!=='granted' || loginMarkingLoading}
                        onClick={handleMarkLoginAttendance}
                        sx={{ borderRadius:'12px', fontWeight:800, textTransform:'none', fontFamily:G.dmSans, fontSize:'0.97rem', py:1.2, background:G.orange, boxShadow:'0 4px 16px rgba(249,115,22,0.26)', '&:disabled':{ background:'rgba(200,150,100,0.3)', color:'rgba(180,120,80,0.6)' } }}>
                        {loginMarkingLoading
                          ? <Box sx={{ display:'flex', alignItems:'center', gap:1 }}>
                              <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:1, ease:'linear' }}>
                                <Cached sx={{ fontSize:'1.1rem' }}/>
                              </motion.div>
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

  /* ══ RENDER ══════════════════════════════════════════════════════════ */
  return (
    <Box sx={{
      p:{ xs:2, sm:3, md:3 }, minHeight:'100vh', width:'100%', maxWidth:'100%', boxSizing:'border-box',
      background:'transparent',
      fontFamily:G.dmSans,
    }}>
      {/* ── Login Attendance Popup (renders as fixed overlay) ── */}
      <LoginAttendancePopup />

      {/* ── Logout-for-Day Dialog ── */}
      <LogoutDayDialog />

      {/* Header */}
      <motion.div initial={{ opacity:0, y:-16 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.4 }}>
        <Box sx={{ mb:3 }}>
          <Typography variant="h3" fontWeight={800} sx={{ background:'linear-gradient(135deg,#2d1a10 0%,#ea580c 55%,#f97316 100%)', backgroundClip:'text', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', letterSpacing:'-0.02em', mb:0.4, fontFamily:G.dmSans }}>
            {pg.t}
          </Typography>
          <Typography sx={{ fontSize:'1.08rem', color:G.muted, fontFamily:G.dmSans }}>{pg.s}</Typography>
        </Box>
      </motion.div>

      {/* Profile strip (dashboard only) */}
      {activeTab === -1 && <motion.div initial={{ opacity:0, y:14 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.38, delay:0.08 }}>
        <Card sx={{ ...G.card, mb:3 }}>
          <CardContent sx={{ p:{ xs:2, sm:3 }, '&:last-child':{ pb:{ xs:2, sm:3 } } }}>
            <Box sx={{ display:'flex', alignItems:'center', gap:2.5 }}>
              <Avatar sx={{ width:58,height:58, background:G.orange, fontSize:'1.25rem', fontWeight:800, border:'3px solid rgba(255,255,255,0.9)', boxShadow:'0 4px 18px rgba(249,115,22,0.32)', fontFamily:G.dmSans, flexShrink:0 }}>
                {(profile.firstName || user?.firstName || user?.first_name || '')?.charAt(0)}{(profile.lastName || user?.lastName || user?.last_name || '')?.charAt(0)}
              </Avatar>
              <Box sx={{ flex:1, minWidth:0 }}>
                <Typography fontWeight={800} sx={{ color:G.text, fontFamily:G.dmSans, fontSize:'1.2rem', mb:0.5 }}>{profile.firstName || user?.firstName || user?.first_name || ''} {profile.lastName || user?.lastName || user?.last_name || ''}</Typography>
                <Box sx={{ display:'flex', gap:{ xs:1.5, sm:3 }, flexWrap:'wrap' }}>
                  {/* Static info chips */}
                  {[
                    { icon:<BadgeIcon sx={{ fontSize:'1rem',color:'#ea580c' }}/>, text:`ID: ${user?.employeeId||user?.employee_id||''}` },
                    { icon:<Business sx={{ fontSize:'1rem',color:'#ea580c' }}/>,  text:user?.department||user?.department_name||'' },
                  ].map((x,i)=>(
                    <Box key={i} sx={{ display:'flex', alignItems:'center', gap:0.7 }}>
                      {x.icon}
                      <Typography sx={{ fontSize:'0.97rem', color:G.muted, fontFamily:G.dmSans }}>{x.text}</Typography>
                    </Box>
                  ))}

                  {/* Clock-in + location — location only shows after attendance is marked */}
                  <Box sx={{ display:'flex', alignItems:'center', gap:0.8, flexWrap:'wrap' }}>
                    <AccessTime sx={{ fontSize:'1rem', color:'#f97316' }}/>
                    <Typography sx={{ fontSize:'0.97rem', fontWeight:700, color:G.text, fontFamily:G.dmSans }}>
                      {todayAttRec?.clockIn
                        ? `Clock-in: ${todayAttRec.clockIn}`
                        : `Clock-in: ${new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}`}
                    </Typography>

                    {/* Location pill — show as soon as GPS address is resolved, regardless of tab */}
                    {gpsAddress && gpsAddress !== '' ? (
                      <motion.div
                        initial={{ opacity:0, scale:0.85 }}
                        animate={{ opacity:1, scale:1 }}
                        transition={{ type:'spring', stiffness:260, damping:18 }}>
                        <Box sx={{
                          display:'flex', alignItems:'center', gap:0.5,
                          px:1.3, py:0.3, borderRadius:'20px',
                          background:'rgba(80,180,100,0.1)',
                          border:'1px solid rgba(80,180,100,0.3)',
                        }}>
                          <LocationOn sx={{ fontSize:'0.85rem', color:'#2d7a3a', flexShrink:0 }}/>
                          <Typography sx={{
                            fontSize:'0.84rem', fontWeight:600, color:'#2d7a3a',
                            fontFamily:G.dmSans,
                            maxWidth:{ xs:140, sm:220 },
                            whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis',
                          }}>
                            {gpsAddress.split(',').slice(0,2).join(', ')}
                          </Typography>
                        </Box>
                      </motion.div>
                    ) : locationStatus === 'requesting' || gpsWatching ? (
                      /* GPS acquiring — show spinner pill */
                      <Box sx={{
                        display:'flex', alignItems:'center', gap:0.5,
                        px:1.3, py:0.3, borderRadius:'20px',
                        background:'rgba(245,158,11,0.08)',
                        border:'1px solid rgba(245,158,11,0.28)',
                      }}>
                        <Box sx={{
                          width:9, height:9, borderRadius:'50%', flexShrink:0,
                          border:'2px solid rgba(245,158,11,0.35)', borderTopColor:'#f97316',
                          animation:'spin 0.85s linear infinite',
                          '@keyframes spin':{ '0%':{ transform:'rotate(0deg)' }, '100%':{ transform:'rotate(360deg)' } },
                        }}/>
                        <Typography sx={{ fontSize:'0.84rem', color:'#9a6010', fontFamily:G.dmSans }}>
                          Locating…
                        </Typography>
                      </Box>
                    ) : null}
                  </Box>
                </Box>
              </Box>
              <Box sx={{ display:'flex', gap:1.5, alignItems:'center', flexShrink:0 }}>
                <Chip label={user?.role||'Intern'} sx={{ ...G.badge, fontSize:'0.9rem', height:34, px:1 }}/>

                {/* Logout for the Day button */}
                <motion.div whileHover={{ scale:1.03, y:-1 }} whileTap={{ scale:0.96 }} transition={{ type:'spring', stiffness:320 }}>
                  <Button
                    variant="outlined"
                    onClick={handleOpenLogoutDay}
                    startIcon={<Schedule sx={{ fontSize:'1rem' }}/>}
                    sx={{
                      borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans,
                      fontSize:'0.88rem', px:1.8, py:0.85, height:36,
                      color:'#1e40af', borderColor:'rgba(37,99,235,0.35)',
                      background:'rgba(37,99,235,0.06)',
                      '&:hover':{ borderColor:'#2563eb', background:'rgba(37,99,235,0.12)', boxShadow:'0 3px 10px rgba(37,99,235,0.15)' },
                      transition:'all 0.18s',
                    }}>
                    Logout for Day
                  </Button>
                </motion.div>

                <Badge badgeContent={unreadNotifs} sx={{ '& .MuiBadge-badge':{ background:'#f97316', color:'#fff', fontSize:'0.78rem', minWidth:18, height:18 } }}>
                  <Box sx={{ width:40,height:40,borderRadius:'12px',background:'rgba(249,115,22,0.08)',border:'1px solid rgba(249,115,22,0.22)',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer','&:hover':{ background:'rgba(249,115,22,0.16)' },transition:'all 0.15s' }}>
                    <NotificationsNone sx={{ fontSize:'1.3rem', color:'#f97316' }}/>
                  </Box>
                </Badge>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </motion.div>}

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div key={activeTab} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} transition={{ duration:0.26 }}>
          {renderActiveTab()}
        </motion.div>
      </AnimatePresence>

      {/* ── Edit Profile Dialog ──────────────────────────────────────────────
          IMPORTANT: Kept here at the root return, NOT inside ProfileView.
          ProfileView is redeclared on every parent render, so any dialog
          inside it gets unmounted+remounted on each keystroke → flicker.
          At the root level it stays mounted for the lifetime of the component.
      ─────────────────────────────────────────────────────────────────────── */}
      <Dialog open={editProfile} onClose={()=>setEditProfile(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx:{ ...G.card, background:'rgba(255,255,255,0.97)', backdropFilter:'blur(24px)', boxShadow:'0 24px 64px rgba(160,80,40,0.18)', overflow:'hidden' } }}>
        <Box sx={{ height:5, background:'linear-gradient(90deg,#f97316,#ea580c)' }} />
        <DialogTitle sx={{ color:G.text, fontWeight:800, fontFamily:G.dmSans, fontSize:'1.15rem', pt:3, pb:1.5, borderBottom:'1px solid rgba(180,120,80,0.12)' }}>
          Edit Profile
          <IconButton onClick={()=>setEditProfile(false)} sx={{ position:'absolute',right:8,top:8,color:G.muted }}><Close/></IconButton>
        </DialogTitle>
        <DialogContent sx={{ borderColor:'rgba(180,120,80,0.12)', px:3, pt:2 }}>
          {profileSaveErr && (
            <Box sx={{ mt:1.5, mb:0, px:2, py:1.2, borderRadius:'10px', bgcolor:'rgba(239,68,68,0.07)', border:'1px solid rgba(239,68,68,0.2)' }}>
              <Typography sx={{ fontSize:'0.88rem', color:'#b91c1c', fontWeight:600, fontFamily:G.dmSans }}>⚠ {profileSaveErr}</Typography>
            </Box>
          )}
          <Grid container spacing={2} sx={{ mt:0.5 }}>
            {([
              { label:'First Name',        key:'firstName'        },
              { label:'Last Name',         key:'lastName'         },
              { label:'Phone',             key:'phone'            },
              { label:'Email',             key:'email'            },
              { label:'Address',           key:'address'          },
              { label:'Emergency Contact', key:'emergencyContact' },
              { label:'LinkedIn URL',      key:'linkedin'         },
              { label:'GitHub URL',        key:'github'           },
            ] as { label:string; key:string }[]).map(f => (
              <Grid size={{ xs:12, sm:6 }} key={f.key}>
                <TextField
                  fullWidth size="small" label={f.label}
                  value={(editProfileDraft as any)[f.key]}
                  onChange={e => {
                    const val = e.target.value;
                    setEditProfileDraft(d => ({ ...d, [f.key]: val }));
                    // NOTE: do NOT call setProfileSaveErr here — it triggers a
                    // parent re-render on every keystroke which rebuilds inner
                    // function components and causes the flicker bug.
                  }}
                  sx={G.fieldSx}
                />
              </Grid>
            ))}
            <Grid size={{ xs:12 }}>
              <TextField
                fullWidth size="small" label="Bio" multiline rows={3}
                value={editProfileDraft.bio}
                onChange={e => {
                  const val = e.target.value;
                  setEditProfileDraft(d => ({ ...d, bio: val }));
                }}
                sx={G.fieldSx}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px:3, pb:3, pt:2, gap:1.5, borderTop:'1px solid rgba(180,120,80,0.12)' }}>
          <Button onClick={()=>setEditProfile(false)} sx={{ color:G.muted, fontFamily:G.dmSans, borderRadius:'12px', textTransform:'none', fontWeight:600, border:'1px solid rgba(180,120,80,0.25)', '&:hover':{ borderColor:'#f97316', color:'#f97316', bgcolor:'rgba(249,115,22,0.05)' } }}>Cancel</Button>
          <Button variant="contained" disabled={profileSaving}
            onClick={async () => {
              setProfileSaving(true); setProfileSaveErr('');
              try {
                const res = await fetch(`${API}/api/profile`, {
                  method: 'PUT', headers: authHeaders(),
                  body: JSON.stringify({
                    first_name:        editProfileDraft.firstName,
                    last_name:         editProfileDraft.lastName,
                    email:             editProfileDraft.email,
                    phone:             editProfileDraft.phone,
                    address:           editProfileDraft.address,
                    emergency_contact: editProfileDraft.emergencyContact,
                    linkedin:          editProfileDraft.linkedin,
                    github:            editProfileDraft.github,
                    skills:            (editProfileDraft.skills || []).join(','),
                    about_me:          editProfileDraft.bio,
                  }),
                });
                const data = await res.json().catch(() => null);
                if (!res.ok) { setProfileSaveErr(data?.message || 'Save failed'); return; }
                // Always write editProfileDraft directly — never rely on the API
                // returning the full object (it may return just { message: "ok" })
                setProfile({
                  firstName:        editProfileDraft.firstName,
                  lastName:         editProfileDraft.lastName,
                  phone:            editProfileDraft.phone,
                  email:            editProfileDraft.email,
                  address:          editProfileDraft.address,
                  emergencyContact: editProfileDraft.emergencyContact,
                  linkedin:         editProfileDraft.linkedin,
                  github:           editProfileDraft.github,
                  skills:           editProfileDraft.skills,
                  bio:              editProfileDraft.bio,
                });
                setEditProfile(false);
              } catch { setProfileSaveErr('Network error — could not reach server.'); }
              finally { setProfileSaving(false); }
            }}
            sx={{ background:G.orange, borderRadius:'12px', fontWeight:700, textTransform:'none', fontFamily:G.dmSans, px:3, py:1.1, opacity:profileSaving?0.75:1, boxShadow:'0 4px 16px rgba(249,115,22,0.32)', '&:hover':{ background:'linear-gradient(135deg,#ea580c,#c2410c)', transform:'translateY(-1px)' } }}>
            {profileSaving ? 'Saving…' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};