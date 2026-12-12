
#!/bin/sh
set -e

PORT="${PORT:-10000}"

# Configure Apache to listen on Render's assigned port
sed -ri "s/^Listen [0-9]+$/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:[0-9]+>/<VirtualHost *:${PORT}>/" \
    /etc/apache2/sites-available/000-default.conf

# Build Laravel caches after runtime variables are available
php artisan config:cache
php artisan view:cache

exec apache2-foreground
