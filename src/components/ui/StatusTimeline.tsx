import { Box, Typography, Stack, Paper } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import type { ApplicationStatus } from '../../utils/constants';

interface TimelineStep {
  label: string;
  status: 'completed' | 'current' | 'pending';
  date?: string;
}

interface StatusTimelineProps {
  currentStatus: ApplicationStatus;
  submittedAt?: string;
  reviewedAt?: string;
}

export default function StatusTimeline({ currentStatus, submittedAt, reviewedAt }: StatusTimelineProps) {
  const getSteps = (): TimelineStep[] => {
    const steps: TimelineStep[] = [
      {
        label: 'Submitted',
        status: 'completed',
        date: submittedAt,
      },
      {
        label: 'Under Review',
        status: currentStatus === 'under_review' ? 'current' : currentStatus === 'pending' ? 'pending' : 'completed',
      },
      {
        label: currentStatus === 'approved' ? 'Approved' : currentStatus === 'rejected' ? 'Rejected' : 'Decision',
        status: currentStatus === 'approved' || currentStatus === 'rejected' ? 'completed' : 'pending',
        date: currentStatus === 'approved' || currentStatus === 'rejected' ? reviewedAt : undefined,
      },
    ];
    return steps;
  };

  const steps = getSteps();

  return (
    <Paper 
      elevation={0} 
      sx={{ 
        p: { xs: 2.5, sm: 3 },
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '12px',
      }}
    >
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 3 }}>
        Application Status
      </Typography>
      <Stack spacing={3}>
        {steps.map((step, index) => (
          <Box key={step.label} sx={{ display: 'flex', gap: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {step.status === 'completed' ? (
                <CheckCircleIcon sx={{ color: 'success.main', fontSize: 28 }} />
              ) : step.status === 'current' ? (
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    border: '3px solid',
                    borderColor: 'primary.main',
                    bgcolor: 'background.paper',
                  }}
                />
              ) : (
                <RadioButtonUncheckedIcon sx={{ color: 'text.disabled', fontSize: 28 }} />
              )}
              {index < steps.length - 1 && (
                <Box
                  sx={{
                    width: 2,
                    height: 40,
                    bgcolor: step.status === 'completed' ? 'success.main' : 'divider',
                    my: 0.5,
                  }}
                />
              )}
            </Box>
            <Stack spacing={0.5} sx={{ flex: 1, pb: index < steps.length - 1 ? 2 : 0 }}>
              <Typography
                variant="body2"
                fontWeight={step.status === 'current' ? 600 : 500}
                color={step.status === 'pending' ? 'text.secondary' : 'text.primary'}
              >
                {step.label}
              </Typography>
              {step.date && (
                <Typography variant="caption" color="text.secondary">
                  {new Date(step.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </Typography>
              )}
            </Stack>
          </Box>
        ))}
      </Stack>
    </Paper>
  );
}