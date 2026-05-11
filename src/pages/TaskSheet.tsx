import React, { useState, useMemo, useEffect } from 'react';
import {
  Box, Typography, Button, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, FormControl,
  InputLabel, Select, MenuItem, Grid, IconButton, Tooltip,
  Card, CardContent, Divider,
} from '@mui/material';
import {
  CheckCircleOutlined, HourglassEmptyOutlined,
  RadioButtonUncheckedOutlined, Add, Close, DeleteOutline,
  WarningAmberOutlined, AssignmentOutlined, PlayArrowOutlined,
  CheckOutlined, CalendarTodayOutlined, FlagOutlined, LockOutlined,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

// ─── Inject keyframes ──────────────────────────────────────────────────────────
function injectCSS() {
  if (document.getElementById('task-sheet-css')) return;
  const s = document.createElement('style');
  s.id = 'task-sheet-css';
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
type Priority = 'low' | 'medium' | 'high';
type Status   = 'open' | 'ongoing' | 'closed';

interface Task {
  id:          number;
  title:       string;
  description: string;
  dueDate:     string;
  priority:    Priority;
  status:      Status;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const isOverdue = (task: Task) => {
  if (task.status === 'closed') return false;
  const due = new Date(task.dueDate); due.setHours(23, 59, 59);
  return due < new Date();
};

const EMPTY_FORM = {
  title: '', description: '', dueDate: '',
  priority: 'medium' as Priority,
  status: 'open' as Status,
};

// ─── Glassmorphism card (same as DataMigration) ───────────────────────────────
const CARD: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
};

// ─── Priority config — warm tones ─────────────────────────────────────────────
const PRIORITY_CFG: Record<Priority, { label: string; color: string; bg: string; border: string }> = {
  high:   { label: 'High',   color: '#b91c1c', bg: 'rgba(239,68,68,.08)',    border: 'rgba(239,68,68,.25)'   },
  medium: { label: 'Medium', color: '#c2410c', bg: 'rgba(249,115,22,.08)',   border: 'rgba(249,115,22,.3)'   },
  low:    { label: 'Low',    color: '#059669', bg: 'rgba(34,197,94,.08)',    border: 'rgba(34,197,94,.25)'   },
};

// ─── Status config — warm earthy palette ──────────────────────────────────────
const STATUS_CFG: Record<Status, {
  label: string; color: string; bg: string; border: string;
  colBg: string; colBorder: string; icon: React.ReactNode;
}> = {
  open: {
    label: 'Open', color: '#f97316',
    bg: 'rgba(249,115,22,.08)', border: 'rgba(249,115,22,.3)',
    colBg: 'rgba(249,115,22,.04)', colBorder: 'rgba(249,115,22,.2)',
    icon: <RadioButtonUncheckedOutlined sx={{ fontSize: 15 }} />,
  },
  ongoing: {
    label: 'Ongoing', color: '#d97706',
    bg: 'rgba(251,191,36,.08)', border: 'rgba(251,191,36,.35)',
    colBg: 'rgba(251,191,36,.04)', colBorder: 'rgba(251,191,36,.2)',
    icon: <HourglassEmptyOutlined sx={{ fontSize: 15 }} />,
  },
  closed: {
    label: 'Closed', color: '#15803d',
    bg: 'rgba(34,197,94,.08)', border: 'rgba(34,197,94,.25)',
    colBg: 'rgba(34,197,94,.04)', colBorder: 'rgba(34,197,94,.18)',
    icon: <CheckCircleOutlined sx={{ fontSize: 15 }} />,
  },
};

// ─── Shared input style — warm borders ───────────────────────────────────────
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

// ─── Summary tile ─────────────────────────────────────────────────────────────
const SummaryTile: React.FC<{
  label: string; value: number; color: string; bg: string; border: string; icon: React.ReactNode;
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
      <Typography sx={{ fontSize: 22, fontWeight: 800, color, lineHeight: 1.1 }}>{value}</Typography>
      <Typography sx={{ fontSize: 11, color: '#9a7060', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {label}
      </Typography>
    </Box>
  </Box>
);

// ─── Task Card ────────────────────────────────────────────────────────────────
const TaskCard: React.FC<{
  task: Task;
  onStatus: (id: number, s: Status) => void;
  onDelete: (id: number) => void;
  index: number;
}> = ({ task, onStatus, onDelete, index }) => {
  const overdue = isOverdue(task);
  const sc = STATUS_CFG[task.status];
  const pc = PRIORITY_CFG[task.priority];
  const dueStr = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '—';

  return (
    <Box sx={{
      p: 2, mb: 1.5, borderRadius: '12px',
      background: overdue
        ? 'rgba(239,68,68,.05)'
        : task.status === 'closed'
          ? 'rgba(34,197,94,.04)'
          : 'rgba(255,255,255,0.6)',
      backdropFilter: 'blur(8px)',
      border: `1.5px solid ${
        overdue ? 'rgba(239,68,68,.25)' :
        task.status === 'closed' ? 'rgba(34,197,94,.2)' :
        'rgba(180,120,80,.18)'
      }`,
      opacity: 0,
      animation: 'cardIn 0.3s ease forwards',
      animationDelay: `${index * 55}ms`,
      transition: 'box-shadow 0.2s, transform 0.2s',
      '&:hover': {
        boxShadow: '0 4px 16px rgba(160,80,40,.12)',
        transform: 'translateY(-1px)',
      },
    }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>

        {/* Status icon */}
        <Box sx={{ pt: 0.25, color: sc.color, flexShrink: 0 }}>{sc.icon}</Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          {/* Title + badges */}
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.75, mb: 0.5 }}>
            <Typography sx={{
              fontWeight: 700, fontSize: 13.5,
              color: task.status === 'closed' ? '#b08878' : '#2d1a10',
              textDecoration: task.status === 'closed' ? 'line-through' : 'none',
              flex: 1, minWidth: 100,
            }}>
              {task.title}
            </Typography>

            {overdue && (
              <Chip
                icon={<WarningAmberOutlined sx={{ fontSize: '13px !important' }} />}
                label="Overdue" size="small"
                sx={{
                  bgcolor: 'rgba(239,68,68,.08)', color: '#b91c1c',
                  border: '1px solid rgba(239,68,68,.25)',
                  fontWeight: 700, fontSize: 10, height: 22,
                  '& .MuiChip-icon': { color: '#b91c1c !important' },
                }}
              />
            )}

            <Chip
              icon={<FlagOutlined sx={{ fontSize: '11px !important' }} />}
              label={pc.label} size="small"
              sx={{
                bgcolor: pc.bg, color: pc.color, border: `1px solid ${pc.border}`,
                fontWeight: 700, fontSize: 10, height: 22,
                '& .MuiChip-icon': { color: `${pc.color} !important` },
              }}
            />
          </Box>

          {/* Description */}
          {task.description && (
            <Typography sx={{ fontSize: 12, color: '#9a7060', mb: 0.75, lineHeight: 1.5 }}>
              {task.description}
            </Typography>
          )}

          {/* Due date */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <CalendarTodayOutlined sx={{ fontSize: 11, color: overdue ? '#b91c1c' : 'rgba(180,120,80,.5)' }} />
            <Typography sx={{ fontSize: 11, fontWeight: 600, color: overdue ? '#b91c1c' : '#b08878' }}>
              Due: {dueStr}
            </Typography>
          </Box>
        </Box>

        {/* Action buttons */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
          {task.status === 'open' && (
            <Tooltip title="Start task">
              <IconButton size="small" onClick={() => onStatus(task.id, 'ongoing')}
                sx={{
                  color: '#d97706', bgcolor: 'rgba(251,191,36,.1)', border: '1px solid rgba(251,191,36,.3)',
                  borderRadius: '8px', '&:hover': { bgcolor: 'rgba(251,191,36,.2)' }, width: 28, height: 28,
                }}>
                <PlayArrowOutlined sx={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
          )}
          {task.status !== 'closed' && (
            <Tooltip title="Close task">
              <IconButton size="small" onClick={() => onStatus(task.id, 'closed')}
                sx={{
                  color: '#15803d', bgcolor: 'rgba(34,197,94,.08)', border: '1px solid rgba(34,197,94,.25)',
                  borderRadius: '8px', '&:hover': { bgcolor: 'rgba(34,197,94,.15)' }, width: 28, height: 28,
                }}>
                <CheckOutlined sx={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
          )}
          {task.status === 'closed' && (
            <Tooltip title="Reopen task">
              <IconButton size="small" onClick={() => onStatus(task.id, 'open')}
                sx={{
                  color: '#f97316', bgcolor: 'rgba(249,115,22,.08)', border: '1px solid rgba(249,115,22,.3)',
                  borderRadius: '8px', '&:hover': { bgcolor: 'rgba(249,115,22,.15)' }, width: 28, height: 28,
                }}>
                <RadioButtonUncheckedOutlined sx={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Delete task">
            <IconButton size="small" onClick={() => onDelete(task.id)}
              sx={{
                color: '#dc2626', bgcolor: 'rgba(239,68,68,.07)', border: '1px solid rgba(239,68,68,.2)',
                borderRadius: '8px', '&:hover': { bgcolor: 'rgba(239,68,68,.15)' }, width: 28, height: 28,
              }}>
              <DeleteOutline sx={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
};

// ─── Kanban Column ────────────────────────────────────────────────────────────
const KanbanColumn: React.FC<{
  status: Status;
  tasks: Task[];
  onStatus: (id: number, s: Status) => void;
  onDelete: (id: number) => void;
  onAdd: () => void;
}> = ({ status, tasks, onStatus, onDelete, onAdd }) => {
  const sc = STATUS_CFG[status];

  return (
    <Box sx={{
      flex: 1, minWidth: 0,
      display: 'flex', flexDirection: 'column',
      borderRadius: '16px',
      background: sc.colBg,
      backdropFilter: 'blur(8px)',
      border: `1.5px solid ${sc.colBorder}`,
      overflow: 'hidden',
    }}>
      {/* Column header */}
      <Box sx={{
        px: 2.5, py: 1.75,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: `1.5px solid ${sc.colBorder}`,
        bgcolor: sc.bg,
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ color: sc.color, display: 'flex' }}>{sc.icon}</Box>
          <Typography sx={{ fontWeight: 800, fontSize: 13, color: sc.color, letterSpacing: 0.2 }}>
            {sc.label.toUpperCase()}
          </Typography>
          <Box sx={{
            ml: 0.25, px: 0.85, py: 0.15, borderRadius: '7px',
            bgcolor: `${sc.color}18`, border: `1px solid ${sc.border}`,
          }}>
            <Typography sx={{ fontSize: 11, fontWeight: 800, color: sc.color }}>{tasks.length}</Typography>
          </Box>
        </Box>

        {status === 'open' && (
          <Tooltip title="Add task">
            <IconButton size="small" onClick={onAdd}
              sx={{
                width: 26, height: 26, borderRadius: '8px',
                color: sc.color, bgcolor: `${sc.color}14`, border: `1px solid ${sc.border}`,
                '&:hover': { bgcolor: sc.bg },
              }}>
              <Add sx={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* Cards list */}
      <Box sx={{
        flex: 1, p: 1.75, overflowY: 'auto', minHeight: 120,
        '&::-webkit-scrollbar': { width: 4 },
        '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
        '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(180,120,80,.25)', borderRadius: 2 },
      }}>
        {tasks.length === 0 ? (
          <Box sx={{
            textAlign: 'center', py: 4, borderRadius: '10px',
            border: `1.5px dashed ${sc.colBorder}`,
          }}>
            <Typography sx={{ fontSize: 12, color: sc.color, opacity: 0.5, fontWeight: 600 }}>
              No tasks here
            </Typography>
          </Box>
        ) : (
          tasks.map((task, i) => (
            <TaskCard
              key={task.id} task={task}
              onStatus={onStatus} onDelete={onDelete}
              index={i}
            />
          ))
        )}
      </Box>
    </Box>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export const TaskSheet: React.FC = () => {
  useEffect(() => { injectCSS(); }, []);

  const { user, token } = useAuth() as any;
  const API = 'http://localhost:3001';

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  const [tasks,        setTasks]        = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [openDialog,   setOpenDialog]   = useState(false);
  const [formData,     setFormData]     = useState<typeof EMPTY_FORM>({ ...EMPTY_FORM });
  const [formError,    setFormError]    = useState('');
  const [submitting,   setSubmitting]   = useState(false);

  // ── Fetch all tasks from DB on mount ──────────────────────────────────────
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/tasks`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : [])
      .then((data: Task[]) => setTasks(data))
      .catch(() => {})
      .finally(() => setLoadingTasks(false));
  }, [token]);

  // ── Add task: POST → DB, push returned row into state ────────────────────
  const handleAdd = async () => {
    if (!formData.title.trim()) { setFormError('Task title is required.'); return; }
    if (!formData.dueDate)      { setFormError('Due date is required.');   return; }
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/api/tasks`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          title:       formData.title.trim(),
          description: formData.description.trim(),
          dueDate:     formData.dueDate,
          priority:    formData.priority,
          status:      formData.status,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) { setFormError(data?.message || 'Failed to add task.'); return; }
      setTasks(prev => [data, ...prev]);
      setFormData({ ...EMPTY_FORM });
      setFormError('');
      setOpenDialog(false);
    } catch {
      setFormError('Network error — could not reach server.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Status change: optimistic update + PATCH to DB ───────────────────────
  const handleStatus = async (id: number, status: Status) => {
    const prev = tasks.find(t => t.id === id);
    setTasks(ts => ts.map(t => t.id === id ? { ...t, status } : t));
    try {
      const res = await fetch(`${API}/api/tasks/${id}/status`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!res.ok && prev) {
        // Revert on failure
        setTasks(ts => ts.map(t => t.id === id ? { ...t, status: prev.status } : t));
      }
    } catch {
      if (prev) setTasks(ts => ts.map(t => t.id === id ? { ...t, status: prev.status } : t));
    }
  };

  // ── Delete task: optimistic remove + DELETE from DB ──────────────────────
  const handleDelete = async (id: number) => {
    const snapshot = tasks;
    setTasks(ts => ts.filter(t => t.id !== id));
    try {
      const res = await fetch(`${API}/api/tasks/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) setTasks(snapshot); // Revert if server rejected
    } catch {
      setTasks(snapshot);
    }
  };

  const u         = (user || {}) as any;
  const firstName = (u.firstName || u.first_name || '').trim();
  const lastName  = (u.lastName  || u.last_name  || '').trim();
  const fullName  = [firstName, lastName].filter(Boolean).join(' ') || 'Employee';
  const initials  = ((firstName[0] || '') + (lastName[0] || '')).toUpperCase() || 'E';
  const empId     = u.employeeId || u.employee_id || '—';
  const dept      = u.department || u.dept || '—';

  const total      = tasks.length;
  const openCnt    = tasks.filter(t => t.status === 'open').length;
  const ongoingCnt = tasks.filter(t => t.status === 'ongoing').length;
  const closedCnt  = tasks.filter(t => t.status === 'closed').length;
  const overdueCnt = tasks.filter(isOverdue).length;

  const byStatus = (s: Status) =>
    tasks
      .filter(t => t.status === s)
      .sort((a, b) => {
        const aOv = isOverdue(a), bOv = isOverdue(b);
        if (aOv && !bOv) return -1;
        if (!aOv && bOv) return 1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });

  return (
    // ── Warm earthy background ──
    <Box sx={{ p: 3, minHeight: '100vh', background: 'linear-gradient(135deg,#f5ede8 0%,#ede0d8 40%,#f0e8e2 100%)' }}>

      {/* ── Orange banner header — same as DataMigration ── */}
      <Box sx={{
        background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
        backdropFilter: 'blur(12px)',
        borderRadius: '20px',
        py: 3, px: 3, mb: 3,
        boxShadow: '0 4px 24px rgba(249,115,22,.25)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Watermark icon */}
        <Box sx={{ position: 'absolute', right: -16, top: -16, opacity: 0.1 }}>
          <AssignmentOutlined sx={{ fontSize: 120, color: '#fff' }} />
        </Box>
        <Box sx={{ position: 'relative' }}>
          <Typography sx={{ fontWeight: 800, fontSize: '1.35rem', color: '#fff', lineHeight: 1.2 }}>
            {fullName}
          </Typography>
          <Typography sx={{ fontSize: '.88rem', color: 'rgba(255,255,255,.82)' }}>
            {empId} · {dept}
          </Typography>
        </Box>
        <Chip label="● Active" size="small" sx={{
          bgcolor: 'rgba(255,255,255,0.18)', color: '#fff',
          border: '1px solid rgba(255,255,255,0.45)', fontWeight: 700,
          position: 'relative',
        }} />
      </Box>

      {/* ── Main glassmorphism card ── */}
      <Card elevation={0} sx={{ ...CARD, overflow: 'hidden', animation: 'fadeUp .4s both' }}>

        {/* Card header */}
        <Box sx={{
          px: 3, py: 2,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid rgba(180,120,80,.12)',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ p: 0.8, borderRadius: '10px', bgcolor: 'rgba(249,115,22,.12)', display: 'flex' }}>
              <AssignmentOutlined sx={{ fontSize: 20, color: '#f97316' }} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={800} sx={{ color: '#2d1a10', lineHeight: 1.2 }}>
                Task Board
              </Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>
                {total} task{total !== 1 ? 's' : ''} · Kanban view
              </Typography>
            </Box>
          </Box>

          <Button
            variant="contained" size="small" startIcon={<Add />}
            onClick={() => { setFormData({ ...EMPTY_FORM }); setFormError(''); setOpenDialog(true); }}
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
            Add New Task
          </Button>
        </Box>

        <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>

          {/* ── Summary tiles ── */}
          <Box sx={{ display: 'flex', gap: 1.5, mb: 3, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
            <SummaryTile label="Total"   value={total}      color="#f97316" bg="rgba(249,115,22,.1)"  border="rgba(249,115,22,.3)"   icon={<AssignmentOutlined          sx={{ fontSize: 18 }} />} />
            <SummaryTile label="Open"    value={openCnt}    color="#f97316" bg="rgba(249,115,22,.1)"  border="rgba(249,115,22,.3)"   icon={<RadioButtonUncheckedOutlined sx={{ fontSize: 18 }} />} />
            <SummaryTile label="Ongoing" value={ongoingCnt} color="#d97706" bg="rgba(251,191,36,.1)"  border="rgba(251,191,36,.3)"   icon={<HourglassEmptyOutlined       sx={{ fontSize: 18 }} />} />
            <SummaryTile label="Closed"  value={closedCnt}  color="#15803d" bg="rgba(34,197,94,.1)"   border="rgba(34,197,94,.25)"   icon={<LockOutlined                 sx={{ fontSize: 18 }} />} />
            {overdueCnt > 0 && (
              <SummaryTile label="Overdue" value={overdueCnt} color="#b91c1c" bg="rgba(239,68,68,.08)" border="rgba(239,68,68,.25)"
                icon={<WarningAmberOutlined sx={{ fontSize: 18 }} />} />
            )}
          </Box>

          <Divider sx={{ mb: 2.5, borderColor: 'rgba(180,120,80,.1)' }} />

          {/* ── Kanban columns ── */}
          {loadingTasks ? (
            <Box sx={{ textAlign: 'center', py: 6, color: '#f97316', fontSize: 14, fontWeight: 600, opacity: 0.8 }}>
              Loading tasks…
            </Box>
          ) : (
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: { xs: 'wrap', md: 'nowrap' } }}>
              {(['open', 'ongoing', 'closed'] as Status[]).map(s => (
                <KanbanColumn
                  key={s} status={s}
                  tasks={byStatus(s)}
                  onStatus={handleStatus}
                  onDelete={handleDelete}
                  onAdd={() => { setFormData({ ...EMPTY_FORM }); setFormError(''); setOpenDialog(true); }}
                />
              ))}
            </Box>
          )}

        </CardContent>
      </Card>

      {/* ── Add Task Dialog ── */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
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
        {/* Dialog header — orange gradient */}
        <Box sx={{
          background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
          p: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ p: 0.9, borderRadius: '10px', bgcolor: 'rgba(255,255,255,0.2)', display: 'flex' }}>
              <AssignmentOutlined sx={{ color: '#fff', fontSize: 20 }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, color: '#fff', fontSize: 16 }}>Add New Task</Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.75)', fontSize: 12 }}>Fill in the task details below</Typography>
            </Box>
          </Box>
          <IconButton onClick={() => setOpenDialog(false)}
            sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.15)' } }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>

        <DialogContent sx={{ p: 3 }}>
          {formError && (
            <Box sx={{ mb: 2, px: 1.5, py: 1, borderRadius: '10px', bgcolor: 'rgba(239,68,68,.07)', border: '1px solid rgba(239,68,68,.2)' }}>
              <Typography sx={{ fontSize: 12, color: '#b91c1c', fontWeight: 600 }}>⚠ {formError}</Typography>
            </Box>
          )}
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField fullWidth required autoFocus label="Task Title"
                placeholder="e.g. Prepare Q2 report"
                value={formData.title}
                onChange={e => { setFormData({ ...formData, title: e.target.value }); setFormError(''); }}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline rows={3} label="Description (optional)"
                placeholder="Describe the task in detail..."
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth required type="date" label="Due Date"
                InputLabelProps={{ shrink: true }}
                value={formData.dueDate}
                onChange={e => { setFormData({ ...formData, dueDate: e.target.value }); setFormError(''); }}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth sx={inputSx}>
                <InputLabel sx={{ '&.Mui-focused': { color: '#f97316' } }}>Priority</InputLabel>
                <Select
                  value={formData.priority} label="Priority"
                  onChange={e => setFormData({ ...formData, priority: e.target.value as Priority })}
                >
                  {(['low', 'medium', 'high'] as Priority[]).map(p => (
                    <MenuItem key={p} value={p}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: PRIORITY_CFG[p].color }} />
                        <Typography sx={{ color: PRIORITY_CFG[p].color, fontWeight: 600, fontSize: 13 }}>
                          {PRIORITY_CFG[p].label}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth sx={inputSx}>
                <InputLabel sx={{ '&.Mui-focused': { color: '#f97316' } }}>Status</InputLabel>
                <Select
                  value={formData.status} label="Status"
                  onChange={e => setFormData({ ...formData, status: e.target.value as Status })}
                >
                  {(['open', 'ongoing', 'closed'] as Status[]).map(s => (
                    <MenuItem key={s} value={s}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: STATUS_CFG[s].color }} />
                        <Typography sx={{ color: STATUS_CFG[s].color, fontWeight: 600, fontSize: 13 }}>
                          {STATUS_CFG[s].label}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={() => setOpenDialog(false)} variant="outlined" disabled={submitting}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 600,
              borderColor: 'rgba(180,120,80,.3)', color: '#9a7060',
              '&:hover': { borderColor: '#f97316', color: '#f97316', bgcolor: 'rgba(249,115,22,.05)' },
            }}>
            Cancel
          </Button>
          <Button onClick={handleAdd} variant="contained" disabled={submitting}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 700,
              background: 'linear-gradient(135deg,#f97316,#fb923c)',
              boxShadow: '0 4px 14px rgba(249,115,22,.35)',
              opacity: submitting ? 0.75 : 1,
              '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)', boxShadow: '0 6px 18px rgba(249,115,22,.45)' },
            }}>
            {submitting ? 'Saving…' : 'Add Task'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};