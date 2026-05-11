import React, { useState } from 'react';
import {
  Box, Typography, Button, Grid, Chip,
  Dialog, DialogContent, DialogActions,
  TextField, IconButton, LinearProgress,
  Radio, RadioGroup, FormControlLabel, FormControl,
  Rating, Stepper, Step, StepLabel,
  Snackbar, Alert, Divider,
} from '@mui/material';
import {
  Close as CloseIcon,
  PollOutlined as PollIcon,
  FeedbackOutlined as FeedbackIcon,
  SendOutlined as SendIcon,
  CheckCircleOutline as CheckIcon,
  LockOutlined as LockIcon,
  PeopleOutline as PeopleIcon,
  AccessTimeOutlined as TimeIcon,
  EmojiEventsOutlined as TrophyIcon,
  StarBorderOutlined as StarIcon,
  ForumOutlined as ForumIcon,
  NavigateNext as NextIcon,
  NavigateBefore as PrevIcon,
} from '@mui/icons-material';

// ─── Inject keyframes (same as TaskSheet) ─────────────────────────────────────
function injectCSS() {
  if (document.getElementById('survey-feedback-css')) return;
  const s = document.createElement('style');
  s.id = 'survey-feedback-css';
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
type SurveyStatus = 'active' | 'closed' | 'completed';

interface SurveyQuestion {
  id:       number;
  text:     string;
  type:     'radio' | 'rating' | 'text';
  options?: string[];
}

interface Survey {
  id:          number;
  title:       string;
  description: string;
  status:      SurveyStatus;
  dueDate:     string;
  respondents: number;
  totalTarget: number;
  category:    string;
  questions:   SurveyQuestion[];
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const SURVEYS: Survey[] = [
  {
    id: 1,
    title: 'Employee Satisfaction Survey Q1 2026',
    description: 'Help us understand your work experience and satisfaction levels to improve our workplace environment.',
    status: 'active', dueDate: '31 Mar 2026', respondents: 48, totalTarget: 80, category: 'Engagement',
    questions: [
      { id: 1, text: 'How satisfied are you with your current role?', type: 'rating' },
      { id: 2, text: 'How would you rate the work-life balance at our company?', type: 'radio', options: ['Excellent', 'Good', 'Average', 'Poor'] },
      { id: 3, text: 'Do you feel recognized for your contributions?', type: 'radio', options: ['Always', 'Often', 'Sometimes', 'Rarely'] },
      { id: 4, text: 'Any suggestions for improving your work environment?', type: 'text' },
    ],
  },
  {
    id: 2,
    title: 'Team Collaboration & Communication Pulse',
    description: 'A quick pulse check on how well teams are collaborating and communicating across departments.',
    status: 'active', dueDate: '20 Mar 2026', respondents: 31, totalTarget: 60, category: 'Collaboration',
    questions: [
      { id: 1, text: 'How effective is communication within your team?', type: 'rating' },
      { id: 2, text: 'How often do cross-team collaborations happen?', type: 'radio', options: ['Daily', 'Weekly', 'Monthly', 'Rarely'] },
      { id: 3, text: 'What tools do you find most effective for collaboration?', type: 'text' },
    ],
  },
  {
    id: 3,
    title: 'Annual Training Needs Assessment 2025',
    description: 'Identify skill gaps and training priorities to plan the upcoming L&D calendar.',
    status: 'closed', dueDate: '31 Dec 2025', respondents: 72, totalTarget: 72, category: 'Learning & Development',
    questions: [],
  },
];

// ─── Design tokens ────────────────────────────────────────────────────────────
const GLASS_CARD: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
};

// Status & category tokens — warm palette
const STATUS_CFG: Record<SurveyStatus, { label: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
  active:    { label: 'Active',    color: '#15803d', bg: 'rgba(34,197,94,.08)',   border: 'rgba(34,197,94,.25)',   icon: <CheckIcon   sx={{ fontSize: 12 }} /> },
  closed:    { label: 'Closed',   color: '#9a7060', bg: 'rgba(180,120,80,.07)',  border: 'rgba(180,120,80,.2)',   icon: <LockIcon    sx={{ fontSize: 12 }} /> },
  completed: { label: 'Completed',color: '#7c3aed', bg: 'rgba(139,92,246,.08)',  border: 'rgba(139,92,246,.25)', icon: <TrophyIcon  sx={{ fontSize: 12 }} /> },
};

const CATEGORY_CFG: Record<string, { bg: string; color: string; border: string }> = {
  'Engagement':             { bg: 'rgba(249,115,22,.08)', color: '#f97316', border: 'rgba(249,115,22,.25)' },
  'Collaboration':          { bg: 'rgba(139,92,246,.08)', color: '#7c3aed', border: 'rgba(139,92,246,.25)' },
  'Learning & Development': { bg: 'rgba(34,197,94,.08)',  color: '#15803d', border: 'rgba(34,197,94,.25)'  },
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

// ─── Survey Card ──────────────────────────────────────────────────────────────
const SurveyCard: React.FC<{
  survey: Survey;
  onParticipate: (s: Survey) => void;
  index: number;
}> = ({ survey, onParticipate, index }) => {
  const sc       = STATUS_CFG[survey.status];
  const cc       = CATEGORY_CFG[survey.category] ?? { bg: 'rgba(180,120,80,.07)', color: '#9a7060', border: 'rgba(180,120,80,.2)' };
  const pct      = Math.round((survey.respondents / survey.totalTarget) * 100);
  const isActive = survey.status === 'active';

  return (
    <Box sx={{
      p: 2.5, borderRadius: '14px', height: '100%',
      display: 'flex', flexDirection: 'column',
      background: isActive ? 'rgba(255,255,255,0.62)' : 'rgba(255,255,255,0.38)',
      backdropFilter: 'blur(12px)',
      border: `1.5px solid ${isActive ? 'rgba(249,115,22,.18)' : 'rgba(180,120,80,.12)'}`,
      opacity: 0, animation: 'cardIn 0.35s ease forwards',
      animationDelay: `${index * 70}ms`,
      transition: 'transform 0.2s, box-shadow 0.2s',
      '&:hover': isActive ? {
        transform: 'translateY(-3px)',
        boxShadow: '0 8px 28px rgba(249,115,22,.12)',
        borderColor: 'rgba(249,115,22,.3)',
      } : {},
    }}>
      {/* Top row: category + status */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Chip label={survey.category} size="small" sx={{
          bgcolor: cc.bg, color: cc.color,
          border: `1px solid ${cc.border}`,
          fontWeight: 700, fontSize: 10,
        }} />
        <Chip
          icon={sc.icon as any} label={sc.label} size="small"
          sx={{
            bgcolor: sc.bg, color: sc.color,
            border: `1px solid ${sc.border}`,
            fontWeight: 700, fontSize: 10,
            '& .MuiChip-icon': { color: `${sc.color} !important` },
          }}
        />
      </Box>

      {/* Title & description */}
      <Typography sx={{ fontWeight: 700, fontSize: 14, color: '#2d1a10', lineHeight: 1.4, mb: 0.75 }}>
        {survey.title}
      </Typography>
      <Typography sx={{ fontSize: 12, color: '#9a7060', lineHeight: 1.6, mb: 2, flex: 1 }}>
        {survey.description}
      </Typography>

      {/* Meta */}
      <Box sx={{ display: 'flex', gap: 2, mb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <PeopleIcon sx={{ fontSize: 13, color: '#c4a882' }} />
          <Typography sx={{ fontSize: 11, color: '#c4a882' }}>{survey.respondents}/{survey.totalTarget} responded</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <TimeIcon sx={{ fontSize: 13, color: '#c4a882' }} />
          <Typography sx={{ fontSize: 11, color: '#c4a882' }}>Due {survey.dueDate}</Typography>
        </Box>
      </Box>

      {/* Progress bar */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
          <Typography sx={{ fontSize: 10, color: '#c4a882' }}>Response rate</Typography>
          <Typography sx={{ fontSize: 10, fontWeight: 700, color: pct >= 80 ? '#15803d' : '#f97316' }}>{pct}%</Typography>
        </Box>
        <LinearProgress variant="determinate" value={pct} sx={{
          height: 5, borderRadius: 3,
          bgcolor: 'rgba(180,120,80,.12)',
          '& .MuiLinearProgress-bar': {
            borderRadius: 3,
            background: pct >= 80
              ? 'linear-gradient(90deg,#15803d,#22c55e)'
              : 'linear-gradient(90deg,#f97316,#fb923c)',
          },
        }} />
      </Box>

      {/* Action button */}
      {isActive ? (
        <Button fullWidth variant="contained" size="small" startIcon={<PollIcon />}
          onClick={() => onParticipate(survey)}
          sx={{
            borderRadius: '10px', fontWeight: 700, fontSize: 12, py: 1,
            textTransform: 'none',
            background: 'linear-gradient(135deg,#f97316,#fb923c)',
            boxShadow: '0 3px 12px rgba(249,115,22,.3)',
            '&:hover': {
              background: 'linear-gradient(135deg,#ea580c,#f97316)',
              boxShadow: '0 5px 16px rgba(249,115,22,.4)',
              transform: 'translateY(-1px)',
            },
            transition: 'all 0.2s',
          }}>
          Participate
        </Button>
      ) : (
        <Button fullWidth variant="outlined" size="small" disabled startIcon={<LockIcon />}
          sx={{
            borderRadius: '10px', fontWeight: 700, fontSize: 12, py: 1,
            textTransform: 'none',
            borderColor: 'rgba(180,120,80,.2)', color: '#c4a882',
          }}>
          Survey Closed
        </Button>
      )}
    </Box>
  );
};

// ─── Dialog Header (shared pattern) ───────────────────────────────────────────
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

// ─── Shared dialog Paper props ─────────────────────────────────────────────────
const dialogPaper = {
  sx: {
    borderRadius: '20px', overflow: 'hidden',
    background: 'rgba(255,255,255,0.92)',
    backdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.85)',
  },
};

// ─── Main Component ───────────────────────────────────────────────────────────
export const SurveyAndFeedback: React.FC = () => {
  injectCSS();

  const [surveyDialog,     setSurveyDialog]     = useState<Survey | null>(null);
  const [feedbackDialog,   setFeedbackDialog]   = useState(false);
  const [activeStep,       setActiveStep]       = useState(0);
  const [answers,          setAnswers]          = useState<Record<number, any>>({});
  const [feedbackText,     setFeedbackText]     = useState('');
  const [feedbackRating,   setFeedbackRating]   = useState<number | null>(null);
  const [feedbackCategory, setFeedbackCategory] = useState('General');
  const [snack,            setSnack]            = useState({ open: false, msg: '', severity: 'success' as 'success' | 'error' });
  const [submitted,        setSubmitted]        = useState(false);

  const activeSurveys = SURVEYS.filter(s => s.status === 'active');
  const closedSurveys = SURVEYS.filter(s => s.status === 'closed');

  const openSurvey = (survey: Survey) => {
    setSurveyDialog(survey); setActiveStep(0); setAnswers({}); setSubmitted(false);
  };
  const handleAnswer = (qId: number, val: any) => setAnswers(prev => ({ ...prev, [qId]: val }));

  const handleSurveySubmit = () => {
    setSubmitted(true);
    setSnack({ open: true, msg: 'Survey submitted successfully! Thank you for your feedback.', severity: 'success' });
    setTimeout(() => setSurveyDialog(null), 2000);
  };

  const openFeedback = () => {
    setFeedbackDialog(true); setFeedbackText('');
    setFeedbackRating(null); setFeedbackCategory('General'); setSubmitted(false);
  };

  const handleFeedbackSubmit = () => {
    if (!feedbackText.trim()) {
      setSnack({ open: true, msg: 'Please enter your feedback before submitting.', severity: 'error' });
      return;
    }
    setSubmitted(true);
    setSnack({ open: true, msg: 'Feedback sent to HR successfully!', severity: 'success' });
    setTimeout(() => setFeedbackDialog(false), 2000);
  };

  const questions = surveyDialog?.questions ?? [];
  const currentQ  = questions[activeStep];

  // Shared Cancel / Submit button styles
  const cancelBtnSx = {
    borderRadius: '10px', textTransform: 'none', fontWeight: 600,
    borderColor: 'rgba(180,120,80,.3)', color: '#9a7060',
    '&:hover': { borderColor: '#f97316', color: '#f97316', bgcolor: 'rgba(249,115,22,.05)' },
  };
  const submitBtnSx = {
    borderRadius: '10px', textTransform: 'none', fontWeight: 700,
    background: 'linear-gradient(135deg,#f97316,#fb923c)',
    boxShadow: '0 4px 14px rgba(249,115,22,.35)',
    '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)', boxShadow: '0 6px 18px rgba(249,115,22,.45)' },
  };

  return (
    <>
      {/* ══════════════ MAIN CARD ══════════════ */}
      <Box sx={{
        ...GLASS_CARD,
        mb: 3, overflow: 'hidden',
        opacity: 0, animation: 'fadeUp 0.4s ease forwards',
      }}>

        {/* ── Card Header ── */}
        <Box sx={{
          px: 3, py: 2.25,
          background: 'linear-gradient(135deg,rgba(249,115,22,.08),rgba(251,146,60,.05))',
          borderBottom: '1px solid rgba(180,120,80,.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: 1.5,
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ p: 0.9, borderRadius: '10px', bgcolor: 'rgba(249,115,22,.1)', display: 'flex' }}>
              <PollIcon sx={{ fontSize: 20, color: '#f97316' }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 17, color: '#2d1a10' }}>
                Survey &amp; Feedback
              </Typography>
              <Typography sx={{ fontSize: 12, color: '#9a7060' }}>
                {activeSurveys.length} active survey{activeSurveys.length !== 1 ? 's' : ''} · Share your voice with HR
              </Typography>
            </Box>
          </Box>

          <Button variant="outlined" size="small" startIcon={<FeedbackIcon />}
            onClick={openFeedback}
            sx={{
              borderRadius: '10px', fontWeight: 700, fontSize: 12, textTransform: 'none',
              borderColor: 'rgba(249,115,22,.4)', color: '#f97316',
              '&:hover': { borderColor: '#f97316', bgcolor: 'rgba(249,115,22,.07)', transform: 'translateY(-1px)' },
              transition: 'all .2s',
            }}>
            Submit Feedback to HR
          </Button>
        </Box>

        <Box sx={{ p: 3 }}>

          {/* ── Active Surveys ── */}
          {activeSurveys.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Box sx={{ width: 3, height: 16, borderRadius: 2, bgcolor: '#f97316' }} />
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#f97316', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                  Active Surveys
                </Typography>
              </Box>
              <Grid container spacing={2}>
                {activeSurveys.map((survey, i) => (
                  <Grid item xs={12} sm={6} key={survey.id}>
                    <SurveyCard survey={survey} onParticipate={openSurvey} index={i} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {/* ── Closed Surveys ── */}
          {closedSurveys.length > 0 && (
            <Box>
              <Divider sx={{ mb: 2.5, borderColor: 'rgba(180,120,80,.1)' }} />
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Box sx={{ width: 3, height: 16, borderRadius: 2, bgcolor: 'rgba(180,120,80,.3)' }} />
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#c4a882', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                  Closed Surveys
                </Typography>
              </Box>
              <Grid container spacing={2}>
                {closedSurveys.map((survey, i) => (
                  <Grid item xs={12} sm={6} md={4} key={survey.id}>
                    <SurveyCard survey={survey} onParticipate={openSurvey} index={i} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {/* ── Quick Feedback CTA ── */}
          <Box sx={{
            mt: 3, p: 2.5, borderRadius: '14px',
            background: 'linear-gradient(135deg,rgba(249,115,22,.06),rgba(251,146,60,.04))',
            border: '1px solid rgba(249,115,22,.18)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 1.5,
            opacity: 0, animation: 'fadeUp 0.4s ease forwards', animationDelay: '280ms',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ p: 0.75, borderRadius: '8px', bgcolor: 'rgba(249,115,22,.1)', display: 'flex' }}>
                <ForumIcon sx={{ fontSize: 18, color: '#f97316' }} />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: 13, color: '#2d1a10' }}>
                  Have a suggestion or concern?
                </Typography>
                <Typography sx={{ fontSize: 12, color: '#9a7060' }}>
                  Submit anonymous feedback directly to HR — we read every response.
                </Typography>
              </Box>
            </Box>
            <Button variant="contained" size="small" startIcon={<SendIcon />}
              onClick={openFeedback}
              sx={{
                borderRadius: '10px', fontWeight: 700, fontSize: 12, px: 2.5, textTransform: 'none',
                background: 'linear-gradient(135deg,#f97316,#fb923c)',
                boxShadow: '0 4px 14px rgba(249,115,22,.3)',
                '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)', boxShadow: '0 6px 18px rgba(249,115,22,.4)' },
              }}>
              Send Feedback
            </Button>
          </Box>

        </Box>
      </Box>

      {/* ══════════════ SURVEY PARTICIPATION DIALOG ══════════════ */}
      <Dialog open={!!surveyDialog} onClose={() => setSurveyDialog(null)} maxWidth="sm" fullWidth PaperProps={dialogPaper}>
        {surveyDialog && (
          <>
            <DialogHeader
              title={surveyDialog.title}
              subtitle={`Question ${activeStep + 1} of ${questions.length}`}
              icon={<PollIcon sx={{ color: '#fff', fontSize: 20 }} />}
              onClose={() => setSurveyDialog(null)}
            />

            <DialogContent sx={{ p: 3 }}>
              {/* Stepper */}
              <Stepper activeStep={activeStep} alternativeLabel sx={{
                mb: 3,
                '& .MuiStepIcon-root': { color: 'rgba(180,120,80,.25)' },
                '& .MuiStepIcon-root.Mui-active': { color: '#f97316' },
                '& .MuiStepIcon-root.Mui-completed': { color: '#15803d' },
                '& .MuiStepConnector-line': { borderColor: 'rgba(180,120,80,.2)' },
              }}>
                {questions.map((_, i) => (
                  <Step key={i} completed={i < activeStep || submitted}>
                    <StepLabel />
                  </Step>
                ))}
              </Stepper>

              {submitted ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Box sx={{
                    width: 72, height: 72, borderRadius: '50%', mx: 'auto', mb: 2,
                    bgcolor: 'rgba(34,197,94,.1)', border: '2px solid rgba(34,197,94,.3)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <CheckIcon sx={{ fontSize: 38, color: '#15803d' }} />
                  </Box>
                  <Typography variant="h6" fontWeight={700} sx={{ color: '#2d1a10', mb: 0.5 }}>Thank You!</Typography>
                  <Typography sx={{ color: '#9a7060', fontSize: 14 }}>Your response has been recorded successfully.</Typography>
                </Box>
              ) : currentQ && (
                <Box>
                  <Typography sx={{ fontWeight: 700, fontSize: 15, color: '#2d1a10', mb: 2.5 }}>
                    {currentQ.text}
                  </Typography>

                  {currentQ.type === 'rating' && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 2 }}>
                      <Rating size="large"
                        value={answers[currentQ.id] ?? 0}
                        onChange={(_, v) => handleAnswer(currentQ.id, v)}
                        sx={{ fontSize: 40, '& .MuiRating-iconFilled': { color: '#f97316' } }}
                      />
                      <Typography sx={{ mt: 1, fontSize: 12, color: '#9a7060' }}>
                        {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][answers[currentQ.id] ?? 0]}
                      </Typography>
                    </Box>
                  )}

                  {currentQ.type === 'radio' && (
                    <FormControl>
                      <RadioGroup value={answers[currentQ.id] ?? ''}
                        onChange={e => handleAnswer(currentQ.id, e.target.value)}>
                        {currentQ.options?.map(opt => (
                          <FormControlLabel key={opt} value={opt}
                            control={<Radio size="small" sx={{ color: 'rgba(180,120,80,.4)', '&.Mui-checked': { color: '#f97316' } }} />}
                            label={<Typography sx={{ fontSize: 14, color: '#2d1a10' }}>{opt}</Typography>}
                            sx={{
                              mb: 0.5, px: 1.5, py: 0.75, borderRadius: '10px', mr: 0,
                              border: `1.5px solid ${answers[currentQ.id] === opt ? 'rgba(249,115,22,.35)' : 'rgba(180,120,80,.15)'}`,
                              bgcolor: answers[currentQ.id] === opt ? 'rgba(249,115,22,.05)' : 'rgba(255,255,255,0.5)',
                              transition: 'all 0.15s',
                            }}
                          />
                        ))}
                      </RadioGroup>
                    </FormControl>
                  )}

                  {currentQ.type === 'text' && (
                    <TextField fullWidth multiline rows={4}
                      placeholder="Share your thoughts here..."
                      value={answers[currentQ.id] ?? ''}
                      onChange={e => handleAnswer(currentQ.id, e.target.value)}
                      sx={inputSx}
                    />
                  )}
                </Box>
              )}
            </DialogContent>

            {!submitted && (
              <DialogActions sx={{ px: 3, pb: 2.5, gap: 1, justifyContent: 'space-between' }}>
                <Button disabled={activeStep === 0}
                  onClick={() => setActiveStep(s => s - 1)}
                  startIcon={<PrevIcon />}
                  variant="outlined"
                  sx={{ ...cancelBtnSx, '&.Mui-disabled': { borderColor: 'rgba(180,120,80,.1)', color: 'rgba(180,120,80,.3)' } }}>
                  Previous
                </Button>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button onClick={() => setSurveyDialog(null)} variant="outlined" sx={cancelBtnSx}>
                    Cancel
                  </Button>
                  {activeStep < questions.length - 1 ? (
                    <Button variant="contained" endIcon={<NextIcon />}
                      onClick={() => setActiveStep(s => s + 1)}
                      sx={submitBtnSx}>
                      Next
                    </Button>
                  ) : (
                    <Button variant="contained" startIcon={<SendIcon />}
                      onClick={handleSurveySubmit}
                      sx={submitBtnSx}>
                      Submit
                    </Button>
                  )}
                </Box>
              </DialogActions>
            )}
          </>
        )}
      </Dialog>

      {/* ══════════════ FEEDBACK TO HR DIALOG ══════════════ */}
      <Dialog open={feedbackDialog} onClose={() => setFeedbackDialog(false)} maxWidth="sm" fullWidth PaperProps={dialogPaper}>
        <DialogHeader
          title="Submit Feedback to HR"
          subtitle="Your response is anonymous and confidential"
          icon={<FeedbackIcon sx={{ color: '#fff', fontSize: 20 }} />}
          onClose={() => setFeedbackDialog(false)}
        />

        <DialogContent sx={{ p: 3 }}>
          {submitted ? (
            <Box sx={{ textAlign: 'center', py: 5 }}>
              <Box sx={{
                width: 72, height: 72, borderRadius: '50%', mx: 'auto', mb: 2,
                bgcolor: 'rgba(34,197,94,.1)', border: '2px solid rgba(34,197,94,.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <CheckIcon sx={{ fontSize: 38, color: '#15803d' }} />
              </Box>
              <Typography variant="h6" fontWeight={700} sx={{ color: '#2d1a10', mb: 0.5 }}>Feedback Sent!</Typography>
              <Typography sx={{ color: '#9a7060', fontSize: 14 }}>
                Your feedback has been submitted to HR anonymously.
              </Typography>
            </Box>
          ) : (
            <Box>
              {/* Category selector */}
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#9a7060', textTransform: 'uppercase', letterSpacing: 0.5, mb: 1 }}>
                Category
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2.5 }}>
                {['General', 'Work Environment', 'Management', 'Benefits', 'Process', 'Other'].map(cat => {
                  const sel = feedbackCategory === cat;
                  return (
                    <Chip key={cat} label={cat} size="small" clickable
                      onClick={() => setFeedbackCategory(cat)}
                      sx={{
                        fontWeight: 600, fontSize: 11,
                        bgcolor: sel ? 'rgba(249,115,22,.1)' : 'rgba(255,255,255,0.6)',
                        color:   sel ? '#f97316' : '#9a7060',
                        border:  `1.5px solid ${sel ? 'rgba(249,115,22,.35)' : 'rgba(180,120,80,.2)'}`,
                        transition: 'all .15s',
                        '&:hover': { borderColor: '#f97316', color: '#f97316' },
                      }}
                    />
                  );
                })}
              </Box>

              {/* Overall rating */}
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#9a7060', textTransform: 'uppercase', letterSpacing: 0.5, mb: 1 }}>
                Overall Experience
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                <Rating value={feedbackRating}
                  onChange={(_, v) => setFeedbackRating(v)}
                  icon={<StarIcon sx={{ color: '#f97316', fontSize: 28 }} />}
                  emptyIcon={<StarIcon sx={{ fontSize: 28, color: 'rgba(180,120,80,.3)' }} />}
                />
                {feedbackRating && (
                  <Typography sx={{ fontSize: 12, color: '#9a7060' }}>
                    {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][feedbackRating]}
                  </Typography>
                )}
              </Box>

              {/* Feedback text */}
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#9a7060', textTransform: 'uppercase', letterSpacing: 0.5, mb: 1 }}>
                Your Feedback <span style={{ color: '#b91c1c' }}>*</span>
              </Typography>
              <TextField fullWidth multiline rows={5}
                placeholder="Share your thoughts, suggestions, or concerns with HR. Your feedback is confidential and helps us improve..."
                value={feedbackText}
                onChange={e => setFeedbackText(e.target.value)}
                sx={inputSx}
              />

              {/* Anonymity note */}
              <Box sx={{
                mt: 2, p: 1.5, borderRadius: '10px',
                bgcolor: 'rgba(249,115,22,.04)',
                border: '1px solid rgba(249,115,22,.15)',
                display: 'flex', gap: 1,
              }}>
                <LockIcon sx={{ fontSize: 14, color: '#c4a882', mt: 0.1 }} />
                <Typography sx={{ fontSize: 11, color: '#9a7060' }}>
                  Your feedback is anonymous and will only be visible to the HR team.
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>

        {!submitted && (
          <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
            <Button onClick={() => setFeedbackDialog(false)} variant="outlined" sx={cancelBtnSx}>
              Cancel
            </Button>
            <Button variant="contained" startIcon={<SendIcon />} onClick={handleFeedbackSubmit} sx={submitBtnSx}>
              Send to HR
            </Button>
          </DialogActions>
        )}
      </Dialog>

      {/* ══════════════ SNACKBAR ══════════════ */}
      <Snackbar
        open={snack.open} autoHideDuration={3500}
        onClose={() => setSnack(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnack(s => ({ ...s, open: false }))} severity={snack.severity}
          sx={{
            borderRadius: '12px',
            bgcolor: snack.severity === 'success' ? 'rgba(34,197,94,.1)' : 'rgba(239,68,68,.1)',
            color:   snack.severity === 'success' ? '#15803d' : '#b91c1c',
            border:  `1px solid ${snack.severity === 'success' ? 'rgba(34,197,94,.25)' : 'rgba(239,68,68,.25)'}`,
            fontWeight: 600, fontSize: 13,
          }}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </>
  );
};

export default SurveyAndFeedback;