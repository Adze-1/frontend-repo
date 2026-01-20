# Quick Commands Reference - DLMAS AWS Deployment

## 🚀 Initial Setup (Run Once)

```powershell
# 1. Configure AWS CLI
aws configure
# Enter: Access Key ID, Secret Key, Region (us-east-1), Format (json)

# 2. Verify AWS Connection
aws sts get-caller-identity

# 3. Navigate to Project
cd "c:\Users\THINKBIG MULTIMEDIA\Desktop\DLMAS app"

# 4. Create Infrastructure
.\deployment-scripts\setup-infrastructure-free-tier.ps1

# 5. Wait for RDS to be ready
aws rds describe-db-instances --db-instance-identifier dlmas-db-free --query "DBInstances[0].DBInstanceStatus" --output text

# 6. Deploy Application
.\deployment-scripts\deploy-all-free-tier.ps1
```

---

## 📊 Check Status

```powershell
# Check EC2 Instance Status
aws ec2 describe-instances --instance-ids YOUR_INSTANCE_ID --query "Reservations[0].Instances[0].State.Name" --output text

# Check RDS Database Status
aws rds describe-db-instances --db-instance-identifier dlmas-db-free --query "DBInstances[0].DBInstanceStatus" --output text

# Check S3 Buckets
aws s3 ls

# Get EC2 Public IP
aws ec2 describe-instances --instance-ids YOUR_INSTANCE_ID --query "Reservations[0].Instances[0].PublicIpAddress" --output text

# Get RDS Endpoint
aws rds describe-db-instances --db-instance-identifier dlmas-db-free --query "DBInstances[0].Endpoint.Address" --output text
```

---

## 🔄 Redeploy / Update

```powershell
# Redeploy Everything
.\deployment-scripts\deploy-all-free-tier.ps1

# Redeploy Frontend Only
npm run build
$bucket = "YOUR_FRONTEND_BUCKET_NAME"
aws s3 sync dist/ s3://$bucket --delete

# Redeploy Backend Only
# SSH into EC2
$ip = "YOUR_EC2_IP"
ssh -i dlmas-free-tier-key.pem ec2-user@$ip

# On EC2:
cd /opt/dlmas-backend/server
git pull  # or upload new files
npm install --production
pm2 restart dlmas-backend
pm2 save
```

---

## 🧪 Testing

```powershell
# Test Backend Health
$ip = "YOUR_EC2_IP"
curl "http://$ip:3000/health"

# Test Frontend
$bucket = "YOUR_FRONTEND_BUCKET_NAME"
$region = "us-east-1"
Start-Process "http://$bucket.s3-website-$region.amazonaws.com"

# Test Database Connection (from local)
$endpoint = "YOUR_RDS_ENDPOINT"
$password = "YOUR_DB_PASSWORD"
psql -h $endpoint -U dlmasadmin -d dlmas
```

---

## 📝 View Logs

```powershell
# SSH into EC2
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP

# On EC2:
# View PM2 logs
pm2 logs dlmas-backend

# View last 100 lines
pm2 logs dlmas-backend --lines 100

# View only errors
pm2 logs dlmas-backend --err

# View CloudWatch logs (from local)
aws logs tail /aws/ec2/dlmas-backend --follow
```

---

## 🛑 Stop / Start Services

```powershell
# Stop EC2 Instance (saves money when not in use)
aws ec2 stop-instances --instance-ids YOUR_INSTANCE_ID

# Start EC2 Instance
aws ec2 start-instances --instance-ids YOUR_INSTANCE_ID

# Stop RDS Instance (saves money - can take snapshot first)
aws rds stop-db-instance --db-instance-identifier dlmas-db-free

# Start RDS Instance
aws rds start-db-instance --db-instance-identifier dlmas-db-free

# Restart Backend (SSH into EC2 first)
pm2 restart dlmas-backend

# Stop Backend
pm2 stop dlmas-backend

# Start Backend
pm2 start dlmas-backend
```

---

## 💰 Cost Monitoring

```powershell
# Open Free Tier Dashboard
Start-Process "https://console.aws.amazon.com/billing/home#/freetier"

# Open Billing Dashboard
Start-Process "https://console.aws.amazon.com/billing/"

# Get Current Month Charges
aws ce get-cost-and-usage --time-period Start=2024-01-01,End=2024-01-31 --granularity MONTHLY --metrics "UnblendedCost"

# Set Billing Alert (if charges exceed $1)
aws cloudwatch put-metric-alarm `
    --alarm-name FreeTierExceeded `
    --metric-name EstimatedCharges `
    --namespace AWS/Billing `
    --statistic Maximum `
    --period 21600 `
    --threshold 1.0 `
    --comparison-operator GreaterThanThreshold `
    --evaluation-periods 1
```

---

## 🔐 Security

```powershell
# List Security Groups
aws ec2 describe-security-groups

# Update EC2 Security Group (add your IP only for SSH)
$myIP = (Invoke-WebRequest -Uri "https://api.ipify.org").Content
aws ec2 authorize-security-group-ingress --group-id YOUR_SG_ID --protocol tcp --port 22 --cidr "$myIP/32"

# Rotate Access Keys (create new, test, delete old)
aws iam create-access-key --user-name dlmas-deployer
```

---

## 🗑️ Cleanup / Delete Everything

```powershell
# ⚠️ WARNING: This will delete EVERYTHING! ⚠️

# Delete EC2 Instance
aws ec2 terminate-instances --instance-ids YOUR_INSTANCE_ID

# Delete RDS Instance (skip final snapshot for testing)
aws rds delete-db-instance --db-instance-identifier dlmas-db-free --skip-final-snapshot

# Delete S3 Buckets (must be empty first)
aws s3 rm s3://YOUR_FRONTEND_BUCKET --recursive
aws s3 rb s3://YOUR_FRONTEND_BUCKET
aws s3 rm s3://YOUR_DOCUMENTS_BUCKET --recursive
aws s3 rb s3://YOUR_DOCUMENTS_BUCKET

# Delete VPC (will fail if resources still using it)
aws ec2 delete-vpc --vpc-id YOUR_VPC_ID
```

---

## 🔍 Troubleshooting

```powershell
# Can't SSH into EC2
# Check security group allows SSH from your IP
aws ec2 describe-security-groups --group-ids YOUR_SG_ID
# Fix: Add your IP to security group

# Backend not responding
# SSH into EC2 and check PM2 status
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP
pm2 status
pm2 logs dlmas-backend --lines 50

# Frontend 404 error
# Check S3 bucket website configuration
aws s3api get-bucket-website --bucket YOUR_BUCKET_NAME
# Check bucket policy allows public read
aws s3api get-bucket-policy --bucket YOUR_BUCKET_NAME

# Database connection failed
# Check RDS is running
aws rds describe-db-instances --db-instance-identifier dlmas-db-free
# Check security group allows EC2 to connect
# Verify connection string in backend .env file

# Out of memory on EC2
# Reduce PM2 memory limit
ssh -i dlmas-free-tier-key.pem ec2-user@YOUR_EC2_IP
pm2 restart dlmas-backend --max-memory-restart 768M
```

---

## 📦 Backup & Restore

```powershell
# Create RDS Snapshot
aws rds create-db-snapshot --db-instance-identifier dlmas-db-free --db-snapshot-identifier dlmas-backup-$(Get-Date -Format "yyyyMMdd")

# List Snapshots
aws rds describe-db-snapshots --db-instance-identifier dlmas-db-free

# Restore from Snapshot
aws rds restore-db-instance-from-db-snapshot `
    --db-instance-identifier dlmas-db-restored `
    --db-snapshot-identifier dlmas-backup-20240115

# Backup S3 to Local
aws s3 sync s3://YOUR_DOCUMENTS_BUCKET ./backup-documents

# Restore S3 from Local
aws s3 sync ./backup-documents s3://YOUR_DOCUMENTS_BUCKET
```

---

## 🎯 Quick Reference

```powershell
# Load Config
$config = Get-Content free-tier-config.json | ConvertFrom-Json

# Variables
$ec2IP = $config.EC2.PublicIP
$frontendBucket = $config.S3.FrontendBucket
$documentsBucket = $config.S3.DocumentsBucket
$instanceId = $config.EC2.InstanceId
$dbPassword = $config.RDS.Password

# Use variables
curl "http://$ec2IP:3000/health"
aws s3 ls s3://$documentsBucket
ssh -i dlmas-free-tier-key.pem ec2-user@$ec2IP
```