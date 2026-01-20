# DLMAS Quick Start Deployment

Deploy your DLMAS app to AWS in **30 minutes** using **100% Free Tier** resources.

---

## 🎯 What You'll Get

- ✅ **Frontend**: React app on S3 (static website hosting)
- ✅ **Backend**: Node.js API on EC2 (t2.micro)
- ✅ **Database**: MongoDB Atlas (M0 free cluster - 512MB)
- ✅ **Storage**: S3 bucket for document uploads
- ✅ **Cost**: $0/month for 12 months, then ~$8-12/month

---

## ⚡ Prerequisites (5 minutes)

1. **AWS Account**: [aws.amazon.com](https://aws.amazon.com) (requires credit card)
2. **MongoDB Atlas Account**: [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas/register) (free, no credit card)
3. **Node.js 20+**: [nodejs.org](https://nodejs.org)
4. **AWS CLI**: Installed and configured

---

## 🚀 Deployment Steps

### Step 1: MongoDB Atlas Setup (5 min)

```
1. Create account at cloud.mongodb.com
2. Click "Build a Database" → Select "M0 FREE"
3. Provider: AWS, Region: us-east-1
4. Create database user: username + password (save password!)
5. Network Access: Add IP 0.0.0.0/0
6. Get connection string:
   mongodb+srv://user:pass@cluster.mongodb.net/dlmas?retryWrites=true&w=majority
```

**Save your connection string!** ⚠️

### Step 2: AWS CLI Setup (5 min)

```powershell
# Install AWS CLI (PowerShell as Admin)
Invoke-WebRequest -Uri "https://awscli.amazonaws.com/AWSCLIV2.msi" -OutFile "$env:TEMP\AWSCLIV2.msi"
Start-Process msiexec.exe -ArgumentList "/i $env:TEMP\AWSCLIV2.msi /quiet" -Wait

# Configure AWS CLI (after restart PowerShell)
aws configure
# Enter: Access Key ID, Secret Access Key, us-east-1, json

# Verify
aws sts get-caller-identity
```

### Step 3: Deploy Infrastructure (3 min)

```powershell
cd "C:\Users\THINKBIG MULTIMEDIA\Desktop\DLMAS app"

.\deployment-scripts\setup-infrastructure-mongodb-atlas.ps1 -MongoDbUri "YOUR_MONGODB_CONNECTION_STRING"
```

**Replace** `YOUR_MONGODB_CONNECTION_STRING` with your actual MongoDB URI from Step 1.

**Wait**: Script creates EC2, S3, VPC (~2-3 min)  
**Then wait**: Additional 3-5 min for EC2 to install Node.js/PM2

### Step 4: Deploy Application (10 min)

```powershell
.\deployment-scripts\deploy-all-mongodb-atlas.ps1
```

This will:
- Build React frontend
- Upload to S3
- Deploy backend to EC2
- Configure environment variables
- Start backend with PM2

### Step 5: Access Your App (1 min)

After deployment, you'll see:

```
✅ DLMAS Deployment Complete!

🌐 Access Your Application:
   Frontend:    http://dlmas-frontend-free-xxxxx.s3-website-us-east-1.amazonaws.com
   Backend API: http://xx.xx.xx.xx:3000
```

**Open the Frontend URL** in your browser! 🎉

---

## ✅ Verify Deployment

### Test Backend Health

```powershell
curl http://YOUR_EC2_IP:3000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running"
}
```

### View Backend Logs

```powershell
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP
pm2 logs dlmas-backend
```

Should show: `MongoDB Connected: ...`

---

## 🎯 Next Steps

1. ✅ Create your first user account
2. ✅ Test application features
3. ✅ Set up billing alerts in AWS Console
4. ✅ Bookmark your frontend URL
5. Optional: Set up custom domain + HTTPS

---

## 🛠️ Common Commands

```powershell
# View deployment configuration
Get-Content free-tier-config.json | ConvertFrom-Json

# SSH into EC2
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP

# Restart backend
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP 'pm2 restart dlmas-backend'

# View logs
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP 'pm2 logs dlmas-backend'

# Redeploy everything
.\deployment-scripts\deploy-all-mongodb-atlas.ps1
```

---

## 💰 Monitor Free Tier Usage

**AWS Free Tier Dashboard**:
```powershell
Start-Process "https://console.aws.amazon.com/billing/home#/freetier"
```

**MongoDB Atlas Dashboard**:
```powershell
Start-Process "https://cloud.mongodb.com"
```

**Set up billing alerts** to get notified if you exceed free tier!

---

## 🚨 Troubleshooting

| Issue | Solution |
|-------|----------|
| Script fails: "Access Denied" | Run `aws configure` and verify credentials |
| Cannot SSH to EC2 | Check security group allows port 22, verify key file exists |
| Backend not starting | Check PM2 logs, verify MongoDB connection string |
| Frontend shows 404 | Check S3 bucket policy and website configuration |
| MongoDB connection error | Verify network access allows 0.0.0.0/0 in Atlas |

**Detailed troubleshooting**: See `DEPLOYMENT_GUIDE_MONGODB_ATLAS.md`

---

## 📖 Full Documentation

- **Complete Guide**: [`DEPLOYMENT_GUIDE_MONGODB_ATLAS.md`](./DEPLOYMENT_GUIDE_MONGODB_ATLAS.md)
- **Script Documentation**: [`deployment-scripts/README.md`](./deployment-scripts/README.md)
- **Old PostgreSQL Guide**: `STEP_BY_STEP_DEPLOYMENT.md` (not compatible)

---

## 💡 Tips

1. **Save these files** (never commit to Git):
   - `dlmas-free-tier-key.pem` (SSH key)
   - `free-tier-config.json` (configuration)
   - Your MongoDB connection string

2. **After 12 months**, expect ~$8-12/month cost (MongoDB stays free forever!)

3. **For production**, consider:
   - Custom domain name
   - HTTPS with CloudFront
   - Restrict MongoDB network access to EC2 IP only
   - Set up automated backups

---

**🎊 That's it! Your DLMAS app is now live on AWS!**

Questions? Check the full guide: [`DEPLOYMENT_GUIDE_MONGODB_ATLAS.md`](./DEPLOYMENT_GUIDE_MONGODB_ATLAS.md)
