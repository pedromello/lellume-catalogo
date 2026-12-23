export function maskCep(input) {
  return input.replace(/\D/g,'').slice(0,8).replace(/^(\d{5})(\d)/,'$1-$2');
}
export const validCep = cep => /^\d{5}-\d{3}$/.test(cep) && cep !== '00000-000';
const money = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
export const price = cents => money.format(cents/100);
export const transit = (days,minDays) => minDays && minDays<days
  ? minDays+' a '+days+' dias úteis' : days === 1 ? '1 dia útil' : days+' dias úteis';

export function deliveryText(cep,offer) {
  if(!validCep(cep)) return null;
  if(!offer) return 'Pode consultar o frete para o CEP '+cep+'?';
  return 'Frete estimado para '+cep+' via '+offer.service+' por '+price(offer.cents)+
    ' ('+transit(offer.days,offer.minDays)+' após a postagem). Pode confirmar?';
}

export async function quote(url, order, signal) {
  const response=await fetch(url,{
    method:'POST', headers:{'Content-Type':'application/json'},
    credentials:'omit', redirect:'error', referrerPolicy:'no-referrer',
    body:JSON.stringify(order), signal
  });
  if(response.status===422) return {status:'manual'};
  if(response.status===429) return {status:'limit'};
  if(!response.ok) throw new Error('Consulta indisponível');
  const {offers}=await response.json();
  const valid=offers.filter(o=>typeof o?.service==='string' && o.service.trim() &&
    Number.isSafeInteger(o.cents) && o.cents>0 && Number.isInteger(o.days) && o.days>0);
  if(!valid.length) return {status:'empty'};
  return {status:'ready',offers:valid.sort((a,b)=>a.cents-b.cents || a.days-b.days)};
}
