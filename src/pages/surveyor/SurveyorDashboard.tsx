import { Box, Typography, Paper, Stack } from '@mui/material';
import MapIcon from '@mui/icons-material/Map';

export default function SurveyorDashboard() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Surveyor Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Manage land surveys and GIS data
      </Typography>

      <Paper sx={{ p: 4 }}>
        <Stack spacing={3} alignItems="center" justifyContent="center" sx={{ minHeight: 300 }}>
          <MapIcon sx={{ fontSize: 60, color: 'primary.main' }} />
          <Typography variant="h6" textAlign="center">
            Welcome to the Surveyor Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Use the "Upload Survey" section to upload GIS boundary data for land parcels.
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}