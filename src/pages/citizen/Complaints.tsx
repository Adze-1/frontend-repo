import { Box, Typography, Paper, Stack, Button as MuiButton, Chip } from '@mui/material';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { complaintsApi } from '../../api/complaints.api';
import { TableSkeleton } from '../../components/ui/SkeletonLoader';
import Breadcrumbs from '../../components/ui/Breadcrumbs';
import Modal from '../../components/ui/Modal';
import ComplaintForm from '../../components/forms/ComplaintForm';
import AddIcon from '@mui/icons-material/Add';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';

export default function Complaints() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: complaints, isLoading } = useQuery({
    queryKey: ['my-complaints'],
    queryFn: complaintsApi.getMyComplaints,
  });

  const columns: GridColDef[] = [
    {
      field: 'complaintNumber',
      headerName: 'Complaint Number',
      width: 180,
      flex: 1,
    },
    {
      field: 'subject',
      headerName: 'Subject',
      width: 200,
      flex: 1,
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
              params.value === 'resolved' || params.value === 'closed'
                ? 'success.main'
                : params.value === 'in_progress'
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
      <Breadcrumbs />
      <Stack 
        direction={{ xs: 'column', sm: 'row' }} 
        spacing={{ xs: 2, sm: 0 }}
        justifyContent="space-between" 
        alignItems={{ xs: 'stretch', sm: 'center' }} 
        sx={{ mb: { xs: 3, sm: 4 } }}
      >
        <Stack spacing={{ xs: 1, sm: 0.5 }}>
          <Typography variant="h4" fontWeight={700}>
            Complaints & Disputes
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1rem' }}>
            Submit and track your complaints
          </Typography>
        </Stack>
        <MuiButton
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setIsModalOpen(true)}
          sx={{ 
            minWidth: { xs: '100%', sm: 'auto' },
            whiteSpace: 'nowrap',
            py: 1.25,
            px: 3,
            fontWeight: 600,
          }}
        >
          New Complaint
        </MuiButton>
      </Stack>

      {isLoading ? (
        <TableSkeleton />
      ) : (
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
        {complaints && complaints.length > 0 ? (
          <Box sx={{ width: '100%', overflowX: 'auto' }}>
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
            <ReportProblemIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.primary" fontWeight={600} gutterBottom>
              No complaints found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Click "New Complaint" to submit one
            </Typography>
          </Stack>
        )}
      </Paper>
      )}

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Submit New Complaint"
        maxWidth={600}
      >
        <ComplaintForm
          onSuccess={() => {
            setIsModalOpen(false);
          }}
        />
      </Modal>
    </Box>
  );
}