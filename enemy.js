// Противник: тело, кожа, искусственный интеллект
// Первая строка задаёт порядок загрузки модулей, не удаляйте и не переставляйте её
import './arena.js?v=5';
import { G, R, V, W, champ, clamp, isLong, t01 } from './state.js?v=5';
import { clang, swoosh, thud } from './audio.js?v=5';
import { box, canvasTex, cyl, dummy, grain, grp, limb, mats, mk, pool, puff, sph } from './arena.js?v=5';
import { bleed, clampArena, emit, equip, hurt, live, nearest, note, reach, setDecal, spend, streaks, tickFighter, walked } from './combat.js?v=5';

// Бойцы: кожа, сталь, пот
const skinTex=body=>canvasTex(256,(x,n)=>{grain(x,n,232,26);x.lineCap='round';const line=(c,w,...p)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(p[0],p[1]);x.quadraticCurveTo(p[2],p[3],p[4],p[5]);x.stroke()};
 if(body){for(const d of[-1,1]){line('#5a281866',6,128,70,128+d*30,105,128+d*58,62);for(const y of[125,152,179])line('#5a281855',4,128,y,128+d*14,y+9,128+d*30,y-2)}line('#5a281866',4,128,45,125,140,128,215)}
 else for(let i=0;i<7;i++){const a=R(0,n),b=R(0,n);line('#3a506a44',2,a,b,a+R(-30,30),b+30,a+R(-20,20),b+70)}
 for(let i=0;i<5;i++){const a=R(40,210),b=R(40,210),c=a+R(-30,30),d=b+R(-25,25);line('#7a3a3099',4,a,b,a+8,d,c,d);line('#f0c0b0aa',1.5,a,b,a+8,d,c,d)}});
const skinMat=b=>{const t=skinTex(b);return new THREE.MeshStandardMaterial({color:0xa46b47,map:t,bumpMap:t,bumpScale:.025,roughness:.85,metalness:0})};
export const SKIN_T=skinMat(true),SKIN_L=skinMat(false),EYE=new THREE.MeshBasicMaterial({color:0xffc23a});
let sweatN=0;
const sweat=pool(sph,new THREE.MeshPhongMaterial({color:0xddeeff,shininess:120,transparent:true,opacity:.7}),40),wet=[...Array(40)].map(()=>({p:V(0,-9,0),v:V(0,0,0),t:0}));
sweat.count=40;
export function headHit(){const h=G.E.head.getWorldPosition(V(0,0,0));G.slow=Math.max(G.slow,.45);for(let i=0;i<24;i++){const o=wet[sweatN++%40];o.t=1;o.p.copy(h);o.v.set(R(-2,2),R(0,2.6),R(-2,2))}
 for(let i=0;i<30;i++)emit(h.clone(),V(R(-2,2),R(-.5,2.5),R(-2,2)),R(.015,.04));if(G.drops.length>400)G.drops.splice(0,G.drops.length-400)}
export function fighters(dt){bleed(dt);for(const m of LIMB)m.roughness=SKIN_T.roughness;if(G.E&&G.E.skins){G.E.mesh.parent.updateMatrixWorld(true);G.E.skins.forEach(o=>drawSkin(o,G.E))}for(const p of G.patients||[])if(p.fighter.skins){p.mesh.parent.updateMatrixWorld(true);p.fighter.skins.forEach(o=>drawSkin(o,p.fighter))}G.grow=G.grow.filter(o=>{o.t=Math.min(1,o.t+dt*1.6);o.m.scale.y=o.y*o.t;return o.t<1});
 wet.forEach((o,i)=>{o.t-=dt;o.v.y-=6*dt;o.p.addScaledVector(o.v,dt);dummy.position.copy(o.p);dummy.rotation.set(0,0,0);dummy.scale.setScalar(o.t>0?.022:0);dummy.updateMatrix();sweat.setMatrixAt(i,dummy.matrix)});sweat.instanceMatrix.needsUpdate=true;
 if(!G.E||!G.E.flaps||dt<=0)return;SKIN_L.roughness=SKIN_T.roughness=.25+.6*clamp(G.E.st/G.E.maxSt,0,1);
 const open=G.E.swing?.055:.012;G.E.mouth.scale.y+=(open-G.E.mouth.scale.y)*Math.min(1,15*dt);G.E.teeth.visible=!!G.E.swing;
 const sp=G.E.last?G.E.pos.distanceTo(G.E.last)/dt:0;(G.E.last||(G.E.last=V(0,0,0))).copy(G.E.pos);
 for(const p of G.E.flaps){const to=-p.side*Math.min(1,sp*.22)+Math.sin(G.E.walk*4.19)*Math.min(.45,sp*.2);p.v+=((to-p.a)*70-p.v*7)*dt;p.a+=p.v*dt;p.rotation.x=clamp(p.a,-1.1,1.1)}}
const LIMB=[0,1,2,3].map(()=>skinMat(false)),SKINS=[SKIN_T,...LIMB].map(m=>{const c=m.map.image,base=document.createElement('canvas');base.width=base.height=c.width;base.getContext('2d').drawImage(c,0,0);return{m,x:c.getContext('2d'),base}});
export function cleanSkin(){for(const k of SKINS){k.x.drawImage(k.base,0,0);k.m.map.needsUpdate=true;k.m.roughness=.85}}
export function wound(k,px,py,w){const o=SKINS[k],x=o.x,el=(c,a,b,rx,ry,r=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,rx,ry,r,0,7);x.fill()};
 for(let i=0;i<7;i++)el('#4a321c33',R(0,256),R(0,256),R(5,18),R(3,10));
 if(w===0||w===6||w===7){el('#4b205055',px,py,21,16);el('#30103a77',px,py,11,9);for(let i=0;i<6;i++)el('#8a1010aa',px+R(-9,9),py+R(-7,7),2,1)}
 else{const a=R(-.7,.7);if(isLong(w)){for(const d of w===5?[-11,0,11]:[0]){el('#a01010bb',px+d,py,8,8);el('#1c0000',px+d,py,4,4)}}else{el('#c0302099',px,py,w===3?30:23,w===3?8:5,a);el('#3a0000',px,py,w===3?26:19,w===3?4:2,a)}
  x.strokeStyle='#760303cc';for(let i=0;i<3;i++){let u=px+R(-14,14),v=py;x.lineWidth=R(1.5,4);x.beginPath();x.moveTo(u,v);for(let n=0;n<4;n++)x.lineTo(u+=R(-3,3),v+=R(6,16));x.stroke()}}
 o.m.map.needsUpdate=true}
export function buildEnemy(g,c){const skin=0xa46b47,iron=c?0xe8b423:0x8c6c2e,leather=c?0x80120c:0x55251a,M=(p,geo,col,x,y,z,sx,sy,sz)=>mk(geo,col,p,x,y,z,sx,sy,sz);
 const torso=grp(g,0,1.25,0);const chest=limb(torso,skin,.27,.18,.55,.33);chest.scale.z=.65;
 for(const x of[-.1,.1])M(torso,sph,skin,x,.19,-.11,.22,.17,.14);
 M(torso,sph,skin,0,.31,0,.62,.2,.3);M(torso,cyl,skin,0,.4,0,.15,.14,.15);
 M(torso,box,leather,0,.08,-.17,.08,.62,.03).rotation.z=.65;
 M(torso,cyl,iron,0,-.22,0,.43,.09,.3);
 const cloth=limb(torso,leather,.2,.27,.3,-.24);cloth.scale.z=.72;G.E.torso=torso;G.E.flaps=[-1,1].map(z=>{const p=grp(torso,0,-.25,.19*z);M(p,box,0x80120c,0,-.2,0,.2,.4,.025);p.side=z;p.a=p.v=0;return p});G.E.chest=chest;
 const head=grp(g,0,1.85,0);M(head,sph,skin,0,0,0,.27,.31,.28);M(head,sph,iron,0,.07,.01,.34,.3,.35);M(head,cyl,iron,0,.04,0,.43,.025,.45);
 M(head,box,leather,0,.27,.03,.05,.14,.3);for(const x of[-.08,0,.08])M(head,box,iron,x,-.05,-.155,.018,.2,.018);
 for(const x of[-.135,.135])M(head,box,iron,x,-.06,-.05,.03,.2,.15);
 G.E.legs=[-.13,.13].map(x=>{const hip=grp(g,x,.95,0);limb(hip,skin,.11,.075,.45);M(hip,sph,skin,0,-.45,0,.16,.16,.16);
  const knee=grp(hip,0,-.45,0);limb(knee,skin,.078,.05,.45);if(x<0)limb(knee,iron,.09,.065,.34,-.06);M(knee,box,leather,0,-.47,-.05,.13,.08,.27);hip.knee=knee;return hip});
 G.E.arm=grp(g,.36,1.56,0);M(G.E.arm,sph,skin,0,0,0,.2,.2,.2);limb(G.E.arm,skin,.085,.06,.31);M(G.E.arm,sph,skin,0,-.31,0,.13,.13,.13);limb(G.E.arm,skin,.068,.043,.29,-.3);
 for(const y of[-.36,-.43,-.5])M(G.E.arm,cyl,iron,0,y,0,.14,.045,.14);M(G.E.arm,sph,skin,0,-.6,-.02,.11,.12,.11);
 M(G.E.arm,sph,iron,.02,.02,0,.25,.18,.25);
 const left=grp(g,-.36,1.56,0);M(left,sph,skin,0,0,0,.2,.2,.2);limb(left,skin,.085,.06,.31);const fore=grp(left,0,-.31,0);fore.rotation.x=1.2;limb(fore,skin,.065,.043,.3);M(fore,sph,skin,0,-.31,0,.11,.11,.11);
 G.E.head=head;G.E.left=left;
 M(torso,box,leather,0,.08,-.18,.07,.6,.03).rotation.z=-.65;M(torso,sph,iron,0,.08,-.2,.12,.12,.04);
 for(let i=-3;i<=3;i++){M(torso,box,leather,i*.065,-.36,-.16,.05,.24,.03);M(torso,sph,iron,i*.065,-.22,-.165,.03,.03,.02)}
 G.E.legs.forEach(h=>{M(h.knee,box,iron,0,-.22,-.07,.1,.3,.04);for(const y of[-.1,-.33])M(h.knee,cyl,leather,0,y,0,.17,.035,.17)});
 if(c||Math.random()<.6){M(left,sph,iron,-.05,.04,0,.3,.24,.32);M(left,box,iron,-.04,.17,0,.04,.22,.28);M(left,cyl,leather,0,-.14,0,.19,.04,.19)}
 if(c||Math.random()<.5){const crest=c||Math.random()<.5?0x80120c:0x3a200d;for(let i=0;i<7;i++){const a=(i-3)*.32;M(head,box,crest,0,.07+Math.cos(a)*.22,Math.sin(a)*.2,.045,.13,.085).rotation.x=a}}
 M(head,box,iron,0,.035,-.165,.3,.035,.03);
 M(head,sph,0x3a200d,0,-.125,-.075,.2,.11,.12);G.E.mouth=M(head,box,0x1a0505,0,-.088,-.136,.09,.012,.012);G.E.teeth=M(head,box,0xe8e0d0,0,-.084,-.143,.07,.008,.006);
 for(const x of[-.05,.05]){const e=new THREE.Mesh(sph,EYE);e.position.set(x,.002,-.18);e.scale.set(.03,.016,.012);head.add(e)}G.E.armR=G.E.arm;G.E.grip=grp(G.E.arm,0,-.6,-.05);G.E.sgrip=grp(g,-.45,1.2,-.36)}
// Обучающийся ИИ и архетипы
const ARCH={berserk:['Берсерк',.04],legion:['Щитоносец',.6],agile:['Ловкач',.22],brawler:['Вышибала',.12]};
const habits=()=>G.S.hab||(G.S.hab={atk:0,kick:0,blk:0,far:0,t:1,same:0,gap:1,last:0});
const learn=()=>G.S.round===1?.1:Math.min(1,.28+G.S.round*.036);
export function habit(k){const h=habits();h.atk*=.95;h.kick*=.95;h[k]++}
function setupEnemy(f){const r=G.S.round,c=champ();f.tall=r===1?1:clamp(R(.88,1.14)+Math.min(1,r/50)*.08,.88,1.22);f.wide=clamp(f.tall*R(.85,1.12)+(f.tall>1.1?.08:0),.82,1.34);f.mass=f.tall*f.wide;
 const hp=r===1?80:r<=10?125*(1+.15*(r-2)):275+(r-10)*6;f.dmg=(r===1?10:r<=10?15+2.25*(r-2):33+(r-10)*.4)*(c?1.1:1);f.max=f.hp=hp*(c?1.2:1)*(r===1?1:Math.pow(f.mass,.9));
 f.arch=(f.w===3||f.w===7)?'berserk':f.sh?'legion':f.mass>1.3?'brawler':(f.w===4||f.w===5||f.w===1)?'agile':['berserk','agile','brawler'][Math.random()*3|0];f.armor=r<3?0:Math.min(.3,(r-2)*.01);f.side=1;f.tm=0;f.cool=2;f.an=f.n;
 const plate=(o,y,d,h)=>{mk(cyl,0xc4c8d0,o,0,y,0,d,h,d).material=mats.steel};
 if(r>=5)for(const o of[f.foreR,f.foreL])plate(o,-.17,.14,.17);if(r>=10)for(const l of f.legs)plate(l.knee,-.23,.18,.26);if(r>=16){mk(sph,0xc4c8d0,f.armR,.04,.03,0,.32,.22,.34).material=mats.steel}
 note(ARCH[f.arch][0])}
function enemyKick(){if(G.E.kicking>0||G.E.cool>0)return;G.E.kicking=.4;G.E.kicked=false;G.E.cool=2.5;swoosh(.7)}
function hop(x,z){G.E.hop=.18;G.E.hx=x;G.E.hz=z;swoosh(.5)}
export function brain(dt){if(G.over||G.thr||!G.E.mass||G.lock>0||G.kneel>0||dt<=0)return;
 const h=habits(),lr=learn(),v=G.P.pos.clone().sub(G.E.pos).setY(0),d=v.length();v.normalize();const sx=v.z,sz=-v.x,a=G.E.arch;
 const fade=Math.exp(-dt/60);h.t=h.t*fade+dt;h.blk*=fade;h.far*=fade;if(G.P.held)h.blk+=dt;if(d>2.6)h.far+=dt;
 const kickR=h.kick/(h.atk+h.kick+2),blkR=h.blk/h.t,farR=h.far/h.t;
 G.E.cool-=dt;G.E.tm-=dt;if(G.E.tm<=0){G.E.tm=R(1,2.4);G.E.side*=-1}
 if(G.E.stun>0||G.E.broken.leg)return;
 if(G.E.an!==G.E.n){G.E.an=G.E.n;const now=performance.now()/1000,gap=now-h.last;h.last=now;habit('atk');if(gap<4){h.same=clamp(h.same+(Math.abs(gap-h.gap)<.2?.14:-.1),0,1);h.gap=gap}
  if(d<3&&Math.random()<h.same*lr*.7){if(Math.random()<.5){G.E.parry=.45}else hop(sx*G.E.side,sz*G.E.side);G.E.cd=Math.min(G.E.cd,.35)}}
 if(G.E.parry>0){G.E.parry-=dt;if(!G.E.swing)G.E.block=true}
 if(G.E.hop>0){G.E.hop-=dt;G.E.pos.x+=G.E.hx*7*dt;G.E.pos.z+=G.E.hz*7*dt}
 const move=(x,z,sp)=>{G.E.pos.x+=x*sp*dt/G.E.mass;G.E.pos.z+=z*sp*dt/G.E.mass;G.E.walk+=sp*dt};
 if(!G.E.swing){
  if(a==='berserk'&&d>1.7)move(v.x,v.z,1.1);
  if(a==='legion'&&d<3.6){const open=G.P.st<G.P.maxSt*.3||(G.P.swing&&G.P.swing.t>G.P.swing.wind);if(open)G.E.cd=Math.min(G.E.cd,.05);else if(!G.E.maimed)G.E.block=true}
  if(a==='agile'&&d>1.4&&d<4)move(sx*G.E.side,sz*G.E.side,2.3);
  if(a==='brawler'){if(d>1.3)move(v.x,v.z,.7);const q=Math.sign(G.E.pos.x*G.P.pos.z-G.E.pos.z*G.P.pos.x)||1;if(Math.hypot(G.P.pos.x,G.P.pos.z)>5&&d<3.5)move(sx*q,sz*q,1.2);if(d<1.7&&Math.random()<dt*.7)enemyKick()}
  if(blkR>.2&&G.P.held&&d<2&&Math.random()<dt*blkR*lr*4)enemyKick();else if(blkR>.2&&G.P.held&&d<3)move(sx*G.E.side,sz*G.E.side,2*lr)}
 if(a==='agile'&&G.E.was&&!G.E.swing)hop(-v.x,-v.z);G.E.was=!!G.E.swing;
 if(kickR>.2&&d<2.3&&!G.E.swing&&G.E.cool<=1&&Math.random()<dt*kickR*lr*6){hop(-v.x,-v.z);G.E.cool=2.5;G.E.cd=.3}
 if((G.P.w===4||G.P.w===5||farR>.4)&&d>2&&d<4.2&&G.E.cool<=0&&Math.random()<lr){G.E.cool=R(2.4,3.8);G.E.dash=.22;swoosh(.9);puff(G.E.pos.x,G.E.pos.z)}
 if(G.E.dash>0){G.E.dash-=dt;if(G.E.sh)G.E.block=true;if(d>1.3)move(v.x,v.z,8);if((G.P.w===4||G.P.w===5)&&d<1.8&&Math.random()<lr*.6){G.E.dash=0;G.P.swing=null;G.P.stun=.35;clang();G.shake=.25;note('Копьё отбито!')}}
 if(G.E.kicking>0){G.E.kicking-=dt;G.E.legs[1].rotation.x=1.5*Math.sin(Math.PI*clamp(1-G.E.kicking/.4,0,1));G.E.legs[1].knee.rotation.x=0;
  if(!G.E.kicked&&G.E.kicking<.2){G.E.kicked=true;if(d<2&&G.P.inv<=0){thud();G.P.hp=Math.max(1,G.P.hp-5);G.P.swing=null;G.P.held=false;G.P.stun=.5;G.P.pos.addScaledVector(v,.8);G.shake=.35;G.stop=.05;G.vigFlash=.3;note('Пинок врага!')}}}
 clampArena(G.E)}
export function enemy(dt){if(G.thr)return;const t=t01(),c=champ(),f=G.E;tickFighter(f,dt);f.block=false;
 const dx=G.P.pos.x-f.pos.x,dz=G.P.pos.z-f.pos.z,dist=Math.hypot(dx,dz)||1;
 let armX=0,speed=0,mx=dx/dist,mz=dz/dist;
 if(f.seen!==f.n){f.seen=f.n;if(!f.swing&&dist<3.5&&f.st>15&&Math.random()<(ARCH[f.arch]?.[1]??.2)+.3*learn()){f.bFrom=.18-.16*t;f.bFor=.7}}
 if(f.bFrom>0)f.bFrom-=dt;else if(f.bFor>0){f.bFor-=dt;f.block=f.stun<=0&&!f.swing}
 if(f.stun<=0&&live()){
  let d=Math.atan2(-dx,-dz)-f.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));f.yaw+=clamp(d,-4*dt,4*dt);
  if(f.st<(c?10:20)&&f.arch!=='berserk')f.retreat=true;if(f.st>55)f.retreat=false;
  f.cd-=dt;const loot=!f.maimed&&!f.w&&dist>2&&nearest(f,30,true),w=W[f.w];
  if(f.swing){const a=f.swing,before=a.t;a.t+=dt;armX=a.t<a.wind?2.7*a.t/a.wind:.7;
   if(before<a.wind-.1&&a.t>=a.wind-.1)swoosh(.6);
   if(before<a.wind&&a.t>=a.wind&&reach(f,G.P,w[1]))hurt(G.P,f,(f.dmg||10)*(a.heavy?1.3:.9)*(f.w?Math.sqrt(w[2]/24):.7),a.heavy);
   if(a.t>=a.end&&f.swing===a){f.swing=null;f.cd=R(.6,1.4)*(1-.5*t)*(c?.6:1)*(f.arch==='berserk'?.45:f.arch==='legion'?1.25:1)*(1.5-.5*learn())}}
  else if(loot){const x=loot.mesh.position.x-f.pos.x,z=loot.mesh.position.z-f.pos.z,l=Math.hypot(x,z);if(l<1)equip(f,loot);else{mx=x/l;mz=z/l;speed=3}}
  else if(f.panic){const tx=mz;mz=-mz-mx*.8;mx=-mx+tx*.8;speed=3}
  else if(f.retreat){mx=-mx;mz=-mz;speed=2.2}
  else if(dist>w[1]-.5)speed=f.block?1.5:2.8+t+(c?.5:0);
  else if(!f.block&&f.cd<=0){const heavy=(f.atk=(f.atk||0)+1)%(c||f.arch==='berserk'?2:3)===0;
   if(spend(f,w[3]*(heavy?1.6:1))){const wind=(.3+w[5]*.07)*(heavy?1.7:1)*(1-.35*t);f.swing={t:0,wind,end:wind+.35,heavy}}}}
 if(!f.mass)setupEnemy(f);
 f.mesh.scale.set(f.wide,f.tall,f.wide);if(f.swing&&!f.swing.sized){f.swing.sized=1;const k=Math.pow(f.mass,.7);f.swing.wind*=k;f.swing.end*=k}speed/=Math.sqrt(f.mass);
 const limp=f.hp<f.max*.35||f.broken.leg;if(limp)speed*=f.broken.leg?.4:.55;f.pos.x+=mx*speed*dt;f.pos.z+=mz*speed*dt;walked(f,speed*dt);
 if(dist<.9){f.pos.x-=dx/dist*(.9-dist);f.pos.z-=dz/dist*(.9-dist)}
 clampArena(f);f.flinch=(f.flinch||0)-dt;
 f.mesh.position.copy(f.pos);f.mesh.rotation.set(f.flinch>0?.12:0,f.yaw,f.stun>0?Math.sin(f.stun*12)*.1:0);
 const step=speed>0?Math.sin(f.walk*4.19)*.5:0;f.legs.forEach((l,i)=>{l.rotation.x+=((i?-step:step)-l.rotation.x)*Math.min(1,15*dt);l.knee.rotation.x=-Math.max(0,-l.rotation.x)*1.2});
 f.arm.rotation.x+=((f.block?1.4:armX)-f.arm.rotation.x)*Math.min(1,18*dt);f.arm.rotation.z=f.block?-.8:0;
 if(!G.E.lost.arm&&!G.E.broken.arm)G.E.foreR.rotation.x=f.swing?.55:.3;
 if(!f.sh&&!f.maimed&&!f.broken.arm&&(f.w===3||f.w===7||isLong(f.w))){f.left.rotation.x=f.arm.rotation.x*.85+.75;f.left.rotation.z=.85}else f.left.rotation.set(0,0,0);
 f.grip.rotation.x=limp&&!f.swing&&!f.block?-.85:0;
 if(limp){const w=speed>0?Math.abs(Math.sin(f.walk*4.19)):0;f.mesh.rotation.x-=.13;f.mesh.rotation.z+=w*.09;f.mesh.position.y=-w*.08;f.legs[1].rotation.x*=.25;f.legs[1].knee.rotation.x=-.35}
 if(f.broken.leg){f.legs[1].rotation.set(-.25,0,.3);f.legs[1].knee.rotation.set(.35,0,-.85);if(speed>0&&Math.random()<dt*9)setDecal(streaks,G.streakN++%90,f.pos.x+Math.cos(f.yaw)*.25,f.pos.z-Math.sin(f.yaw)*.25,.55,.18,Math.atan2(-mz,mx))}
 if(G.kneel>0){f.mesh.position.y=-.43;f.mesh.rotation.x=-.12;f.legs[0].rotation.x=1.5;f.legs[0].knee.rotation.x=-1.5;f.legs[1].rotation.x=0;f.legs[1].knee.rotation.x=-1.55}}
// Цельные конечности: трубка переменного радиуса, которая гнётся по суставам
export const ARM=[0,.088,.112,.1,.082,.08,.062,.054,.068,.064,.048,.037,.05,.044,0],LEG=[0,.125,.128,.115,.098,.08,.068,.07,.086,.082,.065,.05,.044,.042,0];
export const P0=V(0,0,0),P1=V(0,0,0),P2=V(0,0,0),Q0=V(0,0,0),Q1=V(0,0,0),C=V(0,0,0),T=V(0,0,0),N=V(0,0,0),B=V(0,0,0),NEXT=V(0,0,0);
function skin(j,rad){const n=rad.length,pos=new Float32Array(n*33),uv=[],idx=[];for(let i=0;i<n;i++)for(let k=0;k<11;k++){uv.push(k/10,1-i/(n-1));if(i<n-1&&k<10){const q=i*11+k;idx.push(q,q+1,q+11,q+1,q+12,q+11)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const m=new THREE.Mesh(g,SKIN_L);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;G.round.add(m);return{j,rad,m}}
function path(t,out){if(!skin.three)return out.lerpVectors(P0,P1,t);
 if(t<.36)return out.lerpVectors(P0,P1,t*2);if(t>.64)return out.lerpVectors(P1,P2,t*2-1);const u=(t-.36)/.28;Q0.lerpVectors(P0,P1,.72);Q1.lerpVectors(P1,P2,.28);return out.copy(Q0).multiplyScalar((1-u)*(1-u)).addScaledVector(P1,2*u*(1-u)).addScaledVector(Q1,u*u)}
function drawSkin(o,f=G.E){const[a,b,c]=o.j;a[0].localToWorld(P0.set(0,a[1],0));b[0].localToWorld(P1.set(0,b[1],0));skin.three=!!c;if(c)c[0].localToWorld(P2.set(0,c[1],0));
 const at=o.m.geometry.attributes.position,n=o.rad.length;N.set(1,0,0).applyQuaternion(a[0].getWorldQuaternion(TQ));
 for(let i=0;i<n;i++){const t=i/(n-1);path(t,C);path(Math.min(1,t+.03),NEXT);path(Math.max(0,t-.03),T);T.subVectors(NEXT,T).normalize();N.addScaledVector(T,-N.dot(T)).normalize();B.crossVectors(T,N);
  if(i<2)C.addScaledVector(T,i?-.03:-.075);const r=o.rad[i]*(f.wide||1);for(let k=0;k<11;k++){const q=k*.6283,cs=Math.cos(q)*r,sn=Math.sin(q)*r;at.setXYZ(i*11+k,C.x+N.x*cs+B.x*sn,C.y+N.y*cs+B.y*sn,C.z+N.z*cs+B.z*sn)}}
 at.needsUpdate=true;o.m.geometry.computeVertexNormals();const no=o.m.geometry.attributes.normal;for(let i=0;i<n;i++){const p=i*11,q=p+10,x=no.getX(p)+no.getX(q),y=no.getY(p)+no.getY(q),z=no.getZ(p)+no.getZ(q),l=Math.hypot(x,y,z)||1;no.setXYZ(p,x/l,y/l,z/l);no.setXYZ(q,x/l,y/l,z/l)}}
export const TQ=new THREE.Quaternion(),TQ2=new THREE.Quaternion(),MX=new THREE.Matrix4(),DOWN=V(0,-1,0);
export const torsoGeo=new THREE.LatheGeometry([[0,-.31],[.17,-.29],[.18,-.12],[.205,.02],[.265,.15],[.3,.26],[.29,.33],[.2,.39],[.1,.43],[.078,.47],[.075,.53]].map(p=>new THREE.Vector2(...p)),20);
torsoGeo.computeVertexNormals();
export function rig(g){const strip=o=>[...o.children].forEach(c=>{if(c.isMesh&&(c.material===SKIN_L||c.material===SKIN_T))o.remove(c)});
 strip(G.E.torso);const t=new THREE.Mesh(torsoGeo,SKIN_T);t.scale.z=.66;t.castShadow=t.receiveShadow=true;G.E.torso.add(t);
 const fr=G.E.foreR=new THREE.Group();fr.position.y=-.31;[...G.E.armR.children].forEach(c=>{if(c.position.y<-.32){c.position.y+=.31;fr.add(c)}});G.E.armR.add(fr);
 G.E.foreL=G.E.left.children.find(c=>c.isGroup);
 for(const o of[G.E.armR,fr,G.E.left,G.E.foreL,...G.E.legs,...G.E.legs.map(l=>l.knee)])strip(o);
 G.E.lost={};G.E.skins=[skin([[G.E.armR,0],[fr,0],[fr,-.29]],ARM),skin([[G.E.left,0],[G.E.foreL,0],[G.E.foreL,-.31]],ARM),...G.E.legs.map(l=>skin([[l,0],[l.knee,0],[l.knee,-.45]],LEG))];G.E.skins.forEach((o,i)=>o.m.material=LIMB[i])}
export function cutElbow(){const o=G.E.skins[0];G.round.remove(o.m);o.m.geometry.dispose();G.E.skins[0]=skin([[G.E.armR,0],[G.E.armR,-.31]],ARM.slice(0,7).concat(0));G.E.skins.push(skin([[G.E.foreR,0],[G.E.foreR,-.29]],[0,...ARM.slice(8)]))}
