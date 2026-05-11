// src/pages/EmployeeOnboarding.tsx
// Drop-in replacement — named export matches App.tsx: import { EmployeeOnboarding }

import React, { useState } from 'react';
import {
  Box, Typography, TextField, Button, MenuItem,
  Paper, Alert, IconButton, Avatar, Chip, CircularProgress,
} from '@mui/material';
import {
  PersonAdd, CloudUpload, Add, Delete, CheckCircle,
  Person, School, AccountBalance, UploadFile, Badge, FamilyRestroom,
} from '@mui/icons-material';

// ─── Lookup tables (NO duplicate keys) ───────────────────────────────────────

const EMP_CATS: Record<string, string[]> = {
  Employee: ['Full-time', 'Part-time', 'Contract', 'Consultant'],
  Intern:   ['Technical Intern', 'Management Intern', 'HR Intern', 'Marketing Intern'],
  Trainee:  ['Technical Trainee', 'Management Trainee', 'Sales Trainee', 'Operations Trainee'],
};

// streams available per course
const COURSE_TO_STREAMS: Record<string, string[]> = {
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

// specs available per stream (or per course when stream is N/A)
const STREAM_TO_SPECS: Record<string, string[]> = {
  'N/A':     ['N/A'],
  Science:   ['Computer', 'Biology', 'Maths', 'N/A'],
  Commerce:  ['Statistics', 'Computer', 'N/A'],
  Arts:      ['History', 'Geography', 'N/A'],
  BE:        ['CS Engineering', 'IS Engineering', 'Electronics & Comm', 'Mechanical', 'Civil'],
  BSc:       ['Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'Biotechnology'],
  BCom:      ['General', 'Accounting & Finance', 'Banking & Insurance'],
  BA:        ['English', 'History', 'Psychology', 'Sociology'],
  BCA:       ['Computer Applications', 'Data Science', 'Cyber Security'],
  BTech:     ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical'],
  SSLC:      ['N/A'],
  PUC:       ['N/A'],
  Other:     ['N/A'],
};

function getSpecs(course: string, stream: string): string[] {
  if (stream && stream !== 'N/A' && STREAM_TO_SPECS[stream]) return STREAM_TO_SPECS[stream];
  return STREAM_TO_SPECS[course] || ['N/A'];
}

const ALL_COURSES = ['SSLC', 'PUC', 'BE', 'BSc', 'BCom', 'BA', 'BCA', 'BTech', 'Other'];
const MODES       = ['Regular', 'Distance', 'Online', 'Correspondence'];
const MARKINGS    = ['%', 'CGPA', 'Grade'];
const YEARS       = Array.from({ length: 30 }, (_, i) => String(2024 - i));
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
  const stream = (COURSE_TO_STREAMS[course] ?? ['N/A'])[0];
  const spec   = getSpecs(course, stream)[0];
  return { course, stream, spec, mode: 'Regular', year: '2022', marking: '%', marks: '' };
}

interface F {
  emp_type: string; emp_cat: string; dept: string; join_date: string;
  salary: string; dur_start: string; dur_end: string; stipend: string; reg_fee: string;
  first: string; last: string; email: string; mobile: string; gender: string;
  address: string; emergency: string; linkedin: string;
  f_name: string; f_mob: string; f_occ: string;
  m_name: string; m_mob: string; m_occ: string;
  acc: string; bank: string; branch: string; ifsc: string; bank_ph: string;
  hod_name: string; hod_mob: string;
  client: string; client_loc: string; cert_prov: string;
}

function initF(): F {
  return {
    emp_type: '', emp_cat: '', dept: '', join_date: '',
    salary: '', dur_start: '', dur_end: '', stipend: 'no', reg_fee: '',
    first: '', last: '', email: '', mobile: '', gender: '',
    address: '', emergency: '', linkedin: '',
    f_name: '', f_mob: '', f_occ: '',
    m_name: '', m_mob: '', m_occ: '',
    acc: '', bank: '', branch: '', ifsc: '', bank_ph: '',
    hod_name: '', hod_mob: '',
    client: 'no', client_loc: '', cert_prov: 'no',
  };
}

type Cert = { file: File | null; caption: string };

// ─── Shared MUI field style ───────────────────────────────────────────────────

const SX: object = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '8px', fontSize: '0.875rem', background: '#fff',
    '& fieldset': { borderColor: '#d1d5db' },
    '&:hover fieldset': { borderColor: '#818cf8' },
    '&.Mui-focused fieldset': { borderColor: '#4f46e5', borderWidth: '2px' },
  },
  '& .MuiInputLabel-root': { fontSize: '0.82rem', color: '#6b7280' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#4f46e5' },
};

// ─── Sub-components — ALL at MODULE level, never inside main ──────────────────

function TopBar({ step }: { step: number }) {
  return (
    <Box sx={{ bgcolor: '#fff', borderBottom: '1px solid #e5e7eb', px: { xs: 1, sm: 4 }, py: 2.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', maxWidth: 700, mx: 'auto' }}>
        {STEPS.map((s, i) => {
          const done = i < step, cur = i === step;
          const IC = s.Icon;
          return (
            <React.Fragment key={i}>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: { xs: 44, sm: 60 } }}>
                <Box sx={{
                  width: { xs: 36, sm: 44 }, height: { xs: 36, sm: 44 }, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 0.4,
                  bgcolor: done ? '#10b981' : cur ? '#4f46e5' : '#f3f4f6',
                  border: `2px solid ${done ? '#10b981' : cur ? '#4f46e5' : '#d1d5db'}`,
                  color: done || cur ? '#fff' : '#9ca3af', transition: 'all .2s',
                }}>
                  {done
                    ? <CheckCircle sx={{ fontSize: { xs: 18, sm: 22 } }} />
                    : <IC sx={{ fontSize: { xs: 16, sm: 20 } }} />}
                </Box>
                <Typography sx={{
                  fontSize: { xs: '0.44rem', sm: '0.56rem' }, fontWeight: 600, letterSpacing: 0.7,
                  color: done ? '#10b981' : cur ? '#4f46e5' : '#9ca3af', textAlign: 'center',
                }}>
                  {s.label}
                </Typography>
              </Box>
              {i < STEPS.length - 1 && (
                <Box sx={{
                  flex: 1, height: 3, mx: { xs: 0.2, sm: 0.5 }, mb: 2.5, borderRadius: 2,
                  bgcolor: i < step ? '#10b981' : '#e5e7eb', transition: 'background .3s',
                }} />
              )}
            </React.Fragment>
          );
        })}
      </Box>
    </Box>
  );
}

function Title({ t, sub }: { t: string; sub?: string }) {
  return (
    <Box sx={{ textAlign: 'center', mb: 2.5 }}>
      <Typography sx={{ fontWeight: 700, fontSize: '1.15rem', color: '#1e40af' }}>{t}</Typography>
      <Box sx={{ width: 40, height: 3, bgcolor: '#10b981', mx: 'auto', borderRadius: 2, mt: 0.5 }} />
      {sub && <Typography variant="body2" sx={{ color: '#6b7280', mt: 0.8 }}>{sub}</Typography>}
    </Box>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <Paper elevation={0} sx={{ border: '1.5px solid #e5e7eb', borderRadius: '12px', p: { xs: 2, sm: 2.5 }, mb: 2.5, bgcolor: '#fff' }}>
      {children}
    </Paper>
  );
}

function CardTitle({ t }: { t: string }) {
  return (
    <Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color: '#374151', mb: 2, pb: 1, borderBottom: '1px solid #f3f4f6' }}>
      {t}
    </Typography>
  );
}

function Row3({ children }: { children: React.ReactNode }) {
  return <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 2 }}>{children}</Box>;
}

function Row2({ children }: { children: React.ReactNode }) {
  return <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>{children}</Box>;
}

function Toggle({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Box>
      <Typography sx={{ fontSize: '0.82rem', color: '#6b7280', mb: 1 }}>{label}</Typography>
      <Box sx={{ display: 'flex', gap: 1 }}>
        {['yes', 'no'].map(v => (
          <Box key={v} onClick={() => onChange(v)} sx={{
            px: 2.5, py: 0.7, borderRadius: '20px', cursor: 'pointer', userSelect: 'none',
            fontSize: '0.82rem', fontWeight: 600, border: '1.5px solid', transition: 'all .15s',
            borderColor: value === v ? '#4f46e5' : '#d1d5db',
            bgcolor: value === v ? '#eef2ff' : '#f9fafb',
            color: value === v ? '#4338ca' : '#6b7280',
          }}>
            {v === 'yes' ? 'Yes' : 'No'}
          </Box>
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
          '&:hover': { borderColor: '#4f46e5', bgcolor: '#eef2ff' },
        }}>
          <Box sx={{ color: file ? '#10b981' : '#9ca3af', mb: 0.5 }}>
            {file ? <CheckCircle sx={{ fontSize: 26 }} /> : <IC sx={{ fontSize: 26 }} />}
          </Box>
          <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: file ? '#059669' : '#4f46e5' }}>
            {file ? file.name : label}
          </Typography>
          {file && <Typography variant="caption" sx={{ color: '#9ca3af' }}>{(file.size / 1024).toFixed(1)} KB</Typography>}
        </Box>
      </label>
    </Box>
  );
}

function QualCard({ q, idx, removable, onRemove, onChange }: {
  q: Qual; idx: number; removable: boolean;
  onRemove: () => void;
  onChange: (key: keyof Qual, val: string) => void;
}) {
  const streams = COURSE_TO_STREAMS[q.course] ?? ['N/A'];
  const specs   = getSpecs(q.course, q.stream);
  return (
    <Paper elevation={0} sx={{ border: '1.5px solid #e5e7eb', borderRadius: '12px', p: 2.5, mb: 2.5, bgcolor: '#fff' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: '#111827' }}>
          {q.course || `Qualification ${idx + 1}`}
        </Typography>
        {removable
          ? <Button size="small" startIcon={<Delete sx={{ fontSize: 14 }} />} onClick={onRemove}
              sx={{ color: '#9ca3af', textTransform: 'none', fontSize: '0.78rem', '&:hover': { color: '#ef4444', bgcolor: '#fef2f2' } }}>
              Remove
            </Button>
          : <Typography sx={{ color: '#e5e7eb', fontSize: '1.1rem' }}>···</Typography>
        }
      </Box>
      <Row3>
        <TextField select label="Course" value={q.course} sx={SX} onChange={e => onChange('course', e.target.value)}>
          {ALL_COURSES.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
        </TextField>
        <TextField select label="Stream" value={q.stream} sx={SX} onChange={e => onChange('stream', e.target.value)}>
          {streams.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
        </TextField>
        <TextField select label="Specialization" value={q.spec} sx={SX} onChange={e => onChange('spec', e.target.value)}>
          {specs.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
        </TextField>
        <TextField select label="Mode" value={q.mode} sx={SX} onChange={e => onChange('mode', e.target.value)}>
          {MODES.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
        </TextField>
        <TextField select label="Year" value={q.year} sx={SX} onChange={e => onChange('year', e.target.value)}>
          {YEARS.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
        </TextField>
        <TextField select label="Marking System" value={q.marking} sx={SX} onChange={e => onChange('marking', e.target.value)}>
          {MARKINGS.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
        </TextField>
        <TextField label="Marks Obtained" value={q.marks} sx={SX} onChange={e => onChange('marks', e.target.value)} />
      </Row3>
    </Paper>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
// Named export matches App.tsx: import { EmployeeOnboarding } from './pages/EmployeeOnboarding'

export function EmployeeOnboarding() {
  const [step, setStep] = useState(0);
  const [f, setF]       = useState<F>(initF());
  const [msg, setMsg]   = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const [quals, setQuals]         = useState<Qual[]>([makeQual('SSLC'), makeQual('PUC')]);
  const [photo, setPhoto]         = useState<File | null>(null);
  const [photoUrl, setPhotoUrl]   = useState('');
  const [certs, setCerts]         = useState<Cert[]>([{ file: null, caption: '' }]);
  const [gReview, setGReview]     = useState<File | null>(null);
  const [ppt, setPpt]             = useState<File | null>(null);
  const [resume, setResume]       = useState<File | null>(null);

  // field setter
  function upd(k: keyof F, v: string) {
    setF(p => { const n = { ...p, [k]: v }; if (k === 'emp_type') n.emp_cat = ''; return n; });
  }

  // qual setter
  function updQual(i: number, key: keyof Qual, val: string) {
    setQuals(prev => prev.map((q, qi) => {
      if (qi !== i) return q;
      const u = { ...q, [key]: val };
      if (key === 'course') {
        u.stream = (COURSE_TO_STREAMS[val] ?? ['N/A'])[0];
        u.spec   = getSpecs(val, u.stream)[0];
      }
      if (key === 'stream') {
        u.spec = getSpecs(u.course, val)[0];
      }
      return u;
    }));
  }

  function addQual() { setQuals(q => [...q, makeQual()]); }
  function rmQual(i: number) { setQuals(q => q.filter((_, x) => x !== i)); }
  function addCert() { setCerts(c => [...c, { file: null, caption: '' }]); }
  function rmCert(i: number) { setCerts(c => c.filter((_, x) => x !== i)); }
  function setCertFile(i: number, file: File | null) { setCerts(c => c.map((x, xi) => xi === i ? { ...x, file } : x)); }
  function setCertCap(i: number, caption: string)    { setCerts(c => c.map((x, xi) => xi === i ? { ...x, caption } : x)); }

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) { setPhoto(file); setPhotoUrl(URL.createObjectURL(file)); }
  }

  async function submit() {
    setBusy(true);
    await new Promise(r => setTimeout(r, 1000));
    setBusy(false);
    setMsg({ type: 'success', text: `Registration complete! Welcome, ${f.first || 'New Member'}!` });
    setStep(0); setF(initF());
    setQuals([makeQual('SSLC'), makeQual('PUC')]);
    setPhoto(null); setPhotoUrl('');
    setCerts([{ file: null, caption: '' }]);
    setGReview(null); setPpt(null); setResume(null);
  }

  // ─── Steps as plain switch — NOT components, so React never re-mounts ───────
  function body() {
    switch (step) {

      /* ── 0: Basic ─────────────────────────────────────────────────────── */
      case 0: return (
        <>
          <Title t="Basic Details" sub="Employment type and role" />
          <Card>
            <Row3>
              <TextField select label="Employee Type *" value={f.emp_type} sx={SX} onChange={e => upd('emp_type', e.target.value)}>
                {['Employee', 'Intern', 'Trainee'].map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
              </TextField>
              <TextField select label="Category *" value={f.emp_cat} sx={SX} disabled={!f.emp_type} onChange={e => upd('emp_cat', e.target.value)}>
                {(f.emp_type ? EMP_CATS[f.emp_type] ?? [] : []).map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
              </TextField>
              <TextField label="Department *" value={f.dept} sx={SX} onChange={e => upd('dept', e.target.value)} />
              <TextField label="Joining Date *" type="date" value={f.join_date} sx={SX}
                InputLabelProps={{ shrink: true }} onChange={e => upd('join_date', e.target.value)} />
              {f.emp_type === 'Employee' && (
                <TextField label="Salary (₹)" type="number" value={f.salary} sx={SX} onChange={e => upd('salary', e.target.value)} />
              )}
              <TextField label="Registration Fee (₹)" value={f.reg_fee} sx={SX} onChange={e => upd('reg_fee', e.target.value)} />
            </Row3>
            {(f.emp_type === 'Intern' || f.emp_type === 'Trainee') && (
              <Box sx={{ mt: 2.5 }}>
                <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.8, mb: 1.5 }}>
                  Internship / Training Duration
                </Typography>
                <Row2>
                  <TextField label="Start Date" type="date" value={f.dur_start} sx={SX}
                    InputLabelProps={{ shrink: true }} onChange={e => upd('dur_start', e.target.value)} />
                  <TextField label="End Date" type="date" value={f.dur_end} sx={SX}
                    InputLabelProps={{ shrink: true }} onChange={e => upd('dur_end', e.target.value)} />
                </Row2>
                <Box sx={{ mt: 2 }}>
                  <Toggle label="Stipend Provided?" value={f.stipend} onChange={v => upd('stipend', v)} />
                </Box>
              </Box>
            )}
          </Card>
        </>
      );

      /* ── 1: Personal ──────────────────────────────────────────────────── */
      case 1: return (
        <>
          <Title t="Personal Details" sub="Contact information" />
          <Card>
            <Row3>
              <TextField label="First Name *" value={f.first} sx={SX} onChange={e => upd('first', e.target.value)} />
              <TextField label="Last Name *" value={f.last} sx={SX} onChange={e => upd('last', e.target.value)} />
              <TextField label="Email *" type="email" value={f.email} sx={SX} onChange={e => upd('email', e.target.value)} />
              <TextField label="Mobile *" value={f.mobile} sx={SX} onChange={e => upd('mobile', e.target.value)} />
              <TextField select label="Gender *" value={f.gender} sx={SX} onChange={e => upd('gender', e.target.value)}>
                {GENDERS.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
              </TextField>
              <TextField label="Emergency Contact" value={f.emergency} sx={SX} onChange={e => upd('emergency', e.target.value)} />
            </Row3>
            <Box sx={{ mt: 2 }}>
              <TextField fullWidth multiline rows={2} label="Address" value={f.address} sx={SX} onChange={e => upd('address', e.target.value)} />
            </Box>
            <Box sx={{ mt: 2 }}>
              <TextField fullWidth label="LinkedIn URL" value={f.linkedin} sx={SX}
                placeholder="https://linkedin.com/in/…" onChange={e => upd('linkedin', e.target.value)} />
            </Box>
          </Card>
        </>
      );

      /* ── 2: Parents ───────────────────────────────────────────────────── */
      case 2: return (
        <>
          <Title t="Parent Details" />
          <Card>
            <CardTitle t="Father's Details" />
            <Row3>
              <TextField label="Father's Name" value={f.f_name} sx={SX} onChange={e => upd('f_name', e.target.value)} />
              <TextField label="Mobile" value={f.f_mob} sx={SX} onChange={e => upd('f_mob', e.target.value)} />
              <TextField label="Occupation" value={f.f_occ} sx={SX} onChange={e => upd('f_occ', e.target.value)} />
            </Row3>
          </Card>
          <Card>
            <CardTitle t="Mother's Details" />
            <Row3>
              <TextField label="Mother's Name" value={f.m_name} sx={SX} onChange={e => upd('m_name', e.target.value)} />
              <TextField label="Mobile" value={f.m_mob} sx={SX} onChange={e => upd('m_mob', e.target.value)} />
              <TextField label="Occupation" value={f.m_occ} sx={SX} onChange={e => upd('m_occ', e.target.value)} />
            </Row3>
          </Card>
        </>
      );

      /* ── 3: Academic ──────────────────────────────────────────────────── */
      case 3: return (
        <>
          <Title t="Academic Details" sub="SSLC required — others optional" />
          {quals.map((q, i) => (
            <QualCard key={i} q={q} idx={i} removable={i >= 2}
              onRemove={() => rmQual(i)}
              onChange={(key, val) => updQual(i, key, val)} />
          ))}
          <Button variant="outlined" startIcon={<Add />} onClick={addQual}
            sx={{ borderRadius: '8px', borderColor: '#4f46e5', color: '#4f46e5',
              textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: '#eef2ff' } }}>
            + Add Qualification
          </Button>
        </>
      );

      /* ── 4: Additional ────────────────────────────────────────────────── */
      case 4: return (
        <>
          <Title t="Additional Details" />
          <Card>
            <CardTitle t="Bank Account Details" />
            <Row3>
              <TextField label="Account Number" value={f.acc} sx={SX} onChange={e => upd('acc', e.target.value)} />
              <TextField label="Bank Name" value={f.bank} sx={SX} onChange={e => upd('bank', e.target.value)} />
              <TextField label="Branch" value={f.branch} sx={SX} onChange={e => upd('branch', e.target.value)} />
              <TextField label="IFSC Code" value={f.ifsc} sx={SX} onChange={e => upd('ifsc', e.target.value)} />
              <TextField label="Phone Number" value={f.bank_ph} sx={SX} onChange={e => upd('bank_ph', e.target.value)} />
            </Row3>
          </Card>
          <Card>
            <CardTitle t="HOD Details" />
            <Row2>
              <TextField label="HOD Name" value={f.hod_name} sx={SX} onChange={e => upd('hod_name', e.target.value)} />
              <TextField label="HOD Mobile" value={f.hod_mob} sx={SX} onChange={e => upd('hod_mob', e.target.value)} />
            </Row2>
          </Card>
          <Card>
            <CardTitle t="Other Details" />
            <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              <Toggle label="Client Component" value={f.client} onChange={v => upd('client', v)} />
              <Toggle label="Certificate Provided" value={f.cert_prov} onChange={v => upd('cert_prov', v)} />
            </Box>
            {f.client === 'yes' && (
              <Box sx={{ mt: 2, maxWidth: 340 }}>
                <TextField fullWidth label="Client Location" value={f.client_loc} sx={SX}
                  onChange={e => upd('client_loc', e.target.value)} />
              </Box>
            )}
          </Card>
        </>
      );

      /* ── 5: Documents ─────────────────────────────────────────────────── */
      case 5: return (
        <>
          <Title t="Document Upload" sub="Photo, certificates and files" />

          <Card>
            <CardTitle t="Profile Photo" />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
              <Avatar src={photoUrl}
                sx={{ width: 84, height: 84, border: '3px solid #c7d2fe', bgcolor: '#eef2ff', flexShrink: 0 }}>
                <PersonAdd sx={{ fontSize: 30, color: '#4f46e5' }} />
              </Avatar>
              <Box>
                <input type="file" id="ob-photo" accept="image/*" style={{ display: 'none' }} onChange={onPhoto} />
                <label htmlFor="ob-photo">
                  <Button variant="outlined" component="span" startIcon={<CloudUpload />}
                    sx={{ borderRadius: '8px', borderColor: '#4f46e5', color: '#4f46e5',
                      textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: '#eef2ff' } }}>
                    {photo ? 'Change Photo' : 'Upload Photo'}
                  </Button>
                </label>
                {photo && <Typography variant="caption" sx={{ display: 'block', mt: 1, color: '#059669' }}>✓ {photo.name}</Typography>}
                <Typography variant="caption" sx={{ display: 'block', mt: 0.5, color: '#9ca3af' }}>JPG, PNG — max 5 MB</Typography>
              </Box>
            </Box>
          </Card>

          <Card>
            <CardTitle t="Certificates" />
            {certs.map((cert, i) => (
              <Paper key={i} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: '10px', p: 2, mb: 2, bgcolor: '#fafafa' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', color: '#374151' }}>Certificate {i + 1}</Typography>
                  {certs.length > 1 && (
                    <IconButton size="small" onClick={() => rmCert(i)} sx={{ color: '#ef4444' }}>
                      <Delete fontSize="small" />
                    </IconButton>
                  )}
                </Box>
                <Row2>
                  <Box>
                    <input type="file" id={`ob-cert-${i}`} accept="image/*,.pdf" style={{ display: 'none' }}
                      onChange={e => setCertFile(i, e.target.files?.[0] ?? null)} />
                    <label htmlFor={`ob-cert-${i}`}>
                      <Box sx={{ border: '2px dashed #d1d5db', borderRadius: '8px', p: 2, cursor: 'pointer',
                        textAlign: 'center', bgcolor: cert.file ? '#f0fdf4' : '#fff', '&:hover': { borderColor: '#4f46e5' } }}>
                        {cert.file ? (
                          <>
                            <CheckCircle sx={{ color: '#10b981', fontSize: 22 }} />
                            <Typography variant="caption" sx={{ display: 'block', color: '#059669', fontWeight: 600 }}>{cert.file.name}</Typography>
                          </>
                        ) : (
                          <>
                            <CloudUpload sx={{ color: '#9ca3af', fontSize: 22 }} />
                            <Typography variant="caption" sx={{ display: 'block', color: '#6b7280' }}>Upload File</Typography>
                          </>
                        )}
                      </Box>
                    </label>
                  </Box>
                  <TextField label="Caption" value={cert.caption} sx={SX} multiline rows={2}
                    onChange={e => setCertCap(i, e.target.value)} />
                </Row2>
              </Paper>
            ))}
            <Button variant="outlined" startIcon={<Add />} onClick={addCert}
              sx={{ borderRadius: '8px', borderColor: '#4f46e5', color: '#4f46e5', textTransform: 'none', fontWeight: 600 }}>
              Add Certificate
            </Button>
          </Card>

          <Card>
            <CardTitle t="Other Documents" />
            <Row3>
              <FileBox id="ob-gr" label="Google Review Image" file={gReview} accept="image/*" onChange={setGReview} />
              <FileBox id="ob-ppt" label="PPT / Document" file={ppt} accept=".ppt,.pptx,.pdf,.doc,.docx" onChange={setPpt} Icon={UploadFile} />
              <FileBox id="ob-res" label="Resume (PDF/DOC)" file={resume} accept=".pdf,.doc,.docx" onChange={setResume} Icon={Badge} />
            </Row3>
            {[gReview, ppt, resume].some(Boolean) && (
              <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {[gReview, ppt, resume].filter(Boolean).map((file, i) => (
                  <Chip key={i} label={file!.name} size="small"
                    sx={{ bgcolor: '#f0fdf4', color: '#059669', border: '1px solid #bbf7d0' }} />
                ))}
              </Box>
            )}
          </Card>
        </>
      );

      default: return null;
    }
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f9fafb' }}>
      {/* Banner */}
      <Box sx={{ background: 'linear-gradient(135deg,#3730a3 0%,#4f46e5 60%,#6366f1 100%)', py: 3, textAlign: 'center' }}>
        <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '1.3rem', letterSpacing: 0.3 }}>
          Employee Registration Form
        </Typography>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.75)', mt: 0.5 }}>
          Step {step + 1} of {STEPS.length}
        </Typography>
      </Box>

      {/* Step bar */}
      <TopBar step={step} />

      {/* Content */}
      <Box sx={{ maxWidth: 860, mx: 'auto', px: { xs: 1.5, sm: 3 }, py: 3 }}>
        {msg && (
          <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 3, borderRadius: '10px' }}>
            {msg.text}
          </Alert>
        )}

        {/* body() returns plain JSX — never treated as a component */}
        {body()}

        {/* Nav */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
          <Button variant="outlined" onClick={() => setStep(p => p - 1)} disabled={step === 0 || busy}
            sx={{ borderRadius: '8px', px: 4, py: 1, textTransform: 'none', fontWeight: 600,
              borderColor: '#d1d5db', color: '#374151',
              '&:hover': { borderColor: '#4f46e5', color: '#4f46e5', bgcolor: '#eef2ff' },
              '&.Mui-disabled': { opacity: 0.35 } }}>
            Previous
          </Button>

          {step < STEPS.length - 1
            ? <Button variant="contained" onClick={() => setStep(p => p + 1)}
                sx={{ borderRadius: '8px', px: 5, py: 1, textTransform: 'none', fontWeight: 700,
                  bgcolor: '#4f46e5', '&:hover': { bgcolor: '#4338ca' },
                  boxShadow: '0 2px 8px rgba(79,70,229,.4)' }}>
                Next
              </Button>
            : <Button variant="contained" onClick={submit} disabled={busy}
                startIcon={busy ? <CircularProgress size={15} color="inherit" /> : undefined}
                sx={{ borderRadius: '8px', px: 5, py: 1, textTransform: 'none', fontWeight: 700,
                  bgcolor: '#059669', '&:hover': { bgcolor: '#047857' },
                  '&.Mui-disabled': { opacity: 0.6 } }}>
                {busy ? 'Submitting…' : '✓ Submit'}
              </Button>
          }
        </Box>
      </Box>
    </Box>
  );
}

export default EmployeeOnboarding;