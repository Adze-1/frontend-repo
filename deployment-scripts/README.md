# DLMAS Deployment Scripts

This directory contains PowerShell scripts for deploying DLMAS to AWS Free Tier.

## 📁 Scripts Overview

### MongoDB Atlas Deployment (Recommended ✅)

**For your current setup** (MongoDB backend):

1. **`setup-infrastructure-mongodb-atlas.ps1`** - Creates AWS infrastructure (EC2, S3, VPC)
   - Usage: `.\setup-infrastructure-mongodb-atlas.ps1 -MongoDbUri "your-mongodb-connection-string"`
   - Creates: VPC, EC2 t2.micro, S3 buckets, Security Groups
   - Does NOT create RDS (uses MongoDB Atlas instead)

2. **`deploy-all-mongodb-atlas.ps1`** - Deploys frontend and backend
   - Usage: `.\deploy-all-mongodb-atlas.ps1`
   - Deploys: React frontend to S3, Node.js backend to EC2
   - Requires: `free-tier-config.json` from step 1

### PostgreSQL Deployment (Legacy ⚠️)

**NOT compatible with current MongoDB backend**:

1. `setup-infrastructure-free-tier.ps1` - Creates infrastructure WITH PostgreSQL RDS
2. `deploy-all-free-tier.ps1` - Deploys application for PostgreSQL

⚠️ **Do NOT use these** unless you've migrated your backend from MongoDB to PostgreSQL.

### Other Scripts

- `deploy-frontend.ps1` - Deploy frontend only to S3
- `deploy-backend.sh` - Linux/Mac backend deployment script
- `setup-infrastructure.ps1` - Production infrastructure setup (not free tier)
- `deploy-all.ps1` - Production deployment

---

## 🚀 Quick Start

### Prerequisites

- ✅ AWS Account with CLI configured
- ✅ MongoDB Atlas free cluster created
- ✅ Node.js 20+ installed
- ✅ PowerShell (Windows)

### Step 1: Setup MongoDB Atlas

1. Create free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create database user
3. Whitelist IP `0.0.0.0/0` in Network Access
4. Get connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/dlmas?retryWrites=true&w=majority
   ```

### Step 2: Deploy Infrastructure

```powershell
cd "C:\Users\THINKBIG MULTIMEDIA\Desktop\DLMAS app"

.\deployment-scripts\setup-infrastructure-mongodb-atlas.ps1 `
    -MongoDbUri "mongodb+srv://username:password@cluster.mongodb.net/dlmas?retryWrites=true&w=majority"
```

**Wait**: 2-3 minutes for infrastructure creation  
**Wait**: Additional 3-5 minutes for EC2 to initialize (install Node.js/PM2)

### Step 3: Deploy Application

```powershell
.\deployment-scripts\deploy-all-mongodb-atlas.ps1
```

**Wait**: 5-10 minutes for deployment

### Step 4: Access Application

Check the output for your URLs:
- Frontend: `http://your-bucket.s3-website-us-east-1.amazonaws.com`
- Backend: `http://your-ec2-ip:3000`

---

## 📖 Documentation

- **Complete Guide**: See `../DEPLOYMENT_GUIDE_MONGODB_ATLAS.md`
- **Old Guide** (PostgreSQL): See `../STEP_BY_STEP_DEPLOYMENT.md`

---

## 🔧 Common Tasks

### View Application Logs

```powershell
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP
pm2 logs dlmas-backend
```

### Restart Backend

```powershell
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP
pm2 restart dlmas-backend
```

### Redeploy Frontend Only

```powershell
npm run build
aws s3 sync dist/ s3://YOUR_BUCKET --delete --region us-east-1
```

### Redeploy Everything

```powershell
.\deployment-scripts\deploy-all-mongodb-atlas.ps1
```

---

## 💰 Free Tier Resources

| Resource | Limit | Duration |
|----------|-------|----------|
| EC2 t2.micro | 750 hrs/month | 12 months |
| S3 Storage | 5 GB | 12 months |
| Data Transfer | 15 GB/month | 12 months |
| MongoDB Atlas M0 | 512 MB | Forever |

---

## 🛠️ Troubleshooting

### Script Fails with "Access Denied"

**Fix**: Ensure AWS CLI is configured:
```powershell
aws configure
aws sts get-caller-identity
```

### Cannot Connect to EC2

**Check**:
1. Security group allows port 22 and 3000
2. SSH key file exists: `dlmas-free-tier-key.pem`
3. EC2 instance is running

**Fix**:
```powershell
aws ec2 describe-instances --instance-ids i-xxxxx
```

### Backend Not Starting

**Check logs**:
```powershell
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP
pm2 logs dlmas-backend
```

**Common causes**:
- MongoDB URI incorrect
- MongoDB network access not configured
- Node modules not installed

### Frontend 404 Error

**Fix**:
```powershell
aws s3api get-bucket-website --bucket YOUR_BUCKET
aws s3api get-bucket-policy --bucket YOUR_BUCKET

# Redeploy
.\deployment-scripts\deploy-all-mongodb-atlas.ps1
```

---

## 📞 Support

- AWS Free Tier: https://aws.amazon.com/free
- MongoDB Atlas: https://cloud.mongodb.com
- PowerShell Help: `Get-Help .\script-name.ps1 -Detailed`

---

## 🔐 Security Notes

- Never commit `dlmas-free-tier-key.pem` to Git
- Never commit `free-tier-config.json` (contains sensitive data)
- Rotate MongoDB password regularly
- After deployment, restrict MongoDB network access to EC2 IP only
- Enable AWS billing alerts
