import { TextField, Stack, Alert } from '@mui/material';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { complaintsApi } from '../../api/complaints.api';
import Button from '../ui/Button';

interface ComplaintFormProps {
  onSuccess?: () => void;
}

export default function ComplaintForm({ onSuccess }: ComplaintFormProps) {
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    parcelNumber: '',
  });
  const queryClient = useQueryClient();

  const complaintMutation = useMutation({
    mutationFn: complaintsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-complaints'] });
      queryClient.invalidateQueries({ queryKey: ['all-complaints'] });
      onSuccess?.();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    complaintMutation.mutate(formData);
  };

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack spacing={3}>
        {complaintMutation.isError && (
          <Alert severity="error">
            {(complaintMutation.error as Error)?.message || 'Failed to submit complaint. Please try again.'}
          </Alert>
        )}

        {complaintMutation.isSuccess && (
          <Alert severity="success">
            Complaint submitted successfully! We will review it shortly.
          </Alert>
        )}

        <TextField
          label="Subject"
          value={formData.subject}
          onChange={handleChange('subject')}
          required
          fullWidth
        />

        <TextField
          label="Description"
          value={formData.description}
          onChange={handleChange('description')}
          required
          fullWidth
          multiline
          rows={4}
        />

        <TextField
          label="Parcel Number (Optional)"
          value={formData.parcelNumber}
          onChange={handleChange('parcelNumber')}
          fullWidth
          helperText="If your complaint is related to a specific parcel"
        />

        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={complaintMutation.isPending}
        >
          {complaintMutation.isPending ? 'Submitting...' : 'Submit Complaint'}
        </Button>
      </Stack>
    </form>
  );
}