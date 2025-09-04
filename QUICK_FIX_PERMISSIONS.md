# Quick Fix for File Upload Permission Errors

## The Problem
Your Django application can't save files because of permission issues:
```
PermissionError: [Errno 13] Permission denied: '/home/ubuntu/travel_update_update01/Backend/media/places/main_images/...'
```

## Quick Fix (Run on your AWS Lightsail server)

### Step 1: Connect to your server
```bash
ssh ubuntu@YOUR_LIGHTSAIL_IP
```

### Step 2: Check current permissions
```bash
ls -la /home/ubuntu/travel_update_update01/Backend/media/
ps aux | grep gunicorn | grep -v grep
```

### Step 3: Fix permissions (Choose ONE option)

#### Option A: If Gunicorn runs as 'ubuntu' user (most common)
```bash
sudo chown -R ubuntu:ubuntu /home/ubuntu/travel_update_update01/Backend/media/
sudo chmod -R 755 /home/ubuntu/travel_update_update01/Backend/media/
```

#### Option B: If Gunicorn runs as 'www-data' user
```bash
sudo chown -R www-data:www-data /home/ubuntu/travel_update_update01/Backend/media/
sudo chmod -R 755 /home/ubuntu/travel_update_update01/Backend/media/
```

#### Option C: Mixed permissions (recommended for security)
```bash
sudo chown -R ubuntu:www-data /home/ubuntu/travel_update_update01/Backend/media/
sudo chmod -R 775 /home/ubuntu/travel_update_update01/Backend/media/
sudo chmod g+s /home/ubuntu/travel_update_update01/Backend/media/
```

### Step 4: Create missing directories
```bash
sudo mkdir -p /home/ubuntu/travel_update_update01/Backend/media/places/main_images
sudo mkdir -p /home/ubuntu/travel_update_update01/Backend/media/places/gallery_images
sudo mkdir -p /home/ubuntu/travel_update_update01/Backend/media/gallery
sudo mkdir -p /home/ubuntu/travel_update_update01/Backend/media/temp
```

### Step 5: Apply permissions to new directories
```bash
# Use the same command from Step 3 that worked
sudo chown -R ubuntu:www-data /home/ubuntu/travel_update_update01/Backend/media/
sudo chmod -R 775 /home/ubuntu/travel_update_update01/Backend/media/
```

### Step 6: Restart services
```bash
sudo systemctl restart gunicorn
sudo systemctl restart nginx
```

### Step 7: Verify it's working
```bash
sudo systemctl status gunicorn
sudo systemctl status nginx
ls -la /home/ubuntu/travel_update_update01/Backend/media/
```

## Test the Fix
1. Go to your admin panel: https://admin.citytourslanka.com
2. Try creating a new place with images
3. Try uploading gallery photos

## If Still Not Working

### Check Gunicorn Configuration
```bash
sudo cat /etc/systemd/system/gunicorn.service
```

Look for the `User=` line to see what user Gunicorn runs as.

### Check Django Settings
```bash
cd /home/ubuntu/travel_update_update01/Backend
grep -r "MEDIA_ROOT\|MEDIA_URL" .
```

Make sure your Django settings have:
- `MEDIA_ROOT = '/home/ubuntu/travel_update_update01/Backend/media/'`
- `MEDIA_URL = '/media/'`

### Check Disk Space
```bash
df -h
```

### Check SELinux (if applicable)
```bash
getenforce  # Should return "Disabled" or "Permissive"
```

## Alternative: Using Script
You can also upload and run the `fix_permissions.sh` script:

```bash
# Upload the script to your server
scp fix_permissions.sh ubuntu@YOUR_LIGHTSAIL_IP:/tmp/

# Connect to server and run it
ssh ubuntu@YOUR_LIGHTSAIL_IP
chmod +x /tmp/fix_permissions.sh
sudo /tmp/fix_permissions.sh
```
