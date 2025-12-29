import { Box, Typography, Paper, Grid, Stack, useTheme, useMediaQuery } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { PieChart } from '@mui/x-charts/PieChart';

export default function Reports() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const applicationsByMonth = [
    { month: 'Jan', applications: 45 },
    { month: 'Feb', applications: 52 },
    { month: 'Mar', applications: 48 },
    { month: 'Apr', applications: 61 },
    { month: 'May', applications: 58 },
    { month: 'Jun', applications: 67 },
  ];

  const applicationsByStatus = [
    { label: 'Pending', value: 120, color: '#ff9800' },
    { label: 'Approved', value: 250, color: '#4caf50' },
    { label: 'Rejected', value: 58, color: '#f44336' },
  ];

  return (
    <Box>
      <Stack spacing={{ xs: 1, sm: 2 }} sx={{ mb: { xs: 3, sm: 4 } }}>
        <Typography variant="h4" fontWeight="bold" sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
          Reports & Analytics
        </Typography>
        <Typography variant="body1" color="text.secondary">
          System statistics and reports
        </Typography>
      </Stack>

      <Grid container spacing={{ xs: 2, sm: 3 }}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper elevation={2} sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography variant="h6" gutterBottom fontWeight="bold" sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>
              Applications by Month
            </Typography>
            <BarChart
              xAxis={[
                {
                  scaleType: 'band',
                  data: applicationsByMonth.map(d => d.month),
                },
              ]}
              series={[
                {
                  data: applicationsByMonth.map(d => d.applications),
                  label: 'Applications',
                  color: '#1976d2',
                },
              ]}
              height={isMobile ? 250 : 300}
            />
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper elevation={2} sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography variant="h6" gutterBottom fontWeight="bold" sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>
              Applications by Status
            </Typography>
            <Stack alignItems="center" justifyContent="center">
              <PieChart
                series={[
                  {
                    data: applicationsByStatus,
                    innerRadius: 30,
                    outerRadius: 100,
                    paddingAngle: 2,
                    cornerRadius: 5,
                  },
                ]}
                height={isMobile ? 250 : 300}
                margin={{ left: isMobile ? 0 : undefined }}
              />
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}