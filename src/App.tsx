import { useState } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import { useSeasonalityData } from './hooks/useSeasonalityData';
import { CssBaseline, ThemeProvider, Container, Box, Typography, AppBar, Toolbar, Divider, Paper, Select, MenuItem, InputLabel, FormControl, Chip } from '@mui/material';
import Grid from '@mui/material/Grid';
import { createTheme } from '@mui/material/styles';
import SeasonalityCalendar from './components/SeasonalityCalendar';
import DashboardCharts from './components/DashboardCharts';
import OrderbookPanel from './components/OrderbookPanel';

export type DayData = {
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

const themes: Record<string, any> = {
  default: createTheme({
    palette: {
      mode: 'dark',
      primary: { main: '#43ea7f' },
      secondary: { main: '#7F7FD5' },
      background: { default: '#181a20', paper: '#23243a' },
    },
    typography: {
      fontFamily: 'Roboto, Arial, sans-serif',
    },
  }),
  highContrast: createTheme({
    palette: {
      mode: 'dark',
      primary: { main: '#fff' },
      secondary: { main: '#000' },
      background: { default: '#000', paper: '#222' },
    },
    typography: {
      fontFamily: 'Roboto, Arial, sans-serif',
    },
  }),
  colorblind: createTheme({
    palette: {
      mode: 'dark',
      primary: { main: '#E69F00' },
      secondary: { main: '#56B4E9' },
      background: { default: '#181a20', paper: '#23243a' },
    },
    typography: {
      fontFamily: 'Roboto, Arial, sans-serif',
    },
  }),
};

function App() {
  const [selectedInstruments, setSelectedInstruments] = useState<string[]>(['AAPL']);
  const handleInstrumentChange = (e: any) => {
    let value = e.target.value;
    if (typeof value === 'string') value = value.split(',');
    setSelectedInstruments(Array.from(new Set(value)));
  };
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedTimeFrame, setSelectedTimeFrame] = useState<string>('Daily');
  const [selectedLayer, setSelectedLayer] = useState<string>('All');
  const [selectedDay, setSelectedDay] = useState<DayData | null>(null);
  const [selectedRange, setSelectedRange] = useState<{ start: string | null; end: string | null }>({ start: null, end: null });
  const [themeName, setThemeName] = useState<'default' | 'highContrast' | 'colorblind'>('default');
  // Export logic
  const handleExport = async (type: 'pdf' | 'png') => {
    const calendarEl = document.getElementById('calendar-export-area');
    if (!calendarEl) return;
    const html2canvas = (await import('html2canvas')).default;
    const jsPDF = type === 'pdf' ? (await import('jspdf')).jsPDF : null;
    const canvas = await html2canvas(calendarEl, { backgroundColor: null, scale: 2 });
    if (type === 'png') {
      const imgData = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = imgData;
      link.download = 'seasonality_calendar.png';
      link.click();
    } else if (type === 'pdf' && jsPDF) {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width, canvas.height] });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save('seasonality_calendar.pdf');
    }
  };
  // Filter data according to selectedTimeFrame and selectedLayer
  const { data: rawData, loading, error } = useSeasonalityData(selectedInstruments, selectedYear, selectedMonth);
  let data = rawData;
  // Time Frame filtering (simple example)
  if (selectedTimeFrame === 'Weekly') {
    // Group data by week (assumes date is YYYY-MM-DD)
    const weekData: { [week: string]: DayData[] } = {};
    rawData.forEach((d: DayData) => {
      const dateObj = new Date(d.date);
      const year = dateObj.getFullYear();
      const week = Math.ceil((dateObj.getDate() + 6 - dateObj.getDay()) / 7);
      const key = `${year}-W${week}`;
      if (!weekData[key]) weekData[key] = [];
      weekData[key].push(d);
    });
    data = Object.entries(weekData).map(([key, days]) => {
      // Aggregate: use last day for close, sum volume, avg change, etc.
      return {
        date: key,
        open: days[0].open,
        high: Math.max(...days.map(d => d.high)),
        low: Math.min(...days.map(d => d.low)),
        close: days[days.length - 1].close,
        volume: days.reduce((sum, d) => sum + d.volume, 0),
        change: days.reduce((sum, d) => sum + d.change, 0),
        anomaly: days.some(d => d.anomaly),
        alert: days.some(d => d.alert),
        sma7: null,
        sma14: null,
        sma30: null,
        rsi14: null,
      };
    });
  } else if (selectedTimeFrame === 'Monthly') {
    // Group data by month
    const monthData: { [month: string]: DayData[] } = {};
    rawData.forEach((d: DayData) => {
      const dateObj = new Date(d.date);
      const key = `${dateObj.getFullYear()}-${dateObj.getMonth() + 1}`;
      if (!monthData[key]) monthData[key] = [];
      monthData[key].push(d);
    });
    data = Object.entries(monthData).map(([key, days]) => {
      return {
        date: key,
        open: days[0].open,
        high: Math.max(...days.map(d => d.high)),
        low: Math.min(...days.map(d => d.low)),
        close: days[days.length - 1].close,
        volume: days.reduce((sum, d) => sum + d.volume, 0),
        change: days.reduce((sum, d) => sum + d.change, 0),
        anomaly: days.some(d => d.anomaly),
        alert: days.some(d => d.alert),
        sma7: null,
        sma14: null,
        sma30: null,
        rsi14: null,
      };
    });
  }
  // Layer filtering
  if (selectedLayer !== 'All') {
    data = data.filter((d: DayData) => {
      // Removed 'Price' layer
      if (selectedLayer === 'Volume') return d.volume !== undefined;
      if (selectedLayer === 'Volatility') return Math.abs(d.change || 0) > 2;
      if (selectedLayer === 'Anomaly') return d.anomaly;
      return true;
    });
  }
  const summaryMetrics = [
    { label: 'Total Volume', value: data.reduce((sum: number, d: DayData) => sum + (d.volume || 0), 0).toLocaleString() },
    { label: 'Avg Volatility', value: (data.length ? (data.reduce((sum: number, d: DayData) => sum + Math.abs(d.change || 0), 0) / data.length).toFixed(2) : '0') + '%' },
    { label: 'Positive Days', value: (data.filter((d: DayData) => d.change > 0).length / (data.length || 1) * 100).toFixed(1) + '%' },
    { label: 'High Vol Days', value: (data.filter((d: DayData) => Math.abs(d.change) > 2).length / (data.length || 1) * 100).toFixed(1) + '%' },
  ];

  // Side-by-side comparison logic
  const [comparisonMode, setComparisonMode] = useState(false);
  const [comparisonInstruments, setComparisonInstruments] = useState<string[]>([]);

  const handleComparisonToggle = () => {
    if (selectedInstruments.length > 1) {
      setComparisonMode(!comparisonMode);
      setComparisonInstruments(selectedInstruments);
    } else {
      setComparisonMode(false);
      setComparisonInstruments([]);
    }
  };

  return (
    <ErrorBoundary>
      <ThemeProvider theme={themes[themeName]}>
        <CssBaseline />
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Market Seasonality Explorer
            </Typography>
          </Toolbar>
        </AppBar>
        <Container maxWidth={false} disableGutters sx={{ mt: 0, px: 0 }}>
          <Box sx={{ minHeight: '100vh', background: 'linear-gradient(120deg, #181a20 0%, #23243a 100%)', p: 0, width: '100vw', maxWidth: '100vw', overflowX: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
            <Box sx={{ width: '80vw', maxWidth: '1600px', mx: 'auto' }}>
            <Box sx={{ px: 4, pt: 3, pb: 2 }}>
              <Grid container spacing={2} alignItems="center" justifyContent="center">
                <Grid item xs={12} md={10} lg={8} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  {/* Export Buttons */}
                  <Box sx={{ width: '100%', display: 'flex', justifyContent: 'flex-end', mb: 2, gap: 2 }}>
                    <button
                      onClick={() => handleExport('pdf')}
                      style={{
                        background: 'linear-gradient(90deg, #43ea7f 0%, #7F7FD5 100%)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 8,
                        padding: '8px 20px',
                        fontWeight: 700,
                        fontSize: 16,
                        boxShadow: '0 2px 8px #43ea7f44',
                        cursor: 'pointer',
                        marginRight: 8,
                        transition: 'all 0.2s',
                      }}
                    >Export PDF</button>
                    <button
                      onClick={() => handleExport('png')}
                      style={{
                        background: 'linear-gradient(90deg, #7F7FD5 0%, #43ea7f 100%)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 8,
                        padding: '8px 20px',
                        fontWeight: 700,
                        fontSize: 16,
                        boxShadow: '0 2px 8px #7F7FD544',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >Export Image</button>
                    <button
                      onClick={handleComparisonToggle}
                      style={{
                        background: comparisonMode ? 'linear-gradient(90deg, #7F7FD5 0%, #43ea7f 100%)' : 'linear-gradient(90deg, #43ea7f 0%, #7F7FD5 100%)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 8,
                        padding: '8px 20px',
                        fontWeight: 700,
                        fontSize: 16,
                        boxShadow: '0 2px 8px #43ea7f44',
                        cursor: 'pointer',
                        marginLeft: 8,
                        transition: 'all 0.2s',
                        outline: comparisonMode ? '2px solid #7F7FD5' : 'none',
                      }}
                    >{comparisonMode ? 'Exit Comparison' : 'Compare Selected'}</button>
                  </Box>
                  <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', mb: 2 }}>
                    <Box sx={{
                      background: 'rgba(24,26,32,0.85)',
                      borderRadius: 16,
                      boxShadow: '0 8px 32px 0 #43ea7f33',
                      p: 3,
                      backdropFilter: 'blur(16px)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      transition: 'all 0.3s',
                      maxWidth: 900,
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}>
                      <Typography variant="h3" fontWeight={900} color="#7F7FD5" mb={1} sx={{ textShadow: '0 2px 12px #a18cd1' }}>
                        Market Seasonality Explorer
                      </Typography>
                      <Typography variant="subtitle1" color="#555" mb={2} sx={{ fontWeight: 600, letterSpacing: 1 }}>
                        Interactive financial data visualization and analysis platform
                      </Typography>
                      <Box display="flex" gap={2} mb={2} flexWrap="wrap" justifyContent="center" alignItems="center" width="100%">
                        {loading ? (
                          <Typography>Loading metrics...</Typography>
                        ) : error ? (
                          <Box>
                            <Typography color="error">{error}</Typography>
                            <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                              Please check your API key, network connection, and browser console for details.
                            </Typography>
                          </Box>
                        ) : (
                          summaryMetrics.map((m) => (
                            <Paper key={m.label} elevation={6} sx={{
                              px: 3, py: 2, borderRadius: 10,
                              bgcolor: 'rgba(24,26,32,0.85)',
                              minWidth: 120, textAlign: 'center',
                              boxShadow: '0 4px 24px #43ea7f33',
                              color: '#fff',
                              transition: 'all 0.3s',
                              '&:hover': {
                                bgcolor: '#23243a',
                                boxShadow: '0 8px 32px #43ea7f',
                                transform: 'scale(1.07) rotate(-2deg)',
                              },
                            }}>
                              <Typography variant="caption" color="#a6c1ee" sx={{ fontWeight: 700 }}>{m.label}</Typography>
                              <Typography variant="h4" fontWeight={900} color="#43ea7f" sx={{ textShadow: '0 2px 8px #43ea7f' }}>{m.value}</Typography>
                            </Paper>
                          ))
                        )}
                      </Box>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </Box>
            <Box sx={{ px: 4, pb: 2 }}>
              <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', mb: 2 }}>
                <FormControl sx={{ minWidth: 180 }} size="small">
                  <InputLabel id="theme-label" sx={{ color: '#43ea7f', fontWeight: 700 }}>Theme</InputLabel>
                  <Select
                    labelId="theme-label"
                    value={themeName}
                    label="Theme"
                    onChange={e => setThemeName(e.target.value as 'default' | 'highContrast' | 'colorblind')}
                    sx={{
                      fontWeight: 700,
                      borderRadius: 2,
                      background: 'linear-gradient(90deg, #23243a 60%, #181a20 100%)',
                      color: '#43ea7f',
                      minWidth: 160,
                      fontSize: 16,
                      boxShadow: '0 4px 16px #43ea7f44',
                      border: '2px solid #43ea7f',
                      transition: 'all 0.2s',
                      '&:hover': { background: '#23243a', borderColor: '#7F7FD5' },
                    }}
                    MenuProps={{
                      PaperProps: {
                        sx: {
                          bgcolor: '#181a20',
                          color: '#43ea7f',
                          border: '2px solid #43ea7f',
                          boxShadow: '0 4px 24px #43ea7f99',
                        },
                      },
                    }}
                  >
                    <MenuItem value="default" sx={{ bgcolor: '#181a20', color: '#43ea7f', fontWeight: 700, '&.Mui-selected': { bgcolor: '#23243a', color: '#fff' }, '&:hover': { bgcolor: '#23243a', color: '#7F7FD5' } }}>Default</MenuItem>
                    <MenuItem value="highContrast" sx={{ bgcolor: '#181a20', color: '#43ea7f', fontWeight: 700, '&.Mui-selected': { bgcolor: '#23243a', color: '#fff' }, '&:hover': { bgcolor: '#23243a', color: '#7F7FD5' } }}>High Contrast</MenuItem>
                    <MenuItem value="colorblind" sx={{ bgcolor: '#181a20', color: '#43ea7f', fontWeight: 700, '&.Mui-selected': { bgcolor: '#23243a', color: '#fff' }, '&:hover': { bgcolor: '#23243a', color: '#7F7FD5' } }}>Colorblind Friendly</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Grid container spacing={2} alignItems="center" justifyContent="center">
                <Grid item xs={12} md={10} lg={8} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <Box sx={{ background: 'rgba(35,36,58,0.92)', borderRadius: 10, boxShadow: '0 4px 24px #43ea7f33', border: '2px solid #43ea7f', p: 2, mb: 2, maxWidth: 900, width: '100%' }}>
                    <Typography variant="h6" fontWeight={700} color="#43ea7f" mb={2} sx={{ textShadow: '0 2px 8px #43ea7f' }}>Market Filters</Typography>
                    <Grid container spacing={2} alignItems="center" flexWrap="wrap">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" fontWeight={700} sx={{ minWidth: 80 }}>Instruments:</Typography>
                        <FormControl sx={{ minWidth: 180 }} size="small">
                          <InputLabel id="instruments-label">Instruments</InputLabel>
                          <Select
                            labelId="instruments-label"
                            multiple
                            value={selectedInstruments}
                            onChange={handleInstrumentChange}
                            renderValue={(selected) => (
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {(selected as string[]).map((value) => (
                                  <Chip key={value} label={value} color="success" size="small" />
                                ))}
                              </Box>
                            )}
                            sx={{ fontWeight: 700, borderRadius: 2, background: 'linear-gradient(90deg, #23243a 60%, #181a20 100%)', color: '#fff', minWidth: 160, fontSize: 16, boxShadow: '0 4px 16px #43ea7f44', border: '2px solid #43ea7f', transition: 'all 0.2s', '&:hover': { background: '#23243a', borderColor: '#7F7FD5' } }}
                          >
                            <MenuItem value="AAPL">AAPL</MenuItem>
                            <MenuItem value="MSFT">MSFT</MenuItem>
                            <MenuItem value="GOOGL">GOOGL</MenuItem>
                            <MenuItem value="TSLA">TSLA</MenuItem>
                            <MenuItem value="BTC-USD">BTC-USD</MenuItem>
                          </Select>
                        </FormControl>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" fontWeight={700} sx={{ minWidth: 80 }}>Time Frame:</Typography>
                        <FormControl sx={{ minWidth: 140 }} size="small">
                          <InputLabel id="timeframe-label">Time Frame</InputLabel>
                          <Select
                            labelId="timeframe-label"
                            value={selectedTimeFrame}
                            onChange={e => setSelectedTimeFrame(e.target.value as string)}
                            sx={{ fontWeight: 700, borderRadius: 2, background: 'linear-gradient(90deg, #23243a 60%, #181a20 100%)', color: '#fff', minWidth: 120, fontSize: 16, boxShadow: '0 4px 16px #43ea7f44', border: '2px solid #43ea7f', transition: 'all 0.2s', '&:hover': { background: '#23243a', borderColor: '#7F7FD5' } }}
                          >
                            <MenuItem value="Daily">Daily</MenuItem>
                            <MenuItem value="Weekly">Weekly</MenuItem>
                            <MenuItem value="Monthly">Monthly</MenuItem>
                          </Select>
                        </FormControl>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" fontWeight={700} sx={{ minWidth: 80 }}>Layer:</Typography>
                        <FormControl sx={{ minWidth: 140 }} size="small">
                          <InputLabel id="layer-label">Layer</InputLabel>
                          <Select
                            labelId="layer-label"
                            value={selectedLayer}
                            onChange={e => setSelectedLayer(e.target.value as string)}
                            sx={{ fontWeight: 700, borderRadius: 2, background: 'linear-gradient(90deg, #23243a 60%, #181a20 100%)', color: '#fff', minWidth: 120, fontSize: 16, boxShadow: '0 4px 16px #43ea7f44', border: '2px solid #43ea7f', transition: 'all 0.2s', '&:hover': { background: '#23243a', borderColor: '#7F7FD5' } }}
                          >
                            {/* No options, dropdown will be empty */}
                            {/* Removed Price option */}
                            <MenuItem value="Volume">Volume</MenuItem>
                            <MenuItem value="Volatility">Volatility</MenuItem>
                            <MenuItem value="Anomaly">Anomaly</MenuItem>
                          </Select>
                        </FormControl>
                      </Box>
                    </Grid>
                  </Box>
                </Grid>
              </Grid>
            </Box>
            <Divider sx={{ my: 2, mx: 4 }} />
            <Box sx={{ px: 4, pb: 4, minHeight: '60vh', display: 'flex', gap: 4, justifyContent: 'center', alignItems: 'flex-start' }}>
              {/* Stack Calendar, Orderbook, and Chart vertically */}
              <Box sx={{ width: '100%', maxWidth: 900, mx: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                {/* Comparison Mode UI */}
                {comparisonMode && comparisonInstruments.length > 1 ? (
                  <Box sx={{ width: '100%', display: 'flex', gap: 4, justifyContent: 'center', mb: 4 }}>
                    {comparisonInstruments.map((instrument) => {
                      // Get data for each instrument
                      const { data: compData, loading: compLoading, error: compError } = useSeasonalityData([instrument], selectedYear, selectedMonth);
                      return (
                        <Box key={instrument} sx={{ width: '45%', minWidth: 320, background: 'rgba(35,36,58,0.92)', borderRadius: 10, boxShadow: '0 4px 24px #43ea7f33', border: '2px solid #43ea7f', p: 2 }}>
                          <Typography variant="h6" fontWeight={700} color="#43ea7f" mb={2} sx={{ textShadow: '0 2px 8px #43ea7f' }}>{instrument}</Typography>
                          <div style={{ width: '100%' }}>
                            <SeasonalityCalendar
                              data={compData}
                              loading={compLoading}
                              error={compError}
                              timeFrame={selectedTimeFrame}
                              layer={selectedLayer}
                              onDaySelect={(selectedDay: DayData) => setSelectedDay(selectedDay)}
                              compare={false}
                              selectedYear={selectedYear}
                              setSelectedYear={setSelectedYear}
                              selectedMonth={selectedMonth}
                              setSelectedMonth={setSelectedMonth}
                              selectedRange={selectedRange}
                              setSelectedRange={setSelectedRange}
                            />
                          </div>
                          <Box sx={{ mt: 2 }}>
                            <DashboardCharts data={compData} timeFrame={selectedTimeFrame} layer={selectedLayer} />
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                ) : (
                  <>
                  <Box sx={{ width: '100%', mb: 4, display: 'flex', justifyContent: 'center' }}>
                    {/* Export area for calendar/dashboard */}
                    <div id="calendar-export-area" style={{ width: '100%' }}>
                      <SeasonalityCalendar
                        data={data}
                        loading={loading}
                        error={error}
                        timeFrame={selectedTimeFrame}
                        layer={selectedLayer}
                        onDaySelect={(selectedDay: DayData) => setSelectedDay(selectedDay)}
                        compare={selectedInstruments.length > 1}
                        selectedYear={selectedYear}
                        setSelectedYear={setSelectedYear}
                        selectedMonth={selectedMonth}
                        setSelectedMonth={setSelectedMonth}
                        selectedRange={selectedRange}
                        setSelectedRange={setSelectedRange}
                      />
                    </div>
                  </Box>
                  <Box sx={{ width: '100%', mb: 4, display: 'flex', justifyContent: 'center' }}>
                    {/* OrderbookPanel for real-time orderbook data */}
                    <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
                      {/* Show BTCUSDT orderbook by default, or use selectedInstruments[0] if crypto */}
                      <OrderbookPanel symbol={selectedInstruments.includes('BTC-USD') ? 'BTCUSDT' : 'BTCUSDT'} limit={20} />
                    </div>
                    <DashboardCharts data={data} timeFrame={selectedTimeFrame} layer={selectedLayer} />
                  </Box>
                  </>
                )}
                {selectedDay && (
                  <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', mb: 3 }}>
                    <Paper elevation={6} sx={{ p: 3, borderRadius: 10, bgcolor: 'rgba(24,26,32,0.85)', boxShadow: '0 2px 16px #43ea7f33', color: '#fff', minWidth: 280, textAlign: 'center' }}>
                    <Typography variant="h6" fontWeight={700} color="#43ea7f" mb={2}>Market Analysis ({selectedDay.date})</Typography>
                    <Box display="flex" gap={2} flexWrap="wrap" alignItems="center" justifyContent="center">
                      <Typography>Open: {selectedDay.open}</Typography>
                      <Typography>High: {selectedDay.high}</Typography>
                      <Typography>Low: {selectedDay.low}</Typography>
                      <Typography>Close: {selectedDay.close}</Typography>
                      <Typography>Volume: {selectedDay.volume}</Typography>
                      <Typography>Change: {selectedDay.change}</Typography>
                      <Typography>SMA 7: {selectedDay.sma7 !== null && selectedDay.sma7 !== undefined ? selectedDay.sma7.toFixed(2) : 'N/A'}</Typography>
                      <Typography>SMA 14: {selectedDay.sma14 !== null && selectedDay.sma14 !== undefined ? selectedDay.sma14.toFixed(2) : 'N/A'}</Typography>
                      <Typography>SMA 30: {selectedDay.sma30 !== null && selectedDay.sma30 !== undefined ? selectedDay.sma30.toFixed(2) : 'N/A'}</Typography>
                      <Typography>RSI 14: {selectedDay.rsi14 !== null && selectedDay.rsi14 !== undefined ? selectedDay.rsi14.toFixed(2) : 'N/A'}</Typography>
                      <Typography>Anomaly: {selectedDay.anomaly ? 'Yes' : 'No'}</Typography>
                      <Typography>Alert: {selectedDay.alert ? 'Yes' : 'No'}</Typography>
                    </Box>
                    </Paper>
                  </Box>
                )}
              </Box>
            </Box>
            
            {/* ...existing code... (DashboardCharts now moved above) */}
            <Box sx={{ px: 4, py: 2, textAlign: 'center', color: '#888', fontWeight: 700 }}>
              Market Seasonality Explorer • Real-time financial data visualization • F for fullscreen • ESC to clear selection
            </Box>
          </Box>
        </Box>
      </Container>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
export default App; 