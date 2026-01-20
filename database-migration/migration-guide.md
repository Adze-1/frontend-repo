# Database Migration: MongoDB to PostgreSQL on RDS

## Overview
This guide walks through migrating your DLMAS MongoDB database to Amazon RDS PostgreSQL for better relational data management and AWS integration.

## Why PostgreSQL?
- Better suited for structured land record data
- ACID compliance for critical transactions
- Better geospatial support with PostGIS extension
- Easier backup and replication in AWS

## Migration Steps

### Step 1: Analyze Current MongoDB Schema

```bash
# Export current MongoDB data
cd server
mongodump --uri="mongodb://localhost:27017/dlmas" --out=./backup

# Analyze collections
mongo dlmas --eval "db.getCollectionNames()"
```

### Step 2: Design PostgreSQL Schema

Create tables matching your Mongoose models:

```sql
-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(50) NOT NULL,
    phone VARCHAR(20),
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Applications table
CREATE TABLE applications (
    id SERIAL PRIMARY KEY,
    application_number VARCHAR(50) UNIQUE NOT NULL,
    applicant_id INTEGER REFERENCES users(id),
    type VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    parcel_id VARCHAR(100),
    documents JSONB,
    submitted_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_date TIMESTAMP,
    reviewer_id INTEGER REFERENCES users(id),
    comments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Parcels table (land parcels)
CREATE TABLE parcels (
    id SERIAL PRIMARY KEY,
    parcel_number VARCHAR(100) UNIQUE NOT NULL,
    owner_id INTEGER REFERENCES users(id),
    address TEXT,
    area_sqm DECIMAL(12, 2),
    coordinates JSONB, -- Store GeoJSON
    land_use VARCHAR(100),
    zoning VARCHAR(100),
    status VARCHAR(50),
    documents JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications table
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    title VARCHAR(255),
    message TEXT,
    type VARCHAR(50),
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Complaints table
CREATE TABLE complaints (
    id SERIAL PRIMARY KEY,
    complaint_number VARCHAR(50) UNIQUE NOT NULL,
    complainant_id INTEGER REFERENCES users(id),
    application_id INTEGER REFERENCES applications(id),
    subject VARCHAR(255),
    description TEXT,
    status VARCHAR(50) DEFAULT 'open',
    priority VARCHAR(20) DEFAULT 'medium',
    assigned_to INTEGER REFERENCES users(id),
    resolution TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP
);

-- Documents table
CREATE TABLE documents (
    id SERIAL PRIMARY KEY,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INTEGER,
    mime_type VARCHAR(100),
    s3_key VARCHAR(500), -- S3 object key
    uploaded_by INTEGER REFERENCES users(id),
    related_to VARCHAR(50), -- 'application', 'parcel', 'complaint'
    related_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_applicant ON applications(applicant_id);
CREATE INDEX idx_parcels_owner ON parcels(owner_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_complaints_status ON complaints(status);
```

### Step 3: Install PostgreSQL Adapter

```bash
cd server
npm install pg sequelize
```

### Step 4: Create Sequelize Models

See `server/src/models-postgres/` for new model definitions

### Step 5: Data Migration Script

```javascript
// server/src/scripts/migrate-to-postgres.js
import mongoose from 'mongoose';
import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

// MongoDB connection
await mongoose.connect(process.env.MONGODB_URI);

// PostgreSQL connection
const sequelize = new Sequelize(process.env.POSTGRES_URI, {
  dialect: 'postgres',
  logging: console.log,
});

async function migrateUsers() {
  const MongoUser = mongoose.model('User');
  const users = await MongoUser.find({});
  
  for (const user of users) {
    await sequelize.query(`
      INSERT INTO users (email, password_hash, first_name, last_name, role, phone, status, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (email) DO NOTHING
    `, {
      bind: [
        user.email,
        user.password,
        user.firstName,
        user.lastName,
        user.role,
        user.phone,
        user.status,
        user.createdAt
      ]
    });
  }
  console.log(`Migrated ${users.length} users`);
}

async function migrateApplications() {
  // Similar pattern for applications
}

// Run all migrations
async function runMigration() {
  try {
    await migrateUsers();
    await migrateApplications();
    // ... other migrations
    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await mongoose.disconnect();
    await sequelize.close();
  }
}

runMigration();
```

### Step 6: Update Backend Code

Replace Mongoose with Sequelize in your routes and controllers.

### Step 7: Test Migration

```bash
# Run migration
npm run migrate-to-postgres

# Verify data
psql -h your-rds-endpoint.rds.amazonaws.com -U dlmasadmin -d dlmas
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM applications;
```

### Step 8: Update Environment Variables

```env
# Remove MongoDB
# MONGODB_URI=mongodb://localhost:27017/dlmas

# Add PostgreSQL
POSTGRES_URI=postgresql://dlmasadmin:password@dlmas-db.xxxxxx.us-east-1.rds.amazonaws.com:5432/dlmas
```

## Rollback Plan

1. Keep MongoDB backup for 30 days
2. Run parallel systems during transition
3. Compare data integrity daily
4. Have restore procedure documented

## PostGIS for Geospatial Data

```sql
-- Enable PostGIS extension
CREATE EXTENSION postgis;

-- Add geometry column to parcels
ALTER TABLE parcels ADD COLUMN geom geometry(Polygon, 4326);

-- Create spatial index
CREATE INDEX idx_parcels_geom ON parcels USING GIST(geom);

-- Example: Insert parcel with geometry
INSERT INTO parcels (parcel_number, geom)
VALUES (
  'P-2024-001',
  ST_GeomFromGeoJSON('{"type":"Polygon","coordinates":[[[30.0, -1.0], [30.1, -1.0], [30.1, -1.1], [30.0, -1.1], [30.0, -1.0]]]}')
);
```

## Performance Optimization

```sql
-- Update statistics
ANALYZE;

-- Create materialized view for frequent queries
CREATE MATERIALIZED VIEW application_summary AS
SELECT 
  status,
  COUNT(*) as count,
  AVG(EXTRACT(EPOCH FROM (reviewed_date - submitted_date))/86400) as avg_processing_days
FROM applications
GROUP BY status;

-- Refresh periodically
REFRESH MATERIALIZED VIEW application_summary;
```

## Monitoring

```sql
-- Check active connections
SELECT count(*) FROM pg_stat_activity;

-- Check database size
SELECT pg_size_pretty(pg_database_size('dlmas'));

-- Check slow queries
SELECT query, mean_exec_time 
FROM pg_stat_statements 
ORDER BY mean_exec_time DESC 
LIMIT 10;
```