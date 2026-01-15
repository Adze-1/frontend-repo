import { Box, Typography, Paper, Chip, Stack } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import { usersApi } from '../../api/users.api';
import Loader from '../../components/ui/Loader';
import PeopleIcon from '@mui/icons-material/People';

export default function ManageUsers() {
  const { data: users, isLoading } = useQuery({
    queryKey: ['all-users'],
    queryFn: usersApi.getAll,
  });

  if (isLoading) {
    return <Loader />;
  }
  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Name',
      width: 200,
      flex: 1,
    },
    {
      field: 'email',
      headerName: 'Email',
      width: 250,
      flex: 1,
    },
    {
      field: 'role',
      headerName: 'Role',
      width: 150,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          color="primary"
          sx={{ textTransform: 'capitalize' }}
        />
      ),
    },
    {
      field: 'createdAt',
      headerName: 'Registered',
      width: 150,
      valueFormatter: (value) => new Date(value).toLocaleDateString(),
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Manage Users
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        View and manage system users
      </Typography>

      <Paper sx={{ p: 3 }}>
        {users && users.length > 0 ? (
        <DataGrid
          rows={users}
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
          <Stack alignItems="center" justifyContent="center" sx={{ py: 8 }}>
            <PeopleIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.primary" fontWeight={600} gutterBottom>
              No users found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Users will appear here once registered
            </Typography>
          </Stack>
        )}
      </Paper>
    </Box>
  );
}