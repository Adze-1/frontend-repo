import { Box, Typography, Paper, Stack, Chip, IconButton, Tooltip } from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DownloadIcon from '@mui/icons-material/Download';
import { useQuery } from '@tanstack/react-query';
import { applicationsApi } from '../../api/applications.api';
import { TableSkeleton } from '../../components/ui/SkeletonLoader';
import Breadcrumbs from '../../components/ui/Breadcrumbs';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { useState } from 'react';
import StatusTimeline from '../../components/ui/StatusTimeline';
import { Dialog, DialogContent, DialogTitle } from '@mui/material';

export default function MyApplications() {
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const { data: applications, isLoading } = useQuery({
    queryKey: ['my-applications'],
    queryFn: applicationsApi.getMyApplications,
  });

  const handleViewDetails = (app: any) => {
    setSelectedApp(app);
  };

  const handleDownload = (app: any) => {
    if (!app.documents || app.documents.length === 0) {
      alert('No documents available for download');
      return;
    }

    // Download all documents
    app.documents.forEach((doc: string, index: number) => {
      const link = document.createElement('a');
      link.href = `${import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:3000'}/uploads/${doc}`;
      link.download = `${app.applicationNumber}_document_${index + 1}`;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  };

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
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="View Details">
            <IconButton 
              size="small" 
              onClick={() => handleViewDetails(params.row)}
              sx={{ color: 'primary.main' }}
            >
              <VisibilityIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Download Documents">
            <IconButton 
              size="small" 
              onClick={() => handleDownload(params.row)}
              sx={{ color: 'success.main' }}
            >
              <DownloadIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      ),
    },
  ];

  return (
    <Box>
      <Breadcrumbs />
      <Stack spacing={{ xs: 1, sm: 2 }} sx={{ mb: { xs: 3, sm: 4 } }}>
        <Typography variant="h4" fontWeight={700}>
          My Applications
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1rem' }}>
          View and track your land title applications
        </Typography>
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
      )}

      <Dialog
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '12px' },
        }}
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight={600}>
            Application Details
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {selectedApp?.applicationNumber}
          </Typography>
        </DialogTitle>
        <DialogContent>
          {selectedApp && (
            <Stack spacing={3}>
              <Stack spacing={1}>
                <Typography variant="subtitle2" color="text.secondary">
                  Location
                </Typography>
                <Typography variant="body1">{selectedApp.parcelLocation}</Typography>
              </Stack>
              <Stack spacing={1}>
                <Typography variant="subtitle2" color="text.secondary">
                  Area
                </Typography>
                <Typography variant="body1">{selectedApp.area} sq m</Typography>
              </Stack>
              <StatusTimeline 
                currentStatus={selectedApp.status}
                submittedAt={selectedApp.submittedAt}
                reviewedAt={selectedApp.reviewedAt}
              />
              {selectedApp.comments && (
                <Stack spacing={1}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Comments
                  </Typography>
                  <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                    <Typography variant="body2">{selectedApp.comments}</Typography>
                  </Paper>
                </Stack>
              )}
            </Stack>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}