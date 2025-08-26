import { Box, Typography, Paper } from '@mui/material';
import { useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export type ChartMetric = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  change: number;
};

interface DashboardChartsProps {
  data: ChartMetric[];
  timeFrame: string;
  layer: string;
}

export default function DashboardCharts({ data, timeFrame, layer }: DashboardChartsProps) {
  const chartData = data.map(d => ({
    date: d.date,
    Volatility: Math.abs(d.change),
    Liquidity: d.volume,
    Performance: d.close - d.open,
    Price: d.close,
    Change: d.change,
    SMA7: (d as any).sma7,
    SMA14: (d as any).sma14,
    SMA30: (d as any).sma30,
    RSI14: (d as any).rsi14,
  }));

  const [zoom, setZoom] = useState<number>(1);
  const [startIdx, setStartIdx] = useState<number>(0);
  const visibleCount = Math.max(10, Math.floor(chartData.length / zoom));
  const endIdx = Math.min(chartData.length, startIdx + visibleCount);
  const visibleData = chartData.slice(startIdx, endIdx);

  // CSV export
  function exportCSV() {
    if (!chartData.length) return;
    const headers = Object.keys(chartData[0]).join(',');
    const rows = chartData.map((row: Record<string, any>) => Object.values(row).join(',')).join('\n');
    const csv = headers + '\n' + rows;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `market-seasonality-${layer}-${timeFrame}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <Box sx={{ mt: 4 }}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
        <Typography variant="h5" fontWeight={700} textAlign="center">
          {layer === 'Volatility' ? 'Volatility' : layer === 'Liquidity' ? 'Liquidity' : layer === 'Performance' ? 'Performance' : 'All Metrics'} Chart ({timeFrame})
        </Typography>
        <Box>
          <button aria-label="Zoom out" style={{ marginRight: 8, fontWeight: 700 }} onClick={() => setZoom((z: number) => Math.max(1, z - 1))}>-</button>
          <span style={{ fontWeight: 700 }}>Zoom: {zoom}x</span>
          <button aria-label="Zoom in" style={{ marginLeft: 8, fontWeight: 700 }} onClick={() => setZoom((z: number) => z + 1)}>+</button>
          <button aria-label="Scroll left" style={{ marginLeft: 16, fontWeight: 700 }} onClick={() => setStartIdx((i: number) => Math.max(0, i - visibleCount))}>{'<'}</button>
          <button aria-label="Scroll right" style={{ marginLeft: 4, fontWeight: 700 }} onClick={() => setStartIdx((i: number) => Math.min(chartData.length - visibleCount, i + visibleCount))}>{'>'}</button>
          <button aria-label="Export chart as CSV" style={{ marginLeft: 16, fontWeight: 700, background: '#f7b42c', color: '#222', borderRadius: 6, padding: '4px 12px' }} onClick={exportCSV}>Export CSV</button>
        </Box>
      </Box>
      <Paper elevation={4} sx={{ p: 3, mb: 3 }}>
        <ResponsiveContainer width="100%" height={350}>
          {layer === 'Volatility' ? (
            <LineChart data={visibleData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Volatility" stroke="#ff6a88" strokeWidth={2} />
            </LineChart>
          ) : layer === 'Liquidity' ? (
            <BarChart data={visibleData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Liquidity" fill="#43ea7f" />
            </BarChart>
          ) : layer === 'Performance' ? (
            <LineChart data={visibleData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Performance" stroke="#7F7FD5" strokeWidth={2} />
            </LineChart>
          ) : (
            <LineChart data={visibleData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Volatility" stroke="#ff6a88" strokeWidth={2} />
              <Line type="monotone" dataKey="Liquidity" stroke="#43ea7f" strokeWidth={2} />
              <Line type="monotone" dataKey="Performance" stroke="#7F7FD5" strokeWidth={2} />
              <Line type="monotone" dataKey="Price" stroke="#f7b42c" strokeWidth={2} />
              <Line type="monotone" dataKey="SMA7" stroke="#00bcd4" strokeDasharray="5 5" strokeWidth={2} />
              <Line type="monotone" dataKey="SMA14" stroke="#8bc34a" strokeDasharray="3 3" strokeWidth={2} />
              <Line type="monotone" dataKey="SMA30" stroke="#e91e63" strokeDasharray="2 2" strokeWidth={2} />
              <Line type="monotone" dataKey="RSI14" stroke="#ffc107" strokeDasharray="1 1" strokeWidth={2} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </Paper>
    </Box>
  );
}
