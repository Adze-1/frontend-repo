import { TextField, Stack, Alert, MenuItem } from '@mui/material';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { authApi, type AuthResponse } from '../../api/auth.api';
import Button from '../ui/Button';
import { USER_ROLES } from '../../utils/constants';

interface RegisterFormProps {
  onSuccess: (data: AuthResponse) => void;
}

export default function RegisterForm({ onSuccess }: RegisterFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: USER_ROLES.CITIZEN,
  });

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      onSuccess(data);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return;
    }
    registerMutation.mutate(formData);
  };

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack spacing={3}>
        {registerMutation.isError && (
          <Alert severity="error">
            {(registerMutation.error as Error)?.message || 'Registration failed. Please try again.'}
          </Alert>
        )}

        {formData.password !== formData.confirmPassword && formData.confirmPassword && (
          <Alert severity="error">Passwords do not match</Alert>
        )}

        <TextField
          label="Full Name"
          value={formData.name}
          onChange={handleChange('name')}
          required
          fullWidth
        />

        <TextField
          label="Email"
          type="email"
          value={formData.email}
          onChange={handleChange('email')}
          required
          fullWidth
        />

        <TextField
          label="Phone Number"
          type="tel"
          value={formData.phone}
          onChange={handleChange('phone')}
          required
          fullWidth
        />

        <TextField
          label="Role"
          select
          value={formData.role}
          onChange={handleChange('role')}
          required
          fullWidth
        >
          <MenuItem value={USER_ROLES.CITIZEN}>Citizen</MenuItem>
          <MenuItem value={USER_ROLES.OFFICER}>Land Officer</MenuItem>
          <MenuItem value={USER_ROLES.SURVEYOR}>Surveyor</MenuItem>
          <MenuItem value={USER_ROLES.ADMIN}>Admin</MenuItem>
        </TextField>

        <TextField
          label="Password"
          type="password"
          value={formData.password}
          onChange={handleChange('password')}
          required
          fullWidth
        />

        <TextField
          label="Confirm Password"
          type="password"
          value={formData.confirmPassword}
          onChange={handleChange('confirmPassword')}
          required
          fullWidth
        />

        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={registerMutation.isPending || formData.password !== formData.confirmPassword}
        >
          {registerMutation.isPending ? 'Registering...' : 'Register'}
        </Button>
      </Stack>
    </form>
  );
}