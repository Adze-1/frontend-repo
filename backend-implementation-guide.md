# DLMAS Backend Implementation Guide

## Table of Contents
1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [Database Schema](#database-schema)
4. [API Endpoints Specification](#api-endpoints-specification)
5. [Authentication & Authorization](#authentication--authorization)
6. [File Upload Strategy](#file-upload-strategy)
7. [GIS Data Handling](#gis-data-handling)
8. [Project Structure](#project-structure)
9. [Security Considerations](#security-considerations)
10. [Deployment Guide](#deployment-guide)

---

## Overview

The DLMAS backend will serve as the REST API for the Digital Land Acquisition and Management System. It will handle:
- User authentication and authorization
- Land title application processing
- GIS data management
- Document storage and retrieval
- Notifications
- Reports and analytics

**Base URL**: `http://localhost:3000/api`

---

## Technology Stack

### Recommended Stack

#### Option 1: Node.js/Express (Recommended for consistency)
- **Runtime**: Node.js v20 LTS
- **Framework**: Express.js or Fastify
- **Language**: TypeScript
- **Database**: PostgreSQL 15+ (with PostGIS extension for GIS data)
- **ORM**: Prisma or Drizzle
- **Authentication**: JWT (jsonwebtoken + bcrypt)
- **File Upload**: Multer
- **Validation**: Zod or Joi
- **Documentation**: Swagger/OpenAPI

#### Option 2: Python/FastAPI (Alternative)
- **Runtime**: Python 3.11+
- **Framework**: FastAPI
- **Database**: PostgreSQL with PostGIS
- **ORM**: SQLAlchemy or Django ORM
- **Authentication**: JWT (python-jose)
- **File Upload**: FastAPI's UploadFile
- **Validation**: Pydantic (built-in)

#### Option 3: Laravel/PHP (Alternative)
- **Runtime**: PHP 8.2+
- **Framework**: Laravel 10+
- **Database**: PostgreSQL with PostGIS
- **Authentication**: Laravel Sanctum/Passport
- **Storage**: Laravel Storage

### Supporting Services
- **File Storage**: AWS S3, MinIO, or local filesystem
- **Cache**: Redis
- **Email**: SMTP (SendGrid, Mailgun, or local SMTP)
- **Background Jobs**: Bull (Node.js) or Celery (Python)
- **Logging**: Winston (Node.js) or Python logging

---

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50),
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('citizen', 'officer', 'surveyor', 'admin')),
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

### Applications Table
```sql
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_number VARCHAR(50) UNIQUE NOT NULL,
  applicant_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parcel_location TEXT NOT NULL,
  area DECIMAL(10, 2) NOT NULL, -- in square meters
  status VARCHAR(50) NOT NULL DEFAULT 'pending' 
    CHECK (status IN ('pending', 'under_review', 'approved', 'rejected')),
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP,
  reviewed_by UUID REFERENCES users(id),
  comments TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_applications_applicant ON applications(applicant_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_number ON applications(application_number);
```

### Application Documents Table
```sql
CREATE TABLE application_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  document_type VARCHAR(100),
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_size INTEGER,
  mime_type VARCHAR(100),
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_documents_application ON application_documents(application_id);
```

### Parcels Table (with GIS support)
```sql
-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE parcels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parcel_number VARCHAR(50) UNIQUE NOT NULL,
  location TEXT NOT NULL,
  area DECIMAL(10, 2) NOT NULL,
  owner_id UUID REFERENCES users(id),
  status VARCHAR(50) DEFAULT 'available',
  -- GIS data: POLYGON or MULTIPOLYGON
  coordinates GEOMETRY(POLYGON, 4326),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_parcels_number ON parcels(parcel_number);
CREATE INDEX idx_parcels_owner ON parcels(owner_id);
CREATE INDEX idx_parcels_geometry ON parcels USING GIST(coordinates);
```

### Complaints Table
```sql
CREATE TABLE complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_number VARCHAR(50) UNIQUE NOT NULL,
  complainant_id UUID NOT NULL REFERENCES users(id),
  parcel_id UUID REFERENCES parcels(id),
  subject VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'open' 
    CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  priority VARCHAR(20) DEFAULT 'medium' 
    CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  assigned_to UUID REFERENCES users(id),
  resolved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_complaints_complainant ON complaints(complainant_id);
CREATE INDEX idx_complaints_status ON complaints(status);
```

### Notifications Table
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info' 
    CHECK (type IN ('info', 'success', 'warning', 'error')),
  read BOOLEAN DEFAULT false,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);
```

### Survey Data Table
```sql
CREATE TABLE survey_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parcel_id UUID NOT NULL REFERENCES parcels(id) ON DELETE CASCADE,
  surveyor_id UUID NOT NULL REFERENCES users(id),
  geojson_data JSONB NOT NULL,
  accuracy_level DECIMAL(5, 2), -- in meters
  survey_date TIMESTAMP NOT NULL,
  verified BOOLEAN DEFAULT false,
  verified_by UUID REFERENCES users(id),
  verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_survey_parcel ON survey_data(parcel_id);
CREATE INDEX idx_survey_surveyor ON survey_data(surveyor_id);
```

### Audit Logs Table
```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(100),
  resource_id UUID,
  details JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at);
```

---

## API Endpoints Specification

### Authentication Endpoints

#### POST `/api/auth/register`
Register a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "phone": "+237671234567",
  "role": "citizen"
}
```

**Response (201):**
```json
{
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+237671234567",
    "role": "citizen"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### POST `/api/auth/login`
Authenticate user and get token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "citizen"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### POST `/api/auth/logout`
Logout user (invalidate token if using token blacklist).

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

#### GET `/api/auth/verify`
Verify JWT token and get current user.

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "id": "uuid",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "citizen"
}
```

---

### Applications Endpoints

#### GET `/api/applications`
Get all applications (Officer/Admin only).

**Query Parameters:**
- `status`: Filter by status (pending, under_review, approved, rejected)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "applicationNumber": "APP-2024-001",
      "applicantName": "John Doe",
      "applicantEmail": "john@example.com",
      "applicantPhone": "+237671234567",
      "parcelLocation": "Douala, Littoral Region",
      "area": 500.5,
      "status": "pending",
      "documents": ["doc1.pdf", "doc2.pdf"],
      "submittedAt": "2024-01-10T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

#### GET `/api/applications/my`
Get current user's applications (Citizen only).

**Response (200):**
```json
[
  {
    "id": "uuid",
    "applicationNumber": "APP-2024-001",
    "applicantName": "John Doe",
    "applicantEmail": "john@example.com",
    "applicantPhone": "+237671234567",
    "parcelLocation": "Douala, Littoral Region",
    "area": 500.5,
    "status": "pending",
    "documents": ["doc1.pdf", "doc2.pdf"],
    "submittedAt": "2024-01-10T10:00:00Z"
  }
]
```

#### GET `/api/applications/:id`
Get application by ID.

**Response (200):**
```json
{
  "id": "uuid",
  "applicationNumber": "APP-2024-001",
  "applicantName": "John Doe",
  "applicantEmail": "john@example.com",
  "applicantPhone": "+237671234567",
  "parcelLocation": "Douala, Littoral Region",
  "area": 500.5,
  "status": "pending",
  "documents": [
    {
      "id": "uuid",
      "fileName": "identity_card.pdf",
      "fileUrl": "/uploads/documents/identity_card.pdf",
      "uploadedAt": "2024-01-10T10:00:00Z"
    }
  ],
  "submittedAt": "2024-01-10T10:00:00Z",
  "reviewedAt": null,
  "reviewedBy": null,
  "comments": null
}
```

#### POST `/api/applications`
Create new land application (Citizen only).

**Content-Type:** `multipart/form-data`

**Form Data:**
- `parcelLocation`: String
- `area`: Number
- `documents`: File[] (PDF, max 5MB each)

**Response (201):**
```json
{
  "id": "uuid",
  "applicationNumber": "APP-2024-001",
  "applicantName": "John Doe",
  "applicantEmail": "john@example.com",
  "applicantPhone": "+237671234567",
  "parcelLocation": "Douala, Littoral Region",
  "area": 500.5,
  "status": "pending",
  "documents": ["doc1.pdf", "doc2.pdf"],
  "submittedAt": "2024-01-10T10:00:00Z"
}
```

#### PATCH `/api/applications/:id/status`
Update application status (Officer/Admin only).

**Request Body:**
```json
{
  "status": "approved",
  "comments": "All documents verified. Application approved."
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "applicationNumber": "APP-2024-001",
  "status": "approved",
  "reviewedAt": "2024-01-11T15:30:00Z",
  "reviewedBy": "Officer Name",
  "comments": "All documents verified. Application approved."
}
```

---

### Parcels Endpoints

#### GET `/api/parcels`
Get all land parcels.

**Query Parameters:**
- `status`: Filter by status
- `page`: Page number
- `limit`: Items per page

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "parcelNumber": "PRC-2024-001",
      "location": "Douala, Littoral",
      "area": 500.5,
      "owner": "John Doe",
      "status": "owned",
      "coordinates": [[...], [...], [...], [...]],
      "createdAt": "2024-01-10T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

#### GET `/api/parcels/:id`
Get parcel by ID.

**Response (200):**
```json
{
  "id": "uuid",
  "parcelNumber": "PRC-2024-001",
  "location": "Douala, Littoral",
  "area": 500.5,
  "owner": "John Doe",
  "ownerId": "uuid",
  "status": "owned",
  "coordinates": [[...], [...], [...], [...]],
  "surveyData": {
    "surveyorName": "Jane Smith",
    "surveyDate": "2024-01-05T10:00:00Z",
    "accuracy": 0.5
  },
  "createdAt": "2024-01-10T10:00:00Z"
}
```

#### POST `/api/parcels/verify`
Verify land ownership.

**Request Body:**
```json
{
  "parcelNumber": "PRC-2024-001",
  "location": "Douala, Littoral"
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "parcelNumber": "PRC-2024-001",
  "location": "Douala, Littoral",
  "area": 500.5,
  "owner": "John Doe",
  "status": "owned",
  "coordinates": [[...], [...], [...], [...]],
  "createdAt": "2024-01-10T10:00:00Z"
}
```

**Response (404):**
```json
{
  "error": "Parcel not found"
}
```

#### POST `/api/parcels/:id/survey`
Upload survey data for a parcel (Surveyor only).

**Request Body:**
```json
{
  "geoJsonData": {
    "type": "Feature",
    "geometry": {
      "type": "Polygon",
      "coordinates": [[[...], [...], [...], [...]]]
    },
    "properties": {
      "accuracy": 0.5,
      "surveyDate": "2024-01-05T10:00:00Z"
    }
  }
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "parcelNumber": "PRC-2024-001",
  "coordinates": [[...], [...], [...], [...]],
  "surveyData": {
    "id": "uuid",
    "surveyorName": "Jane Smith",
    "surveyDate": "2024-01-05T10:00:00Z",
    "verified": false
  }
}
```

---

### Notifications Endpoints

#### GET `/api/notifications`
Get user's notifications.

**Response (200):**
```json
[
  {
    "id": "uuid",
    "message": "Your application APP-2024-001 has been approved",
    "type": "success",
    "timestamp": "2024-01-11T15:30:00Z",
    "read": false
  }
]
```

#### PATCH `/api/notifications/:id/read`
Mark notification as read.

**Response (200):**
```json
{
  "message": "Notification marked as read"
}
```

#### PATCH `/api/notifications/read-all`
Mark all notifications as read.

**Response (200):**
```json
{
  "message": "All notifications marked as read"
}
```

---

### Complaints Endpoints

#### GET `/api/complaints`
Get complaints (paginated).

**Query Parameters:**
- `status`: Filter by status
- `priority`: Filter by priority
- `page`: Page number
- `limit`: Items per page

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "complaintNumber": "CMP-2024-001",
      "complainantName": "John Doe",
      "subject": "Land boundary dispute",
      "description": "...",
      "status": "open",
      "priority": "high",
      "createdAt": "2024-01-10T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

#### POST `/api/complaints`
Submit a complaint.

**Request Body:**
```json
{
  "parcelId": "uuid",
  "subject": "Land boundary dispute",
  "description": "There is a boundary dispute with neighboring parcel...",
  "priority": "high"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "complaintNumber": "CMP-2024-001",
  "complainantName": "John Doe",
  "subject": "Land boundary dispute",
  "status": "open",
  "priority": "high",
  "createdAt": "2024-01-10T10:00:00Z"
}
```

#### PATCH `/api/complaints/:id/status`
Update complaint status (Officer/Admin only).

**Request Body:**
```json
{
  "status": "resolved",
  "resolution": "Boundary has been re-surveyed and marked correctly"
}
```

---

### Admin/Reports Endpoints

#### GET `/api/admin/stats`
Get system statistics (Admin only).

**Response (200):**
```json
{
  "users": {
    "total": 1500,
    "citizens": 1200,
    "officers": 50,
    "surveyors": 30,
    "admins": 5
  },
  "applications": {
    "total": 450,
    "pending": 120,
    "underReview": 80,
    "approved": 200,
    "rejected": 50
  },
  "parcels": {
    "total": 800,
    "owned": 600,
    "available": 200
  },
  "complaints": {
    "total": 75,
    "open": 30,
    "inProgress": 25,
    "resolved": 15,
    "closed": 5
  }
}
```

#### GET `/api/admin/reports/applications`
Generate application reports.

**Query Parameters:**
- `startDate`: ISO date string
- `endDate`: ISO date string
- `status`: Filter by status

**Response (200):**
```json
{
  "period": {
    "startDate": "2024-01-01",
    "endDate": "2024-01-31"
  },
  "summary": {
    "total": 120,
    "approved": 60,
    "rejected": 10,
    "pending": 50
  },
  "chartData": [
    { "date": "2024-01-01", "count": 5 },
    { "date": "2024-01-02", "count": 8 }
  ]
}
```

---

## Authentication & Authorization

### JWT Strategy

1. **Token Generation:**
   - Use JWT with HS256 or RS256 algorithm
   - Include user ID, email, and role in payload
   - Set expiration (e.g., 24 hours for access token)

```javascript
// Example JWT payload
{
  "sub": "user-uuid",
  "email": "john@example.com",
  "role": "citizen",
  "iat": 1704902400,
  "exp": 1704988800
}
```

2. **Token Validation:**
   - Verify token signature
   - Check expiration
   - Extract user information

3. **Refresh Token (Optional):**
   - Issue long-lived refresh tokens (7-30 days)
   - Store in HTTP-only cookies
   - Implement `/api/auth/refresh` endpoint

### Role-Based Access Control (RBAC)

**Middleware Implementation:**

```javascript
// Example middleware (Node.js/Express)
function authorize(allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    
    next();
  };
}

// Usage
app.get('/api/applications', authorize(['officer', 'admin']), getApplications);
```

**Permission Matrix:**

| Endpoint | Citizen | Officer | Surveyor | Admin |
|----------|---------|---------|----------|-------|
| POST /applications | ✓ | ✗ | ✗ | ✗ |
| GET /applications | ✗ | ✓ | ✗ | ✓ |
| GET /applications/my | ✓ | ✗ | ✗ | ✗ |
| PATCH /applications/:id/status | ✗ | ✓ | ✗ | ✓ |
| POST /parcels/:id/survey | ✗ | ✗ | ✓ | ✓ |
| GET /admin/* | ✗ | ✗ | ✗ | ✓ |

---

## File Upload Strategy

### Storage Options

1. **Local Filesystem** (Development/Small Scale)
   - Store in `/uploads` directory
   - Organize by year/month: `/uploads/2024/01/`

2. **AWS S3** (Production Recommended)
   - Scalable and reliable
   - Use presigned URLs for secure access
   - Enable versioning

3. **MinIO** (Self-hosted Alternative)
   - S3-compatible object storage
   - Good for on-premise deployments

### Implementation

```javascript
// Example using Multer (Node.js)
import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = `uploads/${new Date().getFullYear()}/${new Date().getMonth() + 1}`;
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// Route
app.post('/api/applications', upload.array('documents', 10), createApplication);
```

### File Security

1. **Validation:**
   - Check file type (MIME type + extension)
   - Limit file size
   - Scan for malware (optional)

2. **Access Control:**
   - Generate signed URLs for downloads
   - Verify user permissions before serving files
   - Set expiration on download links

3. **Storage:**
   - Store files outside web root
   - Use unique filenames (UUID)
   - Maintain metadata in database

---

## GIS Data Handling

### PostGIS Setup

```sql
-- Enable PostGIS extension
CREATE EXTENSION postgis;

-- Create spatial index
CREATE INDEX idx_parcels_geometry ON parcels USING GIST(coordinates);

-- Example spatial queries
-- Find parcels within a boundary
SELECT * FROM parcels
WHERE ST_Within(
  coordinates,
  ST_GeomFromGeoJSON('{"type":"Polygon","coordinates":[[[...]]]}')
);

-- Calculate parcel area
SELECT parcel_number, ST_Area(coordinates::geography) / 10000 as area_hectares
FROM parcels;

-- Find neighboring parcels
SELECT p2.parcel_number
FROM parcels p1
JOIN parcels p2 ON ST_Touches(p1.coordinates, p2.coordinates)
WHERE p1.id = 'target-parcel-id';
```

### GeoJSON Handling

```javascript
// Example: Convert GeoJSON to PostGIS geometry
import { wellknown } from 'wellknown';

function convertGeoJSONToWKT(geojson) {
  return wellknown.stringify(geojson);
}

// In database query
const wkt = convertGeoJSONToWKT(surveyData.geometry);
await db.query(
  'UPDATE parcels SET coordinates = ST_GeomFromText($1, 4326) WHERE id = $2',
  [wkt, parcelId]
);
```

### Coordinate Reference System

- Use **EPSG:4326** (WGS 84) for consistency with frontend (OpenLayers)
- Store coordinates in longitude, latitude order
- Validate coordinate bounds for Cameroon:
  - Latitude: 1.65° N to 13.08° N
  - Longitude: 8.50° E to 16.19° E

---

## Project Structure

### Node.js/Express Example

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   ├── auth.ts
│   │   └── upload.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── applications.controller.ts
│   │   ├── parcels.controller.ts
│   │   ├── complaints.controller.ts
│   │   └── notifications.controller.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── authorize.middleware.ts
│   │   ├── validate.middleware.ts
│   │   └── error.middleware.ts
│   ├── models/
│   │   ├── user.model.ts
│   │   ├── application.model.ts
│   │   ├── parcel.model.ts
│   │   └── ...
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── applications.routes.ts
│   │   ├── parcels.routes.ts
│   │   └── index.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── email.service.ts
│   │   ├── notification.service.ts
│   │   └── storage.service.ts
│   ├── utils/
│   │   ├── jwt.ts
│   │   ├── password.ts
│   │   └── validators.ts
│   ├── types/
│   │   └── index.ts
│   ├── app.ts
│   └── server.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── uploads/
├── tests/
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

### Environment Variables

```env
# Server
NODE_ENV=development
PORT=3000
API_BASE_URL=http://localhost:3000/api

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dlmas_db
DATABASE_POOL_SIZE=20

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=your-refresh-token-secret
JWT_REFRESH_EXPIRES_IN=7d

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=application/pdf,image/jpeg,image/png

# AWS S3 (if using)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET=dlmas-documents
AWS_S3_REGION=us-east-1

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@dlmas.gov.cm
SMTP_PASSWORD=your-email-password
SMTP_FROM=DLMAS <noreply@dlmas.gov.cm>

# Redis (optional)
REDIS_URL=redis://localhost:6379

# CORS
CORS_ORIGIN=http://localhost:5173

# Logging
LOG_LEVEL=info
```

---

## Security Considerations

### 1. Input Validation
- Validate all user inputs
- Use schema validation (Zod, Joi, or Pydantic)
- Sanitize data before database queries

### 2. SQL Injection Prevention
- Use parameterized queries (ORM handles this)
- Never concatenate user input into SQL

### 3. XSS Prevention
- Sanitize HTML content
- Set proper Content-Security-Policy headers

### 4. CSRF Protection
- Use CSRF tokens for state-changing operations
- Validate Origin/Referer headers

### 5. Rate Limiting
```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP'
});

app.use('/api/', limiter);
```

### 6. CORS Configuration
```javascript
import cors from 'cors';

app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### 7. Password Security
- Hash passwords with bcrypt (cost factor: 10-12)
- Enforce strong password requirements
- Implement password reset with time-limited tokens

### 8. HTTPS
- Use HTTPS in production
- Redirect HTTP to HTTPS
- Set secure flags on cookies

### 9. Error Handling
- Don't expose sensitive error details to clients
- Log detailed errors server-side
- Return generic error messages

### 10. Audit Logging
- Log all authentication attempts
- Log critical operations (status changes, deletions)
- Track IP addresses and user agents

---

## Deployment Guide

### Prerequisites
- Server with Node.js 20+ (or Python 3.11+)
- PostgreSQL 15+ with PostGIS
- Nginx (reverse proxy)
- SSL certificate (Let's Encrypt)
- Domain name

### Steps

#### 1. Server Setup (Ubuntu/Debian)

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL and PostGIS
sudo apt install -y postgresql postgresql-contrib postgis

# Install Nginx
sudo apt install -y nginx

# Install Certbot for SSL
sudo apt install -y certbot python3-certbot-nginx
```

#### 2. Database Setup

```bash
# Create database
sudo -u postgres psql
CREATE DATABASE dlmas_db;
CREATE USER dlmas_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE dlmas_db TO dlmas_user;
\c dlmas_db
CREATE EXTENSION postgis;
\q
```

#### 3. Application Deployment

```bash
# Clone repository
git clone <backend-repo-url> /var/www/dlmas-backend
cd /var/www/dlmas-backend

# Install dependencies
npm install --production

# Setup environment
cp .env.example .env
nano .env  # Edit with production values

# Run migrations
npx prisma migrate deploy

# Build application
npm run build

# Install PM2 for process management
npm install -g pm2

# Start application
pm2 start dist/server.js --name dlmas-api
pm2 save
pm2 startup
```

#### 4. Nginx Configuration

```nginx
# /etc/nginx/sites-available/dlmas-api
server {
    listen 80;
    server_name api.dlmas.gov.cm;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Increase timeout for large file uploads
        proxy_read_timeout 300;
        proxy_connect_timeout 300;
        proxy_send_timeout 300;
    }
    
    # File upload size limit
    client_max_body_size 10M;
}

# Enable site
sudo ln -s /etc/nginx/sites-available/dlmas-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 5. SSL Certificate

```bash
# Obtain SSL certificate
sudo certbot --nginx -d api.dlmas.gov.cm

# Auto-renewal
sudo certbot renew --dry-run
```

#### 6. Firewall Configuration

```bash
# Configure UFW
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

#### 7. Monitoring & Logs

```bash
# View application logs
pm2 logs dlmas-api

# Monitor resources
pm2 monit

# Setup log rotation
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 30
```

### Docker Deployment (Alternative)

```dockerfile
# Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/server.js"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://dlmas_user:password@db:5432/dlmas_db
    depends_on:
      - db
    volumes:
      - ./uploads:/app/uploads
    restart: unless-stopped

  db:
    image: postgis/postgis:15-3.3
    environment:
      - POSTGRES_DB=dlmas_db
      - POSTGRES_USER=dlmas_user
      - POSTGRES_PASSWORD=secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - api
    restart: unless-stopped

volumes:
  postgres_data:
```

---

## Next Steps

1. **Choose Technology Stack**: Decide on Node.js/Express, Python/FastAPI, or Laravel
2. **Setup Development Environment**: Install PostgreSQL with PostGIS
3. **Initialize Project**: Create project structure and install dependencies
4. **Database Schema**: Implement database migrations
5. **Authentication**: Implement JWT authentication system
6. **Core Endpoints**: Build applications, parcels, and notifications APIs
7. **File Upload**: Implement document upload functionality
8. **GIS Integration**: Set up PostGIS and spatial queries
9. **Testing**: Write unit and integration tests
10. **Documentation**: Generate API documentation (Swagger/OpenAPI)
11. **Deployment**: Deploy to production server

## Additional Resources

- **PostGIS Documentation**: https://postgis.net/documentation/
- **GeoJSON Specification**: https://geojson.org/
- **JWT Best Practices**: https://tools.ietf.org/html/rfc8725
- **OWASP Security Guide**: https://owasp.org/www-project-top-ten/

---

**Document Version**: 1.0  
**Last Updated**: 2026-01-10  
**Contact**: Technical Team