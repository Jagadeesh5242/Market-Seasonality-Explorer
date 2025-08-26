import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom'; // add this import
import MarketSeasonalityChart from '../components/MarketSeasonalityChart';

describe('MarketSeasonalityChart', () => {
  it('renders chart title', () => {
    render(<MarketSeasonalityChart />);
    expect(screen.getByText(/Seasonality Overview/i)).toBeInTheDocument();
  });
  it('renders without crashing', () => {
    render(<MarketSeasonalityChart />);
    expect(screen.getByTestId('chart-container')).toBeTruthy();
  });
});
