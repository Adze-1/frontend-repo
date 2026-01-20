# AWS Free Tier Deployment Guide for DLMAS

## 🆓 Deploy DLMAS App Using AWS Free Tier

This guide shows you how to deploy your DLMAS app using **only AWS Free Tier services** - completely free for 12 months (or permanently for some services).

---

## 💰 Free Tier Limits

### What's Included (Free for 12 Months)
| Service | Free Tier Limit | Your Usage |
|---------|----------------|------------|
| **EC2** | 750 hours/month t2.micro | 1 instance = 730 hrs/month ✅ |
| **RDS** | 750 hours/month db.t2.micro + 20GB storage | 1 instance ✅ |
| **S3** | 5 GB storage + 20K GET, 2K PUT | < 5 GB ✅ |
| **Lambda** | 1M requests/month + 400K GB-seconds | < 10K requests ✅ |
| **CloudFront** | 1 TB data transfer out | < 100 GB ✅ |
| **Data Transfer** | 15 GB out/month | Covered ✅ |

### Always Free Services
- **S3**: 5 GB standard storage (forever)
- **Lambda**: 1M requests/month (forever)
- **CloudWatch**: Basic monitoring (forever)
- **DynamoDB**: 25 GB storage (alternative to RDS)

**Total Cost: $0/month for first 12 months!** 🎉

---

## 🚀 Quick Start (Free Tier)

### Step 1: Configure AWS CLI

```powershell
# Install AWS CLI
# Download: https://aws.amazon.com/cli/

# Configure
aws configure
# AWS Access Key ID: [Your Key]
# AWS Secret Access Key: [Your Secret]
# Default region: us-east-1
# Default output format: json
```

### Step 2: Deploy Infrastructure (Free Tier)

```powershell
cd "c:\Users\THINKBIG MULTIMEDIA\Desktop\DLMAS app"

# Deploy with Free Tier settings
.\deployment-scripts\setup-infrastructure.ps1 `
    -Environment production `
    -Region us-east-1 `
    -UseFreeT

ier
```

This creates:
- ✅ VPC and Subnets (Free)
- ✅ Security Groups (Free)
- ✅ RDS db.t2.micro (Free Tier)
- ✅ S3 Buckets (Free Tier)
- ✅ IAM Roles (Free)

### Step 3: Deploy Application

```powershell
# Deploy everything
.\deployment-scripts\deploy-all.ps1 `
    -Environment production `
    -UseFreeT

ier

# This deploys:
# ✓ Backend to EC2 t2.micro
# ✓ Frontend to S3
# ✓ Lambda functions
```

---

## 📋 Free Tier Configuration Details

### EC2 Instance (Backend)
```bash
Instance Type: t2.micro
- vCPUs: 1
- Memory: 1 GB
- Storage: 8 GB (or 30 GB EBS free tier)
- Network: Low to Moderate
- Cost: FREE (750 hours/month)
```

**Limitations:**
- Single instance only
- No load balancer (costs extra)
- Manual scaling required
- Suitable for development and small production

### RDS Database
```bash
Instance Type: db.t2.micro
- Engine: PostgreSQL 15
- vCPUs: 1
- Memory: 1 GB
- Storage: 20 GB (SSD)
- Backups: 20 GB free
- Cost: FREE (750 hours/month)
```

**Limitations:**
- Single-AZ only (no Multi-AZ)
- 20 GB storage limit
- Basic performance
- Automatic backups limited to 1 day retention

### S3 Storage
```bash
Storage: 5 GB Standard
- GET Requests: 20,000/month
- PUT Requests: 2,000/month
- Data Transfer: Included in EC2 free tier
- Cost: FREE
```

**Usage Strategy:**
- Frontend: ~500 MB
- Documents: ~4.5 GB
- Keep within 5 GB total

### Lambda Functions
```bash
Requests: 1,000,000/month
Compute: 400,000 GB-seconds
Cost: FREE (forever)
```

**Your Usage:**
- Document verification: ~100-1000 requests/month
- Well within free tier limits

### CloudFront CDN
```bash
Data Transfer: 1 TB/month (first 12 months)
HTTPS Requests: 10M/month
Cost: FREE (first year)
```

**Note:** After 12 months, consider using S3 static website hosting instead (free)

---

## 🛠️ Free Tier Deployment Scripts

### Modified Infrastructure Setup

Create `deployment-scripts/setup-infrastructure-free-tier.ps1`:

```powershell
# AWS Free Tier Infrastructure Setup
param(
    [string]$Region = "us-east-1"
)

Write-Host "🆓 Setting up AWS Free Tier Infrastructure" -ForegroundColor Green

# VPC (Free)
$vpcId = aws ec2 create-vpc `
    --cidr-block 10.0.0.0/16 `
    --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=DLMAS-VPC-FreeTier}]" `
    --query "Vpc.VpcId" --output text

# Subnets (Free)
$subnet1 = aws ec2 create-subnet `
    --vpc-id $vpcId `
    --cidr-block 10.0.1.0/24 `
    --availability-zone "${Region}a" `
    --query "Subnet.SubnetId" --output text

$subnet2 = aws ec2 create-subnet `
    --vpc-id $vpcId `
    --cidr-block 10.0.2.0/24 `
    --availability-zone "${Region}b" `
    --query "Subnet.SubnetId" --output text

# Internet Gateway (Free)
$igwId = aws ec2 create-internet-gateway `
    --query "InternetGateway.InternetGatewayId" --output text
aws ec2 attach-internet-gateway --vpc-id $vpcId --internet-gateway-id $igwId

# Security Groups (Free)
$ec2SgId = aws ec2 create-security-group `
    --group-name dlmas-ec2-sg-free `
    --description "Security group for DLMAS EC2 (Free Tier)" `
    --vpc-id $vpcId `
    --query "GroupId" --output text

aws ec2 authorize-security-group-ingress --group-id $ec2SgId --protocol tcp --port 3000 --cidr 0.0.0.0/0
aws ec2 authorize-security-group-ingress --group-id $ec2SgId --protocol tcp --port 22 --cidr 0.0.0.0/0

$rdsSgId = aws ec2 create-security-group `
    --group-name dlmas-rds-sg-free `
    --description "Security group for DLMAS RDS (Free Tier)" `
    --vpc-id $vpcId `
    --query "GroupId" --output text

aws ec2 authorize-security-group-ingress --group-id $rdsSgId --protocol tcp --port 5432 --source-group $ec2SgId

# RDS Subnet Group (Free)
aws rds create-db-subnet-group `
    --db-subnet-group-name dlmas-db-subnet-free `
    --db-subnet-group-description "Subnet group for DLMAS RDS Free Tier" `
    --subnet-ids $subnet1 $subnet2

# RDS Instance (FREE TIER - db.t2.micro)
Write-Host "Creating RDS Free Tier instance (db.t2.micro)..." -ForegroundColor Yellow
$dbPassword = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 16 | ForEach-Object {[char]$_})

aws rds create-db-instance `
    --db-instance-identifier dlmas-db-free `
    --db-instance-class db.t2.micro `
    --engine postgres `
    --engine-version 15.3 `
    --master-username dlmasadmin `
    --master-user-password $dbPassword `
    --allocated-storage 20 `
    --storage-type gp2 `
    --vpc-security-group-ids $rdsSgId `
    --db-subnet-group-name dlmas-db-subnet-free `
    --backup-retention-period 1 `
    --no-multi-az `
    --publicly-accessible false `
    --storage-encrypted

Write-Host "✅ Free Tier Infrastructure Created!" -ForegroundColor Green
Write-Host "DB Password: $dbPassword" -ForegroundColor Red
```

### Modified EC2 Launch (Free Tier)

```powershell
# Launch t2.micro EC2 instance (FREE TIER)
aws ec2 run-instances `
    --image-id ami-0c55b159cbfafe1f0 `
    --instance-type t2.micro `
    --key-name dlmas-key `
    --security-group-ids $ec2SgId `
    --subnet-id $subnet1 `
    --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=DLMAS-Backend-FreeTier}]' `
    --block-device-mappings '[{"DeviceName":"/dev/xvda","Ebs":{"VolumeSize":30,"VolumeType":"gp2"}}]'
```

---

## ⚠️ Free Tier Limitations & Workarounds

### 1. No Load Balancer
**Issue:** Application Load Balancer costs money  
**Solution:** Use single EC2 instance with public IP  
**Impact:** No auto-scaling, manual failover

### 2. No Multi-AZ Database
**Issue:** Single point of failure  
**Solution:** Daily automated snapshots  
**Impact:** ~5 minutes downtime if DB fails

### 3. Limited Storage (20 GB)
**Issue:** Document storage limited  
**Solution:** 
- Compress documents before upload
- Archive old documents to Glacier (very cheap)
- Clean up after 1 year

### 4. CloudFront Free for 12 Months Only
**Issue:** After 12 months, CloudFront costs money  
**Solution:** Switch to S3 static website hosting (free forever)
```powershell
# Enable S3 static website hosting
aws s3 website s3://dlmas-frontend-prod --index-document index.html
```

### 5. Single EC2 Instance Limits
**Issue:** 1 GB RAM may be tight  
**Solutions:**
- Optimize Node.js memory: `node --max-old-space-size=768 server.js`
- Enable swap space on EC2
- Monitor memory usage with CloudWatch

---

## 🔧 Optimization for Free Tier

### Backend Optimization (t2.micro)

```javascript
// server/src/server.js
// Optimize for 1 GB RAM

import express from 'express';
const app = express();

// Limit request size
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));

// Set lower limits
const MAX_CONCURRENT_REQUESTS = 10;

// Use PM2 with memory limit
// pm2 start server.js --max-memory-restart 768M
```

### Database Optimization (db.t2.micro)

```sql
-- Optimize PostgreSQL for 1 GB RAM
-- Edit postgresql.conf

shared_buffers = 128MB
effective_cache_size = 384MB
maintenance_work_mem = 64MB
work_mem = 4MB
max_connections = 20
```

### S3 Storage Optimization

```javascript
// Compress images before upload
import sharp from 'sharp';

async function optimizeImage(buffer) {
  return await sharp(buffer)
    .resize(1920, 1080, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer();
}
```

---

## 📊 Monitoring Free Tier Usage

### CloudWatch (Free) Metrics

```powershell
# Check EC2 CPU usage
aws cloudwatch get-metric-statistics `
    --namespace AWS/EC2 `
    --metric-name CPUUtilization `
    --dimensions Name=InstanceId,Value=i-xxxxx `
    --start-time 2024-01-01T00:00:00Z `
    --end-time 2024-01-02T00:00:00Z `
    --period 3600 `
    --statistics Average

# Check RDS storage
aws cloudwatch get-metric-statistics `
    --namespace AWS/RDS `
    --metric-name FreeStorageSpace `
    --dimensions Name=DBInstanceIdentifier,Value=dlmas-db-free
```

### Free Tier Usage Dashboard

```powershell
# Check your free tier usage
Start-Process "https://console.aws.amazon.com/billing/home#/freetier"
```

---

## 🎯 Staying Within Free Tier

### Daily Checklist
- [ ] EC2 running time < 24 hours/day (keep under 750 hrs/month)
- [ ] RDS running time < 24 hours/day  
- [ ] S3 storage < 5 GB
- [ ] Lambda invocations < 30K/day
- [ ] Data transfer < 500 MB/day

### Cost Alerts (Free)

```powershell
# Create billing alarm
aws cloudwatch put-metric-alarm `
    --alarm-name FreeTierExceeded `
    --alarm-description "Alert when charges exceed $1" `
    --metric-name EstimatedCharges `
    --namespace AWS/Billing `
    --statistic Maximum `
    --period 21600 `
    --threshold 1.0 `
    --comparison-operator GreaterThanThreshold `
    --evaluation-periods 1
```

---

## 🔄 Migration Path After 12 Months

When free tier expires, you have options:

### Option 1: Continue with Paid (Cheapest)
- Keep same architecture
- Cost: ~$15-30/month

### Option 2: Optimize Further
- Move to Lightsail ($3.50/month)
- Use MongoDB Atlas free tier (512 MB)
- Keep frontend on S3 (almost free)
- Total: ~$5-10/month

### Option 3: Alternative Free Services
- Frontend: Netlify/Vercel (free tier)
- Backend: Railway/Render (free tier)
- Database: Supabase (free tier)
- Total: $0/month (with limits)

---

## ✅ Free Tier Deployment Checklist

- [ ] AWS account created (requires credit card but won't charge)
- [ ] Free tier period verified (12 months from signup)
- [ ] AWS CLI configured
- [ ] Run free tier infrastructure setup
- [ ] Launch t2.micro EC2 instance
- [ ] Create db.t2.micro RDS (20 GB)
- [ ] Deploy frontend to S3 (< 5 GB)
- [ ] Deploy Lambda functions
- [ ] Set up billing alerts
- [ ] Monitor usage weekly

---

## 🆘 Support & Resources

- **Free Tier FAQ**: https://aws.amazon.com/free/free-tier-faqs/
- **Free Tier Calculator**: https://calculator.aws/#/
- **Billing Dashboard**: https://console.aws.amazon.com/billing/
- **Cost Explorer**: https://console.aws.amazon.com/cost-management/

---

## 🎓 Learning Resources (Free)

- AWS Free Tier Workshop: https://aws.amazon.com/getting-started/
- AWS Architecture Best Practices: https://aws.amazon.com/architecture/
- AWS Documentation: https://docs.aws.amazon.com/

---

**Ready to deploy for FREE?** Run the setup script and enjoy 12 months of free hosting! 🚀