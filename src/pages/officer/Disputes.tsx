import { Box, Typography, Paper, Stack, Chip, IconButton, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, Button as MuiButton, Divider } from '@mui/material';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { complaintsApi, type Complaint } from '../../api/complaints.api';
import Loader from '../../components/ui/Loader';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import VisibilityIcon from '@mui/icons-material/Visibility';

export default function Disputes() {
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: complaints, isLoading } = useQuery({
    queryKey: ['all-complaints'],
    queryFn: complaintsApi.getAll,
  });

  const handleOpenComplaint = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setIsDialogOpen(true);
  };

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
    {
      field: 'actions',
      headerName: 'Actions',
      width: 100,
      sortable: false,
      renderCell: (params) => (
        <Tooltip title="Open Complaint">
          <IconButton
            size="small"
            onClick={() => handleOpenComplaint(params.row as Complaint)}
            sx={{ color: 'primary.main' }}
          >
            <VisibilityIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ),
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

      <Dialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '12px' },
        }}
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight={600}>
            Complaint Details
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {selectedComplaint?.complaintNumber}
          </Typography>
        </DialogTitle>
        <DialogContent>
          {selectedComplaint && (
            <Stack spacing={3}>
              <Stack spacing={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                  Subject
                </Typography>
                <Typography variant="body1">{selectedComplaint.subject}</Typography>
              </Stack>

              <Divider />

              <Stack spacing={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                  Description
                </Typography>
                <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Typography variant="body2">{selectedComplaint.description}</Typography>
                </Paper>
              </Stack>

              {selectedComplaint.parcelNumber && (
                <Stack spacing={1}>
                  <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                    Parcel Number
                  </Typography>
                  <Typography variant="body1">{selectedComplaint.parcelNumber}</Typography>
                </Stack>
              )}

              <Stack spacing={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                  Status
                </Typography>
                <Box>
                  <Chip
                    label={selectedComplaint.status.replace('_', ' ')}
                    size="small"
                    color={
                      selectedComplaint.status === 'resolved' || selectedComplaint.status === 'closed'
                        ? 'success'
                        : selectedComplaint.status === 'in_progress'
                        ? 'info'
                        : 'warning'
                    }
                    sx={{ textTransform: 'capitalize' }}
                  />
                </Box>
              </Stack>

              <Stack spacing={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                  Submitted By
                </Typography>
                <Typography variant="body1">{selectedComplaint.submittedBy}</Typography>
              </Stack>

              <Stack spacing={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                  Submitted Date
                </Typography>
                <Typography variant="body1">
                  {new Date(selectedComplaint.submittedAt).toLocaleString()}
                </Typography>
              </Stack>

              {selectedComplaint.response && (
                <>
                  <Divider />
                  <Stack spacing={1}>
                    <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                      Response
                    </Typography>
                    <Paper sx={{ p: 2, bgcolor: 'success.50', border: '1px solid', borderColor: 'success.200' }}>
                      <Typography variant="body2">{selectedComplaint.response}</Typography>
                    </Paper>
                  </Stack>

                  {selectedComplaint.respondedBy && (
                    <Stack spacing={1}>
                      <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                        Responded By
                      </Typography>
                      <Typography variant="body1">{selectedComplaint.respondedBy}</Typography>
                    </Stack>
                  )}

                  {selectedComplaint.respondedAt && (
                    <Stack spacing={1}>
                      <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                        Response Date
                      </Typography>
                      <Typography variant="body1">
                        {new Date(selectedComplaint.respondedAt).toLocaleString()}
                      </Typography>
                    </Stack>
                  )}
                </>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <MuiButton onClick={() => setIsDialogOpen(false)}>Close</MuiButton>
        </DialogActions>
      </Dialog>
    </Box>
  );
}