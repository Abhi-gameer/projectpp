// src/pages/HolidayList.tsx
// Employee-only — read-only holiday list, styled to match EmployeeOnboarding theme

import React, { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Chip,
  Grid, FormControl, InputLabel, Select, MenuItem,
} from '@mui/material';
import {
  EventAvailable, CalendarMonth, TodayOutlined,
  EmojiEventsOutlined, CalendarTodayOutlined,
} from '@mui/icons-material';
import { holidayAPI } from '../services/api';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Holiday {
  id:          number;
  name:        string;
  date:        string;
  type:        'public' | 'optional';
  description: string;
}

// ─── Holiday templates ────────────────────────────────────────────────────────
const HOLIDAY_TEMPLATES: (Omit<Holiday, 'id' | 'date'> & { month: number; day: number })[] = [
  { name: "New Year's Day",       month: 1,  day: 1,  type: 'public',   description: 'Start of the new calendar year'                      },
  { name: 'Republic Day',         month: 1,  day: 26, type: 'public',   description: "India's Republic Day — national holiday"             },
  { name: 'Holi',                 month: 3,  day: 14, type: 'public',   description: 'Festival of colours (approximate date)'              },
  { name: 'Good Friday',          month: 4,  day: 3,  type: 'public',   description: 'Commemorates the crucifixion of Jesus Christ'        },
  { name: 'Ambedkar Jayanti',     month: 4,  day: 14, type: 'public',   description: 'Birthday of Dr. B.R. Ambedkar'                      },
  { name: 'Maharashtra Day',      month: 5,  day: 1,  type: 'optional', description: 'Formation of Maharashtra state'                      },
  { name: 'Eid ul-Fitr',          month: 3,  day: 31, type: 'public',   description: 'End of Ramadan — Islamic festival (approximate)'     },
  { name: 'Eid ul-Adha',          month: 6,  day: 7,  type: 'public',   description: 'Feast of Sacrifice — Islamic festival (approximate)' },
  { name: 'Independence Day',     month: 8,  day: 15, type: 'public',   description: "India's Independence Day — national holiday"         },
  { name: 'Janmashtami',          month: 8,  day: 16, type: 'public',   description: 'Birth of Lord Krishna (approximate date)'            },
  { name: 'Gandhi Jayanti',       month: 10, day: 2,  type: 'public',   description: 'Birthday of Mahatma Gandhi — national holiday'       },
  { name: 'Dussehra',             month: 10, day: 12, type: 'public',   description: 'Victory of good over evil (approximate date)'        },
  { name: 'Diwali',               month: 10, day: 20, type: 'public',   description: 'Festival of lights (approximate date)'               },
  { name: 'Diwali — Laxmi Puja', month: 10, day: 21, type: 'public',   description: 'Main Diwali celebration'                             },
  { name: 'Guru Nanak Jayanti',   month: 11, day: 5,  type: 'public',   description: 'Birthday of Guru Nanak Dev Ji'                      },
  { name: 'Christmas Day',        month: 12, day: 25, type: 'public',   description: 'Celebrates the birth of Jesus Christ'                },
];

const generateHolidaysForYear = (year: number): Holiday[] =>
  HOLIDAY_TEMPLATES.map((t, idx) => ({
    id:          idx + 1,
    name:        t.name,
    date:        `${year}-${String(t.month).padStart(2, '0')}-${String(t.day).padStart(2, '0')}`,
    type:        t.type,
    description: t.description,
  })).sort((a, b) => a.date.localeCompare(b.date));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getDaysUntil = (dateStr: string): number => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.ceil((new Date(dateStr).getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
};

const typeStyle = {
  public:   { bg: 'rgba(249,115,22,0.10)', color: '#ea580c', border: 'rgba(249,115,22,0.30)', label: 'Public'   },
  optional: { bg: 'rgba(139,92,246,0.10)', color: '#7c3aed', border: 'rgba(139,92,246,0.30)', label: 'Optional' },
};

// ─── Shared field / card sx ───────────────────────────────────────────────────
const CARD_SX = {
  borderRadius: '16px',
  background: 'rgba(255,255,255,0.80)',
  backdropFilter: 'blur(18px)',
  border: '1px solid rgba(255,255,255,0.75)',
  boxShadow: '0 4px 24px rgba(160,80,40,.08)',
  transition: 'all 0.28s ease',
  '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 12px 32px rgba(160,80,40,.14)' },
};

// ─────────────────────────────────────────────────────────────────────────────
export const HolidayList: React.FC = () => {
  const currentYear                     = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [holidays, setHolidays]         = useState<Holiday[]>(() => generateHolidaysForYear(currentYear));

  useEffect(() => {
    setHolidays(generateHolidaysForYear(selectedYear));
    holidayAPI.getAll(selectedYear)
      .then((res: any) => { if (res?.data?.length) setHolidays(res.data); })
      .catch(() => {});
  }, [selectedYear]);

  const years = Array.from({ length: 4 }, (_, i) => currentYear + i);

  const today            = new Date(); today.setHours(0, 0, 0, 0);
  const publicCount      = holidays.filter(h => h.type === 'public').length;
  const optionalCount    = holidays.filter(h => h.type === 'optional').length;
  const upcomingHolidays = holidays
    .filter(h => new Date(h.date) >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  // ─── Stat cards data ───────────────────────────────────────────────────────
  const stats = [
    {
      label: 'Total Holidays', value: holidays.length,
      icon: <EventAvailable sx={{ fontSize: 26, color: '#f97316' }} />,
      iconBg: 'rgba(249,115,22,0.12)', sub: `For ${selectedYear}`,
    },
    {
      label: 'Public Holidays', value: publicCount,
      icon: <CalendarMonth sx={{ fontSize: 26, color: '#22c55e' }} />,
      iconBg: 'rgba(34,197,94,0.12)', sub: 'Mandatory days off',
    },
    {
      label: 'Optional Holidays', value: optionalCount,
      icon: <CalendarMonth sx={{ fontSize: 26, color: '#8b5cf6' }} />,
      iconBg: 'rgba(139,92,246,0.12)', sub: 'Choose any one',
    },
    {
      label: 'Upcoming', value: upcomingHolidays.length,
      icon: <TodayOutlined sx={{ fontSize: 26, color: '#f59e0b' }} />,
      iconBg: 'rgba(245,158,11,0.12)', sub: 'Holidays ahead',
    },
  ];

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg,#fdf6f0 0%,#fef3eb 50%,#fff8f5 100%)',
      p: { xs: 2, sm: 3, md: 4 },
    }}>

      {/* ══ PAGE HEADER ══ */}
      <Box sx={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
        flexWrap: 'wrap', gap: 2, mb: 4,
      }}>
        <Box>
          {/* Decorative accent bar */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
            <Box sx={{
              width: 4, height: 32, borderRadius: 2,
              background: 'linear-gradient(180deg,#f97316,#fb923c)',
            }} />
            <Box>
              <Typography sx={{
                fontSize: '.62rem', fontWeight: 700, letterSpacing: 2,
                textTransform: 'uppercase', color: '#b08878',
              }}>
                Employee Portal
              </Typography>
              <Typography variant="h4" sx={{
                fontWeight: 800, lineHeight: 1.15,
                background: 'linear-gradient(135deg,#f97316,#ea580c)',
                backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>
                Holiday List
              </Typography>
            </Box>
          </Box>
          <Typography variant="body2" sx={{ color: '#9a7060', ml: 2.5 }}>
            Viewing <strong style={{ color: '#f97316' }}>{holidays.length}</strong> holidays for{' '}
            <strong style={{ color: '#f97316' }}>{selectedYear}</strong>
          </Typography>
        </Box>

        {/* Year selector */}
        <FormControl size="small" sx={{
          minWidth: 130,
          '& .MuiOutlinedInput-root': {
            borderRadius: '12px',
            background: 'rgba(255,255,255,0.8)',
            '& fieldset': { borderColor: 'rgba(180,120,80,.25)' },
            '&:hover fieldset': { borderColor: '#f97316' },
            '&.Mui-focused fieldset': { borderColor: '#f97316', borderWidth: 2 },
          },
          '& .MuiInputLabel-root.Mui-focused': { color: '#f97316' },
        }}>
          <InputLabel>Year</InputLabel>
          <Select
            value={selectedYear} label="Year"
            onChange={e => setSelectedYear(Number(e.target.value))}
          >
            {years.map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
          </Select>
        </FormControl>
      </Box>

      {/* ══ STAT CARDS ══ */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map(({ label, value, icon, iconBg, sub }) => (
          <Grid item xs={12} sm={6} md={3} key={label}>
            <Card elevation={0} sx={CARD_SX}>
              <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                  <Box sx={{
                    p: 1.2, borderRadius: '12px', bgcolor: iconBg, display: 'flex',
                  }}>
                    {icon}
                  </Box>
                  <Typography sx={{ fontSize: '.82rem', fontWeight: 600, color: '#7c6055' }}>
                    {label}
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: '#2d1a10', lineHeight: 1 }}>
                  {value}
                </Typography>
                <Typography sx={{ fontSize: '.78rem', color: '#b08878', mt: .5 }}>
                  {sub}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* ══ UPCOMING HOLIDAYS ══ */}
      <Card elevation={0} sx={{ ...CARD_SX, mb: 4, '&:hover': {} }}>
        <Box sx={{
          px: 3, py: 2.2, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid rgba(180,120,80,.12)',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{
              p: 1, borderRadius: '10px', display: 'flex',
              background: 'linear-gradient(135deg,rgba(249,115,22,.15),rgba(251,146,60,.08))',
            }}>
              <EmojiEventsOutlined sx={{ fontSize: 20, color: '#f97316' }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 700, color: '#2d1a10', fontSize: '1rem' }}>
                Upcoming Holidays — {selectedYear}
              </Typography>
              <Typography sx={{ fontSize: '.75rem', color: '#b08878' }}>
                Next holidays coming your way
              </Typography>
            </Box>
          </Box>
          <Chip
            label={`${upcomingHolidays.length} upcoming`} size="small"
            sx={{
              bgcolor: 'rgba(249,115,22,.1)', color: '#ea580c',
              fontWeight: 700, border: '1px solid rgba(249,115,22,.25)', fontSize: 12,
            }}
          />
        </Box>

        <CardContent sx={{ p: { xs: 2, sm: 3 }, '&:last-child': { pb: 3 } }}>
          {upcomingHolidays.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <CalendarTodayOutlined sx={{ fontSize: 52, color: 'rgba(180,120,80,.25)', mb: 1.5 }} />
              <Typography sx={{ color: '#b08878', fontWeight: 600 }}>
                No upcoming holidays for {selectedYear}
              </Typography>
              <Typography sx={{ fontSize: '.8rem', color: '#c9a89a', mt: .5 }}>
                All holidays for this year have passed.
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {upcomingHolidays.map(holiday => {
                const daysUntil = getDaysUntil(holiday.date);
                const style     = typeStyle[holiday.type] ?? typeStyle.public;
                const isToday   = daysUntil === 0;
                const isSoon    = daysUntil > 0 && daysUntil <= 7;

                let cBg = 'rgba(249,115,22,.06)', cColor = '#ea580c', cBorder = 'rgba(249,115,22,.2)';
                let cLabel = `${daysUntil} days away`;
                if (isToday)     { cLabel = '🎉 Today!';      cBg = 'rgba(34,197,94,.1)';    cColor = '#15803d'; cBorder = 'rgba(34,197,94,.3)'; }
                else if (isSoon) { cLabel = `${daysUntil}d away`; cBg = 'rgba(245,158,11,.1)'; cColor = '#b45309'; cBorder = 'rgba(245,158,11,.3)'; }

                return (
                  <Grid item xs={12} sm={6} md={4} key={holiday.id}>
                    <Box sx={{
                      display: 'flex', alignItems: 'center', gap: 2,
                      p: 2, borderRadius: '14px',
                      background: 'rgba(255,255,255,0.72)',
                      border: `1.5px solid ${style.border}`,
                      boxShadow: `0 2px 12px ${style.bg}`,
                      transition: 'all 0.2s',
                      '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${style.bg}` },
                    }}>
                      {/* Date badge */}
                      <Box sx={{
                        flexShrink: 0, width: 54, height: 58, borderRadius: '12px',
                        background: `linear-gradient(135deg,${style.bg},rgba(255,255,255,.6))`,
                        border: `1.5px solid ${style.border}`,
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <Typography sx={{ fontSize: 22, fontWeight: 800, color: style.color, lineHeight: 1 }}>
                          {new Date(holiday.date).getDate()}
                        </Typography>
                        <Typography sx={{ fontSize: 10, fontWeight: 700, color: style.color, textTransform: 'uppercase', letterSpacing: .5 }}>
                          {new Date(holiday.date).toLocaleDateString('en-IN', { month: 'short' })}
                        </Typography>
                      </Box>

                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography fontWeight={700} sx={{ color: '#2d1a10', fontSize: 14, lineHeight: 1.3 }} noWrap title={holiday.name}>
                          {holiday.name}
                        </Typography>
                        <Typography sx={{ fontSize: 11, color: '#b08878', mt: .25 }}>
                          {new Date(holiday.date).toLocaleDateString('en-IN', { weekday: 'long' })}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: .75, mt: .75, flexWrap: 'wrap' }}>
                          <Chip label={style.label} size="small" sx={{ bgcolor: style.bg, color: style.color, border: `1px solid ${style.border}`, fontWeight: 700, fontSize: 10, height: 18 }} />
                          <Chip label={cLabel}      size="small" sx={{ bgcolor: cBg,       color: cColor,      border: `1px solid ${cBorder}`,      fontWeight: 700, fontSize: 10, height: 18 }} />
                        </Box>
                      </Box>
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </CardContent>
      </Card>

      {/* ══ FULL HOLIDAY TABLE ══ */}
      <Card elevation={0} sx={{ ...CARD_SX, '&:hover': {} }}>
        <Box sx={{
          px: 3, py: 2.2, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid rgba(180,120,80,.12)',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{
              p: 1, borderRadius: '10px', display: 'flex',
              background: 'linear-gradient(135deg,rgba(249,115,22,.15),rgba(251,146,60,.08))',
            }}>
              <CalendarMonth sx={{ fontSize: 20, color: '#f97316' }} />
            </Box>
            <Typography sx={{ fontWeight: 700, color: '#2d1a10', fontSize: '1rem' }}>
              Holiday Calendar — {selectedYear}
            </Typography>
          </Box>
          <Chip
            label={`${holidays.length} holidays`} size="small"
            sx={{
              bgcolor: 'rgba(249,115,22,.1)', color: '#ea580c',
              fontWeight: 700, border: '1px solid rgba(249,115,22,.25)', fontSize: 12,
            }}
          />
        </Box>

        <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{
                  background: 'linear-gradient(135deg,rgba(249,115,22,.06),rgba(251,146,60,.04))',
                }}>
                  {['#', 'Holiday Name', 'Date', 'Day', 'Type', 'Description'].map(h => (
                    <TableCell key={h} sx={{
                      fontWeight: 700, color: '#7c6055', fontSize: '.78rem',
                      textTransform: 'uppercase', letterSpacing: .6,
                      borderBottom: '1px solid rgba(180,120,80,.15)',
                      py: 1.8, px: h === '#' ? 2 : 2,
                    }}>
                      {h}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {holidays.map((holiday, idx) => {
                  const isPast  = new Date(holiday.date) < today;
                  const style   = typeStyle[holiday.type] ?? typeStyle.public;
                  const isToday = getDaysUntil(holiday.date) === 0;

                  return (
                    <TableRow
                      key={`${holiday.id}-${holiday.date}`}
                      sx={{
                        opacity: isPast ? 0.45 : 1,
                        transition: 'background .15s',
                        background: isToday ? 'rgba(249,115,22,.04)' : 'transparent',
                        '&:hover': { background: 'rgba(249,115,22,.06)' },
                        '&:last-child td': { border: 0 },
                        '& td': { borderBottom: '1px solid rgba(180,120,80,.08)' },
                      }}
                    >
                      {/* # */}
                      <TableCell sx={{ color: '#c9a89a', fontSize: 12, width: 40, pl: 2 }}>
                        {idx + 1}
                      </TableCell>

                      {/* Name */}
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {isToday && (
                            <Box sx={{
                              width: 7, height: 7, borderRadius: '50%',
                              bgcolor: '#f97316', flexShrink: 0,
                              boxShadow: '0 0 0 3px rgba(249,115,22,.25)',
                            }} />
                          )}
                          <Typography sx={{ fontWeight: 700, color: '#2d1a10', fontSize: '.9rem' }}>
                            {holiday.name}
                          </Typography>
                        </Box>
                      </TableCell>

                      {/* Date */}
                      <TableCell sx={{ color: '#5a3a2a', fontSize: '.875rem', fontWeight: 500 }}>
                        {new Date(holiday.date).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric',
                        })}
                      </TableCell>

                      {/* Day */}
                      <TableCell sx={{ color: '#9a7060', fontSize: '.875rem' }}>
                        {new Date(holiday.date).toLocaleDateString('en-IN', { weekday: 'long' })}
                      </TableCell>

                      {/* Type chip */}
                      <TableCell>
                        <Chip
                          label={style.label} size="small"
                          sx={{
                            borderRadius: '8px', fontWeight: 700, fontSize: 11,
                            bgcolor: style.bg, color: style.color,
                            border: `1px solid ${style.border}`,
                          }}
                        />
                      </TableCell>

                      {/* Description */}
                      <TableCell sx={{ fontSize: '.82rem', color: '#9a7060', maxWidth: 260 }}>
                        {holiday.description || '—'}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Info footer */}
          <Box sx={{
            mx: 2, my: 2, px: 2, py: 1.5, borderRadius: '12px',
            background: 'rgba(249,115,22,.05)',
            border: '1px solid rgba(249,115,22,.15)',
            display: 'flex', alignItems: 'center', gap: 1,
          }}>
            <CalendarTodayOutlined sx={{ fontSize: 14, color: '#f97316' }} />
            <Typography sx={{ fontSize: '.78rem', color: '#9a7060' }}>
              Holidays are auto-generated for <strong style={{ color: '#f97316' }}>{selectedYear}</strong>.
              Use the year selector to view upcoming years. Contact HR to report any discrepancies.
            </Typography>
          </Box>
        </CardContent>
      </Card>

    </Box>
  );
};

export default HolidayList;