import { renderHook, waitFor } from '@testing-library/react';
import { useSeasonalityData } from '../hooks/useSeasonalityData';

describe('useSeasonalityData', () => {
  it('returns data for default symbol/year', async () => {
    const { result } = renderHook(() => useSeasonalityData('AAPL', 2025));
    await waitFor(() => expect(result.current.data.length).toBeGreaterThan(0));
    expect(result.current.error).toBeNull();
  });
});
