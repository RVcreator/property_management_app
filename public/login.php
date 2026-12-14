<?php
declare(strict_types=1);
require_once dirname(__DIR__).'/app/bootstrap.php';
header('Cache-Control: no-store,private');
if(!empty($_SESSION['user_id'])){header('Location: index.php');exit;}
$error='';
if($_SERVER['REQUEST_METHOD']==='POST'){
 if(!hash_equals($_SESSION['csrf']??'',(string)($_POST['csrf']??'')))$error='Session expired. Refresh and retry.';
 else {
  $email=strtolower(trim((string)($_POST['email']??'')));
  $password=(string)($_POST['password']??'');
  try {
   $q=db()->prepare('SELECT id,email,display_name,password_hash,role FROM users WHERE email=? AND active=1 LIMIT 1');
   $q->execute([$email]);$user=$q->fetch();
   if($user&&password_verify($password,$user['password_hash'])){
    session_regenerate_id(true);$_SESSION['user_id']=(int)$user['id'];$_SESSION['role']=$user['role'];$_SESSION['display_name']=$user['display_name'];$_SESSION['csrf']=bin2hex(random_bytes(32));
    db()->prepare('UPDATE users SET last_login_at=NOW() WHERE id=?')->execute([$user['id']]);
    header('Location: index.php');exit;
   }
   $error='Invalid email or password.';
  }catch(Throwable $e){error_log((string)$e);$error='Unable to sign in. Contact administrator.';}
  usleep(250000);
 }
}
?><!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sign in · WIPAHS Property</title>
<style>body{font:16px/1.5 system-ui,sans-serif;background:#f0f5f5;display:grid;place-items:center;min-height:100vh;margin:0;color:#1c3038}main{width:min(420px,calc(100% - 32px));background:white;padding:30px;border-radius:14px;box-shadow:0 10px 50px #1231}h1{font-size:24px;margin:0 0 4px}p{color:#567;margin:0 0 18px}label{display:block;font-weight:600;margin:15px 0}input{width:100%;box-sizing:border-box;padding:12px;margin-top:6px;border:1px solid #becfd4;border-radius:7px;font:inherit}button{width:100%;background:#0b6d65;color:#fff;border:0;border-radius:7px;padding:13px;font-weight:700;font:inherit;cursor:pointer}.error{color:#a03c35}</style></head><body><main><h1>WIPAHS Property</h1><p>Sign in to the shared property workspace.</p>
<?php if($error): ?><p class="error" role="alert"><?=htmlspecialchars($error,ENT_QUOTES,'UTF-8')?></p><?php endif;?>
<form method="post"><input type="hidden" name="csrf" value="<?=htmlspecialchars($_SESSION['csrf'],ENT_QUOTES,'UTF-8')?>"><label>Email address<input type="email" name="email" autocomplete="username" required maxlength="190"></label><label>Password<input type="password" name="password" autocomplete="current-password" required></label><button type="submit">Sign in</button></form></main></body></html>
