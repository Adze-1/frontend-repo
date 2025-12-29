import { TextField, Stack, Alert } from '@mui/material';
import { useState } from 'react';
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

        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          fullWidth
        />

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