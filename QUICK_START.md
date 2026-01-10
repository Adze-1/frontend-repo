# DLMAS Application - Quick Start Guide

## 🎉 Your Application is Now Running!

### Access Your Application:
- **Frontend**: http://localhost:5174
- **Backend API**: http://localhost:3001
- **API Health Check**: http://localhost:3001/health

## 🔐 Test Login Credentials

Use these credentials to test different user roles:

| Role | Email | Password |
|------|-------|----------|
| **Citizen** | citizen@dlmas.com | password123 |
| **Officer** | officer@dlmas.com | password123 |
| **Surveyor** | surveyor@dlmas.com | password123 |
| **Admin** | admin@dlmas.com | password123 |

## 📊 What's Already Set Up

✅ **Backend Server** (Node.js/Express)
- Running on port 3001
- Connected to MongoDB
- JWT authentication enabled
- File upload support
- Complete REST API

✅ **Database** (MongoDB)
- Pre-seeded with sample data
- 4 test users (all roles)
- 3 sample parcels
- 3 sample applications
- 2 sample complaints

✅ **Frontend** (React + Vite)
- Running on port 5174
- Connected to backend API
- Mock API disabled (using real backend)

## 🚀 Next Steps

### 1. Test the Application
1. Open http://localhost:5174 in your browser
2. Login with any of the test credentials above
3. Explore the features based on your role:
   - **Citizen**: Submit applications, file complaints, view status
   - **Officer**: Review applications, respond to complaints
   - **Surveyor**: Upload survey data
   - **Admin**: Full access to all features

### 2. Development Tips

**Stop the Servers:**
- Press `Ctrl+C` in the terminal running the frontend
- Press `Ctrl+C` in the terminal running the backend

**Restart the Servers:**
```powershell
# Backend (in server directory)
cd server
npm run dev

# Frontend (in root directory)
npm run dev
```

**View Logs:**
- Backend logs appear in the terminal running `npm run dev` in server folder
- Frontend logs appear in browser console (F12)

### 3. API Testing

Test the API with these sample requests:

**Login:**
```bash
POST http://localhost:3001/api/auth/login
Content-Type: application/json

{
  "email": "citizen@dlmas.com",
  "password": "password123"
}
```

**Get Applications (requires auth token):**
```bash
GET http://localhost:3001/api/applications/my
Authorization: Bearer <your-token>
```

### 4. File Structure

```
DLMAS app/
├── src/                    # Frontend source code
├── server/                 # Backend source code
│   ├── src/
│   │   ├── controllers/   # API controllers
│   │   ├── models/        # Database models
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Auth, upload, error handling
│   │   └── server.js      # Main server file
│   ├── uploads/           # Uploaded files
│   └── .env              # Backend configuration
├── .env                   # Frontend configuration
└── BACKEND_SETUP.md      # Detailed setup guide
```

## 🔧 Troubleshooting

**Frontend can't connect to backend:**
- Ensure both servers are running
- Check `.env` file has `VITE_API_BASE_URL=http://localhost:3001/api`
- Verify CORS settings in `server/.env`

**Database connection error:**
- Ensure MongoDB is running: `Get-Service -Name MongoDB*`
- Check MongoDB URI in `server/.env`

**Port already in use:**
- Change PORT in `server/.env` (backend)
- Change port in `vite.config.ts` (frontend)

**Need fresh data:**
```powershell
cd server
npm run seed
```

## 📚 Additional Resources

- **Backend API Documentation**: See `server/README.md`
- **Detailed Setup Guide**: See `BACKEND_SETUP.md`
- **MongoDB**: Access at mongodb://localhost:27017/dlmas
- **Environment Variables**: 
  - Frontend: `.env`
  - Backend: `server/.env`

## 🎯 Current Status

✅ MongoDB running on port 27017
✅ Backend API running on port 3001
✅ Frontend running on port 5174
✅ Database seeded with test data
✅ Authentication working
✅ All API endpoints ready

**You're all set! Start exploring your DLMAS application!** 🚀