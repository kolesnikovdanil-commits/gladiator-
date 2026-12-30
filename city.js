// Открытый Рим, море, дом, жители, персонал арены
// Первая строка задаёт порядок загрузки модулей, не удаляйте и не переставляйте её
import './combat.js';
import { $, G, R, REC, TOUCH, V, clamp, rep, save } from './state.js';
import { gateSound, noise, roar, thud, worldAudio } from './audio.js';
import { D, TEX, armsM, bandM, beardM, blot, bodiesM, box, cam, canvasTex, clouds, cone, cyl, daytime, domes, fire, floor, folds, glowTex, gore, grain, hairM, headsM, hemM, lathe, limb, mat, mats, mk, place, points, pool, pools, prints, puff, rayGeo, rayMat, scene, sky, sph, stains, steps, stroke, sun, walls, wing } from './arena.js';
import { chargeEnd, clampArena, hands, note, puddles, showWeapons, specks, streaks, weapon } from './combat.js';
import { act, panelOpen, spot, upgrades } from './ui.js';

let skyT=0;
let doorOpen=false;
let doorA=0;
const city=new THREE.Group(),detail=new THREE.Group(),outer=new THREE.Group();
scene.add(city,detail,outer);
if(!scene.background)scene.background=new THREE.Color(0xd49a72);
export function groundY(x,z){if(x>27&&z>40&&z<60)return clamp((x-27)/18,0,1)*8;if(x<-28&&z>30&&z<60)return -2*clamp((-28-x)/6,0,1);return 0}
const WALK=[[-26.5,18.9,26.5,69.5],[25.5,46.8,45.8,51.2],[45.6,42.7,57.6,57.3],[-39.5,40.2,-26,51.8],[-49.8,44.4,-39,47.6]];
const solids=[];
// препятствия: прямоугольники [x1,z1,x2,z2]
const block=(x,z,w,d)=>solids.push([x-w/2,z-d/2,x+w/2,z+d/2]);
// Процедурные PBR-материалы с картами нормалей
function normalMap(tex,k){const c=tex.image,n=c.width,src=c.getContext('2d').getImageData(0,0,n,n).data,o=document.createElement('canvas');o.width=o.height=n;const x=o.getContext('2d'),im=x.createImageData(n,n),h=(a,b)=>src[(((b+n)%n)*n+(a+n)%n)*4]/255;
 for(let b=0;b<n;b++)for(let a=0;a<n;a++){const dx=(h(a-1,b)-h(a+1,b))*k,dy=(h(a,b+1)-h(a,b-1))*k,l=Math.hypot(dx,dy,1),i=(b*n+a)*4;im.data[i]=(dx/l*.5+.5)*255;im.data[i+1]=(dy/l*.5+.5)*255;im.data[i+2]=(1/l*.5+.5)*255;im.data[i+3]=255}
 x.putImageData(im,0,0);const t=new THREE.CanvasTexture(o);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const paints={
 trav:(x,n)=>{grain(x,n,222,34);for(let i=0;i<22;i++){x.fillStyle='#8a6a3a18';x.fillRect(0,R(0,n),n,R(2,8))}blot(x,n,260,.6,3,'#6a503066');x.fillStyle='#5a48305a';for(let y=0;y<n;y+=64){x.fillRect(0,y,n,3);for(let a=(y/64%2)*48;a<n;a+=96)x.fillRect(a,y,3,64)}},
 marble:(x,n)=>{grain(x,n,238,12);blot(x,n,30,10,40,'#8a8a9a14');stroke(x,n,26,16,'#6a6a7a55',1.2);stroke(x,n,8,26,'#55506655',2.4)},
 cobble:(x,n)=>{x.fillStyle='#4a3f33';x.fillRect(0,0,n,n);const s=32;for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=R(150,215)|0,a=i*s+(j%2)*16+R(-2,2),b=j*s+R(-2,2),w=R(12.5,15.5),h=R(12,15);for(const o of[0,-n]){x.fillStyle=`rgb(${v},${v-12},${v-30})`;x.beginPath();x.ellipse(a+16+o,b+16,w,h,R(-.3,.3),0,7);x.fill();x.fillStyle='#fff2';x.beginPath();x.ellipse(a+13+o,b+12,w*.45,h*.35,0,0,7);x.fill()}}},
 slab:(x,n)=>{paints.marble(x,n);x.fillStyle='#4a4038aa';for(let i=0;i<n;i+=128){x.fillRect(i,0,4,n);x.fillRect(0,i,n,4)}},
 plaster:(x,n)=>{grain(x,n,228,26);blot(x,n,60,4,26,'#6a4a2a14');stroke(x,n,6,10,'#4a301855',1)},
 tile:(x,n)=>{grain(x,n,205,40);for(let a=0;a<n;a+=32){x.fillStyle='#0006';x.fillRect(a,0,5,n);x.fillStyle='#fff5';x.fillRect(a+12,0,7,n)}for(let b=0;b<n;b+=64){x.fillStyle='#0007';x.fillRect(0,b,n,5)}},
 wood:(x,n)=>{grain(x,n,205,45);stroke(x,n,90,26,'#2a140088',1.5,true)}};
const PT={};
for(const k in paints)PT[k]=canvasTex(256,paints[k]);
const PN={};
for(const k in paints)PN[k]=normalMap(PT[k],k==='cobble'?5:k==='marble'||k==='slab'?1.2:2.5);
const std=(key,o)=>mats['city_'+key]=new THREE.MeshStandardMaterial(o);
const sur=(key,k,color,rough=.85,o={})=>std(key,{color,map:PT[k],normalMap:PN[k],roughness:rough,metalness:0,...o});
const M={trav:sur('trav','trav',0xd9c49c),trav2:sur('trav2','trav',0xb59a72),marble:sur('marble','marble',0xf3eee2,.32,{envMap:G.env,envMapIntensity:.35}),cobble:sur('cobble','cobble',0xc7b290,.92),slab:sur('slab','slab',0xd8cfbd,.4),
 ochre:sur('ochre','plaster',0xc9894a),red:sur('red','plaster',0xa2482e),cream:sur('cream','plaster',0xd8c090),roof:sur('roof','tile',0xb4522c,.75),wood:sur('wood','wood',0x7a4c26),
 dark:std('dark',{color:0x1b120c,roughness:1}),iron:std('iron',{color:0x33333a,metalness:.85,roughness:.42,envMap:G.env}),bronze:std('bronze',{color:0xb0833a,metalness:.9,roughness:.32,envMap:G.env}),
 clay:sur('clay','plaster',0xb8603a,.65),leaf:sur('leaf','plaster',0x2c4a26,.95),purple:std('purple',{color:0x6a1a70,roughness:.9,side:THREE.DoubleSide}),fruit:std('fruit',{color:0xc8341c,roughness:.4}),gold:std('gold',{color:0xe8b423,metalness:.85,roughness:.3,envMap:G.env}),herb:std('herb',{color:0x5c8a2e,roughness:.9})};
// Сборка статичной геометрии: всё с одним материалом сливается в один меш
const bins=new Map(),TMP=new THREE.Object3D();
function S3(geo,m,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,group=city){TMP.position.set(x,y,z);TMP.rotation.set(rx,ry,rz);TMP.scale.set(sx,sy,sz);TMP.updateMatrix();
 const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(TMP.matrix);const key=group.uuid+m.uuid+(z<36?'a':'b');if(!bins.has(key))bins.set(key,{m,group,list:[]});bins.get(key).list.push(g)}
function bake(){for(const{m,group,list}of bins.values()){const n=list.reduce((s,g)=>s+g.attributes.position.count,0),P_=new Float32Array(n*3),N_=new Float32Array(n*3),U=new Float32Array(n*2);let at=0;
  for(const g of list){P_.set(g.attributes.position.array,at*3);N_.set(g.attributes.normal.array,at*3);at+=g.attributes.position.count}
  for(let i=0;i<n;i++){const x=P_[i*3],y=P_[i*3+1],z=P_[i*3+2],ax=Math.abs(N_[i*3]),ay=Math.abs(N_[i*3+1]),az=Math.abs(N_[i*3+2]),s=.32;U[i*2]=(ay>ax&&ay>az?x:ax>az?z:x)*s;U[i*2+1]=(ay>ax&&ay>az?z:y)*s}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P_,3));g.setAttribute('normal',new THREE.BufferAttribute(N_,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.computeBoundingSphere();
  const mesh=new THREE.Mesh(g,m);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)}bins.clear()}
const B3=(m,x,y,z,w,h,d,ry=0,group)=>S3(box,m,x,y,z,w,h,d,0,ry,0,group);
const colGeo=new THREE.LatheGeometry([[0,0],[.66,0],[.66,.035],[.52,.055],[.5,.08],[.43,.92],[.52,.94],[.66,.965],[.66,1],[0,1]].map(p=>new THREE.Vector2(...p)),20);
{const p=colGeo.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>.07&&y<.93){const a=Math.atan2(p.getX(i),p.getZ(i)),k=1-.05*(Math.cos(a*10)>0?1:0);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}}colGeo.computeVertexNormals()}
const column=(x,z,h,d=.8,y=0,m=M.marble)=>{S3(colGeo,m,x,y,z,d,h,d);if(y<1)block(x,z,d*1.2,d*1.2)};
const archGeo=new THREE.TorusGeometry(1,.16,8,20,Math.PI),prism=new THREE.CylinderGeometry(1,1,1,3,1);
const gable=(m,x,y,z,w,h,d)=>S3(prism,m,x,y+h/3,z,w/1.732,d,h/1.5,-Math.PI/2,0,0);
// Земля: булыжник и мраморная площадь
B3(M.cobble,0,-.09,43,56,.2,55);
B3(M.slab,0,.0,45,17,.04,26);
B3(M.slab,0,.005,23.5,4.6,.04,15);
// Проход из арены и фасад Колизея
for(const s of[-1,1]){B3(M.trav2,s*2.35,1.95,15.6,.7,3.9,5.8);block(s*2.35,15.6,.7,5.8);
 B3(M.trav,s*9.2,4.6,18.4,13,9.2,.9);block(s*9.2,18.4,13,.9);
 for(let i=0;i<4;i++){const x=s*(4.4+i*3.1);for(const y of[0,4.4]){B3(M.dark,x,y+1.45,18.88,1.7,2.9,.06);S3(archGeo,M.marble,x,y+2.9,18.9,.9,.9,.9)}column(x+s*1.5,19.15,3.9,.5);column(x+s*1.5,19.1,3.8,.45,4.4)}
 B3(M.marble,s*9.2,4.2,18.95,13.2,.35,.4);B3(M.marble,s*9.2,9.3,18.9,13.4,.4,1.3);B3(M.trav,s*21,3.5,18.4,11,7,.8);block(s*21,18.4,11,.9)}
B3(M.trav2,0,4.15,15.7,5.4,.5,6);
B3(M.trav,0,6.8,18.4,5.4,4.8,.9);
B3(M.marble,0,4.45,18.95,5.4,.5,.4);
B3(M.marble,0,9.3,18.9,5.6,.4,1.3);
S3(archGeo,M.marble,0,4.7,18.95,2.1,1.2,1.5);
// Триумфальная арка
for(const s of[-1,1]){B3(M.trav,s*4.6,3.6,36,3,7.2,2.6);block(s*4.6,36,3,2.6);for(const dz of[-1.55,1.55])for(const dx of[-1.1,1.1]){B3(M.marble,s*4.6+dx,.5,36+dz,.8,1,.8);column(s*4.6+dx,36+dz,5.8,.5,1)}B3(M.dark,s*4.6,2,34.68,1.2,2.6,.06);S3(archGeo,M.marble,s*4.6,3.3,34.66,.6,.6,.6)}
for(const z of[34.85,37.15])S3(archGeo,M.marble,0,4.9,z,3.2,2.2,1.4);
B3(M.trav,0,7.6,36,12.4,1.1,2.8);
B3(M.marble,0,8.3,36,12.9,.3,3.3);
B3(M.trav,0,9.35,36,11,1.8,2.4);
B3(M.marble,0,10.4,36,11.6,.35,3);
for(const x of[-4,0,4]){S3(colGeo,M.gold,x,10.55,36,.35,1.2,.35);S3(sph,M.gold,x,11.95,36,.45,.55,.45)}
// Храмы: подиум, ступени, колонны, фронтон, черепичная крыша
function temple(cx,cz,ry){const c=Math.cos(ry),s=Math.sin(ry),at=(x,z)=>[cx+x*c+z*s,cz-x*s+z*c],bx=(m,x,y,z,w,h,d)=>{const[a,b]=at(x,z);B3(m,a,y,b,w,h,d,ry)};
 bx(M.trav,0,.6,0,11,1.2,9);for(let i=0;i<4;i++)bx(M.marble,0,.15*(4-i)-.0,4.7+i*.4,9,.3*(4-i),.4);
 for(let i=0;i<6;i++){const[a,b]=at(-4.75+i*1.9,3.6);column(a,b,5,.75,1.2)}for(const x of[-4.75,4.75])for(const z of[-3.6,-1.2,1.2]){const[a,b]=at(x,z);column(a,b,5,.75,1.2)}
 bx(M.cream,0,3.6,-1.4,7,4.8,5);bx(M.dark,0,2.9,1.14,1.8,3.4,.06);bx(M.bronze,0,4.7,1.16,2.2,.2,.1);
 bx(M.marble,0,6.5,0,11.2,.6,8.8);bx(M.trav,0,7.0,0,10.8,.4,8.4);{const[a,b]=at(0,0);TMP.position.set(a,7.9,b);S3(prism,M.roof,a,7.2+.63,b,11.4/1.732,8.6,1.9/1.5,-Math.PI/2,0,0)}
 const[a,b]=at(0,4.34);S3(sph,M.gold,a,7.9,b,.9,.9,.15);const w=Math.abs(c)>.5?12:11.5,d=Math.abs(c)>.5?11.5:12,[m,n]=at(0,.8);block(m,n,w,d)}
temple(0,63,Math.PI);
// Портик справа
for(let z=38;z<=56;z+=3){column(15.5,z,4.6,.7);column(19.5,z,4.6,.7)}
B3(M.marble,17.5,4.85,47,5.2,.5,19.4);
B3(M.roof,17.5,5.35,47,5.6,.5,19.8);
// Жилые дома (инсулы) по краям
[[-24,26,M.ochre,8],[-24,58,M.red,7],[24,27,M.red,9],[24,38,M.cream,7],[24,58,M.ochre,8],[-24,34,M.cream,6.5],[-13,68,M.red,7],[13,68,M.ochre,8.5],[-24,66,M.cream,8]].forEach(([x,z,m,h],i)=>{const sx=Math.abs(x)>20,w=sx?6:10,d=sx?9:6;B3(m,x,h/2,z,w,h,d);block(x,z,w,d);B3(M.roof,x,h+.3,z,w+.6,.6,d+.6);B3(M.trav,x,.4,z,w+.15,.8,d+.15);
 const fx=sx?x-Math.sign(x)*(w/2+.03):x,fz=sx?z:z-d/2-.03;for(let k=-1;k<=1;k++){for(let y=2.6;y<h-.8;y+=2.3){B3(M.dark,sx?fx:fx+k*2.6,y,sx?fz+k*2.6:fz,sx?.06:.8,1.1,sx?.8:.06);B3(M.wood,sx?fx:fx+k*2.6,y-.62,sx?fz+k*2.6:fz,sx?.2:1.1,.12,sx?1.1:.2)}}B3(M.dark,fx,1.2,fz,sx?.07:1.4,2.4,sx?1.4:.07)});
// Дальняя стена и холмы
for(const[x,a,b]of[[27.5,16,45.8],[27.5,52.2,70],[-27.5,16,39],[-27.5,53,70]])B3(M.trav2,x,2,(a+b)/2,1,4,b-a);
B3(M.trav2,0,2,70.5,56,4,1);
for(let i=0;i<7;i++)S3(new THREE.SphereGeometry(1,12,8),M.leaf,-18+i*11,-2,80+(i%3)*3,10,R(6,11),6);
// Кипарисы
const cypress=new THREE.LatheGeometry([[0,0],[.5,.05],[.62,.25],[.5,.55],[.28,.82],[0,1]].map(p=>new THREE.Vector2(...p)),12);
[[-5.6,22.5],[5.6,23.8],[-6.5,32],[6.5,32],[-12,21],[12,21],[-9,56],[9,56],[-13,41],[-13,52],[13,61],[-21,53],[-7.5,24.5]].forEach(([x,z],i)=>{S3(cyl,M.wood,x,.4,z,.25,.8,.25);S3(cypress,M.leaf,x,.55,z,1.3,R(4.5,6.5),1.3,0,i);S3(cyl,M.marble,x,.2,z,1.2,.4,1.2);block(x,z,1.2,1.2)});
// Амфоры и телеги
const amph=new THREE.LatheGeometry([[0,0],[.09,.02],[.22,.25],[.26,.48],[.19,.68],[.08,.76],[.07,.92],[.12,.97],[0,.97]].map(p=>new THREE.Vector2(...p)),14);
const amphora=(x,z,s=1,y=0)=>S3(amph,M.clay,x,y,z,s,s,s,0,R(0,6),0,detail);
for(const[x,z]of[[-12.6,24.6],[-13,25.3],[-12.3,25.9],[-7.4,29.3],[13,25],[14,30],[-15,34],[11,55],[11.7,55.3],[-22,22],[20,21]]){amphora(x,z,R(.8,1.15));block(x,z,.55,.55)}
const wheel=new THREE.TorusGeometry(.55,.07,6,18);
function cart(x,z,ry){const c=Math.cos(ry),s=Math.sin(ry);B3(M.wood,x,.85,z,2.2,.16,1.3,ry);for(const d of[-.66,.66]){B3(M.wood,x+s*d,1.1,z+c*d,2.2,.4,.08,ry);const wx=x+s*d*1.2,wz=z+c*d*1.2;S3(wheel,M.wood,wx,.62,wz,1,1,1,0,ry);for(let i=0;i<4;i++)S3(box,M.wood,wx,.62,wz,1.05,.07,.05,0,ry,i*.785)}B3(M.wood,x+c*1.8,.7,z-s*1.8,1.5,.08,.1,ry);for(let i=0;i<4;i++)amphora(x+c*(i*.45-.7),z-s*(i*.45-.7),.7,.93);block(x,z,2.4,1.9)}
cart(-13,31,.5);
cart(12,58,-.4);
// Торговые лавки с тканевыми навесами
const stripe=(a,b)=>new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.95,map:canvasTex(128,x=>{for(let i=0;i<8;i++){x.fillStyle=i%2?a:b;x.fillRect(i*16,0,16,128)}grainOver(x)})});
function grainOver(x){for(let i=0;i<900;i++){x.fillStyle=i%2?'#0001':'#fff1';x.fillRect(R(0,128),R(0,128),2,2)}}
const awnings=[];
function stall(x,z,ry,a,b){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;city.add(g);const c=Math.cos(ry),s=Math.sin(ry),at=(u,w)=>[x+u*c+w*s,z-u*s+w*c],bx=(m,u,y,w,sx,sy,sz)=>{const[p,q]=at(u,w);B3(m,p,y,q,sx,sy,sz,ry)};
 bx(M.wood,0,.5,.7,3.4,1,.7);bx(M.marble,0,1.04,.7,3.6,.08,.85);for(const u of[-1.85,1.85])for(const w of[-1.3,1.25]){const[p,q]=at(u,w);S3(cyl,M.wood,p,1.45,q,.14,2.9,.14)}bx(M.red,0,1.5,-1.5,4,3,.2);
 const cloth=new THREE.Mesh(new THREE.PlaneGeometry(4.2,3.3,12,6),stripe(a,b));cloth.rotation.x=-Math.PI/2+.17;cloth.position.set(0,2.9,.1);cloth.castShadow=true;g.add(cloth);awnings.push(cloth);
 const[p,q]=at(0,-.2);const hx=Math.abs(c)*3.9+Math.abs(s)*3,hz=Math.abs(s)*3.9+Math.abs(c)*3;block(p,q,hx,hz);return{at,bx}}
const smith=stall(10.5,27,-Math.PI/2,'#7a1f14','#d8c090'),tavern=stall(-10.5,27,Math.PI/2,'#2f5d3a','#e8dcc0');
stall(-10.5,50,Math.PI/2,'#2f4a7c','#e8dcc0');
stall(8,57,Math.PI,'#8a5a14','#e8dcc0');
// кузница: наковальня, горн, стойки с оружием
{const[x,z]=smith.at(-.4,2);S3(cyl,M.wood,x,.3,z,.6,.6,.6);B3(M.iron,x,.68,z,.34,.16,.3);B3(M.iron,x,.84,z,.8,.18,.34);S3(new THREE.ConeGeometry(.5,1,8),M.iron,x,.84,z-.58,.3,.45,.18,-Math.PI/2);block(x,z,.8,1.1)}
{const[x,z]=smith.at(1.4,-.6);B3(M.trav2,x,.55,z,1.2,1.1,1.2);B3(M.dark,x,1.12,z,.8,.06,.8)}
for(let i=0;i<5;i++){const w=weapon([2,3,4,5,1][i]),[x,z]=smith.at(-1.5+i*.6,-1.3);w.position.set(x,1.25,z);w.rotation.y=-Math.PI/2;detail.add(w)}
{const sh=weapon(6),[x,z]=smith.at(2.05,.9);sh.position.set(x,1.5,z);sh.rotation.y=-Math.PI/2;detail.add(sh)}
// таверна: вино, фрукты, травы
for(let i=0;i<5;i++){const[x,z]=tavern.at(-1.4+i*.35,.7);amphora(x,z,.45,1.08)}
for(let i=0;i<26;i++){const[x,z]=tavern.at(.6+R(-.4,.8),.7+R(-.25,.25));S3(sph,i%3?M.fruit:M.gold,x,1.15+R(0,.08),z,.13,.13,.13,0,0,0,detail)}
for(let i=0;i<9;i++){const[x,z]=tavern.at(-1.6+i*.4,-1.3);S3(sph,M.herb,x,2.1,z,.18,.55,.18,0,0,0,detail)}
for(const u of[-1.4,1.4]){const[x,z]=tavern.at(u,2.1);S3(cyl,M.wood,x,.72,z,.9,.08,.9);S3(cyl,M.wood,x,.36,z,.14,.72,.14);block(x,z,.9,.9);amphora(x,z,.35,.76)}
// Доска славы у ворот
const boardCanvas=document.createElement('canvas');
boardCanvas.width=512;
boardCanvas.height=384;
const boardTex=new THREE.CanvasTexture(boardCanvas);
function drawBoard(){const x=boardCanvas.getContext('2d');x.fillStyle='#d9c49c';x.fillRect(0,0,512,384);x.strokeStyle='#5a2a10';x.lineWidth=16;x.strokeRect(8,8,496,368);x.fillStyle='#3a1606';x.textAlign='center';x.font='bold 54px serif';x.fillText('ДОСКА СЛАВЫ',256,76);x.font='34px serif';
 [`Рекорд: ${REC.best} боёв`,`Следующий бой: ${G.S.round} / 50`,`Толпа: ${rep()}`,`Пощажено: ${REC.spared}`,`Покарано: ${REC.killed}`].forEach((t,i)=>x.fillText(t,256,142+i*48));boardTex.needsUpdate=true}
{const b=new THREE.Mesh(new THREE.PlaneGeometry(2,1.5),new THREE.MeshStandardMaterial({map:boardTex,roughness:.8,side:THREE.DoubleSide}));b.position.set(4.4,1.75,21);b.rotation.y=-.35;city.add(b);for(const d of[-1.05,1.05])S3(cyl,M.wood,4.4+d*Math.cos(.35),1.3,21+d*Math.sin(.35),.14,2.6,.14);block(4.4,21,2.3,.6)}
// Фонтан
const waterN=normalMap(canvasTex(128,(x,n)=>{grain(x,n,128,20);for(let i=0;i<60;i++){const a=R(0,n),b=R(0,n),r=R(5,16),g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'#fff7');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}}),3);
waterN.repeat.set(3,3);
const water=std('water',{color:0x3f8d9a,roughness:.06,metalness:.55,normalMap:waterN,envMap:G.env,transparent:true,opacity:.86});
const tube=new THREE.CylinderGeometry(1,1,1,28,1,true);
{const fz=47;const lip=new THREE.TorusGeometry(3,.22,10,36);S3(lip,M.marble,0,.62,fz,1,1,1,Math.PI/2);S3(tube,M.marble,0,.3,fz,3.1,.6,3.1);block(0,fz,6.1,6.1);
 const w=new THREE.Mesh(new THREE.CircleGeometry(2.95,36),water);w.rotation.x=-Math.PI/2;w.position.set(0,.52,fz);city.add(w);S3(colGeo,M.marble,0,0,fz,.8,1.9,.8);S3(cyl,M.marble,0,1.95,fz,1.8,.16,1.8);S3(colGeo,M.bronze,0,2,fz,.3,.8,.3);S3(sph,M.bronze,0,2.95,fz,.36,.45,.36)}
const jetN=260,jet=new Float32Array(jetN*3),jetGeo=points(jet,.09,0xcfeeff,.75);
// Жаровни: огонь и дым
const FIRES=[[-3.4,20.6],[3.3,27],[-8,43],[8,43],[-5,56.5],[5,56.5],[11.1,28.4]],flames=pool(cone,fire(0xff5a10,.85),FIRES.length),cores=pool(cone,fire(0xffd050,.9),FIRES.length);
flames.count=cores.count=FIRES.length;
FIRES.forEach(([x,z],i)=>{if(i<6){for(let k=0;k<3;k++){const a=k*2.094;S3(cyl,M.iron,x+Math.cos(a)*.22,.45,z+Math.sin(a)*.22,.05,.95,.05,Math.sin(a)*.25,0,-Math.cos(a)*.25)}S3(cyl,M.bronze,x,.95,z,.66,.2,.66);block(x,z,.7,.7)}});
const smoke=[...Array(42)].map((v,i)=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x8a817a,transparent:true,depthWrite:false,opacity:0}));city.add(p);return{p,i,t:R(0,1)}});
const cityLights=[[-3.4,20.6],[11.1,28.4]].map(([x,z])=>{const l=new THREE.PointLight(0xff7a22,1,8,2);l.position.set(x,1.7,z);city.add(l);return l});
// Солнечные лучи над форумом
const cityRays=[[-7,30],[6,44],[-3,56],[14,32]].map(([x,z])=>{const m=new THREE.Mesh(rayGeo,rayMat);m.userData=[x,z];city.add(m);return m});
bake();
// Ворота-решётка
const port=new THREE.Group();
scene.add(port);
for(let x=-1.5;x<=1.51;x+=.3){mk(box,0x2b2b30,port,x,1.75,12.6,.1,3.4,.1);mk(cone,0x2b2b30,port,x,.04,12.6,.14,.16,.14).rotation.x=Math.PI}
for(const y of[.35,1.15,1.95,2.75,3.35]){mk(box,0x2b2b30,port,0,y,12.6,3.2,.12,.13);for(let x=-1.5;x<=1.51;x+=.3)mk(sph,0x2b2b30,port,x,y,12.52,.11,.11,.08)}
// ---------- Жители: пул на InstancedMesh ----------
export const NPC=[];
function addNpc(kind,x,z,o={}){NPC.push({kind,x,z,yaw:o.yaw||0,ph:R(0,6),walk:R(0,6),speed:kind==='legion'?1.25:R(.7,1.25),path:o.path,off:o.off||[0,0],i:o.start||0,tx:x,tz:z,wait:0,moving:false})}
// первыми идут те, кого видно сквозь решётку
addNpc('legion',-9,20.8,{path:[[-9,20.8],[9,20.8]],start:1});
addNpc('legion',-10.3,20.8,{path:[[-9,20.8],[9,20.8]],off:[-1.3,0],start:1});
addNpc('citizen',6,24.5,{path:[[-7,24.8],[7,24.8]]});
addNpc('citizen',-4,30,{path:[[4,30],[-4,30]]});
addNpc('citizen',2,33,{path:[[1.5,44],[-1.5,23]]});
addNpc('citizen',-2,26,{path:[[-6,27],[-1,40]]});
const GATE_VIEW=NPC.length;
for(let k=0;k<4;k++)addNpc('legion',-7,40+k*1.4,{path:[[-7,39.5],[7,39.5],[7,54],[-7,54]],start:1,off:[0,0]}),NPC[NPC.length-1].walk=0,NPC[NPC.length-1].speed=1.2,NPC[NPC.length-1].z=39.5,NPC[NPC.length-1].x=-7+(3-k)*1.4;
const WAY=[[-7,24],[7,24],[0,31],[-13,37],[13,36],[-6,44],[6,44],[-12,46],[13,47],[-6,52],[6,52],[0,55],[0,41],[-15,27],[15,27],[11,52],[17.5,43],[17.5,53],[0,23]];
for(let i=0;i<20;i++){const w=WAY[i%WAY.length];addNpc('citizen',w[0]+R(-1,1),w[1]+R(-1,1))}
for(const[x,z,yaw]of[[10.6,27,-Math.PI/2],[-10.6,27,Math.PI/2],[-10.6,50,Math.PI/2],[8,57.1,Math.PI]])addNpc('merchant',x,z,{yaw});
addNpc('herald',3,20.6,{yaw:Math.PI});
addNpc('guard',-2.9,19.9,{yaw:0});
const N_=NPC.length;
const inst=(geo,m,n=N_)=>{const p=new THREE.InstancedMesh(geo,m,n);p.frustumCulled=false;p.castShadow=true;scene.add(p);return p};
const cl=(r=.9)=>new THREE.MeshStandardMaterial({roughness:r,color:0xffffff});
const togaGeo=lathe([[.34,.22],[.27,.55],[.2,.95],[.22,1.15],[.27,1.38],[.2,1.5],[.07,1.55],[0,1.56]],48,.07,9);
const legGeo=new THREE.CylinderGeometry(.085,.055,.86,8);
legGeo.translate(0,-.43,0);
const foot=new THREE.BoxGeometry(.14,.08,.26);
foot.translate(0,-.86,.05);
const armG=new THREE.CylinderGeometry(.065,.04,.66,8);
armG.translate(0,-.31,0);
const humanTex=canvasTex(512,x=>{x.fillStyle='#f4efec';x.fillRect(0,0,512,512);for(let i=0;i<14000;i++){x.fillStyle=['#c98a7a22','#8a5a4a1c','#ffffff30','#b0705022'][i%4];x.beginPath();x.arc(R(0,512),R(0,512),R(.4,2.4),0,7);x.fill()}},3,3);
const skinM=(o={})=>new THREE.MeshStandardMaterial({roughness:.58,map:humanTex,bumpMap:humanTex,bumpScale:.006,...o});
function merge(list){const P_=[],N=[],U=[],C=[];for(const[g0,col=[1,1,1]]of list){const g=g0.index?g0.toNonIndexed():g0,n=g.attributes.position.count;P_.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...g.attributes.uv.array);for(let i=0;i<n;i++)C.push(...col)}
 const g=new THREE.BufferGeometry();for(const[k,a,z]of[['position',P_,3],['normal',N,3],['uv',U,2],['color',C,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,z));return g}
const blob=(x,y,z,sx,sy,sz,rz=0)=>new THREE.SphereGeometry(1,14,10).scale(sx,sy,sz).rotateZ(rz).translate(x,y,z);
const turned=pts=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),24);
function headGeo(){const g=new THREE.SphereGeometry(.15,64,48),a=g.attributes.position,col=[],bump=(x,y,cx,cy,w,h)=>Math.exp(-(((x-cx)/w)**2)-(((y-cy)/h)**2));
 for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i),c=[1,1,1];if(y<0)x*=1+y*1.7*Math.min(1,-y*9);
  if(z>0){const eye=bump(x,y,.05,.022,.026,.017)+bump(x,y,-.05,.022,.026,.017),lip=bump(x,y,0,-.062,.032,.011);
   z+=-.014*eye+.008*bump(x,y,0,.048,.09,.012)+.036*bump(x,y,0,-.018,.015,.022)+.012*bump(x,y,0,.012,.01,.035)+.008*lip-.006*bump(x,y,0,-.062,.03,.003)+.009*bump(x,y,0,-.11,.035,.022);
   const brow=Math.min(1,bump(x,y,.052,.05,.03,.006)+bump(x,y,-.052,.05,.03,.006));c=[1-.18*eye-.05*lip-.6*brow,1-.24*eye-.38*lip-.66*brow,1-.24*eye-.36*lip-.7*brow]}
  a.setXYZ(i,x,y,z);col.push(...c)}
 g.computeVertexNormals();const parts=[[g]];for(const k of[-1,1])parts.push([blob(k*.146,0,-.005,.014,.033,.022),[.95,.82,.8]]);const m=merge(parts),mc=m.attributes.color;mc.array.set(col.length?g.index.array.reduce((o,v)=>(o.push(col[v*3],col[v*3+1],col[v*3+2]),o),[]):[]);return m}
function eyeGeo(){const g=new THREE.SphereGeometry(.5,24,18).toNonIndexed(),a=g.attributes.position,col=[];for(let i=0;i<a.count;i++){const d=Math.hypot(a.getX(i),a.getY(i)),f=a.getZ(i)>0;col.push(...(f&&d<.11?[.01,.01,.01]:f&&d<.25?[.16,.08,.03]:[.82,.78,.74]))}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g}
const armHi=(()=>{const l=[[turned([[0,-.56],[.028,-.55],[.033,-.5],[.052,-.4],[.05,-.34],[.043,-.29],[.055,-.22],[.068,-.14],[.062,-.08],[.075,-.02],[.06,.03],[0,.05]])],[blob(0,-.6,0,.026,.048,.042)],[blob(0,-.6,.043,.014,.04,.013)]];for(let f=0;f<4;f++)l.push([blob(0,-.66+(f%3?0:.008),-.028+f*.019,.01,.036,.009)]);return merge(l)})();
const legHi=turned([[0,-.86],[.04,-.85],[.038,-.78],[.055,-.68],[.072,-.57],[.052,-.47],[.058,-.43],[.064,-.36],[.085,-.22],[.092,-.08],[.07,.02],[0,.04]]);
const footHi=(()=>{const l=[[blob(0,-.855,.05,.062,.038,.13)],[new THREE.BoxGeometry(.135,.022,.29).translate(0,-.892,.05),[.35,.3,.28]]];for(let t=0;t<5;t++)l.push([blob(-.044+t*.022,-.866,.172-Math.abs(t-1)*.006,.012,.014,.025)]);for(const z of[0,.1])l.push([new THREE.TorusGeometry(.058,.008,6,20,Math.PI).translate(0,-.868,z),[.35,.3,.28]]);return merge(l)})();
const headHi=headGeo(),eyeHi=eyeGeo(),eyeM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.12});
const nBody=inst(togaGeo,new THREE.MeshStandardMaterial({roughness:.9,map:folds,bumpMap:folds,bumpScale:.03})),nHead=inst(headHi,skinM({vertexColors:true})),nHair=inst(new THREE.SphereGeometry(.162,12,8,0,6.29,0,1.35),cl()),nNose=inst(sph,cl(.7)),nEyes=inst(eyeHi,eyeM,N_*2),
 nLeg=inst(legHi,skinM(),N_*2),nFoot=inst(footHi,cl(.6),N_*2),nArm=inst(armHi,skinM(),N_*2),nSash=inst(box,cl()),
 nHelm=inst(new THREE.SphereGeometry(.172,12,8,0,6.29,0,1.5),mats.steel),nCrest=inst(box,cl()),nShield=inst(new THREE.CylinderGeometry(.55,.55,1,12,1,true,-.7,1.4),std('shield',{color:0x8a1a10,roughness:.6,side:THREE.DoubleSide})),nBoss=inst(sph,M.gold),nSpear=inst(cyl,M.wood),nTip=inst(new THREE.ConeGeometry(.5,1,6),mats.steel),nPlate=inst(new THREE.CylinderGeometry(.27,.21,.45,14),mats.steel);
const NALL=[nBody,nHead,nHair,nNose,nEyes,nLeg,nFoot,nArm,nSash,nHelm,nCrest,nShield,nBoss,nSpear,nTip,nPlate];
const tc=new THREE.Color(),SKINS_N=[0xc99470,0xb07a52,0x8a5a3c,0xd4a882];
NPC.forEach((p,i)=>{const sk=SKINS_N[i%4],army=p.kind==='legion'||p.kind==='guard';
 nBody.setColorAt(i,tc.set(army?0x8a1a10:p.kind==='herald'?0x5b1470:p.kind==='merchant'?0x8a6a3a:[0xf0ead8,0xf0ead8,0xb5832f,0xa4492a,0x3c5a7c,0x55702f,0xd8c8a8][i%7]));nHead.setColorAt(i,tc.set(sk));nNose.setColorAt(i,tc.set(sk));nHair.setColorAt(i,tc.set([0x1c1008,0x4a2a12,0x8a6a3a,0x888888,0x2a1a10][i%5]));
 for(const k of[0,1]){nLeg.setColorAt(i*2+k,tc.set(sk));nArm.setColorAt(i*2+k,tc.set(sk));nFoot.setColorAt(i*2+k,tc.set(sk))}nSash.setColorAt(i,tc.set([0x7a1a70,0x8a1a10,0x1f4a6a][i%3]));nCrest.setColorAt(i,tc.set(0xa01810))});
const MR=new THREE.Matrix4(),ML=new THREE.Matrix4(),MQ=new THREE.Quaternion(),EU=new THREE.Euler(),ZERO=new THREE.Matrix4().makeScale(0,0,0),ONE=V(1,1,1),MP=V(0,0,0),MS=V(1,1,1);
function part(mesh,i,x,y,z,sx=1,sy=1,sz=1,rx=0,rz=0){MQ.setFromEuler(EU.set(rx,0,rz));ML.compose(MP.set(x,y,z),MQ,MS.set(sx,sy,sz));mesh.setMatrixAt(i,ML.premultiply(MR))}
// конечность, поворачивающаяся вокруг сустава, плюс предмет на ней
function collide(o,r){// препятствия
 for(const[x1,z1,x2,z2]of solids){const nx=clamp(o.x,x1,x2),nz=clamp(o.z,z1,z2),dx=o.x-nx,dz=o.z-nz,d=Math.hypot(dx,dz);if(d>=r)continue;
  if(d>1e-4){o.x=nx+dx/d*r;o.z=nz+dz/d*r}else{const m=[o.x-x1,x2-o.x,o.z-z1,z2-o.z],k=m.indexOf(Math.min(...m));if(k===0)o.x=x1-r;else if(k===1)o.x=x2+r;else if(k===2)o.z=z1-r;else o.z=z2+r}}}
export function cityClamp(p){const q=p.pos;
 if(q.z<12.3||(G.gateOpen<.85&&q.z<13)){clampArena(p);if(G.gateOpen<.85)q.z=Math.min(q.z,q.z<13?12.25:q.z);if(q.z>12.3&&Math.abs(q.x)>1.6)q.z=12.3}
 else if(q.z<18.9){q.x=clamp(q.x,-1.65,1.65);if(G.gateOpen<.85)q.z=Math.max(q.z,13)}
 else{let best=1e9,bx=q.x,bz=q.z;for(const[a,b,d,e]of WALK){const x=clamp(q.x,a,d),z=clamp(q.z,b,e),l=(x-q.x)**2+(z-q.z)**2;if(l<best){best=l;bx=x;bz=z}}q.x=bx;q.z=bz;collide(q,.4)}
 if(G.explore&&G.inCity)for(let pass=0;pass<N_;pass++)for(const npc of NPC){
  let dx=q.x-npc.x,dz=q.z-npc.z,d=Math.hypot(dx,dz);
  if(d>=CAMERA_MIN_DISTANCE)continue;
  if(d<.001){dx=Math.cos(npc.ph||0);dz=Math.sin(npc.ph||0);d=1}
  q.x=npc.x+dx/d*CAMERA_MIN_DISTANCE;q.z=npc.z+dz/d*CAMERA_MIN_DISTANCE;
 }}
function freeSpot(){let x=0,z=30;for(let i=0;i<20;i++){const w=WAY[Math.random()*WAY.length|0];x=w[0]+R(-2,2);z=w[1]+R(-2,2);if(!solids.some(q=>x>q[0]-2&&x<q[2]+2&&z>q[1]-2&&z<q[3]+2)&&!dummies.some(d=>Math.hypot(d.x-x,d.z-z)<3))break}return[x,z]}
const NPC_MIN_DISTANCE=1.3,CAMERA_MIN_DISTANCE=1.1;
function separateNpcBodies(count){
 const crowd=NPC.slice(0,count).filter(p=>p.kind==='citizen'||p.kind==='legion');
 for(let pass=0;pass<8;pass++){
  for(let i=0;i<crowd.length;i++)for(let j=i+1;j<crowd.length;j++){
   const a=crowd[i],b=crowd[j];
   let dx=a.x-b.x,dz=a.z-b.z,d=Math.hypot(dx,dz);
   if(d>=NPC_MIN_DISTANCE)continue;
   const actualDistance=d;
   if(d<.001){dx=Math.cos(i*2.399+j*.743);dz=Math.sin(i*2.399+j*.743);d=1}
   const push=(NPC_MIN_DISTANCE-actualDistance)*.5;
   a.x+=dx/d*push;a.z+=dz/d*push;collide(a,.45);
   b.x-=dx/d*push;b.z-=dz/d*push;collide(b,.45);
  }
 }
}
function moveNpc(p,dt){p.moving=false;
 if(!p.vel){p.vel=new THREE.Vector3();p.amp=0}
 const fade=to=>p.amp+=(to-p.amp)*Math.min(1,8*dt),turnTo=(a,k)=>{const d=a-p.yaw;p.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,k*dt)};
 if(p.kind==='merchant'||p.kind==='herald'||p.kind==='guard'){p.wave=Math.max(0,(p.wave||0)-dt);p.vel.set(0,0,0);p.moving=false;fade(0);return}
 if(p.wait>0){p.wait-=dt;p.vel.set(0,0,0);fade(0);p.tm=0;p.sx=undefined;return}
 let dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz);
 if(d<.5){fade(0);if(p.path){p.i=(p.i+1)%p.path.length;p.tx=p.path[p.i][0]+p.off[0];p.tz=p.path[p.i][1]+p.off[1]}else{const w=WAY[Math.random()*WAY.length|0];p.tx=w[0]+R(-1.2,1.2);p.tz=w[1]+R(-1.2,1.2);p.wait=R(0,3)}return}
 dx/=d;dz/=d;
 const others=NPC.slice(0,npcCount).filter(n=>n!==p&&(n.kind==='citizen'||n.kind==='legion')),army=p.kind==='legion',AV=2.2;
 let ax=0,az=0;const away=(ex,ez,e,R_,k)=>{if(e<R_&&e>.001){const f=((R_-e)/R_)*k;ax+=ex/e*f;az+=ez/e*f;if(ex*dx+ez*dz<0){const side=ex*dz-ez*dx>0?1:-1;ax+=dz*side*f;az-=dx*side*f}}};
 if(!army){for(const q of solids){const ex=p.x-clamp(p.x,q[0],q[2]),ez=p.z-clamp(p.z,q[1],q[3]);away(ex,ez,Math.hypot(ex,ez),AV,1.3)}
  for(const o of dummies)away(p.x-o.x,p.z-o.z,Math.hypot(p.x-o.x,p.z-o.z),2.8,2.5);
  for(const n of others){const ex=p.x-n.x,ez=p.z-n.z,e=Math.hypot(ex,ez);away(ex,ez,e,NPC_MIN_DISTANCE,2);if(e<NPC_MIN_DISTANCE&&!p.path&&!(p.re>0)){p.re=2;[p.tx,p.tz]=freeSpot()}}}
 else for(const n of others){const ex=p.x-n.x,ez=p.z-n.z,e=Math.hypot(ex,ez);away(ex,ez,e,NPC_MIN_DISTANCE,2)}
 p.re=(p.re||0)-dt;dx+=ax;dz+=az;
 if(p.turnT>0){p.turnT-=dt;dx=Math.sin(p.turn);dz=Math.cos(p.turn)}
 const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const ox=p.x,oz=p.z;
 p.vel.lerp(MP.set(dx*p.speed,0,dz*p.speed),Math.min(1,6*dt));p.x+=p.vel.x*dt;p.z+=p.vel.z*dt;
 for(const n of others){const ex=p.x-n.x,ez=p.z-n.z,e=Math.hypot(ex,ez);if(e<NPC_MIN_DISTANCE&&e>.001){p.x+=ex/e*(NPC_MIN_DISTANCE-e)*.5;p.z+=ez/e*(NPC_MIN_DISTANCE-e)*.5}}
 for(const o of dummies){const ex=p.x-o.x,ez=p.z-o.z,e=Math.hypot(ex,ez);if(e<2&&e>.001){p.x=o.x+ex/e*2;p.z=o.z+ez/e*2}}
 collide(p,.45);
 p.walk+=Math.hypot(p.x-ox,p.z-oz);p.moving=true;fade(Math.min(1,p.vel.length()/p.speed));
 p.tm=(p.tm||0)+dt;if(p.sx===undefined){p.sx=p.x;p.sz=p.z}
 if(p.tm>=1.5){if(Math.hypot(p.x-p.sx,p.z-p.sz)<.3){p.turn=p.yaw+R(Math.PI/2,Math.PI)*(Math.random()<.5?-1:1);p.turnT=1;if(p.path){p.i=(p.i+1)%p.path.length;p.tx=p.path[p.i][0]+p.off[0];p.tz=p.path[p.i][1]+p.off[1]}else[p.tx,p.tz]=freeSpot()}p.tm=0;p.sx=p.x;p.sz=p.z}
 turnTo(Math.atan2(dx,dz),6)}
const VZERO=new THREE.Vector3();
function clothPatch(mesh,uniform){const patch=s=>{if(uniform)s.uniforms.aStep=uniform;
  s.vertexShader=(uniform?'uniform':'attribute')+' vec2 aStep;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float hw=1.0-smoothstep(.25,1.0,position.y), ha=mix(aStep.x,aStep.y,smoothstep(-.14,.14,position.x)), hh=max(0.0,1.0-position.y);
  transformed.z-=sin(ha)*hh*hw; transformed.y+=(1.0-cos(ha))*hh*hw*1.5;`)};
 mesh.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
 for(const m of[mesh.material,mesh.customDepthMaterial]){m.onBeforeCompile=patch;m.customProgramCacheKey=()=>uniform?'hemU':'hemA'}}
nBody.geometry=togaGeo.clone();
const hemA=new THREE.InstancedBufferAttribute(new Float32Array(N_*2),2);
nBody.geometry.setAttribute('aStep',hemA);
clothPatch(nBody);
let npcCount=0;
const cityFill=new THREE.HemisphereLight(0xffe7c8,0x6c5a44,1.05);
scene.add(cityFill);
function drawNpcs(dt,count){npcCount=count;const t=performance.now()/1000;
 for(let i=0;i<count;i++){const p=NPC[i];p.frameX=p.x;p.frameZ=p.z;moveNpc(p,dt)}
 separateNpcBodies(count);
 for(let i=0;i<count;i++){const p=NPC[i],dx=p.x-p.frameX,dz=p.z-p.frameZ;if(p.kind==='citizen'&&Math.hypot(dx,dz)>.001)p.yaw=Math.atan2(dx,dz)}
 for(let i=0;i<count;i++){const p=NPC[i],army=p.kind==='legion'||p.kind==='guard',sw=Math.sin(p.walk*4.4)*.5*p.amp,bob=Math.abs(Math.cos(p.walk*4.4))*.04*p.amp+Math.sin(t*1.6+p.ph)*.008*(1-p.amp);hemA.setXY(i,sw,-sw);
  MQ.setFromEuler(EU.set(0,p.yaw,0));MR.compose(MP.set(p.x,0,p.z),MQ,ONE);
  part(nBody,i,0,(army?.33:0)+bob,0,army?.95:1,army?.82:1,army?.7:.72);
  const hy=1.7+bob,turn=p.moving?0:Math.sin(t*.6+p.ph)*.02;part(nHead,i,turn,hy,0,1,1.12,1);part(nHair,i,turn,hy+.02,-.015,1,1.1,1,-.4);nNose.setMatrixAt(i,ZERO);
  for(const k of[0,1]){const s=k?1:-1,a=sw*s;part(nEyes,i*2+k,turn+s*.05,hy+.025,.128,.032,.019,.022);
   part(nLeg,i*2+k,s*.11,.9,0,1,1,1,-a);part(nFoot,i*2+k,s*.11,.9,0,1,1,1,-a);
   let ax=a*.7,az=s*.14;if(p.kind==='merchant')ax=-.7+Math.sin(t*2.5+p.ph+k*2)*.25;if(p.kind==='herald'&&k){ax=-2.4+Math.sin(t*2)*.25;az=.3}if(army){ax=k?-.35:-.25;az=s*.2}if(p.wave>0&&k){ax=-.3;az=2.5+Math.sin(t*11)*.4}
   part(nArm,i*2+k,s*.23,1.45+bob,0,1,1,1,ax,az)}
  if(p.kind==='citizen'||p.kind==='herald')part(nSash,i,0,1.22+bob,.175,.07,.6,.03,0,.6);else nSash.setMatrixAt(i,ZERO);
  if(army){part(nHelm,i,turn,hy+.03,0,1,1.05,1,-.15);part(nCrest,i,turn,hy+.25,-.02,.05,.13,.3);part(nPlate,i,0,1.23+bob,0,1,1,.75);
   part(nShield,i,-.42,.98+bob,-.3,.75,1,.75);part(nBoss,i,-.42,.98+bob,.13,.13,.13,.09);part(nSpear,i,.42,1.15+bob,.24,.045,2.3,.045);part(nTip,i,.42,2.42+bob,.24,.09,.28,.05)}
  else for(const m of[nHelm,nCrest,nPlate,nShield,nBoss,nSpear,nTip])m.setMatrixAt(i,ZERO)}
 hemA.needsUpdate=true;
 for(const m of NALL){const per=m===nEyes||m===nLeg||m===nFoot||m===nArm?2:1;m.count=count*per;m.instanceMatrix.needsUpdate=true}}
export function closeGate(){$('menu').style.display='none';G.closing=true;G.gateGoal=0;gateSound()}
export function openCity(){drawBoard();G.gateGoal=1;G.leftArena=false;G.closing=false;gateSound();roar(3)}
export function resetCity(){G.gateGoal=G.gateOpen=0;G.closing=false;G.leftArena=false;port.position.y=0;act.style.display='none';drawBoard()}
export function reward(){const c=40+G.S.round*10;G.S.coins=(G.S.coins||0)+c;G.S.hpf=clamp(G.P.hp/G.P.max,.35,1);G.S.gore=G.P.gore.slice();G.S.sharp=0;G.S.fed=0;return c}
let hintT=0;
export function cityTick(dt,real){updatePatients(real);const t=performance.now()/1000;
 G.gateOpen=clamp(G.gateOpen+(G.gateGoal?1:-1)*real/3.3,0,1);port.position.y=G.gateOpen*3.5;
 G.inCity=G.explore&&G.P&&G.P.pos.z>13;
 cityFill.visible=!!G.inCity;
 if(scene.background?.isColor&&scene.fog)scene.background.copy(scene.fog.color);
 if(G.closing&&G.gateOpen<=0){G.closing=false;upgrades()}
 if(G.explore&&G.P&&!G.closing&&!panelOpen()){if(G.P.pos.z>21)G.leftArena=true;if(G.leftArena&&G.P.pos.z<8)closeGate()}
 // LOD: во время боя видно только то, что за воротами; в городе трибуны отключаются
 const far=G.inCity&&G.P.pos.z>21;detail.visible=G.explore;cityLights.forEach(l=>l.visible=G.explore);
 for(const m of[bodiesM,headsM,armsM,hairM,beardM,bandM,hemM])m.visible=!far;
 drawNpcs(dt,G.explore?N_:GATE_VIEW);
 sky.position.set(cam.position.x,0,cam.position.z);clouds.position.copy(sky.position);
 const cx=G.inCity?cam.position.x:0,cz=G.inCity?cam.position.z+2:0;const cy=G.inCity?groundY(G.P.pos.x,G.P.pos.z):0;sun.target.position.set(cx,cy,cz);sun.target.updateMatrixWorld();sun.position.set(G.sunBase.x+cx,G.sunBase.y+cy,G.sunBase.z+cz);
 const dir=G.sunBase.clone().normalize();cityRays.forEach(m=>{m.quaternion.setFromUnitVectors(V(0,1,0),dir);m.position.set(m.userData[0],0,m.userData[1]).addScaledVector(dir,11)});
 waterN.offset.set(t*.05,t*.08);awnings.forEach((a,i)=>{const p=a.geometry.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,Math.sin(p.getX(k)*2+t*2+i)*.04*(.5-p.getY(k)/3.3));p.needsUpdate=true});
 for(let i=0;i<jetN;i++){const k=(t*.75+i/jetN*7)%1,a=i%10*.628,low=i%2,rr=(low?.85:.1)+k*(low?1.2:.75);jet.set([Math.cos(a)*rr,(low?2+k*.5:3.05+k*1.6)-k*k*(low?2:2.6),47+Math.sin(a)*rr],i*3)}jetGeo.attributes.position.needsUpdate=true;
 FIRES.forEach(([x,z],i)=>{const k=1+Math.sin(t*13+i*2)*.15+Math.sin(t*23+i)*.1,y=i<6?1.3:1.4;place(flames,i,x,y,z,.42/k,.65*k,.42/k);place(cores,i,x,y-.08,z,.2,.38*k,.2)});flames.instanceMatrix.needsUpdate=cores.instanceMatrix.needsUpdate=true;
 cityLights.forEach((l,i)=>l.intensity=1+Math.sin(t*14+i*3)*.2);
 for(const s of smoke){s.t=(s.t+real*.22)%1;const f=FIRES[s.i%FIRES.length];s.p.position.set(f[0]+s.t*s.t*1.4+Math.sin(t+s.i)*.15,1.6+s.t*3.6,f[1]+Math.sin(s.i)*.2);s.p.scale.setScalar(.35+s.t*1.6);s.p.material.opacity=.32*Math.sin(Math.PI*s.t)}
 const s=G.P&&spot();act.style.display=s?'flex':'none';if(s)act.textContent=TOUCH?s.label:'E: '+s.label;
 extraTick(dt,real);
 if(G.explore){$('info').textContent=`Монеты: ${G.S.coins||0} · Здоровье: ${Math.round((G.S.hpf??1)*100)}%\n${G.P.pos.z<13?'Ворота открыты: выходите в город':G.P.pos.x>27?'Тропа ведёт к вашему дому':G.P.pos.x<-27?'Пристань и море':'Кузнец справа, еда слева. На востоке ваш дом, на западе море'}`}}
drawBoard();
// ===================== МОРЕ, ДОМ НА ГОРЕ, ЖИВНОСТЬ =====================
// Песок с волнистой картой нормалей и рельефный камень арены
{const wave=canvasTex(256,(x,n)=>{const im=x.createImageData(n,n);for(let b=0;b<n;b++)for(let a=0;a<n;a++){const v=128+50*Math.sin((b+Math.sin(a/n*12.566)*14)/n*6.283*7)+R(-22,22),i=(b*n+a)*4;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}x.putImageData(im,0,0)});
 const sn=normalMap(wave,1.6);sn.repeat.set(5,5);floor.material.normalMap=sn;floor.material.bumpMap=null;floor.material.needsUpdate=true;
 const wn=normalMap(TEX.stone,2.2);wn.repeat.copy(TEX.stone.repeat);for(const k in mats){const m=mats[k];if(m.map===TEX.stone&&m.isMeshStandardMaterial){m.normalMap=wn;m.bumpMap=null;m.needsUpdate=true}}}
// мраморные колонны у ложи императора
for(const x of[-3.15,3.15])for(const z of[-13.35,-15.3])column(x,z,2.9,.34,4.3);
const O=(m,x,y,z,w,h,d,ry=0)=>B3(m,x,y,z,w,h,d,ry,outer);
const boulder=new THREE.DodecahedronGeometry(1,1);
const M2={dirt:sur('dirt','plaster',0x9a8058,.98),rock:sur('rock','trav',0x8a7a66,.95),olive:sur('olive','plaster',0x7d8f62,.95),ivy:sur('ivy','plaster',0x35602a,.9),bread:sur('bread','plaster',0xc98a3a,.8),
 apple:std('apple',{color:0x8aa62a,roughness:.4}),grape:std('grape',{color:0x4a1a52,roughness:.35}),potR:std('potR',{color:0xc0303a,roughness:.1,metalness:.2,envMap:G.env}),potB:std('potB',{color:0x2a6ac0,roughness:.1,metalness:.2,envMap:G.env})};
// земля вокруг города
O(M2.dirt,31,-.32,35,118,.3,190);
O(M2.rock,-32.5,-3.2,45,9,2,170);
// подпорная стена вдоль моря
for(const[a,b]of[[-30,40],[52,130]])O(M.trav2,-28.3,-1.1,(a+b)/2,.7,2.4,b-a);
// спуск к пристани
for(let i=0;i<10;i++){const top=-(i+1)*.2;O(M.trav,-28-i*.6-.3,top-1,46,.62,2,12)}
for(const z of[39.7,52.3]){for(let i=0;i<6;i++)O(M.marble,-28.5-i,.5-i*.33,z,1.05,.5,.5)}
O(M.trav2,-37,-2.55,46,6.2,1,16);
O(M.wood,-45,-2.12,46,10.5,.2,4);
for(let x=-41;x>=-50;x-=3)for(const z of[44.2,47.8])S3(cyl,M.wood,x,-2.4,z,.35,1.8,.35,0,0,0,outer);
for(const z of[39,42,50,53]){S3(cyl,M.iron,-39.5,-1.8,z,.3,.55,.3,0,0,0,outer);S3(sph,M.iron,-39.5,-1.5,z,.4,.2,.4,0,0,0,outer)}
// море: волны, бирюзовая глубина, пена, блики
export const duskU={value:0};
const seaU={t:{value:0},sunDir:{value:V(-.8,.5,.3)},sunCol:{value:new THREE.Color(0xfff0d0)},fogCol:{value:new THREE.Color()},fogD:{value:.01},dusk:duskU};
const sea=new THREE.Mesh(new THREE.PlaneGeometry(150,220,120,150),new THREE.ShaderMaterial({uniforms:seaU,
 vertexShader:`uniform float t;varying vec3 wp;varying vec3 n;void main(){vec4 p=modelMatrix*vec4(position,1.);float a=p.x*.55+t*1.3,b=p.z*.4+p.x*.2+t,c=p.z*1.1-t*1.7;p.y+=sin(a)*.12+sin(b)*.1+sin(c)*.04;n=normalize(vec3(-(cos(a)*.066+cos(b)*.02),1.,-(cos(b)*.04+cos(c)*.044)));wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`uniform float t;uniform vec3 sunDir,sunCol,fogCol;uniform float fogD,dusk;varying vec3 wp;varying vec3 n;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 N=normalize(n+vec3(ns(wp.xz*2.+t)-.5,0.,ns(wp.xz*2.3-t*.8)-.5)*.55);vec3 V=normalize(cameraPosition-wp);float shore=-37.-wp.x;
 vec3 col=mix(vec3(.08,.55,.55),vec3(.01,.12,.24),smoothstep(0.,45.,shore));float fr=pow(1.-max(dot(N,V),0.),3.);col=mix(col,fogCol*1.05,fr*.6);
 col+=sunCol*pow(max(dot(reflect(-normalize(sunDir),N),V),0.),90.)*1.4;
 float foam=smoothstep(3.5,0.,shore+sin(wp.z*.8+t*1.6)*.7)*smoothstep(.35,.7,ns(wp.xz*3.+vec2(t*.6,0.)));col=mix(col,vec3(.95),foam);
 float f=1.-exp(-fogD*fogD*dot(cameraPosition-wp,cameraPosition-wp));col=mix(col,fogCol,f);vec3 R_=reflect(-V,N);col+=sunCol*pow(max(dot(normalize(R_.xz),normalize(sunDir.xz)),0.),90.)*dusk*(.3+ns(wp.xz*5.+t*2.));gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 }`}));
sea.rotation.x=-Math.PI/2;
sea.position.set(-111.5,-2.4,45);
outer.add(sea);
// лодки
const hullG=new THREE.SphereGeometry(1,16,8,0,6.284,1.5708,1.5708);
const boats=[[-44,40.5,.2],[-46,52,-.3],[-56,35,1.2]].map(([x,z,ry])=>{const g=new THREE.Group();g.position.set(x,-2.15,z);g.rotation.y=ry;outer.add(g);
 const add=(geo,m,px,py,pz,sx,sy,sz,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);o.scale.set(sx,sy,sz);o.rotation.z=rz;o.castShadow=true;g.add(o);return o};
 add(hullG,M.wood,0,.25,0,2.3,.75,.85).material.side=THREE.DoubleSide;add(box,M.wood,0,.02,0,3,.08,1.2);for(const s of[-1,1])add(box,M.red,0,.3,s*.72,3,.12,.1);add(cyl,M.wood,.2,1.6,0,.12,3,.12);add(box,M.cream,.3,2,0,.05,1.6,1.7);for(const s of[-1,1])add(box,M.wood,s*2.2,.55,0,.15,.8,.15,s*-.4);return g});
// скалистый холм, тропа и ступени
for(let i=0;i<18;i++){const x=27+i,top=(i+1)*8/18;O(M.trav,x+.5,top-.55,49,1.04,1.1,5);O(M2.rock,x+.5,(top-1)/2,49,1.04,Math.max(.1,top-1),5.4);for(const z of[46.2,51.8])O(M2.rock,x+.5,top+.15,z,1.04,.6,.5)}
O(M2.rock,52,3.5,50,14.4,8.8,16.4);
O(M.slab,52,7.96,50,14,.1,16);
for(let i=0;i<46;i++){const x=R(33,66),z=R(0,1)<.5?R(33,42):R(58,72),s=R(1.2,3.2);S3(boulder,M2.rock,x,clamp((x-30)/18,0,1)*5-1,z,s*1.3,s,s*1.2,R(0,3),R(0,3),0,outer)}
for(let i=0;i<14;i++){const z=34+i*2.5;S3(boulder,M2.rock,61+R(-1,2),R(1,5),z,R(2,4),R(2,5),R(2,3),R(0,3),R(0,3),0,outer)}
// парапет террасы
for(const[x,z,w,d]of[[45.2,44.2,.4,4.4],[45.2,54.8,.4,6.4],[52,42.2,14,.4],[52,57.8,14,.4]]){O(M.trav2,x,8.45,z,w,.9,d);O(M.marble,x,8.95,z,w+.15,.14,d+.15)}
// лачуга
O(M2.rock,56,7.8,50,4.3,.4,7.3);
S3(prism,M.roof,56,11.75,50,7.8/1.732,4.8,1.9/1.5,-Math.PI/2,0,0,outer);
O(M.wood,53.97,9.1,50,.1,2.2,1.2);
O(M.dark,53.96,9.1,50,.06,2,1);
O(M.wood,53.9,9.1,50,.06,2,.92);
S3(sph,M.bronze,53.82,9.1,50.28,.09,.09,.09,0,0,0,outer);
for(const z of[47.9,52.1]){O(M.dark,53.97,9.8,z,.08,.8,.8);O(M.wood,53.95,9.35,z,.16,.1,1)}
O(M.wood,57.2,11.9,52,.6,1.6,.6);
// стойка с оружием и сундук
O(M.wood,53.4,9.2,55.2,.15,.12,2);
O(M.wood,53.4,8.4,55.2,.3,.12,2);
for(let i=0;i<4;i++){const w=weapon([2,4,3,5][i]);w.position.set(53.4,8.55+(i===1||i===3?.1:0),54.5+i*.48);w.scale.setScalar(.8);outer.add(w)}
{O(M.wood,53.3,8.3,45.2,.9,.6,1.3);S3(cyl,M.wood,53.3,8.6,45.2,.88,1.3,.55,Math.PI/2,0,0,outer);for(const z of[44.8,45.6])O(M.bronze,53.3,8.45,z,.96,.9,.1);block(53.3,45.2,1,1.4)}
// скамья и стол
O(M.wood,48,8.45,55.5,2,.1,.6);
O(M.wood,48,8.22,55.5,1.7,.45,.15);
block(48,55.5,2,.6);
// костёр
for(let i=0;i<10;i++){const a=i*.628;S3(boulder,M2.rock,49.5+Math.cos(a)*.55,8.1,46.5+Math.sin(a)*.55,.17,.14,.17,a,a,0,outer)}
for(let i=0;i<3;i++)S3(cyl,M.wood,49.5,8.15,46.5,.13,.9,.13,0,i*2.1,1.45,outer);
block(49.5,46.5,1.2,1.2);
const campF=new THREE.Mesh(cone,fire(0xff6a14,.9)),campC=new THREE.Mesh(cone,fire(0xffd860,.9));
outer.add(campF,campC);
const campL=new THREE.PointLight(0xff7a22,1.4,9,2);
campL.position.set(49.5,9,46.5);
outer.add(campL);
const campSmoke=[...Array(8)].map((v,i)=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x8a817a,transparent:true,depthWrite:false,opacity:0}));outer.add(p);return{p,t:i/8}});
// оливы и плющ
function olive(x,z,y=0){for(let i=0;i<3;i++)S3(cyl,M.wood,x+R(-.15,.15),y+.55+i*.35,z+R(-.15,.15),.3-i*.06,.7,.3-i*.06,R(-.3,.3),0,R(-.3,.3),outer);for(let i=0;i<14;i++)S3(boulder,M2.olive,x+R(-1,1),y+2+R(-.35,.6),z+R(-1,1),R(.35,.65),R(.25,.45),R(.35,.65),R(0,3),R(0,3),0,outer);if(!y)block(x,z,.6,.6)}
for(const[x,z]of[[-24,42],[-24,51],[24,21],[-24,20.5],[22,64],[-21,66]])olive(x,z);
olive(47,44,8);
olive(57,56,8);
for(const[x,z,dx,dz,n]of[[-18.95,27,0,7,260],[18.95,27,0,7,200],[-26.9,62,0,8,150],[9,18.95,6,0,220],[-9,18.95,6,0,220],[53.9,53.2,0,.8,70]])for(let i=0;i<n;i++){const u=R(-.5,.5),h=Math.pow(Math.random(),1.6)*(4*(1-Math.abs(u)))+(x>50?8:0);S3(sph,M2.ivy,x+u*dx+R(-.04,.04),h,z+u*dz,dx?R(.12,.3):.07,R(.1,.26),dx?.07:R(.12,.3),0,0,R(-1,1),detail)}
// прилавки: еда и зелья
for(const u of[-1.2,0,1.2]){const[x,z]=tavern.at(u,1.35);S3(cyl,M.wood,x,.62,z,.6,.3,.6,0,0,0,detail);S3(cyl,M.wood,x,.25,z,.45,.5,.45,0,0,0,detail);for(let i=0;i<14;i++)S3(sph,u<0?M2.apple:u>0?M2.grape:M2.bread,x+R(-.2,.2),.8+R(0,.1),z+R(-.2,.2),u>0?.09:.15,u>0?.09:u?.15:.11,u>0?.09:u?.15:.26,0,R(0,3),0,detail)}
for(let i=0;i<7;i++){const[x,z]=tavern.at(-.6+i*.17,.45);S3(sph,i%2?M2.potR:M2.potB,x,1.17,z,.13,.15,.13,0,0,0,detail);S3(cyl,M2.potR,x,1.28,z,.04,.1,.04,0,0,0,detail)}
// прилавки: мечи, щиты, шлемы
for(let i=0;i<4;i++){const w=weapon(i%2?1:2),[x,z]=smith.at(-1.2+i*.3,.7);w.position.set(x,1.12,z);w.rotation.set(Math.PI/2,0,Math.PI/2);w.scale.setScalar(.7);detail.add(w)}
for(let i=0;i<3;i++){const[x,z]=smith.at(.5+i*.45,.7);S3(sph,i%2?M.bronze:M.iron,x,1.17,z,.34,.3,.34,0,0,0,detail);S3(box,M.red,x,1.35,z,.3,.1,.06,0,0,0,detail)}
{const a=weapon(6),[x,z]=smith.at(-1.9,1.2);a.position.set(x,.55,z);a.rotation.y=-Math.PI/2;detail.add(a)}
// Внешняя аркада Колизея (видна из города и с горы)
const drum=new THREE.Group();
scene.add(drum);
for(let i=0;i<48;i++){const a=(i+.5)/48*6.283,c=Math.cos(a),s=Math.sin(a);if(s>.55)continue;const r=19.6,ry=Math.atan2(c,s);
 for(let k=0;k<3;k++){const y=k*3.5;B3(M.trav,Math.cos(a+.065)*r,y+1.75,Math.sin(a+.065)*r,.7,3.5,1,Math.atan2(Math.cos(a+.065),Math.sin(a+.065)),drum);S3(archGeo,M.marble,c*r,y+2.1,s*r,1,1,1.4,0,ry,0,drum);B3(M.marble,c*r,y+3.4,s*r,2.7,.3,1.1,ry,drum)}
 B3(M.trav2,c*r,11.4,s*r,2.7,1.8,.9,ry,drum)}
bake();
drum.children.forEach(m=>m.castShadow=false);
// ---------- Животные ----------
const AM={dog:sur('dog','plaster',0x9a6a34,.9),dog2:sur('dog2','plaster',0x4a3a2c,.9),dog3:sur('dog3','plaster',0xc8a878,.9),cat:sur('cat','plaster',0x55504a,.9),cat2:sur('cat2','plaster',0xc87a2c,.9),horse:sur('horse','plaster',0x6a3a1c,.7),mane:sur('mane','plaster',0x1c100a,.9)};
function beast(m,s,horse){const g=new THREE.Group(),p=(par,geo,mm,x,y,z,sx,sy,sz,rx=0)=>{const o=new THREE.Mesh(geo,mm);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.x=rx;o.castShadow=true;par.add(o);return o},node=(x,y,z)=>{const n=new THREE.Group();n.position.set(x,y,z);g.add(n);return n};
 p(g,sph,m,0,.55,0,.34,.36,.78);p(g,sph,m,0,.58,.2,.36,.42,.4);
 const head=node(0,horse?.72:.66,.3);if(horse){p(head,cyl,m,0,.18,.08,.18,.48,.24,.55);p(head,sph,m,0,.4,.27,.18,.19,.34,.5);p(head,box,AM.mane,0,.26,0,.04,.46,.1,.55)}else{p(head,sph,m,0,.14,.13,.27,.25,.27);p(head,sph,m,0,.09,.28,.13,.11,.18);p(head,sph,AM.mane,0,.11,.37,.05,.04,.04)}
 const ey=horse?.55:.29,ez=horse?.2:.1;for(const x of[-.08,.08]){p(head,cone,m,x,ey,ez,.09,.14,.06);p(head,sph,AM.mane,x*.8,horse?.45:.17,horse?.34:.25,.035,.035,.02)}
 const legs=[[-.11,.25],[.11,.25],[-.11,-.25],[.11,-.25]].map(([x,z])=>{const l=node(x,.5,z);p(l,cyl,m,0,-.24,0,horse?.08:.09,.5,horse?.08:.09);p(l,sph,horse?AM.mane:m,0,-.48,.03,.1,.06,.13);return l});
 const tail=node(0,.64,-.36);p(tail,cone,horse?AM.mane:m,0,horse?-.16:.14,-.08,horse?.15:.08,.42,horse?.1:.08,horse?.45:-.7);
 g.scale.setScalar(s);outer.add(g);return{g,head,legs,tail,walk:0,ph:R(0,6)}}
const dogs=[[AM.dog,5,35],[AM.dog2,-6,45],[AM.dog3,10,52]].map(([m,x,z])=>{const d=beast(m,.78);Object.assign(d,{x,z,tx:x,tz:z,wait:0});return d});
const horses=[[-15.4,33.4,1.9],[14.2,59.8,-2]].map(([x,z,yaw])=>{const h=beast(AM.horse,1.9,true);h.g.position.set(x,0,z);h.g.rotation.y=yaw;block(x,z,1.6,1.8);return h});
const cats=[[45.2,9,43,2,AM.cat2],[52,9,57.8,3.14,AM.cat],[-28.3,.1,36,1.57,AM.cat]].map(([x,y,z,yaw,m])=>{const c=beast(m,.55);c.g.position.set(x,y-.12,z);c.g.rotation.y=yaw;c.legs.forEach((l,i)=>l.rotation.x=i>1?-1.5:0);return Object.assign(c,{yaw,x,z})});
const birdInst=(n,color)=>{const b=pool(sph,new THREE.MeshLambertMaterial({color}),n),w=pool(wing,new THREE.MeshLambertMaterial({color,side:THREE.DoubleSide}),n),h=pool(sph,new THREE.MeshLambertMaterial({color}),n);b.count=w.count=h.count=n;outer.add(b,w,h);return{b,w,h}};
const PIG=birdInst(18,0x8a909a),GULL=birdInst(22,0xf2f2ee);
const pigs=[...Array(18)].map(()=>({hx:2+R(-2.5,2.5),hz:36+R(-1.5,2),x:2,y:0,z:36,yaw:R(0,6),fly:0,ph:R(0,9),vx:0,vz:0}));
pigs.forEach(p=>{p.x=p.hx;p.z=p.hz});
const M4=new THREE.Object3D();
function bird(set,i,x,y,z,yaw,s,flap,peck=0){const put_=(m,dy,dz,sx,sy,sz,rx=0)=>{M4.position.set(x+Math.sin(yaw)*dz,y+dy,z+Math.cos(yaw)*dz);M4.rotation.set(rx,yaw,0);M4.scale.set(sx,sy,sz);M4.updateMatrix();m.setMatrixAt(i,M4.matrix)};
 put_(set.b,0,0,.16*s,.15*s,.3*s,peck*.4);put_(set.h,(.11-peck*.13)*s,.15*s,.1*s,.1*s,.11*s);put_(set.w,.02*s,0,(flap===0?.12:.45)*s,flap*s||.05*s,.6*s)}
function animals(dt,t){const px=G.P?G.P.pos.x:0,pz=G.P?G.P.pos.z:0;
 for(const d of dogs){const pd=Math.hypot(px-d.x,pz-d.z),near=G.inCity&&pd<6&&pz>19&&px>-27&&px<26;let tx=d.tx,tz=d.tz,sp=1.1;
  if(near){tx=px;tz=pz;sp=pd>1.5?2.4:0}else{d.wait-=dt;if(Math.hypot(tx-d.x,tz-d.z)<.5||d.wait<-9){const w=WAY[Math.random()*WAY.length|0];d.tx=w[0]+R(-1,1);d.tz=w[1]+R(-1,1);d.wait=R(1,4)}if(d.wait>0)sp=0}
  const dx=tx-d.x,dz=tz-d.z,l=Math.hypot(dx,dz)||1;if(sp){d.x+=dx/l*sp*dt;d.z+=dz/l*sp*dt;d.walk+=sp*dt;collide(d,.35)}if(sp||near){let a=Math.atan2(dx,dz)-d.g.rotation.y;d.g.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,7*dt)}
  d.g.position.set(d.x,0,d.z);d.legs.forEach((leg,i)=>leg.rotation.x=sp?Math.sin(d.walk*8+(i===0||i===3?0:3.14))*.6:0);d.tail.rotation.y=Math.sin(t*(near?16:3)+d.ph)*(near?.9:.25);d.head.rotation.x=near?-.15:Math.sin(t*.7+d.ph)*.15}
 horses.forEach(h=>{h.head.rotation.x=.15+Math.max(0,Math.sin(t*.35+h.ph))*.7;h.tail.rotation.z=Math.sin(t*2+h.ph)*.35});
 cats.forEach(c=>{const a=Math.atan2(px-c.x,pz-c.z)-c.yaw;c.head.rotation.y=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.2,1.2);c.tail.rotation.z=Math.sin(t*1.5+c.ph)*.8});
 pigs.forEach((p,i)=>{if(p.fly<=0&&G.inCity&&Math.hypot(px-p.x,pz-p.z)<3.2){p.fly=R(7,10);const a=Math.atan2(p.x-px,p.z-pz)+R(-.6,.6);p.vx=Math.sin(a)*3;p.vz=Math.cos(a)*3;p.yaw=a;noise(.25,1800,.12,'bandpass')}
  if(p.fly>0){p.fly-=dt;if(p.fly>3.5){p.x+=p.vx*dt;p.z+=p.vz*dt;p.y=Math.min(6,p.y+3*dt)}else{const k=Math.min(1,dt/Math.max(.3,p.fly));p.x+=(p.hx-p.x)*k;p.z+=(p.hz-p.z)*k;p.y+=(0-p.y)*k;p.yaw=Math.atan2(p.hx-p.x,p.hz-p.z)}if(p.fly<=0){p.y=0;p.x=p.hx;p.z=p.hz}}
  const peck=p.fly<=0&&Math.sin(t*3+p.ph*4)>.4?1:0;if(p.fly<=0&&Math.random()<dt*.3)p.yaw+=R(-1,1);bird(PIG,i,p.x,p.y+.12,p.z,p.yaw,1,p.fly>0?Math.sin(t*22+i)*1.4:0,peck)});
 for(let i=0;i<22;i++){const r=5+(i*3.7)%14,a=t*(.18+(i%5)*.02)+i*2.4;bird(GULL,i,-52+Math.cos(a)*r,3+(i%6)*1.3+Math.sin(t+i)*.5,46+Math.sin(a)*r*1.4,-a,2.2,Math.sin(t*5+i)*.5+.15)}
 for(const s of[PIG,GULL])for(const k in s)s[k].instanceMatrix.needsUpdate=true}
// ---------- Тренировочные манекены ----------
const dummies=[[-3.8,23],[-3.8,28.6]].map(([x,z])=>{const g=new THREE.Group();g.position.set(x,0,z);city.add(g);const p=(geo,m,px,py,pz,sx,sy,sz)=>{const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o};
 p(cyl,M.wood,0,.7,0,.18,1.4,.18);p(cyl,M2.bread,0,1.3,0,.5,.75,.4);p(sph,M2.bread,0,1.86,0,.34,.38,.34);p(box,M.wood,0,1.52,0,1.15,.1,.1);for(const y of[1.05,1.55])p(cyl,M.red,0,y,0,.53,.07,.43);p(cyl,M.iron,0,.05,0,.9,.1,.9);block(x,z,.6,.6);return{g,x,z,v:0,a:0,vx:0,ax:0,hits:0}});
const nearDummy=(r=3)=>G.P&&dummies.find(d=>Math.hypot(d.x-G.P.pos.x,d.z-G.P.pos.z)<r);
export function dummyStrike(reachR,power){const d=dummies.find(d=>{const dx=d.x-G.P.pos.x,dz=d.z-G.P.pos.z,l=Math.hypot(dx,dz)||1;return l<=reachR&&(-Math.sin(G.P.yaw)*dx-Math.cos(G.P.yaw)*dz)/l>.6});if(!d)return;
 d.hits++;d.vx-=power*4;d.v+=R(-2,2)*power;thud();if(G.P.w&&power<1.8)noise(.1,2500,.3,'bandpass');G.shake=.1*power;puff(d.x,d.z);note(`Удар ${d.hits}${power>1.3?' · сильный!':''}`)}
// ---------- Обновление мира ----------
function extraTick(dt,real){const t=performance.now()/1000;
 outer.visible=G.explore;drum.visible=G.inCity;
 if(scene.fog){scene.fog.density=G.inCity&&G.P.pos.z>18?Math.min(G.fogBase*.42,.006):G.fogBase}
 seaU.t.value=t;seaU.fogCol.value.copy(scene.fog.color);seaU.fogD.value=scene.fog.density*.8;seaU.sunDir.value.copy(G.sunBase).normalize();seaU.sunCol.value.copy(sun.color);
 boats.forEach((b,i)=>{b.position.y=-2.2+Math.sin(t*1.2+i*2)*.1;b.rotation.z=Math.sin(t*.9+i)*.05});
 const k=1+Math.sin(t*12)*.15+Math.sin(t*21)*.1;campF.position.set(49.5,8.5,46.5);campF.scale.set(.6/k,.85*k,.6/k);campC.position.set(49.5,8.4,46.5);campC.scale.set(.28,.5*k,.28);campL.intensity=1.4*k;
 for(const s of campSmoke){s.t=(s.t+real*.2)%1;s.p.position.set(49.5+s.t*s.t,8.9+s.t*3.5,46.5);s.p.scale.setScalar(.4+s.t*1.5);s.p.material.opacity=.28*Math.sin(Math.PI*s.t)}
 if(G.explore)animals(dt,t);
 dummies.forEach(d=>{d.v+=(-d.a*60-d.v*4)*dt;d.a+=d.v*dt;d.vx+=(-d.ax*60-d.vx*4)*dt;d.ax+=d.vx*dt;d.g.rotation.z=d.a*.25;d.g.rotation.x=d.ax*.25*(G.P&&G.P.pos.z<d.z?-1:1)});
 worldAudio(real);
 if(G.charge&&performance.now()-G.charge>1100)chargeEnd();
 if(G.P&&G.explore){G.P.st=Math.min(G.P.maxSt,G.P.st+G.P.regen*real)}
 if(G.P&&G.explore&&TOUCH){const n=!!nearDummy();for(const id of['atk','kick'])$(id).style.visibility=n?'':'hidden'}}
// ===== Персонал арены, носилки, лазарет =====
let crewGen=null,hospital=null;
const crewPos=[];
const ARENA_GATE={x:0,wallZ:12.8,insideZ:10.8,outsideZ:14.6,halfWidth:1.3};
D(box,0x1a0f08,-12.8,1.2,0,.25,2.4,2,scene);
for(const z of[-1.15,1.15])D(box,0x6b4a2a,-12.7,1.3,z,.3,2.6,.25,scene);
D(box,0x6b4a2a,-12.7,2.65,0,.3,.25,2.6,scene);
function man(g,x,z,tunic,apron){const m=new THREE.Group();m.position.set(x,0,z);g.add(m);const top=m.top=new THREE.Group();m.add(top);
 const sk=skinM({color:0xb98260}),part_=(geo,mt,p,px,py,pz)=>{const o=new THREE.Mesh(geo,mt);o.position.set(px,py,pz);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 const toga_=mk(togaGeo,0xffffff,top,0,.3,0,.95,.85,.75),hem={value:new THREE.Vector2()};toga_.material=new THREE.MeshStandardMaterial({color:tunic,roughness:.9,map:folds,bumpMap:folds,bumpScale:.03});clothPatch(toga_,hem);
 toga_.onBeforeRender=()=>hem.value.set(m.limbs[0].rotation.x,m.limbs[1].rotation.x);
if(apron)mk(box,0x4a2c17,top,0,1,.2,.36,.75,.05);mk(cyl,0xb07a52,top,0,1.6,0,.12,.14,.12);
 part_(headHi,skinM({color:0xb98260,vertexColors:true}),top,0,1.74,0).scale.y=1.12;for(const k of[-1,1])part_(eyeHi,eyeM,top,k*.05,1.765,.128).scale.set(.032,.019,.022);
 part_(new THREE.SphereGeometry(.164,32,16,0,6.29,0,1.35),new THREE.MeshStandardMaterial({color:0x1c1008,roughness:.9,bumpMap:humanTex,bumpScale:.03}),top,0,1.76,-.015).rotation.x=-.4;
 m.limbs=[-.11,.11].map(a=>{const p=part_(legHi,sk,m,a,.9,0);part_(footHi,new THREE.MeshStandardMaterial({color:0x9a6a48,vertexColors:true}),p,0,0,0);return p});
 m.forearms=[];m.hands=[];
 for(const side of[-1,1]){const arm=new THREE.Group();arm.position.set(side*.29,1.42,0);top.add(arm);arm.userData.bone=limb(arm,0xb98260,.078,.068,.34,-.17);
  const fore=new THREE.Group();fore.position.y=-.34;arm.add(fore);fore.userData.bone=limb(fore,0xb98260,.064,.052,.29,-.145);
  const hand=new THREE.Group();hand.position.y=-.29;fore.add(hand);part_(sph,sk,hand,0,0,0,.09,.105,.075);
  for(let i=0;i<4;i++)part_(cyl,sk,hand,(i-1.5)*.021,-.025,.045,.018,.075,.018).rotation.x=.55;
  m.limbs.push(arm);m.forearms.push(fore);m.hands.push(hand)}
 return m}
const DOWN=V(0,-1,0),ARM_Q=new THREE.Quaternion(),HAND_Q=new THREE.Quaternion(),STRETCHER_Q=new THREE.Quaternion();
function poseArmTo(m,i,target,bend=.1){const side=i?1:-1,arm=m.limbs[i+2],fore=m.forearms[i],shoulder=V(side*.29,1.42,0),elbow=shoulder.clone().lerp(target,.5).add(V(side*bend,0,0)),upper=elbow.sub(shoulder),lower=target.clone().sub(elbow),upperLen=upper.length(),upperBone=arm.userData.bone,lowerBone=fore.userData.bone;
 arm.position.copy(V(side*.29,1.42,0));arm.quaternion.setFromUnitVectors(DOWN,upper.clone().normalize());upperBone.position.y=-upperLen/2;upperBone.scale.y=upperLen/.34;
 lower.applyQuaternion(ARM_Q.copy(arm.quaternion).invert());const lowerLen=lower.length();fore.position.set(0,-upperLen,0);fore.quaternion.setFromUnitVectors(DOWN,lower.clone().normalize());lowerBone.position.y=-lowerLen/2;lowerBone.scale.y=lowerLen/.29;m.hands[i].position.y=-lowerLen}
function setCarryArms(m){poseArmTo(m,0,V(-.52,.75,0),.1);poseArmTo(m,1,V(.52,.75,0),.1)}
function holdBox(m,c){const center=m.top.localToWorld(V(0,.65,0)),orientation=m.top.getWorldQuaternion(STRETCHER_Q),hand=m.hands[0];hand.attach(c);hand.updateWorldMatrix(true,false);
 c.position.copy(hand.worldToLocal(center));hand.getWorldQuaternion(HAND_Q);c.quaternion.copy(HAND_Q.invert().multiply(orientation))}
function gripToStretcher(m,s){if(!m.grips)return;s.updateWorldMatrix(true,false);for(let i=0;i<2;i++){const hand=m.hands[i],grip=m.grips[i];hand.updateWorldMatrix(true,false);hand.getWorldQuaternion(HAND_Q);s.getWorldQuaternion(STRETCHER_Q);grip.quaternion.copy(HAND_Q.invert().multiply(STRETCHER_Q))}}
function constrainCrew(o){const p=o.position;if(p.z<ARENA_GATE.wallZ-1.3){const r=Math.hypot(p.x,p.z);if(r>12.25){p.x*=12.25/r;p.z*=12.25/r}}
 else if(p.z<ARENA_GATE.outsideZ+.2)p.x=clamp(p.x,ARENA_GATE.x-ARENA_GATE.halfWidth,ARENA_GATE.x+ARENA_GATE.halfWidth)}
function*walk(units,speed){let busy=true;while(busy){const dt=yield;busy=false;for(const u of units){const{o,path}=u;if(!path.length)continue;busy=true;
  const[x,z]=path[0],dx=x-o.position.x,dz=z-o.position.z,d=Math.hypot(dx,dz),s=speed*dt,px=o.position.x,pz=o.position.z;
  if(d<=s+.02){o.position.x=x;o.position.z=z;path.shift()}else{o.position.x+=dx/d*s;o.position.z+=dz/d*s;o.rotation.y=Math.atan2(dx,dz);
   if(o.position.z>19){const bx=o.position.x,bz=o.position.z;collide(o.position,.4);if(Math.hypot(o.position.x-bx,o.position.z-bz)>s*.5){o.position.x-=dz/d*s;o.position.z+=dx/d*s;collide(o.position,.4);if((u.n=(u.n||0)+1)>200){u.n=0;path.shift()}}}}
  constrainCrew(o);
  if(o.userData.step)o.userData.step(Math.hypot(o.position.x-px,o.position.z-pz),dt);
  else{const t=performance.now()/120;o.limbs.slice(0,2).forEach((l,i)=>l.rotation.x=Math.sin(t+(i?3.14:0))*.5)}}}
 for(let t=0;t<.3;){const dt=yield;t+=dt;units.forEach(u=>u.o.userData.step&&u.o.userData.step(0,dt))}}
function*pause(s,f){for(let t=0;t<s;){const dt=yield;t+=dt;f&&f(t,dt)}}
const ease=k=>k*k*(3-2*k);
function findSpot(){for(const[x,z]of[[-19,23],[19,23],[-19,36],[19,36],[-19,58],[19,61],[-12,62],[12,45]])if(!solids.some(s=>x+3.5>s[0]&&x-3.5<s[2]&&z+3>s[1]&&z-3<s[3]))return[x,z];return[-19,23]}
function buildHospital(){const[x,z]=findSpot(),g=new THREE.Group(),face=x<0?1:-1;g.position.set(x,0,z);scene.add(g);
 D(box,0xb9a488,0,.05,0,6,.1,5,g);D(box,0xd8c6a4,-2.9*face,1.7,0,.3,3.4,5,g);for(const s of[-2.4,2.4])D(box,0xd8c6a4,0,1.7,s,6,3.4,.25,g);D(box,0x9a3f26,0,3.55,0,6.5,.3,5.6,g);
 for(const s of[-1.4,1.4]){mk(cyl,0xe8e0d0,g,2.8*face,1.7,s,.38,3.4,.38)}D(box,0xf0ead8,2.95*face,3.1,0,.1,.5,1.6,g);D(box,0x8a1a10,3.02*face,3.1,0,.06,.36,.1,g);D(box,0x8a1a10,3.02*face,3.1,0,.06,.1,.36,g);
 D(box,0x6b4a2a,-.8*face,.45,0,1,.2,2.3,g);D(box,0xf0ead8,-.8*face,.6,0,.9,.1,2.2,g);const doc=man(g,-1.9*face,0,0xf0ead8);doc.rotation.y=Math.PI/2*face;block(x-2.9*face,z,.4,5);block(x,z-2.4,6,.3);block(x,z+2.4,6,.3);
 const bed=new THREE.Group();bed.position.set(-.65*face,.0,0);g.add(bed);
 D(box,0x55331a,0,.28,0,1.15,.42,2.45,bed);D(box,0xe8e0d0,0,.53,0,1.05,.12,2.35,bed);
 D(box,0xe8e0d0,0,.63,.88,.75,.1,.48,bed);D(box,0xd8c7a0,0,.61,.25,1.02,.08,1.2,bed);
 const stain=new THREE.Mesh(box,new THREE.MeshStandardMaterial({color:0x8a0808,transparent:true,opacity:.7,depthWrite:false}));
 const bandage=new THREE.Mesh(box,new THREE.MeshStandardMaterial({color:0xf4efe2,roughness:.9,transparent:true,opacity:0}));
 const vial=new THREE.Group();g.add(vial);mk(cyl,0x8a1a10,vial,-.8*face,.78,-.45,.09,.22,.09);mk(cyl,0xa67c2a,vial,-.8*face,.91,-.45,.05,.06,.05);
 return{g,doc,x,z,face,cot:-.8*face,bed,stain,bandage,vial}}
function stretcher(){const s=new THREE.Group();G.round.add(s);
 for(const x of[-.42,.42]){mk(cyl,0x8a5a2a,s,x,0,0,.085,3.5,.085).rotation.x=Math.PI/2;for(const z of[-1.63,1.63])mk(cyl,0x3a200d,s,x,0,z,.1,.26,.1).rotation.x=Math.PI/2}
 mk(box,0xd8c7a0,s,0,.025,0,.84,.035,2.3);for(const z of[-1.17,1.17])mk(cyl,0x6b4a2a,s,0,0,z,.07,.9,.07).rotation.z=Math.PI/2;
 const men=[1,-1].map(d=>{const m=man(s,0,d*1.96,0xe4d8c0);m.grips=m.hands.map(hand=>{const grip=new THREE.Group();hand.add(grip);mk(cyl,0x3a200d,grip,0,0,0,.105,.28,.105).rotation.x=Math.PI/2;return grip});return m});
 let h=.85,walkCycle=0,amp=0;
 const pose=()=>{const bob=Math.abs(Math.sin(walkCycle))*.05*amp,c=Math.max(0,.85-h),leg=Math.cos(walkCycle)*.45*amp;
  s.position.y=h+bob;
  for(let i=0;i<men.length;i++){const m=men[i],d=i?-1:1;m.position.y=-(h+bob);m.top.position.y=bob-c;m.limbs.slice(0,2).forEach((l,j)=>{l.position.y=.9-c+bob;l.scale.y=(.9-c+bob)/.9;l.rotation.x=j?-leg:leg});
   poseArmTo(m,0,V(-.42,h+c,-d*.33));poseArmTo(m,1,V(.42,h+c,-d*.33));gripToStretcher(m,s)}};
 const lift=v=>{h=v;pose()};
 s.userData.step=(dist,dt)=>{walkCycle+=dist*4.4;amp+=((dist>1e-4?1:0)-amp)*Math.min(1,10*dt);pose()};
 lift(.85);return{s,men,lift}}
export function*medics(){const at=G.E.pos.clone();yield*pause(.8);const{s,men,lift}=stretcher();s.position.x=-12.4;crewPos.push(s.position);
 const u={o:s,men,path:[[at.x-1.1,at.z]]};yield*walk([u],3.4);s.rotation.y=0;yield*pause(.8,t=>lift(.85-.45*Math.min(1,t/.8)));
 s.attach(G.E.mesh);const a=G.E.mesh.position.clone(),q=G.E.mesh.quaternion.clone(),to=V(0,.2,.9),tq=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0));
 yield*pause(1.4,t=>{const k=Math.min(1,t/1.4);G.E.mesh.position.lerpVectors(a,to,k);G.E.mesh.quaternion.copy(q).slerp(tq,k)});
 yield*pause(1,t=>lift(.4+.45*Math.min(1,t)));hospital=hospital||buildHospital();const H=hospital;
 u.path=[[0,8],[0,13],[0,20],[0,H.z],[H.x+4.5*H.face,H.z],[H.x+H.cot,H.z]];yield*walk([u],2.3);
 s.rotation.y=0;yield*pause(.8,t=>lift(.85*(1-Math.min(1,t/.8))));
 while(H.bed.userData.patient)yield*pause(.5);
 const patientMesh=G.E.mesh;H.bed.attach(patientMesh);for(const limb of G.E.skins||[])scene.attach(limb.m);const from=patientMesh.position.clone(),fromQ=patientMesh.quaternion.clone(),bedQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,0));
 yield*pause(1.5,t=>{const k=Math.min(1,t/1.5);patientMesh.position.lerpVectors(from,V(0,.72,0),k);patientMesh.quaternion.copy(fromQ).slerp(bedQ,k)});
 G.E.torso.add(H.stain);G.E.torso.add(H.bandage);H.stain.position.set(0,.13,-.205);H.stain.scale.set(.18,.12,.015);H.bandage.position.set(-.04,.18,-.22);H.bandage.scale.set(.38,.13,.025);
 const patient={fighter:G.E,mesh:patientMesh,bed:H.bed,hp:G.E.hp,maxHp:G.E.max,time:0,discharge:0,phase:'examination',hospital:H};
 H.bed.userData.patient=patient;G.patients.push(patient);
 u.path=[[ARENA_GATE.x,H.z],[ARENA_GATE.x,20],[ARENA_GATE.x,ARENA_GATE.outsideZ]];yield*walk([u],2.3);
 G.round.remove(s)}
function updatePatients(dt){for(const p of [...G.patients]){p.time+=dt;const t=p.time,H=p.hospital;
  p.phase=t<3?'examination':t<7?'bandaging':t<9?'medicine':'recovery';
  H.stain.material.opacity=.7*(1-clamp((t-1)/8,0,1));H.bandage.material.opacity=clamp((t-3)/2,0,1)*(1-clamp((t-9)/12,0,1));
  if(t>=7&&!p.vialHeld){H.doc.top.attach(H.vial);H.vial.position.set(0,.55,.3);p.vialHeld=true}
  if(t>=9&&p.hp<p.maxHp){p.hp=Math.min(p.maxHp,p.hp+p.maxHp*dt/14);p.fighter.hp=p.hp}
  const doc=H.doc,targetX=p.bed.position.x-1.25*H.face,dx=targetX-doc.position.x,dz=p.bed.position.z-doc.position.z,d=Math.hypot(dx,dz);
  if(d>.04){const step=Math.min(d,1.3*dt);doc.position.x+=dx/d*step;doc.position.z+=dz/d*step;doc.rotation.y=Math.atan2(dx,dz)}
  const action=t<3?-.8:t<7?-1.25:t<9?-1.65:-.6;doc.limbs[2].rotation.x=action+Math.sin(t*5)*.12;doc.limbs[3].rotation.x=action+Math.cos(t*5)*.12;
  p.mesh.position.y=.72+Math.abs(Math.sin(t*2.1))*.018;p.fighter.hp=p.hp;
  if(p.hp>=p.maxHp){p.phase='discharge';p.discharge+=dt;const k=clamp(p.discharge/4,0,1),sit=clamp(k/.45,0,1),stand=clamp((k-.45)/.3,0,1);
   p.mesh.rotation.x=Math.PI/2-(Math.PI/2-.2)*sit-.2*stand;p.mesh.position.y=.72+.12*sit-.84*stand;
   p.mesh.position.x=-2.6*H.face*clamp((k-.75)/.25,0,1);
   if(k>.75)p.fighter.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(t*7+(i?Math.PI:0))*.18*clamp((k-.75)/.25,0,1));
   if(k>=1){p.bed.userData.patient=null;p.bed.remove(p.mesh);p.mesh.visible=false;H.g.attach(H.vial);H.vial.position.set(-.8*H.face,.78,-.45);p.fighter.skins?.forEach(o=>{scene.remove(o.m);o.m.geometry.dispose()});p.fighter.skins=null;G.patients.splice(G.patients.indexOf(p),1)}}}}
function*carryCorpse(){G.corpse=null;
 const halves=G.E.split?[[G.E.torso,G.E.head,G.E.armR,G.E.left],[G.E.hips,...G.E.legs]]:[[G.E.torso,G.E.head,G.E.armR,G.E.left,...G.E.legs]];
 const wp=o=>o.getWorldPosition(V(0,0,0)),mid=l=>l.reduce((v,o)=>v.add(wp(o)),V(0,0,0)).divideScalar(l.length);
 const loads=halves.map((list,n)=>{const main=list.filter(o=>o&&(o===G.E.torso||o===G.E.hips||G.E.legs.includes(o))),p=mid(main),legs=main.filter(o=>G.E.legs.includes(o));
  const d=G.E.split?(n?wp(G.E.hips).sub(mid(legs)):wp(G.E.head).sub(wp(G.E.torso))):wp(G.E.torso).sub(mid(legs)),c=new THREE.Group();c.position.set(p.x,0,p.z);G.round.add(c);return{c,list,p,yaw:Math.PI-Math.atan2(d.x,d.z)}});
 const{s,men,lift}=stretcher();s.position.x=-12.4;crewPos.push(s.position);const u={o:s,men,path:[[loads[0].p.x-1.2,loads[0].p.z]]};yield*walk([u],2.6);
 s.rotation.y=0;yield*pause(.8,t=>lift(.85*(1-Math.min(1,t/.8))));
 const lean=(m,k,arm)=>{m.top.rotation.x=.48*k;m.limbs[2].rotation.x=-.8*arm;m.limbs[3].rotation.x=-.8*arm};
 for(const L of loads)for(const o of L.list)if(o)L.c.attach(o);
 const near=Math.hypot(loads[0].p.x-s.position.x,loads[0].p.z-s.position.z)<=2.1;
 if(near){
  yield*pause(.8,t=>men.forEach(m=>lean(m,Math.min(1,t/.8),Math.min(1,t/.8))));
  loads.forEach(L=>{s.attach(L.c);L.a=L.c.position.clone();L.r=L.c.rotation.y});
  yield*pause(1.3,t=>{const k=Math.min(1,t/1.3);loads.forEach((L,n)=>{const to=V(0,.05,G.E.split?(n?.6:-.45):0),yaw=L.yaw-s.rotation.y;L.c.position.lerpVectors(L.a,to,k);L.c.position.y=L.a.y+(to.y-L.a.y)*k+Math.sin(k*Math.PI)*.2;L.c.rotation.y=L.r+Math.atan2(Math.sin(yaw-L.r),Math.cos(yaw-L.r))*k})});
  yield*pause(.45,()=>men.forEach(m=>lean(m,0,0)));
 }else{
  const carrier=men[0],grip=new THREE.Group();
  G.round.attach(carrier);carrier.position.set(s.position.x,0,s.position.z+1.96);carrier.rotation.y=Math.PI;
  carrier.userData.step=(dist,dt)=>{carrier.walk=(carrier.walk||0)+dist*4.4;const leg=Math.cos(carrier.walk)*.45;carrier.limbs[0].rotation.x=leg;carrier.limbs[1].rotation.x=-leg};
  const toward=V(s.position.x-loads[0].p.x,0,s.position.z-loads[0].p.z).normalize();
  const pickup=[loads[0].p.x+toward.x*.7,loads[0].p.z+toward.z*.7];
  yield*walk([{o:carrier,path:[pickup]}],2.4);
  carrier.rotation.y=Math.atan2(loads[0].p.x-carrier.position.x,loads[0].p.z-carrier.position.z);
  yield*pause(.7,t=>lean(carrier,Math.min(1,t/.7),Math.min(1,t/.7)));
  grip.position.set(0,-.62,.08);carrier.limbs[2].add(grip);
  for(const L of loads){grip.attach(L.c);L.a=L.c.position.clone()}
  yield*pause(.8,t=>{const k=Math.min(1,t/.8);lean(carrier,1-.9*k,1-.25*k);loads.forEach((L,n)=>L.c.position.lerpVectors(L.a,V(0,-.65,n?.25:0),k))});
  yield*walk([{o:carrier,path:[[s.position.x+.8,s.position.z]]}],2.1);
  for(const L of loads){s.attach(L.c);L.a=L.c.position.clone();L.r=L.c.rotation.y}
  yield*pause(1.2,t=>{const k=Math.min(1,t/1.2);loads.forEach((L,n)=>{const to=V(0,.05,G.E.split?(n?.6:-.45):0),yaw=L.yaw-s.rotation.y;L.c.position.lerpVectors(L.a,to,k);L.c.rotation.y=L.r+Math.atan2(Math.sin(yaw-L.r),Math.cos(yaw-L.r))*k})});
  s.attach(carrier);carrier.position.set(0,0,1.96);carrier.rotation.set(0,Math.PI,0);carrier.top.rotation.x=0;carrier.limbs[2].rotation.x=carrier.limbs[3].rotation.x=0;
  yield*pause(.45,()=>lean(men[1],0,0));
 }
 yield*pause(1,t=>lift(.85*Math.min(1,t)));
 u.path=[[ARENA_GATE.x,ARENA_GATE.insideZ],[ARENA_GATE.x,ARENA_GATE.outsideZ]];yield*walk([u],1.8);
 G.round.remove(s);loads.forEach(L=>L.c.visible=false);G.E.skins&&G.E.skins.forEach(o=>o.m.visible=false)}
export function*cleaners(){yield*pause(4.5);if(G.corpse)yield*carryCorpse()}
const BM=()=>[stains,streaks,specks,prints,gore,domes,walls];
function bloodSpots(){const out=[],M_=new THREE.Matrix4(),p=V(0,0,0),q=new THREE.Quaternion(),sc=V(0,0,0);
 for(const m of BM())for(let i=0;i<m.count;i++){m.getMatrixAt(i,M_);M_.decompose(p,q,sc);if(sc.lengthSq()>.001&&Math.hypot(p.x,p.z)<14)out.push({m,i,x:p.x,z:p.z})}
 for(const o of steps)if(o.m.visible&&Math.hypot(o.m.position.x,o.m.position.z)<14)out.push({o:o.m,x:o.m.position.x,z:o.m.position.z});
 for(const o of puddles)if(o.visible&&Math.hypot(o.position.x,o.position.z)<14)out.push({o,x:o.position.x,z:o.position.z});return out}
function*wipe(x,z,r){const spots=bloodSpots().filter(b=>Math.hypot(b.x-x,b.z-z)<r),M_=new THREE.Matrix4(),p=V(0,0,0),q=new THREE.Quaternion(),sc=V(0,0,0);
 const saved=spots.map(b=>{if(b.o)return{b,scale:b.o.scale.clone()};b.m.getMatrixAt(b.i,M_);M_.decompose(p,q,sc);return{b,p:p.clone(),q:q.clone(),scale:sc.clone()}});
 for(let t=0;t<.55;){const dt=yield;t=Math.min(.55,t+dt);const k=1-t/.55;
  for(const s of saved){if(s.b.o){s.b.o.scale.copy(s.scale).multiplyScalar(k);continue}
   M_.compose(s.p,q.copy(s.q),sc.copy(s.scale).multiplyScalar(k));s.b.m.setMatrixAt(s.b.i,M_);s.b.m.instanceMatrix.needsUpdate=true}}
 for(const s of saved){if(s.b.o){s.b.o.visible=false;s.b.o.scale.copy(s.scale)}else{s.b.m.setMatrixAt(s.b.i,ZERO);s.b.m.instanceMatrix.needsUpdate=true}}
 return saved.length}
function scrub(){for(const m of BM()){for(let i=0;i<m.count;i++)m.setMatrixAt(i,ZERO);m.count=0;m.instanceMatrix.needsUpdate=true}
 steps.forEach(o=>o.m.visible=false);puddles.forEach(o=>{o.visible=false;o.scale.setScalar(1)});pools.length=0;G.drops=[];G.decals=[];G.grow=[];G.fountains=[];G.arteries=[];G.printN=G.stainN=G.smallN=G.streakN=G.domeN=G.wallN=0;if(G.P)G.P.bloody=0;if(G.E)G.E.bloody=0}
function chest(g,x,z){const c=new THREE.Group();c.position.set(x,0,z);g.add(c);
 mk(box,0x55331a,c,0,.22,0,.95,.44,.72);for(const x of[-.47,.47])mk(box,0x8a5a2a,c,x,.24,0,.06,.5,.76);
 for(const z of[-.35,.35])mk(box,0x8a5a2a,c,0,.24,z,.95,.5,.06);
 const lid=new THREE.Group();lid.position.set(0,.49,-.35);c.add(lid);mk(box,0x6b4a2a,lid,0,0,.35,.95,.08,.72);c.userData.lid=lid;
 for(const x of[-.49,.49])mk(box,0xa67c2a,c,x,.31,0,.035,.07,.28);
 lid.rotation.x=-1.25;c.userData.collisionRadius=.8;
 return c}
function*sweeper(){const g=new THREE.Group();G.round.add(g);yield*pause(8);
 const w=man(g,-12.4,1.2,0x5a4a36,true),rake=new THREE.Group();rake.position.set(0,-.04,0);rake.rotation.x=-.22;w.hands[0].add(rake);mk(cyl,0x6b4a2a,rake,0,-.34,0,.06,.82,.06);mk(box,0x7a5a30,rake,0,-.73,0,.62,.1,.18);crewPos.push(w.position);
 G.cleaning.phase='blood';
 while(true){const left=bloodSpots();if(!left.length)break;
  const dist=b=>Math.hypot(b.x-w.position.x,b.z-w.position.z),t=left.reduce((a,b)=>dist(b)<dist(a)?b:a);
  const radius=Math.hypot(t.x,t.z),tx=radius>12? t.x*12/radius:t.x,tz=radius>12?t.z*12/radius:t.z;
  yield*walk([{o:w,path:[[tx,tz]]}],3.6);w.rotation.y=Math.PI/2;puff(tx,tz);
  w.top.rotation.x=.12;w.limbs[2].rotation.x=-.7;w.forearms[0].rotation.x=.35;rake.rotation.x=-.22;
  const n=yield*wipe(t.x,t.z,1.8);if(n)G.cleaning.blood+=n;
  yield*pause(.2,k=>{rake.rotation.x=-.22+Math.sin(k*11)*.22;w.top.rotation.x=.12+Math.sin(k*11)*.04});w.limbs[2].rotation.x=w.forearms[0].rotation.x=0;w.top.rotation.x=0}
 scrub();w.hands[0].remove(rake);G.cleaning.phase='chest';
 const boxItem=chest(G.round,ARENA_GATE.x,ARENA_GATE.outsideZ-.4);G.cleaning.chest=boxItem;
 yield*walk([{o:w,path:[[ARENA_GATE.x,ARENA_GATE.insideZ],[ARENA_GATE.x,ARENA_GATE.outsideZ-.4]]}],3.2);
 w.rotation.y=Math.PI;setCarryArms(w);
 const start=boxItem.getWorldPosition(V(0,0,0)),hand=V(0,0,0);
 yield*pause(.75,t=>{const k=ease(Math.min(1,t/.75));w.top.rotation.x=.22*k;w.limbs[2].rotation.x=-.35*k;w.limbs[3].rotation.x=-.35*k;hand.copy(w.top.localToWorld(V(0,.65,0)));boxItem.position.lerpVectors(start,hand,k)});
 setCarryArms(w);holdBox(w,boxItem);w.carryingBox=true;
 w.userData.step=(dist,dt)=>{w.walk=(w.walk||0)+dist*4.4;const leg=Math.cos(w.walk)*.38;w.limbs[0].rotation.x=leg;w.limbs[1].rotation.x=-leg;w.top.position.y=Math.abs(Math.sin(w.walk))*.025;
  if(w.carryingBox)setCarryArms(w);else if(w.itemHeld){poseArmTo(w,0,V(-.42,.78,.08));poseArmTo(w,1,V(.36,1.05,-.08));w.forearms[1].rotation.x=.25}else{poseArmTo(w,0,V(-.34,1.02,0));poseArmTo(w,1,V(.34,1.02,0))}};
 yield*walk([{o:w,path:[[ARENA_GATE.x,ARENA_GATE.insideZ]]}],3.1);
 w.rotation.y=0;G.round.attach(boxItem);boxItem.position.set(ARENA_GATE.x,.02,ARENA_GATE.insideZ);boxItem.rotation.set(0,0,0);w.top.rotation.x=0;w.top.position.y=0;w.carryingBox=false;
 G.cleaning.phase='weapons';
 while(G.items.length){
  const it=G.items.reduce((a,b)=>Math.hypot(a.mesh.position.x-w.position.x,a.mesh.position.z-w.position.z)<Math.hypot(b.mesh.position.x-w.position.x,b.mesh.position.z-w.position.z)?a:b);
  const x=it.mesh.position.x,z=it.mesh.position.z;yield*walk([{o:w,path:[[x,z]]}],3.2);w.rotation.y=Math.atan2(x-w.position.x,z-w.position.z);
  yield*pause(.6,t=>{const k=ease(Math.min(1,t/.6));w.top.rotation.x=.38*k;w.limbs[2].rotation.x=-.75*k;w.forearms[0].rotation.x=.55*k});
  G.bodies=G.bodies.filter(b=>b.item!==it);G.round.attach(it.mesh);const from=it.mesh.position.clone();
  const handPos=w.hands[0].getWorldPosition(V(0,0,0));
  yield*pause(.65,t=>{const k=ease(Math.min(1,t/.65));it.mesh.position.lerpVectors(from,handPos,k)});
  w.hands[0].attach(it.mesh);it.mesh.position.set(0,0,0);it.mesh.rotation.set(0,0,0);w.itemHeld=true;
  const dest=boxItem.getWorldPosition(V(0,0,0));yield*walk([{o:w,path:[[dest.x,dest.z]]}],3.2);
  boxItem.attach(it.mesh);const index=G.cleaning.weapons,col=index%3,row=Math.floor(index/3),target=V((col-1)*.24,.5+row*.1,(col-1)*.16),start=it.mesh.position.clone(),fromRot=it.mesh.quaternion.clone();
  const toRot=new THREE.Quaternion().setFromEuler(new THREE.Euler(1.05+Math.sin(index*2.1)*.22,Math.cos(index*1.7)*.2,index*.73)),scale=it.mesh.scale.clone(),factor=(it.k===4||it.k===5)? .34:(it.k===3||it.k===7)? .48:.58,loadedScale=scale.clone().multiplyScalar(factor);
  yield*pause(.55,t=>{const k=ease(Math.min(1,t/.55));it.mesh.position.lerpVectors(start,target,k);it.mesh.scale.lerpVectors(scale,loadedScale,k);
   it.mesh.quaternion.copy(fromRot).slerp(toRot,k)});
  w.itemHeld=false;G.items.splice(G.items.indexOf(it),1);G.bodies=G.bodies.filter(b=>b.item!==it);G.cleaning.weapons++;
  yield*pause(.45,t=>{const k=1-ease(Math.min(1,t/.45));w.top.rotation.x=.38*k;w.limbs[2].rotation.x=-.75*k;w.forearms[0].rotation.x=.55*k});
 }
 const pos=boxItem.getWorldPosition(V(0,0,0));yield*walk([{o:w,path:[[pos.x,pos.z]]}],2.8);
 const ground=boxItem.getWorldPosition(V(0,0,0));G.round.attach(boxItem);boxItem.position.set(ARENA_GATE.x,.02,ARENA_GATE.insideZ);boxItem.rotation.set(0,0,0);
 yield*pause(.75,t=>{const k=ease(Math.min(1,t/.75));w.limbs[2].rotation.x=-.35*(1-k);w.limbs[3].rotation.x=-.35*(1-k);hand.copy(w.top.localToWorld(V(0,.65,0)));boxItem.position.lerpVectors(ground,hand,k)});
 w.top.rotation.x=0;setCarryArms(w);holdBox(w,boxItem);w.carryingBox=true;
 yield*walk([{o:w,path:[[ARENA_GATE.x,ARENA_GATE.insideZ],[ARENA_GATE.x,ARENA_GATE.outsideZ]]}],2.7);
 w.hands[0].remove(boxItem);G.round.remove(w);
 G.cleaning.phase='return'}
function*both(...g){g.forEach(x=>x.next());let dt=yield;while(g.length){g=g.filter(x=>!x.next(dt).done);dt=yield}}
export function startCrew(make){G.S.dirty=1;save();G.cleaning={phase:'body',blood:0,weapons:0,done:false};crewPos.length=0;crewGen=both(make(),sweeper());crewGen.round=G.round;crewGen.next()}
export function crewTick(dt){if(!crewGen)return;if(crewGen.round!==G.round){crewGen=null;crewPos.length=0;return}if(dt>0&&crewGen.next(dt).done){G.cleaning.phase='complete';G.cleaning.done=true;crewGen=null;crewPos.length=0}}
// ===== Дом на вершине, умывание, отдых =====
const home=new THREE.Group();
scene.add(home);
const H_=(c,x,y,z,sx,sy,sz,g=box)=>D(g,c,x,y,z,sx,sy,sz,home);
for(let i=0;i<8;i++)H_(i%2?0x7a6a58:0x8a7866,54.25+i*.5,8.04,50,.48,.04,6.8);
H_(0x7a4a2a,55.7,8.08,50,1.6,.03,2.4);
H_(0x7a4a2a,55.7,8.085,50,2.3,.02,1);
for(const z of[47.2,48.6,50,51.4,52.8])H_(0x4a2c17,56,11.1,z,4,.2,.18);
H_(0x55331a,57.1,8.4,52.4,1.5,.5,1.9);
H_(0x8a1a10,57.1,8.7,52.2,1.52,.14,1.4);
H_(0xf0ead8,57.1,8.74,53.1,1,.18,.4);
block(57.1,52.4,1.5,1.9);
H_(0x6b4a2a,55,8.35,52.9,.9,.6,.9,cyl);
H_(0x3f8d9a,55,8.66,52.9,.78,.02,.78,cyl);
H_(0x6b6058,57.65,8.5,48.6,.6,.9,1.8);
H_(0x1a0f08,57.33,8.55,48.6,.08,.6,1.1);
H_(0x6b6058,57.75,10,48.6,.4,2.2,.9);
const hearth=[-.3,0,.3].map(d=>{const m=new THREE.Mesh(cone,fire(0xff7a18,.9));m.position.set(57.2,8.55,48.6+d);home.add(m);return m});
const hLight=new THREE.PointLight(0xff7a22,1.4,8,2);
hLight.position.set(56.8,9.2,48.6);
home.add(hLight);
H_(0x6b4a2a,55.3,8.8,47.4,1.3,.1,.9);
for(const d of[-.5,.5])H_(0x4a2c17,55.3+d,8.4,47.4,.1,.75,.7);
H_(0xa4492a,55.1,9.05,47.4,.25,.4,.25,cyl);
H_(0xd9c49c,55.6,8.87,47.4,.55,.01,.4);
block(55.3,47.4,1.3,.9);
H_(0x55331a,57.2,8.35,47,.8,.55,.6);
H_(0xa67c2a,57.2,8.65,47,.84,.06,.64);
for(const x of[56.3,57]){H_(0x6b4a2a,x,9,46.75,.08,2,.08);H_(0xc4c8d0,x+.3,9.2,46.75,.08,1.3,.04)}
H_(0x6b4a2a,56.8,9.9,46.75,1.2,.08,.1);
H_(0x6b4a2a,50,8.55,52,.6,.08,.6);
H_(0x6b4a2a,50.28,8.95,52,.08,.75,.6);
for(const a of[-.22,.22])for(const b of[-.22,.22])H_(0x4a2c17,50+a,8.27,52+b,.07,.52,.07);
// стены с дверным и оконными проёмами
const W_=(x,y,z,sx,sy,sz)=>H_(0xcbb088,x,y,z,sx,sy,sz);
W_(58,9.6,50,.25,3.2,7);
for(const z of[46.5,53.5])W_(56,9.6,z,4,3.2,.25);
for(const[z,d]of[[46.75,.5],[48.75,.9],[51.25,.9],[53.25,.5]])W_(54,9.6,z,.25,3.2,d);
for(const z of[47.65,52.35]){W_(54,8.5,z,.25,1,1.3);W_(54,10.8,z,.25,.8,1.3)}
W_(54,10.8,50,.25,.8,1.6);
block(58,50,.3,7);
block(56,46.5,4,.3);
block(56,53.5,4,.3);
block(54,47.85,.3,2.7);
block(54,52.15,.3,2.7);
const door=new THREE.Group();
door.position.set(54,8,49.2);
home.add(door);
D(box,0x55331a,0,1.2,.8,.12,2.4,1.56,door);
D(sph,0xa67c2a,-.1,1.15,1.35,.12,.12,.12,door);
const doorBox=[53.85,49.2,54.15,50.8];
solids.push(doorBox);
export function toggleDoor(){doorOpen=!doorOpen;if(doorOpen)solids.splice(solids.indexOf(doorBox),1);else solids.push(doorBox);noise(.25,500,.4)}
const handMat=mat(0xc08760).clone();
for(const h of hands)h.traverse(o=>{if(o.material===mat(0xc08760))o.material=handMat});
export function wash(){G.S.dirty=0;G.S.gore=[];G.P.gore=[];showWeapons(G.P);save();noise(.6,1800,.35,'bandpass');note('Кровь и песок смыты')}
export function rest(h){G.tod=h;daytime();G.S.hpf=1;G.P.hp=G.P.max;save();$('menu').style.display='none';note(h>12?'Вы проснулись к закату':'Наступило утро')}
export function dayTick(dt){G.tod=(G.tod+dt/20)%24;if((skyT-=dt)<=0){skyT=.5;daytime()}
 handMat.color.set(G.S.dirty?0x8a3a28:0xc08760);doorA+=((doorOpen?-1.8:0)-doorA)*Math.min(1,6*dt);door.rotation.y=doorA;
 const t=performance.now()/1000;hearth.forEach((m,i)=>{const k=1+Math.sin(t*14+i*2)*.2;m.scale.set(.3/k,.55*k,.3/k)});hLight.intensity=1.3+Math.sin(t*17)*.25}
