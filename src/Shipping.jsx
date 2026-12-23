import React, { useEffect, useRef, useState } from 'react';
import { deliveryText, maskCep, price, quote, transit, validCep } from './frete.js';
import { estimate, expiresAt } from './tabela.js';
import { isMagnet } from './precos.js';

const endpoint=import.meta.env.VITE_FRETE_URL;
const messages={
  expired:'A Letícia pode confirmar o preço e o prazo do frete pelo WhatsApp.',
  invalid:'Digite os 8 números do CEP.',
  quantity:'Escolha uma quantidade acima para calcular o frete ou peça ajuda à Letícia pelo WhatsApp.',
  pending:'Consultando o Melhor Envio…',
  manual:'Para esse lote, a Letícia confirma o frete pelo WhatsApp. Seu CEP já está na mensagem.',
  empty:'Não encontramos opções para esse CEP. Confira os números ou consulte a Letícia pelo WhatsApp.',
  error:'Não conseguimos calcular agora. Tente de novo ou consulte o frete pelo WhatsApp.',
  limit:'Aguarde um minuto para tentar de novo ou consulte pelo WhatsApp.'
};

export function useShipping(product,choice,qty){
  const [cep,setCep]=useState('');
  const [attempt,setAttempt]=useState(0);
  const [result,setResult]=useState(null);
  const [selected,pick]=useState(0);
  const valid=validCep(cep);
  const key=JSON.stringify([product,choice,qty,cep,attempt]);
  const enabled=isMagnet(product);
  const [expired,setExpired]=useState(()=>Date.now()>=expiresAt);
  useEffect(()=>{
    if(!enabled || endpoint || expired) return;
    const check=()=>setExpired(Date.now()>=expiresAt);
    const timer=setInterval(check,60000);
    window.addEventListener('focus',check);
    return ()=>{clearInterval(timer);window.removeEventListener('focus',check);};
  },[enabled,expired]);
  const status=!attempt ? '' : !valid ? 'invalid' : !qty ? 'quantity' :
    Number(qty)>100 ? 'manual' : !endpoint && expired ? 'expired' : result?.key===key ? result.status : 'pending';
  const offers=status==='ready' ? result.offers : [];
  const selectedIndex=offers[selected] ? selected : 0;
  useEffect(()=>{
    if(!enabled || !attempt || !valid || !qty || Number(qty)>100) return;
    const destination=cep.replace('-','');
    if(!endpoint) {
      setResult({key,...estimate(destination,Number(qty))});
      return;
    }
    const controller=new AbortController();
    let active=true;
    const delay=setTimeout(async()=>{
      const timeout=setTimeout(()=>controller.abort(),12000);
      try{
        const data=await quote(endpoint,{product,choice,quantity:Number(qty),cep:destination},controller.signal);
        if(active) {pick(0); setResult({key,...data});}
      }catch{
        if(active) setResult({key,status:'error'});
      }finally{clearTimeout(timeout);}
    },300);
    return ()=>{active=false;clearTimeout(delay);controller.abort();};
  },[key,attempt,valid,product,choice,qty,cep,enabled]);
  return {enabled,cep,status,offers,selectedIndex,pick,
    edit(value){setCep(maskCep(value));setAttempt(0);setResult(null);},
    submit(){setAttempt(n=>n+1);},
    delivery:attempt && valid ? deliveryText(cep,offers[selectedIndex]) : null};
}

export function Shipping({enabled,cep,status,offers,selectedIndex,pick,edit,submit}){
  const field=useRef(null);
  if(!enabled) return null;
  return <form className="shipping" onSubmit={e=>{
    e.preventDefault();
    if(status==='pending')return;
    submit();
    if(!validCep(cep)) field.current.focus();
    else field.current.blur();
  }}>
    <label htmlFor="cep">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 17V5h12v12H8m-6 0h2m10-9h4l4 5v4h-2m-4 0h-2m4-9v5h4"/>
        <circle cx="6" cy="17.5" r="2.3"/><circle cx="18" cy="17.5" r="2.3"/>
      </svg>
      Calcule o frete
    </label>
    <div className="cepRow">
      <input ref={field} id="cep" type="text" inputMode="numeric" autoComplete="postal-code"
        enterKeyHint="go" placeholder="Seu CEP" aria-label="CEP de entrega" value={cep}
        aria-invalid={status==='invalid'} aria-describedby="freightInfo" onChange={e=>edit(e.target.value)}/>
      <button disabled={status==='pending'} type="submit">
        {status==='pending'?'Calculando…':status==='ready'?'Recalcular':'Calcular'}
      </button>
    </div>
    <div id="freightInfo" role="status">{status &&
      <p>{status==='ready'?'Valores e prazos estimados após a postagem. A produção é à parte.':messages[status]}</p>}
    </div>
    {offers.length>0 && <fieldset className="offers">
      <legend>Opções de entrega</legend>
      {offers.map(({service,days,minDays,cents},i)=>
        <label key={service+i}>
          <input type="radio" name="frete" checked={selectedIndex===i} onChange={()=>pick(i)}/>
          <span>{service}<small>{transit(days,minDays)}</small></span>
          <strong>{price(cents)}</strong>
        </label>)}
    </fieldset>}
  </form>;
}
