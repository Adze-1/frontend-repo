import { Box, Typography, Stack } from '@mui/material';

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: { xs: 2, sm: 3, md: 4 },
        mt: 'auto',
        width: '100%',
        backgroundColor: 'grey.100',
        borderTop: '1px solid',
        borderColor: 'grey.300',
      }}
    >
      <Stack spacing={2} alignItems="center">
        <Stack direction="row" spacing={2} alignItems="center">
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: '6px',
              bgcolor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              fontSize: '1rem',
              color: 'white',
            }}
          >
            DL
          </Box>
          <Typography variant="subtitle2" fontWeight={600} color="text.primary">
            Digital Land Management System
          </Typography>
        </Stack>
        <Typography variant="body2" color="text.secondary" textAlign="center">
          © {new Date().getFullYear()} Government of Cameroon. All rights reserved.
        </Typography>
        <Typography variant="caption" color="text.secondary" textAlign="center">
          Powered by Ministry of Lands & Survey
        </Typography>
      </Stack>
    </Box>
  );
}