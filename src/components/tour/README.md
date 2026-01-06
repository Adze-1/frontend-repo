# Tour System Documentation

## Overview
The DLMS Tour System provides an interactive onboarding experience for all user roles. It guides users through key features and helps them get started quickly.

## Features
- ✅ **Role-based tours**: Different tour paths for Citizen, Officer, Surveyor, and Admin
- ✅ **Auto-start**: Tours automatically start for new users
- ✅ **Restart capability**: Users can restart the tour anytime via the help button
- ✅ **Responsive design**: Works seamlessly on mobile, tablet, and desktop
- ✅ **Persistent state**: Tours are remembered per user using localStorage
- ✅ **Smooth animations**: Professional transitions and spotlight effects
- ✅ **Skip functionality**: Users can skip tours at any time

## Architecture

### Components

#### `TourGuide.tsx`
Main tour component that handles:
- Spotlight effect on target elements
- Tooltip positioning (responsive)
- Navigation between steps
- Progress indicators
- Smooth animations

#### `useTour.ts`
Custom hook that manages:
- Tour state (show/hide)
- Role-based step loading
- localStorage persistence
- Tour completion tracking

#### `tourSteps.ts`
Configuration file containing:
- Step definitions for each role
- Target selectors
- Descriptions and titles
- Step placement preferences

## Usage

### For Developers

1. **Add tour targets to components**:
```tsx
<Box data-tour="dashboard-cards">
  {/* Your content */}
</Box>
```

2. **Define tour steps** in `src/utils/tourSteps.ts`:
```tsx
{
  target: '[data-tour="dashboard-cards"]',
  title: 'Dashboard Overview',
  description: 'View your key metrics here',
  placement: 'bottom',
}
```

3. **The tour will automatically**:
   - Start for new users
   - Skip for returning users
   - Allow restart via help button

### For Users

1. **Starting the tour**:
   - Tours start automatically on first login
   - Click the help (?) button to restart

2. **Navigating**:
   - Click "Next" to proceed
   - Click "Back" to review previous steps
   - Click "X" or "Skip Tour" to exit

3. **Completing**:
   - Complete all steps or skip
   - Your progress is saved
   - Restart anytime from the help button

## Tour Flow by Role

### Citizen
1. Welcome message
2. Dashboard statistics overview
3. Apply for land feature
4. Track applications
5. Verify land ownership
6. File complaints
7. Notifications
8. Profile settings

### Officer
1. Welcome message
2. Application metrics
3. Review applications
4. Manage disputes
5. Notifications
6. Profile settings

### Surveyor
1. Welcome message
2. Survey assignments
3. Upload reports
4. Notifications
5. Profile settings

### Admin
1. Welcome message
2. System overview
3. User management
4. Reports
5. Notifications
6. Admin settings

## Customization

### Adding New Steps
Edit `src/utils/tourSteps.ts`:
```tsx
export const citizenTourSteps: TourStep[] = [
  // ... existing steps
  {
    target: '[data-tour="new-feature"]',
    title: 'New Feature',
    description: 'Description of the new feature',
    placement: 'bottom',
  },
];
```

### Styling
Customize in `src/components/ui/TourGuide.tsx`:
- Colors and gradients
- Animation timing
- Tooltip positioning
- Spotlight effects

## Technical Details

### localStorage Keys
- `dlmas_tour_completed_{userId}`: Tracks tour completion per user

### Responsive Behavior
- **Desktop (>600px)**: Full spotlight with positioned tooltips
- **Mobile (<600px)**: Centered tooltips, no spotlight
- Auto-adjusts tooltip position to stay in viewport

### Performance
- Tours load on-demand based on user role
- Minimal re-renders using React hooks
- Smooth 60fps animations

## Troubleshooting

### Tour not starting?
- Check if `data-tour` attributes are present in DOM
- Verify user role matches tour configuration
- Clear localStorage to reset tour state

### Elements not highlighting?
- Ensure target elements exist when tour starts
- Check CSS selector in tour steps
- Verify element is visible (not display:none)

### Mobile issues?
- Tour automatically adapts to small screens
- Tooltips are centered on mobile
- Spotlight is disabled on mobile for better UX

## Future Enhancements
- [ ] Multi-language support
- [ ] Video tutorials integration
- [ ] Interactive demos
- [ ] Progress analytics
- [ ] Custom tour paths based on user behavior