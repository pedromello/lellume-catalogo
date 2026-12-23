import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isMagnet, magnetOrder} from '../src/precos.js';
import {products, whatsapp} from '../src/catalog.js';

test('Faixa de preço vale para o lote inteiro e o atalho só sugere um lote mais barato',()=>{
  for(const qty of [null,'',0,'-1','1.5','abc']) assert.equal(magnetOrder(qty),null);
  for(const [count,subtotal] of [[1,800],[6,4800],[7,5600],[10,8000],[11,8800],
    [12,5004],[13,5421],[20,8340],[37,15429],[50,20850],[100,41700],[101,42117]]){
    assert.deepEqual(magnetOrder(String(count)),{
      count,subtotal,bulk:count>=12,unit:count>=12?417:800,cheaperBundle:count>=7&&count<=11
    });
  }
});

test('Só os ímãs têm preço definido e dispensam novo orçamento ao escolher a quantidade',()=>{
  for(const key of Object.keys(products)){
    const text=new URL(whatsapp(key,products[key].options?.[0],'12')).searchParams.get('text');
    assert.equal(isMagnet(key),['pet','imas','viagem','frases'].includes(key));
    assert.match(text,/12/);
    assert.doesNotMatch(text,/R\$|50,04|4,17/);
    assert.equal(text.includes('o valor e o prazo'),!isMagnet(key));
  }
});
