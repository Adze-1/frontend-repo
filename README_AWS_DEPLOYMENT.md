# AWS Cloud Deployment for DLMAS App

## 📋 Overview

This repository contains everything needed to deploy the District Land Management and Administration System (DLMAS) to AWS cloud infrastructure.

## 🏗️ Architecture

The DLMAS app uses the following AWS services:

| Service | Purpose |
|---------|---------|
| **Amazon EC2** | Hosts Node.js backend server |
| **Amazon RDS** | PostgreSQL database for land records |
| **Amazon S3** | Static frontend hosting & document storage |
| **Amazon CloudFront** | CDN for global content delivery |
| **AWS Lambda** | Serverless document verification |
| **Amazon SES** | Email notifications |
| **CloudWatch** | Monitoring and logging |

## 📁 Deployment Files

```
DLMAS app/
├── AWS_DEPLOYMENT_GUIDE.md        # Complete deployment guide
├── AWS_QUICK_START.md             # Fast track deployment
├── DEPLOYMENT_CHECKLIST.md        # Step-by-step checklist
├── aws-config/                    # AWS configuration files
│   ├── s3-cors-config.json
│   ├── s3-lifecycle-policy.json
│   ├── cloudfront-config.json
│   └── ec2-user-data.sh
├── deployment-scripts/            # Automation scripts
│   ├── setup-infrastructure.ps1   # Creates AWS resources
│   ├── deploy-all.ps1            # Deploys everything
│   ├── deploy-backend.sh         # Backend deployment
│   └── deploy-frontend.ps1       # Frontend deployment
├── lambda-functions/              # Lambda function code
│   └── document-verification/
│       ├── index.js
│       └── package.json
├── database-migration/            # MongoDB to PostgreSQL
│   └── migration-guide.md
└── server/
    ├── src/config/aws.js         # AWS SDK configuration
    └── .env.aws.example          # AWS environment vars
```

## 🚀 Quick Start

### 1. Prerequisites
```powershell
# Install AWS CLI
# Configure credentials
aws configure
```

### 2. Deploy Infrastructure
```powershell
.\deployment-scripts\setup-infrastructure.ps1
```

### 3. Deploy Application
```powershell
.\deployment-scripts\deploy-all.ps1 -Environment production
```

### 4. Access Your App
- Frontend: `https://dlmas-frontend-prod.s3-website-us-east-1.amazonaws.com`
- Backend: `http://your-ec2-ip:3000`

## 📚 Documentation

1. **[AWS_DEPLOYMENT_GUIDE.md](./AWS_DEPLOYMENT_GUIDE.md)** - Complete deployment guide with architecture diagrams
2. **[AWS_QUICK_START.md](./AWS_QUICK_START.md)** - 30-minute fast track deployment
3. **[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)** - Comprehensive deployment checklist
4. **[database-migration/migration-guide.md](./database-migration/migration-guide.md)** - MongoDB to PostgreSQL migration

## 💰 Cost Estimates

### Development Environment
- **~$32/month**
  - EC2 t3.small: $15
  - RDS db.t3.micro: $15
  - S3 + CloudFront: $2

### Production Environment
- **~$220/month**
  - EC2 t3.medium (2x): $75
  - RDS db.t3.medium (Multi-AZ): $120
  - S3 + CloudFront + Lambda: $25

## 🔒 Security Features

- ✅ VPC isolation
- ✅ Security groups with least privilege
- ✅ Encrypted data at rest (S3, RDS)
- ✅ HTTPS/TLS encryption in transit
- ✅ IAM roles for service-to-service auth
- ✅ CloudWatch monitoring and alerts
- ✅ Automated backups

## 🔄 CI/CD Pipeline

Automated deployment workflow:
1. Push code to repository
2. Run `deploy-all.ps1` script
3. Backend deployed to EC2 with zero downtime
4. Frontend built and uploaded to S3
5. CloudFront cache invalidated
6. Health checks verified

## 📊 Monitoring

CloudWatch dashboards track:
- EC2 CPU/Memory utilization
- RDS connections and performance
- S3 request metrics
- Lambda execution times
- Application errors and logs

## 🆘 Support

### Getting Help
- Review troubleshooting section in deployment guide
- Check CloudWatch logs for errors
- Contact AWS Support: https://console.aws.amazon.com/support/

### Common Issues
- Database connection: Check security groups
- Frontend not loading: Verify S3 bucket policy
- Lambda not triggering: Check S3 event notifications

## 🎯 Next Steps After Deployment

1. **Custom Domain**: Configure Route 53 and SSL certificates
2. **Monitoring**: Set up CloudWatch alarms and SNS notifications
3. **Backups**: Verify automated backup schedules
4. **Security**: Enable AWS WAF and GuardDuty
5. **Performance**: Optimize CloudFront cache settings
6. **Cost**: Set up billing alerts and budget limits

## 📝 Deployment Commands Reference

```powershell
# Setup infrastructure
.\deployment-scripts\setup-infrastructure.ps1 -Environment production

# Deploy everything
.\deployment-scripts\deploy-all.ps1 -Environment production

# Deploy backend only
.\deployment-scripts\deploy-backend.sh

# Deploy frontend only
.\deployment-scripts\deploy-frontend.ps1

# View logs
aws logs tail /aws/ec2/dlmas-backend --follow

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id E1XXXX --paths "/*"
```

## 🏆 Best Practices

1. **Always test in staging** before production deployment
2. **Keep infrastructure as code** version controlled
3. **Monitor costs** regularly using AWS Cost Explorer
4. **Rotate credentials** quarterly
5. **Test disaster recovery** procedures monthly
6. **Document all changes** in deployment logs

---

**Ready to deploy?** Start with [AWS_QUICK_START.md](./AWS_QUICK_START.md) for a 30-minute deployment!