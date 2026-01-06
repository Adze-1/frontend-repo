import { Modal as MuiModal, Box, IconButton, Typography, Stack, Fade } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type { ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  maxWidth?: number | string;
}

export default function Modal({ open, onClose, title, children, maxWidth = 600 }: ModalProps) {
  return (
    <MuiModal 
      open={open} 
      onClose={onClose}
      closeAfterTransition
      slotProps={{
        backdrop: {
          timeout: 500,
          sx: {
            backdropFilter: 'blur(3px)',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      }}
    >
      <Fade in={open} timeout={300}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            bgcolor: 'background.paper',
            boxShadow: 24,
            borderRadius: '12px',
            width: { xs: '95%', sm: '90%' },
            maxWidth,
            maxHeight: { xs: '95vh', sm: '90vh' },
            overflow: 'auto',
            animation: open ? 'modalSlideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
            '@keyframes modalSlideIn': {
              from: {
                opacity: 0,
                transform: 'translate(-50%, -48%) scale(0.95)',
              },
              to: {
                opacity: 1,
                transform: 'translate(-50%, -50%) scale(1)',
              },
            },
          }}
        >
          {title && (
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{
                p: { xs: 1.5, sm: 2 },
                borderBottom: 1,
                borderColor: 'divider',
              }}
            >
              <Typography variant="h6" sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' }, fontWeight: 600 }}>
                {title}
              </Typography>
              <IconButton 
                onClick={onClose} 
                size="small"
                sx={{
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'rotate(90deg)',
                    bgcolor: 'error.lighter',
                    color: 'error.main',
                  },
                }}
              >
                <CloseIcon />
              </IconButton>
            </Stack>
          )}
          <Box sx={{ p: { xs: 2, sm: 3 } }}>{children}</Box>
        </Box>
      </Fade>
    </MuiModal>
  );
}