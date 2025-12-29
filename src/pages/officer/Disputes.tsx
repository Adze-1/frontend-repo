import { Box, Typography, Paper, Stack, Chip } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { complaintsApi } from '../../api/complaints.api';
import Loader from '../../components/ui/Loader';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';

export default function Disputes() {
  const { data: complaints, isLoading } = useQuery({
    queryKey: ['all-complaints'],
    queryFn: complaintsApi.getAll,
  });

  if (isLoading) {
    return <Loader />;
  }

  const columns: GridColDef[] = [
    {
      field: 'complaintNumber',
      headerName: 'Complaint Number',
      width: 180,
    },
    {
      field: 'subject',
      headerName: 'Subject',
      width: 200,
      flex: 1,
    },
    {
      field: 'submittedBy',
      headerName: 'Submitted By',
      width: 180,
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 150,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          color={
            params.value === 'resolved' || params.value === 'closed'
              ? 'success'
              : params.value === 'in_progress'
              ? 'info'
              : 'warning'
          }
          sx={{ textTransform: 'capitalize' }}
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
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Disputes & Complaints
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Review and respond to disputes
      </Typography>

      <Paper sx={{ p: 3 }}>
        {complaints && complaints.length > 0 ? (
          <DataGrid
            rows={complaints}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: { pageSize: 10 },
              },
            }}
            pageSizeOptions={[10, 25, 50]}
            disableRowSelectionOnClick
            autoHeight
          />
        ) : (
          <Stack alignItems="center" justifyContent="center" sx={{ minHeight: 200 }}>
            <Typography variant="body1" color="text.secondary">
              No complaints found.
            </Typography>
          </Stack>
        )}
      </Paper>
    </Box>
  );
}