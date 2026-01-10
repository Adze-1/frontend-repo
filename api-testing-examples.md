# DLMAS API Testing Examples

Complete collection of API endpoint examples for testing the DLMAS backend.

## Base URL
```
http://localhost:3000/api
```

## Tools

- **cURL**: Command line
- **Postman**: GUI-based (recommended for beginners)
- **Thunder Client**: VS Code extension
- **HTTPie**: User-friendly CLI alternative

---

## 1. Authentication Endpoints

### Register New User

**Citizen:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Citizen",
    "email": "alice@example.com",
    "password": "SecurePass123!",
    "phone": "+237671234567",
    "role": "citizen"
  }'
```

**Land Officer:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bob Officer",
    "email": "bob.officer@dlmas.gov.cm",
    "password": "OfficerPass123!",
    "phone": "+237672234567",
    "role": "officer"
  }'
```

**Surveyor:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Carol Surveyor",
    "email": "carol.surveyor@dlmas.gov.cm",
    "password": "SurveyPass123!",
    "phone": "+237673234567",
    "role": "surveyor"
  }'
```

**Admin:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "David Admin",
    "email": "david.admin@dlmas.gov.cm",
    "password": "AdminPass123!",
    "phone": "+237674234567",
    "role": "admin"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "SecurePass123!"
  }'
```

**Response:**
```json
{
  "user": {
    "id": "uuid-here",
    "name": "Alice Citizen",
    "email": "alice@example.com",
    "phone": "+237671234567",
    "role": "citizen"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Save the token for subsequent requests!**

### Verify Token

```bash
curl -X GET http://localhost:3000/api/auth/verify \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Logout

```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 2. Applications Endpoints

### Create Application (Citizen)

**With cURL (multipart form-data):**
```bash
curl -X POST http://localhost:3000/api/applications \
  -H "Authorization: Bearer YOUR_CITIZEN_TOKEN" \
  -F "parcelLocation=Douala, Littoral Region, Cameroon" \
  -F "area=500.5" \
  -F "documents=@/path/to/document1.pdf" \
  -F "documents=@/path/to/document2.pdf"
```

**Using Postman:**
1. Method: POST
2. URL: `http://localhost:3000/api/applications`
3. Headers: `Authorization: Bearer YOUR_CITIZEN_TOKEN`
4. Body → form-data:
   - parcelLocation: Douala, Littoral Region, Cameroon
   - area: 500.5
   - documents: [Select File]
   - documents: [Select File]

### Get My Applications (Citizen)

```bash
curl -X GET http://localhost:3000/api/applications/my \
  -H "Authorization: Bearer YOUR_CITIZEN_TOKEN"
```

### Get All Applications (Officer/Admin)

```bash
# Get all applications
curl -X GET http://localhost:3000/api/applications \
  -H "Authorization: Bearer YOUR_OFFICER_TOKEN"

# Filter by status
curl -X GET "http://localhost:3000/api/applications?status=pending" \
  -H "Authorization: Bearer YOUR_OFFICER_TOKEN"

# Pagination
curl -X GET "http://localhost:3000/api/applications?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_OFFICER_TOKEN"

# Combined filters
curl -X GET "http://localhost:3000/api/applications?status=pending&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_OFFICER_TOKEN"
```

### Get Application by ID

```bash
curl -X GET http://localhost:3000/api/applications/APPLICATION_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Update Application Status (Officer/Admin)

**Approve:**
```bash
curl -X PATCH http://localhost:3000/api/applications/APPLICATION_ID/status \
  -H "Authorization: Bearer YOUR_OFFICER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "approved",
    "comments": "All documents verified. Application approved."
  }'
```

**Reject:**
```bash
curl -X PATCH http://localhost:3000/api/applications/APPLICATION_ID/status \
  -H "Authorization: Bearer YOUR_OFFICER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "rejected",
    "comments": "Missing required documents. Please resubmit with complete documentation."
  }'
```

**Move to Review:**
```bash
curl -X PATCH http://localhost:3000/api/applications/APPLICATION_ID/status \
  -H "Authorization: Bearer YOUR_OFFICER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "under_review",
    "comments": "Application is under review by land office."
  }'
```

---

## 3. Parcels Endpoints

### Get All Parcels

```bash
# Get all
curl -X GET http://localhost:3000/api/parcels \
  -H "Authorization: Bearer YOUR_TOKEN"

# With pagination
curl -X GET "http://localhost:3000/api/parcels?page=1&limit=20" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Filter by status
curl -X GET "http://localhost:3000/api/parcels?status=owned" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Parcel by ID

```bash
curl -X GET http://localhost:3000/api/parcels/PARCEL_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Verify Land Ownership

**By Parcel Number:**
```bash
curl -X POST http://localhost:3000/api/parcels/verify \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "parcelNumber": "PRC-2024-001"
  }'
```

**By Location:**
```bash
curl -X POST http://localhost:3000/api/parcels/verify \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "location": "Douala, Littoral"
  }'
```

**Both:**
```bash
curl -X POST http://localhost:3000/api/parcels/verify \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "parcelNumber": "PRC-2024-001",
    "location": "Douala, Littoral"
  }'
```

### Upload Survey Data (Surveyor)

```bash
curl -X POST http://localhost:3000/api/parcels/PARCEL_ID/survey \
  -H "Authorization: Bearer YOUR_SURVEYOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "geoJsonData": {
      "type": "Feature",
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [9.7075, 4.0511],
            [9.7085, 4.0511],
            [9.7085, 4.0521],
            [9.7075, 4.0521],
            [9.7075, 4.0511]
          ]
        ]
      },
      "properties": {
        "accuracy": 0.5,
        "surveyDate": "2024-01-10T10:00:00Z"
      }
    }
  }'
```

---

## 4. Notifications Endpoints

### Get All Notifications

```bash
curl -X GET http://localhost:3000/api/notifications \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Mark as Read

```bash
curl -X PATCH http://localhost:3000/api/notifications/NOTIFICATION_ID/read \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Mark All as Read

```bash
curl -X PATCH http://localhost:3000/api/notifications/read-all \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 5. Complaints Endpoints

### Get Complaints

```bash
# Get all
curl -X GET http://localhost:3000/api/complaints \
  -H "Authorization: Bearer YOUR_TOKEN"

# Filter by status
curl -X GET "http://localhost:3000/api/complaints?status=open" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Filter by priority
curl -X GET "http://localhost:3000/api/complaints?priority=high" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Combined
curl -X GET "http://localhost:3000/api/complaints?status=open&priority=high&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Submit Complaint

```bash
curl -X POST http://localhost:3000/api/complaints \
  -H "Authorization: Bearer YOUR_CITIZEN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "parcelId": "PARCEL_UUID",
    "subject": "Land boundary dispute with neighbor",
    "description": "There is a boundary dispute with the neighboring parcel. The fence line does not match the surveyed boundaries.",
    "priority": "high"
  }'
```

### Get Complaint by ID

```bash
curl -X GET http://localhost:3000/api/complaints/COMPLAINT_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Update Complaint Status (Officer/Admin)

**Assign to Officer:**
```bash
curl -X PATCH http://localhost:3000/api/complaints/COMPLAINT_ID/assign \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "assignedTo": "OFFICER_USER_ID"
  }'
```

**Update Status:**
```bash
curl -X PATCH http://localhost:3000/api/complaints/COMPLAINT_ID/status \
  -H "Authorization: Bearer YOUR_OFFICER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "resolved",
    "resolution": "Boundary has been re-surveyed and markers placed correctly."
  }'
```

---

## 6. Admin/Reports Endpoints

### Get System Statistics

```bash
curl -X GET http://localhost:3000/api/admin/stats \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Generate Application Report

```bash
curl -X GET "http://localhost:3000/api/admin/reports/applications?startDate=2024-01-01&endDate=2024-01-31" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Get User Management

```bash
# Get all users
curl -X GET http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get user by ID
curl -X GET http://localhost:3000/api/admin/users/USER_ID \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Update user status
curl -X PATCH http://localhost:3000/api/admin/users/USER_ID \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "isActive": false
  }'
```

---

## Postman Collection

Import this JSON into Postman for quick testing:

```json
{
  "info": {
    "name": "DLMAS API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "header": [{"key": "Content-Type", "value": "application/json"}],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Test User\",\n  \"email\": \"test@example.com\",\n  \"password\": \"SecurePass123!\",\n  \"phone\": \"+237671234567\",\n  \"role\": \"citizen\"\n}"
            },
            "url": {"raw": "{{baseUrl}}/auth/register"}
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "header": [{"key": "Content-Type", "value": "application/json"}],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"test@example.com\",\n  \"password\": \"SecurePass123!\"\n}"
            },
            "url": {"raw": "{{baseUrl}}/auth/login"}
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000/api"
    }
  ]
}
```

---

## Environment Variables for Postman

Create an environment with these variables:

- `baseUrl`: `http://localhost:3000/api`
- `citizenToken`: (set after citizen login)
- `officerToken`: (set after officer login)
- `surveyorToken`: (set after surveyor login)
- `adminToken`: (set after admin login)

---

## Common HTTP Status Codes

- **200 OK**: Success
- **201 Created**: Resource created successfully
- **400 Bad Request**: Invalid input
- **401 Unauthorized**: Missing or invalid token
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

---

## Testing Workflow

1. **Register users** for each role (citizen, officer, surveyor, admin)
2. **Login** with each user to get tokens
3. **Create applications** as citizen
4. **Review applications** as officer
5. **Upload survey data** as surveyor
6. **View reports** as admin

---

## Automated Testing Script

```bash
#!/bin/bash

BASE_URL="http://localhost:3000/api"

echo "🧪 Testing DLMAS API"

# Register citizen
echo "\n📝 Registering citizen..."
CITIZEN_RESPONSE=$(curl -s -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Citizen",
    "email": "citizen@test.com",
    "password": "Test123!",
    "phone": "+237671234567",
    "role": "citizen"
  }')

CITIZEN_TOKEN=$(echo $CITIZEN_RESPONSE | jq -r '.token')
echo "✅ Citizen token: ${CITIZEN_TOKEN:0:20}..."

# Register officer
echo "\n📝 Registering officer..."
OFFICER_RESPONSE=$(curl -s -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Officer",
    "email": "officer@test.com",
    "password": "Test123!",
    "phone": "+237672234567",
    "role": "officer"
  }')

OFFICER_TOKEN=$(echo $OFFICER_RESPONSE | jq -r '.token')
echo "✅ Officer token: ${OFFICER_TOKEN:0:20}..."

# Test authentication
echo "\n🔐 Testing authentication..."
curl -s -X GET $BASE_URL/auth/verify \
  -H "Authorization: Bearer $CITIZEN_TOKEN" | jq

echo "\n✅ All tests completed!"
```

Save as `test-api.sh`, make executable (`chmod +x test-api.sh`), and run: `./test-api.sh`