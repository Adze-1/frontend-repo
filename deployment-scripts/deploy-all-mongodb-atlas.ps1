# =====================================================
# DLMAS Complete Deployment Script with MongoDB Atlas
# Deploys Frontend to S3 and Backend to EC2
# =====================================================

param(
    [string]$ConfigFile = "free-tier-config.json"
)

Write-Host "🚀 DLMAS Deployment Starting..." -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

$ErrorActionPreference = "Stop"

# Load configuration
if (!(Test-Path $ConfigFile)) {
    Write-Host "❌ Configuration file not found: $ConfigFile" -ForegroundColor Red
    Write-Host "Run setup-infrastructure-mongodb-atlas.ps1 first!" -ForegroundColor Yellow
    exit 1
}

$config = Get-Content $ConfigFile | ConvertFrom-Json

try {
    Write-Host "`n📋 Configuration loaded:" -ForegroundColor Cyan
    Write-Host "   EC2 IP:          $($config.EC2.PublicIP)" -ForegroundColor White
    Write-Host "   Frontend Bucket: $($config.S3.FrontendBucket)" -ForegroundColor White
    Write-Host "   Database:        MongoDB Atlas" -ForegroundColor White
    
    # ==========================
    # Step 1: Build Frontend
    # ==========================
    Write-Host "`n🔨 Step 1: Building Frontend..." -ForegroundColor Yellow
    
    # Create production environment file
    $apiUrl = "http://$($config.EC2.PublicIP):3000/api"
    Write-Host "   API URL: $apiUrl" -ForegroundColor Cyan
    Set-Content -Path ".env.production" -Value "VITE_API_BASE_URL=$apiUrl"
    
    Write-Host "   Installing dependencies..." -ForegroundColor Cyan
    npm install
    
    Write-Host "   Building production bundle..." -ForegroundColor Cyan
    npm run build
    
    if (!(Test-Path "dist")) {
        throw "Build failed - dist directory not found!"
    }
    
    Write-Host "✅ Frontend built successfully" -ForegroundColor Green
    
    # ==========================
    # Step 2: Deploy Frontend to S3
    # ==========================
    Write-Host "`n☁️  Step 2: Deploying Frontend to S3..." -ForegroundColor Yellow
    
    Write-Host "   Uploading files to S3..." -ForegroundColor Cyan
    aws s3 sync dist/ "s3://$($config.S3.FrontendBucket)" --delete --region $($config.Region)
    
    # Configure S3 for static website hosting
    Write-Host "   Configuring static website hosting..." -ForegroundColor Cyan
    aws s3 website "s3://$($config.S3.FrontendBucket)" `
        --index-document index.html `
        --error-document index.html `
        --region $($config.Region)
    
    # Set bucket policy for public read access
    $bucketPolicy = @"
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::$($config.S3.FrontendBucket)/*"
        }
    ]
}
"@
    
    Set-Content -Path "temp-bucket-policy.json" -Value $bucketPolicy
    aws s3api put-bucket-policy `
        --bucket $config.S3.FrontendBucket `
        --policy file://temp-bucket-policy.json `
        --region $($config.Region)
    Remove-Item "temp-bucket-policy.json"
    
    # Disable "Block all public access" setting
    aws s3api put-public-access-block `
        --bucket $($config.S3.FrontendBucket) `
        --public-access-block-configuration "BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false" `
        --region $($config.Region)
    
    Write-Host "✅ Frontend deployed to S3" -ForegroundColor Green
    
    # ==========================
    # Step 3: Prepare Backend
    # ==========================
    Write-Host "`n📦 Step 3: Preparing Backend..." -ForegroundColor Yellow
    
    Push-Location "server"
    
    Write-Host "   Installing production dependencies..." -ForegroundColor Cyan
    npm install --production
    
    Write-Host "   Creating deployment archive..." -ForegroundColor Cyan
    
    # Create a temp directory for deployment
    $tempDir = New-Item -ItemType Directory -Path "../temp-deploy" -Force
    
    # Copy server files (exclude node_modules, we'll install on EC2)
    Copy-Item -Path "src" -Destination "$tempDir/src" -Recurse -Force
    Copy-Item -Path "package.json" -Destination "$tempDir/package.json" -Force
    Copy-Item -Path "package-lock.json" -Destination "$tempDir/package-lock.json" -Force
    
    # Create tar.gz archive
    tar -czf "../backend-deploy.tar.gz" -C "$tempDir" .
    
    # Clean up temp directory
    Remove-Item -Path $tempDir -Recurse -Force
    
    Pop-Location
    
    Write-Host "✅ Backend packaged" -ForegroundColor Green
    
    # ==========================
    # Step 4: Deploy Backend to EC2
    # ==========================
    Write-Host "`n🖥️  Step 4: Deploying Backend to EC2..." -ForegroundColor Yellow
    
    $keyFile = "$($config.EC2.KeyPair).pem"
    $ec2User = "ec2-user@$($config.EC2.PublicIP)"
    
    if (!(Test-Path $keyFile)) {
        throw "SSH key file not found: $keyFile"
    }
    
    # Generate JWT secret
    $jwtSecret = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})
    
    Write-Host "   Uploading deployment package..." -ForegroundColor Cyan
    scp -i $keyFile -o StrictHostKeyChecking=no backend-deploy.tar.gz "${ec2User}:/tmp/"
    
    Write-Host "   Installing and starting application on EC2..." -ForegroundColor Cyan
    
    # Create deployment script
    $deployScript = @"
#!/bin/bash
set -e

echo "Installing backend on EC2..."

# Create application directory
sudo mkdir -p /opt/dlmas-backend
sudo chown ec2-user:ec2-user /opt/dlmas-backend

# Extract deployment
cd /opt/dlmas-backend
tar -xzf /tmp/backend-deploy.tar.gz

# Install dependencies
echo "Installing Node.js dependencies..."
npm install --production

# Create uploads directory
mkdir -p uploads

# Create .env file
cat > .env << 'ENVEOF'
NODE_ENV=production
PORT=3000

# Database
MONGODB_URI=$($config.Database.ConnectionString)

# JWT
JWT_SECRET=$jwtSecret
JWT_EXPIRES_IN=7d

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads

# CORS
CORS_ORIGIN=http://$($config.S3.FrontendBucket).s3-website-$($config.Region).amazonaws.com

# AWS S3 (for document uploads)
AWS_REGION=$($config.Region)
AWS_S3_BUCKET=$($config.S3.DocumentsBucket)
ENVEOF

# Stop existing PM2 process if running
pm2 delete dlmas-backend 2>/dev/null || true

# Start application with PM2
echo "Starting application with PM2..."
pm2 start src/server.js --name dlmas-backend --max-memory-restart 768M

# Save PM2 configuration
pm2 save

# Setup PM2 to start on system boot
sudo env PATH=\$PATH:/usr/bin pm2 startup systemd -u ec2-user --hp /home/ec2-user

# Clean up
rm /tmp/backend-deploy.tar.gz

echo "Backend deployment complete!"
pm2 status
"@
    
    Set-Content -Path "temp-deploy.sh" -Value $deployScript
    
    # Upload and execute deployment script
    scp -i $keyFile -o StrictHostKeyChecking=no temp-deploy.sh "${ec2User}:/tmp/"
    ssh -i $keyFile -o StrictHostKeyChecking=no $ec2User "chmod +x /tmp/temp-deploy.sh && /tmp/temp-deploy.sh"
    
    # Clean up local files
    Remove-Item "backend-deploy.tar.gz"
    Remove-Item "temp-deploy.sh"
    
    Write-Host "✅ Backend deployed to EC2" -ForegroundColor Green
    
    # ==========================
    # Step 5: Health Checks
    # ==========================
    Write-Host "`n🧪 Step 5: Running Health Checks..." -ForegroundColor Yellow
    
    Write-Host "   Waiting for backend to start..." -ForegroundColor Cyan
    Start-Sleep -Seconds 10
    
    # Check backend health
    $maxRetries = 5
    $retryCount = 0
    $backendHealthy = $false
    
    while ($retryCount -lt $maxRetries -and -not $backendHealthy) {
        try {
            $healthResponse = Invoke-RestMethod -Uri "http://$($config.EC2.PublicIP):3000/health" -Method Get -TimeoutSec 5
            if ($healthResponse.success) {
                Write-Host "✅ Backend health check passed" -ForegroundColor Green
                $backendHealthy = $true
            }
        } catch {
            $retryCount++
            if ($retryCount -lt $maxRetries) {
                Write-Host "   Retrying health check ($retryCount/$maxRetries)..." -ForegroundColor Yellow
                Start-Sleep -Seconds 5
            }
        }
    }
    
    if (-not $backendHealthy) {
        Write-Host "⚠️  Backend health check failed. Check logs with:" -ForegroundColor Yellow
        Write-Host "   ssh -i $keyFile $ec2User" -ForegroundColor White
        Write-Host "   pm2 logs dlmas-backend" -ForegroundColor White
    }
    
    # Check frontend
    $frontendUrl = "http://$($config.S3.FrontendBucket).s3-website-$($config.Region).amazonaws.com"
    try {
        $response = Invoke-WebRequest -Uri $frontendUrl -Method Head -TimeoutSec 10
        Write-Host "✅ Frontend accessible" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Frontend check failed" -ForegroundColor Yellow
    }
    
    # ==========================
    # Step 6: Setup Monitoring
    # ==========================
    Write-Host "`n📊 Step 6: Setting up Monitoring..." -ForegroundColor Yellow
    
    # Create billing alarm (optional, may require enabling billing alerts)
    try {
        aws cloudwatch put-metric-alarm `
            --alarm-name DLMAS-FreeTier-BillingAlert `
            --alarm-description "Alert when AWS charges exceed 1 USD" `
            --metric-name EstimatedCharges `
            --namespace AWS/Billing `
            --statistic Maximum `
            --period 21600 `
            --threshold 1.0 `
            --comparison-operator GreaterThanThreshold `
            --evaluation-periods 1 `
            --region us-east-1 2>$null
        
        Write-Host "✅ Billing alert configured (threshold: `$1.00)" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Could not create billing alert (enable billing alerts in AWS Console first)" -ForegroundColor Yellow
    }
    
    # ==========================
    # Deployment Complete
    # ==========================
    Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    Write-Host "✅ DLMAS Deployment Complete!" -ForegroundColor Green
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    
    Write-Host "`n🌐 Access Your Application:" -ForegroundColor Yellow
    Write-Host "   Frontend:    $frontendUrl" -ForegroundColor Cyan
    Write-Host "   Backend API: http://$($config.EC2.PublicIP):3000" -ForegroundColor Cyan
    Write-Host "   Health:      http://$($config.EC2.PublicIP):3000/health" -ForegroundColor Cyan
    
    Write-Host "`n📚 Useful Commands:" -ForegroundColor Yellow
    Write-Host "   SSH to EC2:  ssh -i $keyFile $ec2User" -ForegroundColor White
    Write-Host "   View logs:   ssh -i $keyFile $ec2User 'pm2 logs dlmas-backend'" -ForegroundColor White
    Write-Host "   PM2 status:  ssh -i $keyFile $ec2User 'pm2 status'" -ForegroundColor White
    Write-Host "   Restart:     ssh -i $keyFile $ec2User 'pm2 restart dlmas-backend'" -ForegroundColor White
    
    Write-Host "`n💰 Free Tier Resources (12 months):" -ForegroundColor Yellow
    Write-Host "   ✅ EC2 t2.micro:     750 hours/month" -ForegroundColor Green
    Write-Host "   ✅ S3 storage:       5 GB" -ForegroundColor Green
    Write-Host "   ✅ Data transfer:    15 GB/month" -ForegroundColor Green
    Write-Host "   ✅ MongoDB Atlas:    512 MB (free forever)" -ForegroundColor Green
    
    Write-Host "`n📊 Monitor Usage:" -ForegroundColor Yellow
    Write-Host "   AWS Free Tier: https://console.aws.amazon.com/billing/home#/freetier" -ForegroundColor Cyan
    Write-Host "   MongoDB Atlas: https://cloud.mongodb.com" -ForegroundColor Cyan
    
    Write-Host "`n⚠️  Next Steps:" -ForegroundColor Yellow
    Write-Host "   1. Test the application in your browser" -ForegroundColor White
    Write-Host "   2. Create an admin user account" -ForegroundColor White
    Write-Host "   3. Set up custom domain (optional)" -ForegroundColor White
    Write-Host "   4. Enable HTTPS with CloudFront (optional)" -ForegroundColor White
    
} catch {
    Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Red
    Write-Host "❌ Deployment Failed!" -ForegroundColor Red
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Red
    Write-Host "`nError: $_" -ForegroundColor Red
    Write-Host "`nTroubleshooting:" -ForegroundColor Yellow
    Write-Host "1. Check if EC2 instance is running: aws ec2 describe-instances --instance-ids $($config.EC2.InstanceId)" -ForegroundColor White
    Write-Host "2. Verify SSH key permissions: icacls $keyFile" -ForegroundColor White
    Write-Host "3. Check security group allows port 3000: aws ec2 describe-security-groups --group-ids $($config.EC2.SecurityGroupId)" -ForegroundColor White
    Write-Host "4. Review backend logs: ssh -i $keyFile $ec2User 'pm2 logs dlmas-backend'" -ForegroundColor White
    exit 1
}
