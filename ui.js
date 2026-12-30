// Меню, кнопки, управление
// Первая строка задаёт порядок загрузки модулей, не удаляйте и не переставляйте её
import './city.js?v=5';
import { $, G, REC, STATS, TOUCH, V, W, clamp, joy, keys, rep, save } from './state.js?v=5';
import { clang } from './audio.js?v=5';
import { cam, ren, resize } from './arena.js?v=5';
import { bash, chargeEnd, chargeStart, dash, doKick, dodge, execute, guard, hands, live, nearest, note, showWeapons, spare, startRound, take, walked } from './combat.js?v=5';
import { cityClamp, closeGate, openCity, rest, toggleDoor, wash } from './city.js?v=5';

export const dim=document.createElement('div');
dim.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse,#0000 25%,#000 95%)';
document.body.insertBefore(dim,$('menu'));
export const judge=document.createElement('div');
judge.style.cssText='position:fixed;left:0;right:0;top:40%;display:none;gap:12px;justify-content:center;flex-wrap:wrap';
for(const[t,bg,fn]of[['ПОКАРАТЬ','#a50f0a',execute],['ПОЩАДИТЬ','#a67c12',spare]]){const b=document.createElement('button');b.textContent=t;b.style.cssText='min-width:150px;padding:14px;font-weight:bold;background:'+bg;b.onclick=fn;judge.append(b)}
document.body.insertBefore(judge,$('menu'));
export function menu(html){const m=$('menu');m.innerHTML=html;m.style.display='flex';if(document.pointerLockElement)document.exitPointerLock()}
export function button(text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;$('menu').append(b)}
export function upgrades(){menu(`<h1>Прокачка</h1><div>Свободных очков: ${G.S.pts}</div>`);
 const hints=['урон и отбрасывание','запас и восстановление','бег и уклонение','замах и крит','урон сквозь блок','окно парирования'];
 STATS.forEach((n,i)=>button(`${n}: ${G.S.L[i]} (${hints[i]}) +`,()=>{if(G.S.pts>0&&G.S.L[i]<30){G.S.pts--;G.S.L[i]++;save();upgrades()}}));
 button('В бой',startRound)}
const COMBAT=['kick','atk','blk','dod','bash','take'];
const next=document.createElement('button');
next.textContent='Продолжить ▶';
next.style.cssText='position:fixed;top:max(84px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:none;padding:12px 26px;font-size:18px';
document.body.insertBefore(next,$('menu'));
export function setExplore(on){G.explore=on;next.style.display='none';for(const id of COMBAT)$(id).style.visibility=on?'hidden':''}
next.onclick=()=>{setExplore(false);upgrades()};
export function restHands(dt){G.P.swing=null;G.P.held=G.P.block=false;const hx=clamp(.472*cam.aspect*.62,.135,.36),hy=cam.aspect<1?-.25:-.29,q=Math.min(1,10*dt),[r,h]=hands;r.position.lerp(V(hx,hy,-.65),q);h.position.lerp(V(-hx*1.05,hy-.02,-.65),q);r.rotation.x*=1-q;r.rotation.z=h.rotation.z=h.rotation.x=0}
export function stroll(dt){if(panelOpen()){G.P.walk=0;return}const x=joy.x||((keys.KeyD?1:0)-(keys.KeyA?1:0)),y=joy.y||((keys.KeyS?1:0)-(keys.KeyW?1:0)),c=Math.cos(G.P.yaw),n=Math.sin(G.P.yaw),sp=(keys.ShiftLeft||keys.ShiftRight)?7.5:4.4,dx=(x*c+y*n)*sp*dt,dz=(y*c-x*n)*sp*dt;G.P.pos.x+=dx;G.P.pos.z+=dz;cityClamp(G.P);if(x||y)walked(G.P,Math.hypot(dx,dz));else G.P.walk=0}
export function showResult(){const{won,last,fought}=G.result;G.result=null;
 if(won&&!last){setExplore(true);openCity();$('big').textContent='';note('Победа! Ворота открываются');return}
 menu(`<h1>${last?'Триумф! Все 50 побед':won?'Победа!':'Поражение'}</h1>${won?'':`<div>Пал в бою ${fought}. Прогресс сброшен.</div>`}`);
 button(won&&!last?'Продолжить':'Начать заново',won&&!last?upgrades:startRound)}
// Горизонтальный экран: полный экран и фиксация ориентации
const wide=document.createElement('button');
wide.id='wide';
wide.textContent='⛶';
wide.style.cssText='position:fixed;top:10px;left:50%;transform:translateX(-50%);width:30px;height:26px;min-width:0;margin:0;padding:0;font-size:14px;line-height:1;z-index:9';
document.body.append(wide);
wide.onclick=async()=>{try{if(document.fullscreenElement){await document.exitFullscreen();return}await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch(e){note('Поверните телефон и включите автоповорот')}};
addEventListener('orientationchange',()=>setTimeout(resize,250));
let lookId=null,lx=0,ly=0;
function press(id,down,up){const b=$(id);b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();b.setPointerCapture(e.pointerId);if(G.P)down()};b.onpointerup=b.onpointercancel=()=>{if(G.P&&up)up()}}
press('atk',chargeStart,chargeEnd);
press('blk',()=>guard(true),()=>guard(false));
press('dod',dodge);
press('bash',bash);
press('kick',()=>G.P.sh?bash():doKick());
addEventListener('keydown',e=>{if(e.code==='KeyF'&&G.P)doKick()});
press('take',take);
const jm=e=>{const r=$('joy').getBoundingClientRect();let x=(e.clientX-r.left-65)/55,y=(e.clientY-r.top-65)/55;const l=Math.max(1,Math.hypot(x,y));joy.x=x/l;joy.y=y/l;$('knob').style.transform=`translate(${joy.x*40}px,${joy.y*40}px)`};
const jend=()=>{joy.x=joy.y=0;joy.id=null;$('knob').style.transform=''};
$('joy').onpointerdown=e=>{joy.id=e.pointerId;$('joy').setPointerCapture(e.pointerId);jm(e)};
$('joy').onpointermove=e=>{if(e.pointerId===joy.id)jm(e)};
$('joy').onpointerup=$('joy').onpointercancel=jend;
const turn=(dx,dy,s)=>{if(!G.P||G.P.hp<=0)return;G.P.yaw-=dx*s;G.pitch=clamp(G.pitch-dy*s,-1,1)};
const cv=ren.domElement;
cv.onpointerdown=e=>{if(e.pointerType==='mouse'){if(document.pointerLockElement!==cv){try{cv.requestPointerLock()?.catch?.(()=>{})}catch(x){}}if(G.P){if(e.button===2)guard(true);else if(e.button===0)chargeStart()}}lookId=e.pointerId;lx=e.clientX;ly=e.clientY};
addEventListener('pointermove',e=>{if(document.pointerLockElement===cv)turn(e.movementX,e.movementY,.0025);else if(e.pointerId===lookId){turn(e.clientX-lx,e.clientY-ly,.006);lx=e.clientX;ly=e.clientY}});
addEventListener('pointerup',e=>{if(e.pointerId===lookId)lookId=null;if(e.pointerType==='mouse'&&e.button===2&&G.P)guard(false);if(e.pointerType==='mouse'&&e.button===0)chargeEnd()});
addEventListener('wheel',e=>{if(G.P&&!panelOpen()&&Math.abs(e.deltaY)>0)doKick()},{passive:true});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{keys[e.code]=true;if(!G.P||e.repeat)return;if((e.code==='ShiftLeft'||e.code==='ShiftRight'))dash();if(e.code==='Space'){e.preventDefault();dodge()}if(e.code==='KeyE')take();if(e.code==='KeyQ')bash()});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{G.charge=0;for(const k in keys)keys[k]=false;jend();if(G.P)G.P.held=false});
export function hud(){const bar=(id,v)=>$(id).style.width=clamp(v*100,0,100)+'%';bar('hp',G.P.hp/G.P.max);bar('st',G.P.st/G.P.maxSt);bar('ehp',G.E.hp/G.E.max);
 $('ehp').parentNode.style.display=G.explore?'none':'';
 if(!G.over){$('ename').textContent=G.ename;$('info').textContent=`Бой ${G.S.round} / 50\n${W[G.P.w][0]}${G.P.sh?' + щит':''}${!TOUCH&&live()&&nearest(G.P,2)?'\nE: взять '+W[nearest(G.P,2).k][0]:''}`}
 $('big').textContent=!G.over&&G.lock>0?`Бой ${G.S.round}\nПротивник: ${G.ename}`:'';
 const it=live()&&nearest(G.P,2);$('take').style.display=it?'flex':'none';if(it)$('take').textContent='Взять '+W[it.k][0];
 $('bash').style.display=G.P.sh?'flex':'none';
 for(const h of hands)h.gore.forEach((m,i)=>m.visible=i<(G.P.bl||0));
 for(const h of hands)h.dirt.forEach((m,i)=>m.visible=i<(1-G.P.hp/G.P.max)*11-1);
 $('vig').style.opacity=clamp((G.P.hp<30?.75+Math.sin(performance.now()/160)*.15:(100-G.P.hp)/300)+G.vigFlash,0,1)}
// ---------- Взаимодействия ----------
const PRICE={1:40,2:90,3:220,4:150,5:180,6:120,7:240,heal:50},ARMOR=[120,260,450];
export const panelOpen=()=>$('menu').style.display==='flex';
const closeBtn=()=>button('Вернуться на площадь',()=>{$('menu').style.display='none'});
function weaponRefresh(){G.P.w=G.S.w;G.P.sh=G.S.sh;showWeapons(G.P);save()}
function shopGrid(){const grid=document.createElement('div');grid.className='shop-grid';$('menu').append(grid);return grid}
function shopCard(grid,title,description,price,label,fn,disabled=false){
 const card=document.createElement('article');card.className='shop-card';
 const name=document.createElement('h2');name.textContent=title;
 const info=document.createElement('p');info.textContent=description;
 const cost=document.createElement('div');cost.className='shop-price';cost.textContent=price;
 const action=document.createElement('button');action.className='shop-action';action.textContent=label;action.disabled=disabled;action.onclick=fn;
 card.append(name,info,cost,action);grid.append(card)
}
function shopHeader(title,msg){menu(`<h1>${title}</h1><div class="shop-wallet">Монеты: ${G.S.coins||0}</div>${msg?`<div class="shop-message">${msg}</div>`:''}`);return shopGrid()}
function smithMenu(msg){
 const grid=shopHeader('Кузнец',msg);
 G.S.own=G.S.own||[0];if(G.S.w&&!G.S.own.includes(G.S.w))G.S.own.push(G.S.w);
 [0,1,2,3,4,5,7].forEach(k=>{
  const owned=G.S.own.includes(k),equipped=G.S.w===k,price=PRICE[k],canBuy=owned||(G.S.coins||0)>=price;
  shopCard(grid,W[k][0],`Урон ${W[k][2]} · ${equipped?'Сейчас в руках':owned?'Есть в инвентаре':'Оружие для боя'}`,owned?'В инвентаре':`${price} монет`,owned?(equipped?'Куплено':'Надеть'):'Купить',()=>{
   if(!owned){G.S.coins-=price;G.S.own.push(k);clang()}
   if(G.S.w!==k){G.S.w=k;G.S.gore=[];G.P.gore=[]}
   weaponRefresh();smithMenu()
  },!canBuy||equipped)
 });
 const shieldOwned=!!(G.S.ownsh||G.S.sh),shieldEquipped=!!G.S.sh,shieldCanBuy=shieldOwned||(G.S.coins||0)>=PRICE[6];
 shopCard(grid,'Щит','Снижает риск вражеского удара и открывает толчок.',shieldOwned?'В инвентаре':`${PRICE[6]} монет`,shieldOwned?(shieldEquipped?'Куплено':'Надеть'):'Купить',()=>{
  if(!shieldOwned){G.S.coins-=PRICE[6];G.S.ownsh=1;G.S.sh=true;clang()}else G.S.sh=!G.S.sh;
  weaponRefresh();smithMenu()
 },!shieldCanBuy);
 const armor=G.S.armor||0;
 ARMOR.forEach((price,i)=>{
  const level=i+1,owned=armor>=level,available=armor===i;
  shopCard(grid,`Доспех · уровень ${level}`,`Снижает получаемый урон на ${level*8}%.`,owned?'Уровень открыт':`${price} монет`,owned?'Куплено':'Купить',()=>{
   if(!available)return;
   G.S.coins-=price;G.S.armor=level;save();clang();smithMenu('Доспех надет')
  },!available||(G.S.coins||0)<price)
 });
 shopCard(grid,'Заточка клинка','Очистить оружие от крови и получить +10% урона в следующем бою.','Бесплатно','Купить',()=>{
  G.S.gore=[];G.P.gore=[];G.P.bl=0;G.S.sharp=1;weaponRefresh();clang();smithMenu('Клинок чист и остёр: +10% урона в следующем бою')
 });
 closeBtn()
}
function tavernMenu(msg){
 const h=Math.round((G.S.hpf??1)*100),fed=!!G.S.fed,grid=shopHeader('Еда и лекарь',msg);
 const canBuy=(G.S.coins||0)>=PRICE.heal;
 shopCard(grid,'Вино, фрукты и травы','Полностью восстановить HP и выносливость. +15% выносливости в следующем бою.',`${PRICE.heal} монет · HP ${h}%`,fed?'Куплено':'Купить',()=>{
  if(fed)return;
  if(!canBuy)return tavernMenu('Не хватает монет');
  G.S.coins-=PRICE.heal;G.S.hpf=1;G.S.fed=1;G.P.hp=G.P.max;G.P.st=G.P.maxSt;G.P.bl=0;save();tavernMenu('Здоровье и силы восстановлены. +15% выносливости в следующем бою')
 },fed||!canBuy);
 closeBtn()
}
function heraldMenu(){menu(`<h1>Глашатай</h1><div>Рекорд: ${REC.best} боёв<br>Следующий бой: ${G.S.round} / 50<br>Толпа: ${rep()} (пощажено ${REC.spared}, покарано ${REC.killed})<br>Монеты: ${G.S.coins||0} · Здоровье: ${Math.round((G.S.hpf??1)*100)}%</div>`);
 button('Начать следующий бой',closeGate);button(`Прокачка (очков: ${G.S.pts})`,upgrades);closeBtn()}
const SPOTS=[{x:9,z:27,r:2.6,label:'Кузнец',fn:smithMenu},{x:-9,z:27,r:2.6,label:'Еда и лекарь',fn:tavernMenu},{x:3.8,z:20.8,r:2.4,label:'Глашатай',fn:heraldMenu}];
export const act=document.createElement('div');
act.className='btn';
act.style.cssText='right:24px;bottom:40px;width:104px;height:104px;display:none;font-size:15px';
document.body.insertBefore(act,$('menu'));
export const spot=()=>G.explore&&!panelOpen()&&!G.closing?SPOTS.find(s=>Math.hypot(G.P.pos.x-s.x,G.P.pos.z-s.z)<s.r):null;
function use(){const s=spot();if(s){jend();s.fn()}}
act.onpointerdown=e=>{e.preventDefault();e.stopPropagation();use()};
addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&G.P)use()});
// ---------- Дом ----------
function homeMenu(msg){menu(`<h1>Ваш дом на горе</h1><div>Здоровье: ${Math.round((G.S.hpf??1)*100)}%</div>${msg?`<div style="color:#ffd36b">${msg}</div>`:''}`);
 button('Отдохнуть (восстановить здоровье)',()=>{G.S.hpf=1;G.P.hp=G.P.max;G.P.st=G.P.maxSt;G.P.bl=0;save();homeMenu('Вы хорошо выспались')});
 G.S.own=G.S.own||[0];if(G.S.w&&!G.S.own.includes(G.S.w))G.S.own.push(G.S.w);
 G.S.own.forEach(k=>button(`Оружие: ${W[k][0]}${G.S.w===k?' ✓':''}`,()=>{if(G.S.w!==k){G.S.gore=[];G.P.gore=[]}G.S.w=k;weaponRefresh();homeMenu()}));
 if(G.S.ownsh||G.S.sh)button(G.S.sh?'Щит ✓ (снять)':'Щит (надеть)',()=>{G.S.ownsh=1;G.S.sh=!G.S.sh;weaponRefresh();homeMenu()});closeBtn()}
SPOTS.push({x:53.4,z:50,r:2.2,label:'Дверь',fn:homeMenu},{x:52.8,z:55.2,r:1.8,label:'Оружие',fn:homeMenu},{x:52.6,z:45.6,r:1.8,label:'Сундук',fn:homeMenu});
SPOTS.push({x:53.4,z:50,r:1.5,label:'Дверь',fn:toggleDoor},{x:56.4,z:52,r:1.3,label:'Отдых',fn:()=>{menu('<h1>Отдых</h1><div>Здоровье восстановится полностью</div>');button('Спать до заката',()=>rest(17.6));button('Спать до утра',()=>rest(6.3));closeBtn()}},
 {x:55,z:52.6,r:1.2,label:'Умыться',fn:wash},{x:0,z:47,r:4.3,label:'Умыться',fn:wash});
