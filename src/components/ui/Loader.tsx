import { CircularProgress, Stack, Typography } from '@mui/material';

interface LoaderProps {
  message?: string;
}

export default function Loader({ message = 'Loading...' }: LoaderProps) {
  return (
    <Stack
      alignItems="center"
      justifyContent="center"
      spacing={2}
      sx={{ minHeight: '200px' }}
    >
      <CircularProgress />
      <Typography color="text.secondary">{message}</Typography>
    </Stack>
  );
}