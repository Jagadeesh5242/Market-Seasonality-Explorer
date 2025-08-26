import React from 'react';
import { Box, Typography, Tooltip } from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import type { SeasonalityDataPoint } from './SeasonalityCalendar';

interface CalendarCellProps {
  point: SeasonalityDataPoint;
  selected: boolean;
  onClick: () => void;
  styles: Record<string, any>;
}

const getGradient = (change: number, theme: any) => {
  const normalizedChange = Math.max(-5, Math.min(5, change)); // Clamp between -5% and 5%
  if (normalizedChange > 0) {
    const intensity = (normalizedChange / 5) * 0.8; // Max 80% intensity
    return alpha(theme.palette.success.main, intensity);
  } else if (normalizedChange < 0) {
    const intensity = (Math.abs(normalizedChange) / 5) * 0.8;
    return alpha(theme.palette.error.main, intensity);
  }
  return theme.palette.background.paper;
};

export const CalendarCell: React.FC<CalendarCellProps> = ({
  point,
  selected,
  onClick,
  styles
}) => {
  const theme = useTheme();

  const tooltipContent = (
    <Box sx={{ p: 1.5 }}>
      <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
        {new Date(point.date).toLocaleDateString('en-US', { 
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })}
      </Typography>
      <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
        Change: {point.change.toFixed(2)}%
      </Typography>
      {point.volume !== undefined && point.volume !== null && (
        <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
          Volume: {new Intl.NumberFormat().format(point.volume)}
        </Typography>
      )}
    </Box>
  );

  const dayNumber = new Date(point.date).getDate();

  // All logic and variable declarations above
  // Return statement at the bottom for clarity
  return (
    <Tooltip
      title={tooltipContent}
      arrow
      placement="top"
      enterDelay={200}
      leaveDelay={0}
    >
      <Box
        sx={{
          ...styles.cell.base,
          background: getGradient(point.change, theme),
          ...(selected && styles.cell.selected),
          '&:hover': {
            ...styles.cell.hover,
            transform: 'scale(1.05)',
            transition: 'transform 0.2s ease-in-out',
          },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          cursor: 'pointer',
          position: 'relative',
        }}
        onClick={onClick}
      >
        <Typography 
          variant="body2" 
          sx={{ 
            fontWeight: selected ? 'bold' : 'normal',
            color: theme.palette.text.primary,
          }}
        >
          {dayNumber}
        </Typography>
        <Typography 
          variant="caption" 
          sx={{ 
            color: theme.palette.text.secondary,
            fontSize: '0.7rem',
            mt: 0.5,
          }}
        >
          {point.change > 0 ? '+' : ''}{point.change.toFixed(1)}%
        </Typography>
      </Box>
    </Tooltip>
  );
};
