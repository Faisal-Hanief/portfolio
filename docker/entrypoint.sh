#!/bin/sh
set -e

# Let Laravel's public/.htaccess rewrite rules work (Apache ignores them by default).
printf '<Directory /var/www/html/public>\n    AllowOverride All\n    Require all granted\n</Directory>\n' > /etc/apache2/conf-available/laravel.conf
a2enconf laravel

# Build Laravel caches now, when the runtime environment variables exist.
php artisan config:cache
php artisan route:cache
php artisan view:cache

exec apache2-foreground