import { Box, Typography, Grid, Paper, Stack, Card, CardContent } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import DescriptionIcon from '@mui/icons-material/Description';
import MapIcon from '@mui/icons-material/Map';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { useQuery } from '@tanstack/react-query';
import { LineChart } from '@mui/x-charts/LineChart';
import { BarChart } from '@mui/x-charts/BarChart';
import { PieChart } from '@mui/x-charts/PieChart';
import { applicationsApi } from '../../api/applications.api';
import { complaintsApi } from '../../api/complaints.api';
import { parcelsApi } from '../../api/parcels.api';
import { usersApi } from '../../api/users.api';
import Loader from '../../components/ui/Loader';

export default function AdminDashboard() {
  const { data: applications, isLoading: applicationsLoading } = useQuery({
    queryKey: ['all-applications'],
    queryFn: applicationsApi.getAll,
  });

  const { data: complaints, isLoading: complaintsLoading } = useQuery({
    queryKey: ['all-complaints'],
    queryFn: complaintsApi.getAll,
  });

  const { data: parcels, isLoading: parcelsLoading } = useQuery({
    queryKey: ['all-parcels'],
    queryFn: parcelsApi.getAll,
  });

  const { data: userStats, isLoading: userStatsLoading } = useQuery({
    queryKey: ['user-stats'],
    queryFn: usersApi.getStats,
  });

  if (applicationsLoading || complaintsLoading || parcelsLoading || userStatsLoading) {
    return <Loader />;
  }

  // Calculate statistics
  const pendingApplications = applications?.filter((app: any) => app.status === 'pending').length || 0;
  const approvedApplications = applications?.filter((app: any) => app.status === 'approved').length || 0;
  const rejectedApplications = applications?.filter((app: any) => app.status === 'rejected').length || 0;

  const stats = [
    {
      title: 'Total Users',
      value: userStats?.totalUsers || 0,
      change: '+12%',
      isIncrease: true,
      icon: <PeopleIcon sx={{ fontSize: 40 }} />,
      color: 'primary.main',
      bgColor: 'rgba(70, 130, 180, 0.1)',
    },
    {
      title: 'Total Applications',
      value: applications?.length || 0,
      change: '+8%',
      isIncrease: true,
      icon: <DescriptionIcon sx={{ fontSize: 40 }} />,
      color: 'success.main',
      bgColor: 'rgba(46, 125, 50, 0.1)',
    },
    {
      title: 'Land Parcels',
      value: parcels?.length || 0,
      change: '+5%',
      isIncrease: true,
      icon: <MapIcon sx={{ fontSize: 40 }} />,
      color: 'info.main',
      bgColor: 'rgba(2, 136, 209, 0.1)',
    },
    {
      title: 'Total Complaints',
      value: complaints?.length || 0,
      change: '-3%',
      isIncrease: false,
      icon: <ReportProblemIcon sx={{ fontSize: 40 }} />,
      color: 'warning.main',
      bgColor: 'rgba(237, 108, 2, 0.1)',
    },
  ];

  // Mock data for charts - In production, fetch from API
  const monthlyApplicationsData = [
    { month: 'Jan', applications: 45 },
    { month: 'Feb', applications: 52 },
    { month: 'Mar', applications: 61 },
    { month: 'Apr', applications: 58 },
    { month: 'May', applications: 67 },
    { month: 'Jun', applications: 73 },
  ];

  const applicationStatusData = [
    { label: 'Pending', value: pendingApplications, color: '#ed6c02' },
    { label: 'Approved', value: approvedApplications, color: '#2e7d32' },
    { label: 'Rejected', value: rejectedApplications, color: '#d32f2f' },
  ];

  const userRolesData = [
    { role: 'Citizens', count: 150 },
    { role: 'Officers', count: 12 },
    { role: 'Surveyors', count: 8 },
    { role: 'Admins', count: 3 },
  ];

  const complaintTrendsData = [
    { month: 'Jan', open: 12, resolved: 8 },
    { month: 'Feb', open: 15, resolved: 13 },
    { month: 'Mar', open: 10, resolved: 14 },
    { month: 'Apr', open: 8, resolved: 16 },
    { month: 'May', open: 11, resolved: 15 },
    { month: 'Jun', open: 9, resolved: 17 },
  ];

  return (
    <Box>
      <Stack spacing={{ xs: 1, sm: 2 }} sx={{ mb: { xs: 3, sm: 4 } }}>
        <Typography variant="h4" fontWeight="bold" sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
          Admin Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          System overview and management
        </Typography>
      </Stack>

      {/* Stats Cards */}
      <Grid container spacing={{ xs: 2, sm: 3 }}>
        {stats.map((stat) => (
          <Grid key={stat.title} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 3 },
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '12px',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 3,
                },
              }}
            >
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: '12px',
                      bgcolor: stat.bgColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: stat.color,
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <Stack direction="row" alignItems="center" spacing={0.5}>
                    {stat.isIncrease ? (
                      <TrendingUpIcon sx={{ fontSize: 18, color: 'success.main' }} />
                    ) : (
                      <TrendingDownIcon sx={{ fontSize: 18, color: 'error.main' }} />
                    )}
                    <Typography
                      variant="caption"
                      sx={{
                        color: stat.isIncrease ? 'success.main' : 'error.main',
                        fontWeight: 600,
                      }}
                    >
                      {stat.change}
                    </Typography>
                  </Stack>
                </Stack>
                <Box>
                  <Typography variant="h3" fontWeight="bold" sx={{ mb: 0.5 }}>
                    {stat.value}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stat.title}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ mt: 1 }}>
        {/* Applications Trend */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '12px' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Applications Trend
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Monthly application submissions over the last 6 months
              </Typography>
              <Box sx={{ width: '100%', height: 300 }}>
                <LineChart
                  xAxis={[
                    {
                      scaleType: 'point',
                      data: monthlyApplicationsData.map((d) => d.month),
                    },
                  ]}
                  series={[
                    {
                      data: monthlyApplicationsData.map((d) => d.applications),
                      label: 'Applications',
                      color: '#4682b4',
                      area: true,
                    },
                  ]}
                  height={300}
                  margin={{ left: 50, right: 20, top: 20, bottom: 30 }}
                  grid={{ horizontal: true }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Application Status Distribution */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '12px' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Application Status
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Current distribution of application statuses
              </Typography>
              <Box sx={{ width: '100%', height: 300, display: 'flex', justifyContent: 'center' }}>
                <PieChart
                  series={[
                    {
                      data: applicationStatusData,
                      highlightScope: { faded: 'global', highlighted: 'item' },
                      innerRadius: 60,
                      outerRadius: 100,
                      paddingAngle: 2,
                      cornerRadius: 5,
                    },
                  ]}
                  height={300}
                  slotProps={{
                    legend: {
                      direction: 'column',
                      position: { vertical: 'middle', horizontal: 'right' },
                      padding: 0,
                    },
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* User Roles Distribution */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '12px' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                User Roles Distribution
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Distribution of users by role
              </Typography>
              <Box sx={{ width: '100%', height: 300 }}>
                <BarChart
                  xAxis={[
                    {
                      scaleType: 'band',
                      data: userRolesData.map((d) => d.role),
                    },
                  ]}
                  series={[
                    {
                      data: userRolesData.map((d) => d.count),
                      label: 'Users',
                      color: '#2e7d32',
                    },
                  ]}
                  height={300}
                  margin={{ left: 50, right: 20, top: 20, bottom: 50 }}
                  grid={{ horizontal: true }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Complaint Trends */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '12px' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Complaint Resolution Trends
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Monthly open vs resolved complaints
              </Typography>
              <Box sx={{ width: '100%', height: 300 }}>
                <LineChart
                  xAxis={[
                    {
                      scaleType: 'point',
                      data: complaintTrendsData.map((d) => d.month),
                    },
                  ]}
                  series={[
                    {
                      data: complaintTrendsData.map((d) => d.open),
                      label: 'Open',
                      color: '#ed6c02',
                    },
                    {
                      data: complaintTrendsData.map((d) => d.resolved),
                      label: 'Resolved',
                      color: '#2e7d32',
                    },
                  ]}
                  height={300}
                  margin={{ left: 50, right: 20, top: 20, bottom: 30 }}
                  grid={{ horizontal: true }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}