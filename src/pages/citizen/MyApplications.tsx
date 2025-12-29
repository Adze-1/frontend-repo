import { Box, Typography, Paper, Stack, Chip } from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import { useQuery } from '@tanstack/react-query';
import { applicationsApi } from '../../api/applications.api';
import Loader from '../../components/ui/Loader';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';

export default function MyApplications() {
  const { data: applications, isLoading } = useQuery({
    queryKey: ['my-applications'],
    queryFn: applicationsApi.getMyApplications,
  });

  if (isLoading) {
    return <Loader />;
  }

  const columns: GridColDef[] = [
    {
      field: 'applicationNumber',
      headerName: 'Application Number',
      width: 180,
      flex: 1,
    },
    {
      field: 'parcelLocation',
      headerName: 'Location',
      width: 200,
      flex: 1,
    },
    {
      field: 'area',
      headerName: 'Area (sq m)',
      width: 120,
      type: 'number',
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 150,
      renderCell: (params) => (
        <Chip
          label={params.value.replace('_', ' ')}
          size="small"
          sx={{
            bgcolor:
              params.value === 'approved'
                ? 'success.main'
                : params.value === 'rejected'
                ? 'error.main'
                : params.value === 'under_review'
                ? 'info.main'
                : 'warning.main',
            color: 'white',
            fontWeight: 600,
            textTransform: 'capitalize',
            minWidth: 100,
          }}
        />
      ),
    },
    {
      field: 'submittedAt',
      headerName: 'Submitted Date',
      width: 150,
      valueFormatter: (value) => new Date(value).toLocaleDateString(),
    },
  ];

  return (
    <Box>
      <Stack spacing={{ xs: 1, sm: 2 }} sx={{ mb: { xs: 3, sm: 4 } }}>
        <Typography variant="h4" fontWeight={700}>
          My Applications
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1rem' }}>
          View and track your land title applications
        </Typography>
      </Stack>

      <Paper 
        elevation={0} 
        sx={{ 
          p: { xs: 1.5, sm: 2.5, md: 3 }, 
          overflow: 'hidden',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '12px',
        }}
      >
        {applications && applications.length > 0 ? (
          <Box sx={{ width: '100%', overflowX: 'auto' }}>
            <DataGrid
              rows={applications}
              columns={columns}
              initialState={{
                pagination: {
                  paginationModel: { pageSize: 10 },
                },
              }}
              pageSizeOptions={[10, 25, 50]}
              disableRowSelectionOnClick
              autoHeight
              sx={{
                border: 'none',
                '& .MuiDataGrid-cell': {
                  fontSize: { xs: '0.8rem', sm: '0.875rem' },
                  py: 2,
                },
                '& .MuiDataGrid-columnHeaders': {
                  fontSize: { xs: '0.8rem', sm: '0.875rem' },
                  fontWeight: 600,
                  bgcolor: 'grey.50',
                  borderRadius: '8px',
                },
                '& .MuiDataGrid-row': {
                  '&:hover': {
                    bgcolor: 'action.hover',
                    cursor: 'pointer',
                  },
                },
                '& .MuiDataGrid-footerContainer': {
                  borderTop: '1px solid',
                  borderColor: 'divider',
                  mt: 2,
                },
              }}
            />
          </Box>
        ) : (
          <Stack alignItems="center" justifyContent="center" sx={{ py: 8 }}>
            <DescriptionIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.primary" fontWeight={600} gutterBottom>
              No applications found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Start by applying for a land title
            </Typography>
          </Stack>
        )}
      </Paper>
    </Box>
  );
}