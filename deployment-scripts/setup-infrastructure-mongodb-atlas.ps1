param (
    [Parameter(Mandatory = true)]
    [string]$MongoDbUri,

    [string]$Region = "us-east-1",
    [string]$KeyName = "dlmas-key",
    [string]$KeyPath = "dlmas-key.pem",
    [string]$InstanceType = "t2.micro",
    [string]$Ec2User = "ec2-user"
)

Write-Host "`n🚀 Starting FULL DLMAS deployment..." -ForegroundColor Cyan

# ==========================
# STEP 1: Get Default VPC
# ==========================
$vpcId = aws ec2 describe-vpcs `
    --filters Name=isDefault,Values=true `
    --query "Vpcs[0].VpcId" `
    --output text `
    --region $Region

if (-not $vpcId -or $vpcId -eq "None") {
    Write-Error "No default VPC found. Aborting."
    exit 1
}

# ==========================
# STEP 2: Security Group
# ==========================
$sgId = aws ec2 create-security-group `
    --group-name dlmas-sg `
    --description "DLMAS Security Group" `
    --vpc-id $vpcId `
    --query "GroupId" `
    --output text `
    --region $Region 2>$null

if (-not $sgId) {
    $sgId = aws ec2 describe-security-groups `
        --filters Name=group-name,Values=dlmas-sg `
        --query "SecurityGroups[0].GroupId" `
        --output text `
        --region $Region
}

$ports = @(22, 80, 443, 3000)
foreach ($port in $ports) {
    aws ec2 authorize-security-group-ingress `
        --group-id $sgId `
        --protocol tcp `
        --port $port `
        --cidr 0.0.0.0/0 `
        --region $Region 2>$null
}

# ==========================
# STEP 3: Get Latest AMI
# ==========================
$amiId = aws ec2 describe-images `
    --owners amazon `
    --filters "Name=name,Values=amzn2-ami-hvm-*-x86_64-gp2" `
    --query "Images | sort_by(@,&CreationDate)[-1].ImageId" `
    --output text `
    --region $Region

# ==========================
# STEP 4: Launch EC2
# ==========================
$instanceId = aws ec2 run-instances `
    --image-id $amiId `
    --instance-type $InstanceType `
    --key-name $KeyName `
    --security-group-ids $sgId `
    --query "Instances[0].InstanceId" `
    --output text `
    --region $Region

Write-Host "⏳ Waiting for EC2 to start..." -ForegroundColor Yellow
aws ec2 wait instance-running --instance-ids $instanceId --region $Region

$publicIp = aws ec2 describe-instances `
    --instance-ids $instanceId `
    --query "Reservations[0].Instances[0].PublicIpAddress" `
    --output text `
    --region $Region

Write-Host "✅ EC2 Ready: $publicIp" -ForegroundColor Green

# ==========================
# STEP 5: Upload Backend
# ==========================
$sshTarget = "$Ec2User@$publicIp"

Write-Host "📤 Uploading backend..." -ForegroundColor Cyan
scp -i $KeyPath -r ../backend $sshTarget:/home/ec2-user/

# ==========================
# STEP 6: Remote Deployment
# ==========================
$remoteScript = @"
sudo yum update -y
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs
sudo npm install -g pm2

cd ~/backend
npm install

echo "MONGODB_URI=$MongoDbUri" > .env
echo "PORT=3000" >> .env

pm2 delete dlmas-backend 2>/dev/null
pm2 start index.js --name dlmas-backend
pm2 save
pm2 startup systemd -u ec2-user --hp /home/ec2-user
"@

Write-Host "⚙️ Configuring server & starting backend..." -ForegroundColor Cyan
ssh -i $KeyPath $sshTarget $remoteScript

# ==========================
# FINAL OUTPUT
# ==========================
Write-Host "`n🎉 DEPLOYMENT COMPLETE!" -ForegroundColor Green
Write-Host "🌍 Backend URL: http://$publicIp:3000" -ForegroundColor Cyan
