// Главный цикл и запуск
// Первая строка задаёт порядок загрузки модулей, не удаляйте и не переставляйте её
import './ui.js';
import { $, G, R } from './state.js';
import { AC, crowdTick, roar, sfx, tone } from './audio.js';
import { ambience, arena, cam, daytime, lens, puffs, quality, ren, scene, world } from './arena.js';
import { enemy, fighters } from './enemy.js';
import { action, clampArena, drama, handAnim, physics, player, startRound } from './combat.js';
import { cityTick, crewTick, dayTick, dummyStrike, groundY } from './city.js';
import { button, hud, menu, restHands, showResult, stroll } from './ui.js';

let beatAt=0;
let beat=0;
function effects(dt,real){world(real);sfx(real);fighters(dt);drama(dt,real);action(dt,real);for(const o of puffs){if(o.life<=0)continue;o.life-=dt*1.2;o.p.position.y+=dt*.4;o.p.scale.setScalar(.4+(1-o.life)*1.8);o.p.material.opacity=Math.max(0,o.life)*.55;o.p.visible=o.life>0}
 for(const o of lens){if(o.life<=0)continue;o.life-=real;o.y+=o.v*real;o.h+=o.v*real*.35;o.e.style.transform=`translateY(${o.y}px)`;o.e.style.height=o.h+'px';o.e.style.opacity=Math.min(.75,o.life);if(o.life<=0)o.e.style.display='none'}
 G.kick*=Math.exp(-7*real);const fov=72+(Math.abs(G.kick)>.05?G.kick:0);if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}}
let last=performance.now();
let lean=0;
function loop(now){requestAnimationFrame(loop);const real=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
 if(G.P){let dt=real;if(G.stop>0){G.stop-=real;dt=0}else if(G.slow>0){G.slow-=real;dt*=.25}
  G.lock-=dt;G.vigFlash=Math.max(0,G.vigFlash-real);G.shake=Math.max(0,G.shake-real);G.noteT-=real;if(G.noteT<=0)$('note').textContent='';
  if(!G.over){player(dt);enemy(dt);clampArena(G.P)}else{if(G.explore&&G.P.swing)handAnim(dt,(a,w)=>dummyStrike(w[1],a.heavy?1.8:1));else restHands(real);if(G.explore)stroll(dt)}
  physics(dt);effects(dt,real);crewTick(dt);dayTick(real);cityTick(dt,real);ambience(dt);arena(dt);quality(real*1000);
  const moving=(!G.over||G.explore)&&G.P.walk>0;
  cam.position.set(G.P.pos.x+R(-G.shake,G.shake)*.2,G.P.hp>0?groundY(G.P.pos.x,G.P.pos.z)+1.65+(moving?Math.sin(G.P.walk*4.2)*.04:0)+R(-G.shake,G.shake)*.2:Math.max(.3,cam.position.y-2*dt),G.P.pos.z);
  cam.rotation.set(G.pitch+R(-G.shake,G.shake)*.05,G.P.yaw,G.P.hp>0?R(-G.shake,G.shake)*.09+(lean+=((G.P.dodge>0?-G.P.side*.09:0)-lean)*Math.min(1,14*real)):Math.min(1.3,cam.rotation.z+2*dt));
  hud();
  if(G.result&&(G.endT-=real)<=0)showResult();
  const low=!G.over&&(G.P.hp<G.P.max*.25||G.E.hp<G.E.max*.25);if(low&&!G.tense){G.tense=true;roar()}
  crowdTick(real);if(AC){
   if(!G.over&&AC.currentTime>=beatAt){beatAt=AC.currentTime+(G.tense?.3:.75);beat++;tone(beat%4?75:55,.25,.25);if(G.tense)tone([220,262,196,247][beat/2%4|0],.3,.05,'sawtooth')}}}
 else{cam.position.set(0,3,11);cityTick(real,real);ambience(real);arena(real)}
 ren.render(scene,cam)}
daytime();
requestAnimationFrame(loop);
menu(`<h1>Gladiator: Colosseum</h1><div>Бой ${G.S.round} из 50. Одно поражение, и всё сначала.</div><div style="font-size:14px">Телефон: джойстик слева, свайп для обзора, кнопки справа.<br>Компьютер: WASD, мышь, ЛКМ удар (держать: сильный), ПКМ блок, Shift рывок, пробел уклон, F или колесо: пинок, E действие, Q толчок щитом.</div>`);
button('В бой',startRound);
