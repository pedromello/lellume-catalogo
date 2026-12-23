<?php
declare(strict_types=1);
require __DIR__.'/../frete/public/frete.php';

function check(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
}
function expectError(string $expected, callable $run): void {
    try { $run(); } catch (Throwable $e) {
        if ($e instanceof $expected) return;
        throw $e;
    }
    throw new RuntimeException("Esperava $expected");
}
$small = ['length'=>16,'width'=>12,'height'=>3,'weight'=>0.2,'insurance'=>80];
$large = ['length'=>26,'width'=>18,'height'=>10,'weight'=>1.5,'insurance'=>417];
$config = ['origin'=>'96020360','packages'=>['imas'=>[10=>$small,100=>$large],'placas/Redonda'=>[10=>$large]]];
$input = ['product'=>'imas','quantity'=>10,'cep'=>'01018020','weight'=>999,'origin'=>'00000000'];
$body = shipment($input,$config);
check($body['volumes']===[$small] && $body['from']['postal_code']==='96020360' && $body['to']['postal_code']==='01018020','A cotação deve usar a origem e o pacote cadastrados');
check(shipment(['quantity'=>100]+$input,$config)['volumes']===[$large],'O peso deve mudar com o lote');
check(shipment(['product'=>'pet']+$input,$config)['volumes']===[$small],'Ímãs seguem as mesmas regras');
check(shipment(['product'=>'placas','choice'=>'Redonda']+$input,$config)['volumes']===[$large],'Modelo cadastrado');
expectError(DomainException::class,fn()=>shipment(['product'=>'placas','choice'=>'Com palito']+$input,$config));
expectError(DomainException::class,fn()=>shipment(['quantity'=>37]+$input,$config));
$ranges = ['magnetBoxes'=>[['min'=>1,'max'=>50,'tareGrams'=>32,'itemGrams'=>10,'length'=>16,'width'=>12,'height'=>3]]]+$config;
foreach ([1=>8,11=>88,12=>50.04,20=>83.40,37=>154.29,50=>208.50] as $qty=>$declared) {
    $volume=shipment(['quantity'=>$qty]+$input,$ranges)['volumes'][0];
    check($volume['insurance']===$declared && $volume['weight']==(32+10*$qty)/1000,'Conferência do peso e valor declarado por faixa');
}
expectError(DomainException::class,fn()=>shipment(['quantity'=>51]+$input,$ranges));
$pilot = json_decode(file_get_contents(__DIR__.'/../frete/exemplo.json'),true,16,JSON_THROW_ON_ERROR);
foreach ([10=>[0.2,80],12=>[0.23,50.04],20=>[0.35,83.4],21=>[0.395,87.57],50=>[0.83,208.5],51=>[0.885,212.67],100=>[1.62,417]] as $qty=>[$kg,$price]) {
    $payload = shipment(['quantity'=>$qty]+$input,$pilot);
    $volume = $payload['volumes'][0];
    check($payload['from']['postal_code']==='35348000' && $volume['insurance']===$price && $volume['weight']===$kg,'Lote piloto de '.$qty);
}
expectError(DomainException::class,fn()=>shipment(['quantity'=>101]+$input,$pilot));
foreach ([['cep'=>'123'],['cep'=>'00000000'],['quantity'=>0],['quantity'=>1.5],['quantity'=>null]] as $bad) {
    expectError(InvalidArgumentException::class,fn()=>shipment($bad+$input,$config));
}
expectError(RuntimeException::class,fn()=>shipment($input,['origin'=>'']+$config));
$pac = ['name'=>'PAC','company'=>['name'=>'Correios'],'price'=>'22.50','delivery_time'=>4];
check(offers([['error'=>'indisponível']+$pac,['custom_price'=>0]+$pac,[],['price'=>null]+$pac])===[],'Sem serviço válido o site não deve exibir frete grátis');
check(offers([['custom_price'=>'19.90','custom_delivery_time'=>6]+$pac])===[['service'=>'Correios PAC','cents'=>1990,'days'=>6]],'Priorizar valores personalizados');
check(offers([$pac])[0]['cents']===2250,'Sem personalização, usar o preço informado');
echo "Cotações por volume, CEP, prazos e retornos conferidos.\n";
