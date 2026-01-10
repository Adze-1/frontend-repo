# DLMAS Backend API

Backend API for the District Land Management and Administration System (DLMAS).

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **User Management**: Support for multiple user roles (Citizen, Officer, Surveyor, Admin)
- **Application Management**: Land title application submission and processing
- **Parcel Management**: Land parcel verification and survey data management
- **Complaint System**: User complaint submission and officer response
- **Notifications**: Real-time notification system for users
- **File Upload**: Document upload support for applications

## Tech Stack

- Node.js & Express.js
- MongoDB with Mongoose ODM
- JWT for authentication
- Multer for file uploads
- Helmet for security headers
- Morgan for logging
- Compression for response optimization

## Prerequisites

- Node.js v20 or higher
- MongoDB v6.0 or higher
- npm or yarn

## Installation

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Update the `.env` file with your configuration:
```env
MONGODB_URI=mongodb://localhost:27017/dlmas
JWT_SECRET=your-secure-secret-key
CORS_ORIGIN=http://localhost:5173
```

## Running the Server

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

### Seed Database
To populate the database with sample data:
```bash
npm run seed
```

This will create test users with the following credentials:
- **Admin**: admin@dlmas.com / password123
- **Officer**: officer@dlmas.com / password123
- **Surveyor**: surveyor@dlmas.com / password123
- **Citizen**: citizen@dlmas.com / password123

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/verify` - Verify JWT token

### Applications
- `GET /api/applications` - Get all applications (Officer/Admin)
- `GET /api/applications/my` - Get user's applications
- `POST /api/applications` - Create new application
- `GET /api/applications/:id` - Get application by ID
- `PATCH /api/applications/:id/status` - Update application status (Officer/Admin)

### Parcels
- `GET /api/parcels` - Get all parcels
- `GET /api/parcels/:id` - Get parcel by ID
- `POST /api/parcels/verify` - Verify parcel by number or location
- `POST /api/parcels/:id/survey` - Upload survey data (Surveyor/Admin)

### Complaints
- `GET /api/complaints` - Get all complaints (Officer/Admin)
- `GET /api/complaints/my` - Get user's complaints
- `POST /api/complaints` - Create new complaint
- `GET /api/complaints/:id` - Get complaint by ID
- `PATCH /api/complaints/:id/respond` - Respond to complaint (Officer/Admin)

### Notifications
- `GET /api/notifications` - Get user's notifications
- `PATCH /api/notifications/:id/read` - Mark notification as read
- `PATCH /api/notifications/read-all` - Mark all notifications as read

## User Roles & Permissions

- **Citizen**: Can submit applications and complaints, view own data
- **Officer**: Can review applications, respond to complaints, view all data
- **Surveyor**: Can upload survey data, view all data
- **Admin**: Full access to all features

## File Upload

Documents can be uploaded with applications. Supported formats:
- Images: .jpg, .jpeg, .png
- Documents: .pdf, .doc, .docx

Maximum file size: 10MB per file

Uploaded files are stored in the `uploads/` directory.

## Error Handling

The API uses standard HTTP status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Server Error

Error responses follow this format:
```json
{
  "success": false,
  "message": "Error message here"
}
```

## Security Features

- JWT authentication
- Password hashing with bcrypt
- Helmet security headers
- CORS configuration
- Input validation
- File upload restrictions
- Role-based access control

## Project Structure

```
server/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── applicationController.js
│   │   ├── parcelController.js
│   │   ├── complaintController.js
│   │   └── notificationController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── upload.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Application.js
│   │   ├── Parcel.js
│   │   ├── Complaint.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── applicationRoutes.js
│   │   ├── parcelRoutes.js
│   │   ├── complaintRoutes.js
│   │   └── notificationRoutes.js
│   ├── scripts/
│   │   └── seed.js
│   └── server.js
├── uploads/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Development

The server uses nodemon for automatic restart during development. Any changes to the code will automatically restart the server.

## Production Deployment

1. Set `NODE_ENV=production` in your environment
2. Use a process manager like PM2:
```bash
npm install -g pm2
pm2 start src/server.js --name dlmas-api
```

3. Set up MongoDB with proper authentication
4. Use environment variables for sensitive data
5. Configure reverse proxy (nginx) for SSL/TLS

## License

MIT