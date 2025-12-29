import { Box, Paper, Typography, Stack } from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import LoginForm from '../../components/forms/LoginForm';
import { setCredentials } from '../../store/auth.store';
import type { User } from '../../utils/auth';

export default function Login() {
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
        background: 'linear-gradient(135deg, #4682b4 0%, #2F4F4F 100%)',
        py: { xs: 2, sm: 4 },
        px: 2,
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.05\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          opacity: 0.3,
        },
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: 4, sm: 5 },
          maxWidth: 480,
          width: '100%',
          borderRadius: '16px',
          bgcolor: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0px 24px 48px rgba(0, 0, 0, 0.2)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Stack spacing={4}>
          <Stack spacing={2} alignItems="center" textAlign="center">
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: '16px',
                bgcolor: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '1.75rem',
                color: 'white',
                boxShadow: '0px 8px 16px rgba(70, 130, 180, 0.3)',
              }}
            >
              DL
            </Box>
            <Stack spacing={0.5}>
              <Typography variant="h4" component="h1" fontWeight={700} color="text.primary">
                Welcome Back
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Digital Land Management System
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                Government of Cameroon
              </Typography>
            </Stack>
          </Stack>

          <LoginForm onSuccess={handleSuccess} />

          <Typography variant="body2" textAlign="center" color="text.secondary">
            Don't have an account?{' '}
            <Link 
              to="/register" 
              style={{ 
                color: '#4682b4', 
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Register here
            </Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}