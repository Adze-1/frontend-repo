import { Box, Typography, Grid, Paper, Stack } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import DescriptionIcon from '@mui/icons-material/Description';
import MapIcon from '@mui/icons-material/Map';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';

export default function AdminDashboard() {
  const stats = [
    {
      title: 'Total Users',
      value: 156,
      icon: <PeopleIcon sx={{ fontSize: 40 }} />,
      color: 'primary.main',
    },
    {
      title: 'Total Applications',
      value: 428,
      icon: <DescriptionIcon sx={{ fontSize: 40 }} />,
      color: 'success.main',
    },
    {
      title: 'Land Parcels',
      value: 1242,
      icon: <MapIcon sx={{ fontSize: 40 }} />,
      color: 'info.main',
    },
    {
      title: 'Total Complaints',
      value: 23,
      icon: <ReportProblemIcon sx={{ fontSize: 40 }} />,
      color: 'warning.main',
    },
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
    </Box>
  );
}