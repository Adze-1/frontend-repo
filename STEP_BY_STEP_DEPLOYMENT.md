# Step-by-Step AWS Deployment Guide for DLMAS

## ⚠️ IMPORTANT: This Guide is for PostgreSQL Backend

**Your DLMAS app uses MongoDB**, not PostgreSQL!

Please use the **MongoDB Atlas deployment guide** instead:
- 📖 **Quick Start**: [`QUICK_START_DEPLOYMENT.md`](./QUICK_START_DEPLOYMENT.md) (30 minutes)
- 📖 **Complete Guide**: [`DEPLOYMENT_GUIDE_MONGODB_ATLAS.md`](./DEPLOYMENT_GUIDE_MONGODB_ATLAS.md)

---

## Legacy Guide (PostgreSQL RDS)

⚠️ **This guide creates PostgreSQL RDS, which is NOT compatible with your MongoDB backend.**

If you need to migrate from MongoDB to PostgreSQL, you'll need to:
1. Rewrite all database models from Mongoose to Sequelize/TypeORM
2. Update all database queries
3. Migrate your data

**Unless you've already done this migration, use the MongoDB Atlas guide above.**

---

## ✅ You Have AWS Account - Now Let's Deploy!

Follow these steps to deploy your DLMAS app to AWS Free Tier.

**Note**: This guide assumes you've migrated your backend from MongoDB to PostgreSQL.

---

## Step 1: Create IAM User with Access Keys (5 minutes)

### 1.1 Go to IAM Console
1. Open AWS Console: https://console.aws.amazon.com/
2. Sign in with your account
3. Search for "IAM" in the top search bar
4. Click on **IAM** (Identity and Access Management)

### 1.2 Create New User
1. Click **Users** in left sidebar
2. Click **Create user** button
3. Enter username: `dlmas-deployer`
4. Click **Next**

### 1.3 Set Permissions
1. Select **Attach policies directly**
2. Search and check these policies:
   - ✅ `AdministratorAccess` (for full deployment access)
   
   *Or for more security, select only these:*
   - ✅ `AmazonEC2FullAccess`
   - ✅ `AmazonRDSFullAccess`
   - ✅ `AmazonS3FullAccess`
   - ✅ `AWSLambdaFullAccess`
   - ✅ `CloudFrontFullAccess`
   - ✅ `IAMFullAccess`
   - ✅ `CloudWatchLogsFullAccess`

3. Click **Next**
4. Click **Create user**

### 1.4 Create Access Keys
1. Click on the user you just created (`dlmas-deployer`)
2. Go to **Security credentials** tab
3. Scroll down to **Access keys**
4. Click **Create access key**
5. Select **Command Line Interface (CLI)**
6. Check the confirmation box
7. Click **Next**
8. Click **Create access key**
9. **⚠️ IMPORTANT**: Copy and save both:
   - **Access key ID** (starts with AKIA...)
   - **Secret access key** (long string)
   
   *You won't be able to see the secret key again!*

10. Click **Done**

---

## Step 2: Install AWS CLI on Your Computer (5 minutes)

### 2.1 Download AWS CLI for Windows

```powershell
# Open PowerShell as Administrator and run:

# Download AWS CLI installer
Invoke-WebRequest -Uri "https://awscli.amazonaws.com/AWSCLIV2.msi" -OutFile "AWSCLIV2.msi"

# Install AWS CLI
Start-Process msiexec.exe -ArgumentList "/i AWSCLIV2.msi /quiet" -Wait

# Verify installation
aws --version
```

**Expected output:** `aws-cli/2.x.x Python/3.x.x Windows/10`

---

## Step 3: Configure AWS CLI (2 minutes)

```powershell
# Run this command
aws configure

# Enter the following when prawompted:
```

**Prompts and Answers:**
```
AWS Access Key ID [None]: PASTE_YOUR_ACCESS_KEY_ID_HERE
AWS Secret Access Key [None]: PASTE_YOUR_SECRET_ACCESS_KEY_HERE
Default region name [None]: us-east-1
Default output format [None]: json
```

### 3.1 Test Connection

```powershell
# Verify AWS CLI is configured correctly
aws sts get-caller-identity
```

**Expected output:**
```json
{
    "UserId": "AIDXXXXXXXXXXXXXXXXXX",
    "Account": "123456789012",
    "Arn": "arn:aws:iam::123456789012:user/dlmas-deployer"
}
```

✅ If you see this, AWS CLI is configured correctly!

---

## Step 4: Deploy Infrastructure (10 minutes)

```powershell
# Navigate to your project folder

cd "c:\Users\THINKBIG MULTIMEDIA\Desktop\DLMAS app"

# Run the free tier infrastructure setup
.\deployment-scripts\setup-infrastructure-free-tier.ps1
```

**This script will create:**
- ✅ VPC and Subnets
- ✅ Internet Gateway
- ✅ Security Groups
- ✅ RDS PostgreSQL Database (db.t2.micro)
- ✅ EC2 Instance (t2.micro)
- ✅ S3 Buckets for frontend and documents
- ✅ IAM Roles

**⏳ Wait time:** 2-3 minutes for script to complete

**⚠️ IMPORTANT:** The script will display:
1. **Database Password** - Copy and save this!
2. **EC2 Public IP** - Note this down
3. **S3 Bucket Names** - Note these down

All this info is also saved in `free-tier-config.json`

---

## Step 5: Wait for Database (10-15 minutes)

The RDS database takes time to start. Check status:

```powershell
# Check RDS status
aws rds describe-db-instances `
    --db-instance-identifier dlmas-db-free `
    --query "DBInstances[0].DBInstanceStatus" `
    --output text
```

**Wait until output shows:** `available`

You can also check in AWS Console:
1. Go to https://console.aws.amazon.com/rds/
2. Click **Databases**
3. Look for `dlmas-db-free`
4. Wait until Status = **Available** (green)

---

## Step 6: Deploy Application (5 minutes)

```powershell
# Deploy backend, frontend, and lambda
.\deployment-scripts\deploy-all-free-tier.ps1
```

**This script will:**
- ✅ Deploy Node.js backend to EC2
- ✅ Deploy React frontend to S3
- ✅ Configure database connection
- ✅ Set up PM2 process manager
- ✅ Enable static website hosting on S3

**⏳ Wait time:** 3-5 minutes

---

## Step 7: Access Your Application (1 minute)

After deployment completes, you'll see:

```
✅ Free Tier Deployment Complete!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🌐 Access Your App:
Frontend: http://dlmas-frontend-free-xxxx.s3-website-us-east-1.amazonaws.com
Backend API: http://xx.xx.xx.xx:3000
Documents: s3://dlmas-documents-free-xxxx

💰 Cost: $0/month (Free Tier - first 12 months)
```

### 7.1 Test Your App

**Test Backend:**
```powershell
# Replace with your EC2 IP
curl http://YOUR_EC2_IP:3000/health
```

**Expected response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-15T..."
}
```

**Test Frontend:**
Open your browser and go to the Frontend URL shown above.

---

## Step 8: Initialize Database (2 minutes)

### 8.1 Get RDS Endpoint

```powershell
$rdsEndpoint = aws rds describe-db-instances `
    --db-instance-identifier dlmas-db-free `
    --query "DBInstances[0].Endpoint.Address" `
    --output text

Write-Host "RDS Endpoint: $rdsEndpoint"
```

### 8.2 Connect and Create Tables

```powershell
# Get database password from config
$config = Get-Content free-tier-config.json | ConvertFrom-Json
$dbPassword = $config.RDS.Password

# Connect to database (requires psql client)
# If you don't have psql, skip this - tables will be created automatically

psql -h $rdsEndpoint -U dlmasadmin -d postgres

# In psql, run:
CREATE DATABASE dlmas;
\q
```

**Note:** The backend will create tables automatically when it starts.

---

## 🎉 Deployment Complete!

Your DLMAS app is now running on AWS Free Tier!

### What You've Deployed:

| Component | Service | Specs |
|-----------|---------|-------|
| Backend | EC2 t2.micro | 1 vCPU, 1 GB RAM |
| Database | RDS db.t2.micro | PostgreSQL, 20 GB |
| Frontend | S3 Static Hosting | 5 GB limit |
| Documents | S3 Bucket | Versioning enabled |

### Access URLs:
- **Frontend**: Check deployment output or `free-tier-config.json`
- **Backend**: `http://YOUR_EC2_IP:3000`
- **API Docs**: `http://YOUR_EC2_IP:3000/api`

### Next Steps:
1. ✅ Test user registration and login
2. ✅ Upload a test document
3. ✅ Set up custom domain (optional)
4. ✅ Enable HTTPS with CloudFront (optional)
5. ✅ Set up monitoring alerts

---

## 📊 Monitoring Your Free Tier Usage

### Check Free Tier Usage
```powershell
# Open browser to Free Tier dashboard
Start-Process "https://console.aws.amazon.com/billing/home#/freetier"
```

### View Usage Limits:
- **EC2**: Should show usage < 750 hours/month
- **RDS**: Should show usage < 750 hours/month
- **S3**: Should show usage < 5 GB

### Set Up Billing Alerts

1. Go to https://console.aws.amazon.com/billing/
2. Click **Billing Preferences** in left sidebar
3. Enable:
   - ✅ Receive Free Tier Usage Alerts
   - ✅ Receive Billing Alerts
4. Enter your email
5. Click **Save preferences**

---

## 🛠️ Troubleshooting

### Issue 1: AWS CLI not recognized
```powershell
# Close and reopen PowerShell
# Or add to PATH manually
$env:Path += ";C:\Program Files\Amazon\AWSCLIV2"
```

### Issue 2: Access Denied
```powershell
# Verify credentials
aws sts get-caller-identity

# If error, reconfigure
aws configure
```

### Issue 3: EC2 Connection Timeout
```powershell
# Check security group allows port 3000
aws ec2 describe-security-groups --group-ids YOUR_SG_ID

# SSH into EC2 and check if app is running
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP
pm2 status
pm2 logs dlmas-backend
```

### Issue 4: RDS Connection Failed
```powershell
# Verify RDS security group allows EC2
# Check RDS endpoint is correct
# Verify database password
```

### Issue 5: S3 Frontend Not Loading
```powershell
# Check bucket policy
aws s3api get-bucket-policy --bucket YOUR_BUCKET_NAME

# Check website configuration
aws s3api get-bucket-website --bucket YOUR_BUCKET_NAME
```

---

## 📞 Need Help?

### AWS Support
- Free Tier FAQs: https://aws.amazon.com/free/free-tier-faqs/
- AWS Support Center: https://console.aws.amazon.com/support/

### Check Logs
```powershell
# Backend logs
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP
pm2 logs dlmas-backend

# CloudWatch logs
aws logs tail /aws/ec2/dlmas-backend --follow
```

---

## 🔄 Redeployment (Future Updates)

When you make code changes:

```powershell
# Redeploy everything
.\deployment-scripts\deploy-all-free-tier.ps1

# Or deploy only frontend
aws s3 sync dist/ s3://YOUR_FRONTEND_BUCKET --delete

# Or deploy only backend
# Update code on EC2 and restart PM2
```

---

## 💰 Cost Management

### Free Tier Limits (12 months from signup):
- ✅ EC2: 750 hours/month (1 t2.micro instance = 720 hrs)
- ✅ RDS: 750 hours/month (1 db.t2.micro = 720 hrs)
- ✅ S3: 5 GB storage
- ✅ Data Transfer: 15 GB/month

### After 12 Months:
Expected cost: **$15-30/month**

To minimize costs:
1. Stop instances when not in use
2. Use smaller instance types
3. Clean up old S3 files
4. Consider reserved instances (cheaper)

---

**Congratulations! 🎉 Your DLMAS app is now live on AWS!**