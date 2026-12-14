<?php
declare(strict_types=1);
require_once dirname(__DIR__,2).'/app/bootstrap.php';
require_api_auth();
$collections=['properties','units','clients','agreements','invoices','payments','bookings','expenses'];
try{
 $pdo=db();
 if($_SERVER['REQUEST_METHOD']==='GET'){
  $data=['version'=>2];
  foreach($collections as $name){$rows=$pdo->query('SELECT payload FROM `'.$name.'` ORDER BY id')->fetchAll(PDO::FETCH_COLUMN);$data[$name]=array_map(static fn($v)=>json_decode($v,true,512,JSON_THROW_ON_ERROR),$rows);}
  $revision=(int)$pdo->query('SELECT revision FROM app_revision WHERE id=1')->fetchColumn();
  json_response(200,['revision'=>$revision,'data'=>$data]);
 }
 if($_SERVER['REQUEST_METHOD']!=='PUT'){header('Allow: GET, PUT');json_error(405,'Method not allowed.');}
 if(!in_array($_SESSION['role']??'viewer',['admin','editor'],true))json_error(403,'Editing access required.');
 verify_csrf();
 if((int)($_SERVER['CONTENT_LENGTH']??0)>6*1024*1024)json_error(413,'Payload too large.');
 $body=json_decode(file_get_contents('php://input'),true,512,JSON_THROW_ON_ERROR);
 if(!is_array($body)||!is_int($body['revision']??null)||!is_array($body['data']??null))json_error(422,'Invalid request.');
 $data=$body['data'];
 if(($data['version']??null)!==2)json_error(422,'Unsupported data version.');
 $ids=[];
 foreach($collections as $name){
  if(!isset($data[$name])||!is_array($data[$name])||!array_is_list($data[$name])||count($data[$name])>25000)json_error(422,'Invalid '.$name.' records.');
  $ids[$name]=[];
  foreach($data[$name] as $r){
   if(!is_array($r)||!is_string($r['id']??null)||!preg_match('/^[a-zA-Z0-9_-]{1,80}$/D',$r['id']))json_error(422,'Invalid record identifier.');
   if(isset($ids[$name][$r['id']]))json_error(422,'Duplicate record ID.');
   $ids[$name][$r['id']]=true;
  }
 }
 foreach($data['units'] as $r)if(!isset($ids['properties'][$r['property']??'']))json_error(422,'Unit references missing property.');
 foreach($data['agreements'] as $r)if(!isset($ids['units'][$r['unit']??''])||!isset($ids['clients'][$r['client']??'']))json_error(422,'Agreement references missing unit/client.');
 foreach($data['invoices'] as $r){
  if(!isset($ids['units'][$r['unit']??'']))json_error(422,'Invoice references missing unit.');
  if(!isset($ids[isset($r['booking'])?'bookings':'agreements'][$r['booking']??$r['agreement']??'']))json_error(422,'Invoice references missing booking/agreement.');
 }
 foreach($data['payments'] as $r)if(!isset($ids['invoices'][$r['invoice']??'']))json_error(422,'Payment references missing invoice.');
 foreach($data['bookings'] as $r)if(!isset($ids['units'][$r['unit']??'']))json_error(422,'Booking references missing unit.');
 foreach($data['expenses'] as $r)if(!isset($ids['properties'][$r['property']??'']))json_error(422,'Expense references missing property.');
 $pdo->beginTransaction();
 $current=(int)$pdo->query('SELECT revision FROM app_revision WHERE id=1 FOR UPDATE')->fetchColumn();
 if($current!==$body['revision']){$pdo->rollBack();json_error(409,'Another user updated the database. Reload first.');}
 foreach($collections as $name){
  $pdo->exec('DELETE FROM `'.$name.'`');
  $stmt=$pdo->prepare('INSERT INTO `'.$name.'` (id,payload) VALUES (?,?)');
  foreach($data[$name] as $r)$stmt->execute([$r['id'],json_encode($r,JSON_THROW_ON_ERROR|JSON_UNESCAPED_SLASHES)]);
 }
 $next=$current+1;$pdo->prepare('UPDATE app_revision SET revision=? WHERE id=1')->execute([$next]);
 $pdo->prepare('INSERT INTO audit_log(user_id,action,from_revision,to_revision,ip_address) VALUES (?,?,?,?,?)')->execute([$_SESSION['user_id'],'replace_state',$current,$next,substr($_SERVER['REMOTE_ADDR']??'',0,45)]);
 $pdo->commit();json_response(200,['revision'=>$next]);
}catch(JsonException $e){json_error(400,'Invalid JSON.');}
catch(Throwable $e){if(isset($pdo)&&$pdo->inTransaction())$pdo->rollBack();error_log('WIPAHS property API: '.(string)$e);json_error(500,'Database error. Contact administrator.');}
