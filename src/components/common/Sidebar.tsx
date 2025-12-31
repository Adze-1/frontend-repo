import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Toolbar, Box, Typography, Stack } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import DescriptionIcon from '@mui/icons-material/Description';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import PeopleIcon from '@mui/icons-material/People';
import AssessmentIcon from '@mui/icons-material/Assessment';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import RateReviewIcon from '@mui/icons-material/RateReview';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { USER_ROLES } from '../../utils/constants';

const drawerWidth = 240;

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);

  const getMenuItems = () => {
    if (!user) return [];

    switch (user.role) {
      case USER_ROLES.CITIZEN:
        return [
          { text: 'Dashboard', icon: <DashboardIcon />, path: '/citizen/dashboard' },
          { text: 'Apply for Land', icon: <DescriptionIcon />, path: '/citizen/apply' },
          { text: 'My Applications', icon: <DescriptionIcon />, path: '/citizen/applications' },
          { text: 'Verify Land', icon: <VerifiedUserIcon />, path: '/citizen/verify' },
          { text: 'Complaints', icon: <ReportProblemIcon />, path: '/citizen/complaints' },
        ];
      case USER_ROLES.OFFICER:
        return [
          { text: 'Dashboard', icon: <DashboardIcon />, path: '/officer/dashboard' },
          { text: 'Review Applications', icon: <RateReviewIcon />, path: '/officer/applications' },
          { text: 'Disputes', icon: <ReportProblemIcon />, path: '/officer/disputes' },
        ];
      case USER_ROLES.SURVEYOR:
        return [
          { text: 'Dashboard', icon: <DashboardIcon />, path: '/surveyor/dashboard' },
          { text: 'Upload Survey', icon: <UploadFileIcon />, path: '/surveyor/upload' },
        ];
      case USER_ROLES.ADMIN:
        return [
          { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin/dashboard' },
          { text: 'Manage Users', icon: <PeopleIcon />, path: '/admin/users' },
          { text: 'Reports', icon: <AssessmentIcon />, path: '/admin/reports' },
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <Drawer
      variant="permanent"
      sx={{
        display: { xs: 'none', md: 'block' },
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          bgcolor: 'secondary.main',
          borderRight: 'none',
        },
      }}
    >
      <Toolbar sx={{ borderBottom: '1px solid', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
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
          <Typography variant="h6" sx={{ fontWeight: 600, color: 'white' }}>
            DLMS
          </Typography>
        </Stack>
      </Toolbar>
      <List sx={{ px: 1.5, py: 2 }}>
        {menuItems.map((item) => (
          <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => navigate(item.path)}
              sx={{
                borderRadius: '8px',
                transition: 'all 0.2s ease',
                color: 'rgba(255, 255, 255, 0.85)',
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: 'white',
                  '&:hover': {
                    bgcolor: 'primary.dark',
                  },
                  '& .MuiListItemIcon-root': {
                    color: 'white',
                  },
                },
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.08)',
                  color: 'white',
                },
                '& .MuiListItemIcon-root': {
                  color: location.pathname === item.path ? 'white' : 'rgba(255, 255, 255, 0.7)',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.text}
                primaryTypographyProps={{
                  fontSize: '0.9rem',
                  fontWeight: location.pathname === item.path ? 600 : 400,
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
}