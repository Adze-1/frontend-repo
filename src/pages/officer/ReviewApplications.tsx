import { Box, Typography, Paper, Stack, Chip, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Button as MuiButton } from '@mui/material';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationsApi } from '../../api/applications.api';
import type { Application } from '../../api/applications.api';
import Loader from '../../components/ui/Loader';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { APPLICATION_STATUS } from '../../utils/constants';

export default function ReviewApplications() {
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [comments, setComments] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<'approved' | 'rejected'>('approved');
  const queryClient = useQueryClient();

  const { data: applications, isLoading } = useQuery({
    queryKey: ['all-applications'],
    queryFn: applicationsApi.getAll,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, comments }: { id: string; status: string; comments: string }) =>
      applicationsApi.updateStatus(id, { status: status as typeof APPLICATION_STATUS[keyof typeof APPLICATION_STATUS], comments }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-applications'] });
      setIsDialogOpen(false);
      setSelectedApp(null);
      setComments('');
    },
  });

  const handleAction = (app: Application, action: 'approved' | 'rejected') => {
    setSelectedApp(app);
    setActionType(action);
    setIsDialogOpen(true);
  };

  const handleConfirm = () => {
    if (selectedApp) {
      updateStatusMutation.mutate({
        id: selectedApp.id,
        status: actionType,
        comments,
      });
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  const columns: GridColDef[] = [
    {
      field: 'applicationNumber',
      headerName: 'Application Number',
      width: 180,
    },
    {
      field: 'applicantName',
      headerName: 'Applicant',
      width: 180,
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
          label={params.value}
          size="small"
          color={
            params.value === 'approved'
              ? 'success'
              : params.value === 'rejected'
              ? 'error'
              : params.value === 'under_review'
              ? 'info'
              : 'warning'
          }
          sx={{ textTransform: 'capitalize' }}
        />
      ),
    },
    {
      field: 'submittedAt',
      headerName: 'Submitted',
      width: 150,
      valueFormatter: (value) => new Date(value).toLocaleDateString(),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 240,
      renderCell: (params) => (
        <Stack direction="row" spacing={1}>
          <MuiButton
            size="small"
            variant="contained"
            color="success"
            onClick={() => handleAction(params.row as Application, 'approved')}
            disabled={params.row.status === 'approved' || params.row.status === 'rejected'}
          >
            Approve
          </MuiButton>
          <MuiButton
            size="small"
            variant="contained"
            color="error"
            onClick={() => handleAction(params.row as Application, 'rejected')}
            disabled={params.row.status === 'approved' || params.row.status === 'rejected'}
          >
            Reject
          </MuiButton>
        </Stack>
      ),
    },
  ];

  return (
    <Box>
      <Stack spacing={{ xs: 1, sm: 2 }} sx={{ mb: { xs: 3, sm: 4 } }}>
        <Typography variant="h4" fontWeight="bold" sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
          Review Applications
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Review and process land title applications
        </Typography>
      </Stack>

      <Paper elevation={2} sx={{ p: { xs: 1, sm: 2, md: 3 }, overflow: 'hidden' }}>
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
                '& .MuiDataGrid-cell': {
                  fontSize: { xs: '0.75rem', sm: '0.875rem' },
                },
                '& .MuiDataGrid-columnHeaders': {
                  fontSize: { xs: '0.75rem', sm: '0.875rem' },
                },
              }}
            />
          </Box>
        ) : (
          <Stack alignItems="center" justifyContent="center" sx={{ minHeight: 200 }}>
            <Typography variant="body1" color="text.secondary">
              No applications to review.
            </Typography>
          </Stack>
        )}
      </Paper>

      <Dialog open={isDialogOpen} onClose={() => setIsDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {actionType === 'approved' ? 'Approve Application' : 'Reject Application'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            {selectedApp && (
              <Stack spacing={1}>
                <Typography variant="body2">
                  <strong>Application:</strong> {selectedApp.applicationNumber}
                </Typography>
                <Typography variant="body2">
                  <strong>Applicant:</strong> {selectedApp.applicantName}
                </Typography>
                <Typography variant="body2">
                  <strong>Location:</strong> {selectedApp.parcelLocation}
                </Typography>
              </Stack>
            )}

            <TextField
              label="Comments (Optional)"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              multiline
              rows={4}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <MuiButton onClick={() => setIsDialogOpen(false)}>Cancel</MuiButton>
          <MuiButton
            variant="contained"
            color={actionType === 'approved' ? 'success' : 'error'}
            onClick={handleConfirm}
            disabled={updateStatusMutation.isPending}
          >
            {actionType === 'approved' ? 'Approve' : 'Reject'}
          </MuiButton>
        </DialogActions>
      </Dialog>
    </Box>
  );
}