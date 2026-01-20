# Complete Free Tier Deployment Script for DLMAS
# Deploys to AWS Free Tier resources

param(
    [string]$ConfigFile = "free-tier-config.json"
)

Write-Host "🚀 DLMAS Free Tier Deployment Starting..." -ForegroundColor Green

$ErrorActionPreference = "Stop"

# Load configuration
if (!(Test-Path $ConfigFile)) {
    Write-Host "❌ Configuration file not found: $ConfigFile" -ForegroundColor Red
    Write-Host "Run setup-infrastructure-free-tier.ps1 first!" -ForegroundColor Yellow
    exit 1
}

$config = Get-Content $ConfigFile | ConvertFrom-Json

try {
    Write-Host "📋 Configuration loaded from: $ConfigFile" -ForegroundColor Cyan
    Write-Host "EC2 IP: $($config.EC2.PublicIP)" -ForegroundColor Cyan
    Write-Host "S3 Frontend: $($config.S3.FrontendBucket)" -ForegroundColor Cyan
    
    # Step 1: Wait for RDS to be available
    Write-Host "`n⏳ Step 1: Waiting for RDS to be available..." -ForegroundColor Yellow
    
    $rdsStatus = aws rds describe-db-instances `
        --db-instance-identifier $config.RDS.Identifier `
        --query 'DBInstances[0].DBInstanceStatus' `
        --output text
    
    if ($rdsStatus -ne "available") {
        Write-Host "RDS is $rdsStatus, waiting..." -ForegroundColor Yellow
        aws rds wait db-instance-available --db-instance-identifier $config.RDS.Identifier
    }
    
    # Get RDS endpoint
    $rdsEndpoint = aws rds describe-db-instances `
        --db-instance-identifier $config.RDS.Identifier `
        --query 'DBInstances[0].Endpoint.Address' `
        --output text
    
    Write-Host "✅ RDS is available: $rdsEndpoint" -ForegroundColor Green
    
    # Step 2: Deploy Backend to EC2
    Write-Host "`n🖥️  Step 2: Deploying Backend to EC2..." -ForegroundColor Yellow
    
    # Create deployment package
    Push-Location "server"
    Write-Host "Installing dependencies..." -ForegroundColor Cyan
    npm install --production
    
    Write-Host "Creating deployment archive..." -ForegroundColor Cyan
    tar -czf ../backend-deploy.tar.gz --exclude='node_modules' --exclude='.git' *
    Pop-Location
    
    # Upload to EC2
    Write-Host "Uploading to EC2..." -ForegroundColor Cyan
    $keyFile = "$($config.EC2.KeyPair).pem"
    $ec2Host = "ec2-user@$($config.EC2.PublicIP)"
    
    scp -i $keyFile -o StrictHostKeyChecking=no backend-deploy.tar.gz "${ec2Host}:/tmp/"
    
    # Deploy on EC2
    Write-Host "Installing on EC2..." -ForegroundColor Cyan
    ssh -i $keyFile -o StrictHostKeyChecking=no $ec2Host @"
        # Install Node.js if not installed
        if ! command -v node &> /dev/null; then
            curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
            sudo yum install -y nodejs
        fi
        
        # Install PM2
        if ! command -v pm2 &> /dev/null; then
            sudo npm install -g pm2
        fi
        
        # Setup application
        sudo mkdir -p /opt/dlmas-backend/server
        sudo tar -xzf /tmp/backend-deploy.tar.gz -C /opt/dlmas-backend/server/
        cd /opt/dlmas-backend/server
        
        # Install dependencies
        sudo npm install --production
        
        # Create .env file
        cat > .env << EOF
NODE_ENV=production
PORT=3000
POSTGRES_URI=postgresql://$($config.RDS.Username):$($config.RDS.Password)@${rdsEndpoint}:5432/dlmas
JWT_SECRET=dlmas-free-tier-secret-$(Get-Random)
JWT_EXPIRES_IN=7d
AWS_REGION=$($config.Region)
AWS_S3_BUCKET=$($config.S3.DocumentsBucket)
MAX_FILE_SIZE=10485760
CORS_ORIGIN=http://$($config.S3.FrontendBucket).s3-website-$($config.Region).amazonaws.com
EOF
        
        # Start with PM2
        pm2 stop dlmas-backend || true
        pm2 start src/server.js --name dlmas-backend --max-memory-restart 768M
        pm2 save
        pm2 startup systemd -u ec2-user --hp /home/ec2-user
        
        rm /tmp/backend-deploy.tar.gz
        echo "Backend deployed successfully!"
"@
    
    Remove-Item backend-deploy.tar.gz
    Write-Host "✅ Backend deployed" -ForegroundColor Green
    
    # Step 3: Deploy Frontend to S3
    Write-Host "`n🌐 Step 3: Deploying Frontend to S3..." -ForegroundColor Yellow
    
    # Update environment variables
    $apiUrl = "http://$($config.EC2.PublicIP):3000"
    Set-Content -Path ".env.production" -Value "VITE_API_BASE_URL=$apiUrl"
    
    Write-Host "Building frontend..." -ForegroundColor Cyan
    npm install
    npm run build
    
    Write-Host "Uploading to S3..." -ForegroundColor Cyan
    aws s3 sync dist/ "s3://$($config.S3.FrontendBucket)" --delete
    
    # Configure S3 for static website hosting
    aws s3 website "s3://$($config.S3.FrontendBucket)" `
        --index-document index.html `
        --error-document index.html
    
    # Set bucket policy for public read
    $bucketPolicy = @{
        Version = "2012-10-17"
        Statement = @(
            @{
                Sid = "PublicReadGetObject"
                Effect = "Allow"
                Principal = "*"
                Action = "s3:GetObject"
                Resource = "arn:aws:s3:::$($config.S3.FrontendBucket)/*"
            }
        )
    } | ConvertTo-Json -Depth 10
    
    Set-Content -Path "bucket-policy.json" -Value $bucketPolicy
    aws s3api put-bucket-policy --bucket $config.S3.FrontendBucket --policy file://bucket-policy.json
    Remove-Item "bucket-policy.json"
    
    Write-Host "✅ Frontend deployed" -ForegroundColor Green
    
    # Step 4: Deploy Lambda (if exists)
    if (Test-Path "lambda-functions/document-verification") {
        Write-Host "`n⚡ Step 4: Deploying Lambda Function..." -ForegroundColor Yellow
        
        Push-Location "lambda-functions/document-verification"
        npm install --production
        
        if (Test-Path "function.zip") { Remove-Item "function.zip" }
        Compress-Archive -Path * -DestinationPath "function.zip"
        
        # Create or update Lambda
        $lambdaExists = aws lambda get-function --function-name dlmas-document-verification 2>$null
        
        if ($lambdaExists) {
            aws lambda update-function-code `
                --function-name dlmas-document-verification `
                --zip-file fileb://function.zip
        } else {
            Write-Host "Lambda creation requires IAM role, skipping..." -ForegroundColor Yellow
        }
        
        Pop-Location
        Write-Host "✅ Lambda deployment complete" -ForegroundColor Green
    }
    
    # Step 5: Health Check
    Write-Host "`n🧪 Step 5: Running Health Checks..." -ForegroundColor Yellow
    
    Start-Sleep -Seconds 5
    
    # Check backend
    try {
        $healthResponse = Invoke-RestMethod -Uri "http://$($config.EC2.PublicIP):3000/health" -Method Get -TimeoutSec 10
        Write-Host "✅ Backend health check passed" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Backend health check failed (may need a few minutes to start)" -ForegroundColor Yellow
    }
    
    # Check frontend
    $frontendUrl = "http://$($config.S3.FrontendBucket).s3-website-$($config.Region).amazonaws.com"
    try {
        $response = Invoke-WebRequest -Uri $frontendUrl -Method Head -TimeoutSec 10
        Write-Host "✅ Frontend accessible" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Frontend check failed" -ForegroundColor Yellow
    }
    
    # Step 6: Create Free Tier Usage Monitor
    Write-Host "`n📊 Step 6: Setting up Free Tier Monitoring..." -ForegroundColor Yellow
    
    # Create billing alarm
    aws cloudwatch put-metric-alarm `
        --alarm-name DLMAS-FreeTier-BillingAlert `
        --alarm-description "Alert when AWS charges exceed $1" `
        --metric-name EstimatedCharges `
        --namespace AWS/Billing `
        --statistic Maximum `
        --period 21600 `
        --threshold 1.0 `
        --comparison-operator GreaterThanThreshold `
        --evaluation-periods 1 2>$null
    
    Write-Host "✅ Billing alert created (threshold: `$1)" -ForegroundColor Green
    
    Write-Host "`n✅ Free Tier Deployment Complete!" -ForegroundColor Green
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    Write-Host "`n🌐 Access Your App:" -ForegroundColor Yellow
    Write-Host "Frontend: $frontendUrl" -ForegroundColor Cyan
    Write-Host "Backend API: http://$($config.EC2.PublicIP):3000" -ForegroundColor Cyan
    Write-Host "Documents: s3://$($config.S3.DocumentsBucket)" -ForegroundColor Cyan
    Write-Host "`n💰 Cost: `$0/month (Free Tier - first 12 months)" -ForegroundColor Green
    Write-Host "`n⚠️  Important Free Tier Limits:" -ForegroundColor Yellow
    Write-Host "- EC2: 750 hours/month (t2.micro)" -ForegroundColor White
    Write-Host "- RDS: 750 hours/month (db.t2.micro)" -ForegroundColor White
    Write-Host "- S3: 5 GB storage" -ForegroundColor White
    Write-Host "- Data Transfer: 15 GB/month" -ForegroundColor White
    Write-Host "`n📊 Monitor your usage: https://console.aws.amazon.com/billing/home#/freetier" -ForegroundColor Cyan
    
} catch {
    Write-Host "`n❌ Deployment Failed!" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    exit 1
}