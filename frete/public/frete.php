<?php
declare(strict_types=1);
require_once __DIR__.'/melhor.php';

// A configuração e as credenciais ficam fora do diretório público.
function postalCode(mixed $value): bool {
    return is_string($value) && $value !== '00000000' && preg_match('/^\d{8}$/D', $value) === 1;
}

function shipment(array $input, array $config): array {
    $product = $input['product'] ?? null;
    $quantity = $input['quantity'] ?? null;
    $choice = $input['choice'] ?? '';
    if (!postalCode($input['cep'] ?? null) || !is_int($quantity) || $quantity < 1 || $quantity > 999999
        || !is_string($product) || !is_string($choice) || !preg_match('/^[a-z]{1,28}$/D', $product)) {
        throw new InvalidArgumentException();
    }
    if (!postalCode($config['origin'] ?? null)) throw new RuntimeException();
    $group = match ($product) {
        'pet','viagem','frases' => 'imas',
        'brindes' => 'minicalendarios',
        'placas' => 'placas/'.$choice,
        default => $product
    };
    // Sem extrapolar o peso de uma quantidade ou de um formato sem cadastro.
    $parcel = $config['packages'][$group][$quantity] ?? null;
    if (!$parcel && $group==='imas') {
        // A faixa deve ser medida com a embalagem e a proteção já incluídas.
        foreach ($config['magnetBoxes'] ?? [] as $box) {
            if ($quantity < $box['min'] || $quantity > $box['max']) continue;
            if (($box['tareGrams'] ?? 0)<=0 || ($box['itemGrams'] ?? 0)<=0) throw new DomainException();
            $parcel = $box;
            $parcel['weight'] = ceil($box['tareGrams']+$quantity*$box['itemGrams'])/1000;
            break;
        }
    }
    if (!$parcel) throw new DomainException();
    if ($group==='imas') {
        // O preço de atacado se aplica ao pedido inteiro.
        $parcel['insurance'] = ($quantity * ($quantity >= 12 ? 417 : 800))/100;
    }
    $volume = [];
    foreach (['length','width','height','weight','insurance'] as $field) {
        $n = $parcel[$field] ?? null;
        if ((!is_int($n) && !is_float($n)) || !is_finite($n) || $n <= 0) throw new DomainException();
        $volume[$field] = $n;
    }
    $payload = [
        'from'=>['postal_code'=>$config['origin']],
        'to'=>['postal_code'=>$input['cep']],
        'volumes'=>[$volume],
        'options'=>['receipt'=>false, 'own_hand'=>false]
    ];
    if (!empty($config['services'])) $payload['services'] = implode(',', $config['services']);
    return $payload;
}

function offers(array $rates): array {
    $list = [];
    foreach ($rates as $rate) {
        if (!is_array($rate) || !empty($rate['error'])) continue;
        $service = $rate['name'] ?? '';
        $company = $rate['company']['name'] ?? '';
        $amount = $rate['custom_price'] ?? $rate['price'] ?? null;
        $days = filter_var($rate['custom_delivery_time'] ?? $rate['delivery_time'] ?? null, FILTER_VALIDATE_INT);
        if (!is_string($service) || trim($service)==='' || !is_string($company) ||
            !is_numeric($amount) || $amount < 0.01 || !$days || $days < 1) continue;
        $list[] = ['service'=>trim($company.' '.$service),'cents'=>(int)round((float)$amount*100),'days'=>$days];
    }
    return $list;
}

function shippingRates(array $config, array $payload): array {
    $token=currentAccess($config);
    try {
        $result=sendME($config,$payload,$token);
    } catch (UnexpectedValueException $error) {
        $result=sendME($config,$payload,currentAccess($config,$token));
    }
    if (!array_is_list($result)) throw new RuntimeException();
    return $result;
}

function limitRequests(string $private): void {
    // Uma janela por minuto, sem gravar CEP ou IP. O arquivo é sobrescrito a cada janela.
    $file = fopen($private.'/frete-limite.json','c+');
    if (!$file || !flock($file, LOCK_EX)) throw new RuntimeException();
    try {
        $limits = json_decode(stream_get_contents($file), true);
        $minute = intdiv(time(),60);
        if (($limits['minute'] ?? null) !== $minute) $limits = ['minute'=>$minute,'total'=>0];
        $ip = hash('sha256', $minute.'|'.$_SERVER['REMOTE_ADDR']);
        if (($limits[$ip] ?? 0)>=12 || $limits['total']>=60) throw new OverflowException();
        $limits[$ip] = ($limits[$ip] ?? 0)+1;
        $limits['total']++;
        rewind($file);
        if (!ftruncate($file,0) || !fwrite($file,json_encode($limits, JSON_THROW_ON_ERROR))) throw new RuntimeException();
    } finally {
        fclose($file);
    }
}

function serveFrete(): void {
    ini_set('display_errors','0');
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('Vary: Origin');
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if (!in_array($origin,['https://lellume.pedro.tec.br','https://lelume.pedro.tec.br'],true)) {
        http_response_code(403);
        return;
    }
    header('Access-Control-Allow-Origin: '.$origin);
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    if ($_SERVER['REQUEST_METHOD']==='OPTIONS') { http_response_code(204); return; }
    if ($_SERVER['REQUEST_METHOD']!=='POST') { http_response_code(405); return; }
    if (strtolower(trim(explode(';',$_SERVER['CONTENT_TYPE'] ?? '')[0]))!=='application/json') {
        http_response_code(415);
        return;
    }
    try {
        $raw = file_get_contents('php://input',false,null,0,1025);
        if (!$raw || strlen($raw)>1024) throw new InvalidArgumentException();
        $input = json_decode($raw,true,4);
        if (!is_array($input)) throw new InvalidArgumentException();
        $private = dirname(__DIR__).'/lellume-private';
        $config = settings();
        $payload = shipment($input,$config);
        limitRequests($private);
        echo json_encode(['offers'=>offers(shippingRates($config,$payload))],JSON_THROW_ON_ERROR);
        return;
    } catch (InvalidArgumentException $e) {
        http_response_code(400);
    } catch (DomainException $e) {
        http_response_code(422);
    } catch (OverflowException $e) {
        header('Retry-After: 60');
        http_response_code(429);
    } catch (Throwable $e) {
        http_response_code(503);
    }
    echo '{"offers":[]}';
}

if (PHP_SAPI !== 'cli') serveFrete();
