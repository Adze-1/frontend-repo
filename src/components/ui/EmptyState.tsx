import { Stack, Typography, Button, Box } from '@mui/material';
import { type ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <Stack 
      alignItems="center" 
      justifyContent="center" 
      spacing={2}
      sx={{ py: { xs: 6, sm: 8 } }}
    >
      <Box
        sx={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          bgcolor: 'grey.100',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'text.disabled',
          '& > svg': {
            fontSize: 48,
          },
        }}
      >
        {icon}
      </Box>
      <Stack spacing={1} alignItems="center">
        <Typography variant="h6" fontWeight={600} color="text.primary">
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ maxWidth: 400 }}>
          {description}
        </Typography>
      </Stack>
      {actionLabel && onAction && (
        <Button 
          variant="contained" 
          onClick={onAction}
          sx={{ mt: 2 }}
        >
          {actionLabel}
        </Button>
      )}
    </Stack>
  );
}