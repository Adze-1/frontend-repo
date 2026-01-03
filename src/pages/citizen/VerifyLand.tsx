import { Box, Typography, Paper, TextField, Stack, Alert } from '@mui/material';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { parcelsApi } from '../../api/parcels.api';
import Button from '../../components/ui/Button';
import LandMap from '../../components/maps/LandMap';
import Breadcrumbs from '../../components/ui/Breadcrumbs';
import SearchIcon from '@mui/icons-material/Search';

export default function VerifyLand() {
  const [parcelNumber, setParcelNumber] = useState('');
  const [location, setLocation] = useState('');

  const verifyMutation = useMutation({
    mutationFn: parcelsApi.verify,
  });

  const handleSearch = () => {
    if (!parcelNumber && !location) {
      return;
    }
    verifyMutation.mutate({ parcelNumber, location });
  };

  return (
    <Box>
      <Breadcrumbs />
      <Stack spacing={{ xs: 1, sm: 2 }} sx={{ mb: { xs: 3, sm: 4 } }}>
        <Typography variant="h4" fontWeight="bold" sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
          Verify Land Ownership
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Search and verify land ownership records
        </Typography>
      </Stack>

      <Stack spacing={{ xs: 2, sm: 3 }}>
        <Paper elevation={2} sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack spacing={{ xs: 2, sm: 3 }}>
            <Typography variant="h6" fontWeight="bold" sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>
              Search Criteria
            </Typography>

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField
                label="Parcel Number"
                value={parcelNumber}
                onChange={(e) => setParcelNumber(e.target.value)}
                fullWidth
                placeholder="e.g., P-2024-001"
                size="small"
              />

              <TextField
                label="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                fullWidth
                placeholder="e.g., Yaoundé"
                size="small"
              />

              <Button
                variant="contained"
                onClick={handleSearch}
                disabled={verifyMutation.isPending || (!parcelNumber && !location)}
                startIcon={<SearchIcon />}
                sx={{ minWidth: { xs: '100%', md: 140 }, height: { xs: 48, md: 40 } }}
              >
                Search
              </Button>
            </Stack>

            {verifyMutation.isError && (
              <Alert severity="error">
                Failed to verify land. Please check your search criteria and try again.
              </Alert>
            )}

            {verifyMutation.isSuccess && verifyMutation.data && (
              <Alert severity="success">
                Land parcel found! Details displayed below.
              </Alert>
            )}

            {verifyMutation.isSuccess && !verifyMutation.data && (
              <Alert severity="warning">
                No land parcel found matching your search criteria.
              </Alert>
            )}
          </Stack>
        </Paper>

        {verifyMutation.data && (
          <Paper elevation={2} sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>
              Land Details
            </Typography>
            <Stack spacing={2}>
              <Stack direction="row" spacing={2}>
                <Typography variant="body2" fontWeight="bold">
                  Parcel Number:
                </Typography>
                <Typography variant="body2">{verifyMutation.data.parcelNumber}</Typography>
              </Stack>
              <Stack direction="row" spacing={2}>
                <Typography variant="body2" fontWeight="bold">
                  Location:
                </Typography>
                <Typography variant="body2">{verifyMutation.data.location}</Typography>
              </Stack>
              <Stack direction="row" spacing={2}>
                <Typography variant="body2" fontWeight="bold">
                  Area:
                </Typography>
                <Typography variant="body2">{verifyMutation.data.area} sq m</Typography>
              </Stack>
              <Stack direction="row" spacing={2}>
                <Typography variant="body2" fontWeight="bold">
                  Owner:
                </Typography>
                <Typography variant="body2">{verifyMutation.data.owner}</Typography>
              </Stack>
              <Stack direction="row" spacing={2}>
                <Typography variant="body2" fontWeight="bold">
                  Status:
                </Typography>
                <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                  {verifyMutation.data.status}
                </Typography>
              </Stack>
            </Stack>

            <Box sx={{ mt: 3, height: { xs: 300, sm: 400 }, borderRadius: '8px', overflow: 'hidden' }}>
              <LandMap geoJsonData={verifyMutation.data.coordinates} />
            </Box>
          </Paper>
        )}
      </Stack>
    </Box>
  );
}