# AWS Quick Start Guide - DLMAS Deployment

## ⚡ Fast Track Deployment (30 minutes)

This guide gets your DLMAS app running on AWS quickly. For detailed instructions, see `AWS_DEPLOYMENT_GUIDE.md`.

---

## Prerequisites

✅ AWS account with billing enabled  
✅ AWS CLI installed and configured  
✅ Your code ready to deploy  

---

## Step 1: Configure AWS CLI (5 min)

```powershell
# Install AWS CLI (if not installed)
# Download from: https://aws.amazon.com/cli/

# Configure credentials
aws configure

# Test connection
aws sts get-caller-identity
```

---

## Step 2: Setup Infrastructure (10 min)

```powershell
# Run automated infrastructure setup
cd "c:\Users\THINKBIG MULTIMEDIA\Desktop\DLMAS app"
.\deployment-scripts\setup-infrastructure.ps1 -Environment production -Region us-east-1

# This creates:
# ✓ VPC and Subnets
# ✓ Security Groups
# ✓ RDS Database
# ✓ IAM Roles
# ✓ S3 Buckets

# IMPORTANT: Save the database password displayed!
```

---

## Step 3: Wait for Database (10-15 min)

```powershell
# Check RDS status
aws rds describe-db-instances --db-instance-identifier dlmas-db --query "DBInstances[0].DBInstanceStatus"

# Wait until status is "available"
```

---

## Step 4: Deploy Application (5 min)

```powershell
# Update configuration with your RDS endpoint
# Edit server/.env.aws and add your database endpoint

# Deploy everything
.\deployment-scripts\deploy-all.ps1 -Environment production

# This deploys:
# ✓ Backend to EC2
# ✓ Frontend to S3
# ✓ Lambda functions
```

---

## Step 5: Verify Deployment (2 min)

```powershell
# Check backend health
$ec2Host = "your-ec2-public-ip"
curl "http://${ec2Host}:3000/health"

# Check frontend
$s3Bucket = "dlmas-frontend-prod"
Start-Process "https://${s3Bucket}.s3-website-us-east-1.amazonaws.com"
```

---

## 🎉 You're Live!

Your DLMAS app is now running on AWS!

### Access URLs
- **Frontend**: https://dlmas-frontend-prod.s3-website-us-east-1.amazonaws.com
- **Backend API**: http://your-ec2-ip:3000
- **Documents**: s3://dlmas-documents-prod

### Next Steps
1. ⚙️ Configure custom domain (optional)
2. 🔒 Setup SSL certificates
3. 📊 Enable monitoring dashboards
4. 🔄 Setup automated backups

---

## Troubleshooting

### Issue: Can't connect to database
```powershell
# Check RDS security group
aws ec2 describe-security-groups --group-ids sg-xxxxxxxx

# Verify EC2 can reach RDS
# SSH into EC2 and test:
psql -h your-rds-endpoint -U dlmasadmin -d dlmas
```

### Issue: Frontend not loading
```powershell
# Check S3 bucket policy
aws s3api get-bucket-policy --bucket dlmas-frontend-prod

# Re-deploy frontend
.\deployment-scripts\deploy-frontend.ps1
```

### Issue: Lambda not triggering
```powershell
# Check Lambda permissions
aws lambda get-policy --function-name dlmas-document-verification

# Check S3 event notifications
aws s3api get-bucket-notification-configuration --bucket dlmas-documents-prod
```

---

## Cost Estimate

**Development**: ~$32/month  
**Production**: ~$220/month  

See `AWS_DEPLOYMENT_GUIDE.md` for detailed breakdown.

---

## Support

📖 Full Documentation: `AWS_DEPLOYMENT_GUIDE.md`  
✅ Deployment Checklist: `DEPLOYMENT_CHECKLIST.md`  
🔧 Troubleshooting: Contact AWS Support