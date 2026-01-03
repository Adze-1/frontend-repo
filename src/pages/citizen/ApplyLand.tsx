import { Box, Typography, Paper, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import LandApplicationForm from '../../components/forms/LandApplicationForm';
import Breadcrumbs from '../../components/ui/Breadcrumbs';
import { useToast } from '../../components/ui/Toast';

export default function ApplyLand() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleSuccess = () => {
    showToast('Application submitted successfully! Redirecting...', 'success');
    setTimeout(() => {
      navigate('/citizen/applications');
    }, 2000);
  };

  return (
    <Box>
      <Breadcrumbs />
      <Stack spacing={{ xs: 1, sm: 2 }} sx={{ mb: { xs: 3, sm: 4 } }}>
        <Typography variant="h4" fontWeight={700}>
          Apply for Land Title
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1rem' }}>
          Submit a new land title application for processing
        </Typography>
      </Stack>

      <Paper 
        elevation={0} 
        sx={{ 
          p: { xs: 3, sm: 4, md: 5 }, 
          maxWidth: 720, 
          mx: 'auto',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '12px',
        }}
      >
        <Stack spacing={3}>
          <Stack spacing={1}>
            <Typography variant="h6" fontWeight={600}>
              Application Details
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Please fill in all required information accurately
            </Typography>
          </Stack>
          <LandApplicationForm onSuccess={handleSuccess} />
        </Stack>
      </Paper>
    </Box>
  );
}