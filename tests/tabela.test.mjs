import assert from 'node:assert/strict';
import {test} from 'node:test';
import {estimate, expiresAt} from '../src/tabela.js';
import {deliveryText} from '../src/frete.js';
import table from '../src/tarifas.json' with {type:'json'};

test('tabelas de PAC e SEDEX com cobertura consistente e data somente técnica',()=>{
  assert.ok(Number.isFinite(expiresAt));
  assert.ok(table.ranges.length>=600);
  let previous=0;
  for(const row of table.ranges){
    assert.equal(row.length,14);
    assert.ok(row[0]>previous && row[1]>=row[0]);
    previous=row[1];
    assert.ok(row.every(n=>Number.isSafeInteger(n) && n>0));
    for(const offset of [2,8]) assert.ok(row[offset]<=row[offset+1]);
  }
});

test('prazos, peso e seguro seguem as duas modalidades de Belo Horizonte',()=>{
  const row=table.ranges.find(r=>r[0]<=30130010 && r[1]>=30130010);
  for(const [qty,band,extra] of [[10,0,54],[12,0,24],[16,0,41],[17,1,45],[20,1,58],[28,1,91],[29,2,95],[50,2,183],[58,2,216],[59,3,220],[100,3,391]]){
    const result=estimate('30130010',qty,expiresAt-1);
    assert.equal(result.status,'ready');
    assert.deepEqual(result.offers,[
      {service:'PAC',minDays:row[2],days:row[3],cents:row[4+band]+extra},
      {service:'SEDEX',minDays:row[8],days:row[9],cents:row[10+band]+extra}
    ]);
    assert.match(deliveryText('30130-010',result.offers[1]),/SEDEX no CEP 30130-010.*dias úteis após a postagem/);
  }
});
test('CEP com zero, lote sem cobertura e tabela vencida',()=>{
  assert.equal(estimate('01001000',1,expiresAt-1).offers.length,2);
  assert.equal(estimate('00000000',1,expiresAt-1).status,'empty');
  assert.equal(estimate('01001000',101,expiresAt-1).status,'manual');
  assert.equal(estimate('01001000',1,expiresAt).status,'expired');
});
