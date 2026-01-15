import { Box, Paper, Typography, Stack, TextField, Alert } from '@mui/material';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../api/auth.api';
import Button from '../../components/ui/Button';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const resetPasswordMutation = useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess: () => {
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (!token) {
      setError('Invalid reset token');
      return;
    }

    resetPasswordMutation.mutate({ token, password, confirmPassword });
  };

  if (!token) {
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
            textAlign: 'center',
          }}
        >
          <Alert severity="error">
            Invalid or missing reset token. Please request a new password reset link.
          </Alert>
          <Link
            to="/forgot-password"
            style={{
              display: 'inline-block',
              marginTop: '16px',
              color: '#4682b4',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Request New Link
          </Link>
        </Paper>
      </Box>
    );
  }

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
        {resetPasswordMutation.isSuccess ? (
          <Stack spacing={3} alignItems="center" textAlign="center">
            <CheckCircleIcon sx={{ fontSize: 64, color: 'success.main' }} />
            <Stack spacing={1}>
              <Typography variant="h5" fontWeight={700} color="text.primary">
                Password Reset Successful!
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Your password has been successfully reset. Redirecting to login...
              </Typography>
            </Stack>
          </Stack>
        ) : (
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
                  Reset Password
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Enter your new password
                </Typography>
              </Stack>
            </Stack>

            <form onSubmit={handleSubmit}>
              <Stack spacing={3}>
                {(resetPasswordMutation.isError || error) && (
                  <Alert severity="error">
                    {error ||
                      (resetPasswordMutation.error as Error)?.message ||
                      'Failed to reset password. Please try again.'}
                  </Alert>
                )}

                <TextField
                  label="New Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  fullWidth
                  autoFocus
                  placeholder="Enter new password"
                  helperText="Password must be at least 6 characters"
                />

                <TextField
                  label="Confirm Password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  fullWidth
                  placeholder="Confirm new password"
                />

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={resetPasswordMutation.isPending}
                >
                  {resetPasswordMutation.isPending ? 'Resetting...' : 'Reset Password'}
                </Button>
              </Stack>
            </form>
          </Stack>
        )}
      </Paper>
    </Box>
  );
}