# Complete AWS Deployment Script for DLMAS App
# PowerShell script for Windows

param(
    [string]$Environment = "production",
    [switch]$SkipFrontend,
    [switch]$SkipBackend,
    [switch]$SkipDatabase
)

Write-Host "🚀 DLMAS AWS Deployment Starting..." -ForegroundColor Green
Write-Host "Environment: $Environment" -ForegroundColor Cyan

$ErrorActionPreference = "Stop"

# Load configuration
$config = @{
    production = @{
        region = "us-east-1"
        s3Bucket = "dlmas-frontend-prod"
        documentsBucket = "dlmas-documents-prod"
        distributionId = "E1XXXXXXXXXX"
        ec2Host = "ec2-xx-xx-xx-xx.compute-1.amazonaws.com"
        rdsEndpoint = "dlmas-db.xxxxxx.us-east-1.rds.amazonaws.com"
    }
    staging = @{
        region = "us-east-1"
        s3Bucket = "dlmas-frontend-staging"
        documentsBucket = "dlmas-documents-staging"
        distributionId = "E2XXXXXXXXXX"
        ec2Host = "ec2-yy-yy-yy-yy.compute-1.amazonaws.com"
        rdsEndpoint = "dlmas-db-staging.xxxxxx.us-east-1.rds.amazonaws.com"
    }
}

$envConfig = $config[$Environment]

try {
    # Step 1: Create/Update S3 Buckets
    if (-not $SkipDatabase) {
        Write-Host "`n📦 Step 1: Setting up S3 Buckets..." -ForegroundColor Yellow
        
        # Create documents bucket
        Write-Host "Creating documents bucket: $($envConfig.documentsBucket)" -ForegroundColor Cyan
        aws s3 mb "s3://$($envConfig.documentsBucket)" --region $envConfig.region 2>$null
        
        # Enable versioning
        aws s3api put-bucket-versioning `
            --bucket $envConfig.documentsBucket `
            --versioning-configuration Status=Enabled
        
        # Enable encryption
        aws s3api put-bucket-encryption `
            --bucket $envConfig.documentsBucket `
            --server-side-encryption-configuration '{\"Rules\":[{\"ApplyServerSideEncryptionByDefault\":{\"SSEAlgorithm\":\"AES256\"}}]}'
        
        # Apply CORS configuration
        if (Test-Path "aws-config/s3-cors-config.json") {
            aws s3api put-bucket-cors `
                --bucket $envConfig.documentsBucket `
                --cors-configuration file://aws-config/s3-cors-config.json
        }
        
        # Apply lifecycle policy
        if (Test-Path "aws-config/s3-lifecycle-policy.json") {
            aws s3api put-bucket-lifecycle-configuration `
                --bucket $envConfig.documentsBucket `
                --lifecycle-configuration file://aws-config/s3-lifecycle-policy.json
        }
        
        Write-Host "✅ S3 buckets configured" -ForegroundColor Green
    }

    # Step 2: Deploy Lambda Functions
    if (-not $SkipDatabase) {
        Write-Host "`n⚡ Step 2: Deploying Lambda Functions..." -ForegroundColor Yellow
        
        # Deploy document verification lambda
        if (Test-Path "lambda-functions/document-verification") {
            Push-Location "lambda-functions/document-verification"
            
            Write-Host "Installing Lambda dependencies..." -ForegroundColor Cyan
            npm install --production
            
            Write-Host "Creating deployment package..." -ForegroundColor Cyan
            if (Test-Path "function.zip") { Remove-Item "function.zip" }
            Compress-Archive -Path * -DestinationPath "function.zip"
            
            Write-Host "Deploying Lambda function..." -ForegroundColor Cyan
            aws lambda update-function-code `
                --function-name dlmas-document-verification `
                --zip-file fileb://function.zip 2>$null
            
            if ($LASTEXITCODE -ne 0) {
                Write-Host "Creating new Lambda function..." -ForegroundColor Cyan
                aws lambda create-function `
                    --function-name dlmas-document-verification `
                    --runtime nodejs20.x `
                    --role "arn:aws:iam::ACCOUNT_ID:role/DLMAS-Lambda-Role" `
                    --handler index.handler `
                    --zip-file fileb://function.zip `
                    --timeout 30 `
                    --memory-size 512 `
                    --environment "Variables={AWS_REGION=$($envConfig.region),AWS_S3_BUCKET=$($envConfig.documentsBucket)}"
            }
            
            Pop-Location
            Write-Host "✅ Lambda functions deployed" -ForegroundColor Green
        }
    }

    # Step 3: Deploy Backend
    if (-not $SkipBackend) {
        Write-Host "`n🖥️  Step 3: Deploying Backend to EC2..." -ForegroundColor Yellow
        
        # Build and package backend
        Push-Location "server"
        
        Write-Host "Installing backend dependencies..." -ForegroundColor Cyan
        npm install --production
        
        Write-Host "Creating deployment package..." -ForegroundColor Cyan
        tar -czf ../backend-deploy.tar.gz --exclude='node_modules' --exclude='.git' *
        
        Pop-Location
        
        # Upload to EC2
        Write-Host "Uploading to EC2..." -ForegroundColor Cyan
        scp -i dlmas-backend-key.pem backend-deploy.tar.gz "ec2-user@$($envConfig.ec2Host):/tmp/"
        
        # Deploy on EC2
        Write-Host "Deploying on EC2..." -ForegroundColor Cyan
        ssh -i dlmas-backend-key.pem "ec2-user@$($envConfig.ec2Host)" @"
            set -e
            pm2 stop dlmas-backend || true
            sudo mkdir -p /opt/dlmas-backend/server
            sudo tar -xzf /tmp/backend-deploy.tar.gz -C /opt/dlmas-backend/server/
            cd /opt/dlmas-backend/server
            npm install --production
            pm2 start src/server.js --name dlmas-backend --update-env
            pm2 save
            rm /tmp/backend-deploy.tar.gz
"@
        
        # Cleanup
        Remove-Item backend-deploy.tar.gz
        
        Write-Host "✅ Backend deployed to EC2" -ForegroundColor Green
    }

    # Step 4: Deploy Frontend
    if (-not $SkipFrontend) {
        Write-Host "`n🌐 Step 4: Deploying Frontend to S3..." -ForegroundColor Yellow
        
        # Update environment variables
        $apiUrl = if ($Environment -eq "production") { 
            "https://api.yourdomain.com" 
        } else { 
            "https://staging-api.yourdomain.com" 
        }
        
        Set-Content -Path ".env.production" -Value "VITE_API_BASE_URL=$apiUrl"
        
        # Build frontend
        Write-Host "Building frontend..." -ForegroundColor Cyan
        npm install
        npm run build
        
        # Upload to S3
        Write-Host "Uploading to S3..." -ForegroundColor Cyan
        aws s3 sync dist/ "s3://$($envConfig.s3Bucket)" --delete --cache-control "max-age=31536000,public" --exclude "index.html"
        aws s3 cp dist/index.html "s3://$($envConfig.s3Bucket)/index.html" --cache-control "no-cache,no-store,must-revalidate"
        
        # Invalidate CloudFront
        if ($envConfig.distributionId) {
            Write-Host "Invalidating CloudFront cache..." -ForegroundColor Cyan
            $invalidationId = aws cloudfront create-invalidation `
                --distribution-id $envConfig.distributionId `
                --paths "/*" `
                --query "Invalidation.Id" `
                --output text
            
            Write-Host "Waiting for invalidation to complete..." -ForegroundColor Cyan
            aws cloudfront wait invalidation-completed `
                --distribution-id $envConfig.distributionId `
                --id $invalidationId
        }
        
        Write-Host "✅ Frontend deployed to S3 and CloudFront" -ForegroundColor Green
    }

    # Step 5: Health Checks
    Write-Host "`n🧪 Step 5: Running Health Checks..." -ForegroundColor Yellow
    
    Start-Sleep -Seconds 5
    
    # Check backend health
    try {
        $backendHealth = Invoke-RestMethod -Uri "http://$($envConfig.ec2Host):3000/health" -Method Get
        Write-Host "✅ Backend health check passed" -ForegroundColor Green
        Write-Host "   Response: $($backendHealth | ConvertTo-Json -Compress)" -ForegroundColor Cyan
    } catch {
        Write-Host "⚠️  Backend health check failed" -ForegroundColor Red
    }
    
    # Check frontend
    try {
        $frontendUrl = "https://$($envConfig.s3Bucket).s3-website-$($envConfig.region).amazonaws.com"
        $frontendResponse = Invoke-WebRequest -Uri $frontendUrl -Method Head
        Write-Host "✅ Frontend accessible" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Frontend check failed" -ForegroundColor Red
    }

    Write-Host "`n✅ Deployment Completed Successfully!" -ForegroundColor Green
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    Write-Host "🌐 Frontend: https://$($envConfig.s3Bucket).s3-website-$($envConfig.region).amazonaws.com" -ForegroundColor Cyan
    Write-Host "🖥️  Backend: http://$($envConfig.ec2Host):3000" -ForegroundColor Cyan
    Write-Host "📦 Documents: s3://$($envConfig.documentsBucket)" -ForegroundColor Cyan
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

} catch {
    Write-Host "`n❌ Deployment Failed!" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    exit 1
}