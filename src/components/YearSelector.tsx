import { Box, MenuItem, Select, Typography } from '@mui/material';
import { useSeasonalityStore } from '../store/seasonalityStore';

const YearSelector = () => {
  const selectedYear = useSeasonalityStore((s: { selectedYear: number }) => s.selectedYear);
  const setSelectedYear = useSeasonalityStore((s: { setSelectedYear: (year: number) => void }) => s.setSelectedYear);
  const years = Array.from({ length: 10 }, (_, i) => 2021 + i);

  return (
    <Box mb={2} display="flex" alignItems="center" gap={2}>
      <Typography variant="body1">Year:</Typography>
      <Select
        value={selectedYear}
        onChange={(e) => setSelectedYear(Number(e.target.value))}
        size="small"
      >
        {years.map((year) => (
          <MenuItem key={year} value={year}>{year}</MenuItem>
        ))}
      </Select>
    </Box>
  );
};

export default YearSelector;