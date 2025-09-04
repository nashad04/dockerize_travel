# Nginx Configuration Deployment Instructions

## Step 1: Connect to Your AWS Lightsail Server
```bash
ssh ubuntu@YOUR_LIGHTSAIL_IP
# or if you have a key file:
ssh -i /path/to/your-key.pem ubuntu@YOUR_LIGHTSAIL_IP
```

## Step 2: Backup Current Configuration
```bash
sudo cp /etc/nginx/sites-available/default /etc/nginx/sites-available/default.backup
sudo cp /etc/nginx/sites-available/citytourslanka.com /etc/nginx/sites-available/citytourslanka.com.backup 2>/dev/null || echo "No existing site config found"
```

## Step 3: Upload the New Configuration
### Option A: Copy-paste method (recommended)
```bash
sudo nano /etc/nginx/sites-available/citytourslanka.com
```
Then paste the content from `nginx_optimized.conf`

### Option B: Upload via SCP (from your local machine)
```bash
scp nginx_optimized.conf ubuntu@YOUR_LIGHTSAIL_IP:/tmp/
ssh ubuntu@YOUR_LIGHTSAIL_IP
sudo mv /tmp/nginx_optimized.conf /etc/nginx/sites-available/citytourslanka.com
```

## Step 4: Enable the Site Configuration
```bash
sudo ln -sf /etc/nginx/sites-available/citytourslanka.com /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default  # Remove default if exists
```

## Step 5: Update Main Nginx Configuration (Optional but Recommended)
Add these settings to `/etc/nginx/nginx.conf` in the `http` block:
```bash
sudo nano /etc/nginx/nginx.conf
```

Add these lines inside the `http` block:
```nginx
# File upload settings
client_max_body_size 100M;
client_body_buffer_size 1M;

# Gzip compression
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_comp_level 6;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;

# Connection settings
keepalive_timeout 65;
keepalive_requests 100;
```

## Step 6: Test Configuration
```bash
sudo nginx -t
```
If you see "test is successful", proceed to the next step.

## Step 7: Reload Nginx
```bash
sudo systemctl reload nginx
```

## Step 8: Verify Services are Running
```bash
sudo systemctl status nginx
sudo systemctl status gunicorn
```

## Step 9: Test Your Website
- Visit: https://citytourslanka.com
- Visit: https://admin.citytourslanka.com
- Test image uploads through your Django admin or API

## Troubleshooting

### If Nginx fails to start:
```bash
sudo nginx -t  # Check for syntax errors
sudo journalctl -u nginx -f  # Check logs
```

### If images don't load:
```bash
ls -la /home/ubuntu/travel_update_update01/Backend/media/
sudo chown -R www-data:www-data /home/ubuntu/travel_update_update01/Backend/media/
sudo chmod -R 755 /home/ubuntu/travel_update_update01/Backend/media/
```

### If file uploads still fail:
Check your Django settings for `MEDIA_ROOT` and `MEDIA_URL`:
```bash
grep -r "MEDIA_" /home/ubuntu/travel_update_update01/Backend/
```

### To check current upload limits:
```bash
curl -I https://citytourslanka.com/api/
# Look for any size-related headers
```

## File Upload Size Configuration Explanation

The new configuration allows:
- **100MB maximum file size** (client_max_body_size)
- **1MB buffer size** for handling uploads
- **60-second timeouts** for upload operations
- **Enhanced proxy settings** for API requests

If you need larger file sizes, you can increase `client_max_body_size` to `200M`, `500M`, or even `1G` depending on your requirements.
