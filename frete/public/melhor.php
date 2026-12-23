<?php
declare(strict_types=1);

const PRIVATE_DIR = __DIR__.'/../lellume-private';
const ME_BASE = 'https://melhorenvio.com.br';

function settings(): array {
    $config = json_decode(file_get_contents(PRIVATE_DIR.'/frete.json'),true,16,JSON_THROW_ON_ERROR);
    if (!filter_var($config['email'] ?? '', FILTER_VALIDATE_EMAIL) ||
        !filter_var($config['client_id'] ?? null, FILTER_VALIDATE_INT) ||
        !preg_match('~^https://[a-z0-9.-]+/conectar\.php$~D',$config['redirect_uri'] ?? '')) {
        throw new RuntimeException();
    }
    return $config;
}

function sendME(array $config, array $payload, ?string $access=null): array {
    $headers=['Content-Type: application/json','Accept: application/json'];
    if ($access!==null) {
        if ($access==='' || preg_match('/\s/', $access)) throw new RuntimeException();
        $headers[]='Authorization: Bearer '.$access;
    }
    $ch = curl_init(ME_BASE.($access===null ? '/oauth/token' : '/api/v2/me/shipment/calculate'));
    curl_setopt_array($ch, [
        CURLOPT_POST=>true, CURLOPT_RETURNTRANSFER=>true, CURLOPT_FOLLOWLOCATION=>false,
        CURLOPT_CONNECTTIMEOUT=>3, CURLOPT_TIMEOUT=>9,
        CURLOPT_USERAGENT=>'Lellume ('.$config['email'].')',
        CURLOPT_HTTPHEADER=>$headers,
        CURLOPT_POSTFIELDS=>json_encode($payload, JSON_THROW_ON_ERROR)
    ]);
    $body = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    if ($status===429) throw new OverflowException();
    if ($status===401) throw new UnexpectedValueException();
    if ($status!==200 || !is_string($body)) throw new RuntimeException();
    return json_decode($body, true, 32, JSON_THROW_ON_ERROR);
}

function renewME(array $config, string $secret, array $grant): array {
    $data=sendME($config, $grant+['client_id'=>$config['client_id'],'client_secret'=>$secret]);
    if (empty($data['access_token']) || empty($data['refresh_token']) || ($data['expires_in']??0)<60) {
        throw new RuntimeException();
    }
    $tokens=['secret'=>$secret,'access'=>$data['access_token'],'refresh'=>$data['refresh_token'],
             'expires'=>time()+(int)$data['expires_in']];
    $temp=tempnam(PRIVATE_DIR,'cred-');
    if (!$temp) throw new RuntimeException();
    try {
        $body=json_encode($tokens, JSON_THROW_ON_ERROR);
        if (file_put_contents($temp,$body)!==strlen($body) || !rename($temp,PRIVATE_DIR.'/oauth.json')) {
            throw new RuntimeException();
        }
    } finally {
        if (is_file($temp)) unlink($temp);
    }
    return $tokens;
}

function currentAccess(array $config, ?string $rejected=null): string {
    $lock=fopen(PRIVATE_DIR.'/oauth.lock','c');
    if (!$lock || !flock($lock,LOCK_EX)) throw new RuntimeException();
    try {
        $tokens=json_decode(file_get_contents(PRIVATE_DIR.'/oauth.json'),true,8,JSON_THROW_ON_ERROR);
        if ($tokens['expires']<time()+3600 || $tokens['access']===$rejected) {
            $tokens=renewME($config,$tokens['secret'],['grant_type'=>'refresh_token','refresh_token'=>$tokens['refresh']]);
        }
        return $tokens['access'];
    } finally {
        fclose($lock);
    }
}
