import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, Toolbar } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import ProtectedRoute from '../components/common/ProtectedRoute';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import Footer from '../components/common/Footer';
import PageTransition from '../components/ui/PageTransition';
import { USER_ROLES } from '../utils/constants';

// Auth pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';

// Citizen pages
import CitizenDashboard from '../pages/citizen/CitizenDashboard';
import ApplyLand from '../pages/citizen/ApplyLand';
import MyApplications from '../pages/citizen/MyApplications';
import VerifyLand from '../pages/citizen/VerifyLand';
import Complaints from '../pages/citizen/Complaints';

// Officer pages
import OfficerDashboard from '../pages/officer/OfficerDashboard';
import ReviewApplications from '../pages/officer/ReviewApplications';
import Disputes from '../pages/officer/Disputes';

// Surveyor pages
import SurveyorDashboard from '../pages/surveyor/SurveyorDashboard';
import UploadSurvey from '../pages/surveyor/UploadSurvey';

// Admin pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import ManageUsers from '../pages/admin/ManageUsers';
import Reports from '../pages/admin/Reports';

// Other pages
import NotFound from '../pages/NotFound';
import MapDemo from '../pages/MapDemo';

function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', flexDirection: 'column' }}>
      <Navbar />
      <Box sx={{ display: 'flex', flex: 1 }}>
        <Sidebar />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            width: { xs: '100%', md: `calc(100% - 240px)` },
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Toolbar />
          <Box sx={{ flex: 1, px: { xs: 2, sm: 3, md: 4 }, py: { xs: 2, sm: 3 } }}>
            <PageTransition>{children}</PageTransition>
          </Box>
          <Footer />
        </Box>
      </Box>
    </Box>
  );
}

export default function AppRoutes() {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  const getDefaultRoute = () => {
    if (!isAuthenticated || !user) return '/login';
    
    switch (user.role) {
      case USER_ROLES.CITIZEN:
        return '/citizen/dashboard';
      case USER_ROLES.OFFICER:
        return '/officer/dashboard';
      case USER_ROLES.SURVEYOR:
        return '/surveyor/dashboard';
      case USER_ROLES.ADMIN:
        return '/admin/dashboard';
      default:
        return '/login';
    }
  };

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Citizen routes */}
      <Route
        path="/citizen/dashboard"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.CITIZEN]}>
            <DashboardLayout>
              <CitizenDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/citizen/apply"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.CITIZEN]}>
            <DashboardLayout>
              <ApplyLand />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/citizen/applications"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.CITIZEN]}>
            <DashboardLayout>
              <MyApplications />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/citizen/verify"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.CITIZEN]}>
            <DashboardLayout>
              <VerifyLand />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/citizen/complaints"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.CITIZEN]}>
            <DashboardLayout>
              <Complaints />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Officer routes */}
      <Route
        path="/officer/dashboard"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.OFFICER]}>
            <DashboardLayout>
              <OfficerDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/officer/applications"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.OFFICER]}>
            <DashboardLayout>
              <ReviewApplications />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/officer/disputes"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.OFFICER]}>
            <DashboardLayout>
              <Disputes />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Surveyor routes */}
      <Route
        path="/surveyor/dashboard"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.SURVEYOR]}>
            <DashboardLayout>
              <SurveyorDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/surveyor/upload"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.SURVEYOR]}>
            <DashboardLayout>
              <UploadSurvey />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
            <DashboardLayout>
              <AdminDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
            <DashboardLayout>
              <ManageUsers />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
            <DashboardLayout>
              <Reports />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Map Demo Route (accessible to all authenticated users) */}
      <Route
        path="/map-demo"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.CITIZEN, USER_ROLES.OFFICER, USER_ROLES.SURVEYOR, USER_ROLES.ADMIN]}>
            <DashboardLayout>
              <MapDemo />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Default and 404 routes */}
      <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />
      <Route path="/unauthorized" element={<NotFound />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}