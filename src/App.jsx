import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CaretRight, CheckCircle, List, X, WhatsappLogo, Plus, Minus } from './vendor/index.js';
import { routes, products, gallery, business, whatsapp } from './catalog';
import { Shipping, useShipping } from './Shipping';
import { isMagnet, magnetOrder, minimum, retail, wholesale } from './precos.js';
import { price } from './frete.js';
import '@fontsource-variable/fredoka';
import '@fontsource-variable/nunito';

const img = name => './img/'+name+'.webp';
const target = id => '#'+id;
const readRoute = () => location.hash.slice(1) || 'inicio';
const valid = id => Object.hasOwn(products,id) || ['galeria','inicio','empresas'].includes(id);
const Delivery = React.createContext(null);
function Whats({id,choice,qty,children,compact=false}) {
  const delivery=React.useContext(Delivery);
  const link=whatsapp(id,choice,qty,delivery);
  return <a className={compact?'quick':'primary'} aria-label={compact?'Conversar no WhatsApp':undefined}
    href={link} target="_blank" rel="noopener noreferrer">
    <WhatsappLogo weight="regular" aria-hidden="true" size={compact?28:24}/>{children}
  </a>;
}
function Brand(){
  return <a href="#inicio" className="brand" aria-label="Lellume, página inicial"><img src="./img/lellume.png" alt="Lellume" /></a>;
}
function Header({id,back,choice,qty}){
  const menu=useRef(null);
  const home=id==='inicio'||id==='galeria';
  const links=routes.map(([key,title])=><a key={key} href={target(key)}
      aria-current={(id===key || (key==='empresas' && business.some(([k])=>k===id)))?'page':undefined}
      onClick={()=>menu.current?.close()}>{title}</a>);
  return <header><div className="bar wrap">
    {home?<button className="menuToggle" aria-label="Abrir menu" onClick={()=>menu.current.showModal()}><List size={29} weight="bold"/></button>
      :<button className="mobileBack" aria-label="Voltar" onClick={back}><ArrowLeft weight="bold" size={28}/></button>}
    <Brand/><nav className="wide">{links}</nav>
    <Whats compact id={id} choice={choice} qty={qty}/>
  </div>
  <dialog ref={menu} className="menu" aria-label="Menu" onClick={e=>{if(e.target===menu.current)menu.current.close()}}>
    <div><div className="bar"><Brand/><button onClick={()=>menu.current.close()} aria-label="Fechar menu"><X size={25}/></button></div>
    <nav>{links}</nav><Whats id="inicio">Falar com a Lellume</Whats></div>
  </dialog></header>;
}

function Home(){
  return <main>
    <section className="hero">
      <div className="heroInner wrap">
        <div className="pitch">
          <h1>Sua geladeira<br/>virou <span className="marked">álbum.
            <img className="underline" src="./img/sublinhado.png" alt=""/>
            <svg className="rays" aria-hidden="true" viewBox="0 0 90 86" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round">
              <path d="M27 32 40 13 M43 48 66 34 M53 71 76 74"/>
            </svg>
          </span></h1>
          <p>Transforme suas fotos favoritas<br/> em ímãs personalizados.</p>
          <a className="primary" href="#imas">Criar meus ímãs <ArrowRight weight="bold" size={23}/></a>
        </div>
        <div className="scene">
          <img className="fridge" fetchPriority="high" src={img('geladeira')} alt="Ímãs na geladeira com foto de casamento, um filhote e a paisagem de Pingo d’Água"/>
          <img className="wedding" src={img('noivos')} alt=""/>
        </div>
      </div>
    </section>
    <div className="paths wrap">
      {[['minicalendarios','detalhe','Minicalendários','Um presente para o ano todo.','Ver modelos'],
        ['empresas','encanto','Para empresas','Cartões fidelidade, panfletos e minicalendários.','Ver opções']].map(([key,pic,name,desc,action])=>
        <a key={key} className={'tile '+key} href={target(key)}>
          <img src={img(pic)} alt=""/>
          <div><h2>{name}</h2><p>{desc}</p><span>{action} <ArrowRight size={18} weight="bold"/></span></div>
          <CaretRight weight="bold" size={22}/>
        </a>)}
    </div>
    <a className="other" href="#galeria"><img src="./img/ideia.png" alt=""/><span>Outros itens personalizados</span><ArrowRight weight="bold" size={21}/></a>
    <section className="collection wrap" id="galeria">
      <h2>Um pouquinho do que fazemos</h2>
      <div className="gallery">{gallery.map(([key,photo])=>
        <a href={target(key)} key={key}>
          <div><img src={img(photo)} loading="lazy" alt=""/></div>
          <h3>{products[key].title}</h3>
        </a>)}</div>
    </section>
    <Invite/>
  </main>
}
function Invite({biz=false}){
  return <section className="invite">
    <h2>{biz?'Precisa de outro material?':'Tem uma ideia diferente?'}</h2>
    {!biz&&<p>A gente pode criar algo especial para você.</p>}
    <Whats id={biz?'empresas':'galeria'}>{biz?'Pedir orçamento':'Conversar pelo WhatsApp'}</Whats>
  </section>
}
function Companies(){
  return <div className="companies">
    <h1>Para empresas</h1><p>O que você quer criar para o seu negócio?</p>
    <div className="bizList">
    {business.map(([key,desc])=><a key={key} href={target(key)}>
      <img src={img(products[key].image)} alt=""/>
      <div><h2>{products[key].title}</h2><p>{desc}</p></div>
      <CaretRight size={22} weight="bold"/>
    </a>)}
    </div>
    <Invite biz/>
  </div>
}
function MagnetPrices({order}){
  return <div className="tiers" role="group" aria-label="Preços por quantidade">
    <div aria-current={order && !order.bulk ? 'true' : undefined}>
      <span>De 1 a {minimum-1} ímãs</span>
      <span><strong>{price(retail)}</strong> cada</span>
    </div>
    <div aria-current={order?.bulk ? 'true' : undefined}>
      <span>
        <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 3h10l10 10-9 9L2 11Z" fill="#ffcb47" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
          <circle cx="7.5" cy="8" r="1.8" fill="currentColor"/>
        </svg>
        A partir de {minimum}
      </span>
      <span><strong>{price(wholesale)}</strong> cada</span>
    </div>
  </div>;
}
function Quantity({qty,setQty,magnet}){
  const undecided = qty === null;
  const presets = magnet ? ['10',String(minimum),'20','50','100'] : ['10','20','50','100'];
  return <div className="quantity">
    <label htmlFor="qty">Quantidade <small>Opcional</small></label>
    <div className="stepper">
      <button type="button" aria-label="Diminuir quantidade" disabled={!qty}
        onClick={()=>setQty(String(Number(qty)-1||''))}><Minus size={18}/></button>
      <input id="qty" type="text" inputMode="numeric" autoComplete="off"
        placeholder={undecided?'A definir':'Digite a quantidade'} value={qty ?? ''} onFocus={e=>e.target.select()}
        onChange={e=>setQty(e.target.value.replace(/\D/g,'').replace(/^0+/,'').slice(0,6))}/>
      <button type="button" aria-label="Aumentar quantidade" disabled={qty==='999999'}
        onClick={()=>setQty(String(Number(qty)+1))}><Plus size={18}/></button>
    </div>
    <div role="group" aria-label="Quantidades sugeridas" className="presets">
      {presets.map(n=>
        <button key={n} type="button" aria-pressed={qty===n}
          onClick={()=>setQty(n)}>{n}</button>)}
      <button className="undecided" type="button" aria-pressed={undecided}
        onClick={()=>setQty(undecided?'':null)}>
        {undecided && <CheckCircle size={19} weight="fill"/>}Ainda não decidi
      </button>
    </div>
  </div>;
}
function Product({id,choice,setChoice,qty,setQty,shipping}){
  const item=products[id];
  const magnet=isMagnet(id);
  const order=magnet ? magnetOrder(qty) : null;
  const delivery=shipping.offers[shipping.selectedIndex];
  const photo=item.pictures?.[item.options.indexOf(choice)] || item.image;
  return <article className="product">
    <h1>{item.title}</h1>
    <div className={'photo '+id}>
      <img src={img(photo)} alt={id==='imas'?'Três ímãs com fotos de um filhote, dos noivos e de Pingo d’Água':item.title}/>
      {id==='imas' && <img className="originalCouple" src={img('noivos')} alt=""/>}
    </div>
    <div className="config">
      <p>{item.text}</p>
      {magnet && <MagnetPrices order={order}/>}
      {item.options && <fieldset><legend>{item.question}</legend>
        <div className="choices">{item.options.map(option=><button key={option}
          aria-pressed={choice===option} onClick={()=>setChoice(option)}>
          {choice===option && <CheckCircle size={20} weight="fill"/>}{option}</button>)}</div>
      </fieldset>}
      <Quantity qty={qty} setQty={setQty} magnet={magnet}/>
      {magnet && <div role="status" aria-atomic="true">
        {order && <div className="orderLine">
          <span>{order.count} {order.count===1?'ímã':'ímãs'} × {price(order.unit)}</span>
          <strong>{price(order.subtotal)}</strong>
        </div>}
      </div>}
      {order?.cheaperBundle &&
        <button className="bundle" onClick={()=>setQty(String(minimum))}>
          Leve {minimum} por {price(minimum*wholesale)} e pague menos <ArrowRight size={18} weight="bold"/>
        </button>}
      <Shipping {...shipping}/>
      {order && delivery && <div className="orderLine total" role="status">
        <span>Total com {delivery.service}</span><strong>{price(order.subtotal+delivery.cents)}</strong>
      </div>}
      <Whats id={id} choice={choice} qty={qty}>Pedir pelo WhatsApp</Whats>
    </div>
  </article>;
}
export function App(){
  const [id,route]=useState(()=>valid(readRoute())?readRoute():'inicio');
  const [choices,save]=useState({});
  const {choice=products[id]?.options?.[0],qty=null}=choices[id]||{};
  const patch=change=>save(old=>({...old,[id]:{...old[id],...change}}));
  const positions=useRef({}),last=useRef(id),backRoute=useRef(false);
  useEffect(()=>{
    const hash=()=>{
      const key=readRoute();
      route(valid(key)?key:'inicio');
    };
    const scroll=()=>{positions.current[last.current]=window.scrollY};
    const pop=e=>{backRoute.current=!!e.state?.lellume};
    history.scrollRestoration='manual';
    window.addEventListener('scroll',scroll);
    window.addEventListener('hashchange',hash);
    window.addEventListener('popstate',pop);
    return ()=>{window.removeEventListener('hashchange',hash);window.removeEventListener('scroll',scroll);window.removeEventListener('popstate',pop)};
  },[]);
  useLayoutEffect(()=>{
    const previous=last.current;
    if(!history.state?.lellume)history.replaceState({lellume:true,previous:id===previous?null:previous},'');
    last.current=id;
    document.title=(products[id]?.title || (id==='empresas'?'Para empresas':'Ímãs e presentes personalizados'))+' | Lellume';
    if(backRoute.current)window.scrollTo(0,positions.current[id]||0);
    else if(id==='galeria')document.getElementById('galeria')?.scrollIntoView();
    else window.scrollTo(0,0);
    backRoute.current=false;
  },[id]);
  const back=()=>history.state?.previous?history.back():location.hash='inicio';
  return <Page key={products[id]?id:'catalog'} {...{id,choice,qty,back,patch}}/>;
}
function Page({id,choice,qty,back,patch}){
  const shipping=useShipping(id,choice,qty);
  const home=id==='inicio'||id==='galeria';
  return <Delivery.Provider value={shipping.delivery}>
    <Header {...{id,back,choice,qty}}/>
    {home?<Home/>:<main className="inside wrap">
      <button className="return" onClick={back}><ArrowLeft size={19}/>Voltar</button>
      {id==='empresas'?<Companies/>:<Product {...{id,qty,choice,shipping}} setChoice={choice=>patch({choice})} setQty={qty=>patch({qty})}/>}
    </main>}
    <footer><a href="#inicio">Lellume</a><Whats id={id} choice={choice} qty={qty}>(33) 99711-1363</Whats></footer>
  </Delivery.Provider>;
}
