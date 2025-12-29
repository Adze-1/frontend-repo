# DLAMS - Digital Land Acquisition and Management System

A modern web application for digitizing land acquisition and management processes in Cameroon.

## Features

- 🔐 **User Authentication**: Secure JWT-based authentication with role-based access control
- 📋 **Land Title Applications**: Citizens can apply for land titles online
- 🗺️ **GIS Integration**: Interactive maps using OpenLayers for land boundary visualization
- ✅ **Application Review**: Land officers can review and approve/reject applications
- 📊 **Reports & Analytics**: Admin dashboard with statistics and charts
- 🔍 **Land Verification**: Search and verify land ownership records
- 📢 **Complaints System**: Submit and track land disputes and complaints
- 📈 **Survey Management**: Surveyors can upload GIS boundary data

## Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Library**: Material-UI (MUI) v7
- **Styling**: Emotion CSS-in-JS
- **State Management**: Redux Toolkit
- **Data Fetching**: TanStack Query (React Query)
- **Routing**: React Router v7
- **GIS/Maps**: OpenLayers
- **Charts**: MUI X Charts & Recharts
- **Data Grid**: MUI X Data Grid

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm or yarn package manager

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Update the API base URL in `.env` file

5. Start the development server:
```bash
npm run dev
```

6. Open your browser and navigate to `http://localhost:5173`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── api/              # API client and service functions
├── assets/           # Static assets (images, icons)
├── components/       # Reusable UI components
│   ├── common/       # Common components (Navbar, Sidebar, Footer)
│   ├── forms/        # Form components
│   ├── maps/         # Map components
│   └── ui/           # Basic UI components
├── pages/            # Page components organized by role
│   ├── auth/         # Authentication pages
│   ├── citizen/      # Citizen dashboard and features
│   ├── officer/      # Officer dashboard and features
│   ├── surveyor/     # Surveyor dashboard and features
│   └── admin/        # Admin dashboard and features
├── routes/           # Routing configuration
├── store/            # Redux store slices
├── utils/            # Utility functions and constants
├── App.tsx           # Root application component
├── main.tsx          # Application entry point
└── theme.ts          # MUI theme configuration
```

## User Roles

1. **Citizen**: Apply for land titles, verify land ownership, submit complaints
2. **Land Officer**: Review and approve/reject land applications, handle disputes
3. **Surveyor**: Upload and validate GIS land boundary data
4. **Admin**: Manage users, view system reports and statistics

## Environment Variables

- `VITE_API_BASE_URL`: Backend API base URL

## API Integration

The application expects a REST API backend with the following endpoints:

- `/api/auth/*` - Authentication endpoints
- `/api/applications/*` - Land application management
- `/api/parcels/*` - Land parcel data
- `/api/complaints/*` - Complaints and disputes
- `/api/notifications/*` - User notifications

## Contributing

This is a government project. Please follow the contribution guidelines and coding standards.

## License

© 2024 Government of Cameroon. All rights reserved.