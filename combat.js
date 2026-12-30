// Бой: оружие, удары, кровь, ragdoll
// Первая строка задаёт порядок загрузки модулей, не удаляйте и не переставляйте её
import './enemy.js?v=5';
import { $, G, NAMES, R, REC, V, W, champ, clamp, fresh, isLong, joy, keys, save, saveRec, t01 } from './state.js?v=5';
import { AC, chop, clang, creak, crowdCry, fanfare, flesh, grunt, initAudio, later, noise, roar, scream, squelch, swoosh, tearSound, thud, tone } from './audio.js?v=5';
import { SK, box, cam, canvasTex, cyl, daytime, domes, dummy, emperor, footprint, gate, gore, grp, lathe, lens, lensBlood, limb, mat, mats, mk, plane, pool, pools, prints, puff, put3, ren, scene, spGeo, spPos, spark, sparks, sph, splat, stains, steps, tun, wallStain, walls } from './arena.js?v=5';
import { ARM, DOWN, MX, SKIN_L, SKIN_T, T, TQ, TQ2, brain, buildEnemy, cleanSkin, cutElbow, habit, headHit, rig, torsoGeo, wound } from './enemy.js?v=5';
import { cleaners, dummyStrike, medics, resetCity, reward, startCrew } from './city.js?v=5';
import { dim, judge, panelOpen, setExplore } from './ui.js?v=5';

let heart=0,roared=false;
function resetDrama(){G.conc=G.kneel=0;roared=false;judge.style.display=dim.style.opacity='';judge.style.display='none';dim.style.opacity=0;ren.domElement.style.filter='';tun.visible=true;gate.position.y=0;creak()}
function beg(){G.E.judged=true;G.kneel=4;G.E.stun=4;G.E.swing=null;G.E.block=false;disarm(G.E,true);judge.style.display='flex';note('Суд Цезаря!');roar(4);if(document.pointerLockElement)document.exitPointerLock()}
function faceE(){G.P.yaw=Math.atan2(G.P.pos.x-G.E.pos.x,G.P.pos.z-G.E.pos.z);G.pitch=0}
export function execute(){if(!G.kneel||G.over)return;REC.killed++;saveRec();G.kneel=0;judge.style.display='none';G.verdict=-1;G.E.executed=true;G.over=true;G.P.held=G.P.block=false;G.P.swing=null;G.tear={t:0};roar(5)}
export function spare(){if(!G.kneel||G.over)return;G.verdict=1;G.kneel=0;REC.spared++;saveRec();judge.style.display='none';faceE();G.over=true;G.P.held=G.P.block=false;roar(6);G.excite=3;G.E.left.rotation.x=2.8;
 const jug=new THREE.Group();mk(sph,0xa67c2a,jug,0,0,0,.34,.42,.34);mk(cyl,0xa67c2a,jug,0,.27,0,.12,.2,.12);jug.position.set(G.P.pos.x*.5,5,G.P.pos.z-8);G.round.add(jug);toss(jug,V((G.P.pos.x-jug.position.x)*.6,2,4.5));
 note('Пощада! Кувшин: +30 HP');const fought=G.S.round,last=fought>=50;if(last)G.S=fresh();else{G.S.round++;G.S.pts+=3;G.S.w=G.P.w;G.S.sh=G.P.sh;G.S.heal=1;reward();G.S.hpf=1}REC.best=Math.max(REC.best,fought);saveRec();save();G.result={won:true,last,fought};G.endT=3.5;startCrew(medics)}
export function drama(dt,real){
 if(G.lock>0&&!G.over){const el=3.5-G.lock,k=clamp((el-1.7)/1.8,0,1),z=11.6-4.6*k*k*(3-2*k);gate.position.y=3*clamp(el/2,0,1);walked(G.P,Math.abs(G.P.pos.z-z));G.P.pos.z=z;G.P.yaw=G.pitch=0;ren.toneMappingExposure=.4+.75*k;if(el>1.4&&!roared){roared=true;roar(3.5)}}
 else if(tun.visible){tun.visible=false;ren.toneMappingExposure=1.15}
 spark.forEach((o,i)=>{o.t-=dt;o.v.y-=9*dt;o.p.addScaledVector(o.v,dt);spPos.set(o.t>0?[o.p.x,o.p.y,o.p.z]:[0,-9,0],i*3)});spGeo.attributes.position.needsUpdate=true;
 if(G.conc>0){G.conc=Math.max(0,G.conc-real);const k=Math.min(1,G.conc);ren.domElement.style.filter=k?`blur(${(k*2.2).toFixed(1)}px) brightness(${1-.2*k})`:'';dim.style.opacity=k*.8;
  if((heart-=real)<=0){heart=.75;tone(58,.16,1,'sine',36);setTimeout(()=>tone(50,.18,.7,'sine',32),170)}}
 if(G.kneel>0&&!G.over){G.kneel-=dt;if(G.kneel<=0){judge.style.display='none';G.E.stun=0}}}
// Травмы
const free=[];
export function emit(p,v,sz){const d=free.pop()||{p:V(0,0,0),v:V(0,0,0)};d.p.copy(p);d.v.copy(v);d.life=2;d.s=sz;G.drops.push(d);if(G.drops.length>400)free.push(G.drops.shift())}
const AP=V(0,0,0),AD=V(0,0,0),AV=V(0,0,0),AQ=new THREE.Quaternion();
function artery(o,x,y,z,dx,dy,dz){if(G.arteries.length>=3)G.arteries.shift();G.arteries.push({o,at:V(x,y,z),dir:V(dx,dy,dz).normalize(),t:0,acc:0})}
export function bleed(dt){G.arteries=G.arteries.filter(a=>{a.t+=dt;a.acc+=dt*170*Math.pow(Math.max(0,Math.sin(a.t*8.2)),3)*(1-a.t/7);a.o.localToWorld(AP.copy(a.at));AD.copy(a.dir).applyQuaternion(a.o.getWorldQuaternion(AQ));
 while(a.acc>=1){a.acc--;AV.copy(AD).multiplyScalar(R(2.4,3.6));AV.x+=R(-.25,.25);AV.y+=R(.5,1.1);AV.z+=R(-.25,.25);emit(AP,AV,R(.018,.042))}return a.t<7})}
function fracture(leg){if(G.E.broken[leg?'leg':'arm']||G.E.lost[leg?'leg':'arm'])return;G.E.broken[leg?'leg':'arm']=true;chop();scream();G.E.stun=.9;G.E.swing=null;note(leg?'Перелом ноги!':'Перелом руки!');
 if(!leg){disarm(G.E,true);G.E.maimed=true;G.E.panic=false;G.E.arm=G.E.left;G.E.armR.rotation.set(.15,0,.35);G.E.foreR.rotation.set(-.5,0,1.35)}}
function trauma(w,heavy){const z=G.pitch>.12?'neck':G.pitch<-.15?'leg':['chest','chest','shoulder','arm'][Math.random()*4|0],side=Math.random()<.5?0:1,leg=side?G.E.legs[1]:G.E.legs[0];
 if(z==='leg')wound(3+side,R(90,170),R(30,110),w);else if(z==='arm')wound(1+side,R(60,190),R(50,180),w);else wound(0,z==='shoulder'?(side?180:76):R(100,156),z==='neck'?R(20,40):z==='shoulder'?R(55,80):R(75,190),w);
 const blade=w>0&&w!==6&&w!==7;if(blade&&(heavy||Math.random()<.3)){if(z==='neck')artery(G.E.torso,.04,.43,-.08,.5,.3,-1);else if(z==='shoulder')artery(G.E.torso,side?.27:-.27,.28,-.1,side?1:-1,.3,-.7);else if(z==='leg')artery(leg,0,-.22,-.11,side?.5:-.5,0,-1)}
 if((w===3||w===6||w===7)&&heavy&&(z==='leg'||z==='arm')&&Math.random()<.6)fracture(z==='leg');
 G.P.bl=Math.min(16,(G.P.bl||0)+(w?2:3));if(G.E.pos.distanceTo(G.P.pos)<2.2&&w)lensBlood(heavy?5:2,true)}
function severHand(){if(G.E.lost.arm)return;G.E.lost.arm=G.E.wrist=true;const fr=G.E.foreR,o=G.E.skins[0];o.j[2]=[fr,-.21];o.rad=ARM.slice(0,12).concat(.042,.036,0);
 const h=grp(fr,0,-.29,0);mk(sph,0xc08760,h,0,0,0,.11,.13,.09);for(let i=0;i<4;i++)mk(cyl,0xc08760,h,-.036+i*.024,-.085,0,.022,.09,.022);mk(sph,0xc00808,h,0,.065,0,.08,.04,.08);
 const st=grp(fr,0,-.21,0);mk(sph,0xd00808,st,0,0,0,.09,.06,.09);G.round.attach(h);toss(h,V(R(-2,2),3,R(-2,2)));disarm(G.E,true);G.E.maimed=true;G.E.swing=null;G.E.stun=.8;G.E.panic=Math.random()<.5;G.E.arm=G.E.left;artery(st,0,0,0,0,-1,-.6);chop();scream();roar(4);G.excite=3;note('Кисть отрублена!')}
const lowerGeo=new THREE.LatheGeometry([[0,-.31],[.17,-.29],[.18,-.12],[.195,-.03]].map(p=>new THREE.Vector2(...p)),20),upperGeo=new THREE.LatheGeometry([[.195,-.03],[.205,.02],[.265,.15],[.3,.26],[.29,.33],[.2,.39],[.1,.43],[.078,.47],[.075,.53]].map(p=>new THREE.Vector2(...p)),20);
function bisect(){G.E.split=true;const t=G.E.torso,hips=G.E.hips=grp(G.E.mesh,0,1.25,0);[...t.children].forEach(c=>{if(c.position.y<-.05)hips.add(c)});
 t.children.find(c=>c.geometry===torsoGeo).geometry=upperGeo;mk(lowerGeo,0xa46b47,hips,0,0,0,1,1,.66).material=SKIN_T;for(const g of[t,hips])mk(sph,0x8a0505,g,0,-.03,0,.39,.07,.26);
 artery(t,0,-.05,0,0,-1,-.3);artery(hips,0,-.02,0,0,1,-.2);if(!G.E.tear){chop();scream();roar(7)}G.excite=3;G.slow=1.4;note('Разрублен пополам!');
 const gut=new THREE.MeshPhongMaterial({color:0xa8404a,shininess:110,specular:0xffaaaa});
 for(const[g,d]of[[t,-1],[hips,1]])for(let i=0;i<4;i++){const x=R(-.11,.11),z=R(-.07,.07),m=mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0,1,2,3,4].map(n=>V(x+(n?R(-.09,.09):0),-.03+d*n*.085,z+(n?R(-.07,.07):0)))),24,R(.022,.034),7),0x8a0505,g,0,0,0,1,1,1);m.material=gut}
 const c=t.getWorldPosition(V(0,0,0));for(let i=0;i<9;i++){const m=mk(sph,i%2?0x8a0505:0xa8404a,G.round,c.x,c.y,c.z,R(.05,.13),R(.04,.08),R(.05,.12));toss(m,V(R(-2,2),R(1,3),R(-2,2)))}}
export const puddles=[0,1].map(()=>{const m=new THREE.Mesh(plane,splat);m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);return m});
export function weapon(k){const g=new THREE.Group(),iron=0xc4c8d0,wood=0x55331a,br=0xa67c2a,P=(x,y,sx,sy,sz,c)=>{const m=mk(box,c,g,x,y,0,sx,sy,sz);if(c===iron)m.material=mats.steel;return m};
 if(k!==6)for(let y=-.09;y<.1;y+=.03)mk(cyl,0x3a200d,g,0,y,0,.075,.02,.075).rotation.z=.25;
 if(k===1){P(0,0,.045,.16,.045,wood);P(0,.26,.07,.32,.02,iron)}
 if(k===2){P(0,0,.05,.2,.05,wood);P(0,.11,.24,.04,.06,br);P(0,.5,.09,.75,.025,iron)}
 if(k===3){P(0,.35,.06,1,.06,wood);P(.14,.72,.3,.28,.04,iron)}
 if(k===4){P(0,.5,.045,2.2,.045,wood);P(0,1.72,.08,.25,.03,iron)}
 if(k===5){P(0,.4,.05,2,.05,wood);P(0,1.4,.36,.04,.04,br);for(const x of[-.16,0,.16])P(x,1.6,.035,.38,.035,iron)}
 if(k===7){P(0,.35,.065,1,.065,wood);P(0,.82,.36,.2,.18,iron);P(0,.82,.4,.07,.2,br)}
 if(k===6){P(0,0,.55,.7,.07,0x80120c);mk(sph,br,g,0,0,.04,.18,.18,.14)}
 return g}
const armGeo=new THREE.LatheGeometry([[0,-.43],[.06,-.41],[.064,-.3],[.057,-.18],[.047,-.08],[.042,-.02],[.048,.03],[.04,.08],[0,.09]].map(p=>new THREE.Vector2(...p)),16);
armGeo.computeVertexNormals();
function smoothHand(g,a,s){const sk=mat(0xc08760);for(const c of[...g.children])if(c.isMesh&&c.material===sk)g.remove(c);
 for(const c of a.children)if(c.material===sk)Object.assign(c,{geometry:armGeo}).position.set(0,0,0);
 mk(sph,0xc08760,g,.025*s,0,.022,.11,.16,.095);
 const tube=(pts,r)=>{const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(p[0]*s,p[1],p[2]))),12,r,8);geo.computeVertexNormals();mk(geo,0xc08760,g,0,0,0,1,1,1)};
 for(let i=0;i<4;i++){const y=.052-i*.035;tube([[.05,y,.02],[.02,y,-.05],[-.04,y,-.042],[-.052,y,-.008],[-.02,y,.018]],.0175)}
 tube([[.03,.04,.035],[-.02,.085,.015],[-.05,.07,-.02],[-.035,.045,-.045]],.021)}
export const hands=[1,-1].map(s=>{const g=grp(cam,.34*s,-.34,-.65),skin=0xc08760;
 mk(sph,skin,g,.025*s,0,.025,.11,.15,.1);
 for(let i=0;i<4;i++){const y=.052-i*.035;mk(cyl,skin,g,0,y,-.04,.033,.1,.033).rotation.z=1.57;mk(sph,skin,g,-.05*s,y,-.025,.036,.036,.045)}
 mk(cyl,skin,g,-.035*s,.07,0,.04,.09,.04).rotation.z=.9*s;
 const a=grp(g,.03*s,-.02,.05);a.rotation.x=-1.25;limb(a,skin,.048,.07,.42);limb(a,0x55331a,.063,.078,.2,-.1);
 for(const y of[-.11,-.2,-.29])mk(cyl,0xa67c2a,a,0,y,0,.165,.018,.165);
 for(let i=0;i<4;i++)mk(sph,skin,g,.052*s,.052-i*.035,-.045,.034,.032,.05);
 for(const y of[-.11,-.2,-.29])for(let i=0;i<6;i++)mk(sph,0xc4c8d0,a,Math.cos(i*1.047)*.083,y,Math.sin(i*1.047)*.083,.018,.018,.018);
 g.dirt=[...Array(9)].map((v,i)=>{const m=i<3?mk(sph,0x6e0404,g,.072*s,R(-.05,.06),R(-.01,.05),.012,R(.02,.05),R(.02,.04)):mk(sph,i%3?0x6e0404:0x3a200d,a,R(-.03,.03),R(-.4,-.02),.06,R(.02,.05),R(.03,.08),.012);m.visible=false;return m});
 smoothHand(g,a,s);g.gore=[...Array(16)].map((v,i)=>{const m=i<8?mk(sph,0x6e0404,g,s*R(-.035,.025),.052-(i%4)*.035,-.067,.022,.018,.008):i<11?mk(sph,0x6e0404,g,.081*s,R(-.05,.06),R(0,.05),.008,R(.03,.07),R(.02,.05)):mk(sph,0x6e0404,a,R(-.03,.03),R(-.3,-.04),.064,R(.025,.05),R(.05,.12),.01);m.visible=false;return m});
 g.traverse(o=>o.castShadow=false);g.hold=grp(g,0,0,0);return g});
export const note=t=>{$('note').textContent=t;G.noteT=1};
function fighter(z,yaw){return{pos:V(0,0,z),yaw,hp:100,max:100,st:100,maxSt:100,regen:18,regenAt:0,w:0,sh:false,block:false,gore:[],lost:{},broken:{},inv:0,stun:0,cd:G.lock+1,swing:null,walk:0,n:0}}
export function showWeapons(f){const[a,b]=f===G.P?[hands[0].hold,hands[1].hold]:[f.grip,f.sgrip];a.clear();b.clear();
 if(f.w){const m=weapon(f.w);m.rotation.x=f===G.P?(isLong(f.w)?-1.35:-.6):-1.1;a.add(m);if(f===G.P&&f.w>=3)mk(cyl,0x55331a,m,0,-.2,0,.045,.34,.045).castShadow=false;if(f===G.P)f.gore.forEach(x=>smearMesh(m,x))}if(f.sh)b.add(weapon(6));if(f===G.P)hands.forEach(h=>h.traverse(o=>o.castShadow=false))}
function toss(mesh,v,item){G.bodies.push({mesh,v,spin:V(R(-6,6),R(-3,3),R(-6,6)),item,rest:false})}
function dropItem(k,pos,v){const m=weapon(k);m.position.copy(pos);G.round.add(m);const it={k,mesh:m};G.items.push(it);toss(m,v,it)}
function disarm(f,quiet){const k=f.w||(f.sh?6:0);if(!k)return;if(f.w)f.w=0;else f.sh=false;showWeapons(f);dropItem(k,f.pos.clone().setY(1.2),V(R(-4,4),3,R(-4,4)));if(!quiet)note(f===G.P?'Оружие выбито!':'Враг обезоружен!')}
export function equip(f,it){if(f===G.P&&AC){tone(1400,.12,.2,'square',900);noise(.08,3000,.2,'highpass')}const k=it.k;G.items.splice(G.items.indexOf(it),1);G.bodies=G.bodies.filter(b=>b.item!==it);G.round.remove(it.mesh);
 const old=k===6?(f.sh?6:0):f.w;if(old)dropItem(old,f.pos.clone().setY(1),V(0,2,0));if(k===6)f.sh=true;else{f.w=k;f.gore=[]}showWeapons(f)}
export const nearest=(f,max,noShield)=>G.items.filter(i=>!(noShield&&i.k===6)).map(i=>[Math.hypot(i.mesh.position.x-f.pos.x,i.mesh.position.z-f.pos.z),i]).filter(a=>a[0]<max).sort((a,b)=>a[0]-b[0])[0]?.[1];
export function startRound(){if(G.cleaning&&!G.cleaning.done){note('Уборка арены ещё не закончена');return}G.cleaning=null;initAudio();if(!G.patients.some(p=>p.fighter===G.E))G.E?.skins?.forEach(o=>o.m.geometry.dispose());scene.remove(G.round);G.round=new THREE.Group();scene.add(G.round);G.bodies=[];G.items=[];free.push(...G.drops);G.drops=[];G.decals=[];G.corpse=null;G.printN=G.stainN=0;prints.count=gore.count=stains.count=domes.count=G.domeN=0;G.fountains=[];pools.length=G.smallN=0;G.grow=[];dummy.scale.set(0,0,0);dummy.updateMatrix();clearDecals();cleanSkin();G.arteries=[];puddles.forEach(p=>p.visible=false);SKIN_L.roughness=SKIN_T.roughness=.85;G.cheerT=G.excite=0;G.crowdMoved=true;
 resetCity();daytime();lens.forEach(o=>{o.life=0;o.e.style.display='none'});resetAction();setExplore(false);fanfare([196,262,330]);G.lock=3.5;G.over=false;G.stop=G.slow=G.shake=G.vigFlash=G.kick=0;G.tense=false;G.result=null;G.pitch=0;
 let n;do n=NAMES[Math.random()*NAMES.length|0];while(G.ename.endsWith(n));G.ename=(champ()?'Чемпион ':'')+n;
 const L=G.S.L,t=t01(),c=champ();
 G.P=fighter(11.6,0);if(G.S.heal)G.P.hp=G.P.max=130;G.P.hp=G.P.max*(G.S.hpf??1);resetDrama();G.P.maxSt=G.P.st=(100+6*L[1])*(G.S.fed?1.15:1);G.P.regen=18+.8*L[1];G.P.w=G.S.w;G.P.sh=G.S.sh;G.P.gore=(G.S.gore||[]).slice();G.P.dodge=0;G.P.press=G.P.last=-9;G.P.held=false;cam.rotation.set(0,0,0);
 G.E=fighter(-11,Math.PI);G.E.hp=G.E.max=(90+210*t)*(c?1.5:1);G.E.st=G.E.maxSt=100+60*t+(c?40:0);G.E.regen=18+10*t;
 const g=G.E.mesh=new THREE.Group();G.round.add(g);buildEnemy(g,c);g.traverse(o=>{if(o.material===mats[0xa46b47])o.material=SKIN_L});G.E.chest.material=SKIN_T;rig(g);
 G.E.w=G.S.round<3?2:G.S.round>6&&Math.random()<.15?7:1+(Math.random()*5|0);G.E.sh=c||(G.S.round>2&&Math.random()<.22&&G.E.w<3);g.position.copy(G.E.pos);g.rotation.y=G.E.yaw;showWeapons(G.P);showWeapons(G.E);
 const kinds=[1,2,3,4,5,6,7];for(let i=2+(Math.random()*2|0);i>0;i--){const k=kinds.splice(Math.random()*kinds.length|0,1)[0];dropItem(k,V(R(-6,6),.6,R(-4,7)),V(0,0,0))}
 $('menu').style.display='none'}
const facing=(a,b,deg)=>{const dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z,d=Math.hypot(dx,dz)||1;return(-Math.sin(a.yaw)*dx-Math.cos(a.yaw)*dz)/d>Math.cos(deg*Math.PI/180)};
export const reach=(a,b,r)=>a.pos.distanceTo(b.pos)<=r&&facing(a,b,45);
export const spend=(f,v)=>{if(f.st<v)return false;f.st-=v;f.regenAt=.6;return true};
function push(f,from,d){if(f.mass)d/=f.mass*f.mass;const v=f.pos.clone().sub(from.pos).setY(0).normalize();f.pos.addScaledVector(v,d)}
const shape=(n,streak)=>{const m=splat.clone();m.map=canvasTex(128,x=>{x.fillStyle='#fff';const dot=(a,b,rx,ry,r=0)=>{x.beginPath();x.ellipse(a,b,rx,ry,r,0,7);x.fill()};
 if(streak){dot(40,64,22,14);for(let i=0;i<9;i++)dot(62+i*7,64+R(-7,7),9-i*.8,4-i*.3)}else{for(let i=0;i<8;i++)dot(64+R(-18,18),64+R(-18,18),R(3,11),R(3,9),R(0,3));for(let i=0;i<14;i++){const a=R(0,7),d=R(26,58);dot(64+Math.cos(a)*d,64+Math.sin(a)*d,R(2,6),R(1,3),a)}}});return pool(plane,m,n)};
export const streaks=shape(90,true),specks=shape(90,false);
export function setDecal(mesh,i,x,z,sx,sy,a){dummy.position.set(x,.013+Math.random()*.007,z);dummy.rotation.set(-Math.PI/2,0,a);dummy.scale.set(sx,sy,1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.instanceMatrix.needsUpdate=true}
function clearDecals(){for(const[m,n]of[[stains,40],[streaks,90],[specks,90]]){for(let i=0;i<n;i++)setDecal(m,i,0,0,0,0,0);m.count=n}}
function stain(x,z,sx,sy,ang){if(sx>.55){const i=G.stainN++%40;sx*=1.6;sy*=1.6;pools[i]={x,z,r:Math.min(sx,sy)*.35};setDecal(stains,i,x,z,sx,sy,R(0,6));if(sx>1.6){dummy.position.set(x,.005,z);dummy.rotation.set(0,R(0,6),0);dummy.scale.set(sx*.4,.028,sy*.38);dummy.updateMatrix();domes.setMatrixAt(G.domeN++%4,dummy.matrix);domes.count=Math.min(4,G.domeN);domes.instanceMatrix.needsUpdate=true}}
 else if(ang!==undefined&&Math.random()<.6)setDecal(streaks,G.streakN++%90,x,z,sx*2.4,sy*1.7,ang);else setDecal(specks,G.smallN++%90,x,z,sx*1.8,sy*1.8,R(0,6))}
function blood(f){const away=f.pos.clone().sub((f===G.P?G.E:G.P).pos).setY(0).normalize(),y=R(1.1,1.6);
 for(let i=0;i<42;i++)emit(f.pos.clone().setY(y).addScaledVector(away,-.25),away.clone().multiplyScalar(R(.3,3.5)).add(V(R(-1.3,1.3),R(-.3,2.8),R(-1.3,1.3))),R(.02,.055));
 if(G.drops.length>400)G.drops.splice(0,G.drops.length-400);
 stain(f.pos.x+away.x*R(0,.8),f.pos.z+away.z*R(0,.8),R(.4,1),R(.3,.8))}
const CUT={arm:[.33,1.56,1,.3],left:[-.33,1.56,-1,.3],head:[0,1.73,0,1],leg:[.13,.9,.6,-.2]};
function sever(k){if(G.E.lost[k])return;G.E.lost[k]=true;const[x,y,dx,dy]=CUT[k],node=k==='leg'?G.E.legs[1]:{arm:G.E.armR,left:G.E.left,head:G.E.head}[k];
 const elbow=k==='arm'&&Math.random()<.5,stump=elbow?grp(G.E.armR,0,-.31,0):grp(G.E.mesh,x,y,0);if(elbow){G.E.elbow=true;cutElbow()}mk(sph,0xc00808,stump,0,0,0,.17,.1,.17);mk(cyl,0xe01010,stump,0,.03,0,.11,.07,.11);if(!elbow&&(k==='arm'||k==='left'))stump.rotation.z=-1.57*dx;
 const part=elbow?G.E.foreR:node;mk(sph,0xc00808,part,0,k==='head'?-.15:0,0,.15,.08,.15);G.round.attach(part);if(!elbow)G.E.torso.attach(stump);
 const away=G.E.pos.clone().sub(G.P.pos).setY(0).normalize();
 toss(part,away.multiplyScalar(R(1.5,3.5)).add(V(Math.cos(G.E.yaw)*dx*2,k==='head'?5:3,-Math.sin(G.E.yaw)*dx*2)));
 G.fountains.push({stump,dir:V(dx,dy,0).normalize(),t:2,acc:0});stain(G.E.pos.x,G.E.pos.z,1.9,1.6);
 chop();roar(4);crowdCry(true);G.excite=3;G.shake=.5;G.stop=.07;
 if(k==='arm'){disarm(G.E,true);G.E.maimed=true;G.E.swing=null;G.E.block=false;G.E.stun=.7;G.E.panic=Math.random()<.5;G.E.arm=G.E.left;note('Рука отрублена! Заберите оружие')}
 else if(k==='head')note('Обезглавлен!')}
function spray(dt){G.fountains=G.fountains.filter(o=>{o.t-=dt;o.acc+=dt*110*Math.min(1,o.t);const p=o.stump.getWorldPosition(V(0,0,0)),d=o.dir.clone().applyQuaternion(o.stump.parent.getWorldQuaternion(new THREE.Quaternion()));
 while(o.acc>=1){o.acc--;emit(p.clone(),d.clone().multiplyScalar(R(1.5,3.6)).add(V(R(-.5,.5),R(0,1.6),R(-.5,.5))),R(.022,.05))}
 if(G.drops.length>400)G.drops.splice(0,G.drops.length-400);return o.t>0})}
// Кровь на клинке игрока: x, y, ширина, длина, толщина
const BLADE={1:[0,.26,.07,.32,.02],2:[0,.5,.09,.75,.025],3:[.14,.72,.3,.28,.04],4:[0,1.72,.08,.25,.03],5:[0,1.6,.035,.38,.035],7:[0,.82,.36,.2,.18]};
function smearMesh(g,m){const o=mk(box,0x6e0404,g,...m);o.castShadow=false;return o}
function smear(){const b=BLADE[G.P.w];if(!b||G.P.gore.length>=12)return;const[x,y,w,h,d]=b,sw=w*R(.45,1),sh=h*R(.12,.3),m=[x+(G.P.w===5?[-.16,0,.16][G.P.gore.length%3]:R(-.5,.5)*(w-sw)),y+R(-.5,.5)*(h-sh),0,sw,sh,d+.004+G.P.gore.length*.0003];G.P.gore.push(m);const o=smearMesh(hands[0].hold.children[0],m);G.grow.push({m:o,y:o.scale.y,t:0});o.scale.y=.001}
export function hurt(d,a,dmg,heavy){if(G.over||d.hp<=0||d.inv>0||(d===G.E&&G.kneel>0))return;grunt(d===G.P?125:170/(G.E.mass||1),d===G.P?.4:.3);if(a===G.E)dmg*=Math.pow(G.E.mass||1,.8);if(d===G.P)dmg*=1-.08*(G.S.armor||0);if(a===G.P&&G.S.sharp)dmg*=1.1;if(d===G.E)dmg*=1-(G.E.armor||0);
 if(a===G.P&&(G.P.w===4||G.P.w===5)&&G.E.pos.distanceTo(G.P.pos)<1.6){dmg*=.45;note('Слишком близко для древка')}
 const front=facing(d,a,70),now=performance.now()/1000;
 if(d===G.P&&G.P.held&&!G.P.swing&&front&&now-G.P.press<.25+.004*G.S.L[5]){clang();clang();sparks(a,d);note('Парирование!');if(now-G.P.press<.1+.006*G.S.L[5])disarm(a,true);a.st=Math.max(0,a.st-35);a.regenAt=1;push(a,d,1);clampArena(a);a.stun=1.2;a.swing=null;G.shake=.2;G.stop=.05;return}
 const exhausted=d.st<10,guard=d.block&&front;let blocked=guard&&spend(d,dmg*.6);
 if(blocked){let r=d.sh?1:d===G.P?Math.min(.95,.7+.01*G.S.L[4]):.7;if(a.w===3||a.w===7)r=d.sh?.65:.3;dmg*=1-r}else if(guard){d.st=0;dmg*=.5}
 d.hp=Math.max(0,d.hp-dmg);const blade=a.w>0;if(blocked&&d===G.E&&G.E.arch==='legion'){G.E.cd=.05;G.E.bFor=0;G.E.parry=0}
 if(blocked&&blade&&(d.w||d.sh))clang();else if(blade&&!blocked)flesh();else thud();
 if(dmg>0&&(!blocked||a.w===3))blood(d);if(d===G.E&&a===G.P&&!blocked&&dmg>0)trauma(a.w,heavy);if(a===G.P&&blade&&!blocked){smear();if(!G.E.lost.head&&G.E.head.children.length<60)mk(box,0x6e0404,G.E.head,R(-.11,.11),R(.02,.17),-.165,R(.02,.06),R(.03,.09),.012)}
 if(heavy)G.kick=d===G.P?9:-8;if(d===G.E&&heavy&&G.lastCrit&&!blocked&&!G.E.lost.head)headHit();if(d===G.P&&!blocked&&dmg>0)lensBlood(heavy||d.hp<30?5:2);
 if(d===G.E||heavy&&blade)G.stop=.05;
 if(d===G.E)G.excite=Math.max(G.excite,heavy?1:.7);
 push(d,a,(heavy?.4:.12)*(a===G.P?1+.06*G.S.L[0]:1));
 if(d===G.P){G.shake=heavy?.35:blocked?.07:.16;if(dmg>0)G.vigFlash=(blocked?.35:heavy?.85:.6)*(d.hp<30?1.4:1)}else{G.shake=heavy?.4:.24;d.flinch=.2;crowdCry(heavy)}
 if(d===G.P&&d.hp>0&&(heavy&&!blocked||d.hp<25&&d.hp+dmg>=25))G.conc=2;
 if(d===G.E&&d.hp>0&&d.hp<d.max*.12&&!d.judged){beg();return}
 if(d.hp>0){if(d===G.E&&a===G.P&&blade&&!blocked&&(G.lastCrit||d.hp<d.max*.4)&&Math.random()<.35){if(Math.random()<.34)severHand();else sever('arm')}if(heavy&&exhausted&&(d===G.E||guard)){disarm(d);d.stun=.6;d.swing=null}return}
 finish(d===G.E,a)}
function finish(won,killer){G.over=true;later(900,()=>fanfare(won?[262,330,392,523]:[196,165,131,98]));G.endT=won?3.2:1;if(won){if(G.E.tear)later(1700,()=>roar(5));else roar(6);G.excite=6}G.P.held=G.P.block=false;
 const loser=won?G.E:G.P,v=loser.pos.clone().sub(killer.pos).setY(0).normalize();disarm(loser,true);if(loser.sh)disarm(loser,true);
 if(won){G.slow=1;G.shake=.55;blood(G.E);blood(G.E);if(G.E.tear)bisect();else if(G.lastCrit&&!G.E.executed&&(killer.w===2||killer.w===3)&&Math.random()<.5)bisect();else if(!G.E.executed&&killer.w>0&&Math.random()<.6){const c=['head','head','arm','left','leg'].filter(k=>!G.E.lost[k]);sever(c[Math.random()*c.length|0])}G.corpse=ragdoll(v);if(G.E.tear)G.corpse.prev.forEach((q,i)=>q.addScaledVector(G.E.tear,i>0&&i<9?-.028:.028))}
 const fought=G.S.round,last=won&&fought>=50;
 if(won){REC.best=Math.max(REC.best,fought);saveRec()}
 if(!won||last)G.S=fresh();else{G.S.round++;G.S.pts+=3;G.S.w=G.P.w;G.S.sh=G.P.sh;G.S.heal=0;reward()}
 save();G.result={won,last,fought};startCrew(cleaners)}
// Пинок, бросок, расправа
const leg=grp(cam,.14,-1.2,-.3);
put3(leg,lathe([[.06,-.35],[.085,-.1],[.075,.1],[.1,.35]],14),SK,0,0,0).rotation.x=1.57;
put3(leg,cyl,mats.steel,0,0,-.17,.17,.28,.17).rotation.x=1.57;
put3(leg,box,SK,0,.02,-.4,.12,.2,.08);
put3(leg,box,0x55331a,0,.02,-.45,.15,.25,.04);
put3(leg,box,0x3a200d,0,.06,-.39,.14,.03,.1);
leg.visible=false;
export function doKick(){const drill=G.explore&&G.P&&!panelOpen();if((!live()&&!drill)||G.thr||G.kickT>0||(!drill&&!spend(G.P,18)))return;G.kickT=.45;G.kicked=false;if(!drill)habit('kick');swoosh(.7)}
function tryThrow(){if(G.over||G.thr||G.kneel>0||G.E.hp<=0||G.E.pos.distanceTo(G.P.pos)>2.4)return;const low=G.E.hp<G.E.max*.25||G.E.st<G.E.maxSt*.25;if(Math.random()<(low?.45:.17)/(G.E.mass*G.E.mass||1)){G.thr={t:0,v:null};G.E.swing=null;grunt(100,.5);note('Бросок!')}}
function throwStep(dt){const T=G.thr;T.t+=dt;const fwd=V(-Math.sin(G.P.yaw),0,-Math.cos(G.P.yaw));
 if(T.t<.6){const k=T.t/.6;G.E.pos.lerp(G.P.pos.clone().addScaledVector(fwd,1.3),Math.min(1,8*dt));G.E.mesh.position.copy(G.E.pos).setY(1.5*k);G.E.mesh.rotation.set(0,G.P.yaw,1.4*k);for(const h of hands){h.position.y=-.29+.35*k;h.position.z=-.8}return}
 if(!T.v){T.v=fwd.multiplyScalar(8).setY(2.5);T.y=1.5;swoosh(1.4)}
 if(!T.down){T.v.y-=12*dt;G.E.pos.addScaledVector(T.v,dt);G.E.pos.y=0;T.y+=T.v.y*dt;const hitWall=Math.hypot(G.E.pos.x,G.E.pos.z)>12.2;clampArena(G.E);
  if(T.y<=.2||hitWall){T.down=T.t;T.y=.2;thud();squelch(.35,.5);puff(G.E.pos.x,G.E.pos.z);G.shake=.4;stain(G.E.pos.x,G.E.pos.z,1.3,1);if(hitWall)for(let i=0;i<7;i++)wallStain(V(G.E.pos.x+R(-.6,.6),R(.5,2),G.E.pos.z+R(-.6,.6)));G.E.hp=Math.max(0,G.E.hp-18);if(G.E.hp<=0){G.thr=null;finish(true,G.P);return}}
  G.E.mesh.position.copy(G.E.pos).setY(T.y);G.E.mesh.rotation.set(0,G.P.yaw,1.45)}
 else if(T.t-T.down>.8){G.E.stun=.5;G.thr=null}}
function tearStep(dt){const T=G.tear;T.t+=dt;const t=T.t,fwd=G.E.pos.clone().sub(G.P.pos).setY(0).normalize();G.P.yaw=Math.atan2(-fwd.x,-fwd.z);
 if(G.P.pos.distanceTo(G.E.pos)>1.35&&t<.8){G.P.pos.addScaledVector(fwd,4*dt);walked(G.P,4*dt)}
 const k=clamp((t-.7)/.9,0,1),c=G.P.pos.clone().addScaledVector(fwd,1.35).setY(1+1.35*k);G.pitch=.3*k;
 if(k>0){G.E.mesh.rotation.set(0,G.P.yaw,1.45*k);G.E.mesh.position.copy(c).sub(V(0,1.15,0).applyQuaternion(G.E.mesh.quaternion))}
 const pull=clamp((t-1.6)/.5,0,1),[r,h]=hands;r.position.set(.22+.2*pull,-.3+.42*k,-.8);h.position.set(-.22-.2*pull,-.3+.42*k,-.8);if(t>1.6&&!T.groan){T.groan=true;squelch(.6,.35);scream()}
 if(t>2.1){G.tear=null;G.E.tear=V(Math.cos(G.P.yaw),0,-Math.sin(G.P.yaw));tearSound();G.tearView=1.8;for(let i=0;i<120;i++)emit(c,V(R(-3,3),R(-1,4),R(-3,3)),R(.02,.06));lensBlood(6,true);G.E.hp=0;finish(true,G.P);later(550,()=>{thud();squelch(.3,.5)});later(800,()=>{thud();squelch(.25,.4)})}}
export function action(dt,real){brain(dt);
 if(G.tearView>0){G.tearView-=real;G.pitch+=(-.52-G.pitch)*Math.min(1,3*real);const d=G.P.pos.clone().sub(G.E.pos).setY(0);if(d.length()<2.9){G.P.pos.addScaledVector(d.normalize(),1.6*real);clampArena(G.P)}}emperor(real);
 for(const o of steps)if(o.m.visible){o.t-=dt;o.m.material.opacity=Math.min(.85,o.t/5);if(o.t<=0)o.m.visible=false}
 if(G.kickT>0){G.kickT-=dt;const k=Math.sin(Math.PI*clamp(1-G.kickT/.45,0,1));leg.visible=G.kickT>0;leg.position.set(.14-.05*k,-1.2+.62*k,-.3-.75*k);leg.rotation.x=.45*(1-k);
  if(!G.kicked&&G.kickT<.25){G.kicked=true;if(G.explore)dummyStrike(2.3,1.2);if(!G.over&&!G.thr&&reach(G.P,G.E,2.1)){thud();tone(80,.2,.8,'sine',35);if(G.kneel<=0){G.E.hp=Math.max(1,G.E.hp-6);G.E.stun=.9;G.E.swing=null;G.E.flinch=.25;push(G.E,G.P,1.6);clampArena(G.E)}G.shake=.3;G.stop=.05;G.excite=1;tryThrow()}}}
 if(G.thr)throwStep(dt);if(G.tear)tearStep(real)}
function pose(){const w=G.P.w,[r,h]=hands;G.sway=G.sway*.85+clamp(G.P.yaw-G.lastYaw,-.2,.2)*.25;G.lastYaw=G.P.yaw;r.rotation.z=h.rotation.z=0;if(!w||G.P.block)return;
 const a=G.P.swing,k=a?(a.t<a.wind?a.t/a.wind:Math.max(0,1-(a.t-a.wind)/(a.end-a.wind))):0,hx=clamp(.472*cam.aspect*.62,.135,.36),hy=cam.aspect<1?-.25:-.29;
 if(w<3){r.rotation.z=.18;r.position.set(hx-k*hx*.8+G.sway*.3,hy,-.65-k*.3);return}
 const long=isLong(w),e=new THREE.Euler(long?-1.35:-.6,0,0),dir=V(0,1,0).applyEuler(e);
 if(long){r.position.set(hx*.8+G.sway,hy+.04,-.55).addScaledVector(dir,k*.6-.08)}else{r.rotation.z=.6-k*.9;r.rotation.x=-k*1.1;r.position.set(hx*.55+G.sway-k*hx*.4,hy+.05,-.66-k*.25)}
 if(!G.P.sh){const off=long?dir.clone().multiplyScalar(.38):V(0,-.22,0).applyEuler(e);h.position.copy(off.applyQuaternion(r.quaternion).add(r.position));h.rotation.z=r.rotation.z}}
function resetAction(){G.thr=G.tear=null;G.tearView=0;G.verdict=0;G.kickT=0;leg.visible=false;G.wallN=walls.count=0;steps.forEach(o=>o.m.visible=false)}
export const live=()=>!G.over&&G.lock<=0&&!G.thr;
export function chargeStart(){if(G.P&&(live()||G.explore))G.charge=performance.now()}
export function chargeEnd(){if(!G.charge)return;const h=performance.now()-G.charge>350;G.charge=0;attack(h)}
export function dash(){if(!live()||G.P.dash>0||!spend(G.P,20))return;let x=joy.x+(keys.KeyD?1:0)-(keys.KeyA?1:0),y=-joy.y+(keys.KeyW?1:0)-(keys.KeyS?1:0);if(!x&&!y)y=1;const l=Math.hypot(x,y);G.P.dx=x/l;G.P.dy=y/l;G.P.dash=.18;G.kick=10;swoosh(.8);puff(G.P.pos.x,G.P.pos.z)}
function attack(heavy){const drill=G.explore&&G.P&&!panelOpen();if((!live()&&!drill)||G.P.swing||G.P.block||G.P.stun>0||(!drill&&!spend(G.P,W[G.P.w][3]*(heavy?1.6:1))))return;const w=W[G.P.w],time=(.1+w[5]*.06)/(1+.03*G.S.L[3])*(heavy?1.45:1);G.P.swing={t:0,wind:time,end:time*2.5,heavy};if(!drill)G.E.n++;swoosh(heavy?1.4:1);if(Math.random()<.5)grunt(115,.18)}
export function guard(on){if(on){const now=performance.now()/1000;if(now-G.P.last>.5)G.P.press=now;G.P.last=now}G.P.held=on}
export function dodge(){if(!live()||G.P.dodge>0||!spend(G.P,25))return;const x=joy.x||((keys.KeyD?1:0)-(keys.KeyA?1:0));G.P.side=Math.sign(x)||(Math.random()<.5?-1:1);G.P.dodge=.18;G.P.inv=.2;swoosh(.8);G.kick=11;puff(G.P.pos.x,G.P.pos.z)}
export function bash(){if(!live()||!G.P.sh||!spend(G.P,20))return;hands[1].position.z=-1.1;swoosh();if(reach(G.P,G.E,2)){thud();wound(0,R(100,156),R(70,150),6);if(Math.random()<.4)fracture(G.pitch<-.15);G.stop=.05;G.shake=.26;G.excite=1;crowdCry(true);push(G.E,G.P,1.3);G.E.stun=.8;G.E.swing=null}}
export function take(){const it=live()&&!G.P.swing&&nearest(G.P,2);if(it)equip(G.P,it)}
export function tickFighter(f,dt){f.inv-=dt;f.stun-=dt;f.regenAt-=dt;if(f.block)f.st=Math.max(0,f.st-4*dt);else if(f.regenAt<=0)f.st=Math.min(f.maxSt,f.st+f.regen*dt)}
export function walked(f,d){f.walk+=d;if((f.fp=(f.fp||0)+d)>.7){f.fp=0;footprint(f)}if(f.walk>1.5){f.walk=0;{const v=f===G.P?.18:.1,q=f.pos;if(Math.hypot(q.x,q.z)<13)noise(.14,700,v);else if(q.x<-39){noise(.09,300,v*1.4);tone(R(90,130),.1,v*.5,'triangle')}else if(q.x>54&&q.x<58)noise(.07,220,v*2);else noise(.04,2600,v*.8,'highpass')}}}
export function clampArena(f){const r=Math.hypot(f.pos.x,f.pos.z);if(r>12.4){f.pos.x*=12.4/r;f.pos.z*=12.4/r}
 const chest=G.cleaning?.chest;if(chest?.parent){const p=chest.getWorldPosition(V(0,0,0)),dx=f.pos.x-p.x,dz=f.pos.z-p.z,min=(chest.userData.collisionRadius||.8)+.38,d=Math.hypot(dx,dz);
  if(d<min){const n=d||1;f.pos.x=p.x+(d?dx/n:1)*min;f.pos.z=p.z+(d?dz/n:0)*min}}}
export function player(dt){const L=G.S.L,go=live();tickFighter(G.P,dt);
 G.P.block=go&&G.P.held&&!G.P.swing&&G.P.stun<=0;
 let mx=go?joy.x+(keys.KeyD?1:0)-(keys.KeyA?1:0):0,my=go?-joy.y+(keys.KeyW?1:0)-(keys.KeyS?1:0):0;const l=Math.max(1,Math.hypot(mx,my));mx/=l;my/=l;
 const sp=(G.P.block?2:4)*(1+.02*L[2])*(1-(W[G.P.w][5]+(G.P.sh?5:0))*.02),s=Math.sin(G.P.yaw),c=Math.cos(G.P.yaw);
 G.P.pos.x+=(c*mx-s*my)*sp*dt;G.P.pos.z+=(-s*mx-c*my)*sp*dt;walked(G.P,Math.hypot(mx,my)*sp*dt);
 if(G.P.dodge>0){G.P.dodge-=dt;const v=G.P.side*13*(1+.025*L[2])*dt;G.P.pos.x+=c*v;G.P.pos.z-=s*v}
 if(G.P.dash>0){G.P.dash-=dt;const v=12*dt;G.P.pos.x+=(Math.cos(G.P.yaw)*G.P.dx-Math.sin(G.P.yaw)*G.P.dy)*v;G.P.pos.z+=(-Math.sin(G.P.yaw)*G.P.dx-Math.cos(G.P.yaw)*G.P.dy)*v}
 handAnim(dt,(a,w)=>{const crit=Math.random()<.05+.012*G.S.L[3]+w[4],heavy=a.heavy||crit||w[2]>=22;
   if(reach(G.P,G.E,w[1])){G.lastCrit=crit;if(crit)note('Крит!');hurt(G.E,G.P,w[2]*(1+.05*G.S.L[0])*(crit?1.8:1)*(a.heavy?1.5:1),heavy);if(heavy&&G.P.w>0)squelch(.25,.3);tryThrow()}})}
export function handAnim(dt,strike){
 let z=-.65,rx=0;
 if(G.P.swing){const a=G.P.swing,w=W[G.P.w];const before=a.t;a.t+=dt;
  const k=a.t<a.wind?a.t/a.wind:Math.max(0,1-(a.t-a.wind)/(a.end-a.wind));z-=k*(isLong(G.P.w)?.6:.3)*(a.heavy?1.3:1);if(G.P.w>0&&!isLong(G.P.w))rx=-k*(a.heavy?1.3:1);
  if(before<a.wind&&a.t>=a.wind)strike(a,w);
  if(a.t>=a.end)G.P.swing=null}
 const[r,h]=hands,q=Math.min(1,15*dt);
 const hx=clamp(.472*cam.aspect*.62,.135,.36),hy=cam.aspect<1?-.25:-.29;for(const o of hands)o.scale.setScalar(cam.aspect<1?.82:1.12);
 r.position.lerp(V(G.P.block?hx*.45:G.P.swing?hx*.3:hx,G.P.block?-.14:hy,G.P.block?-.6:z),G.P.swing?1:q);r.rotation.x=rx;
 h.position.lerp(V(G.P.block?-hx*.4:-hx*1.05,G.P.block?-.14:hy-.02,-.65),q);pose()}
// Ragdoll: 15 точек Верле, жёсткие связи и ограничения сгиба
function ragdoll(away){G.E.mesh.updateMatrixWorld(true);const W0=(o,y=0)=>o.localToWorld(V(0,y,0)),R_=G.E.armR,L=G.E.left,[lm,lp]=G.E.legs;
 const p=[W0(G.E.torso,-.3),W0(G.E.torso,.31),W0(G.E.head),W0(R_),W0(G.E.foreR),W0(G.E.foreR,-.29),W0(L),W0(G.E.foreL),W0(G.E.foreL,-.31),W0(lp),W0(lp.knee),W0(lp.knee,-.45),W0(lm),W0(lm.knee),W0(lm.knee,-.45)];
 const off=new Set();if(G.E.lost.head)off.add(2);if(G.E.lost.arm&&!G.E.wrist){off.add(5);if(!G.E.elbow)off.add(4)}if(G.E.lost.left){off.add(7);off.add(8)}if(G.E.lost.leg){off.add(10);off.add(11)}
 const zone=G.E.executed||G.pitch>.12?2:G.pitch<-.15?10:1,prev=p.map((v,i)=>{const vel=away.clone().multiplyScalar(1.4).add(V(0,.5,0));
  if(zone===2&&i===2)vel.addScaledVector(away,6).y+=1.5;else if(zone===1&&(i===1||i===3||i===6))vel.addScaledVector(away,3.5);else if(zone===10&&(i===10||i===13))vel.addScaledVector(away,4.5);
  return v.clone().addScaledVector(vel,-1/60)});
 const links=[];const link=(a,b,min)=>{if(!off.has(a)&&!off.has(b))links.push([a,b,p[a].distanceTo(p[b])*(min||1),!!min])};
 for(const[a,b]of[[0,1],[1,2],[1,3],[1,6],[3,6],[0,3],[0,6],[0,9],[0,12],[9,12],[1,9],[1,12],[3,9],[6,12],[3,12],[6,9],[3,4],[4,5],[6,7],[7,8],[9,10],[10,11],[12,13],[13,14]])link(a,b);
 for(const[a,b,m]of[[2,0,.9],[2,3,.85],[2,6,.85],[3,5,.4],[6,8,.6],[9,11,.45],[12,14,.45],[10,13,.6],[1,10,.6],[1,13,.6]])link(a,b,m);
 if(G.E.split){const U=[1,2,3,4,5,6,7,8];for(let i=links.length-1;i>=0;i--)if(U.includes(links[i][0])!==U.includes(links[i][1]))links.splice(i,1);for(const i of U){prev[i].addScaledVector(away,-.04);prev[i].y-=.025}G.round.attach(G.E.hips)}
 for(const o of[G.E.torso,G.E.head,R_,L,lp,lm])if(o.parent===G.E.mesh)G.round.attach(o);
 return{p,prev,links,off,last:1/60,t:0,hit:false}}
function aim(o,a,b){T.subVectors(b,a).normalize();TQ2.setFromUnitVectors(DOWN,T);if(o.parent!==G.round){o.parent.getWorldQuaternion(TQ).invert();TQ2.premultiply(TQ)}else o.position.copy(a);o.quaternion.copy(TQ2);o.updateMatrixWorld(true)}
function basis(o,up,side){const y=up.normalize(),x=side.addScaledVector(y,-side.dot(y)).normalize(),z=x.clone().cross(y);o.quaternion.setFromRotationMatrix(MX.makeBasis(x,y,z))}
function fall(dt){const c=G.corpse;if(!c||dt<=0||c.t>6)return;c.t+=dt;const{p,prev,off}=c,k=dt/c.last;c.last=dt;
 p.forEach((v,i)=>{T.subVectors(v,prev[i]).multiplyScalar(k*.99);prev[i].copy(v);v.add(T);v.y-=12*dt*dt});
 const fwd=p[1].clone().sub(p[0]).cross(p[3].clone().sub(p[6])).normalize();
 for(let n=0;n<6;n++){for(const[a,b,len,min]of c.links){T.subVectors(p[b],p[a]);const d=T.length()||1;if(min&&d>=len)continue;T.multiplyScalar((d-len)/d*.5);p[a].add(T);p[b].sub(T)}
  for(const[a,j,b,dir]of[[9,10,11,1],[12,13,14,1],[3,4,5,-1],[6,7,8,-1]]){if(off.has(j)||off.has(b))continue;T.addVectors(p[a],p[b]).multiplyScalar(-.5).add(p[j]);const d=T.dot(fwd)*dir;if(d<0)p[j].addScaledVector(fwd,-d*dir*.5)}
  p.forEach((v,i)=>{const r=i===2?.16:i<2?.14:.08;if(v.y<r){v.y=r;prev[i].x+=(v.x-prev[i].x)*.25;prev[i].z+=(v.z-prev[i].z)*.25}const q=Math.hypot(v.x,v.z);if(q>12.2){v.x*=12.2/q;v.z*=12.2/q}})}
 if(!c.hit&&p[1].y<.35){c.hit=true;thud();puff(p[1].x,p[1].z);stain(p[1].x,p[1].z,1.8,1.4);G.shake=.3}
 const up=p[1].clone().sub(p[0]).normalize(),side=p[3].clone().sub(p[6]).normalize();
 if(G.E.split){up.copy(p[2]).sub(p[1]).normalize();G.E.torso.position.copy(p[1]).addScaledVector(up,-.31);const h=p[0].clone().sub(p[10].clone().add(p[13]).multiplyScalar(.5)).normalize();basis(G.E.hips,h.clone(),p[9].clone().sub(p[12]));G.E.hips.position.copy(p[0]).addScaledVector(h,.3);G.E.hips.updateMatrixWorld(true)}else G.E.torso.position.copy(p[0]).addScaledVector(up,.3);
 if(c.t>.7)puddles.forEach((m,i)=>{if(i&&!G.E.split)return;const q=p[i?0:1],k=Math.min(1,(c.t-.7)/4);if(!m.visible){m.visible=true;m.position.set(q.x,.021+i*.001,q.z)}m.scale.set(3.2*k,2.6*k,1)});basis(G.E.torso,up.clone(),side.clone());G.E.torso.updateMatrixWorld(true);
 if(!off.has(2)){G.E.head.position.copy(p[2]);basis(G.E.head,p[2].clone().sub(p[1]),side.clone())}
 const limb3=(u,l,i,j,m)=>{if(u.parent===G.round&&!off.has(j))aim(u,p[i],p[j]);if(l.parent===u&&!off.has(m))aim(l,p[j],p[m])};
 if(!G.E.lost.arm||G.E.elbow||G.E.wrist){aim(G.E.armR,p[3],p[4]);if(!G.E.elbow)aim(G.E.foreR,p[4],p[5])}
 if(!G.E.lost.left)limb3(G.E.left,G.E.foreL,6,7,8);
 const[lm,lp]=G.E.legs;if(!G.E.lost.leg)limb3(lp,lp.knee,9,10,11);limb3(lm,lm.knee,12,13,14)}
export function physics(dt){fall(dt);spray(dt);for(const b of G.bodies){if(b.rest)continue;const m=b.mesh;b.v.y-=12*dt;m.position.addScaledVector(b.v,dt);m.rotation.x+=b.spin.x*dt;m.rotation.z+=b.spin.z*dt;
  const r=Math.hypot(m.position.x,m.position.z);if(r>12.3){m.position.x*=12.3/r;m.position.z*=12.3/r;b.v.x*=-.3;b.v.z*=-.3}
  if(m.position.y<.12&&b.v.y<0){if(b.v.y<-3)puff(m.position.x,m.position.z);m.position.y=.12;b.v.multiplyScalar(.45);b.v.y*=-.5;b.spin.multiplyScalar(.5);
   if(b.v.length()<.6){b.rest=true;m.rotation.x=Math.PI/2;if(b.item)m.position.y=.06}}}
 let m=0;for(const d of G.drops){d.life-=dt;d.v.y-=9*dt;d.p.addScaledVector(d.v,dt);if(d.p.y>0&&d.p.x*d.p.x+d.p.z*d.p.z>168){if(Math.random()<.25)wallStain(d.p);free.push(d);continue}if(d.p.y>0&&d.life>0){G.drops[m++]=d;continue}if(d.p.y<=0&&Math.random()<.3)stain(d.p.x,d.p.z,d.s*R(4,9),d.s*R(4,8),Math.atan2(-d.v.z,d.v.x));free.push(d)}G.drops.length=m;
 G.drops.forEach((d,i)=>{dummy.position.copy(d.p);dummy.lookAt(d.p.x+d.v.x,d.p.y+d.v.y,d.p.z+d.v.z);dummy.scale.set(d.s,d.s,d.s*(1+d.v.length()*.6));dummy.updateMatrix();gore.setMatrixAt(i,dummy.matrix)});
 gore.count=G.drops.length;gore.instanceMatrix.needsUpdate=true}
