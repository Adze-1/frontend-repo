# Complete AWS Deployment Guide for DLMAS (MongoDB Atlas + Free Tier)

## 🎯 Overview

This guide will help you deploy your DLMAS application to AWS using **100% Free Tier** resources:
- **MongoDB Atlas** (Free M0 cluster - 512MB storage, free forever)
- **AWS EC2** (t2.micro - free for 12 months)
- **AWS S3** (5GB storage - free for 12 months)

**Total Cost**: $0/month for first 12 months, then ~$8-12/month

---

## Prerequisites

✅ AWS Account (with credit card on file)  
✅ MongoDB Atlas Account (free)  
✅ Windows PC with PowerShell  
✅ Node.js 20+ installed  

---

## Part 1: Setup MongoDB Atlas (10 minutes)

### Step 1.1: Create MongoDB Atlas Account

1. Go to [https://www.mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register)
2. Sign up with your email (or use Google/GitHub login)
3. Complete email verification

### Step 1.2: Create a Free Cluster

1. After login, click **"Build a Database"** or **"Create"**
2. Select **"M0 FREE"** tier
   - ✅ **Provider**: AWS
   - ✅ **Region**: Select same region as your AWS (e.g., `us-east-1` / N. Virginia)
   - ✅ **Cluster Name**: `dlmas-cluster` (or any name you prefer)
3. Click **"Create Deployment"**

### Step 1.3: Create Database User

You'll see a "Security Quickstart" popup:

1. **Authentication Method**: Username and Password
2. **Username**: `dlmasadmin` (or your choice)
3. **Password**: Click **"Autogenerate Secure Password"** and **COPY IT!**
   - ⚠️ **IMPORTANT**: Save this password! You'll need it later.
4. Click **"Create Database User"**

### Step 1.4: Configure Network Access

1. **Connection Method**: Choose **"My Local Environment"**
2. **IP Address**: Enter `0.0.0.0/0` (allows access from anywhere)
   - Click **"Add Entry"**
   - ⚠️ Note: For production, you should whitelist only your EC2 IP
3. Click **"Finish and Close"**

### Step 1.5: Get Connection String

1. Click **"Connect"** button on your cluster
2. Choose **"Drivers"**
3. Select:
   - Driver: **Node.js**
   - Version: **6.10 or later**
4. Copy the connection string, it looks like:
   ```
   mongodb+srv://dlmasadmin:<password>@dlmas-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. **Replace `<password>`** with the actual password you saved earlier
6. **Add database name** before the `?`:
   ```
   mongodb+srv://dlmasadmin:YOUR_PASSWORD@dlmas-cluster.xxxxx.mongodb.net/dlmas?retryWrites=true&w=majority
   ```
   
   ⚠️ **SAVE THIS CONNECTION STRING!** You'll need it in the next steps.

---

## Part 2: Setup AWS Infrastructure (15 minutes)

### Step 2.1: Create IAM User with Access Keys

1. Open AWS Console: [https://console.aws.amazon.com/](https://console.aws.amazon.com/)
2. Search for **"IAM"** in the top search bar
3. Click **Users** → **Create user**
4. Username: `dlmas-deployer`
5. Click **Next**
6. Select **"Attach policies directly"**
7. Check: **`AdministratorAccess`** (or these specific policies):
   - `AmazonEC2FullAccess`
   - `AmazonS3FullAccess`
   - `CloudWatchLogsFullAccess`
   - `IAMFullAccess`
8. Click **Next** → **Create user**

### Step 2.2: Create Access Keys

1. Click on the user you just created (`dlmas-deployer`)
2. Go to **Security credentials** tab
3. Scroll to **Access keys** → Click **Create access key**
4. Select **"Command Line Interface (CLI)"**
5. Check the confirmation box → **Next**
6. Click **Create access key**
7. **⚠️ COPY AND SAVE**:
   - **Access key ID** (starts with `AKIA...`)
   - **Secret access key** (long random string)
   
   *You won't see the secret key again!*

### Step 2.3: Install AWS CLI

Open PowerShell as **Administrator**:

```powershell
# Download AWS CLI installer
Invoke-WebRequest -Uri "https://awscli.amazonaws.com/AWSCLIV2.msi" -OutFile "$env:TEMP\AWSCLIV2.msi"

# Install AWS CLI
Start-Process msiexec.exe -ArgumentList "/i $env:TEMP\AWSCLIV2.msi /quiet" -Wait

# Close and reopen PowerShell, then verify
aws --version
```

**Expected output**: `aws-cli/2.x.x ...`

### Step 2.4: Configure AWS CLI

```powershell
aws configure
```

**Enter when prompted**:
```
AWS Access Key ID: PASTE_YOUR_ACCESS_KEY_ID
AWS Secret Access Key: PASTE_YOUR_SECRET_ACCESS_KEY
Default region name: us-east-1
Default output format: json
```

**Verify configuration**:
```powershell
aws sts get-caller-identity
```

You should see your account details. ✅

---

## Part 3: Deploy Infrastructure (5 minutes)

### Step 3.1: Navigate to Project Directory

```powershell
cd "C:\Users\THINKBIG MULTIMEDIA\Desktop\DLMAS app"
```

### Step 3.2: Run Infrastructure Setup Script

```powershell
.\deployment-scripts\setup-infrastructure-mongodb-atlas.ps1 -MongoDbUri "YOUR_MONGODB_CONNECTION_STRING"
```

**Replace** `YOUR_MONGODB_CONNECTION_STRING` with the connection string from Step 1.5.

**Example**:
```powershell
.\deployment-scripts\setup-infrastructure-mongodb-atlas.ps1 -MongoDbUri "mongodb+srv://dlmasadmin:MyPass123@dlmas-cluster.abc123.mongodb.net/dlmas?retryWrites=true&w=majority"
```

**This script will create**:
- ✅ VPC and Networking (Internet Gateway, Subnets, Route Tables)
- ✅ Security Groups (ports 22, 80, 443, 3000)
- ✅ EC2 Instance (t2.micro with Node.js 20 and PM2)
- ✅ S3 Buckets (frontend hosting + document storage)
- ✅ SSH Key Pair (`dlmas-free-tier-key.pem`)

**⏳ Wait time**: 2-3 minutes

**Output**: The script will save configuration to `free-tier-config.json` and display:
- EC2 Public IP
- S3 Bucket Names
- VPC/Subnet IDs

⚠️ **IMPORTANT**: The script creates an SSH key file `dlmas-free-tier-key.pem` - keep it safe!

---

## Part 4: Deploy Application (10 minutes)

### Step 4.1: Wait for EC2 Initialization

The EC2 instance needs a few minutes to install Node.js and PM2.

Wait **3-5 minutes** after infrastructure setup completes.

### Step 4.2: Run Deployment Script

```powershell
.\deployment-scripts\deploy-all-mongodb-atlas.ps1
```

**This script will**:
- ✅ Build React frontend (Vite production build)
- ✅ Upload frontend to S3 with static website hosting
- ✅ Package and upload Node.js backend to EC2
- ✅ Configure environment variables (.env)
- ✅ Install dependencies on EC2
- ✅ Start backend with PM2 (auto-restart enabled)
- ✅ Run health checks

**⏳ Wait time**: 5-10 minutes

---

## Part 5: Access Your Application (1 minute)

After deployment completes, you'll see output like:

```
✅ DLMAS Deployment Complete!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🌐 Access Your Application:
   Frontend:    http://dlmas-frontend-free-XXXXXXXX.s3-website-us-east-1.amazonaws.com
   Backend API: http://XX.XX.XX.XX:3000
   Health:      http://XX.XX.XX.XX:3000/health
```

### Test Your Application

1. **Open the Frontend URL** in your browser
2. **Test the Health Endpoint**:
   ```powershell
   curl http://YOUR_EC2_IP:3000/health
   ```
   
   Expected response:
   ```json
   {
     "success": true,
     "message": "Server is running",
     "timestamp": "2024-01-19T..."
   }
   ```

3. **Create your first admin account** through the registration page

---

## Part 6: Verify MongoDB Connection

### Check Backend Logs

```powershell
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP
```

Once connected to EC2:
```bash
pm2 logs dlmas-backend
```

You should see:
```
MongoDB Connected: dlmas-cluster.xxxxx.mongodb.net
Server running in production mode on port 3000
```

### View PM2 Status

```bash
pm2 status
```

Should show `dlmas-backend` with status `online` ✅

To exit SSH: type `exit`

---

## 🎉 Deployment Complete!

Your DLMAS application is now live!

### What You've Deployed

| Component | Service | Specs | Cost |
|-----------|---------|-------|------|
| Frontend | S3 Static Website | 5GB limit | Free (12 months) |
| Backend | EC2 t2.micro | 1 vCPU, 1GB RAM | Free (12 months) |
| Database | MongoDB Atlas M0 | 512MB storage | Free (forever) |
| File Storage | S3 Bucket | Versioning enabled | Free (12 months) |

### Access Points

- **Frontend**: `http://your-bucket.s3-website-us-east-1.amazonaws.com`
- **Backend API**: `http://your-ec2-ip:3000`
- **Database**: MongoDB Atlas dashboard

---

## 📊 Monitoring & Maintenance

### Monitor Free Tier Usage

**AWS Free Tier Dashboard**:
```powershell
Start-Process "https://console.aws.amazon.com/billing/home#/freetier"
```

**MongoDB Atlas Dashboard**:
```powershell
Start-Process "https://cloud.mongodb.com"
```

### Check Application Status

```powershell
# SSH into EC2
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP

# Check PM2 status
pm2 status

# View logs
pm2 logs dlmas-backend

# Restart app
pm2 restart dlmas-backend

# Stop app
pm2 stop dlmas-backend
```

### View Billing Alerts

Set up billing alerts in AWS Console:
1. Go to [AWS Billing Console](https://console.aws.amazon.com/billing/)
2. Click **Billing Preferences**
3. Enable:
   - ✅ Receive Free Tier Usage Alerts
   - ✅ Receive Billing Alerts
4. Enter your email and save

---

## 🔄 Updating Your Application

### Update Frontend Only

```powershell
# Make your changes to the frontend code
npm run build

# Upload to S3
aws s3 sync dist/ s3://YOUR_FRONTEND_BUCKET --delete --region us-east-1
```

### Update Backend Only

```powershell
# SSH into EC2
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP

# Navigate to app directory
cd /opt/dlmas-backend

# Pull latest code (if using Git)
# git pull origin main

# Install dependencies (if package.json changed)
npm install --production

# Restart application
pm2 restart dlmas-backend
```

### Redeploy Everything

```powershell
.\deployment-scripts\deploy-all-mongodb-atlas.ps1
```

---

## 🛠️ Troubleshooting

### Issue 1: Backend Not Starting

**Check PM2 logs**:
```bash
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP
pm2 logs dlmas-backend --lines 50
```

**Common causes**:
- ❌ MongoDB connection string incorrect
- ❌ MongoDB Atlas network access not configured (allow 0.0.0.0/0)
- ❌ Dependencies not installed

**Fix**:
```bash
cd /opt/dlmas-backend
cat .env  # Verify MongoDB URI is correct
npm install --production
pm2 restart dlmas-backend
```

### Issue 2: Cannot Connect to EC2

**Check Security Group**:
```powershell
aws ec2 describe-security-groups --group-ids YOUR_SG_ID --region us-east-1
```

**Verify port 3000 is open**:
Should show ingress rule for port 3000 from 0.0.0.0/0

### Issue 3: Frontend Shows 404

**Check S3 bucket configuration**:
```powershell
aws s3api get-bucket-website --bucket YOUR_FRONTEND_BUCKET --region us-east-1
```

**Verify bucket policy**:
```powershell
aws s3api get-bucket-policy --bucket YOUR_FRONTEND_BUCKET --region us-east-1
```

**Fix**:
```powershell
# Re-run frontend deployment
.\deployment-scripts\deploy-all-mongodb-atlas.ps1
```

### Issue 4: MongoDB Connection Failed

**Check MongoDB Atlas**:
1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Verify cluster is running (green status)
3. Check **Network Access** → Ensure `0.0.0.0/0` is whitelisted
4. Check **Database Access** → Verify user exists and has correct permissions

**Test connection locally**:
```powershell
# Install MongoDB Compass (GUI tool)
# Use your connection string to test connection
```

### Issue 5: Out of Memory on EC2

**Increase PM2 memory limit**:
```bash
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP
pm2 delete dlmas-backend
pm2 start /opt/dlmas-backend/src/server.js --name dlmas-backend --max-memory-restart 700M
pm2 save
```

---

## 💰 Cost Optimization

### Free Tier Limits (First 12 Months)

✅ **EC2 t2.micro**: 750 hours/month (31 days × 24 hours = 744 hours)  
✅ **S3 Storage**: 5GB  
✅ **S3 Requests**: 20,000 GET, 2,000 PUT  
✅ **Data Transfer Out**: 15GB/month  
✅ **MongoDB Atlas M0**: 512MB storage (free forever)

### After 12 Months

**Expected monthly cost**: ~$8-12

| Service | Cost |
|---------|------|
| EC2 t2.micro | ~$8/month |
| S3 Storage (5GB) | ~$0.12/month |
| Data Transfer | ~$1-3/month |
| MongoDB Atlas M0 | **FREE** |

### Reduce Costs

1. **Stop EC2 when not in use**:
   ```powershell
   aws ec2 stop-instances --instance-ids YOUR_INSTANCE_ID
   aws ec2 start-instances --instance-ids YOUR_INSTANCE_ID
   ```

2. **Use Reserved Instances** (after 12 months): Save up to 75%

3. **Clean old S3 files**: Set up lifecycle policies

4. **Monitor usage**: Set billing alerts at $5, $10, $15

---

## 🔒 Security Best Practices

### 1. Restrict MongoDB Access

Instead of `0.0.0.0/0`, whitelist only your EC2 IP:

1. Go to MongoDB Atlas → Network Access
2. Remove `0.0.0.0/0`
3. Add your EC2 Public IP address

### 2. Restrict EC2 Security Group

Edit security group to allow port 3000 only from your frontend:

```powershell
# Allow only from your IP
aws ec2 authorize-security-group-ingress --group-id YOUR_SG_ID --protocol tcp --port 3000 --cidr YOUR_IP/32
```

### 3. Enable HTTPS

Use AWS CloudFront + ACM for free SSL certificate:
- Follow CloudFront setup guide (separate tutorial)

### 4. Rotate Secrets

Change MongoDB password and JWT secret periodically:

```bash
# On EC2
cd /opt/dlmas-backend
nano .env  # Update JWT_SECRET and MONGODB_URI
pm2 restart dlmas-backend
```

---

## 📞 Getting Help

### AWS Support
- Free Tier FAQs: [https://aws.amazon.com/free/free-tier-faqs/](https://aws.amazon.com/free/free-tier-faqs/)
- AWS Support Center: [https://console.aws.amazon.com/support/](https://console.aws.amazon.com/support/)

### MongoDB Atlas Support
- Documentation: [https://docs.atlas.mongodb.com/](https://docs.atlas.mongodb.com/)
- Support: [https://support.mongodb.com/](https://support.mongodb.com/)

### Check Application Logs

```bash
# SSH to EC2
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP

# PM2 logs
pm2 logs dlmas-backend

# System logs
sudo journalctl -u pm2-ec2-user -f
```

---

## ✅ Deployment Checklist

Before going live:

- [ ] MongoDB Atlas cluster created and running
- [ ] MongoDB connection string saved securely
- [ ] AWS IAM user created with access keys
- [ ] AWS CLI installed and configured
- [ ] Infrastructure deployed successfully
- [ ] Application deployed and health check passing
- [ ] Frontend accessible via S3 URL
- [ ] Backend API responding to requests
- [ ] Can create user accounts and login
- [ ] File uploads working (documents bucket)
- [ ] PM2 auto-restart configured on EC2
- [ ] Billing alerts configured in AWS Console
- [ ] MongoDB Atlas email alerts configured
- [ ] Backup strategy planned
- [ ] SSH key stored securely

---

**🎊 Congratulations! Your DLMAS application is now live on AWS!**

For production deployment with custom domain and HTTPS, see `PRODUCTION_DEPLOYMENT.md` (advanced).
