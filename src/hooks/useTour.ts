import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import type { RootState } from '../store';
import { citizenTourSteps, officerTourSteps, surveyorTourSteps, adminTourSteps } from '../utils/tourSteps';
import { USER_ROLES } from '../utils/constants';
import type { TourStep } from '../components/ui/TourGuide';

const TOUR_STORAGE_KEY = 'dlmas_tour_completed';

export function useTour() {
  const { user } = useSelector((state: RootState) => state.auth);
  const location = useLocation();
  const [showTour, setShowTour] = useState(false);
  const [tourSteps, setTourSteps] = useState<TourStep[]>([]);

  useEffect(() => {
    // Check if user has completed the tour
    const tourCompleted = localStorage.getItem(`${TOUR_STORAGE_KEY}_${user?.id}`);
    
    // Check if we're on the dashboard page
    const isDashboardPage = location.pathname.includes('/dashboard');
    
    if (!tourCompleted && user && isDashboardPage) {
      // Set tour steps based on user role
      let steps: TourStep[] = [];
      switch (user.role) {
        case USER_ROLES.CITIZEN:
          steps = citizenTourSteps;
          break;
        case USER_ROLES.OFFICER:
          steps = officerTourSteps;
          break;
        case USER_ROLES.SURVEYOR:
          steps = surveyorTourSteps;
          break;
        case USER_ROLES.ADMIN:
          steps = adminTourSteps;
          break;
        default:
          steps = [];
      }
      
      setTourSteps(steps);
      
      // Wait for DOM to be ready and elements to be rendered
      let retryAttempts = 0;
      const maxRetries = 15; // Max 15 retries (4.5 seconds total)
      
      const checkElementsAndStartTour = () => {
        // Check if first tour target exists
        if (steps.length > 0) {
          const firstTarget = document.querySelector(steps[0].target);
          if (firstTarget) {
            // Double-check that element is visible and has dimensions
            const rect = firstTarget.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              setShowTour(true);
            } else if (retryAttempts < maxRetries) {
              retryAttempts++;
              setTimeout(checkElementsAndStartTour, 300);
            }
          } else if (retryAttempts < maxRetries) {
            // Retry after a short delay if element not found
            retryAttempts++;
            setTimeout(checkElementsAndStartTour, 300);
          }
        }
      };
      
      // Initial delay to let the page layout stabilize
      const timer = setTimeout(checkElementsAndStartTour, 800);

      return () => clearTimeout(timer);
    }
  }, [user, location.pathname]);

  const completeTour = () => {
    if (user) {
      localStorage.setItem(`${TOUR_STORAGE_KEY}_${user.id}`, 'true');
    }
    setShowTour(false);
  };

  const skipTour = () => {
    completeTour();
  };

  const restartTour = () => {
    if (user) {
      localStorage.removeItem(`${TOUR_STORAGE_KEY}_${user.id}`);
      
      // Set tour steps based on user role
      let steps: TourStep[] = [];
      switch (user.role) {
        case USER_ROLES.CITIZEN:
          steps = citizenTourSteps;
          break;
        case USER_ROLES.OFFICER:
          steps = officerTourSteps;
          break;
        case USER_ROLES.SURVEYOR:
          steps = surveyorTourSteps;
          break;
        case USER_ROLES.ADMIN:
          steps = adminTourSteps;
          break;
        default:
          steps = [];
      }
      
      setTourSteps(steps);
      
      // Small delay for smooth restart
      setTimeout(() => {
        setShowTour(true);
      }, 100);
    }
  };

  return {
    showTour,
    tourSteps,
    completeTour,
    skipTour,
    restartTour,
  };
}