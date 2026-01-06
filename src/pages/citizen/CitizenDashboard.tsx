import { Box, Typography, Grid, Paper, Stack, Chip } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { applicationsApi } from '../../api/applications.api';
import { complaintsApi } from '../../api/complaints.api';
import { DashboardCardsSkeleton } from '../../components/ui/SkeletonLoader';
import Breadcrumbs from '../../components/ui/Breadcrumbs';
import QuickActions from '../../components/ui/QuickActions';
import TourGuide from '../../components/ui/TourGuide';
import { useTour } from '../../hooks/useTour';
import DescriptionIcon from '@mui/icons-material/Description';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { PieChart } from '@mui/x-charts/PieChart';

export default function CitizenDashboard() {
  const { user } = useSelector((state: RootState) => state.auth);
  const { showTour, tourSteps, completeTour, skipTour } = useTour();
  const { data: applications, isLoading: applicationsLoading } = useQuery({
    queryKey: ['my-applications'],
    queryFn: applicationsApi.getMyApplications,
  });

  const { data: complaints, isLoading: complaintsLoading } = useQuery({
    queryKey: ['my-complaints'],
    queryFn: complaintsApi.getMyComplaints,
  });


  const pendingApplications = applications?.filter(a => a.status === 'pending').length || 0;
  const approvedApplications = applications?.filter(a => a.status === 'approved').length || 0;
  const underReviewApplications = applications?.filter(a => a.status === 'under_review').length || 0;
  const rejectedApplications = applications?.filter(a => a.status === 'rejected').length || 0;
  const openComplaints = complaints?.filter(c => c.status === 'open' || c.status === 'in_progress').length || 0;
  const resolvedComplaints = complaints?.filter(c => c.status === 'resolved').length || 0;

  // Calculate recent submissions (last 7 days)
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentApplications = applications?.filter(a => new Date(a.submittedAt) > sevenDaysAgo).length || 0;

  const stats = [
    {
      title: 'Total Applications',
      value: applications?.length || 0,
      subtitle: recentApplications > 0 ? `+${recentApplications} this week` : 'No recent submissions',
      description: 'All time submissions',
      icon: <DescriptionIcon sx={{ fontSize: 40 }} />,
      color: 'primary.main',
    },
    {
      title: 'Pending Review',
      value: pendingApplications + underReviewApplications,
      subtitle: pendingApplications > 0 ? `${pendingApplications} awaiting review` : 'All reviewed',
      description: underReviewApplications > 0 ? `${underReviewApplications} in progress` : 'No active reviews',
      icon: <PendingIcon sx={{ fontSize: 40 }} />,
      color: 'warning.main',
    },
    {
      title: 'Approved',
      value: approvedApplications,
      subtitle: approvedApplications > 0 ? 'Successfully processed' : 'None yet',
      description: rejectedApplications > 0 ? `${rejectedApplications} rejected` : 'No rejections',
      icon: <CheckCircleIcon sx={{ fontSize: 40 }} />,
      color: 'success.main',
    },
    {
      title: 'Active Complaints',
      value: openComplaints,
      subtitle: openComplaints > 0 ? 'Requires attention' : 'All resolved',
      description: resolvedComplaints > 0 ? `${resolvedComplaints} resolved` : 'No complaints filed',
      icon: <ReportProblemIcon sx={{ fontSize: 40 }} />,
      color: 'error.main',
    },
  ];

  return (
    <Box>
      {showTour && tourSteps.length > 0 && (
        <TourGuide steps={tourSteps} onComplete={completeTour} onSkip={skipTour} />
      )}
      
      <Breadcrumbs />
      <Stack spacing={{ xs: 1, sm: 2 }} sx={{ mb: { xs: 3, sm: 4 } }} data-tour="welcome">
        <Typography variant="h4" fontWeight={700}>
          Welcome back, {user?.name?.split(' ')[0] || 'User'}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1rem' }}>
          Here's what's happening with your land applications
        </Typography>
      </Stack>

      {applicationsLoading || complaintsLoading ? (
        <DashboardCardsSkeleton />
      ) : (
      <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }} data-tour="dashboard-cards">
        {stats.map((stat, index) => (
          <Grid key={stat.title} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, sm: 3 },
                height: '100%',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '12px',
                bgcolor: stat.color,
                position: 'relative',
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both`,
                '@keyframes fadeInUp': {
                  from: {
                    opacity: 0,
                    transform: 'translateY(30px)',
                  },
                  to: {
                    opacity: 1,
                    transform: 'translateY(0)',
                  },
                },
                '&:hover': {
                  transform: 'translateY(-12px) scale(1.03) rotate(-0.5deg)',
                  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25)',
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                  '& .card-icon': {
                    transform: 'scale(1.15) rotate(5deg)',
                  },
                  '& .stat-value': {
                    transform: 'scale(1.08)',
                  },
                  '&::before': {
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.05) 100%)',
                  },
                  '&::after': {
                    opacity: 1,
                  },
                },
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%)',
                  pointerEvents: 'none',
                  transition: 'background 0.4s ease',
                },
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  background: 'radial-gradient(circle at top right, rgba(255,255,255,0.15) 0%, transparent 70%)',
                  opacity: 0,
                  transition: 'opacity 0.4s ease',
                  pointerEvents: 'none',
                },
              }}
            >
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Box 
                    className="card-icon"
                    sx={{ 
                      p: 1.5,
                      borderRadius: '10px',
                      bgcolor: 'rgba(255, 255, 255, 0.2)',
                      backdropFilter: 'blur(10px)',
                      display: 'inline-flex',
                      color: 'white',
                      transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <Stack direction="row" alignItems="baseline" spacing={1}>
                    <Typography 
                      className="stat-value"
                      variant="h3" 
                      fontWeight={700}
                      sx={{ 
                        fontSize: { xs: '2rem', sm: '2.5rem' },
                        lineHeight: 1,
                        color: 'white',
                        transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                    >
                      {stat.value}
                    </Typography>
                    {recentApplications > 0 && stat.title === 'Total Applications' && (
                      <TrendingUpIcon sx={{ fontSize: 28, color: 'rgba(255, 255, 255, 0.8)' }} />
                    )}
                  </Stack>
                </Stack>
                <Stack spacing={0.5}>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      color: 'white',
                      fontSize: '0.95rem',
                      fontWeight: 600,
                      letterSpacing: '0.3px',
                    }}
                  >
                    {stat.title}
                  </Typography>
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      color: 'rgba(255, 255, 255, 0.95)',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                    }}
                  >
                    <Box 
                      component="span" 
                      sx={{ 
                        width: 6, 
                        height: 6, 
                        borderRadius: '50%', 
                        bgcolor: 'white',
                      }} 
                    />
                    {stat.subtitle}
                  </Typography>
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      color: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '0.7rem',
                      fontWeight: 400,
                      fontStyle: 'italic',
                    }}
                  >
                    {stat.description}
                  </Typography>
                </Stack>
              </Stack>
            </Paper>
          </Grid>
        ))}
      </Grid>
      )}

      <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ mt: { xs: 3, sm: 4 } }}>
        <Grid size={{ xs: 12, md: 7 }} data-tour="quick-actions">
          <QuickActions />
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: { xs: 2.5, sm: 3.5 },
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '12px',
              height: '100%',
            }}
          >
            <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
              Application Status Distribution
            </Typography>
            {applications && applications.length > 0 ? (
              <PieChart
                series={[
                  {
                    data: [
                      { id: 0, value: pendingApplications, label: 'Pending', color: '#ed6c02' },
                      { id: 1, value: underReviewApplications, label: 'Under Review', color: '#0288d1' },
                      { id: 2, value: approvedApplications, label: 'Approved', color: '#2e7d32' },
                      { id: 3, value: rejectedApplications, label: 'Rejected', color: '#d32f2f' },
                    ].filter(item => item.value > 0),
                    highlightScope: { faded: 'global', highlighted: 'item' },
                    faded: { innerRadius: 30, additionalRadius: -30, color: 'gray' },
                  },
                ]}
                height={200}
                slotProps={{
                  legend: {
                    direction: 'row',
                    position: { vertical: 'bottom', horizontal: 'middle' },
                    padding: 0,
                  },
                }}
              />
            ) : (
              <Stack alignItems="center" justifyContent="center" sx={{ height: 200 }}>
                <Typography variant="body2" color="text.secondary">
                  No data available
                </Typography>
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Stack spacing={{ xs: 2, sm: 3 }} sx={{ mt: { xs: 4, sm: 5 } }} data-tour="recent-applications">
        <Paper 
          elevation={0} 
          sx={{ 
            p: { xs: 2.5, sm: 3.5 },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '12px',
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
            <Typography variant="h6" fontWeight={600}>
              Recent Applications
            </Typography>
            <Typography 
              variant="caption" 
              sx={{ 
                color: 'text.secondary',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                fontWeight: 500,
              }}
            >
              Last 3 submissions
            </Typography>
          </Stack>
          {applications && applications.length > 0 ? (
            <Stack spacing={2}>
              {applications.slice(0, 3).map((app) => (
                <Box
                  key={app.id}
                  sx={{
                    p: 2.5,
                    borderRadius: '10px',
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      borderColor: 'primary.main',
                      boxShadow: '0px 4px 12px rgba(70, 130, 180, 0.1)',
                      transform: 'translateX(4px)',
                    },
                  }}
                >
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 2, sm: 0 }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }}>
                    <Stack spacing={1} sx={{ flex: 1 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="subtitle2" fontWeight={600} color="primary">
                          {app.applicationNumber}
                        </Typography>
                      </Stack>
                      <Typography variant="body2" color="text.primary">
                        {app.parcelLocation}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Box component="span" sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'text.secondary' }} />
                        Submitted {new Date(app.submittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </Typography>
                    </Stack>
                    <Chip
                      label={app.status.replace('_', ' ')}
                      size="small"
                      sx={{
                        bgcolor:
                          app.status === 'approved'
                            ? 'success.main'
                            : app.status === 'rejected'
                            ? 'error.main'
                            : app.status === 'under_review'
                            ? 'info.main'
                            : 'warning.main',
                        color: 'white',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                        minWidth: 100,
                        height: 28,
                        '& .MuiChip-label': {
                          px: 1.5,
                        },
                      }}
                    />
                  </Stack>
                </Box>
              ))}
            </Stack>
          ) : (
            <Stack alignItems="center" justifyContent="center" sx={{ py: 6 }}>
              <DescriptionIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
              <Typography variant="body1" color="text.secondary" fontWeight={500}>
                No applications yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Start by applying for a land title
              </Typography>
            </Stack>
          )}
        </Paper>
      </Stack>
    </Box>
  );
}