import { Box, Typography, Paper, Grid, Stack, useTheme, useMediaQuery } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { PieChart } from '@mui/x-charts/PieChart';
import { useQuery } from '@tanstack/react-query';
import { applicationsApi } from '../../api/applications.api';
import Loader from '../../components/ui/Loader';

export default function Reports() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const { data: applications, isLoading } = useQuery({
    queryKey: ['all-applications'],
    queryFn: applicationsApi.getAll,
  });

  if (isLoading) {
    return <Loader />;
  }

  // Calculate applications by month
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const applicationsByMonth = [];
  for (let i = 0; i < 6; i++) {
    const monthDate = new Date(sixMonthsAgo.getFullYear(), sixMonthsAgo.getMonth() + i, 1);
    const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
    const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);
    
    const count = applications?.filter(app => {
      const appDate = new Date(app.submittedAt);
      return appDate >= monthStart && appDate <= monthEnd;
    }).length || 0;
    
    applicationsByMonth.push({
      month: monthNames[monthDate.getMonth()],
      applications: count,
    });
  }

  // Calculate applications by status
  const pendingCount = applications?.filter(a => a.status === 'pending').length || 0;
  const underReviewCount = applications?.filter(a => a.status === 'under_review').length || 0;
  const approvedCount = applications?.filter(a => a.status === 'approved').length || 0;
  const rejectedCount = applications?.filter(a => a.status === 'rejected').length || 0;

  const applicationsByStatus = [
    { label: 'Pending', value: pendingCount, color: '#ff9800' },
    { label: 'Under Review', value: underReviewCount, color: '#2196f3' },
    { label: 'Approved', value: approvedCount, color: '#4caf50' },
    { label: 'Rejected', value: rejectedCount, color: '#f44336' },
  ].filter(item => item.value > 0);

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
              Applications by Month (Last 6 Months)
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
          <Paper elevation={2} sx={{ p: { xs: 2, sm: 3 }, height: '100%' }}>
            <Typography variant="h6" gutterBottom fontWeight="bold" sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>
              Applications by Status
            </Typography>
            <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', mt: 2 }}>
              {applicationsByStatus.length > 0 ? (
                <PieChart
                  series={[
                    {
                      data: applicationsByStatus,
                      innerRadius: isMobile ? 30 : 40,
                      paddingAngle: 2,
                      cornerRadius: 5,
                      highlightScope: { faded: 'global', highlighted: 'item' },
                      faded: { innerRadius: 30, additionalRadius: -30, color: 'gray' },
                    },
                  ]}
                  width={isMobile ? 350 : 400}
                  height={isMobile ? 250 : 300}
                  margin={{ top: 10, bottom: 50, left: 10, right: 10 }}
                  slotProps={{
                    legend: {
                      direction: 'row',
                      position: { vertical: 'bottom', horizontal: 'middle' },
                      padding: 0,
                      itemMarkWidth: 12,
                      itemMarkHeight: 12,
                      markGap: 5,
                      itemGap: 10,
                    },
                  }}
                />
              ) : (
                <Stack alignItems="center" justifyContent="center" sx={{ height: 200 }}>
                  <Typography variant="body2" color="text.secondary">
                    No applications data available
                  </Typography>
                </Stack>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}