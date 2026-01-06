import { Fade, Box } from '@mui/material';
import { useState, useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

interface PageTransitionProps {
  children: ReactNode;
}

export default function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();
  const [show, setShow] = useState(true);

  useEffect(() => {
    // Trigger fade out then fade in on route change
    setShow(false);
    const timer = setTimeout(() => {
      setShow(true);
    }, 150);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <Fade in={show} timeout={400}>
      <Box
        sx={{
          animation: 'slideUp 0.4s ease-out',
          '@keyframes slideUp': {
            from: {
              opacity: 0,
              transform: 'translateY(20px)',
            },
            to: {
              opacity: 1,
              transform: 'translateY(0)',
            },
          },
        }}
      >
        {children}
      </Box>
    </Fade>
  );
}