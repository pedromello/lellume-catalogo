import { isMagnet } from './precos.js';

export const phone = '5533997111363';
export const routes = [
  ['imas','Ímãs personalizados'],['minicalendarios','Minicalendários'],
  ['empresas','Para empresas'],['galeria','Outros itens personalizados']
];
export const products = {
  minicalendarios: {
    title:'Minicalendários', image:'calendario',
    text:'Uma foto de quem você ama para acompanhar cada dia do seu ano.',
    question:'O que vai no calendário?', options:['Uma foto','Uma mensagem','Minha marca'],
    request:'Quero um orçamento de minicalendários personalizados.',
  },
  cartoes:{
    title:'Cartões fidelidade', image:'encanto',
    text:'Cada carimbo é um jeito de dizer “que bom ter você de volta”.',
    question:'Como você quer marcar os pontos?', options:['Por compra','Por serviço','Quero sugestões'],
    request:'Quero criar cartões fidelidade para o meu negócio.'
  },
  panfletos:{
    title:'Panfletos', image:'panfletos',
    text:'Um recadinho junto do pedido faz o cliente sentir o carinho de quem preparou tudo.',
    question:'Já tem uma arte?', options:['Tenho a arte','Preciso de ajuda'],
    request:'Quero um orçamento de panfletos personalizados.'
  },
  brindes:{
    title:'Minicalendários', image:'calendario',
    text:'Um presente para seus clientes lembrarem da sua marca a cada virada de mês.',
    request:'Quero minicalendários com a marca da minha empresa para presentear clientes.'
  },
  placas:{
    title:'Placas decorativas', image:'casamento',
    text:'Uma mensagem que une todo mundo deixa a foto do encontro ainda mais especial.',
    question:'Qual modelo você prefere?', options:['Com palito','Redonda','Recortada','Minha ideia'],
    pictures:['casamento','globo','bateria','casas'],
    request:'Tenho interesse em placas decorativas.'
  },
  viagem:{
    title:'Ímãs de viagem', image:'viagem',
    text:'Tem lugar que dá saudade só de lembrar. Leve um pedacinho dele para casa.',
    question:'Qual imagem você prefere?', options:['Pingo d’Água','Minha foto'],
    request:'Gostei dos ímãs de viagem que vi na galeria.'
  },
  pet:{
    title:'Ímãs de pets', image:'pet',
    text:'A carinha que faz a festa quando você chega em casa, agora também na geladeira.',
    request:'Quero transformar uma foto do meu pet em ímã.'
  },
  imas:{
    title:'Crie seus ímãs', image:'trio',
    text:'Aquela foto que sempre faz você sorrir merece um lugar na porta da geladeira.',
    request:'Quero fazer ímãs personalizados com as minhas fotos.'
  },
  frases:{
    title:'Ímãs com frases', image:'cafe',
    text:'Leve aquela piada de família para a geladeira e comece o dia com um sorriso.',
    question:'Escolha uma opção', options:['Café e cerveja','Minha frase'],
    request:'Tenho interesse em ímãs com frases.'
  }
};
export const gallery = [
  ['placas',products.placas.image],['cartoes','fidelidade'],['viagem','viagem'],
  ['minicalendarios','calendario'],['panfletos','panfletos'],['pet','pet']
];
export const business = [
  ['cartoes','Recompense quem volta a comprar.'],
  ['panfletos','Divulgue sua marca ou envie um recado.'],
  ['brindes','Um brinde para o ano inteiro.']
];
const messages = {
  inicio:'Vi o site e gostaria de ajuda para escolher um produto personalizado.',
  galeria:'Vi a galeria e tenho uma ideia para outro item personalizado. Podemos conversar?',
  empresas:'Estou procurando um material personalizado para minha empresa. Posso contar o que preciso e pedir um orçamento?'
};
export function whatsapp(key, choice, count, delivery) {
  const product = products[key];
  let request=product?.request || messages[key];
  if(count && key==='imas'){
    request=Number(count)===1
      ? 'Quero fazer 1 ímã personalizado com uma foto minha.'
      : 'Quero fazer '+count+' ímãs personalizados com as minhas fotos.';
  }
  if(count && key==='pet'){
    request=Number(count)===1
      ? 'Quero fazer 1 ímã com a foto do meu pet.'
      : 'Quero fazer '+count+' ímãs com fotos do meu pet.';
  }
  const parts=['Olá, Letícia!',request];
  if(product) {
    if(product.options?.includes(choice)) {
      const labels = {placas:'Modelo',viagem:'Imagem',frases:'Estampa',cartoes:'Pontuação',minicalendarios:'Personalização',panfletos:'Arte'};
      parts.push(labels[key]+': '+choice+'.');
    }
    if(count && key!=='imas' && key!=='pet') parts.push('Quantidade: '+count+'.');
    parts.push(count === null
      ? 'Ainda não decidi a quantidade. Você pode me ajudar com as opções e os valores?'
      : count && isMagnet(key)
        ? 'Qual é o prazo de produção?'
        : 'Você pode me informar o valor e o prazo de produção?');
    if(delivery) parts.push(delivery);
  }
  return 'https://wa.me/'+phone+'?text='+encodeURIComponent(parts.join('\n'));
}
