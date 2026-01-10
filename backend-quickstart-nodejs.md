# DLMAS Backend - Node.js/Express Quick Start Guide

This guide will help you set up the DLMAS backend using Node.js, Express, TypeScript, Prisma, and PostgreSQL.

## Prerequisites

- Node.js 20+ installed
- PostgreSQL 15+ installed
- Git installed
- Code editor (VS Code recommended)

## Step 1: Initialize Project

```bash
# Create project directory
mkdir dlmas-backend
cd dlmas-backend

# Initialize npm project
npm init -y

# Initialize TypeScript
npm install -D typescript @types/node ts-node nodemon
npx tsc --init
```

## Step 2: Install Dependencies

```bash
# Core dependencies
npm install express cors dotenv
npm install @prisma/client bcryptjs jsonwebtoken
npm install multer express-validator

# Development dependencies
npm install -D @types/express @types/cors @types/bcryptjs @types/jsonwebtoken @types/multer
npm install -D prisma tsx

# Optional but recommended
npm install helmet express-rate-limit morgan winston
```

## Step 3: Configure TypeScript

Update `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

## Step 4: Setup Prisma

```bash
# Initialize Prisma
npx prisma init

# This creates:
# - prisma/schema.prisma
# - .env file
```

Update `prisma/schema.prisma`:

```prisma
generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
}

datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  extensions = [postgis(schema: "public")]
}

model User {
  id            String   @id @default(uuid())
  name          String
  email         String   @unique
  phone         String?
  passwordHash  String   @map("password_hash")
  role          UserRole
  isActive      Boolean  @default(true) @map("is_active")
  emailVerified Boolean  @default(false) @map("email_verified")
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")

  applications        Application[]
  reviewedApplications Application[]     @relation("ReviewedBy")
  complaints          Complaint[]
  assignedComplaints  Complaint[]       @relation("AssignedTo")
  notifications       Notification[]
  surveyData          SurveyData[]
  auditLogs           AuditLog[]

  @@map("users")
}

enum UserRole {
  citizen
  officer
  surveyor
  admin
}

model Application {
  id                String            @id @default(uuid())
  applicationNumber String            @unique @map("application_number")
  applicantId       String            @map("applicant_id")
  parcelLocation    String            @map("parcel_location")
  area              Decimal           @db.Decimal(10, 2)
  status            ApplicationStatus @default(pending)
  submittedAt       DateTime          @default(now()) @map("submitted_at")
  reviewedAt        DateTime?         @map("reviewed_at")
  reviewedBy        String?           @map("reviewed_by")
  comments          String?
  createdAt         DateTime          @default(now()) @map("created_at")
  updatedAt         DateTime          @updatedAt @map("updated_at")

  applicant User                    @relation(fields: [applicantId], references: [id], onDelete: Cascade)
  reviewer  User?                   @relation("ReviewedBy", fields: [reviewedBy], references: [id])
  documents ApplicationDocument[]

  @@index([applicantId])
  @@index([status])
  @@map("applications")
}

enum ApplicationStatus {
  pending
  under_review
  approved
  rejected
}

model ApplicationDocument {
  id            String   @id @default(uuid())
  applicationId String   @map("application_id")
  documentType  String?  @map("document_type")
  fileName      String   @map("file_name")
  filePath      String   @map("file_path")
  fileSize      Int?     @map("file_size")
  mimeType      String?  @map("mime_type")
  uploadedAt    DateTime @default(now()) @map("uploaded_at")

  application Application @relation(fields: [applicationId], references: [id], onDelete: Cascade)

  @@index([applicationId])
  @@map("application_documents")
}

model Parcel {
  id           String   @id @default(uuid())
  parcelNumber String   @unique @map("parcel_number")
  location     String
  area         Decimal  @db.Decimal(10, 2)
  ownerId      String?  @map("owner_id")
  status       String   @default("available")
  // Store as JSON for now, convert to PostGIS geometry later
  coordinates  Json?
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  complaints Complaint[]
  surveyData SurveyData[]

  @@index([parcelNumber])
  @@index([ownerId])
  @@map("parcels")
}

model Complaint {
  id              String          @id @default(uuid())
  complaintNumber String          @unique @map("complaint_number")
  complainantId   String          @map("complainant_id")
  parcelId        String?         @map("parcel_id")
  subject         String
  description     String
  status          ComplaintStatus @default(open)
  priority        Priority        @default(medium)
  assignedTo      String?         @map("assigned_to")
  resolvedAt      DateTime?       @map("resolved_at")
  createdAt       DateTime        @default(now()) @map("created_at")
  updatedAt       DateTime        @updatedAt @map("updated_at")

  complainant Complainant @relation(fields: [complainantId], references: [id])
  parcel      Parcel?     @relation(fields: [parcelId], references: [id])
  assignee    User?       @relation("AssignedTo", fields: [assignedTo], references: [id])

  @@index([complainantId])
  @@index([status])
  @@map("complaints")
}

enum ComplaintStatus {
  open
  in_progress
  resolved
  closed
}

enum Priority {
  low
  medium
  high
  urgent
}

model Notification {
  id        String           @id @default(uuid())
  userId    String           @map("user_id")
  message   String
  type      NotificationType @default(info)
  read      Boolean          @default(false)
  metadata  Json?
  createdAt DateTime         @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([read])
  @@map("notifications")
}

enum NotificationType {
  info
  success
  warning
  error
}

model SurveyData {
  id             String    @id @default(uuid())
  parcelId       String    @map("parcel_id")
  surveyorId     String    @map("surveyor_id")
  geojsonData    Json      @map("geojson_data")
  accuracyLevel  Decimal?  @map("accuracy_level") @db.Decimal(5, 2)
  surveyDate     DateTime  @map("survey_date")
  verified       Boolean   @default(false)
  verifiedBy     String?   @map("verified_by")
  verifiedAt     DateTime? @map("verified_at")
  createdAt      DateTime  @default(now()) @map("created_at")

  parcel   Parcel @relation(fields: [parcelId], references: [id], onDelete: Cascade)
  surveyor User   @relation(fields: [surveyorId], references: [id])

  @@index([parcelId])
  @@index([surveyorId])
  @@map("survey_data")
}

model AuditLog {
  id           String   @id @default(uuid())
  userId       String?  @map("user_id")
  action       String
  resourceType String?  @map("resource_type")
  resourceId   String?  @map("resource_id")
  details      Json?
  ipAddress    String?  @map("ip_address")
  userAgent    String?  @map("user_agent")
  createdAt    DateTime @default(now()) @map("created_at")

  user User? @relation(fields: [userId], references: [id])

  @@index([userId])
  @@index([resourceType, resourceId])
  @@index([createdAt])
  @@map("audit_logs")
}
```

## Step 5: Create Environment File

Create `.env`:

```env
# Server
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/dlmas_db?schema=public"

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880

# CORS
CORS_ORIGIN=http://localhost:5173
```

## Step 6: Project Structure

Create the following directory structure:

```
src/
├── config/
│   ├── database.ts
│   └── upload.ts
├── controllers/
│   ├── auth.controller.ts
│   ├── applications.controller.ts
│   └── parcels.controller.ts
├── middleware/
│   ├── auth.middleware.ts
│   ├── authorize.middleware.ts
│   └── error.middleware.ts
├── routes/
│   ├── auth.routes.ts
│   ├── applications.routes.ts
│   ├── parcels.routes.ts
│   └── index.ts
├── services/
│   ├── auth.service.ts
│   └── notification.service.ts
├── utils/
│   ├── jwt.ts
│   └── password.ts
├── types/
│   └── index.ts
├── app.ts
└── server.ts
```

## Step 7: Implement Core Files

### `src/config/database.ts`

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export default prisma;
```

### `src/utils/password.ts`

```typescript
import bcrypt from 'bcryptjs';

export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};
```

### `src/utils/jwt.ts`

```typescript
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

export const verifyToken = (token: string): JWTPayload => {
  return jwt.verify(token, JWT_SECRET) as JWTPayload;
};
```

### `src/middleware/auth.middleware.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import prisma from '../config/database';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = verifyToken(token);
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};
```

### `src/middleware/authorize.middleware.ts`

```typescript
import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';

export const authorize = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    next();
  };
};
```

### `src/controllers/auth.controller.ts`

```typescript
import { Request, Response } from 'express';
import prisma from '../config/database';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { AuthRequest } from '../middleware/auth.middleware';

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone, role } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role: role || 'citizen',
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
      },
    });

    // Generate token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.status(201).json({ user, token });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isValidPassword = await comparePassword(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const verify = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const logout = async (req: Request, res: Response) => {
  // In a stateless JWT setup, logout is handled client-side
  // Optionally implement token blacklist here
  res.json({ message: 'Logged out successfully' });
};
```

### `src/routes/auth.routes.ts`

```typescript
import { Router } from 'express';
import { register, login, verify, logout } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/verify', authenticate, verify);
router.post('/logout', authenticate, logout);

export default router;
```

### `src/routes/index.ts`

```typescript
import { Router } from 'express';
import authRoutes from './auth.routes';
import applicationsRoutes from './applications.routes';
import parcelsRoutes from './parcels.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/applications', applicationsRoutes);
router.use('/parcels', parcelsRoutes);

export default router;
```

### `src/app.ts`

```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import routes from './routes';

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

export default app;
```

### `src/server.ts`

```typescript
import app from './app';
import prisma from './config/database';

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    // Test database connection
    await prisma.$connect();
    console.log('✅ Database connected');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📚 API available at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
```

## Step 8: Update package.json Scripts

```json
{
  "scripts": {
    "dev": "nodemon --exec tsx src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:studio": "prisma studio"
  }
}
```

## Step 9: Setup Database

```bash
# Create database (if not exists)
createdb dlmas_db

# Enable PostGIS
psql -d dlmas_db -c "CREATE EXTENSION IF NOT EXISTS postgis;"

# Run migrations
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate
```

## Step 10: Run Development Server

```bash
npm run dev
```

The server should now be running at `http://localhost:3000`

## Step 11: Test API

```bash
# Register a user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123!",
    "phone": "+237671234567",
    "role": "citizen"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

## Next Steps

1. Implement applications controller and routes
2. Implement parcels controller and routes
3. Add file upload functionality with Multer
4. Implement notifications
5. Add input validation with express-validator
6. Write tests
7. Setup logging
8. Add API documentation (Swagger)

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running: `pg_isready`
- Check DATABASE_URL in .env
- Ensure PostGIS extension is installed

### Prisma Issues
- Run `npx prisma generate` after schema changes
- Clear node_modules and reinstall if needed

### Port Already in Use
- Change PORT in .env
- Kill process using port: `lsof -ti:3000 | xargs kill` (macOS/Linux)

## Resources

- [Express.js Documentation](https://expressjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [JWT.io](https://jwt.io/)