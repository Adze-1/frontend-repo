# AWS Infrastructure Setup Script
# Creates all required AWS resources for DLMAS

param(
    [string]$Environment = "production",
    [string]$Region = "us-east-1",
    [string]$KeyName = "dlmas-backend-key"
)

Write-Host "🏗️  Setting up AWS Infrastructure for DLMAS" -ForegroundColor Green
Write-Host "Environment: $Environment | Region: $Region" -ForegroundColor Cyan

$ErrorActionPreference = "Stop"

try {
    # Step 1: Create VPC
    Write-Host "`n📡 Step 1: Creating VPC..." -ForegroundColor Yellow
    
    $vpcId = aws ec2 create-vpc `
        --cidr-block 10.0.0.0/16 `
        --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=DLMAS-VPC}]" `
        --query "Vpc.VpcId" `
        --output text
    
    Write-Host "VPC created: $vpcId" -ForegroundColor Green
    
    # Enable DNS hostnames
    aws ec2 modify-vpc-attribute --vpc-id $vpcId --enable-dns-hostnames
    
    # Step 2: Create Subnets
    Write-Host "`n🌐 Step 2: Creating Subnets..." -ForegroundColor Yellow
    
    # Public subnet 1
    $publicSubnet1 = aws ec2 create-subnet `
        --vpc-id $vpcId `
        --cidr-block 10.0.1.0/24 `
        --availability-zone "${Region}a" `
        --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=DLMAS-Public-Subnet-1}]" `
        --query "Subnet.SubnetId" `
        --output text
    
    # Public subnet 2
    $publicSubnet2 = aws ec2 create-subnet `
        --vpc-id $vpcId `
        --cidr-block 10.0.2.0/24 `
        --availability-zone "${Region}b" `
        --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=DLMAS-Public-Subnet-2}]" `
        --query "Subnet.SubnetId" `
        --output text
    
    # Private subnet 1 (for RDS)
    $privateSubnet1 = aws ec2 create-subnet `
        --vpc-id $vpcId `
        --cidr-block 10.0.11.0/24 `
        --availability-zone "${Region}a" `
        --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=DLMAS-Private-Subnet-1}]" `
        --query "Subnet.SubnetId" `
        --output text
    
    # Private subnet 2 (for RDS)
    $privateSubnet2 = aws ec2 create-subnet `
        --vpc-id $vpcId `
        --cidr-block 10.0.12.0/24 `
        --availability-zone "${Region}b" `
        --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=DLMAS-Private-Subnet-2}]" `
        --query "Subnet.SubnetId" `
        --output text
    
    Write-Host "Subnets created: $publicSubnet1, $publicSubnet2, $privateSubnet1, $privateSubnet2" -ForegroundColor Green
    
    # Step 3: Create Internet Gateway
    Write-Host "`n🌍 Step 3: Creating Internet Gateway..." -ForegroundColor Yellow
    
    $igwId = aws ec2 create-internet-gateway `
        --tag-specifications "ResourceType=internet-gateway,Tags=[{Key=Name,Value=DLMAS-IGW}]" `
        --query "InternetGateway.InternetGatewayId" `
        --output text
    
    aws ec2 attach-internet-gateway --vpc-id $vpcId --internet-gateway-id $igwId
    
    Write-Host "Internet Gateway created and attached: $igwId" -ForegroundColor Green
    
    # Step 4: Create Route Tables
    Write-Host "`n🗺️  Step 4: Configuring Route Tables..." -ForegroundColor Yellow
    
    # Public route table
    $publicRtId = aws ec2 create-route-table `
        --vpc-id $vpcId `
        --tag-specifications "ResourceType=route-table,Tags=[{Key=Name,Value=DLMAS-Public-RT}]" `
        --query "RouteTable.RouteTableId" `
        --output text
    
    # Add route to IGW
    aws ec2 create-route --route-table-id $publicRtId --destination-cidr-block 0.0.0.0/0 --gateway-id $igwId
    
    # Associate with public subnets
    aws ec2 associate-route-table --subnet-id $publicSubnet1 --route-table-id $publicRtId
    aws ec2 associate-route-table --subnet-id $publicSubnet2 --route-table-id $publicRtId
    
    Write-Host "Route tables configured" -ForegroundColor Green
    
    # Step 5: Create Security Groups
    Write-Host "`n🔒 Step 5: Creating Security Groups..." -ForegroundColor Yellow
    
    # ALB Security Group
    $albSgId = aws ec2 create-security-group `
        --group-name dlmas-alb-sg `
        --description "Security group for DLMAS Application Load Balancer" `
        --vpc-id $vpcId `
        --query "GroupId" `
        --output text
    
    aws ec2 authorize-security-group-ingress --group-id $albSgId --protocol tcp --port 80 --cidr 0.0.0.0/0
    aws ec2 authorize-security-group-ingress --group-id $albSgId --protocol tcp --port 443 --cidr 0.0.0.0/0
    
    # EC2 Security Group
    $ec2SgId = aws ec2 create-security-group `
        --group-name dlmas-backend-sg `
        --description "Security group for DLMAS Backend EC2 instances" `
        --vpc-id $vpcId `
        --query "GroupId" `
        --output text
    
    aws ec2 authorize-security-group-ingress --group-id $ec2SgId --protocol tcp --port 3000 --source-group $albSgId
    aws ec2 authorize-security-group-ingress --group-id $ec2SgId --protocol tcp --port 22 --cidr 0.0.0.0/0
    
    # RDS Security Group
    $rdsSgId = aws ec2 create-security-group `
        --group-name dlmas-rds-sg `
        --description "Security group for DLMAS RDS database" `
        --vpc-id $vpcId `
        --query "GroupId" `
        --output text
    
    aws ec2 authorize-security-group-ingress --group-id $rdsSgId --protocol tcp --port 5432 --source-group $ec2SgId
    
    Write-Host "Security groups created: ALB=$albSgId, EC2=$ec2SgId, RDS=$rdsSgId" -ForegroundColor Green
    
    # Step 6: Create RDS Subnet Group
    Write-Host "`n💾 Step 6: Creating RDS Subnet Group..." -ForegroundColor Yellow
    
    aws rds create-db-subnet-group `
        --db-subnet-group-name dlmas-db-subnet-group `
        --db-subnet-group-description "Subnet group for DLMAS RDS" `
        --subnet-ids $privateSubnet1 $privateSubnet2 `
        --tags "Key=Name,Value=DLMAS-DB-Subnet-Group"
    
    Write-Host "RDS subnet group created" -ForegroundColor Green
    
    # Step 7: Create RDS Instance
    Write-Host "`n🗄️  Step 7: Creating RDS PostgreSQL Instance..." -ForegroundColor Yellow
    
    $dbPassword = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 16 | ForEach-Object {[char]$_})
    
    aws rds create-db-instance `
        --db-instance-identifier dlmas-db `
        --db-instance-class db.t3.medium `
        --engine postgres `
        --engine-version 15.3 `
        --master-username dlmasadmin `
        --master-user-password $dbPassword `
        --allocated-storage 20 `
        --storage-type gp3 `
        --vpc-security-group-ids $rdsSgId `
        --db-subnet-group-name dlmas-db-subnet-group `
        --backup-retention-period 7 `
        --multi-az `
        --publicly-accessible false `
        --storage-encrypted `
        --enable-cloudwatch-logs-exports postgresql
    
    Write-Host "RDS instance creation initiated (this may take 10-15 minutes)" -ForegroundColor Green
    Write-Host "Database password (SAVE THIS): $dbPassword" -ForegroundColor Red
    
    # Step 8: Create EC2 Key Pair
    Write-Host "`n🔑 Step 8: Creating EC2 Key Pair..." -ForegroundColor Yellow
    
    $keyMaterial = aws ec2 create-key-pair --key-name $KeyName --query "KeyMaterial" --output text
    Set-Content -Path "$KeyName.pem" -Value $keyMaterial
    
    Write-Host "Key pair created and saved to: $KeyName.pem" -ForegroundColor Green
    
    # Step 9: Create IAM Roles
    Write-Host "`n👤 Step 9: Creating IAM Roles..." -ForegroundColor Yellow
    
    # EC2 Role trust policy
    $ec2TrustPolicy = @{
        Version = "2012-10-17"
        Statement = @(
            @{
                Effect = "Allow"
                Principal = @{ Service = "ec2.amazonaws.com" }
                Action = "sts:AssumeRole"
            }
        )
    } | ConvertTo-Json -Depth 10
    
    Set-Content -Path "ec2-trust-policy.json" -Value $ec2TrustPolicy
    
    aws iam create-role `
        --role-name DLMAS-EC2-Role `
        --assume-role-policy-document file://ec2-trust-policy.json
    
    # Attach policies
    aws iam attach-role-policy --role-name DLMAS-EC2-Role --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess
    aws iam attach-role-policy --role-name DLMAS-EC2-Role --policy-arn arn:aws:iam::aws:policy/CloudWatchAgentServerPolicy
    
    # Create instance profile
    aws iam create-instance-profile --instance-profile-name DLMAS-EC2-Profile
    aws iam add-role-to-instance-profile --instance-profile-name DLMAS-EC2-Profile --role-name DLMAS-EC2-Role
    
    # Lambda Role
    $lambdaTrustPolicy = @{
        Version = "2012-10-17"
        Statement = @(
            @{
                Effect = "Allow"
                Principal = @{ Service = "lambda.amazonaws.com" }
                Action = "sts:AssumeRole"
            }
        )
    } | ConvertTo-Json -Depth 10
    
    Set-Content -Path "lambda-trust-policy.json" -Value $lambdaTrustPolicy
    
    aws iam create-role `
        --role-name DLMAS-Lambda-Role `
        --assume-role-policy-document file://lambda-trust-policy.json
    
    aws iam attach-role-policy --role-name DLMAS-Lambda-Role --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess
    aws iam attach-role-policy --role-name DLMAS-Lambda-Role --policy-arn arn:aws:iam::aws:policy/AmazonSESFullAccess
    aws iam attach-role-policy --role-name DLMAS-Lambda-Role --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
    
    # Cleanup
    Remove-Item "ec2-trust-policy.json", "lambda-trust-policy.json"
    
    Write-Host "IAM roles and policies created" -ForegroundColor Green
    
    # Step 10: Save Configuration
    Write-Host "`n💾 Step 10: Saving Infrastructure Configuration..." -ForegroundColor Yellow
    
    $infraConfig = @{
        Environment = $Environment
        Region = $Region
        VPC = @{
            VpcId = $vpcId
            PublicSubnets = @($publicSubnet1, $publicSubnet2)
            PrivateSubnets = @($privateSubnet1, $privateSubnet2)
            InternetGateway = $igwId
        }
        SecurityGroups = @{
            ALB = $albSgId
            EC2 = $ec2SgId
            RDS = $rdsSgId
        }
        Database = @{
            Identifier = "dlmas-db"
            Username = "dlmasadmin"
            Password = $dbPassword
        }
        KeyPair = $KeyName
        CreatedAt = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    }
    
    $infraConfig | ConvertTo-Json -Depth 10 | Set-Content "infrastructure-config.json"
    
    Write-Host "✅ Infrastructure Setup Complete!" -ForegroundColor Green
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    Write-Host "Configuration saved to: infrastructure-config.json" -ForegroundColor Cyan
    Write-Host "🔑 EC2 Key Pair: $KeyName.pem" -ForegroundColor Cyan
    Write-Host "🗄️  Database Password: $dbPassword (SAVE THIS!)" -ForegroundColor Red
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    Write-Host "`nNext steps:" -ForegroundColor Yellow
    Write-Host "1. Wait for RDS instance to be available (~15 minutes)" -ForegroundColor White
    Write-Host "2. Launch EC2 instances" -ForegroundColor White
    Write-Host "3. Deploy application code" -ForegroundColor White

} catch {
    Write-Host "`n❌ Infrastructure Setup Failed!" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    exit 1
}