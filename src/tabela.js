import table from './tarifas.json' with {type:'json'};
import { magnetOrder } from './precos.js';

// A tabela vale até o fim do 30º dia após a geração, no horário de Brasília.
export const expiresAt=Date.parse(table.date+'T00:00:00-03:00')+31*86400000;

export function estimate(cep, quantity, now=Date.now()){
  if(now>=expiresAt) return {status:'expired'};
  if(!Number.isInteger(quantity)||quantity<1||quantity>100) return {status:'manual'};
  if(!/^\d{8}$/.test(cep)) return {status:'invalid'};
  const destination=Number(cep);
  const row=table.ranges.find(([start,end])=>start<=destination && destination<=end);
  if(!row) return {status:'empty'};

  // 15 g por ímã, mais o peso da caixa. Em todos os lotes o peso real
  // supera a cubagem para os tamanhos de embalagem adotados.
  const grams=quantity*15+(quantity<=20?50:quantity<=50?80:120);
  const band=[300,500,1000,2000].findIndex(max=>grams<=max);
  const declared=magnetOrder(quantity).subtotal;
  // Aproximação conferida na calculadora para PAC e SEDEX, em centavos.
  const insurance=Math.round(Math.max(0,declared-2563)/100);
  const offers=['PAC','SEDEX'].map((service,i)=>{
    const offset=2+i*6;
    return {service,minDays:row[offset],days:row[offset+1],cents:row[offset+2+band]+insurance};
  });
  return {status:'ready',offers};
}
