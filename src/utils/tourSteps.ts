import type { TourStep } from '../components/ui/TourGuide';

export const citizenTourSteps: TourStep[] = [
  {
    target: '[data-tour="dashboard-cards"]',
    title: 'Welcome to DLMS! 👋',
    description: 'Digital Land Management System helps you manage all your land applications in one place. Here\'s your dashboard showing all your key metrics at a glance - total applications, pending reviews, approved applications, and active complaints.',
    placement: 'bottom',
  },
  {
    target: '[data-tour="sidebar-apply"]',
    title: 'Apply for Land Title',
    description: 'Click here to submit a new land title application. You\'ll need to provide property details and upload supporting documents.',
    placement: 'right',
  },
  {
    target: '[data-tour="sidebar-applications"]',
    title: 'Track Your Applications',
    description: 'View and monitor all your submitted applications. Check their status, see review progress, and access application details.',
    placement: 'right',
  },
  {
    target: '[data-tour="sidebar-verify"]',
    title: 'Verify Land Ownership',
    description: 'Use this feature to verify land ownership and title authenticity. Essential for property purchases and legal verification.',
    placement: 'right',
  },
  {
    target: '[data-tour="sidebar-complaints"]',
    title: 'File Complaints',
    description: 'Submit and track complaints or disputes about land matters. Our team will review and respond to your concerns.',
    placement: 'right',
  },
  {
    target: '[data-tour="notifications"]',
    title: 'Stay Updated',
    description: 'Receive important notifications about your applications, approvals, or any action items that need your attention.',
    placement: 'bottom',
  },
  {
    target: '[data-tour="profile-menu"]',
    title: 'Account Settings',
    description: 'Access your profile settings, view your account information, and logout. You can also restart this tour anytime from the help button!',
    placement: 'bottom',
  },
];

export const officerTourSteps: TourStep[] = [
  {
    target: '[data-tour="dashboard-cards"]',
    title: 'Welcome, Officer! 👨‍💼',
    description: 'Welcome to your DLMS officer dashboard. This is your control center for reviewing and processing land applications. Here you can monitor key statistics - pending reviews, processed applications, active disputes, and your current workload.',
    placement: 'bottom',
  },
  {
    target: '[data-tour="sidebar-applications"]',
    title: 'Review Applications',
    description: 'Process citizen applications here. Review documents, verify information, approve or reject submissions, and provide feedback.',
    placement: 'right',
  },
  {
    target: '[data-tour="sidebar-disputes"]',
    title: 'Manage Disputes',
    description: 'Handle land ownership disputes and complaints. Investigate issues, mediate conflicts, and provide resolutions.',
    placement: 'right',
  },
  {
    target: '[data-tour="notifications"]',
    title: 'Priority Alerts',
    description: 'Get alerts for new applications, urgent cases, escalated disputes, and deadlines that need your immediate attention.',
    placement: 'bottom',
  },
  {
    target: '[data-tour="profile-menu"]',
    title: 'Officer Profile',
    description: 'Manage your officer credentials and access settings. You can restart this tour anytime from the help button.',
    placement: 'bottom',
  },
];

export const surveyorTourSteps: TourStep[] = [
  {
    target: '[data-tour="dashboard-cards"]',
    title: 'Welcome, Surveyor! 📐',
    description: 'Welcome to the surveyor portal. Manage your land survey assignments and upload survey reports efficiently. Here you can track your assigned surveys, completed surveys, pending uploads, and overall survey statistics.',
    placement: 'bottom',
  },
  {
    target: '[data-tour="sidebar-upload"]',
    title: 'Upload Survey Reports',
    description: 'Upload completed survey reports, land measurements, boundary maps, and technical documentation for applications.',
    placement: 'right',
  },
  {
    target: '[data-tour="notifications"]',
    title: 'Assignment Notifications',
    description: 'Receive notifications about new survey assignments, deadlines, and urgent survey requests.',
    placement: 'bottom',
  },
  {
    target: '[data-tour="profile-menu"]',
    title: 'Surveyor Profile',
    description: 'Manage your professional credentials and surveyor certifications. Restart this tour from the help button anytime.',
    placement: 'bottom',
  },
];

export const adminTourSteps: TourStep[] = [
  {
    target: '[data-tour="dashboard-cards"]',
    title: 'Admin Control Panel 🛡️',
    description: 'Welcome to the administrative dashboard. You have full oversight and control of the entire DLMS system. Here you can monitor system-wide metrics - total users, applications, officers, surveyors, and overall system health.',
    placement: 'bottom',
  },
  {
    target: '[data-tour="sidebar-users"]',
    title: 'User Management',
    description: 'Manage all system users - create accounts, assign roles, update permissions, and handle user-related administrative tasks.',
    placement: 'right',
  },
  {
    target: '[data-tour="sidebar-reports"]',
    title: 'System Reports',
    description: 'Generate comprehensive reports on applications, disputes, user activity, and system analytics for decision-making.',
    placement: 'right',
  },
  {
    target: '[data-tour="notifications"]',
    title: 'System Alerts',
    description: 'Receive critical system notifications, security alerts, and administrative updates.',
    placement: 'bottom',
  },
  {
    target: '[data-tour="profile-menu"]',
    title: 'Admin Settings',
    description: 'Access advanced system settings and configuration. Restart this tour from the help button whenever needed.',
    placement: 'bottom',
  },
];