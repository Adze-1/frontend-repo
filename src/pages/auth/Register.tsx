import { Box, Paper, Typography, Stack } from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import RegisterForm from '../../components/forms/RegisterForm';
import { setCredentials } from '../../store/auth.store';
import type { User } from '../../utils/auth';

export default function Register() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSuccess = (data: { user: User; token: string }) => {
    dispatch(setCredentials(data));
    
    // Navigate based on user role
    switch (data.user.role) {
      case 'citizen':
        navigate('/citizen/dashboard');
        break;
      case 'officer':
        navigate('/officer/dashboard');
        break;
      case 'surveyor':
        navigate('/surveyor/dashboard');
        break;
      case 'admin':
        navigate('/admin/dashboard');
        break;
      default:
        navigate('/');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        py: { xs: 2, sm: 4 },
        px: 2,
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: { xs: 3, sm: 4 },
          maxWidth: 450,
          width: '100%',
        }}
      >
        <Stack spacing={{ xs: 2, sm: 3 }}>
          <Stack spacing={{ xs: 0.5, sm: 1 }} textAlign="center">
            <Typography variant="h4" component="h1" fontWeight="bold" sx={{ fontSize: { xs: '1.75rem', sm: '2rem' } }}>
              Register
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
              Create your DLAMS account
            </Typography>
          </Stack>

          <RegisterForm onSuccess={handleSuccess} />

          <Typography variant="body2" textAlign="center" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'inherit', fontWeight: 500 }}>
              Login here
            </Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}