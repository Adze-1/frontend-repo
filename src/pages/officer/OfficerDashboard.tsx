import { Box, Typography, Grid, Paper, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { applicationsApi } from '../../api/applications.api';
import { complaintsApi } from '../../api/complaints.api';
import Loader from '../../components/ui/Loader';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';

export default function OfficerDashboard() {
  const { data: applications, isLoading: applicationsLoading } = useQuery({
    queryKey: ['all-applications'],
    queryFn: applicationsApi.getAll,
  });

  const { data: complaints, isLoading: complaintsLoading } = useQuery({
    queryKey: ['all-complaints'],
    queryFn: complaintsApi.getAll,
  });

  if (applicationsLoading || complaintsLoading) {
    return <Loader />;
  }

  const pendingApplications = applications?.filter(a => a.status === 'pending' || a.status === 'under_review').length || 0;
  const approvedApplications = applications?.filter(a => a.status === 'approved').length || 0;
  const rejectedApplications = applications?.filter(a => a.status === 'rejected').length || 0;
  const openComplaints = complaints?.filter(c => c.status === 'open').length || 0;

  const stats = [
    {
      title: 'Pending Review',
      value: pendingApplications,
      icon: <PendingActionsIcon sx={{ fontSize: 40 }} />,
      color: 'warning.main',
    },
    {
      title: 'Approved',
      value: approvedApplications,
      icon: <CheckCircleIcon sx={{ fontSize: 40 }} />,
      color: 'success.main',
    },
    {
      title: 'Rejected',
      value: rejectedApplications,
      icon: <CancelIcon sx={{ fontSize: 40 }} />,
      color: 'error.main',
    },
    {
      title: 'Open Disputes',
      value: openComplaints,
      icon: <ReportProblemIcon sx={{ fontSize: 40 }} />,
      color: 'info.main',
    },
  ];

  return (
    <Box>
      <Stack spacing={{ xs: 1, sm: 2 }} sx={{ mb: { xs: 3, sm: 4 } }}>
        <Typography variant="h4" fontWeight="bold" sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
          Officer Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Review and manage land applications
        </Typography>
      </Stack>

      <Grid container spacing={{ xs: 2, sm: 3 }}>
        {stats.map((stat) => (
          <Grid key={stat.title} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Paper
              elevation={2}
              sx={{
                p: { xs: 2, sm: 3 },
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4,
                },
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box sx={{ color: stat.color }}>{stat.icon}</Box>
                <Typography variant="h3" fontWeight="bold">
                  {stat.value}
                </Typography>
              </Stack>
              <Typography variant="subtitle2" color="text.secondary">
                {stat.title}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Paper elevation={2} sx={{ p: { xs: 2, sm: 3 }, mt: { xs: 3, sm: 4 } }}>
        <Typography variant="h6" gutterBottom fontWeight="bold" sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>
          Recent Applications Requiring Review
        </Typography>
        {applications && applications.length > 0 ? (
          <Stack spacing={2} sx={{ mt: 2 }}>
            {applications
              .filter(a => a.status === 'pending' || a.status === 'under_review')
              .slice(0, 5)
              .map((app) => (
                <Box
                  key={app.id}
                  sx={{
                    p: { xs: 1.5, sm: 2 },
                    borderRadius: '8px',
                    bgcolor: 'background.default',
                  }}
                >
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1, sm: 0 }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }}>
                    <Stack>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {app.applicationNumber}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Applicant: {app.applicantName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Location: {app.parcelLocation}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Submitted: {new Date(app.submittedAt).toLocaleDateString()}
                      </Typography>
                    </Stack>
                    <Typography
                      variant="caption"
                      sx={{
                        px: 2,
                        py: 0.5,
                        borderRadius: '16px',
                        bgcolor: 'warning.light',
                        color: 'warning.dark',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                      }}
                    >
                      {app.status}
                    </Typography>
                  </Stack>
                </Box>
              ))}
          </Stack>
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            No pending applications at the moment.
          </Typography>
        )}
      </Paper>
    </Box>
  );
}