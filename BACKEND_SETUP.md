# DLMAS Application - Backend Setup Guide

This guide will help you set up and run the backend server for the DLMAS application.

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js v20 or higher** - [Download here](https://nodejs.org/)
- **MongoDB v6.0 or higher** - [Download here](https://www.mongodb.com/try/download/community)
- **npm** (comes with Node.js)

## Step 1: Install MongoDB

### Windows:
1. Download MongoDB Community Server from the official website
2. Run the installer and follow the installation wizard
3. MongoDB will start automatically as a Windows service

To verify MongoDB is running:
```powershell
# Check if MongoDB service is running
Get-Service -Name MongoDB*
```

Alternatively, you can start MongoDB manually:
```powershell
# Navigate to MongoDB bin directory (adjust path as needed)
cd "C:\Program Files\MongoDB\Server\8.0\bin"
.\mongod.exe
```

## Step 2: Install Backend Dependencies

Navigate to the server directory and install dependencies:

```powershell
cd server
npm install
```

## Step 3: Configure Environment Variables

The `.env` file has already been created with default development settings. You can modify it if needed:

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/dlmas
JWT_SECRET=dlmas-secret-key-2024-change-in-production
JWT_EXPIRES_IN=7d
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
CORS_ORIGIN=http://localhost:5173
```

**Important:** For production, change the `JWT_SECRET` to a secure random string.

## Step 4: Seed the Database

Populate the database with sample data:

```powershell
npm run seed
```

This will create:
- Sample users (Admin, Officer, Surveyor, Citizen)
- Sample parcels
- Sample applications
- Sample complaints

### Test Credentials:
- **Admin**: admin@dlmas.com / password123
- **Officer**: officer@dlmas.com / password123
- **Surveyor**: surveyor@dlmas.com / password123
- **Citizen**: citizen@dlmas.com / password123

## Step 5: Start the Backend Server

### Development Mode (with auto-restart):
```powershell
npm run dev
```

### Production Mode:
```powershell
npm start
```

The server will start on `http://localhost:3000`

## Step 6: Verify Backend is Running

Open your browser or use a tool like Postman to test:

**Health Check:**
```
GET http://localhost:3000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-10T..."
}
```

**Test Login:**
```
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "citizen@dlmas.com",
  "password": "password123"
}
```

## Step 7: Connect Frontend to Backend

The frontend is already configured to connect to `http://localhost:3000/api`. 

In the frontend `.env` file, ensure:
```env
VITE_API_BASE_URL=http://localhost:3000/api
```

## Common Issues & Solutions

### Issue 1: MongoDB Connection Error
**Error:** `MongoNetworkError: connect ECONNREFUSED`

**Solution:**
- Ensure MongoDB is running
- Check if MongoDB service is active: `Get-Service -Name MongoDB*`
- Verify MongoDB URI in `.env` file

### Issue 2: Port Already in Use
**Error:** `Port 3000 is already in use`

**Solution:**
- Change the PORT in `.env` file to another port (e.g., 3001)
- Or stop the process using port 3000

### Issue 3: Module Not Found
**Error:** `Cannot find module 'express'`

**Solution:**
- Re-install dependencies: `npm install`

### Issue 4: JWT Secret Warning
**Error:** `JWT_SECRET not defined`

**Solution:**
- Ensure `.env` file exists in the server directory
- Verify `JWT_SECRET` is set in `.env`

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/logout` - Logout user (requires token)
- `GET /auth/verify` - Verify token (requires token)

### Application Endpoints
- `GET /applications` - Get all applications (Officer/Admin only)
- `GET /applications/my` - Get user's applications
- `POST /applications` - Create new application
- `GET /applications/:id` - Get application by ID
- `PATCH /applications/:id/status` - Update status (Officer/Admin)

### Parcel Endpoints
- `GET /parcels` - Get all parcels
- `GET /parcels/:id` - Get parcel by ID
- `POST /parcels/verify` - Verify parcel
- `POST /parcels/:id/survey` - Upload survey data (Surveyor/Admin)

### Complaint Endpoints
- `GET /complaints` - Get all complaints (Officer/Admin)
- `GET /complaints/my` - Get user's complaints
- `POST /complaints` - Create new complaint
- `GET /complaints/:id` - Get complaint by ID
- `PATCH /complaints/:id/respond` - Respond to complaint (Officer/Admin)

### Notification Endpoints
- `GET /notifications` - Get user's notifications
- `PATCH /notifications/:id/read` - Mark as read
- `PATCH /notifications/read-all` - Mark all as read

## Running Both Frontend and Backend

### Terminal 1 - Backend:
```powershell
cd server
npm run dev
```

### Terminal 2 - Frontend:
```powershell
cd ..
npm run dev
```

Now you can access:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Backend Health**: http://localhost:3000/health

## Production Deployment

For production deployment:

1. Set environment to production:
```env
NODE_ENV=production
```

2. Use a stronger JWT secret:
```env
JWT_SECRET=your-very-secure-random-string-here
```

3. Use a cloud MongoDB service (e.g., MongoDB Atlas)
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dlmas
```

4. Use a process manager like PM2:
```powershell
npm install -g pm2
cd server
pm2 start src/server.js --name dlmas-backend
pm2 save
pm2 startup
```

## File Uploads

Documents uploaded through the application are stored in:
```
server/uploads/
```

Supported file types:
- Images: .jpg, .jpeg, .png
- Documents: .pdf, .doc, .docx

Maximum file size: 10MB

## Troubleshooting

If you encounter any issues:

1. **Check server logs** - They provide detailed error information
2. **Verify MongoDB is running** - Use MongoDB Compass to connect and verify
3. **Clear database and reseed** - If data seems corrupted:
   ```powershell
   npm run seed
   ```
4. **Reinstall dependencies** - If modules are missing:
   ```powershell
   rm -r node_modules
   npm install
   ```

## Support

For more information, refer to:
- Backend README: `server/README.md`
- API Postman collection (to be created)
- MongoDB documentation: https://docs.mongodb.com/

## Next Steps

After setting up the backend:
1. ✅ Test all API endpoints with Postman or similar tool
2. ✅ Start the frontend application
3. ✅ Login with test credentials
4. ✅ Test the complete application flow
5. ✅ Create your own data and test functionality