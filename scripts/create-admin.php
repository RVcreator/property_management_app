<?php
// Run from cPanel Terminal: php scripts/create-admin.php admin@example.org
if(PHP_SAPI!=='cli') { http_response_code(404); exit; }
require_once dirname(__DIR__).'/app/bootstrap.php';
$email=strtolower(trim($argv[1]??''));
if(!filter_var($email,FILTER_VALIDATE_EMAIL)) {fwrite(STDERR,"Provide a valid email.\n");exit(1);}
fwrite(STDOUT,"Password (visible input; ensure terminal is private): ");
$password=trim((string)fgets(STDIN));
if(strlen($password)<14) {fwrite(STDERR,"Use at least 14 characters.\n");exit(1);}
$stmt=db()->prepare('INSERT INTO users(email,display_name,password_hash,role) VALUES (?,?,?,?)');
$stmt->execute([$email,'Administrator',password_hash($password,PASSWORD_DEFAULT),'admin']);
echo "Administrator created.\n";
