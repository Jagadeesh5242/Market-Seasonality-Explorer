
import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Tooltip, CircularProgress } from '@mui/material';
import Grid from '@mui/material/Grid';

export type SeasonalityDataPoint = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  change: number;
  anomaly?: boolean;
  alert?: boolean;
  sma7?: number | null;
  sma14?: number | null;
  sma30?: number | null;
  rsi14?: number | null;
};

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

interface SeasonalityCalendarProps {
  selectedRange: { start: string | null; end: string | null };
  setSelectedRange: (range: { start: string | null; end: string | null }) => void;
  data: SeasonalityDataPoint[];
  loading?: boolean;
  error?: string | null;
  timeFrame?: string;
  layer?: string;
  onDaySelect?: (day: SeasonalityDataPoint) => void;
  compare?: boolean;
  selectedYear: number;
  setSelectedYear: (year: number) => void;
  selectedMonth: number;
  setSelectedMonth: (month: number) => void;
}

const getCellColor = (change: number) => {
  if (isNaN(change)) return '#e0e0e0';
  if (change > 2) return '#43ea7f';
  if (change > 0.5) return '#a6c1ee';
  if (change < -2) return '#ff6a88';
  if (change < -0.5) return '#f7b42c';
  return '#fffbe6';
};

const SeasonalityCalendar: React.FC<SeasonalityCalendarProps> = ({
  data = [],
  loading = false,
  error = null,
  onDaySelect,
  selectedYear,
  setSelectedYear,
  selectedMonth,
  setSelectedMonth,
  selectedRange,
  setSelectedRange,
}) => {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setSelectedMonth(selectedMonth > 1 ? selectedMonth - 1 : 12);
      if (e.key === 'ArrowRight') setSelectedMonth(selectedMonth < 12 ? selectedMonth + 1 : 1);
      if (e.key === 'ArrowUp') setSelectedYear(selectedYear + 1);
      if (e.key === 'ArrowDown') setSelectedYear(selectedYear - 1);
      if (e.key === 'Escape') setSelectedDate(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedYear, selectedMonth, setSelectedYear, setSelectedMonth]);

  // Filter data for selected year/month
  const monthStr = selectedMonth.toString().padStart(2, '0');
  const filteredData = data.filter(d => d.date.startsWith(`${selectedYear}-${monthStr}`));

  // Calendar grid logic
  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const firstDayOfWeek = new Date(selectedYear, selectedMonth - 1, 1).getDay();
  const weeks: (SeasonalityDataPoint | null)[][] = [];
  let week: (SeasonalityDataPoint | null)[] = Array(firstDayOfWeek).fill(null);
  for (let i = 1; i <= daysInMonth; i++) {
    const dayStr = i.toString().padStart(2, '0');
    const dateStr = `${selectedYear}-${monthStr}-${dayStr}`;
    const found = filteredData.find((d) => d.date === dateStr);
    week.push(found || null);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }

  // UI
  return (
    <Paper elevation={6} sx={{ p: 4, borderRadius: 6, bgcolor: 'rgba(35,36,58,0.92)', boxShadow: '0 8px 32px #43ea7f33', minWidth: 400 }}>
      <Box display="flex" gap={2} mb={2} alignItems="center" justifyContent="center" role="group" aria-label="Calendar navigation">
        <Typography variant="h6" fontWeight={700} color="#43ea7f">{months[selectedMonth - 1]} {selectedYear}</Typography>
        <select
          value={selectedYear}
          onChange={e => setSelectedYear(Number(e.target.value))}
          style={{
            fontWeight: 700,
            borderRadius: 8,
            padding: '6px 16px',
            background: 'linear-gradient(90deg, #23243a 60%, #181a20 100%)',
            color: '#43ea7f',
            border: '2px solid #43ea7f',
            fontSize: 16,
            boxShadow: '0 4px 16px #43ea7f44',
            transition: 'all 0.2s',
          }}
        >
          {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i).map(y => (
            <option key={y} value={y} style={{ background: '#23243a', color: '#43ea7f', fontWeight: 700 }}>{y}</option>
          ))}
        </select>
        <select
          value={selectedMonth}
          onChange={e => setSelectedMonth(Number(e.target.value))}
          style={{
            fontWeight: 700,
            borderRadius: 8,
            padding: '6px 16px',
            background: 'linear-gradient(90deg, #23243a 60%, #181a20 100%)',
            color: '#43ea7f',
            border: '2px solid #43ea7f',
            fontSize: 16,
            boxShadow: '0 4px 16px #43ea7f44',
            transition: 'all 0.2s',
          }}
        >
          {months.map((m, i) => (
            <option key={m} value={i + 1} style={{ background: '#23243a', color: '#43ea7f', fontWeight: 700 }}>{m}</option>
          ))}
        </select>
      </Box>
      <Box mb={2} display="flex" gap={2} alignItems="center" justifyContent="center">
        <Typography variant="body2" color="#a6c1ee" fontWeight={700}>Date Range Selection:</Typography>
        <Typography variant="body2" color="#43ea7f" fontWeight={700}>
          {selectedRange.start ? selectedRange.start : 'Start'}
          {' '}–{' '}
          {selectedRange.end ? selectedRange.end : 'End'}
        </Typography>
        <button
          style={{ fontWeight: 700, borderRadius: 8, padding: '4px 12px', background: '#23243a', color: '#43ea7f', border: '2px solid #43ea7f', cursor: 'pointer' }}
          onClick={() => setSelectedRange({ start: null, end: null })}
        >Clear</button>
      </Box>
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}><CircularProgress /></Box>
      ) : error ? (
        <Typography color="error" align="center">{error}</Typography>
      ) : (
        <Box>
          <Grid container spacing={1} columns={7} sx={{ mb: 1 }}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <Grid key={d} sx={{ px: 0.5, flex: 1, minWidth: 0 }}>
                <Typography align="center" fontWeight={700} color="#a6c1ee">{d}</Typography>
              </Grid>
            ))}
          </Grid>
          {weeks.map((w, i) => (
            <Grid container spacing={1} columns={7} key={i} sx={{ mb: 1 }}>
              {w.map((p, j) => (
                <Grid key={j} sx={{ px: 0.5, flex: 1, minWidth: 0 }} role="gridcell" aria-label={p ? `Day ${p.date.split('-')[2]}, Change: ${p.change}` : 'Empty day'}>
                  {p ? (
                    <Tooltip
                      title={
                        <Box p={1}>
                          <div><strong>Date:</strong> {p.date}</div>
                          <div><strong>Open:</strong> {isNaN(p.open) ? '-' : p.open.toFixed(2)}</div>
                          <div><strong>High:</strong> {isNaN(p.high) ? '-' : p.high.toFixed(2)}</div>
                          <div><strong>Low:</strong> {isNaN(p.low) ? '-' : p.low.toFixed(2)}</div>
                          <div><strong>Close:</strong> {isNaN(p.close) ? '-' : p.close.toFixed(2)}</div>
                          <div><strong>Change:</strong> {isNaN(p.change) ? '-' : p.change.toFixed(2)}%</div>
                        </Box>
                      }
                      arrow
                    >
                      <Box
                        sx={{
                          height: 90,
                          width: 90,
                          borderRadius: '50%',
                          background: getCellColor(p.change),
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          boxShadow:
                            selectedDate === p.date ? '0 0 0 4px #43ea7f' :
                            selectedRange.start === p.date || selectedRange.end === p.date ? '0 0 0 4px #f7b42c' :
                            '0 2px 16px #43ea7f44',
                          border:
                            selectedDate === p.date ? '3px solid #43ea7f' :
                            selectedRange.start === p.date || selectedRange.end === p.date ? '3px solid #f7b42c' :
                            '2px solid #eee',
                          color: '#222',
                          textAlign: 'center',
                          fontWeight: 700,
                          transition: 'all 0.2s',
                          opacity:
                            selectedRange.start && selectedRange.end &&
                            (p.date < selectedRange.start || p.date > selectedRange.end) ? 0.5 : 1,
                        }}
                        onClick={() => {
                          setSelectedDate(p.date);
                          if (onDaySelect) onDaySelect(p);
                          // Range selection logic
                          if (!selectedRange.start || (selectedRange.start && selectedRange.end)) {
                            setSelectedRange({ start: p.date, end: null });
                          } else if (selectedRange.start && !selectedRange.end) {
                            if (p.date >= selectedRange.start) {
                              setSelectedRange({ start: selectedRange.start, end: p.date });
                            } else {
                              setSelectedRange({ start: p.date, end: selectedRange.start });
                            }
                          }
                        }}
                      >
                        <Typography fontWeight={900} fontSize={28} sx={{ mb: 0.5 }}>{parseInt(p.date.split('-')[2], 10)}</Typography>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="h6" fontWeight={700} color={p.change > 0 ? '#43ea7f' : '#ff6a88'}>
                            {p.change > 0 ? '▲' : p.change < 0 ? '▼' : ''}
                          </Typography>
                          <Typography variant="body1" fontWeight={700}>{isNaN(p.change) ? '-' : `${p.change > 0 ? '+' : ''}${p.change.toFixed(1)}%`}</Typography>
                        </Box>
                      </Box>
                    </Tooltip>
                  ) : (
                    <Box height={90} display="flex" alignItems="center" justifyContent="center">
                      <Box sx={{ width: 60, height: 60, borderRadius: '50%', bgcolor: '#181a20', border: '4px solid #43ea7f', boxShadow: '0 0 24px #43ea7f88', opacity: 0.9 }} />
                    </Box>
                  )}
                </Grid>
              ))}
            </Grid>
          ))}
        </Box>
      )}
    </Paper>
  );
};

export default SeasonalityCalendar;

