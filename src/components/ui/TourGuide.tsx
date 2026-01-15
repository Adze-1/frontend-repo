import { Box, Button, Paper, Typography, Stack, IconButton, Fade } from '@mui/material';
import { useState, useEffect } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

export interface TourStep {
  target: string; // CSS selector
  title: string;
  description: string;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  action?: () => void;
}

interface TourGuideProps {
  steps: TourStep[];
  onComplete: () => void;
  onSkip: () => void;
}

export default function TourGuide({ steps, onComplete, onSkip }: TourGuideProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let retryTimer: ReturnType<typeof setTimeout>;
    
    const updateTargetPosition = () => {
      const target = document.querySelector(steps[currentStep].target);
      if (target) {
        const rect = target.getBoundingClientRect();
        setTargetRect(rect);
        setRetryCount(0); // Reset retry count on success
        
        // Scroll target into view smoothly
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        // Element not found, retry up to 10 times
        if (retryCount < 10) {
          retryTimer = setTimeout(() => {
            setRetryCount(prev => prev + 1);
          }, 200);
        }
      }
    };

    updateTargetPosition();
    window.addEventListener('resize', updateTargetPosition);
    window.addEventListener('scroll', updateTargetPosition, true);

    return () => {
      clearTimeout(retryTimer);
      window.removeEventListener('resize', updateTargetPosition);
      window.removeEventListener('scroll', updateTargetPosition, true);
    };
  }, [currentStep, steps, retryCount]);

  const handleNext = () => {
    if (steps[currentStep].action) {
      steps[currentStep].action!();
    }
    
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const getTooltipPosition = () => {
    if (!targetRect) return {};
    
    const viewportWidth = window.innerWidth;
    const tooltipWidth = viewportWidth < 600 ? 'calc(100vw - 32px)' : viewportWidth < 900 ? 380 : viewportWidth < 1200 ? 420 : 460;
    
    // Always center the tooltip for consistent experience across all screen sizes
    return {
      left: '50%',
      top: '50%',
      transform: 'translate(-50%, -50%)',
      maxWidth: typeof tooltipWidth === 'string' ? tooltipWidth : tooltipWidth,
      tooltipWidth,
    };
  };

  return (
    <Fade in timeout={300}>
      <Box>
        {/* Overlay */}
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: 'rgba(0, 0, 0, 0.7)',
            zIndex: 9998,
            pointerEvents: 'auto',
          }}
          onClick={onSkip}
        />

        {/* Spotlight - show on all screens to highlight the target element */}
        {targetRect && (
          <>
            <Box
              sx={{
                position: 'fixed',
                left: targetRect.left - 8,
                top: targetRect.top - 8,
                width: targetRect.width + 16,
                height: targetRect.height + 16,
                borderRadius: '12px',
                boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.75), 0 0 24px rgba(70, 130, 180, 0.7)',
                zIndex: 9999,
                pointerEvents: 'none',
                transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
                animation: 'pulse 2.5s ease-in-out infinite',
                '@keyframes pulse': {
                  '0%, 100%': {
                    boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.75), 0 0 24px rgba(70, 130, 180, 0.7)',
                  },
                  '50%': {
                    boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.75), 0 0 36px rgba(70, 130, 180, 1)',
                  },
                },
              }}
            />
            <Box
              sx={{
                position: 'fixed',
                left: targetRect.left - 4,
                top: targetRect.top - 4,
                width: targetRect.width + 8,
                height: targetRect.height + 8,
                borderRadius: '10px',
                border: '2px solid',
                borderColor: 'primary.main',
                zIndex: 9999,
                pointerEvents: 'none',
                transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
                opacity: 0.8,
              }}
            />
          </>
        )}

        {/* Tooltip */}
        {targetRect && (
            <Paper
            elevation={12}
            sx={{
              position: 'fixed',
              ...getTooltipPosition(),
              width: { 
                xs: 'calc(100vw - 32px)', 
                sm: 380,
                md: 420,
                lg: 460,
              },
              maxWidth: { xs: 'calc(100vw - 32px)', sm: '90vw', md: '80vw', lg: 500 },
              zIndex: 10000,
              borderRadius: { xs: '12px', sm: '16px' },
              overflow: 'hidden',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: '0px 12px 32px rgba(0, 0, 0, 0.15)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              animation: 'slideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              '@keyframes slideIn': {
                from: {
                  opacity: 0,
                  transform: 'translate(-50%, -50%) scale(0.92)',
                },
                to: {
                  opacity: 1,
                  transform: 'translate(-50%, -50%) scale(1)',
                },
              },
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <Box
              sx={{
                background: 'linear-gradient(135deg, #4682b4 0%, #2F4F4F 100%)',
                color: 'white',
                p: { xs: 2, sm: 2.5, md: 3 },
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
              }}
            >
              <Stack spacing={0.5} sx={{ flex: 1, pr: 1 }}>
                <Typography 
                  variant="caption" 
                  fontWeight={600} 
                  sx={{ 
                    opacity: 0.95, 
                    letterSpacing: { xs: 0.5, sm: 0.7 },
                    fontSize: { xs: '0.7rem', sm: '0.75rem' },
                  }}
                >
                  STEP {currentStep + 1} OF {steps.length}
                </Typography>
                <Typography 
                  variant="h6" 
                  fontWeight={700} 
                  sx={{ 
                    fontSize: { xs: '1.05rem', sm: '1.15rem', md: '1.3rem' },
                    lineHeight: 1.3,
                  }}
                >
                  {steps[currentStep].title}
                </Typography>
              </Stack>
              <IconButton
                size="small"
                onClick={onSkip}
                sx={{ 
                  color: 'white',
                  mt: { xs: -0.5, sm: -0.75 },
                  mr: { xs: -0.5, sm: -0.75 },
                  '&:hover': { 
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    transform: 'scale(1.1)',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>

            <Box sx={{ p: { xs: 2.5, sm: 3, md: 3.5 } }}>
              <Typography 
                variant="body2" 
                color="text.primary" 
                sx={{ 
                  mb: { xs: 3, sm: 3.5 }, 
                  lineHeight: 1.7,
                  fontSize: { xs: '0.9rem', sm: '0.95rem', md: '1rem' },
                }}
              >
                {steps[currentStep].description}
              </Typography>

              <Stack 
                direction="row" 
                spacing={{ xs: 0.5, sm: 0.75 }} 
                sx={{ mb: { xs: 3, sm: 3.5 } }} 
                justifyContent="center"
              >
                {steps.map((_, index) => (
                  <Box
                    key={index}
                    sx={{
                      width: index === currentStep ? { xs: 20, sm: 28 } : { xs: 8, sm: 10 },
                      height: { xs: 8, sm: 10 },
                      borderRadius: { xs: 4, sm: 5 },
                      bgcolor: index === currentStep ? 'primary.main' : 'grey.300',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  />
                ))}
              </Stack>

              <Stack 
                direction="row" 
                spacing={{ xs: 1, sm: 1.5, md: 2 }} 
                justifyContent="space-between" 
                alignItems="center"
              >
                <Button
                  variant="text"
                  size="medium"
                  onClick={handlePrevious}
                  disabled={currentStep === 0}
                  startIcon={<ArrowBackIcon />}
                  sx={{
                    color: 'text.secondary',
                    fontSize: { xs: '0.875rem', sm: '0.9rem' },
                    px: { xs: 1.5, sm: 2 },
                    '&:disabled': {
                      color: 'text.disabled',
                    },
                    '&:hover': {
                      bgcolor: 'action.hover',
                    },
                  }}
                >
                  Back
                </Button>
                <Button
                  variant="contained"
                  size="medium"
                  onClick={handleNext}
                  endIcon={currentStep === steps.length - 1 ? <CheckCircleIcon /> : <ArrowForwardIcon />}
                  sx={{
                    px: { xs: 2.5, sm: 3, md: 4 },
                    py: { xs: 1, sm: 1.25 },
                    fontSize: { xs: '0.875rem', sm: '0.9rem', md: '0.95rem' },
                    fontWeight: 600,
                    boxShadow: 3,
                    '&:hover': {
                      boxShadow: 6,
                      transform: 'translateY(-1px)',
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  {currentStep === steps.length - 1 ? 'Finish Tour' : 'Next'}
                </Button>
              </Stack>
            </Box>
          </Paper>
        )}
      </Box>
    </Fade>
  );
}