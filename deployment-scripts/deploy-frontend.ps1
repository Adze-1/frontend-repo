# Frontend Deployment Script for S3 and CloudFront
# PowerShell script for Windows

param(
    [string]$Environment = "production",
    [string]$BucketName = "dlmas-frontend-prod",
    [string]$DistributionId = ""
)

Write-Host "🚀 Starting DLMAS Frontend Deployment" -ForegroundColor Green

# Set error action preference
$ErrorActionPreference = "Stop"

try {
    # Update environment variables
    Write-Host "📝 Updating environment variables..." -ForegroundColor Yellow
    
    if ($Environment -eq "production") {
        $apiUrl = "https://api.yourdomain.com"
    } else {
        $apiUrl = "https://staging-api.yourdomain.com"
    }
    
    Set-Content -Path ".env.production" -Value "VITE_API_BASE_URL=$apiUrl"
    
    # Install dependencies
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
    
    # Build production bundle
    Write-Host "🔨 Building production bundle..." -ForegroundColor Yellow
    npm run build
    
    # Verify build directory exists
    if (!(Test-Path -Path "dist")) {
        throw "Build directory 'dist' not found!"
    }
    
    # Upload to S3
    Write-Host "📤 Uploading to S3 bucket: $BucketName..." -ForegroundColor Yellow
    aws s3 sync dist/ "s3://$BucketName" --delete --cache-control "max-age=31536000,public" --exclude "index.html"
    
    # Upload index.html separately with no-cache
    aws s3 cp dist/index.html "s3://$BucketName/index.html" --cache-control "no-cache,no-store,must-revalidate"
    
    # Invalidate CloudFront cache
    if ($DistributionId) {
        Write-Host "🔄 Invalidating CloudFront cache..." -ForegroundColor Yellow
        $invalidationId = aws cloudfront create-invalidation --distribution-id $DistributionId --paths "/*" --query "Invalidation.Id" --output text
        Write-Host "Invalidation created: $invalidationId" -ForegroundColor Cyan
        
        # Wait for invalidation to complete (optional)
        Write-Host "⏳ Waiting for invalidation to complete..." -ForegroundColor Yellow
        aws cloudfront wait invalidation-completed --distribution-id $DistributionId --id $invalidationId
    }
    
    Write-Host "✅ Frontend deployed successfully!" -ForegroundColor Green
    Write-Host "🌐 Access at: https://$BucketName.s3-website-us-east-1.amazonaws.com" -ForegroundColor Cyan
    
} catch {
    Write-Host "❌ Deployment failed: $_" -ForegroundColor Red
    exit 1
}