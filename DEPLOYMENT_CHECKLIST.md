# AWS Deployment Checklist for DLMAS

## Pre-Deployment Setup

### 1. AWS Account Setup
- [ ] AWS account created with billing enabled
- [ ] IAM user created with programmatic access
- [ ] AWS CLI installed on local machine
- [ ] AWS CLI configured with access keys
  ```bash
  aws configure
  ```
- [ ] Verify AWS CLI access
  ```bash
  aws sts get-caller-identity
  ```

### 2. Domain and SSL
- [ ] Domain name registered (if using custom domain)
- [ ] SSL certificate requested in AWS Certificate Manager
- [ ] Certificate validated (DNS or Email)
- [ ] Certificate ARN noted for CloudFront

### 3. Repository Preparation
- [ ] Code pushed to Git repository (GitHub/GitLab/Bitbucket)
- [ ] Environment variables documented
- [ ] Database schema finalized
- [ ] All dependencies listed in package.json
- [ ] Build scripts tested locally

## Infrastructure Setup

### 1. Network Configuration
- [ ] VPC created with CIDR block (10.0.0.0/16)
- [ ] Public subnets created in 2 availability zones
- [ ] Private subnets created for RDS
- [ ] Internet Gateway created and attached
- [ ] Route tables configured
- [ ] NAT Gateway created (if needed for private subnets)

### 2. Security Groups
- [ ] ALB security group (ports 80, 443)
- [ ] EC2 security group (port 3000 from ALB, port 22 for SSH)
- [ ] RDS security group (port 5432 from EC2)
- [ ] Lambda security group (if using VPC Lambda)

### 3. IAM Roles and Policies
- [ ] EC2 instance role with S3, CloudWatch permissions
- [ ] Lambda execution role with S3, SES, CloudWatch permissions
- [ ] RDS monitoring role
- [ ] CloudFront OAI (Origin Access Identity) for S3

### 4. Database Setup (RDS)
- [ ] RDS subnet group created
- [ ] RDS PostgreSQL instance launched (db.t3.medium or higher)
- [ ] Multi-AZ deployment enabled
- [ ] Automated backups configured (7 days)
- [ ] Encryption enabled
- [ ] CloudWatch logs enabled
- [ ] Database password saved securely
- [ ] Connection tested from local machine (if publicly accessible)
- [ ] Database initialized with schema
  ```bash
  psql -h dlmas-db.xxxxxx.us-east-1.rds.amazonaws.com -U dlmasadmin -d dlmas -f schema.sql
  ```

## S3 and Storage Setup

### 1. S3 Buckets Created
- [ ] Frontend bucket: `dlmas-frontend-prod`
- [ ] Documents bucket: `dlmas-documents-prod`
- [ ] Backups bucket: `dlmas-backups-prod` (optional)

### 2. S3 Configuration
- [ ] Versioning enabled on documents bucket
- [ ] Encryption enabled (AES-256 or KMS)
- [ ] CORS policy configured
- [ ] Lifecycle policies applied
- [ ] Bucket policies set
- [ ] Public access blocked (except frontend bucket)

## Backend Deployment (EC2)

### 1. EC2 Instance Setup
- [ ] Key pair created and downloaded
- [ ] Key pair permissions set (chmod 400)
- [ ] EC2 instance launched (t3.medium or higher)
- [ ] IAM instance profile attached
- [ ] Security group attached
- [ ] Elastic IP allocated (optional)
- [ ] SSH access tested
  ```bash
  ssh -i dlmas-backend-key.pem ec2-user@xx.xx.xx.xx
  ```

### 2. EC2 Configuration
- [ ] Node.js 20 installed
- [ ] PM2 installed globally
- [ ] Git installed
- [ ] CloudWatch agent installed
- [ ] Application directory created (/opt/dlmas-backend)
- [ ] Environment variables configured
- [ ] Application deployed
- [ ] PM2 started and configured to restart on boot

### 3. Load Balancer
- [ ] Application Load Balancer created
- [ ] Target group created
- [ ] Health check configured (/health endpoint)
- [ ] EC2 instances registered
- [ ] Listeners configured (HTTP -> HTTPS redirect)
- [ ] SSL certificate attached

### 4. Auto Scaling
- [ ] Launch template created
- [ ] Auto Scaling group created
- [ ] Min: 1, Max: 4, Desired: 2
- [ ] Scaling policies configured
- [ ] CloudWatch alarms set up

## Frontend Deployment

### 1. Build and Deploy
- [ ] Environment variables updated (.env.production)
- [ ] Production build created
  ```bash
  npm run build
  ```
- [ ] Build artifacts uploaded to S3
  ```bash
  aws s3 sync dist/ s3://dlmas-frontend-prod --delete
  ```
- [ ] S3 bucket configured for static website hosting
- [ ] Bucket policy allows public read access

### 2. CloudFront CDN
- [ ] CloudFront distribution created
- [ ] Origin configured (S3 bucket)
- [ ] Custom error responses configured (404 -> index.html)
- [ ] SSL certificate attached
- [ ] Custom domain configured (if applicable)
- [ ] Cache behaviors configured
- [ ] Distribution deployed (wait 10-15 minutes)

## Lambda Functions

### 1. Document Verification Lambda
- [ ] Lambda function created
- [ ] Runtime: Node.js 20
- [ ] Execution role attached
- [ ] Environment variables configured
- [ ] Memory: 512 MB
- [ ] Timeout: 30 seconds
- [ ] Code deployed
- [ ] S3 trigger configured
- [ ] Function tested with sample upload

### 2. Additional Lambda Functions
- [ ] Notification service Lambda
- [ ] Backup automation Lambda
- [ ] Application workflow Lambda

## Monitoring and Logging

### 1. CloudWatch Setup
- [ ] Log groups created
- [ ] Log streams configured
- [ ] Custom dashboard created
- [ ] Metrics configured
- [ ] Alarms set up:
  - [ ] EC2 CPU > 80%
  - [ ] RDS CPU > 80%
  - [ ] RDS free storage < 2 GB
  - [ ] Application errors
  - [ ] Lambda errors

### 2. CloudWatch Alarms
- [ ] SNS topic created for notifications
- [ ] Email subscriptions confirmed
- [ ] Alarm actions configured

## Security Hardening

### 1. Network Security
- [ ] Security groups reviewed (principle of least privilege)
- [ ] Network ACLs configured
- [ ] VPC Flow Logs enabled
- [ ] AWS WAF configured (optional)

### 2. Application Security
- [ ] Environment variables secured
- [ ] API authentication working
- [ ] CORS properly configured
- [ ] SQL injection protection verified
- [ ] XSS protection enabled
- [ ] HTTPS enforced everywhere

### 3. AWS Secrets Manager
- [ ] Database credentials stored
- [ ] JWT secrets stored
- [ ] AWS access keys rotated

## Testing and Validation

### 1. Backend Testing
- [ ] Health endpoint responding
  ```bash
  curl http://alb-endpoint/health
  ```
- [ ] Authentication working
- [ ] CRUD operations working
- [ ] File uploads working
- [ ] Database connectivity working

### 2. Frontend Testing
- [ ] CloudFront URL accessible
- [ ] All pages loading correctly
- [ ] API calls working
- [ ] File uploads working
- [ ] Map functionality working
- [ ] Cross-browser testing done

### 3. Integration Testing
- [ ] End-to-end user flows tested
- [ ] Document verification workflow tested
- [ ] Email notifications working
- [ ] Lambda triggers functioning

### 4. Performance Testing
- [ ] Load testing conducted
- [ ] Response times acceptable
- [ ] Auto-scaling tested
- [ ] Database performance verified

## DNS and Domain

### 1. Route 53 (if using custom domain)
- [ ] Hosted zone created
- [ ] A record created for frontend (CloudFront)
- [ ] A record created for API (ALB)
- [ ] CNAME records configured
- [ ] DNS propagation verified

## Backup and Disaster Recovery

### 1. Backup Strategy
- [ ] RDS automated backups enabled
- [ ] S3 versioning enabled
- [ ] Cross-region replication configured (optional)
- [ ] Backup retention policy set
- [ ] Recovery procedures documented

### 2. Disaster Recovery
- [ ] DR plan documented
- [ ] Failover procedures tested
- [ ] Database restore tested
- [ ] Application restore tested

## Documentation

### 1. Technical Documentation
- [ ] Architecture diagram created
- [ ] Deployment guide updated
- [ ] API documentation updated
- [ ] Database schema documented
- [ ] Environment variables documented

### 2. Operational Documentation
- [ ] Monitoring guide created
- [ ] Troubleshooting guide created
- [ ] Runbook for common tasks
- [ ] Incident response plan

## Go-Live Preparation

### 1. Final Checks
- [ ] All environment variables verified
- [ ] SSL certificates valid
- [ ] Monitoring and alerts working
- [ ] Backup strategy verified
- [ ] Team trained on AWS console
- [ ] Support plan in place

### 2. Cutover Plan
- [ ] Maintenance window scheduled
- [ ] Users notified
- [ ] DNS TTL lowered
- [ ] Rollback plan ready

## Post-Deployment

### 1. Immediate Post-Launch
- [ ] Monitor error logs for 24 hours
- [ ] Check CloudWatch metrics
- [ ] Verify all integrations
- [ ] User acceptance testing
- [ ] Performance monitoring

### 2. Optimization
- [ ] Review CloudWatch costs
- [ ] Optimize instance sizes
- [ ] Review cache hit rates
- [ ] Optimize database queries
- [ ] Review S3 storage classes

### 3. Ongoing Maintenance
- [ ] Weekly security updates
- [ ] Monthly cost review
- [ ] Quarterly DR testing
- [ ] Regular backup verification
- [ ] Performance tuning

## Cost Management

### 1. Cost Monitoring
- [ ] AWS Cost Explorer enabled
- [ ] Billing alerts configured
- [ ] Budget limits set
- [ ] Reserved instances evaluated
- [ ] Savings plans considered

### 2. Cost Optimization
- [ ] Right-sized instances
- [ ] S3 lifecycle policies applied
- [ ] CloudFront cache optimized
- [ ] Unused resources terminated
- [ ] Spot instances for dev/test

---

## Quick Reference Commands

### Deploy Backend
```powershell
.\deployment-scripts\deploy-backend.sh
```

### Deploy Frontend
```powershell
.\deployment-scripts\deploy-frontend.ps1 -Environment production
```

### Complete Deployment
```powershell
.\deployment-scripts\deploy-all.ps1 -Environment production
```

### Health Check
```bash
curl https://api.yourdomain.com/health
```

### View Logs
```bash
aws logs tail /aws/ec2/dlmas-backend --follow
```

### Invalidate CloudFront
```bash
aws cloudfront create-invalidation --distribution-id E1XXXXXXXXXX --paths "/*"
```

---

## Support Contacts

- **AWS Support**: https://console.aws.amazon.com/support/
- **DevOps Lead**: your-email@company.com
- **Emergency Hotline**: +XXX-XXX-XXXX