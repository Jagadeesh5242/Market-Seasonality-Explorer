export interface SeasonalityDataPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  change: number; // percent change from previous day
  anomaly?: boolean;
  alert?: boolean;
  sma7?: number | null;
  sma14?: number | null;
  sma30?: number | null;
  rsi14?: number | null;
}
