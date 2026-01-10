import { Paper, Typography, Grid, Button, Stack, Box } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import DescriptionIcon from '@mui/icons-material/Description';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { USER_ROLES } from '../../utils/constants';

export default function QuickActions() {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);

  const getActions = () => {
    if (!user) return [];

    switch (user.role) {
      case USER_ROLES.CITIZEN:
        return [
          {
            title: 'Apply for Land',
            description: 'Submit new land title application',
            icon: <AddIcon />,
            color: 'primary.main',
            path: '/citizen/apply',
          },
          {
            title: 'Verify Land',
            description: 'Check land ownership status',
            icon: <VerifiedUserIcon />,
            color: 'success.main',
            path: '/citizen/verify',
          },
          {
            title: 'File Complaint',
            description: 'Report an issue or concern',
            icon: <ReportProblemIcon />,
            color: 'error.main',
            path: '/citizen/complaints',
          },
          {
            title: 'View Applications',
            description: 'Track your submissions',
            icon: <DescriptionIcon />,
            color: 'info.main',
            path: '/citizen/applications',
          },
        ];
      case USER_ROLES.OFFICER:
        return [
          {
            title: 'Review Applications',
            description: 'Process pending applications',
            icon: <DescriptionIcon />,
            color: 'primary.main',
            path: '/officer/applications',
          },
          {
            title: 'Handle Disputes',
            description: 'Resolve land disputes',
            icon: <ReportProblemIcon />,
            color: 'warning.main',
            path: '/officer/disputes',
          },
        ];
      default:
        return [];
    }
  };

  const actions = getActions();

  if (actions.length === 0) return null;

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
      <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
        Quick Actions
      </Typography>
      <Grid container spacing={2}>
        {actions.map((action, index) => (
          <Grid key={`action-${index}-${action.title}`} size={{ xs: 12, sm: 6, md: 3 }}>
            <Button
              fullWidth
              onClick={() => navigate(action.path)}
              sx={{
                height: '100%',
                p: 2.5,
                flexDirection: 'column',
                alignItems: 'flex-start',
                textAlign: 'left',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '10px',
                bgcolor: 'background.paper',
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: action.color,
                  bgcolor: 'action.hover',
                  transform: 'translateY(-4px)',
                  boxShadow: 2,
                },
              }}
            >
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '8px',
                  bgcolor: action.color,
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 1.5,
                }}
              >
                {action.icon}
              </Box>
              <Stack spacing={0.5} sx={{ width: '100%' }}>
                <Typography variant="subtitle2" fontWeight={600} color="text.primary">
                  {action.title}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                  {action.description}
                </Typography>
              </Stack>
            </Button>
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
}