import {test} from 'node:test';
import assert from 'node:assert/strict';
import {whatsapp, products, gallery, business} from '../src/catalog.js';

test('Links de orçamento e opções',()=>{
  const unique=new Set();
  for(const id of ['inicio','galeria','empresas',...Object.keys(products)]){
    for(const opt of products[id]?.options || [undefined]){
      for(const quantity of products[id]?[null,'','1','10','12','20','37','50','100']:['']){
        const url=new URL(whatsapp(id,opt,quantity));
        assert.equal(url.origin+url.pathname,'https://wa.me/5533997111363');
        const text=url.searchParams.get('text');
        assert.ok(text.startsWith('Olá, Letícia!\n'));
        assert.doesNotMatch(text,/Lell?ume/i);
        assert.equal(text.includes('Ainda não decidi a quantidade'),quantity===null);
        if(quantity===null) assert.doesNotMatch(text,/Quantidade:|\d/);
        assert.doesNotMatch(text,/undefined|null/);
        assert.ok(!unique.has(text),id);
        unique.add(text);
        if(opt)assert.ok(text.includes(opt));
        if(quantity) assert.ok(text.includes(['imas','pet'].includes(id)?quantity+' ímã':'Quantidade: '+quantity+'.'));
      }
    }
  }
  console.log(unique.size,'mensagens conferidas');
});
test('Todos os itens levam a produtos existentes',()=>{
  for(const [key] of [...gallery,...business])assert.ok(products[key]);
});

test('Ímãs usam a quantidade digitada ou sugerida sem pedir uma borda',()=>{
  for(const key of ['imas','pet']){
    assert.equal(products[key].options,undefined);
    for(const qtd of ['', '1', '6', '10', '20', '37', '50', '100']){
      const text=new URL(whatsapp(key,'Com borda',qtd)).searchParams.get('text');
      assert.doesNotMatch(text,/borda|acabamento|Quantidade:/i);
      if(qtd) assert.ok(text.includes(qtd+(qtd==='1'?' ímã ':' ímãs ')));
      else assert.doesNotMatch(text,/\d/);
    }
  }
});
