import { useEffect, useState } from 'react';
import type { SeasonalityDataPoint } from '../types/seasonality';
import { fetchSeasonalityData } from '../api/seasonalityApi';

export const useSeasonalityData = (symbol: string | string[], year: number, month?: number) => {
  const [data, setData] = useState<SeasonalityDataPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    // Fetch real data from Alpha Vantage API
    (async () => {
      try {
        const result = await fetchSeasonalityData(symbol, year, month);
        console.log('[API DEBUG] fetchSeasonalityData result:', result);
        let points: SeasonalityDataPoint[] = [];
        // Robustly extract daily data for selected month/year
        if (Array.isArray(symbol)) {
          const record = result as Record<string, SeasonalityDataPoint[]>;
          for (const s of symbol) {
            if (Array.isArray(record[s])) {
              points = points.concat(
                record[s].filter(d => {
                  const [y, m] = d.date.split('-');
                  return y === String(year) && (!month || m === String(month).padStart(2, '0'));
                })
              );
            }
          }
        } else if (Array.isArray(result)) {
          points = result.filter(d => {
            const [y, m] = d.date.split('-');
            return y === String(year) && (!month || m === String(month).padStart(2, '0'));
          });
        } else if (result && typeof result === 'object') {
          // Try to extract from API raw response
          const series = (result['Time Series (Daily)'] || result['Monthly Time Series'] || result['Time Series FX (Daily)']) as Record<string, any>;
          if (series) {
            const monthStr = month ? String(month).padStart(2, '0') : undefined;
            const sortedDates = Object.keys(series)
              .filter(date => {
                const [y, m] = date.split('-');
                return y === String(year) && (!monthStr || m === monthStr);
              })
              .sort();
            let prevClose: number | null = null;
            points = sortedDates.map(date => {
              const data = series[date];
              const open = Number(data['1. open']);
              const high = Number(data['2. high']);
              const low = Number(data['3. low']);
              const close = Number(data['4. close']);
              const volume = Number(data['5. volume']);
              const change = prevClose !== null ? ((close - prevClose) / prevClose) * 100 : 0;
              const anomaly = Math.abs(change) > 5;
              const alert = Math.abs(change) > 4 || ((high - low) / open) * 100 > 8;
              prevClose = close;
              return {
                date,
                open,
                high,
                low,
                close,
                volume,
                change,
                anomaly,
                alert,
                sma7: null,
                sma14: null,
                sma30: null,
                rsi14: null,
              };
            });
          }
        }
        points.sort((a, b) => a.date.localeCompare(b.date));
        if (points.length === 0) {
          console.warn('[API DEBUG] No calendar data for', symbol, year, month, 'API result:', result);
          setError('No real-time data available for the selected symbol and period.');
          setData([]);
        } else {
          console.log('[API DEBUG] Calendar data:', points);
          setData(points);
        }
        setLoading(false);
      } catch (err: any) {
        console.error('[API DEBUG] Error fetching data:', err);
        setError('Failed to fetch data. Please check your API key, network, or symbol. ' + (err?.message || ''));
        setData([]);
        setLoading(false);
      }
    })();
  }, [symbol, year, month]);

  return { data, loading, error };
};
