// src/pages/EmployeeOnboarding.tsx
// Named export matches App.tsx: import { EmployeeOnboarding } from './pages/EmployeeOnboarding'

import React, { useState } from 'react';

const API = 'http://localhost:3001';
import {
  Box, Typography, TextField, Button, MenuItem,
  Paper, Alert, IconButton, Avatar, Chip, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, Divider,
} from '@mui/material';
import {
  PersonAdd, CloudUpload, Add, Delete, CheckCircle,
  Person, School, AccountBalance, UploadFile, Badge, FamilyRestroom,
  Email, VpnKey, ContentCopy, MarkEmailRead,
} from '@mui/icons-material';

// ─── Constants ────────────────────────────────────────────────────────────────

// ID prefixes per category — auto-generated when category is selected
const CAT_PREFIX: Record<string, string> = {
  'Employee': 'EMP',
  'Intern':   'INT',
  'Trainee':  'TRN',
};

function generateId(cat: string): string {
  const prefix = CAT_PREFIX[cat] ?? 'EMP';
  const num = String(Math.floor(Math.random() * 900) + 100); // 3-digit: 100–999
  return `${prefix}${num}`;
}

// ── Auto-generate a strong password ──────────────────────────────────────────
function generatePassword(length = 12): string {
  const upper   = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower   = 'abcdefghjkmnpqrstuvwxyz';
  const digits  = '23456789';
  const special = '@#$!%&';
  const all     = upper + lower + digits + special;
  // ensure at least one of each character class
  const pwd = [
    upper  [Math.floor(Math.random() * upper.length)],
    upper  [Math.floor(Math.random() * upper.length)],
    lower  [Math.floor(Math.random() * lower.length)],
    lower  [Math.floor(Math.random() * lower.length)],
    digits [Math.floor(Math.random() * digits.length)],
    digits [Math.floor(Math.random() * digits.length)],
    special[Math.floor(Math.random() * special.length)],
    special[Math.floor(Math.random() * special.length)],
    ...Array.from({ length: length - 8 }, () => all[Math.floor(Math.random() * all.length)]),
  ];
  // shuffle
  for (let i = pwd.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pwd[i], pwd[j]] = [pwd[j], pwd[i]];
  }
  return pwd.join('');
}

const COURSE_STREAMS: Record<string, string[]> = {
  SSLC:  ['N/A'],
  PUC:   ['Science', 'Commerce', 'Arts'],
  BE:    ['N/A'],
  BSc:   ['N/A'],
  BCom:  ['N/A'],
  BA:    ['N/A'],
  BCA:   ['N/A'],
  BTech: ['N/A'],
  Other: ['N/A'],
};

const STREAM_SPECS: Record<string, string[]> = {
  'N/A':    ['N/A'],
  Science:  ['Computer', 'Biology', 'Maths', 'N/A'],
  Commerce: ['Statistics', 'Computer', 'N/A'],
  Arts:     ['History', 'Geography', 'N/A'],
  BE:       ['CS Engineering', 'IS Engineering', 'Electronics & Comm', 'Mechanical', 'Civil'],
  BSc:      ['Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'Biotechnology'],
  BCom:     ['General', 'Accounting & Finance', 'Banking & Insurance'],
  BA:       ['English', 'History', 'Psychology', 'Sociology'],
  BCA:      ['Computer Applications', 'Data Science', 'Cyber Security'],
  BTech:    ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical'],
  SSLC:     ['N/A'],
  PUC:      ['N/A'],
  Other:    ['N/A'],
};

function getSpecs(course: string, stream: string): string[] {
  if (stream && stream !== 'N/A' && STREAM_SPECS[stream]) return STREAM_SPECS[stream];
  return STREAM_SPECS[course] ?? ['N/A'];
}

const ALL_COURSES = ['SSLC', 'PUC', 'BE', 'BSc', 'BCom', 'BA', 'BCA', 'BTech', 'Other'];
const MODES       = ['Regular', 'Distance', 'Online', 'Correspondence'];
const MARKINGS    = ['%', 'CGPA', 'Grade'];
const YEARS       = Array.from({ length: 35 }, (_, i) => String(new Date().getFullYear() - i));
const GENDERS     = ['Male', 'Female', 'Other', 'Prefer not to say'];

const STEPS = [
  { label: 'BASIC',      Icon: Badge },
  { label: 'PERSONAL',   Icon: Person },
  { label: 'PARENTS',    Icon: FamilyRestroom },
  { label: 'ACADEMIC',   Icon: School },
  { label: 'ADDITIONAL', Icon: AccountBalance },
  { label: 'DOCUMENTS',  Icon: UploadFile },
];

// ─── Types ────────────────────────────────────────────────────────────────────

interface Qual {
  course: string; stream: string; spec: string;
  mode: string; year: string; marking: string; marks: string;
}

function makeQual(course = 'Other'): Qual {
  const stream = (COURSE_STREAMS[course] ?? ['N/A'])[0];
  return { course, stream, spec: getSpecs(course, stream)[0], mode: 'Regular', year: String(new Date().getFullYear()), marking: '%', marks: '' };
}

interface FV {
  emp_cat: string; emp_id: string; dept: string; join_date: string;
  salary: string; dur_start: string; dur_end: string; stipend: string; reg_fee: string;
  college_name: string; college_code: string; vtu_approval: string;
  internship_mode: string; cert_purpose: string;
  first: string; last: string; email: string; mobile: string; gender: string;
  address: string; emergency: string; linkedin: string;
  f_name: string; f_mob: string; f_occ: string;
  m_name: string; m_mob: string; m_occ: string;
  acc: string; bank: string; branch: string; ifsc: string; bank_ph: string;
  hod_name: string; hod_mob: string;
  client: string; client_loc: string; cert_prov: string;
  // New fields
  skills: string; languages: string;
  exp_company: string; exp_role: string; exp_years: string; exp_desc: string;
}

function initFV(): FV {
  return {
    emp_cat: '', emp_id: '', dept: '', join_date: '',
    salary: '', dur_start: '', dur_end: '', stipend: 'no', reg_fee: '',
    college_name: '', college_code: '', vtu_approval: '', internship_mode: '', cert_purpose: '',
    first: '', last: '', email: '', mobile: '', gender: '',
    address: '', emergency: '', linkedin: '',
    f_name: '', f_mob: '', f_occ: '',
    m_name: '', m_mob: '', m_occ: '',
    acc: '', bank: '', branch: '', ifsc: '', bank_ph: '',
    hod_name: '', hod_mob: '',
    client: 'no', client_loc: '', cert_prov: 'no',
    skills: '', languages: '',
    exp_company: '', exp_role: '', exp_years: '', exp_desc: '',
  };
}

type Cert = { file: File | null; caption: string };

// ─── Field style ──────────────────────────────────────────────────────────────

const SX: object = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px', fontSize: '1.05rem', background: 'rgba(255,255,255,0.72)',
    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
    '&:hover fieldset': { borderColor: '#f97316' },
    '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: '2px' },
  },
  '& .MuiInputLabel-root': { fontSize: '1rem', color: '#9a7060' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#f97316' },
  '& .MuiInputBase-input': { py: '14px', px: '14px' },
};

// ─── ALL sub-components at MODULE level (never inside main) ───────────────────

function TopBar({ step }: { step: number }) {
  return (
    <Box sx={{ bgcolor: 'rgba(255,255,255,0.62)', backdropFilter:'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.75)', px: { xs: 2, sm: 6 }, py: 3.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', maxWidth: '100%', mx: 'auto' }}>
        {STEPS.map((s, i) => {
          const done = i < step, cur = i === step;
          const IC = s.Icon;
          return (
            <React.Fragment key={i}>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: { xs: 56, sm: 80 } }}>
                <Box sx={{
                  width: { xs: 48, sm: 60 }, height: { xs: 48, sm: 60 }, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 0.8,
                  bgcolor: done ? '#22c55e' : cur ? '#f97316' : 'rgba(255,255,255,0.6)',
                  border: `2px solid ${done ? '#22c55e' : cur ? '#f97316' : 'rgba(180,120,80,.25)'}`,
                  color: done || cur ? '#fff' : '#9ca3af', transition: 'all .2s',
                }}>
                  {done ? <CheckCircle sx={{ fontSize: { xs: 24, sm: 28 } }} /> : <IC sx={{ fontSize: { xs: 22, sm: 26 } }} />}
                </Box>
                <Typography sx={{
                  fontSize: { xs: '0.58rem', sm: '0.72rem' }, fontWeight: 700, letterSpacing: 0.8,
                  color: done ? '#22c55e' : cur ? '#f97316' : '#b08878', textAlign: 'center',
                }}>
                  {s.label}
                </Typography>
              </Box>
              {i < STEPS.length - 1 && (
                <Box sx={{
                  flex: 1, height: 4, mx: { xs: 0.5, sm: 1 }, mb: 3.5, borderRadius: 2,
                  bgcolor: i < step ? '#22c55e' : 'rgba(180,120,80,.2)', transition: 'background .3s',
                }} />
              )}
            </React.Fragment>
          );
        })}
      </Box>
    </Box>
  );
}

function SecTitle({ t, sub }: { t: string; sub?: string }) {
  return (
    <Box sx={{ textAlign: 'center', mb: 3.5 }}>
      <Typography sx={{ fontWeight: 700, fontSize: '1.5rem', color: '#2d1a10' }}>{t}</Typography>
      <Box sx={{ width: 56, height: 4, bgcolor: '#f97316', mx: 'auto', borderRadius: 2, mt: 0.8 }} />
      {sub && <Typography variant="body1" sx={{ color: '#9a7060', mt: 1, fontSize: '1rem' }}>{sub}</Typography>}
    </Box>
  );
}

function SCard({ children }: { children: React.ReactNode }) {
  return (
    <Paper elevation={0} sx={{ border: '1px solid rgba(255,255,255,0.85)', borderRadius: '18px', p: { xs: 3, sm: 4 }, mb: 3, background: 'rgba(255,255,255,0.62)', backdropFilter: 'blur(20px) saturate(160%)', boxShadow: '0 4px 24px rgba(160,80,40,.08)', animation: 'fadeUp .4s both' }}>
      {children}
    </Paper>
  );
}

function SCardTitle({ t }: { t: string }) {
  return (
    <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', color: '#5a3a2a', mb: 2.5, pb: 1.5, borderBottom: '1px solid rgba(180,120,80,.15)' }}>
      {t}
    </Typography>
  );
}

function G3({ children }: { children: React.ReactNode }) {
  return <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 2.5 }}>{children}</Box>;
}

function G2({ children }: { children: React.ReactNode }) {
  return <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>{children}</Box>;
}

function YesNo({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Box>
      <Typography sx={{ fontSize: '0.82rem', color: '#6b7280', mb: 1 }}>{label}</Typography>
      <Box sx={{ display: 'flex', gap: 1 }}>
        {['yes', 'no'].map(v => (
          <Box key={v} onClick={() => onChange(v)} sx={{
            px: 2.5, py: 0.7, borderRadius: '20px', cursor: 'pointer', userSelect: 'none',
            fontSize: '0.82rem', fontWeight: 600, border: '1.5px solid', transition: 'all .15s',
            borderColor: value === v ? '#f97316' : '#d1d5db',
            bgcolor: value === v ? 'rgba(249,115,22,.08)' : '#f9fafb',
            color: value === v ? '#4338ca' : '#6b7280',
          }}>{v === 'yes' ? 'Yes' : 'No'}</Box>
        ))}
      </Box>
    </Box>
  );
}

function FileBox({ id, label, file, accept, onChange, Icon }: {
  id: string; label: string; file: File | null; accept: string;
  onChange: (f: File | null) => void; Icon?: React.ElementType;
}) {
  const IC = Icon ?? CloudUpload;
  return (
    <Box>
      <input type="file" id={id} accept={accept} style={{ display: 'none' }}
        onChange={e => onChange(e.target.files?.[0] ?? null)} />
      <label htmlFor={id}>
        <Box sx={{
          border: '2px dashed #d1d5db', borderRadius: '10px', p: 2.5, cursor: 'pointer',
          textAlign: 'center', bgcolor: file ? '#f0fdf4' : '#fafafa', transition: 'all .2s',
          '&:hover': { borderColor: '#f97316', bgcolor: 'rgba(249,115,22,.08)' },
        }}>
          <Box sx={{ color: file ? '#10b981' : '#9ca3af', mb: 0.5 }}>
            {file ? <CheckCircle sx={{ fontSize: 26 }} /> : <IC sx={{ fontSize: 26 }} />}
          </Box>
          <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: file ? '#22c55e' : '#f97316' }}>
            {file ? file.name : label}
          </Typography>
          {file && <Typography variant="caption" sx={{ color: '#9ca3af' }}>{(file.size / 1024).toFixed(1)} KB</Typography>}
        </Box>
      </label>
    </Box>
  );
}

function QualCard({ q, idx, removable, onRemove, onChange, errs = {}, minYear }: {
  q: Qual; idx: number; removable: boolean; onRemove: () => void;
  onChange: (key: keyof Qual, val: string) => void;
  errs?: Record<string, string>;
  minYear?: string; // earliest allowed year (year of previous qual)
}) {
  const streams  = COURSE_STREAMS[q.course] ?? ['N/A'];
  const specs    = getSpecs(q.course, q.stream);
  const e        = (k: string) => errs[`qual_${k}_${idx}`];
  const hasErr   = Object.keys(errs).some(k => k.endsWith(`_${idx}`));

  // Build the year dropdown filtered by minYear
  const availYears = YEARS.filter(y => !minYear || Number(y) >= Number(minYear));

  // Marks input type & validation hint
  const isPercent = q.marking === '%';
  const isCgpa    = q.marking === 'CGPA';
  const isGrade   = q.marking === 'Grade';
  const marksHint = isPercent ? '0 – 100' : isCgpa ? '0.0 – 10.0' : 'e.g. A, B+, O';
  const marksType = isGrade ? 'text' : 'text'; // always text; we validate on Next

  return (
    <Paper elevation={0} sx={{
      border: `1.5px solid ${hasErr ? 'rgba(239,68,68,.4)' : 'rgba(255,255,255,0.85)'}`,
      borderRadius: '18px', p: { xs: 2.5, sm: 3.5 }, mb: 3,
      background: hasErr ? 'rgba(255,245,245,0.85)' : 'rgba(255,255,255,0.62)',
      backdropFilter: 'blur(20px) saturate(160%)',
      boxShadow: hasErr ? '0 4px 24px rgba(239,68,68,.1)' : '0 4px 24px rgba(160,80,40,.08)',
      animation: 'fadeUp .4s both',
    }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{
            width: 32, height: 32, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: hasErr ? 'linear-gradient(135deg,#ef4444,#dc2626)' : 'linear-gradient(135deg,#f97316,#fb923c)',
            color: '#fff', fontWeight: 800, fontSize: '0.8rem',
          }}>{idx + 1}</Box>
          <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: '#111827' }}>
            {q.course || `Qualification ${idx + 1}`}
          </Typography>
          {idx < 2 && <Chip label="Required" size="small" sx={{ bgcolor: 'rgba(249,115,22,.1)', color: '#c2410c', fontWeight: 700, fontSize: '0.68rem', height: 20 }} />}
        </Box>
        {removable
          ? <Button size="small" startIcon={<Delete sx={{ fontSize: 14 }} />} onClick={onRemove}
              sx={{ color: '#9ca3af', textTransform: 'none', fontSize: '0.78rem', '&:hover': { color: '#ef4444', bgcolor: '#fef2f2' } }}>
              Remove
            </Button>
          : <Typography sx={{ color: '#e5e7eb' }}>···</Typography>}
      </Box>

      {/* Row 1: Course · Stream · Specialization */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 2.5, mb: 2.5 }}>
        <TextField select label="Course *" value={q.course} sx={SX}
          error={!!e('course')} helperText={e('course') || ' '}
          onChange={ev => onChange('course', ev.target.value)}>
          {ALL_COURSES.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
        </TextField>
        <TextField select label="Stream *" value={q.stream} sx={SX}
          error={!!e('stream')} helperText={e('stream') || ' '}
          onChange={ev => onChange('stream', ev.target.value)}>
          {streams.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
        </TextField>
        <TextField select label="Specialization *" value={q.spec} sx={SX}
          error={!!e('spec')} helperText={e('spec') || ' '}
          onChange={ev => onChange('spec', ev.target.value)}>
          {specs.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
        </TextField>
      </Box>

      {/* Row 2: Mode · Passing Year · Marking System */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 2.5, mb: 2.5 }}>
        <TextField select label="Mode of Study" value={q.mode} sx={SX}
          helperText=" "
          onChange={ev => onChange('mode', ev.target.value)}>
          {MODES.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
        </TextField>
        <TextField select label="Passing Year *" value={q.year} sx={SX}
          error={!!e('year')}
          helperText={e('year') || (minYear ? `Must be ≥ ${minYear}` : 'Year of passing')}
          onChange={ev => onChange('year', ev.target.value)}>
          {availYears.length > 0
            ? availYears.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)
            : <MenuItem value="" disabled>No years available</MenuItem>}
        </TextField>
        <TextField select label="Marking System" value={q.marking} sx={SX}
          helperText=" "
          onChange={ev => onChange('marking', ev.target.value)}>
          {MARKINGS.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
        </TextField>
      </Box>

      {/* Row 3: Marks / Grade — full width */}
      <TextField
        fullWidth
        label={`Marks / Grade * ${isPercent ? '(0–100%)' : isCgpa ? '(0.0–10.0 CGPA)' : '(Grade: O / A+ / A / B+ / B / C / F)'}`}
        value={q.marks}
        placeholder={marksHint}
        type={marksType}
        inputProps={isPercent ? { min: 0, max: 100, step: 0.01 } : isCgpa ? { min: 0, max: 10, step: 0.01 } : {}}
        sx={SX}
        error={!!e('marks')}
        helperText={e('marks') || `Enter ${isPercent ? 'percentage (e.g. 85.5)' : isCgpa ? 'CGPA (e.g. 8.7)' : 'grade letter (e.g. A+, O, B)'}`}
        onChange={ev => {
          let val = ev.target.value;
          // % and CGPA: strip non-numeric except dot
          if (isPercent || isCgpa) val = val.replace(/[^0-9.]/g, '').replace(/(\..*?)\./g, '$1');
          // Grade: letters, +, - only
          if (isGrade) val = val.replace(/[^A-Za-z+\-]/g, '').slice(0, 3).toUpperCase();
          onChange('marks', val);
        }}
      />
    </Paper>
  );
}

// ─── MAIN — named export ──────────────────────────────────────────────────────

export function EmployeeOnboarding() {
  const [step, setStep]         = useState(0);
  const [fv, setFv]             = useState<FV>(initFV());
  const [msg, setMsg]           = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy]         = useState(false);
  const [quals, setQuals]       = useState<Qual[]>([makeQual('SSLC'), makeQual('PUC')]);
  const [photo, setPhoto]       = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState('');
  const [certs, setCerts]       = useState<Cert[]>([{ file: null, caption: '' }]);
  const [gReview, setGReview]   = useState<File | null>(null);
  const [ppt, setPpt]           = useState<File | null>(null);
  const [resume, setResume]     = useState<File | null>(null);

  // Per-step validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  function clrErr(k: string) { setErrors(p => { const n = { ...p }; delete n[k]; return n; }); }

  // Credentials dialog state
  const [credDlg,    setCredDlg]    = useState(false);
  const [credData,   setCredData]   = useState<{ username: string; password: string; email: string; name: string } | null>(null);
  const [emailSent,  setEmailSent]  = useState(false);
  const [copiedField, setCopiedField] = useState<'username' | 'password' | null>(null);

  // Fields that must contain ONLY letters (+ space/apostrophe/hyphen)
  const NAME_FIELDS: (keyof FV)[] = [
    'first','last','f_name','m_name','f_occ','m_occ',
    'bank','branch','hod_name','exp_company','exp_role',
    'college_name',
  ];
  // Fields that must contain ONLY digits
  const NUM_FIELDS: (keyof FV)[] = [
    'mobile','emergency','f_mob','m_mob','bank_ph','hod_mob','acc',
  ];

  function upd(k: keyof FV, v: string) {
    // Enforce letter-only for name fields
    if (NAME_FIELDS.includes(k)) {
      v = v.replace(/[^A-Za-z\s\'\-]/g, '');
    }
    // Enforce digit-only for phone/number fields
    if (NUM_FIELDS.includes(k)) {
      v = v.replace(/\D/g, '');
    }
    // Salary, reg_fee, exp_years: numeric with decimal
    if (k === 'salary' || k === 'reg_fee' || k === 'exp_years') {
      v = v.replace(/[^0-9.]/g, '').replace(/(\..*?)\./g, '$1');
    }
    setFv(p => {
      const n = { ...p, [k]: v };
      if (k === 'emp_cat' && v) { n.emp_id = generateId(v); }
      return n;
    });
    clrErr(k as string);
  }

  function updQual(i: number, key: keyof Qual, val: string) {
    // For marks field: allow only digits and one dot
    if (key === 'marks') val = val.replace(/[^0-9.A-Za-z+\-]/g, '').replace(/(\..*?)\./g, '$1');
    setQuals(prev => prev.map((q, qi) => {
      if (qi !== i) return q;
      const u = { ...q, [key]: val };
      if (key === 'course') { u.stream = (COURSE_STREAMS[val] ?? ['N/A'])[0]; u.spec = getSpecs(val, u.stream)[0]; }
      if (key === 'stream') { u.spec = getSpecs(u.course, val)[0]; }
      return u;
    }));
    clrErr(`qual_${key}_${i}`);
  }

  const addQual = () => setQuals(q => [...q, makeQual()]);
  const rmQual  = (i: number) => setQuals(q => q.filter((_, x) => x !== i));
  const addCert = () => setCerts(c => [...c, { file: null, caption: '' }]);
  const rmCert  = (i: number) => setCerts(c => c.filter((_, x) => x !== i));
  const setCertFile = (i: number, file: File | null) => setCerts(c => c.map((x, xi) => xi === i ? { ...x, file } : x));
  const setCertCap  = (i: number, caption: string)   => setCerts(c => c.map((x, xi) => xi === i ? { ...x, caption } : x));

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) { setPhoto(file); setPhotoUrl(URL.createObjectURL(file)); }
  }

  async function submit() {
    // ── Validate required fields ─────────────────────────────────────────────
    const finalErrs: Record<string,string> = {};
    if (!fv.emp_cat) finalErrs.emp_cat = 'Category is required';
    if (!fv.emp_id)  finalErrs.emp_id  = 'Employee ID is missing';
    if (!fv.first.trim()) finalErrs.first = 'First name is required';
    if (!fv.last.trim())  finalErrs.last  = 'Last name is required';
    if (!fv.email.trim()) finalErrs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fv.email.trim())) finalErrs.email = 'Invalid email address';
    if (!fv.dept.trim()) finalErrs.dept = 'Department is required';
    if (!fv.join_date) finalErrs.join_date = 'Joining date is required';

    if (Object.keys(finalErrs).length > 0) {
      setErrors(finalErrs);
      setMsg({ type: 'error', text: 'Some required fields are missing. Please review all steps.' });
      return;
    }

    setBusy(true);
    setMsg(null);

    const username = fv.emp_id;
    const password = generatePassword(12);
    const empEmail = fv.email.trim();
    const empName  = `${fv.first} ${fv.last}`.trim() || 'New Member';

    // ── Read JWT token — scan EVERY key in localStorage exhaustively ─────────
    // The app stores the token after login; we don't know the exact key name,
    // so we search all keys for any value that looks like a JWT (starts with
    // "ey" and has 3 dot-separated parts).
    let token = '';
    try {
      // Helper: extract a JWT string from any value (string or nested object)
      const extractJwt = (raw: string): string => {
        // Direct JWT string
        if (raw.startsWith('ey') && raw.split('.').length === 3) return raw;
        // JSON object containing a JWT
        try {
          const parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== 'object') return '';
          // Check common key names at any depth
          const dig = (obj: any): string => {
            for (const v of Object.values(obj)) {
              if (typeof v === 'string' && v.startsWith('ey') && v.split('.').length === 3) return v;
              if (v && typeof v === 'object') { const f = dig(v); if (f) return f; }
            }
            return '';
          };
          return dig(parsed);
        } catch { return ''; }
      };

      // 1. Try well-known key names first (fast path)
      const knownKeys = [
        'hrms_auth', 'auth', 'authData', 'auth_data',
        'token', 'jwt', 'accessToken', 'access_token',
        'user', 'session', 'hrms_token', 'hrms_user',
      ];
      for (const key of knownKeys) {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const found = extractJwt(raw);
        if (found) { token = found; break; }
      }

      // 2. Fallback: scan every localStorage key
      if (!token) {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (!key) continue;
          const raw = localStorage.getItem(key);
          if (!raw) continue;
          const found = extractJwt(raw);
          if (found) { token = found; break; }
        }
      }
    } catch { token = ''; }

    if (!token) {
      // No token found — user is not logged in. Block submission.
      setBusy(false);
      setMsg({ type: 'error', text: '🔒 You must be logged in to onboard an employee. Please log in first.' });
      return;
    }

    console.log('🔑 Token found:', token.slice(0, 20) + '…');

    // ── Payload — only the fields the backend /api/onboarding maps to DB columns
    const payload = {
      emp_cat:   fv.emp_cat,   // → category
      emp_id:    fv.emp_id,    // → employee_id
      first:     fv.first,     // → first_name
      last:      fv.last,      // → last_name
      email:     fv.email,     // → email
      mobile:    fv.mobile,    // → mobile_number
      gender:    fv.gender,    // → gender
      address:   fv.address,   // → country
      dept:      fv.dept,      // → position
      join_date: fv.join_date, // → join_date
      salary:    fv.salary,    // → users.salary
      password,                // backend bcrypt-hashes this
      username,
    };

    let onboardOk = false;

    try {
      // ── 1. POST /api/onboarding (requires auth — backend uses req.user.id) ──
      const onboardRes = await fetch(`${API}/api/onboarding`, {
        method:  'POST',
        headers: {
          'Content-Type':  'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      let resBody: any = {};
      try { resBody = await onboardRes.json(); } catch { /* non-JSON body */ }

      if (!onboardRes.ok) {
        const errMsg = resBody?.message || `Server error ${onboardRes.status}`;
        console.error('❌ /api/onboarding failed:', onboardRes.status, errMsg);
        throw new Error(errMsg);
      }

      console.log('✅ Onboarding saved to DB:', resBody);
      onboardOk = true;

      // ── 2. Send credentials email ─────────────────────────────────────────
      const emailRes = await fetch(`${API}/api/send-credentials`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to:       empEmail,
          name:     empName,
          username,
          password,
          emp_id:   fv.emp_id,
          dept:     fv.dept,
          joinDate: fv.join_date,
        }),
      });
      setEmailSent(emailRes.ok);
      setMsg({ type: 'success', text: `✅ ${empName} onboarded successfully! Record saved to employee_onboarding table.` });

    } catch (err: any) {
      console.error('❌ Onboarding submit error:', err.message);
      setMsg({ type: 'error', text: err.message || 'Failed to save. Check the browser console for details.' });
      setEmailSent(false);
    }

    // ── 3. Show credentials dialog so admin can record them ──────────────────
    setCredData({ username, password, email: empEmail, name: empName });
    setCredDlg(true);
    setBusy(false);

    // ── 4. Reset form only on success ────────────────────────────────────────
    if (onboardOk) {
      setStep(0); setFv(initFV());
      setQuals([makeQual('SSLC'), makeQual('PUC')]);
      setPhoto(null); setPhotoUrl('');
      setCerts([{ file: null, caption: '' }]);
      setGReview(null); setPpt(null); setResume(null);
    }
  }

  function copyToClipboard(text: string, field: 'username' | 'password') {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    });
  }

  // ── THE FIX: plain function returning JSX via switch — never a <Component /> ─
  function renderBody() {
    const errorList = Object.values(errors);
    const errBanner = errorList.length > 0 ? (
      <Box sx={{ mb: 2.5, p: 2, borderRadius: '12px', bgcolor: 'rgba(239,68,68,.07)', border: '1px solid rgba(239,68,68,.25)', display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
        <Box sx={{ color: '#ef4444', mt: '2px', flexShrink: 0 }}>⚠</Box>
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: '#dc2626', mb: 0.5 }}>
            Please fix {errorList.length} error{errorList.length > 1 ? 's' : ''} before continuing
          </Typography>
          {errorList.slice(0, 3).map((e, i) => (
            <Typography key={i} variant="caption" sx={{ color: '#b91c1c', display: 'block', lineHeight: 1.6 }}>• {e}</Typography>
          ))}
          {errorList.length > 3 && <Typography variant="caption" sx={{ color: '#b91c1c' }}>• and {errorList.length - 3} more…</Typography>}
        </Box>
      </Box>
    ) : null;
    switch (step) {

      case 0: return (
        <>{errBanner}
          <SecTitle t="Basic Details" sub="Employment type & role" />
          <SCard>
            <G3>
              <TextField select label="Category *" value={fv.emp_cat} sx={SX} error={!!errors.emp_cat} helperText={errors.emp_cat} onChange={e => upd('emp_cat', e.target.value)}>
                {['Employee', 'Intern', 'Trainee'].map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
              </TextField>

              {/* Auto-generated ID — read only, set when category is chosen */}
              <TextField
                label="Employee ID"
                value={fv.emp_id}
                InputLabelProps={{ shrink: true }}
                InputProps={{ readOnly: true }}
                placeholder="e.g. INT001"
                helperText={fv.emp_id ? '✓ Auto-generated' : 'Select a category first'}
                FormHelperTextProps={{ sx: { fontSize: '0.72rem', color: fv.emp_id ? '#10b981' : '#9ca3af', mt: 0.5 } }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px', fontSize: '0.875rem',
                    bgcolor: fv.emp_id ? '#f0fdf4' : '#f9fafb',
                    '& fieldset': { borderColor: fv.emp_id ? '#10b981' : '#d1d5db' },
                    fontWeight: fv.emp_id ? 700 : 400,
                    color: fv.emp_id ? '#22c55e' : '#9ca3af',
                  },
                  '& .MuiInputLabel-root': { fontSize: '0.82rem', color: '#6b7280' },
                  '& .MuiInputLabel-root.Mui-focused': { color: '#f97316' },
                }}
              />
              <TextField label="Department *" value={fv.dept} sx={SX} error={!!errors.dept} helperText={errors.dept} onChange={e => upd('dept', e.target.value)} />
              <TextField label="Joining Date *" type="date" value={fv.join_date} sx={SX}
                InputLabelProps={{ shrink: true }} error={!!errors.join_date} helperText={errors.join_date} onChange={e => upd('join_date', e.target.value)} />
              {fv.emp_cat === 'Employee' && (
                <TextField label="Salary (₹)" type="number" value={fv.salary} sx={SX} error={!!errors.salary} helperText={errors.salary} onChange={e => upd('salary', e.target.value)} />
              )}
              <TextField label="Registration Fee (₹)" value={fv.reg_fee} sx={SX} onChange={e => upd('reg_fee', e.target.value)} />
            </G3>
            {(fv.emp_cat === 'Intern' || fv.emp_cat === 'Trainee') && (
              <Box sx={{ mt: 2.5 }}>
                <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.8, mb: 1.5 }}>
                  Duration
                </Typography>
                <G2>
                  <TextField label="Start Date" type="date" value={fv.dur_start} sx={SX}
                    InputLabelProps={{ shrink: true }} onChange={e => upd('dur_start', e.target.value)} />
                  <TextField label="End Date" type="date" value={fv.dur_end} sx={SX}
                    InputLabelProps={{ shrink: true }} error={!!errors.dur_end} helperText={errors.dur_end} onChange={e => upd('dur_end', e.target.value)} />
                </G2>
                <Box sx={{ mt: 2 }}><YesNo label="Stipend Provided?" value={fv.stipend} onChange={v => upd('stipend', v)} /></Box>
              </Box>
            )}
          </SCard>

          {/* College & Internship details — shown for Intern/Trainee only */}
          {(fv.emp_cat === 'Intern' || fv.emp_cat === 'Trainee') && (
            <SCard>
              <SCardTitle t="College & Internship Details" />
              <G3>
                <TextField label="College Name" value={fv.college_name} sx={SX}
                  onChange={e => upd('college_name', e.target.value)} />
                <TextField label="College Code" value={fv.college_code} sx={SX}
                  onChange={e => upd('college_code', e.target.value)} />
                <TextField select label="VTU Approval" value={fv.vtu_approval} sx={SX}
                  onChange={e => upd('vtu_approval', e.target.value)}>
                  {['Yes', 'No'].map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
                </TextField>
                <TextField select label="Internship Mode" value={fv.internship_mode} sx={SX}
                  onChange={e => upd('internship_mode', e.target.value)}>
                  {['Online', 'Offline', 'Hybrid'].map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
                </TextField>
                <TextField select label="Certificate Purpose" value={fv.cert_purpose} sx={SX}
                  onChange={e => upd('cert_purpose', e.target.value)}>
                  {['Academic Requirement', 'Skill Development', 'Career Advancement', 'Project Work', 'Other']
                    .map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
                </TextField>
              </G3>
            </SCard>
          )}

          {/* Skills & Languages — shown for ALL categories */}
          {fv.emp_cat && (
            <SCard>
              <SCardTitle t="Skills & Languages" />
              <G3>
                <TextField
                  fullWidth
                  label="Skills"
                  value={fv.skills}
                  placeholder="e.g. React, Node.js, Python, MS Excel"
                  helperText="Separate multiple skills with commas"
                  FormHelperTextProps={{ sx: { fontSize: '0.72rem', color: '#9a7060', mt: 0.5 } }}
                  sx={{ ...SX, gridColumn: 'span 3' }}
                  onChange={e => upd('skills', e.target.value)}
                />
                <TextField
                  fullWidth
                  label="Languages Known"
                  value={fv.languages}
                  placeholder="e.g. English, Kannada, Hindi, Tamil"
                  helperText="Separate multiple languages with commas"
                  FormHelperTextProps={{ sx: { fontSize: '0.72rem', color: '#9a7060', mt: 0.5 } }}
                  sx={{ ...SX, gridColumn: 'span 3' }}
                  onChange={e => upd('languages', e.target.value)}
                />
              </G3>
            </SCard>
          )}

          {/* Work Experience — shown for Employee only */}
          {fv.emp_cat === 'Employee' && (
            <SCard>
              <SCardTitle t="Work Experience" />
              <G3>
                <TextField
                  label="Previous Company"
                  value={fv.exp_company}
                  placeholder="e.g. Infosys, TCS, Wipro"
                  sx={SX}
                  error={!!errors.exp_company} helperText={errors.exp_company || ' '}
                  onChange={e => upd('exp_company', e.target.value)}
                />
                <TextField
                  label="Previous Role / Designation"
                  value={fv.exp_role}
                  placeholder="e.g. Software Engineer"
                  sx={SX}
                  error={!!errors.exp_role} helperText={errors.exp_role || ' '}
                  onChange={e => upd('exp_role', e.target.value)}
                />
                <TextField
                  label="Total Experience (Years)"
                  value={fv.exp_years}
                  placeholder="e.g. 3.5"
                  type="number"
                  sx={SX}
                  error={!!errors.exp_years} helperText={errors.exp_years || ' '}
                  onChange={e => upd('exp_years', e.target.value)}
                />
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Work Description"
                  value={fv.exp_desc}
                  placeholder="Brief description of previous work responsibilities..."
                  sx={{ ...SX, gridColumn: 'span 3' }}
                  onChange={e => upd('exp_desc', e.target.value)}
                />
              </G3>
            </SCard>
          )}
        </>
      );

      case 1: return (
        <>{errBanner}
          <SecTitle t="Personal Details" sub="Contact information" />
          <SCard>
            <G3>
              <TextField label="First Name *" value={fv.first} sx={SX} error={!!errors.first} helperText={errors.first || ' '} inputProps={{ maxLength: 50 }} onChange={e => upd('first', e.target.value)} />
              <TextField label="Last Name *" value={fv.last} sx={SX} error={!!errors.last} helperText={errors.last || ' '} inputProps={{ maxLength: 50 }} onChange={e => upd('last', e.target.value)} />
              <TextField label="Email *" type="email" value={fv.email} sx={SX} error={!!errors.email} helperText={errors.email} onChange={e => upd('email', e.target.value)} />
              <TextField label="Mobile *" value={fv.mobile} sx={SX} error={!!errors.mobile} helperText={errors.mobile || '10-digit Indian mobile'} inputProps={{ maxLength: 10 }} onChange={e => upd('mobile', e.target.value)} />
              <TextField select label="Gender *" value={fv.gender} sx={SX} error={!!errors.gender} helperText={errors.gender} onChange={e => upd('gender', e.target.value)}>
                {GENDERS.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
              </TextField>
              <TextField label="Emergency Contact" value={fv.emergency} sx={SX} error={!!errors.emergency} helperText={errors.emergency || 'Optional — 10-digit'} inputProps={{ maxLength: 10 }} onChange={e => upd('emergency', e.target.value)} />
            </G3>
            <Box sx={{ mt: 2 }}>
              <TextField fullWidth multiline rows={2} label="Address" value={fv.address} sx={SX} onChange={e => upd('address', e.target.value)} />
            </Box>
            <Box sx={{ mt: 2 }}>
              <TextField fullWidth label="LinkedIn URL" value={fv.linkedin} sx={SX}
                placeholder="https://linkedin.com/in/…" error={!!errors.linkedin} helperText={errors.linkedin} onChange={e => upd('linkedin', e.target.value)} />
            </Box>
          </SCard>
        </>
      );

      case 2: return (
        <>{errBanner}
          <SecTitle t="Parent Details" />
          <SCard>
            <SCardTitle t="Father's Details" />
            <G3>
              <TextField label="Father's Name" value={fv.f_name} sx={SX} error={!!errors.f_name} helperText={errors.f_name || ' '} onChange={e => upd('f_name', e.target.value)} />
              <TextField label="Mobile" value={fv.f_mob} sx={SX} error={!!errors.f_mob} helperText={errors.f_mob || '10-digit'} inputProps={{ maxLength: 10 }} onChange={e => upd('f_mob', e.target.value)} />
              <TextField label="Occupation" value={fv.f_occ} sx={SX} error={!!errors.f_occ} helperText={errors.f_occ || ' '} onChange={e => upd('f_occ', e.target.value)} />
            </G3>
          </SCard>
          <SCard>
            <SCardTitle t="Mother's Details" />
            <G3>
              <TextField label="Mother's Name" value={fv.m_name} sx={SX} error={!!errors.m_name} helperText={errors.m_name || ' '} onChange={e => upd('m_name', e.target.value)} />
              <TextField label="Mobile" value={fv.m_mob} sx={SX} error={!!errors.m_mob} helperText={errors.m_mob || '10-digit'} inputProps={{ maxLength: 10 }} onChange={e => upd('m_mob', e.target.value)} />
              <TextField label="Occupation" value={fv.m_occ} sx={SX} error={!!errors.m_occ} helperText={errors.m_occ || ' '} onChange={e => upd('m_occ', e.target.value)} />
            </G3>
          </SCard>
        </>
      );

      case 3: return (
        <>{errBanner}
          <SecTitle t="Academic Details" sub="SSLC & PUC required — add more as needed" />
          {quals.map((q, i) => {
            // Year chaining: each qual's year must be ≥ previous qual's year
            const prevYear = i > 0 ? quals[i - 1].year : undefined;
            return (
              <QualCard key={i} q={q} idx={i} removable={i >= 2}
                onRemove={() => rmQual(i)}
                onChange={(key, val) => updQual(i, key, val)}
                errs={errors}
                minYear={prevYear}
              />
            );
          })}
          <Button variant="outlined" startIcon={<Add />} onClick={addQual}
            sx={{ borderRadius: '8px', borderColor: '#f97316', color: '#f97316', textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: 'rgba(249,115,22,.08)' } }}>
            + Add Qualification
          </Button>
        </>
      );

      case 4: return (
        <>{errBanner}
          <SecTitle t="Additional Details" />
          <SCard>
            <SCardTitle t="Bank Account Details" />
            <G3>
              <TextField label="Account Number" value={fv.acc} sx={SX} error={!!errors.acc} helperText={errors.acc || '9–18 digits'} inputProps={{ maxLength: 18 }} onChange={e => upd('acc', e.target.value)} />
              <TextField label="Bank Name" value={fv.bank} sx={SX} error={!!errors.bank} helperText={errors.bank || ' '} onChange={e => upd('bank', e.target.value)} />
              <TextField label="Branch" value={fv.branch} sx={SX} error={!!errors.branch} helperText={errors.branch || ' '} onChange={e => upd('branch', e.target.value)} />
              <TextField label="IFSC Code" value={fv.ifsc} sx={SX} error={!!errors.ifsc} helperText={errors.ifsc || 'e.g. SBIN0001234'} inputProps={{ maxLength: 11, style: { textTransform: "uppercase" } }} onChange={e => upd('ifsc', e.target.value.toUpperCase())} />
              <TextField label="Phone Number" value={fv.bank_ph} sx={SX} error={!!errors.bank_ph} helperText={errors.bank_ph || '10-digit'} inputProps={{ maxLength: 10 }} onChange={e => upd('bank_ph', e.target.value)} />
            </G3>
          </SCard>
          <SCard>
            <SCardTitle t="HOD Details" />
            <G2>
              <TextField label="HOD Name" value={fv.hod_name} sx={SX} error={!!errors.hod_name} helperText={errors.hod_name || ' '} onChange={e => upd('hod_name', e.target.value)} />
              <TextField label="HOD Mobile" value={fv.hod_mob} sx={SX} error={!!errors.hod_mob} helperText={errors.hod_mob || '10-digit'} inputProps={{ maxLength: 10 }} onChange={e => upd('hod_mob', e.target.value)} />
            </G2>
          </SCard>
          <SCard>
            <SCardTitle t="Other Details" />
            <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              <YesNo label="Client Component" value={fv.client} onChange={v => upd('client', v)} />
              <YesNo label="Certificate Provided" value={fv.cert_prov} onChange={v => upd('cert_prov', v)} />
            </Box>
            {fv.client === 'yes' && (
              <Box sx={{ mt: 2.5, maxWidth: 340 }}>
                <TextField fullWidth label="Client Location" value={fv.client_loc} sx={SX} onChange={e => upd('client_loc', e.target.value)} />
              </Box>
            )}
          </SCard>
        </>
      );

      case 5: return (
        <>{errBanner}
          <SecTitle t="Document Upload" sub="Photo, certificates and files" />
          <SCard>
            <SCardTitle t="Profile Photo" />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
              <Avatar src={photoUrl} sx={{ width: 84, height: 84, border: '3px solid #c7d2fe', bgcolor: 'rgba(249,115,22,.08)', flexShrink: 0 }}>
                <PersonAdd sx={{ fontSize: 30, color: '#f97316' }} />
              </Avatar>
              <Box>
                <input type="file" id="ob-photo" accept="image/*" style={{ display: 'none' }} onChange={onPhoto} />
                <label htmlFor="ob-photo">
                  <Button variant="outlined" component="span" startIcon={<CloudUpload />}
                    sx={{ borderRadius: '8px', borderColor: '#f97316', color: '#f97316', textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: 'rgba(249,115,22,.08)' } }}>
                    {photo ? 'Change Photo' : 'Upload Photo'}
                  </Button>
                </label>
                {photo && <Typography variant="caption" sx={{ display: 'block', mt: 1, color: '#22c55e' }}>✓ {photo.name}</Typography>}
                <Typography variant="caption" sx={{ display: 'block', mt: 0.5, color: '#9ca3af' }}>JPG, PNG — max 5 MB</Typography>
              </Box>
            </Box>
          </SCard>

          <SCard>
            <SCardTitle t="Certificates" />
            {certs.map((cert, i) => (
              <Paper key={i} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: '10px', p: 2, mb: 2, bgcolor: '#fafafa' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', color: '#374151' }}>Certificate {i + 1}</Typography>
                  {certs.length > 1 && (
                    <IconButton size="small" onClick={() => rmCert(i)} sx={{ color: '#ef4444' }}><Delete fontSize="small" /></IconButton>
                  )}
                </Box>
                <G2>
                  <Box>
                    <input type="file" id={`ob-cert-${i}`} accept="image/*,.pdf" style={{ display: 'none' }}
                      onChange={e => setCertFile(i, e.target.files?.[0] ?? null)} />
                    <label htmlFor={`ob-cert-${i}`}>
                      <Box sx={{ border: '2px dashed #d1d5db', borderRadius: '8px', p: 2, cursor: 'pointer',
                        textAlign: 'center', bgcolor: cert.file ? '#f0fdf4' : '#fff', '&:hover': { borderColor: '#f97316' } }}>
                        {cert.file
                          ? <><CheckCircle sx={{ color: '#10b981', fontSize: 22 }} /><Typography variant="caption" sx={{ display: 'block', color: '#22c55e', fontWeight: 600 }}>{cert.file.name}</Typography></>
                          : <><CloudUpload sx={{ color: '#9ca3af', fontSize: 22 }} /><Typography variant="caption" sx={{ display: 'block', color: '#6b7280' }}>Upload File</Typography></>}
                      </Box>
                    </label>
                  </Box>
                  <TextField label="Caption" value={cert.caption} sx={SX} multiline rows={2} onChange={e => setCertCap(i, e.target.value)} />
                </G2>
              </Paper>
            ))}
            <Button variant="outlined" startIcon={<Add />} onClick={addCert}
              sx={{ borderRadius: '8px', borderColor: '#f97316', color: '#f97316', textTransform: 'none', fontWeight: 600 }}>
              Add Certificate
            </Button>
          </SCard>

          <SCard>
            <SCardTitle t="Other Documents" />
            <G3>
              <FileBox id="ob-gr" label="Google Review Image" file={gReview} accept="image/*" onChange={setGReview} />
              <FileBox id="ob-ppt" label="PPT / Document" file={ppt} accept=".ppt,.pptx,.pdf,.doc,.docx" onChange={setPpt} Icon={UploadFile} />
              <FileBox id="ob-res" label="Resume (PDF/DOC)" file={resume} accept=".pdf,.doc,.docx" onChange={setResume} Icon={Badge} />
            </G3>
            {[gReview, ppt, resume].some(Boolean) && (
              <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {[gReview, ppt, resume].filter(Boolean).map((f, i) => (
                  <Chip key={i} label={f!.name} size="small" sx={{ bgcolor: '#f0fdf4', color: '#22c55e', border: '1px solid #bbf7d0' }} />
                ))}
              </Box>
            )}
          </SCard>
        </>
      );

      default: return null;
    }
  }

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5ede8 0%, #ede0d8 40%, #f0e8e2 100%)',
      position: 'relative',
      '&::before': {
        content:'""', position:'absolute', top:-80, left:-80,
        width:320, height:320, borderRadius:'50%',
        background:'radial-gradient(circle,rgba(249,115,22,.13) 0%,transparent 70%)',
        filter:'blur(40px)', pointerEvents:'none',
      },
      '&::after': {
        content:'""', position:'absolute', bottom:-80, right:-60,
        width:360, height:360, borderRadius:'50%',
        background:'radial-gradient(circle,rgba(251,146,60,.09) 0%,transparent 70%)',
        filter:'blur(48px)', pointerEvents:'none',
      },
    }}>
      {/* Banner */}
      <Box sx={{
        background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
        backdropFilter: 'blur(12px)',
        py: 3, textAlign: 'center',
        boxShadow: '0 4px 24px rgba(249,115,22,.25)',
        position: 'relative', zIndex: 1,
      }}>
        <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.35rem', letterSpacing:'-0.2px' }}>
          Employee Registration Form
        </Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.82)', mt: 0.5, fontSize:'.88rem' }}>
          Step {step + 1} of {STEPS.length}
        </Typography>
      </Box>

      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <TopBar step={step} />

        <Box sx={{ width: '100%', px: { xs: 2, sm: 5, md: 8 }, py: 4 }}>
          {msg && (
            <Alert severity={msg.type} onClose={() => setMsg(null)}
              sx={{ mb: 3, borderRadius: '12px', bgcolor:'rgba(255,255,255,.75)', backdropFilter:'blur(12px)' }}>
              {msg.text}
            </Alert>
          )}

          {renderBody()}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button variant="outlined" onClick={() => setStep(p => p - 1)} disabled={step === 0 || busy}
              sx={{
                borderRadius: '12px', px: 5, py: 1.5, textTransform: 'none', fontWeight: 600,
                borderColor: 'rgba(180,120,80,.35)', color: '#7c5c44',
                bgcolor: 'rgba(255,255,255,.55)',
                '&:hover': { borderColor: '#f97316', color: '#f97316', bgcolor: 'rgba(249,115,22,.07)' },
                '&.Mui-disabled': { opacity: 0.35 },
              }}>
              Previous
            </Button>

            {step < STEPS.length - 1
              ? <Button variant="contained" onClick={() => {
                  const errs: Record<string,string> = {};
                  const isNameOnly = (v: string) => /^[A-Za-z\s'\-]+$/.test(v.trim());
                  const isMobile   = (v: string) => /^[6-9]\d{9}$/.test(v.trim());
                  const CY = new Date().getFullYear();

                  // ── Step 0: Basic ─────────────────────────────────────────
                  if (step === 0) {
                    if (!fv.emp_cat)
                      errs.emp_cat = 'Category is required';
                    if (!fv.dept.trim())
                      errs.dept = 'Department is required';
                    else if (!isNameOnly(fv.dept))
                      errs.dept = 'Department name — letters only';
                    if (!fv.join_date)
                      errs.join_date = 'Joining date is required';
                    else if (new Date(fv.join_date) > new Date(new Date().toDateString()))
                      errs.join_date = 'Joining date cannot be in the future';
                    if (fv.salary && (isNaN(Number(fv.salary)) || Number(fv.salary) < 0))
                      errs.salary = 'Salary must be a positive number';
                    if (fv.reg_fee && (isNaN(Number(fv.reg_fee)) || Number(fv.reg_fee) < 0))
                      errs.reg_fee = 'Registration fee must be a positive number';
                    if (fv.emp_cat === 'Intern' || fv.emp_cat === 'Trainee') {
                      if (fv.college_name && !/^[A-Za-z\s'\-\.&,]+$/.test(fv.college_name))
                        errs.college_name = 'College name — letters only';
                      if (fv.dur_start && fv.dur_end && new Date(fv.dur_end) <= new Date(fv.dur_start))
                        errs.dur_end = 'End date must be after start date';
                    }
                  }

                  // ── Step 1: Personal ──────────────────────────────────────
                  if (step === 1) {
                    if (!fv.first.trim())
                      errs.first = 'First name is required';
                    else if (!isNameOnly(fv.first))
                      errs.first = 'First name — letters only, no numbers';
                    else if (fv.first.trim().length < 2)
                      errs.first = 'First name must be at least 2 characters';

                    if (!fv.last.trim())
                      errs.last = 'Last name is required';
                    else if (!isNameOnly(fv.last))
                      errs.last = 'Last name — letters only, no numbers';
                    else if (fv.last.trim().length < 1)
                      errs.last = 'Last name is required';

                    if (!fv.email.trim())
                      errs.email = 'Email is required';
                    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fv.email.trim()))
                      errs.email = 'Enter a valid email (e.g. name@example.com)';

                    if (!fv.mobile.trim())
                      errs.mobile = 'Mobile number is required';
                    else if (fv.mobile.length !== 10)
                      errs.mobile = 'Mobile must be exactly 10 digits';
                    else if (!isMobile(fv.mobile))
                      errs.mobile = 'Must start with 6–9 (Indian mobile)';

                    if (!fv.gender)
                      errs.gender = 'Please select a gender';

                    if (fv.emergency) {
                      if (fv.emergency.length !== 10)
                        errs.emergency = 'Emergency contact must be 10 digits';
                      else if (!isMobile(fv.emergency))
                        errs.emergency = 'Must start with 6–9 (Indian mobile)';
                    }
                    if (fv.linkedin && !/^https?:\/\/(www\.)?linkedin\.com\//.test(fv.linkedin.trim()))
                      errs.linkedin = 'Enter a valid LinkedIn URL (linkedin.com/in/…)';
                  }

                  // ── Step 2: Parents ───────────────────────────────────────
                  if (step === 2) {
                    if (fv.f_name && !isNameOnly(fv.f_name))
                      errs.f_name = "Father's name — letters only";
                    if (fv.f_mob) {
                      if (fv.f_mob.length !== 10)      errs.f_mob = 'Must be exactly 10 digits';
                      else if (!isMobile(fv.f_mob))    errs.f_mob = 'Must start with 6–9';
                    }
                    if (fv.f_occ && !isNameOnly(fv.f_occ))
                      errs.f_occ = 'Occupation — letters only';

                    if (fv.m_name && !isNameOnly(fv.m_name))
                      errs.m_name = "Mother's name — letters only";
                    if (fv.m_mob) {
                      if (fv.m_mob.length !== 10)      errs.m_mob = 'Must be exactly 10 digits';
                      else if (!isMobile(fv.m_mob))    errs.m_mob = 'Must start with 6–9';
                    }
                    if (fv.m_occ && !isNameOnly(fv.m_occ))
                      errs.m_occ = 'Occupation — letters only';
                  }

                  // ── Step 3: Academic ──────────────────────────────────────
                  if (step === 3) {
                    quals.forEach((q, i) => {
                      if (!q.course) errs[`qual_course_${i}`] = 'Course is required';
                      if (!q.stream) errs[`qual_stream_${i}`] = 'Stream is required';
                      if (!q.spec)   errs[`qual_spec_${i}`]   = 'Specialization is required';

                      // Year: required + max = current year + min = prev qual year
                      const prevYear = i > 0 ? Number(quals[i-1].year) : 1990;
                      if (!q.year) {
                        errs[`qual_year_${i}`] = 'Passing year is required';
                      } else if (Number(q.year) > CY) {
                        errs[`qual_year_${i}`] = `Year cannot exceed ${CY}`;
                      } else if (i > 0 && Number(q.year) < prevYear) {
                        errs[`qual_year_${i}`] = `Year must be ≥ ${prevYear} (after previous qualification)`;
                      } else if (Number(q.year) < 1990) {
                        errs[`qual_year_${i}`] = 'Minimum year is 1990';
                      }

                      // Marks: required + type-specific range
                      if (!q.marks.trim()) {
                        errs[`qual_marks_${i}`] = 'Marks / grade is required';
                      } else if (q.marking === '%') {
                        const n = parseFloat(q.marks);
                        if (isNaN(n))        errs[`qual_marks_${i}`] = 'Enter a valid number for percentage';
                        else if (n < 0)      errs[`qual_marks_${i}`] = 'Percentage cannot be negative';
                        else if (n > 100)    errs[`qual_marks_${i}`] = 'Percentage cannot exceed 100';
                      } else if (q.marking === 'CGPA') {
                        const n = parseFloat(q.marks);
                        if (isNaN(n))        errs[`qual_marks_${i}`] = 'Enter a valid number for CGPA';
                        else if (n < 0)      errs[`qual_marks_${i}`] = 'CGPA cannot be negative';
                        else if (n > 10)     errs[`qual_marks_${i}`] = 'CGPA cannot exceed 10.0';
                      } else if (q.marking === 'Grade') {
                        const valid = ['O','A+','A','B+','B','C','D','F','E'];
                        if (!valid.includes(q.marks.toUpperCase()))
                          errs[`qual_marks_${i}`] = 'Valid grades: O, A+, A, B+, B, C, D, F';
                      }
                    });
                  }

                  // ── Step 4: Additional ────────────────────────────────────
                  if (step === 4) {
                    if (fv.acc && !/^\d{9,18}$/.test(fv.acc.trim()))
                      errs.acc = 'Account number: 9–18 digits only';
                    if (fv.bank && !isNameOnly(fv.bank))
                      errs.bank = 'Bank name — letters only';
                    if (fv.branch && !isNameOnly(fv.branch))
                      errs.branch = 'Branch name — letters only';
                    if (fv.ifsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(fv.ifsc.trim()))
                      errs.ifsc = 'Invalid IFSC — format: SBIN0001234';
                    if (fv.bank_ph) {
                      if (fv.bank_ph.length !== 10)    errs.bank_ph = 'Must be exactly 10 digits';
                      else if (!isMobile(fv.bank_ph))  errs.bank_ph = 'Must start with 6–9';
                    }
                    if (fv.hod_name && !isNameOnly(fv.hod_name))
                      errs.hod_name = 'HOD name — letters only';
                    if (fv.hod_mob) {
                      if (fv.hod_mob.length !== 10)    errs.hod_mob = 'Must be exactly 10 digits';
                      else if (!isMobile(fv.hod_mob))  errs.hod_mob = 'Must start with 6–9';
                    }
                    if (fv.exp_company && !isNameOnly(fv.exp_company))
                      errs.exp_company = 'Company name — letters only';
                    if (fv.exp_role && !isNameOnly(fv.exp_role))
                      errs.exp_role = 'Role — letters only';
                    if (fv.exp_years && (isNaN(Number(fv.exp_years)) || Number(fv.exp_years) < 0 || Number(fv.exp_years) > 50))
                      errs.exp_years = 'Experience must be 0–50 years';
                  }

                  if (Object.keys(errs).length > 0) {
                    setErrors(errs);
                    return;
                  }
                  setErrors({});
                  setStep(p => p + 1);
                }}
                  sx={{
                    borderRadius: '12px', px: 6, py: 1.5, textTransform: 'none', fontWeight: 700,
                    background: 'linear-gradient(135deg,#f97316,#fb923c)',
                    boxShadow: '0 4px 16px rgba(249,115,22,.4)',
                    '&:hover': { background:'linear-gradient(135deg,#ea6c0a,#f97316)', transform:'translateY(-1px)', boxShadow:'0 6px 20px rgba(249,115,22,.5)' },
                  }}>
                  Next →
                </Button>
              : <Button variant="contained" onClick={submit} disabled={busy}
                  startIcon={busy ? <CircularProgress size={15} color="inherit" /> : undefined}
                  sx={{
                    borderRadius: '12px', px: 6, py: 1.5, textTransform: 'none', fontWeight: 700,
                    background: 'linear-gradient(135deg,#22c55e,#16a34a)',
                    boxShadow: '0 4px 16px rgba(34,197,94,.35)',
                    '&:hover': { background:'linear-gradient(135deg,#16a34a,#15803d)', transform:'translateY(-1px)' },
                    '&.Mui-disabled': { opacity: 0.6 },
                  }}>
                  {busy ? 'Submitting…' : '✓ Submit'}
                </Button>}
          </Box>
        </Box>
      </Box>
      {/* ══ Credentials Dialog ════════════════════════════════════════════════ */}
      <Dialog
        open={credDlg}
        onClose={() => setCredDlg(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
            background: 'rgba(255,255,255,0.97)',
            backdropFilter: 'blur(24px)',
            boxShadow: '0 24px 64px rgba(160,80,40,.22)',
            overflow: 'hidden',
          },
        }}
      >
        {/* Green success strip */}
        <Box sx={{ height: 6, background: 'linear-gradient(90deg,#22c55e,#16a34a)' }} />

        <DialogTitle sx={{ pb: 1, pt: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{
              width: 64, height: 64, borderRadius: '20px',
              background: 'linear-gradient(135deg,#22c55e,#16a34a)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(34,197,94,.35)',
            }}>
              <CheckCircle sx={{ color: '#fff', fontSize: 36 }} />
            </Box>
            <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.2rem', textAlign: 'center' }}>
              Registration Complete!
            </Typography>
            <Typography variant="body2" sx={{ color: '#9a7060', textAlign: 'center' }}>
              Welcome aboard, <strong>{credData?.name}</strong>. Here are their login credentials.
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ px: 3, pb: 1 }}>
          <Divider sx={{ mb: 3, borderColor: 'rgba(180,120,80,.12)' }} />

          {/* Email sent status */}
          <Box sx={{
            p: 2, borderRadius: '12px', mb: 3,
            bgcolor: emailSent ? 'rgba(34,197,94,.08)' : 'rgba(249,115,22,.08)',
            border: `1px solid ${emailSent ? 'rgba(34,197,94,.25)' : 'rgba(249,115,22,.25)'}`,
            display: 'flex', alignItems: 'center', gap: 1.5,
          }}>
            {emailSent
              ? <MarkEmailRead sx={{ color: '#15803d', fontSize: 22 }} />
              : <Email sx={{ color: '#f97316', fontSize: 22 }} />
            }
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: emailSent ? '#15803d' : '#c2410c' }}>
                {emailSent ? 'Credentials emailed successfully' : 'Email could not be sent automatically'}
              </Typography>
              <Typography variant="caption" sx={{ color: emailSent ? '#15803d' : '#9a7060' }}>
                {emailSent
                  ? `Sent to ${credData?.email}`
                  : `Please share credentials manually with ${credData?.email}`}
              </Typography>
            </Box>
          </Box>

          {/* Username */}
          <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', mb: .8, display: 'block' }}>
            Username (Employee ID)
          </Typography>
          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5,
            p: 2, borderRadius: '12px',
            bgcolor: 'rgba(249,115,22,.06)', border: '1px solid rgba(249,115,22,.2)',
          }}>
            <Badge sx={{ color: '#f97316', fontSize: 20 }} />
            <Typography sx={{ flex: 1, fontFamily: 'monospace', fontWeight: 800, fontSize: '1.1rem', color: '#f97316', letterSpacing: '.04em' }}>
              {credData?.username}
            </Typography>
            <IconButton
              size="small"
              onClick={() => copyToClipboard(credData?.username ?? '', 'username')}
              sx={{ color: copiedField === 'username' ? '#22c55e' : '#b08878', '&:hover': { bgcolor: 'rgba(249,115,22,.1)', color: '#f97316' } }}
            >
              {copiedField === 'username'
                ? <CheckCircle fontSize="small" />
                : <ContentCopy fontSize="small" />
              }
            </IconButton>
          </Box>

          {/* Password */}
          <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', mb: .8, display: 'block' }}>
            Auto-Generated Password
          </Typography>
          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5,
            p: 2, borderRadius: '12px',
            bgcolor: 'rgba(139,92,246,.06)', border: '1px solid rgba(139,92,246,.2)',
          }}>
            <VpnKey sx={{ color: '#8b5cf6', fontSize: 20 }} />
            <Typography sx={{ flex: 1, fontFamily: 'monospace', fontWeight: 800, fontSize: '1.1rem', color: '#8b5cf6', letterSpacing: '.06em', wordBreak: 'break-all' }}>
              {credData?.password}
            </Typography>
            <IconButton
              size="small"
              onClick={() => copyToClipboard(credData?.password ?? '', 'password')}
              sx={{ color: copiedField === 'password' ? '#22c55e' : '#b08878', '&:hover': { bgcolor: 'rgba(139,92,246,.1)', color: '#8b5cf6' } }}
            >
              {copiedField === 'password'
                ? <CheckCircle fontSize="small" />
                : <ContentCopy fontSize="small" />
              }
            </IconButton>
          </Box>

          {/* Password strength hints */}
          <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(59,130,246,.05)', border: '1px solid rgba(59,130,246,.15)' }}>
            <Typography variant="caption" sx={{ color: '#3b82f6', fontWeight: 700, display: 'block', mb: .5 }}>
              Password Policy
            </Typography>
            <Typography variant="caption" sx={{ color: '#5a7a9a', lineHeight: 1.8, display: 'block' }}>
              {'✓ 12 characters  ✓ Uppercase & lowercase  ✓ Numbers  ✓ Special characters'}
            </Typography>
            <Typography variant="caption" sx={{ color: '#c2410c', fontWeight: 600, display: 'block', mt: .5 }}>
              The employee should change this password on first login.
            </Typography>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, pt: 2, borderTop: '1px solid rgba(180,120,80,.12)', gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => {
              copyToClipboard(
                `Username: ${credData?.username}\nPassword: ${credData?.password}`,
                'password',
              );
            }}
            startIcon={<ContentCopy />}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 600,
              borderColor: 'rgba(180,120,80,.3)', color: '#7c5a44', flex: 1,
              '&:hover': { borderColor: '#f97316', color: '#f97316', bgcolor: 'rgba(249,115,22,.05)' },
            }}
          >
            Copy Both
          </Button>
          <Button
            variant="contained"
            onClick={() => setCredDlg(false)}
            startIcon={<CheckCircle />}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 700, flex: 1,
              background: 'linear-gradient(135deg,#22c55e,#16a34a)',
              boxShadow: '0 4px 14px rgba(34,197,94,.35)',
              '&:hover': { background: 'linear-gradient(135deg,#16a34a,#15803d)', transform: 'translateY(-1px)' },
            }}
          >
            Done
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default EmployeeOnboarding;