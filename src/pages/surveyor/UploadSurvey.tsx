import { Box, Typography, Paper, TextField, Stack, Alert } from '@mui/material';
import { useState } from 'react';
import Button from '../../components/ui/Button';
import UploadFileIcon from '@mui/icons-material/UploadFile';

export default function UploadSurvey() {
  const [parcelId, setParcelId] = useState('');
  const [geoJsonFile, setGeoJsonFile] = useState<File | null>(null);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setGeoJsonFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would upload the GeoJSON file
    console.log('Uploading survey for parcel:', parcelId);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Upload Survey Data
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Upload GIS boundary data for land parcels
      </Typography>

      <Paper sx={{ p: 4, maxWidth: 600 }}>
        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            {success && (
              <Alert severity="success">
                Survey data uploaded successfully!
              </Alert>
            )}

            <TextField
              label="Parcel ID"
              value={parcelId}
              onChange={(e) => setParcelId(e.target.value)}
              required
              fullWidth
              helperText="Enter the parcel ID for which you're uploading survey data"
            />

            <Stack spacing={1}>
              <Typography variant="subtitle2">Upload GeoJSON File</Typography>
              <Button
                component="label"
                variant="outlined"
                startIcon={<UploadFileIcon />}
                fullWidth
              >
                Choose GeoJSON File
                <input
                  type="file"
                  hidden
                  accept=".json,.geojson"
                  onChange={handleFileChange}
                />
              </Button>
              {geoJsonFile && (
                <Typography variant="caption" color="text.secondary">
                  Selected: {geoJsonFile.name}
                </Typography>
              )}
            </Stack>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={!parcelId || !geoJsonFile}
            >
              Upload Survey Data
            </Button>
          </Stack>
        </form>
      </Paper>
    </Box>
  );
}