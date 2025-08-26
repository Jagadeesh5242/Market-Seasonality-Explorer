type DataPoint = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  change: number;
  anomaly: boolean;
  alert: boolean;
};

export const fetchSeasonalityData = async (symbols: string | string[], year: number, month?: number): Promise<Record<string, DataPoint[]> | DataPoint[]> => {
  // Accepts single symbol or array for comparison
  const apiKey = 'DW89WTPV7OAXV8RI';
  const symbolList: string[] = Array.isArray(symbols) ? symbols : [symbols];
  const results: Record<string, DataPoint[]> = {};
  for (const symbol of symbolList) {
    const url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${apiKey}`;
    const response = await fetch(url);
    const json = await response.json();
    console.log('Alpha Vantage API response:', json); // Debug log
    if (json['Error Message'] || !json['Time Series (Daily)']) {
      console.error('Alpha Vantage API error:', json['Error Message'] || 'No Time Series (Daily)');
      results[symbol] = [];
      continue;
    }
    const series = json['Time Series (Daily)'];
    const monthStr = month ? String(month).padStart(2, '0') : undefined;
    const sortedDates: string[] = Object.keys(series)
      .filter((date: string) => {
        const [y, m] = date.split('-');
        return y === String(year) && (!monthStr || m === monthStr);
      })
      .sort();
    let prevClose: number | null = null;
    const points: DataPoint[] = sortedDates.map((date: string): DataPoint => {
      const data = series[date];
      const open = Number(data['1. open']);
      const high = Number(data['2. high']);
      const low = Number(data['3. low']);
      const close = Number(data['4. close']);
      const volume = Number(data['5. volume']);
      const change = prevClose !== null ? ((close - prevClose) / prevClose) * 100 : 0;
      // Historical anomaly: flag if change > 5% or < -5% (can adjust threshold)
      const anomaly: boolean = Math.abs(change) > 5;
      // Alert: flag if volatility (high-low) > 8% of open or change > 4%
      const volatility: number = ((high - low) / open) * 100;
      const alert: boolean = volatility > 8 || Math.abs(change) > 4;
      prevClose = close;
      return { date, open, high, low, close, volume, change, anomaly, alert };
    });
    // Monthly aggregation
    if (month === undefined) {
      // Aggregate by month, handle missing or malformed date strings
      const monthly: Record<string, DataPoint[]> = {};
      points.forEach((pt: DataPoint) => {
        const parts: string[] = pt.date.split('-');
        if (parts.length < 2) return;
        const m: string = parts[1];
        if (!monthly[m]) monthly[m] = [];
        monthly[m].push(pt);
      });
      results[symbol] = Object.entries(monthly).map(([m, arr]: [string, DataPoint[]]) => {
        if (!arr.length) return null;
        const open: number = arr[0].open;
        const close: number = arr[arr.length - 1].close;
        const high: number = Math.max(...arr.map((d: DataPoint) => d.high));
        const low: number = Math.min(...arr.map((d: DataPoint) => d.low));
        const volume: number = arr.reduce((sum: number, d: DataPoint) => sum + d.volume, 0);
        const change: number = ((close - open) / open) * 100;
        // Monthly anomaly/alert: if any day in month is anomaly/alert, flag month
        const anomaly: boolean = arr.some((d: DataPoint) => d.anomaly);
        const alert: boolean = arr.some((d: DataPoint) => d.alert);
        return {
          date: `${year}-${m}`,
          open, high, low, close, volume, change, anomaly, alert
        };
      }).filter(Boolean) as DataPoint[];
    } else {
      // Technical indicators (SMA, RSI)
      // SMA 7, 14, 30
      function sma(arr: number[], period: number): (number | null)[] {
        return arr.map((_, i: number) => {
          if (i < period - 1) return null;
          const sum: number = arr.slice(i - period + 1, i + 1).reduce((a: number, b: number) => a + b, 0);
          return sum / period;
        });
      }
      // RSI 14
      function rsi(arr: number[], period: number): (number | null)[] {
        return arr.map((_, i: number) => {
          if (i < period) return null;
          let gains: number = 0, losses: number = 0;
          for (let j = i - period + 1; j <= i; j++) {
            const diff: number = arr[j] - arr[j - 1];
            if (diff > 0) gains += diff;
            else losses -= diff;
          }
          const avgGain: number = gains / period;
          const avgLoss: number = losses / period;
          if (avgLoss === 0) return 100;
          const rs: number = avgGain / avgLoss;
          return 100 - (100 / (1 + rs));
        });
      }
      const closes: number[] = points.map((pt: DataPoint) => pt.close);
      const sma7: (number | null)[] = sma(closes, 7);
      const sma14: (number | null)[] = sma(closes, 14);
      const sma30: (number | null)[] = sma(closes, 30);
      const rsi14: (number | null)[] = rsi(closes, 14);
      results[symbol] = points.map((pt: DataPoint, i: number) => ({
        ...pt,
        sma7: sma7[i],
        sma14: sma14[i],
        sma30: sma30[i],
        rsi14: rsi14[i]
      }));
    }
  }
  // If only one symbol, return array for compatibility
  return Array.isArray(symbols) ? results : results[symbolList[0]];
}
