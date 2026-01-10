import { TextField, Stack, Alert, Typography } from '@mui/material';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationsApi } from '../../api/applications.api';
import Button from '../ui/Button';
import UploadFileIcon from '@mui/icons-material/UploadFile';

interface LandApplicationFormProps {
  onSuccess?: () => void;
}

export default function LandApplicationForm({ onSuccess }: LandApplicationFormProps) {
  const [formData, setFormData] = useState({
    parcelLocation: '',
    area: '',
  });
  const [documents, setDocuments] = useState<File[]>([]);
  const queryClient = useQueryClient();

  const applicationMutation = useMutation({
    mutationFn: applicationsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-applications'] });
      queryClient.invalidateQueries({ queryKey: ['all-applications'] });
      onSuccess?.();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applicationMutation.mutate({
      parcelLocation: formData.parcelLocation,
      area: parseFloat(formData.area),
      documents,
    });
  };

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setDocuments(Array.from(e.target.files));
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack spacing={3}>
        {applicationMutation.isError && (
          <Alert 
            severity="error"
            sx={{
              borderRadius: '10px',
              '& .MuiAlert-icon': {
                fontSize: 24,
              },
            }}
          >
            {(applicationMutation.error as Error)?.message || 'Failed to submit application. Please try again.'}
          </Alert>
        )}

        {applicationMutation.isSuccess && (
          <Alert 
            severity="success"
            sx={{
              borderRadius: '10px',
              '& .MuiAlert-icon': {
                fontSize: 24,
              },
            }}
          >
            Application submitted successfully! You will receive updates via email.
          </Alert>
        )}

        <Stack spacing={1.5}>
          <Typography variant="subtitle2" fontWeight={600} color="text.primary">
            Parcel Location *
          </Typography>
          <TextField
            placeholder="Enter detailed location information"
            value={formData.parcelLocation}
            onChange={handleChange('parcelLocation')}
            required
            fullWidth
            multiline
            rows={3}
            helperText="Include region, division, subdivision, village, and any landmarks"
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: 'background.paper',
              },
            }}
          />
        </Stack>

        <Stack spacing={1.5}>
          <Typography variant="subtitle2" fontWeight={600} color="text.primary">
            Land Area *
          </Typography>
          <TextField
            placeholder="0.00"
            type="number"
            value={formData.area}
            onChange={handleChange('area')}
            required
            fullWidth
            inputProps={{ min: 0, step: 0.01 }}
            helperText="Enter area in square meters"
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: 'background.paper',
              },
            }}
          />
        </Stack>

        <Stack spacing={1.5}>
          <Typography variant="subtitle2" fontWeight={600} color="text.primary">
            Supporting Documents
          </Typography>
          <Button
            component="label"
            variant="outlined"
            startIcon={<UploadFileIcon />}
            fullWidth
            sx={{
              py: 2,
              borderStyle: 'dashed',
              borderWidth: 2,
              '&:hover': {
                borderStyle: 'dashed',
                borderWidth: 2,
                bgcolor: 'action.hover',
              },
            }}
          >
            {documents.length > 0 ? `${documents.length} file(s) selected` : 'Choose Files'}
            <input
              type="file"
              hidden
              multiple
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
            />
          </Button>
          <Typography variant="caption" color="text.secondary">
            Accepted formats: PDF, JPG, JPEG, PNG (Max 10MB per file)
          </Typography>
        </Stack>

        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={applicationMutation.isPending}
          sx={{
            py: 1.5,
            fontSize: '1rem',
            fontWeight: 600,
            mt: 2,
          }}
        >
          {applicationMutation.isPending ? 'Submitting Application...' : 'Submit Application'}
        </Button>
      </Stack>
    </form>
  );
}