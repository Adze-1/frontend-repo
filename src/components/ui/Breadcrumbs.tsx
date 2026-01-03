import { Breadcrumbs as MuiBreadcrumbs, Link, Typography, Box } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeIcon from '@mui/icons-material/Home';
import { useLocation, useNavigate } from 'react-router-dom';

export default function Breadcrumbs() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const pathnames = location.pathname.split('/').filter((x) => x);
  
  if (pathnames.length === 0) return null;

  const formatBreadcrumb = (path: string) => {
    return path
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <Box sx={{ mb: 2 }}>
      <MuiBreadcrumbs 
        separator={<NavigateNextIcon fontSize="small" />}
        sx={{
          '& .MuiBreadcrumbs-separator': {
            mx: 0.5,
          },
        }}
      >
        <Link
          underline="hover"
          sx={{ 
            display: 'flex', 
            alignItems: 'center',
            color: 'text.secondary',
            cursor: 'pointer',
            fontSize: '0.875rem',
            '&:hover': {
              color: 'primary.main',
            },
          }}
          onClick={() => navigate('/')}
        >
          <HomeIcon sx={{ mr: 0.5, fontSize: '1.1rem' }} />
          Home
        </Link>
        {pathnames.map((value, index) => {
          const last = index === pathnames.length - 1;
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;

          return last ? (
            <Typography 
              key={to} 
              color="text.primary" 
              sx={{ 
                fontSize: '0.875rem',
                fontWeight: 500,
              }}
            >
              {formatBreadcrumb(value)}
            </Typography>
          ) : (
            <Link
              key={to}
              underline="hover"
              sx={{ 
                color: 'text.secondary',
                cursor: 'pointer',
                fontSize: '0.875rem',
                '&:hover': {
                  color: 'primary.main',
                },
              }}
              onClick={() => navigate(to)}
            >
              {formatBreadcrumb(value)}
            </Link>
          );
        })}
      </MuiBreadcrumbs>
    </Box>
  );
}