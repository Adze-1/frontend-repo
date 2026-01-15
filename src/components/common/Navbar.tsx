import { AppBar, Toolbar, Typography, IconButton, Badge, Menu, MenuItem, Stack, Avatar, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Box, useMediaQuery, useTheme, Chip, Divider } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import DescriptionIcon from '@mui/icons-material/Description';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import PeopleIcon from '@mui/icons-material/People';
import AssessmentIcon from '@mui/icons-material/Assessment';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import RateReviewIcon from '@mui/icons-material/RateReview';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { logout } from '../../store/auth.store';
import { markAsRead, markAllAsRead } from '../../store/user.store';
import { notificationsApi } from '../../api/notifications.api';
import type { RootState } from '../../store';
import { USER_ROLES } from '../../utils/constants';

export default function Navbar() {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notifAnchorEl, setNotifAnchorEl] = useState<null | HTMLElement>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user } = useSelector((state: RootState) => state.auth);
  const { unreadCount, notifications } = useSelector((state: RootState) => state.user);

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleNotifMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotifAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setNotifAnchorEl(null);
  };

  const queryClient = useQueryClient();

  const markAsReadMutation = useMutation({
    mutationFn: notificationsApi.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: notificationsApi.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleNotificationClick = (notifId: string, isRead: boolean) => {
    if (!isRead) {
      markAsReadMutation.mutate(notifId);
      dispatch(markAsRead(notifId));
    }
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
    dispatch(markAllAsRead());
  };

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

  const mobileDrawer = (
    <Box sx={{ width: 280 }}>
      <Toolbar sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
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
          <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
            DLMS
          </Typography>
        </Stack>
      </Toolbar>
      <List sx={{ px: 1, py: 2 }}>
        {menuItems.map((item) => (
          <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => {
                navigate(item.path);
                setMobileDrawerOpen(false);
              }}
              sx={{
                borderRadius: '8px',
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
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.text}
                primaryTypographyProps={{
                  fontWeight: location.pathname === item.path ? 600 : 400,
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar 
        position="fixed" 
        sx={{ 
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: 'primary.main',
          backgroundImage: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0) 100%)',
        }}
      >
        <Toolbar sx={{ minHeight: { xs: 64, sm: 70 } }}>
          {isMobile && (
            <IconButton
              color="inherit"
              edge="start"
              onClick={() => setMobileDrawerOpen(true)}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          
          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ flexGrow: 1 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '8px',
                bgcolor: 'rgba(255, 255, 255, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '1.25rem',
                color: 'white',
              }}
            >
              DL
            </Box>
            <Box>
              <Typography 
                variant="h6" 
                component="div" 
                sx={{ 
                  display: { xs: 'none', sm: 'block' },
                  fontSize: { sm: '1.05rem', md: '1.15rem' },
                  fontWeight: 600,
                  lineHeight: 1,
                }}
              >
                Digital Land Management System
              </Typography>
              <Typography 
                variant="h6" 
                component="div" 
                sx={{ 
                  display: { xs: 'block', sm: 'none' },
                  fontWeight: 600,
                }}
              >
                DLMS
              </Typography>
              <Typography 
                variant="caption" 
                sx={{ 
                  display: { xs: 'none', md: 'block' },
                  opacity: 0.9,
                  fontSize: '0.7rem',
                }}
              >
                Government of Cameroon
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={{ xs: 1, sm: 2 }} alignItems="center">
            <IconButton 
              color="inherit" 
              onClick={handleNotifMenuOpen}
              data-tour="notifications"
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.1)',
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.2)',
                },
              }}
            >
              <Badge badgeContent={unreadCount} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>

            <IconButton 
              color="inherit" 
              onClick={handleProfileMenuOpen}
              data-tour="profile-menu"
              sx={{ p: 0.5 }}
            >
              <Avatar 
                sx={{ 
                  width: 38, 
                  height: 38, 
                  bgcolor: 'secondary.main',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  fontWeight: 600,
                }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </Avatar>
            </IconButton>
          </Stack>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{
            sx: {
              mt: 1.5,
              minWidth: 220,
              borderRadius: '12px',
              boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.12)',
            },
          }}
        >
          <MenuItem disabled sx={{ opacity: 1, cursor: 'default' }}>
            <Stack spacing={0.5} sx={{ py: 1 }}>
              <Typography variant="subtitle2" fontWeight={600}>
                {user?.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.email}
              </Typography>
              <Chip 
                label={user?.role} 
                size="small" 
                color="primary" 
                sx={{ 
                  mt: 0.5, 
                  height: 20, 
                  fontSize: '0.7rem',
                  textTransform: 'capitalize',
                }} 
              />
            </Stack>
          </MenuItem>
          <Divider sx={{ my: 1 }} />
          <MenuItem 
            onClick={handleLogout}
            sx={{ 
              color: 'error.main',
            }}
          >
            <LogoutIcon sx={{ mr: 1.5 }} fontSize="small" />
            Logout
          </MenuItem>
        </Menu>

        <Menu
          anchorEl={notifAnchorEl}
          open={Boolean(notifAnchorEl)}
          onClose={handleMenuClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{ 
            sx: { 
              mt: 1.5,
              maxHeight: 400, 
              width: 360,
              borderRadius: '12px',
              boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.12)',
            } 
          }}
        >
          <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="subtitle1" fontWeight={600}>
              Notifications
            </Typography>
            {notifications.length > 0 && unreadCount > 0 && (
              <Typography
                variant="caption"
                sx={{ color: 'primary.main', cursor: 'pointer', fontWeight: 600 }}
                onClick={handleMarkAllAsRead}
              >
                Mark all as read
              </Typography>
            )}
          </Box>
          {notifications.length === 0 ? (
            <MenuItem disabled sx={{ py: 4, justifyContent: 'center' }}>
              <Stack alignItems="center" spacing={1}>
                <NotificationsIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
                <Typography variant="body2" color="text.secondary">
                  No notifications
                </Typography>
              </Stack>
            </MenuItem>
          ) : (
            notifications.slice(0, 5).map((notif) => (
              <MenuItem 
                key={notif.id} 
                onClick={() => {
                  handleNotificationClick(notif.id, notif.read);
                  handleMenuClose();
                }}
                sx={{
                  py: 1.5,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  bgcolor: notif.read ? 'transparent' : 'action.hover',
                  '&:last-child': {
                    borderBottom: 'none',
                  },
                  '&:hover': {
                    bgcolor: notif.read ? 'action.hover' : 'action.selected',
                  },
                }}
              >
                <Stack direction="row" spacing={1} sx={{ width: '100%', alignItems: 'flex-start' }}>
                  {!notif.read && (
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: 'primary.main',
                        mt: 0.5,
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <Stack spacing={0.5} sx={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight={notif.read ? 400 : 600}>
                      {notif.message}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(notif.timestamp).toLocaleString()}
                    </Typography>
                  </Stack>
                </Stack>
              </MenuItem>
            ))
          )}
        </Menu>
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="left"
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        ModalProps={{
          keepMounted: true, // Better mobile performance
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 280 },
        }}
      >
        {mobileDrawer}
      </Drawer>
    </>
  );
}