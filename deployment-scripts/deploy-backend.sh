#!/bin/bash
# Backend Deployment Script for EC2

set -e

# Configuration
EC2_HOST="ec2-xx-xx-xx-xx.compute-1.amazonaws.com"
EC2_USER="ec2-user"
KEY_FILE="dlmas-backend-key.pem"
APP_DIR="/opt/dlmas-backend"

echo "🚀 Starting DLMAS Backend Deployment"

# Build backend locally (if needed)
echo "📦 Installing dependencies..."
cd server
npm install

# Create deployment package
echo "📦 Creating deployment package..."
tar -czf ../backend-deploy.tar.gz \
  --exclude='node_modules' \
  --exclude='.git' \
  --exclude='uploads' \
  .

cd ..

# Upload to EC2
echo "📤 Uploading to EC2..."
scp -i $KEY_FILE backend-deploy.tar.gz $EC2_USER@$EC2_HOST:/tmp/

# Deploy on EC2
echo "🔧 Deploying on EC2..."
ssh -i $KEY_FILE $EC2_USER@$EC2_HOST << 'ENDSSH'
  set -e
  
  # Stop current application
  pm2 stop dlmas-backend || true
  
  # Backup current version
  if [ -d "/opt/dlmas-backend/server" ]; then
    sudo cp -r /opt/dlmas-backend/server /opt/dlmas-backend/server-backup-$(date +%Y%m%d-%H%M%S)
  fi
  
  # Extract new version
  sudo mkdir -p /opt/dlmas-backend/server
  sudo tar -xzf /tmp/backend-deploy.tar.gz -C /opt/dlmas-backend/server/
  
  # Install dependencies
  cd /opt/dlmas-backend/server
  npm install --production
  
  # Update environment variables
  # (Assuming .env is managed separately or via AWS Systems Manager)
  
  # Start application
  pm2 start src/server.js --name dlmas-backend --update-env
  pm2 save
  
  # Cleanup
  rm /tmp/backend-deploy.tar.gz
  
  echo "✅ Deployment completed successfully!"
ENDSSH

# Cleanup local files
rm backend-deploy.tar.gz

# Test deployment
echo "🧪 Testing deployment..."
sleep 5
curl -f http://$EC2_HOST:3000/health || {
  echo "❌ Health check failed!"
  exit 1
}

echo "✅ Backend deployed successfully!"
echo "🌐 Access at: http://$EC2_HOST:3000"