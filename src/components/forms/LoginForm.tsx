import { TextField, Stack, Alert, Box } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { authApi, type AuthResponse } from '../../api/auth.api';
import Button from '../ui/Button';

interface LoginFormProps {
  onSuccess: (data: AuthResponse) => void;
}

export default function LoginForm({ onSuccess }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      onSuccess(data);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack spacing={3}>
        {loginMutation.isError && (
          <Alert severity="error">
            {(loginMutation.error as Error)?.message || 'Login failed. Please check your credentials.'}
          </Alert>
        )}

        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          fullWidth
          autoFocus
        />

        <Box>
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            fullWidth
          />
          <Box sx={{ mt: 1, textAlign: 'right' }}>
            <Link
              to="/forgot-password"
              style={{
                color: '#4682b4',
                fontSize: '0.875rem',
                fontWeight: 500,
                textDecoration: 'none',
              }}
            >
              Forgot Password?
            </Link>
          </Box>
        </Box>

        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending ? 'Logging in...' : 'Login'}
        </Button>
      </Stack>
    </form>
  );
}