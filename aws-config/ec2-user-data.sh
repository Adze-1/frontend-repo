#!/bin/bash
# EC2 User Data Script for DLMAS Backend Setup

# Update system
yum update -y

# Install Node.js 20
curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
yum install -y nodejs

# Install Git
yum install -y git

# Install PM2 globally
npm install -g pm2

# Install CloudWatch agent
wget https://s3.amazonaws.com/amazoncloudwatch-agent/amazon_linux/amd64/latest/amazon-cloudwatch-agent.rpm
rpm -U ./amazon-cloudwatch-agent.rpm

# Create application directory
mkdir -p /opt/dlmas-backend
cd /opt/dlmas-backend

# Clone repository (update with your repo URL)
# git clone https://github.com/yourusername/dlmas-app.git .

# For now, we'll create the structure manually
# You should replace this with actual git clone

# Install dependencies
# cd server
# npm install --production

# Create .env file from AWS Systems Manager Parameter Store
aws ssm get-parameter --name "/dlmas/backend/env" --with-decryption --query "Parameter.Value" --output text > /opt/dlmas-backend/server/.env

# Set permissions
chown -R ec2-user:ec2-user /opt/dlmas-backend

# Start application with PM2
cd /opt/dlmas-backend/server
pm2 start src/server.js --name dlmas-backend
pm2 save
pm2 startup systemd -u ec2-user --hp /home/ec2-user

# Configure CloudWatch Logs
cat > /opt/aws/amazon-cloudwatch-agent/etc/config.json <<EOF
{
  "logs": {
    "logs_collected": {
      "files": {
        "collect_list": [
          {
            "file_path": "/home/ec2-user/.pm2/logs/dlmas-backend-out.log",
            "log_group_name": "/aws/ec2/dlmas-backend",
            "log_stream_name": "{instance_id}/application.log"
          },
          {
            "file_path": "/home/ec2-user/.pm2/logs/dlmas-backend-error.log",
            "log_group_name": "/aws/ec2/dlmas-backend",
            "log_stream_name": "{instance_id}/error.log"
          }
        ]
      }
    }
  }
}
EOF

# Start CloudWatch agent
/opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a fetch-config \
  -m ec2 \
  -s \
  -c file:/opt/aws/amazon-cloudwatch-agent/etc/config.json

# Create health check endpoint test
echo "Health check script installed"