// src/pages/HolidayManagement.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, Paper, Alert, IconButton, MenuItem,
  Select, FormControl, InputLabel, Button, TextField,
} from '@mui/material';
import { Delete, EventAvailable, CalendarMonth, Add, Edit } from '@mui/icons-material';
import { holidayAPI } from '../services/api';

// ── CSS ────────────────────────────────────────────────────────────────────────
function injectCSS() {
  if (document.getElementById('hrms-holiday-css')) return;
  const s = document.createElement('style');
  s.id = 'hrms-holiday-css';
  s.textContent = `
    @keyframes fadeUp {
      from { opacity:0; transform:translateY(12px); }
      to   { opacity:1; transform:translateY(0); }
    }
  `;
  document.head.appendChild(s);
}

// ── Type chip ─────────────────────────────────────────────────────────────────
const typeChip = (type: string) => {
  const map: Record<string, any> = {
    national: { bg: 'rgba(34,197,94,.12)',  color: '#15803d', border: 'rgba(34,197,94,.3)',  label: 'National'  },
    public:   { bg: 'rgba(249,115,22,.12)', color: '#c2410c', border: 'rgba(249,115,22,.3)', label: 'Public'    },
    regional: { bg: 'rgba(139,92,246,.12)', color: '#6d28d9', border: 'rgba(139,92,246,.3)', label: 'Regional'  },
  };
  const s = map[type] || map.public;
  return (
    <Chip label={s.label} size="small"
      sx={{ bgcolor: s.bg, color: s.color, border: `1px solid ${s.border}`,
            borderRadius: '8px', fontWeight: 700, fontSize: '.7rem' }} />
  );
};

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

const TH = ({ label }: { label: string }) => (
  <TableCell sx={{
    color: '#7c4a1e', fontWeight: 700, fontSize: '0.74rem',
    textTransform: 'uppercase', letterSpacing: '0.07em', py: 2.2,
    borderBottom: '1px solid rgba(249,115,22,.15)',
    background: 'linear-gradient(135deg,rgba(249,115,22,.09),rgba(251,146,60,.04))',
    whiteSpace: 'nowrap',
  }}>{label}</TableCell>
);

// ── Card token ────────────────────────────────────────────────────────────────
const CARD_SX: any = {
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(160%)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
};

// ── Main ──────────────────────────────────────────────────────────────────────
export const HolidayManagement: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const years = [currentYear - 1, currentYear, currentYear + 1];

  const [year,       setYear]       = useState(currentYear);
  const [holidays,   setHolidays]   = useState<any[]>([]);
  const [msg,        setMsg]        = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Delete confirm dialog
  const [delDlg,     setDelDlg]     = useState(false);
  const [delTarget,  setDelTarget]  = useState<any>(null);
  const [busy,       setBusy]       = useState(false);

  // Add holiday dialog
  const [addDlg,     setAddDlg]     = useState(false);
  const [addForm,    setAddForm]    = useState({ name: '', date: '', type: 'public', description: '' });
  const [addBusy,    setAddBusy]    = useState(false);
  const [addErr,     setAddErr]     = useState<string | null>(null);

  // Edit holiday dialog
  const [editDlg,    setEditDlg]    = useState(false);
  const [editForm,   setEditForm]   = useState({ id: 0, name: '', date: '', type: 'public', description: '' });
  const [editBusy,   setEditBusy]   = useState(false);
  const [editErr,    setEditErr]    = useState<string | null>(null);

  useEffect(() => { injectCSS(); }, []);
  useEffect(() => { fetchHolidays(); }, [year]);

  // ✅ FIX: Pass `year` directly (number), not wrapped in an object { year }
  // Previously: holidayAPI.getAll({ year }) → sent params as { year: { year: 2026 } } → no results
  // Now:        holidayAPI.getAll(year)     → sent as ?year=2026 → correct DB match
  const fetchHolidays = async () => {
    try {
      const res = await holidayAPI.getAll(year);
      const rows = Array.isArray(res.data) ? res.data : [];
      const sorted = [...rows].sort((a: any, b: any) =>
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );
      setHolidays(sorted);
    } catch (err: any) {
      console.error('fetchHolidays error:', err?.response?.data || err?.message || err);
      setHolidays([]);
      setMsg({ type: 'error', text: 'Failed to load holidays. Please refresh.' });
    }
  };

  const openDelete = (h: any) => { setDelTarget(h); setDelDlg(true); };

  const confirmDelete = async () => {
    if (!delTarget) return;
    setBusy(true);
    try {
      if (delTarget.id > 0) await holidayAPI.delete(delTarget.id);
      setHolidays(prev => prev.filter(h => h.id !== delTarget.id));
      setMsg({ type: 'success', text: `"${delTarget.name}" removed successfully` });
      setDelDlg(false);
    } catch {
      setMsg({ type: 'error', text: 'Failed to delete holiday' });
    } finally {
      setBusy(false);
    }
  };

  const openAdd = () => {
    setAddForm({ name: '', date: `${year}-01-01`, type: 'public', description: '' });
    setAddErr(null);
    setAddDlg(true);
  };

  const confirmAdd = async () => {
    if (!addForm.name.trim()) { setAddErr('Holiday name is required'); return; }
    if (!addForm.date)         { setAddErr('Please select a date'); return; }
    setAddBusy(true);
    setAddErr(null);
    try {
      const res = await holidayAPI.create({
        name:        addForm.name.trim(),
        date:        addForm.date,
        type:        addForm.type,
        description: addForm.description.trim(),
        year:        new Date(addForm.date).getFullYear(),
      });
      const newHoliday = res?.data || { id: Date.now(), ...addForm, year };
      setHolidays(prev =>
        [...prev, newHoliday].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      );
      setMsg({ type: 'success', text: `"${addForm.name}" added to the ${year} calendar` });
      setAddDlg(false);
    } catch {
      setAddErr('Failed to save holiday. Please try again.');
    } finally {
      setAddBusy(false);
    }
  };

  const openEdit = (h: any) => {
    setEditForm({ id: h.id, name: h.name, date: h.date?.slice(0, 10), type: h.type || 'public', description: h.description || '' });
    setEditErr(null);
    setEditDlg(true);
  };

  const confirmEdit = async () => {
    if (!editForm.name.trim()) { setEditErr('Holiday name is required'); return; }
    if (!editForm.date)         { setEditErr('Please select a date'); return; }
    setEditBusy(true);
    setEditErr(null);
    try {
      const res = await holidayAPI.update(editForm.id, {
        name:        editForm.name.trim(),
        date:        editForm.date,
        type:        editForm.type,
        description: editForm.description.trim(),
        year:        new Date(editForm.date).getFullYear(),
      });
      // Use the record returned by the API (correct DB date format)
      const updated = res?.data || { id: editForm.id, name: editForm.name.trim(), date: editForm.date, type: editForm.type, description: editForm.description.trim() };
      setHolidays(prev =>
        prev.map(h => h.id === editForm.id ? { ...h, ...updated } : h)
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      );
      setMsg({ type: 'success', text: `"${editForm.name}" updated successfully` });
      setEditDlg(false);
      fetchHolidays();
    } catch {
      setEditErr('Failed to update holiday. Please try again.');
    } finally {
      setEditBusy(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5ede8 0%, #ede0d8 40%, #f0e8e2 100%)',
      position: 'relative',
      '&::before': {
        content: '""', position: 'absolute', top: -80, left: -80,
        width: 320, height: 320, borderRadius: '50%',
        background: 'radial-gradient(circle,rgba(249,115,22,.13) 0%,transparent 70%)',
        filter: 'blur(40px)', pointerEvents: 'none',
      },
      '&::after': {
        content: '""', position: 'absolute', bottom: -80, right: -60,
        width: 360, height: 360, borderRadius: '50%',
        background: 'radial-gradient(circle,rgba(251,146,60,.09) 0%,transparent 70%)',
        filter: 'blur(48px)', pointerEvents: 'none',
      },
    }}>

      {/* ── Orange banner ── */}
      <Box sx={{
        background: 'linear-gradient(135deg,rgba(249,115,22,.92),rgba(251,146,60,.88))',
        backdropFilter: 'blur(12px)', py: 3, textAlign: 'center',
        boxShadow: '0 4px 24px rgba(249,115,22,.25)', position: 'relative', zIndex: 1,
      }}>
        <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.35rem', letterSpacing: '-0.2px' }}>
          Holiday Management
        </Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.82)', mt: 0.5, fontSize: '.88rem' }}>
          Indian public, national & regional holidays
        </Typography>
      </Box>

      {/* ── Body ── */}
      <Box sx={{ position: 'relative', zIndex: 1, px: { xs: 2, sm: 5, md: 8 }, py: 4 }}>

        {msg && (
          <Alert severity={msg.type} onClose={() => setMsg(null)}
            sx={{ mb: 3, borderRadius: '12px', bgcolor: 'rgba(255,255,255,.75)', backdropFilter: 'blur(12px)' }}>
            {msg.text}
          </Alert>
        )}

        {/* ── Stat cards ── */}
        <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
          {[
            { label: 'Total Holidays', val: holidays.length,                                        color: '#f97316' },
            { label: 'National',       val: holidays.filter(h => h.type === 'national').length,     color: '#16a34a' },
            { label: 'Public',         val: holidays.filter(h => h.type === 'public').length,       color: '#f97316' },
            { label: 'Regional',       val: holidays.filter(h => h.type === 'regional').length,     color: '#7c3aed' },
          ].map((s, i) => (
            <Paper key={s.label} elevation={0} sx={{
              ...CARD_SX, flex: '1 1 130px', p: 2.5, textAlign: 'center',
              animation: `fadeUp .4s ${i * .07}s both`,
              '&:hover': { transform: 'translateY(-3px)', transition: 'all .2s', boxShadow: '0 12px 32px rgba(160,80,40,.14)' },
            }}>
              <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>
                {s.val}
              </Typography>
              <Typography variant="body2" sx={{ color: '#b08878', mt: .5, fontWeight: 600, fontSize: '.82rem' }}>
                {s.label}
              </Typography>
            </Paper>
          ))}
        </Box>

        {/* ── Table card ── */}
        <Paper elevation={0} sx={{ ...CARD_SX, animation: 'fadeUp .4s .28s both', overflow: 'hidden' }}>

          {/* Table toolbar */}
          <Box sx={{
            px: 3, py: 2.5,
            borderBottom: '1px solid rgba(180,120,80,.12)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2,
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{
                width: 40, height: 40, borderRadius: '12px',
                background: 'linear-gradient(135deg,#f97316,#fb923c)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(249,115,22,.3)',
              }}>
                <CalendarMonth sx={{ color: '#fff', fontSize: 20 }} />
              </Box>
              <Box>
                <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.05rem' }}>
                  Holiday Calendar
                </Typography>
                <Typography variant="caption" sx={{ color: '#b08878' }}>
                  {holidays.length} holidays in {year}
                </Typography>
              </Box>
            </Box>

            {/* ── Year selector + Add button ── */}
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <FormControl size="small" sx={{ minWidth: 130 }}>
                <InputLabel sx={{ color: '#9a7060', fontSize: '.88rem', '&.Mui-focused': { color: '#f97316' } }}>
                  Year
                </InputLabel>
                <Select
                  value={year}
                  label="Year"
                  onChange={e => setYear(Number(e.target.value))}
                  sx={{
                    borderRadius: '12px', fontSize: '.95rem', fontWeight: 700, color: '#2d1a10',
                    bgcolor: 'rgba(255,255,255,.85)',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(180,120,80,.3)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#f97316' },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#f97316', borderWidth: 2 },
                  }}
                >
                  {years.map(y => (
                    <MenuItem key={y} value={y}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <EventAvailable sx={{ fontSize: 16, color: '#f97316' }} />
                        {y}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Button variant="contained" startIcon={<Add />} onClick={openAdd}
                sx={{
                  borderRadius: '12px', textTransform: 'none', fontWeight: 700,
                  px: 2.5, py: 1,
                  background: 'linear-gradient(135deg,#f97316,#fb923c)',
                  boxShadow: '0 4px 14px rgba(249,115,22,.35)',
                  whiteSpace: 'nowrap',
                  '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)', transform: 'translateY(-1px)', boxShadow: '0 6px 20px rgba(249,115,22,.45)' },
                }}>
                Add Holiday
              </Button>
            </Box>
          </Box>

          {/* ── Table ── */}
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TH label="S.No" />
                  <TH label="Year" />
                  <TH label="Holiday Date/Day" />
                  <TH label="Holiday Reason" />
                  <TH label="Type" />
                  <TH label="Action" />
                </TableRow>
              </TableHead>
              <TableBody>
                {holidays.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} sx={{ textAlign: 'center', py: 8 }}>
                      <CalendarMonth sx={{ fontSize: 48, color: 'rgba(180,120,80,.22)', display: 'block', mx: 'auto', mb: 1.5 }} />
                      <Typography sx={{ color: '#b08878', fontWeight: 600 }}>
                        No holidays found for {year}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  holidays.map((holiday: any, idx: number) => (
                    <TableRow key={holiday.id ?? idx} hover sx={{
                      animation: `fadeUp .35s ${idx * .03}s both`,
                      '&:hover': { background: 'rgba(249,115,22,.04)' },
                      '& td': { borderBottom: '1px solid rgba(180,120,80,.08)', py: 1.8 },
                    }}>

                      {/* S.No */}
                      <TableCell>
                        <Box sx={{
                          width: 32, height: 32, borderRadius: '10px',
                          background: idx % 3 === 0
                            ? 'linear-gradient(135deg,#f97316,#fb923c)'
                            : idx % 3 === 1
                            ? 'linear-gradient(135deg,#8b5cf6,#7c3aed)'
                            : 'linear-gradient(135deg,#22c55e,#16a34a)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '.78rem' }}>
                            {idx + 1}
                          </Typography>
                        </Box>
                      </TableCell>

                      {/* Year */}
                      <TableCell>
                        <Chip label={holiday.year ?? year} size="small"
                          sx={{ bgcolor: 'rgba(249,115,22,.1)', color: '#c2410c', borderRadius: '8px', fontWeight: 700, fontSize: '.72rem' }} />
                      </TableCell>

                      {/* Holiday Date */}
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{
                            minWidth: 44, height: 44, borderRadius: '12px',
                            background: 'linear-gradient(135deg,rgba(249,115,22,.12),rgba(251,146,60,.08))',
                            border: '1px solid rgba(249,115,22,.2)',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                          }}>
                            <Typography sx={{ color: '#f97316', fontWeight: 800, fontSize: '.85rem', lineHeight: 1 }}>
                              {new Date(holiday.date).getDate()}
                            </Typography>
                            <Typography sx={{ color: '#b08878', fontSize: '.62rem', fontWeight: 700, textTransform: 'uppercase' }}>
                              {new Date(holiday.date).toLocaleDateString('en-IN', { month: 'short' })}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ color: '#2d1a10', fontWeight: 700 }}>
                              {new Date(holiday.date).toLocaleDateString('en-IN', { weekday: 'long' })}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#b08878' }}>
                              {new Date(holiday.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      {/* Holiday Reason */}
                      <TableCell>
                        <Typography sx={{ color: '#2d1a10', fontWeight: 700, fontSize: '.92rem' }}>
                          {holiday.name}
                        </Typography>
                        {holiday.description && (
                          <Typography variant="caption" sx={{ color: '#b08878' }}>
                            {holiday.description}
                          </Typography>
                        )}
                      </TableCell>

                      {/* Type */}
                      <TableCell>{typeChip(holiday.type || 'public')}</TableCell>

                      {/* Action */}
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: .7 }}>
                          <IconButton size="small" title="Edit" onClick={() => openEdit(holiday)}
                            sx={{
                              bgcolor: 'rgba(249,115,22,.08)', color: '#f97316', borderRadius: '9px',
                              '&:hover': { bgcolor: 'rgba(249,115,22,.2)', transform: 'scale(1.1)' },
                              transition: 'all .18s',
                            }}>
                            <Edit fontSize="small" />
                          </IconButton>
                          <IconButton size="small" title="Delete" onClick={() => openDelete(holiday)}
                            sx={{
                              bgcolor: 'rgba(239,68,68,.08)', color: '#dc2626', borderRadius: '9px',
                              '&:hover': { bgcolor: 'rgba(239,68,68,.18)', transform: 'scale(1.1)' },
                              transition: 'all .18s',
                            }}>
                            <Delete fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>

                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Legend */}
          {holidays.length > 0 && (
            <Box sx={{ px: 3, py: 2, borderTop: '1px solid rgba(180,120,80,.1)', display: 'flex', gap: 2.5, flexWrap: 'wrap', alignItems: 'center' }}>
              <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, mr: .5 }}>Legend:</Typography>
              {[
                { type: 'national', label: 'National Holiday' },
                { type: 'public',   label: 'Public Holiday'   },
                { type: 'regional', label: 'Regional Holiday' },
              ].map(l => (
                <Box key={l.type} sx={{ display: 'flex', alignItems: 'center', gap: .8 }}>
                  {typeChip(l.type)}
                  <Typography variant="caption" sx={{ color: '#9a7060' }}>{l.label}</Typography>
                </Box>
              ))}
            </Box>
          )}
        </Paper>
      </Box>

      {/* ══════════════ ADD HOLIDAY DIALOG ═══════════════════════════════════ */}
      <Dialog open={addDlg} onClose={() => !addBusy && setAddDlg(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: '20px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>

        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#f97316,#fb923c,#fbbf24)' }} />

        <DialogTitle sx={{ pt: 3.5, pb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{
              width: 46, height: 46, borderRadius: '14px',
              background: 'linear-gradient(135deg,#f97316,#fb923c)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 6px 18px rgba(249,115,22,.35)',
            }}>
              <Add sx={{ color: '#fff', fontSize: 24 }} />
            </Box>
            <Box>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.2 }}>
                Add Holiday
              </Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>
                Add a new holiday to the {year} calendar
              </Typography>
            </Box>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ px: 3.5, pb: 1 }}>
          <Box sx={{ borderTop: '1px solid rgba(180,120,80,.12)', pt: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>

            {addErr && (
              <Alert severity="error" onClose={() => setAddErr(null)}
                sx={{ borderRadius: '10px', fontSize: '.88rem' }}>
                {addErr}
              </Alert>
            )}

            {/* Holiday Name */}
            <TextField
              fullWidth
              label="Holiday Name *"
              placeholder="e.g. Eid al-Fitr"
              value={addForm.name}
              onChange={e => setAddForm(p => ({ ...p, name: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px', fontSize: '1rem', bgcolor: 'rgba(255,255,255,.8)',
                  '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                  '&:hover fieldset': { borderColor: '#f97316' },
                  '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: 2 },
                },
                '& label.Mui-focused': { color: '#f97316' },
                '& .MuiInputLabel-root': { color: '#9a7060' },
              }}
            />

            {/* Date + Type row */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField
                fullWidth
                label="Holiday Date"
                type="date"
                value={addForm.date}
                onChange={e => setAddForm(p => ({ ...p, date: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px', fontSize: '1rem', bgcolor: 'rgba(255,255,255,.8)',
                    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                    '&:hover fieldset': { borderColor: '#f97316' },
                    '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: 2 },
                  },
                  '& label.Mui-focused': { color: '#f97316' },
                  '& .MuiInputLabel-root': { color: '#9a7060' },
                }}
              />

              <TextField
                fullWidth
                select
                label="Holiday Type *"
                value={addForm.type}
                onChange={e => setAddForm(p => ({ ...p, type: e.target.value }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px', fontSize: '1rem', bgcolor: 'rgba(255,255,255,.8)',
                    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                    '&:hover fieldset': { borderColor: '#f97316' },
                    '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: 2 },
                  },
                  '& label.Mui-focused': { color: '#f97316' },
                  '& .MuiInputLabel-root': { color: '#9a7060' },
                }}
              >
                <MenuItem value="national">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#16a34a' }} />
                    National Holiday
                  </Box>
                </MenuItem>
                <MenuItem value="public">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#f97316' }} />
                    Public Holiday
                  </Box>
                </MenuItem>
                <MenuItem value="regional">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#7c3aed' }} />
                    Regional Holiday
                  </Box>
                </MenuItem>
              </TextField>
            </Box>

            {/* Description (optional) */}
            <TextField
              fullWidth
              label="Description (optional)"
              placeholder="Brief note about this holiday…"
              value={addForm.description}
              onChange={e => setAddForm(p => ({ ...p, description: e.target.value }))}
              multiline
              rows={2}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px', fontSize: '1rem', bgcolor: 'rgba(255,255,255,.8)',
                  '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                  '&:hover fieldset': { borderColor: '#f97316' },
                  '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: 2 },
                },
                '& label.Mui-focused': { color: '#f97316' },
                '& .MuiInputLabel-root': { color: '#9a7060' },
              }}
            />

            {/* Preview */}
            {addForm.name && addForm.date && (
              <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(249,115,22,.06)', border: '1px solid rgba(249,115,22,.2)' }}>
                <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>
                  Preview
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography sx={{ color: '#2d1a10', fontWeight: 700 }}>{addForm.name}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {typeChip(addForm.type)}
                    <Typography variant="body2" sx={{ color: '#f97316', fontWeight: 700 }}>
                      {new Date(addForm.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            )}
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2.5, borderTop: '1px solid rgba(180,120,80,.1)', gap: 1.5 }}>
          <Button fullWidth onClick={() => setAddDlg(false)} disabled={addBusy}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 600, color: '#9a7060',
              border: '1px solid rgba(180,120,80,.25)',
              '&:hover': { bgcolor: 'rgba(180,120,80,.07)' },
            }}>
            Cancel
          </Button>
          <Button fullWidth variant="contained" onClick={confirmAdd} disabled={addBusy}
            startIcon={addBusy ? undefined : <Add />}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 700,
              background: 'linear-gradient(135deg,#f97316,#fb923c)',
              boxShadow: '0 4px 14px rgba(249,115,22,.35)',
              '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)', transform: 'translateY(-1px)' },
            }}>
            {addBusy ? 'Saving…' : 'Add Holiday'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ══════════════ EDIT HOLIDAY DIALOG ═════════════════════════════════ */}
      <Dialog open={editDlg} onClose={() => !editBusy && setEditDlg(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: '20px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>

        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#f97316,#fb923c,#fbbf24)' }} />

        <DialogTitle sx={{ pt: 3.5, pb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{
              width: 46, height: 46, borderRadius: '14px',
              background: 'linear-gradient(135deg,#f97316,#fb923c)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 6px 18px rgba(249,115,22,.35)',
            }}>
              <Edit sx={{ color: '#fff', fontSize: 22 }} />
            </Box>
            <Box>
              <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.2 }}>
                Edit Holiday
              </Typography>
              <Typography variant="caption" sx={{ color: '#b08878' }}>
                Update the holiday details below
              </Typography>
            </Box>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ px: 3.5, pb: 1 }}>
          <Box sx={{ borderTop: '1px solid rgba(180,120,80,.12)', pt: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>

            {editErr && (
              <Alert severity="error" onClose={() => setEditErr(null)}
                sx={{ borderRadius: '10px', fontSize: '.88rem' }}>
                {editErr}
              </Alert>
            )}

            {/* Holiday Name */}
            <TextField fullWidth label="Holiday Name *"
              value={editForm.name}
              onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px', fontSize: '1rem', bgcolor: 'rgba(255,255,255,.8)',
                  '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                  '&:hover fieldset': { borderColor: '#f97316' },
                  '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: 2 },
                },
                '& label.Mui-focused': { color: '#f97316' },
                '& .MuiInputLabel-root': { color: '#9a7060' },
              }}
            />

            {/* Date + Type */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField fullWidth label="Holiday Date *" type="date"
                value={editForm.date}
                onChange={e => setEditForm(p => ({ ...p, date: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px', fontSize: '1rem', bgcolor: 'rgba(255,255,255,.8)',
                    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                    '&:hover fieldset': { borderColor: '#f97316' },
                    '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: 2 },
                  },
                  '& label.Mui-focused': { color: '#f97316' },
                  '& .MuiInputLabel-root': { color: '#9a7060' },
                }}
              />
              <TextField fullWidth select label="Holiday Type *"
                value={editForm.type}
                onChange={e => setEditForm(p => ({ ...p, type: e.target.value }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px', fontSize: '1rem', bgcolor: 'rgba(255,255,255,.8)',
                    '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                    '&:hover fieldset': { borderColor: '#f97316' },
                    '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: 2 },
                  },
                  '& label.Mui-focused': { color: '#f97316' },
                  '& .MuiInputLabel-root': { color: '#9a7060' },
                }}>
                <MenuItem value="national">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#16a34a' }} />National Holiday
                  </Box>
                </MenuItem>
                <MenuItem value="public">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#f97316' }} />Public Holiday
                  </Box>
                </MenuItem>
                <MenuItem value="regional">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#7c3aed' }} />Regional Holiday
                  </Box>
                </MenuItem>
              </TextField>
            </Box>

            {/* Description */}
            <TextField fullWidth label="Description (optional)" multiline rows={2}
              value={editForm.description}
              onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Brief note about this holiday…"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px', fontSize: '1rem', bgcolor: 'rgba(255,255,255,.8)',
                  '& fieldset': { borderColor: 'rgba(180,120,80,.3)' },
                  '&:hover fieldset': { borderColor: '#f97316' },
                  '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: 2 },
                },
                '& label.Mui-focused': { color: '#f97316' },
                '& .MuiInputLabel-root': { color: '#9a7060' },
              }}
            />

            {/* Preview */}
            {editForm.name && editForm.date && (
              <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(249,115,22,.06)', border: '1px solid rgba(249,115,22,.2)' }}>
                <Typography variant="caption" sx={{ color: '#b08878', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', display: 'block', mb: .5 }}>
                  Preview
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography sx={{ color: '#2d1a10', fontWeight: 700 }}>{editForm.name}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {typeChip(editForm.type)}
                    <Typography variant="body2" sx={{ color: '#f97316', fontWeight: 700 }}>
                      {new Date(editForm.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            )}
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2.5, borderTop: '1px solid rgba(180,120,80,.1)', gap: 1.5 }}>
          <Button fullWidth onClick={() => setEditDlg(false)} disabled={editBusy}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 600, color: '#9a7060',
              border: '1px solid rgba(180,120,80,.25)',
              '&:hover': { bgcolor: 'rgba(180,120,80,.07)' },
            }}>
            Cancel
          </Button>
          <Button fullWidth variant="contained" onClick={confirmEdit} disabled={editBusy}
            startIcon={editBusy ? undefined : <Edit />}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 700,
              background: 'linear-gradient(135deg,#f97316,#fb923c)',
              boxShadow: '0 4px 14px rgba(249,115,22,.35)',
              '&:hover': { background: 'linear-gradient(135deg,#ea580c,#f97316)', transform: 'translateY(-1px)' },
            }}>
            {editBusy ? 'Saving…' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ══════════════ DELETE CONFIRM DIALOG ════════════════════════════════ */}
      <Dialog open={delDlg} onClose={() => !busy && setDelDlg(false)} maxWidth="xs" fullWidth
        PaperProps={{ sx: { borderRadius: '18px', background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)', overflow: 'hidden' } }}>

        <Box sx={{ height: 5, background: 'linear-gradient(90deg,#ef4444,#dc2626)' }} />

        <DialogTitle sx={{ pt: 3.5, pb: 1 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{
              width: 62, height: 62, borderRadius: '16px',
              background: 'linear-gradient(135deg,#ef4444,#dc2626)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(239,68,68,.35)',
            }}>
              <Delete sx={{ color: '#fff', fontSize: 30 }} />
            </Box>
            <Typography sx={{ color: '#2d1a10', fontWeight: 800, fontSize: '1.1rem', textAlign: 'center' }}>
              Delete Holiday?
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ px: 3.5, pb: 1, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: '#5a3a2a', lineHeight: 1.8 }}>
            Are you sure you want to remove{' '}
            <strong style={{ color: '#f97316' }}>{delTarget?.name}</strong>
            {' '}on{' '}
            <strong>{delTarget && new Date(delTarget.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</strong>
            {' '}from the {year} holiday calendar?
          </Typography>
          <Typography variant="caption" sx={{ color: '#b08878', display: 'block', mt: 1 }}>
            This action cannot be undone.
          </Typography>
        </DialogContent>

        <DialogActions sx={{ px: 3.5, pb: 3.5, pt: 2, gap: 1.5 }}>
          <Button fullWidth onClick={() => setDelDlg(false)} disabled={busy}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 600, color: '#9a7060',
              border: '1px solid rgba(180,120,80,.25)',
              '&:hover': { bgcolor: 'rgba(180,120,80,.07)' },
            }}>
            Cancel
          </Button>
          <Button fullWidth variant="contained" onClick={confirmDelete} disabled={busy}
            sx={{
              borderRadius: '10px', textTransform: 'none', fontWeight: 700,
              background: 'linear-gradient(135deg,#ef4444,#dc2626)',
              boxShadow: '0 4px 14px rgba(239,68,68,.35)',
              '&:hover': { background: 'linear-gradient(135deg,#dc2626,#b91c1c)', transform: 'translateY(-1px)' },
            }}>
            {busy ? 'Deleting…' : 'Yes, Delete'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default HolidayManagement;