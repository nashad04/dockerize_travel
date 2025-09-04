#!/bin/bash

# Script to fix media directory permissions for Django file uploads
# Run this on your AWS Lightsail server

echo "🔍 Checking current permissions..."

# Check current permissions
echo "Current media directory permissions:"
ls -la /home/ubuntu/travel_update_update01/Backend/media/

echo "Current user running this script: $(whoami)"

# Check what user Gunicorn is running as
echo "Gunicorn process user:"
ps aux | grep gunicorn | grep -v grep

echo ""
echo "🔧 Fixing permissions..."

# Create media subdirectories if they don't exist
sudo mkdir -p /home/ubuntu/travel_update_update01/Backend/media/places/main_images
sudo mkdir -p /home/ubuntu/travel_update_update01/Backend/media/places/gallery_images
sudo mkdir -p /home/ubuntu/travel_update_update01/Backend/media/gallery
sudo mkdir -p /home/ubuntu/travel_update_update01/Backend/media/temp

# Option 1: If Gunicorn runs as 'ubuntu' user
echo "Setting permissions for ubuntu user..."
sudo chown -R ubuntu:ubuntu /home/ubuntu/travel_update_update01/Backend/media/
sudo chmod -R 755 /home/ubuntu/travel_update_update01/Backend/media/

# Option 2: If Gunicorn runs as 'www-data' user (uncomment if needed)
# echo "Setting permissions for www-data user..."
# sudo chown -R www-data:www-data /home/ubuntu/travel_update_update01/Backend/media/
# sudo chmod -R 755 /home/ubuntu/travel_update_update01/Backend/media/

# Option 3: Mixed permissions (recommended for security)
echo "Setting mixed permissions (recommended)..."
sudo chown -R ubuntu:www-data /home/ubuntu/travel_update_update01/Backend/media/
sudo chmod -R 775 /home/ubuntu/travel_update_update01/Backend/media/

# Ensure new files inherit correct permissions
sudo chmod g+s /home/ubuntu/travel_update_update01/Backend/media/

echo ""
echo "✅ Permissions updated!"
echo "New media directory permissions:"
ls -la /home/ubuntu/travel_update_update01/Backend/media/

echo ""
echo "🔄 Restarting services..."
sudo systemctl restart gunicorn
sudo systemctl restart nginx

echo ""
echo "📊 Service status:"
sudo systemctl status gunicorn --no-pager -l
sudo systemctl status nginx --no-pager -l

echo ""
echo "🎉 Done! Try uploading files now."
