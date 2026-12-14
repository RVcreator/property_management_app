<?php
declare(strict_types=1);
date_default_timezone_set('Africa/Dar_es_Salaam');
if (session_status() !== PHP_SESSION_ACTIVE) {
 ini_set('session.use_strict_mode','1');ini_set('session.use_only_cookies','1');ini_set('session.cookie_httponly','1');
 session_name('wipahs_property_session');
 session_set_cookie_params(['lifetime'=>0,'path'=>'/','secure'=>!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off','httponly'=>true,'samesite'=>'Lax']);
 session_start();
}
if (empty($_SESSION['csrf'])) $_SESSION['csrf']=bin2hex(random_bytes(32));
function db(): PDO {
 static $pdo=null;
 if ($pdo instanceof PDO) return $pdo;
 $path=dirname(__DIR__).'/config/database.php';
 if (!is_file($path)) throw new RuntimeException('Database configuration missing.');
 $c=require $path;
 $pdo=new PDO('mysql:host='.$c['host'].';dbname='.$c['database'].';charset=utf8mb4',$c['username'],$c['password'],[
 PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,PDO::ATTR_EMULATE_PREPARES=>false]);
 return $pdo;
}
function require_auth(): void { if(empty($_SESSION['user_id'])){header('Location: login.php',true,302);exit;} }
function json_response(int $code,array $payload): never {
 http_response_code($code);header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store,private');header('X-Content-Type-Options: nosniff');
 echo json_encode($payload,JSON_THROW_ON_ERROR|JSON_UNESCAPED_SLASHES);exit;
}
function json_error(int $code,string $message): never {json_response($code,['error'=>$message]);}
function require_api_auth(): void {if(empty($_SESSION['user_id']))json_error(401,'Authentication required.');}
function verify_csrf(): void {if(!hash_equals($_SESSION['csrf']??'',$_SERVER['HTTP_X_CSRF_TOKEN']??''))json_error(403,'Invalid session token.');}
