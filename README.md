# WIPAHS Property Management

PHP/MySQL implementation of WIPAHS Property Management v2.2 for `property.wipahs.org`.

This repository contains application source and database schema, **not** production database credentials or personal records. The application must be configured and tested on cPanel before use with real data.

## Deploy
1. Clone repository outside public web directories.
2. Set subdomain document root to `public/`.
3. Create a new MySQL database/user via cPanel and import `database/schema.sql`.
4. Copy `config/database.example.php` to `config/database.php` and supply the MySQL credentials. Never commit `config/database.php`.
5. Use cPanel Terminal to run `php scripts/create-admin.php you@example.org` to create the first administrator.
6. Visit `https://property.wipahs.org/login.php` over HTTPS.

Requires PHP 8.1+ with PDO MySQL and JSON. Data is kept in a central MySQL database with optimistic revision checks; demo workspace remains browser-only and read-only. Test everything before production. Daily server-side database backups are strongly recommended.
