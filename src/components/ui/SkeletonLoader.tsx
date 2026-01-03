import { Box, Grid, Paper, Skeleton, Stack } from '@mui/material';

export function DashboardCardsSkeleton() {
  return (
    <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
      {[1, 2, 3, 4].map((i) => (
        <Grid key={i} size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3 },
              height: '100%',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '12px',
            }}
          >
            <Stack spacing={2}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Skeleton variant="rectangular" width={56} height={56} sx={{ borderRadius: '10px' }} />
                <Skeleton variant="text" width={80} height={60} />
              </Stack>
              <Stack spacing={0.5}>
                <Skeleton variant="text" width="70%" />
                <Skeleton variant="text" width="90%" />
                <Skeleton variant="text" width="60%" />
              </Stack>
            </Stack>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Paper 
      elevation={0} 
      sx={{ 
        p: { xs: 1.5, sm: 2.5, md: 3 }, 
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '12px',
      }}
    >
      <Stack spacing={2}>
        <Skeleton variant="text" width={200} height={32} />
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} variant="rectangular" height={52} sx={{ borderRadius: '8px' }} />
        ))}
      </Stack>
    </Paper>
  );
}

export function FormSkeleton() {
  return (
    <Paper 
      elevation={0} 
      sx={{ 
        p: { xs: 2.5, sm: 3.5 },
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '12px',
      }}
    >
      <Stack spacing={3}>
        <Skeleton variant="text" width={200} height={40} />
        <Skeleton variant="rectangular" height={56} sx={{ borderRadius: '8px' }} />
        <Skeleton variant="rectangular" height={56} sx={{ borderRadius: '8px' }} />
        <Skeleton variant="rectangular" height={120} sx={{ borderRadius: '8px' }} />
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Skeleton variant="rectangular" width={100} height={40} sx={{ borderRadius: '8px' }} />
          <Skeleton variant="rectangular" width={100} height={40} sx={{ borderRadius: '8px' }} />
        </Box>
      </Stack>
    </Paper>
  );
}