<?php
declare(strict_types=1);
require_once __DIR__.'/melhor.php';
ini_set('display_errors','0');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self' https://melhorenvio.com.br; frame-ancestors 'none'; base-uri 'none'");
header('X-Content-Type-Options: nosniff');
try {
    $config=settings();
    $uri=$config['redirect_uri'];
    if (($_SERVER['HTTP_HOST']??'')!==parse_url($uri,PHP_URL_HOST) || empty($_SERVER['HTTPS']) || $_SERVER['HTTPS']==='off') {
        http_response_code(403); exit;
    }
    if (is_file(PRIVATE_DIR.'/oauth.json')) {
        exit('Lellume · Melhor Envio conectado. Acesso somente para cotação.');
    }
    session_name('lellume_session');
    session_start(['use_strict_mode'=>true,'cookie_secure'=>true,'cookie_httponly'=>true,'cookie_samesite'=>'Lax',
                   'save_path'=>realpath(PRIVATE_DIR)]);
    if (isset($_GET['code'])) {
        $state=$_SESSION['state']??'';
        $secret=$_SESSION['secret']??'';
        $deadline=$_SESSION['deadline']??0;
        session_destroy();
        if (!$state || !$secret || $deadline<time() || !hash_equals($state,$_GET['state']??'')) {
            throw new RuntimeException();
        }
        renewME($config,$secret,['grant_type'=>'authorization_code','code'=>$_GET['code'],'redirect_uri'=>$uri]);
        header('Location: '.$uri, true,303);
        exit;
    }
    if ($_SERVER['REQUEST_METHOD']==='POST') {
        if (empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'],$_POST['csrf']??'')) throw new RuntimeException();
        $secret=trim($_POST['secret']??'');
        if ($secret==='' || strlen($secret)>512) throw new RuntimeException();
        session_regenerate_id(true);
        $_SESSION=['state'=>bin2hex(random_bytes(32)),'secret'=>$secret,'deadline'=>time()+900];
        $params=['client_id'=>$config['client_id'],'redirect_uri'=>$uri,'response_type'=>'code',
                 'state'=>$_SESSION['state'],'scope'=>'shipping-calculate'];
        header('Location: '.ME_BASE.'/oauth/authorize?'.http_build_query($params),true,303);
        exit;
    }
    $_SESSION=['csrf'=>bin2hex(random_bytes(32))];
} catch(Throwable $error) {
    http_response_code(400);
    exit('A conexão não foi concluída. Abra a página de conexão novamente e confira os dados do aplicativo.');
}
?>
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Conectar frete · Lellume</title>
<style>
body{margin:10vh auto;max-width:420px;padding:0 22px;font:17px/1.5 system-ui;color:#521963}
input,button{display:block;width:100%;box-sizing:border-box;font:inherit;margin:10px 0 18px;padding:12px 14px;border:1px solid #771b87;border-radius:15px}
button{background:#771b87;color:white;font-weight:700;cursor:pointer}
</style>
<h1>Frete da Lellume</h1>
<p>Use a chave do aplicativo Lellume Frete para conectar a loja ao Melhor Envio. A autorização permite apenas consultar preços e prazos.</p>
<form method="post" autocomplete="off">
<input type="hidden" name="csrf" value="<?= $_SESSION['csrf'] ?>">
<label>Client Secret do aplicativo<input name="secret" type="password" required maxlength="512" autocomplete="off"></label>
<button>Continuar no Melhor Envio</button></form>
</html>
