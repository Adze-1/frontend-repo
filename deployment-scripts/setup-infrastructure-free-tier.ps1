# =====================================================
# DLMAS Free Tier Full Deployment Script
# Fully Automated: AWS Infra + RDS + EC2 + App
# =====================================================

param(
    [string]$Region = "us-east-1",
    [string]$KeyName = "dlmas-free-tier-key",
    [string]$RdsInstanceId = "dlmas-db-free",
    [string]$SecretName = "dlmas-db-secret"
)

Write-Host "Starting full DLMAS deployment..." -ForegroundColor Green
$ErrorActionPreference = "Stop"

try {
    # ==========================
    # Step 0: Verify Node & PM2
    # ==========================
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        Write-Host "Node.js not installed. Please install Node.js first." -ForegroundColor Red
        exit 1
    } else { Write-Host "Node.js detected." -ForegroundColor Green }

    if (-not (Get-Command pm2 -ErrorAction SilentlyContinue)) {
        Write-Host "PM2 not detected. Installing globally..." -ForegroundColor Yellow
        npm install -g pm2
    } else { Write-Host "PM2 detected." -ForegroundColor Green }

    # ==========================
    # Step 1: Create / Verify VPC
    # ==========================
    $vpcId = (aws ec2 describe-vpcs --filters "Name=tag:Name,Values=DLMAS-VPC-FreeTier" --query "Vpcs[0].VpcId" --output text --region $Region)
    if (-not $vpcId -or $vpcId -eq "None") {
        Write-Host "Creating VPC..." -ForegroundColor Yellow
        $vpcId = aws ec2 create-vpc --cidr-block 10.0.0.0/16 `
            --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=DLMAS-VPC-FreeTier}]" `
            --query 'Vpc.VpcId' --output text --region $Region
        aws ec2 modify-vpc-attribute --vpc-id $vpcId --enable-dns-hostnames --region $Region
        aws ec2 modify-vpc-attribute --vpc-id $vpcId --enable-dns-support --region $Region
    } else { Write-Host "VPC already exists: $vpcId" -ForegroundColor Green }

    # ==========================
    # Step 2: Create / Verify Subnets
    # ==========================
    $publicSubnet = (aws ec2 describe-subnets --filters "Name=vpc-id,Values=$vpcId" "Name=tag:Name,Values=PublicSubnet" --query "Subnets[0].SubnetId" --output text --region $Region)
    if (-not $publicSubnet -or $publicSubnet -eq "None") {
        Write-Host "Creating public subnet..." -ForegroundColor Yellow
        $publicSubnet = aws ec2 create-subnet --vpc-id $vpcId --cidr-block 10.0.1.0/24 --availability-zone "${Region}a" --query 'Subnet.SubnetId' --output text --region $Region
        aws ec2 create-tags --resources $publicSubnet --tags Key=Name,Value=PublicSubnet --region $Region
    } else { Write-Host "Public subnet exists: $publicSubnet" -ForegroundColor Green }

    $privateSubnet1 = (aws ec2 describe-subnets --filters "Name=vpc-id,Values=$vpcId" "Name=tag:Name,Values=PrivateSubnet1" --query "Subnets[0].SubnetId" --output text --region $Region)
    if (-not $privateSubnet1 -or $privateSubnet1 -eq "None") {
        Write-Host "Creating private subnet 1..." -ForegroundColor Yellow
        $privateSubnet1 = aws ec2 create-subnet --vpc-id $vpcId --cidr-block 10.0.11.0/24 --availability-zone "${Region}a" --query 'Subnet.SubnetId' --output text --region $Region
        aws ec2 create-tags --resources $privateSubnet1 --tags Key=Name,Value=PrivateSubnet1 --region $Region
    } else { Write-Host "Private subnet 1 exists: $privateSubnet1" -ForegroundColor Green }

    $privateSubnet2 = (aws ec2 describe-subnets --filters "Name=vpc-id,Values=$vpcId" "Name=tag:Name,Values=PrivateSubnet2" --query "Subnets[0].SubnetId" --output text --region $Region)
    if (-not $privateSubnet2 -or $privateSubnet2 -eq "None") {
        Write-Host "Creating private subnet 2..." -ForegroundColor Yellow
        $privateSubnet2 = aws ec2 create-subnet --vpc-id $vpcId --cidr-block 10.0.12.0/24 --availability-zone "${Region}b" --query 'Subnet.SubnetId' --output text --region $Region
        aws ec2 create-tags --resources $privateSubnet2 --tags Key=Name,Value=PrivateSubnet2 --region $Region
    } else { Write-Host "Private subnet 2 exists: $privateSubnet2" -ForegroundColor Green }

    # ==========================
    # Step 3: Create / Verify Security Groups
    # ==========================
    $ec2SgId = (aws ec2 describe-security-groups --filters "Name=group-name,Values=dlmas-ec2-sg-free" --query "SecurityGroups[0].GroupId" --output text --region $Region)
    if (-not $ec2SgId -or $ec2SgId -eq "None") {
        Write-Host "Creating EC2 security group..." -ForegroundColor Yellow
        $ec2SgId = aws ec2 create-security-group --group-name dlmas-ec2-sg-free --description "EC2 SG" --vpc-id $vpcId --query "GroupId" --output text --region $Region
        aws ec2 authorize-security-group-ingress --group-id $ec2SgId --protocol tcp --port 22 --cidr 0.0.0.0/0 --region $Region
        aws ec2 authorize-security-group-ingress --group-id $ec2SgId --protocol tcp --port 80 --cidr 0.0.0.0/0 --region $Region
        aws ec2 authorize-security-group-ingress --group-id $ec2SgId --protocol tcp --port 443 --cidr 0.0.0.0/0 --region $Region
        aws ec2 authorize-security-group-ingress --group-id $ec2SgId --protocol tcp --port 3000 --cidr 0.0.0.0/0 --region $Region
    } else { Write-Host "EC2 security group exists: $ec2SgId" -ForegroundColor Green }

    $rdsSgId = (aws ec2 describe-security-groups --filters "Name=group-name,Values=dlmas-rds-sg-free" --query "SecurityGroups[0].GroupId" --output text --region $Region)
    if (-not $rdsSgId -or $rdsSgId -eq "None") {
        Write-Host "Creating RDS security group..." -ForegroundColor Yellow
        $rdsSgId = aws ec2 create-security-group --group-name dlmas-rds-sg-free --description "RDS SG" --vpc-id $vpcId --query "GroupId" --output text --region $Region
        aws ec2 authorize-security-group-ingress --group-id $rdsSgId --protocol tcp --port 5432 --source-group $ec2SgId --region $Region
    } else { Write-Host "RDS security group exists: $rdsSgId" -ForegroundColor Green }

    # ==========================
    # Step 4: Create / Verify RDS
    # ==========================
    $rdsExists = aws rds describe-db-instances --db-instance-identifier $RdsInstanceId --region $Region --query 'DBInstances[0].DBInstanceIdentifier' --output text 2>$null

    if (-not $rdsExists -or $rdsExists -eq "None") {
        Write-Host "Creating RDS PostgreSQL instance..." -ForegroundColor Yellow
        $dbPassword = -join ((48..57)+(65..90)+(97..122) | Get-Random -Count 16 | ForEach-Object {[char]$_})
        aws rds create-db-subnet-group --db-subnet-group-name dlmas-db-subnet-free --db-subnet-group-description "DLMAS Free Tier Subnet Group" --subnet-ids $privateSubnet1 $privateSubnet2 --region $Region
        aws rds create-db-instance `
            --db-instance-identifier $RdsInstanceId `
            --db-instance-class db.t3.micro `
            --engine postgres `
            --engine-version 15.2 `
            --master-username dlmasadmin `
            --master-user-password $dbPassword `
            --allocated-storage 20 `
            --backup-retention-period 1 `
            --no-multi-az `
            --publicly-accessible `
            --vpc-security-group-ids $rdsSgId `
            --db-subnet-group-name dlmas-db-subnet-free `
            --region $Region

        # Store password in Secrets Manager
        $secretString = @"
{
    "username": "dlmasadmin",
    "password": "$dbPassword"
}
"@
        aws secretsmanager create-secret --name $SecretName --secret-string $secretString --region $Region
    } else {
        Write-Host "RDS instance exists: $RdsInstanceId" -ForegroundColor Green
        $rdsInfo = aws rds describe-db-instances --db-instance-identifier $RdsInstanceId --region $Region | ConvertFrom-Json
        $dbPassword = ($rdsInfo.DBInstances[0].MasterUsername)
    }

    # ==========================
    # Step 5: Create / Verify Key Pair
    # ==========================
    $keyExists = aws ec2 describe-key-pairs --key-names $KeyName --region $Region --query 'KeyPairs[0].KeyName' --output text 2>$null
    if (-not $keyExists -or $keyExists -eq "None") {
        Write-Host "Creating key pair..." -ForegroundColor Yellow
        $keyMaterial = aws ec2 create-key-pair --key-name $KeyName --query 'KeyMaterial' --output text --region $Region
        Set-Content -Path "$KeyName.pem" -Value $keyMaterial
    } else { Write-Host "Key pair exists: $KeyName" -ForegroundColor Green }

    # ==========================
    # Step 6: Create / Verify S3 Buckets
    # ==========================
    $frontendBucket = "dlmas-frontend-free-$((Get-Random -Maximum 9999))"
    $documentsBucket = "dlmas-documents-free-$((Get-Random -Maximum 9999))"
    aws s3 mb "s3://$frontendBucket" --region $Region
    aws s3 mb "s3://$documentsBucket" --region $Region

    # ==========================
    # Step 7: Launch EC2
    # ==========================
    Write-Host "Launching EC2 instance..." -ForegroundColor Yellow
    $amiId = aws ec2 describe-images --owners amazon --filters "Name=name,Values=amzn2-ami-hvm-*-x86_64-gp2" --query "Images | sort_by(@,&CreationDate)[-1].ImageId" --output text --region $Region

    $instanceId = aws ec2 run-instances `
        --image-id $amiId `
        --instance-type t3.micro `
        --key-name $KeyName `
        --security-group-ids $ec2SgId `
        --subnet-id $publicSubnet `
        --associate-public-ip-address `
        --query 'Instances[0].InstanceId' `
        --output text --region $Region

    aws ec2 wait instance-running --instance-ids $instanceId --region $Region
    $publicIp = aws ec2 describe-instances --instance-ids $instanceId --query "Reservations[0].Instances[0].PublicIpAddress" --output text --region $Region
    Write-Host "EC2 Instance launched: $instanceId" -ForegroundColor Green
    Write-Host "Public IP: $publicIp" -ForegroundColor Cyan

    # ==========================
    # Step 8: Create .env
    # ==========================
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    $envContent = @"
DB_HOST=$($rdsInfo.DBInstances[0].Endpoint.Address)
DB_PORT=$($rdsInfo.DBInstances[0].Endpoint.Port)
DB_USER=dlmasadmin
DB_PASSWORD=$dbPassword
AWS_REGION=$Region
AWS_KEY_NAME=$KeyName
FRONTEND_BUCKET=$frontendBucket
DOCUMENTS_BUCKET=$documentsBucket
EC2_PUBLIC_IP=$publicIp
"@
    $envContent | Set-Content -Path ".env"
    Write-Host ".env file created successfully." -ForegroundColor Green

    # ==========================
    # Step 9: Install & Start App
    # ==========================
    if (Test-Path "./package.json") {
        npm install
        pm2 start app.js --name "dlmas-app"
        pm2 save
        Write-Host "Application started with PM2." -ForegroundColor Green
    }

    Write-Host "----------------------------------------" -ForegroundColor Cyan
    Write-Host "DLMAS Deployment Completed Successfully!" -ForegroundColor Green
    Write-Host "EC2 Public IP: $publicIp" -ForegroundColor Cyan
    Write-Host "RDS Instance: $RdsInstanceId" -ForegroundColor Cyan
    Write-Host "S3 Buckets: $frontendBucket , $documentsBucket" -ForegroundColor Cyan

} catch {
    Write-Host "ERROR: $_" -ForegroundColor Red
    exit 1
}
