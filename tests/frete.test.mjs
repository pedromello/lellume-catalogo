import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deliveryText,maskCep,validCep,quote} from '../src/frete.js';
import {whatsapp} from '../src/catalog.js';

test('CEP com zero inicial, colagem e entrada incompleta',()=>{
  assert.equal(maskCep('01.018-020'),'01018-020');
  assert.equal(maskCep('01018020'),'01018-020');
  assert.ok(validCep(maskCep('01018020')));
  assert.ok(!validCep('00000-000'));
  assert.ok(!validCep('01018-02'));
  assert.equal(deliveryText('01018-0'),null);
});

const sample={product:'imas',cep:'01018020',quantity:10};
const offer={service:'Correios PAC',cents:2345,days:3};
test('cotação envia só os campos do pedido e ordena opções válidas',async t=>{
  t.mock.method(globalThis,'fetch',async(url,req)=>{
    assert.equal(req.method,'POST');
    assert.deepEqual(JSON.parse(req.body),sample);
    assert.equal(req.credentials,'omit');
    return Response.json({offers:[offer,{...offer,cents:0},{...offer,days:null},{...offer,cents:1890}]});
  });
  const {offers}=await quote('/cotacao',sample);
  assert.deepEqual(offers.map(o=>o.cents),[1890,2345]);
});
test('falhas, limites e resposta vazia não geram preço',async t=>{
  for(const [code,expected] of [[422,'manual'],[429,'limit'],[200,'empty'],[503,null]]){
    const stub=t.mock.method(globalThis,'fetch',async()=>Response.json({offers:[]},{status:code}));
    if(expected)assert.equal((await quote('/cotacao',sample)).status,expected);
    else await assert.rejects(quote('/cotacao',sample));
    stub.mock.restore();
  }
});
test('mensagem diferencia estimativa, consulta manual e pedido sem CEP',()=>{
  const message=(qty,shipping)=>new URL(whatsapp('imas',null,qty,shipping)).searchParams.get('text');
  const order=message('10',deliveryText('01018-020',offer));
  assert.match(order,/via Correios PAC no CEP 01018-020 \(previsão de 3 dias úteis após a postagem\)/);
  assert.doesNotMatch(order,/R\$|valor|23,45|80,00/);
  assert.match(message(null,deliveryText('01018-020')),/Ainda não decidi[\s\S]*consultar o frete para o CEP 01018-020/);
  assert.doesNotMatch(message('20'),/CEP|frete/);
});
