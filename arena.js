// Рендер, арена, толпа, декорации, освещение, время суток
// Первая строка задаёт порядок загрузки модулей, не удаляйте и не переставляйте её
import './audio.js?v=5';
import { $, G, R, TOUCH, V, clamp } from './state.js?v=5';
import { duskU } from './city.js?v=5';

export const ren=new THREE.WebGLRenderer({antialias:true});
ren.setPixelRatio(Math.min(devicePixelRatio,2));
ren.shadowMap.enabled=true;
ren.toneMapping=THREE.ACESFilmicToneMapping;
ren.toneMappingExposure=1.15;
ren.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.prepend(ren.domElement);
export const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0xd49a72,.019);
export const cam=new THREE.PerspectiveCamera(72,1,.05,240);
cam.rotation.order='YXZ';
scene.add(cam);
export const resize=()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};
onresize=resize;
resize();
const hemi=new THREE.HemisphereLight(0xffd9b8,0x5a3a2a,.5);
scene.add(hemi);
export const sun=new THREE.DirectionalLight(0xffa862,1.0);
sun.position.set(-18,12,8);
sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);
sun.shadow.bias=-.0005;
sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,far:60});
sun.shadow.camera.updateProjectionMatrix();
scene.add(sun);
// Процедурные текстуры
export function canvasTex(n,paint,rx=1,ry=1){const c=document.createElement('canvas');c.width=c.height=n;paint(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t}
export const grain=(x,n,base,amp)=>{const im=x.createImageData(n,n);for(let i=0;i<im.data.length;i+=4){const v=base+(Math.random()-.5)*amp;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}x.putImageData(im,0,0)};
export const blot=(x,n,count,r0,r1,col)=>{x.fillStyle=col;for(let i=0;i<count;i++){x.beginPath();x.ellipse(R(0,n),R(0,n),R(r0,r1),R(r0,r1)*.6,R(0,3),0,7);x.fill()}};
export const stroke=(x,n,count,len,col,w,flat)=>{x.strokeStyle=col;x.lineWidth=w;for(let i=0;i<count;i++){let a=R(0,n),b=R(0,n);x.beginPath();x.moveTo(a,b);for(let k=0;k<3;k++){a+=R(-len,len);b+=flat?R(-1,1):R(-len,len);x.lineTo(a,b)}x.stroke()}};
export const TEX={sand:canvasTex(512,(x,n)=>{grain(x,n,220,55);blot(x,n,90,8,45,'#7a5a2a18');blot(x,n,60,8,40,'#ffffff18');blot(x,n,500,1,4,'#4a341a55');for(let i=0;i<40;i++){const a=R(0,n),b=R(0,n),d=R(0,6);for(let k=0;k<4;k++){x.fillStyle='#5a3c1c50';x.beginPath();x.ellipse(a+Math.cos(d)*k*26+(k%2)*9,b+Math.sin(d)*k*26,9,5,d,0,7);x.fill()}}},5,5),
 stone:canvasTex(256,(x,n)=>{grain(x,n,215,60);blot(x,n,50,5,30,'#3a2a1a22');for(let y=0;y<n;y+=64){x.fillStyle='#3b2b1eaa';x.fillRect(0,y,n,4);for(let a=(y/64%2)*48;a<n;a+=96)x.fillRect(a,y,4,64)}stroke(x,n,22,14,'#2a1a1088',1.5)},3,2),
 skin:canvasTex(128,(x,n)=>{grain(x,n,232,28);blot(x,n,45,2,9,'#7a35201c');stroke(x,n,6,7,'#8a3a3044',1)}),
 metal:canvasTex(128,(x,n)=>{grain(x,n,225,35);stroke(x,n,110,18,'#ffffff55',1,true);stroke(x,n,40,10,'#33221166',1);blot(x,n,30,1,5,'#5a2a0a55')}),
 leather:canvasTex(128,(x,n)=>{grain(x,n,210,70);stroke(x,n,40,8,'#1a0a0066',1)})};
export const sky=new THREE.Mesh(new THREE.SphereGeometry(70,16,12),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,map:canvasTex(256,(x,n)=>{const g=x.createLinearGradient(0,0,0,n);[[0,'#2b3a6b'],[.28,'#7a5f8c'],[.42,'#e8865a'],[.5,'#ffc27a'],[1,'#d49a72']].forEach(a=>g.addColorStop(...a));x.fillStyle=g;x.fillRect(0,0,n,n)})}));
sky.material.depthWrite=false;
sky.renderOrder=-10;
scene.add(sky);
// PBR: шероховатость, трещины, отражения
TEX.rough=canvasTex(128,(x,n)=>grain(x,n,225,60),2,2);
TEX.sandR=canvasTex(256,(x,n)=>{grain(x,n,235,35);blot(x,n,260,.6,1.6,'#444')},9,9);
{const x=TEX.stone.image.getContext('2d');stroke(x,256,16,11,'#150a05cc',1.2);blot(x,256,35,2,7,'#1c100888');blot(x,256,35,1,5,'#fff6');TEX.stone.needsUpdate=true}
const es=new THREE.Scene();
es.add(sky.clone());
const pm=new THREE.PMREMGenerator(ren);
let envRT=pm.fromScene(es);
G.env=envRT.texture;
const moss=sh=>{sh.vertexShader='varying vec3 vW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 w=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nvW=(modelMatrix*w).xyz;');
 sh.fragmentShader='varying vec3 vW;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat mo=smoothstep(1.5,0.1,vW.y+sin(vW.x*3.1)*0.3+sin(vW.z*4.3)*0.3);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.42,0.68,0.25),mo);')};
const pbr=(c,k)=>{const metal=k==='metal',m=new THREE.MeshStandardMaterial({color:c,map:TEX[k],bumpMap:TEX[k],bumpScale:k==='stone'?.16:.01,roughnessMap:TEX.rough,roughness:metal?.25:k==='stone'?.95:.7,metalness:metal?.85:0});if(metal)m.envMap=G.env;if(k==='stone')m.onBeforeCompile=moss;return m};
const KIND={metal:[0xc4c8d0,0xa67c2a,0x8c6c2e,0xe8b423],skin:[0xc08760,0xa46b47],stone:[0xa88c6c,0xc4b293,0x94795c,0x75624c],leather:[0x55331a,0x3a200d,0x55251a,0x80120c]};
export const mats={},mat=c=>{if(mats[c])return mats[c];const k=Object.keys(KIND).find(k=>KIND[k].includes(c));
 return mats[c]=k&&k!=='skin'?pbr(c,k):k?new THREE.MeshPhongMaterial({color:c,map:TEX[k],bumpMap:TEX[k],bumpScale:k==='stone'?.08:.008,shininess:k==='metal'?70:6,specular:k==='metal'?0x998877:0x111111}):new THREE.MeshLambertMaterial({color:c})};
export const box=new THREE.BoxGeometry(1,1,1),cyl=new THREE.CylinderGeometry(.5,.5,1,10),sph=new THREE.SphereGeometry(.5,12,8),disc=new THREE.CircleGeometry(.5,12);
export function mk(g,c,p,x,y,z,sx,sy,sz){const m=new THREE.Mesh(g,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=m.receiveShadow=true;p.add(m);return m}
export const floor=new THREE.Mesh(new THREE.CircleGeometry(16,48),new THREE.MeshStandardMaterial({color:0xd4a76a,map:TEX.sand,bumpMap:TEX.sand,bumpScale:.07,roughnessMap:TEX.sandR,roughness:.9,metalness:0}));
floor.rotation.x=-Math.PI/2;
floor.receiveShadow=true;
scene.add(floor);
export const dummy=new THREE.Object3D();
function ring(geo,col,r,y,sx,sy,sz){const m=new THREE.InstancedMesh(geo,mat(col),48);for(let i=0;i<48;i++){const a=i/48*6.283,gap=Math.sin(a)>0&&Math.abs(Math.cos(a)*r)<2.2+Math.max(sx,sz)/2&&y-sy/2<4.2;dummy.position.set(Math.cos(a)*r,y,Math.sin(a)*r);dummy.rotation.set(0,-a,0);dummy.scale.set(gap?0:sx,gap?0:sy,gap?0:sz);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)}m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m)}
ring(cyl,0xa88c6c,14,1.6,2,3.2,2);
ring(box,0x94795c,14,3.3,1.9,.3,2);
ring(cyl,0xc4b293,15.5,5,.7,4,.7);
ring(box,0xc4b293,15.5,3.15,1,.3,1);
ring(box,0x94795c,15.5,7.2,1.6,.5,2.2);
ring(box,0xa88c6c,17.2,4.5,.6,6,2.3);
for(const z of[-12.8,12.8]){if(z<0){mk(box,0x3a200d,scene,0,1.6,z,3,3.2,.3);for(const x of[-1,0,1])mk(box,0xc4c8d0,scene,x,1.6,z,.08,3.2,.36)}for(const x of[-1.8,1.8])mk(box,0x75624c,scene,x,1.8,z,.5,3.6,.6);mk(box,0x75624c,scene,0,3.8,z,4.1,.5,.6)}
// Следы, капли крови и пыль: фиксированные пулы, чтобы не падал FPS
const flat=(tex,col)=>new THREE.MeshLambertMaterial({color:col,map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
const dot=(col,blobs)=>canvasTex(64,x=>{x.fillStyle=col;x.beginPath();x.arc(32,32,blobs?17:26,0,7);x.fill();for(let i=0;i<blobs;i++){const a=R(0,7),d=R(14,27);x.beginPath();x.arc(32+Math.cos(a)*d,32+Math.sin(a)*d,R(2,7),0,7);x.fill()}});
export const plane=new THREE.PlaneGeometry(1,1),splat=new THREE.MeshPhongMaterial({color:0x4e0403,map:dot('#fff',22),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,shininess:90,specular:0xaa6655});
export function pool(geo,m,n){const p=new THREE.InstancedMesh(geo,m,n);p.frustumCulled=false;p.count=0;scene.add(p);return p}
export const prints=pool(plane,flat(dot('#ffffff77',0),0x4a2e14),80),gore=pool(sph,new THREE.MeshPhongMaterial({color:0x8a0000,shininess:60}),400);
export const pools=[],tint=new THREE.Color();
prints.material.color.set(0xffffff);
prints.material.map=canvasTex(64,x=>{x.fillStyle='#fffc';for(const[cy,rx,ry]of[[21,17,19],[49,12,13]]){x.beginPath();x.ellipse(32,cy,rx,ry,0,0,7);x.fill()}x.globalCompositeOperation='destination-out';for(const y of[12,22,32,50])x.fillRect(10,y,44,2)});
for(let i=0;i<16;i++)prints.setColorAt(i,tint.set(0x4a2e14));
function oldFoot(f){const i=G.printN++%16,side=G.printN%2?.14:-.14,x=f.pos.x+Math.cos(f.yaw)*side,z=f.pos.z-Math.sin(f.yaw)*side;if(pools.some(p=>p&&Math.hypot(p.x-x,p.z-z)<p.r))f.bloody=7;
 prints.setColorAt(i,tint.set(f.bloody>0?(f.bloody--,0x6a0303):0x4a2e14));prints.instanceColor.needsUpdate=true;dummy.position.set(x,.022,z);dummy.rotation.set(-Math.PI/2,0,f.yaw);dummy.scale.set(.17,.34,1);dummy.updateMatrix();prints.setMatrixAt(i,dummy.matrix);prints.count=Math.min(16,G.printN);prints.instanceMatrix.needsUpdate=true}
const dustPos=new Float32Array(1500).map((v,i)=>i%3===1?R(.1,4):R(-9,9)),dustGeo=new THREE.BufferGeometry();
dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));
const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xffcc70,size:.04,map:dot('#fff',0),transparent:true,opacity:.55,depthWrite:false}));
dust.frustumCulled=false;
scene.add(dust);
export function ambience(dt){const t=performance.now()/1000;for(let i=0;i<dustPos.length;i+=3){dustPos[i]+=dt*(.25+Math.sin(t+i)*.15);dustPos[i+1]+=dt*Math.sin(t*.7+i)*.1;
  for(const k of[0,2]){const c=k?cam.position.z:cam.position.x;if(dustPos[i+k]-c>9)dustPos[i+k]-=18;if(dustPos[i+k]-c<-9)dustPos[i+k]+=18}}dustGeo.attributes.position.needsUpdate=true}
// Трибуны, зрители, факелы

export const stains=pool(plane,splat,40),domes=pool(sph,new THREE.MeshPhongMaterial({color:0x3c0202,shininess:120,specular:0xcc8877,transparent:true,opacity:.88}),90);
ring(box,0x94795c,15.1,3.5,1,.4,2.1);
ring(box,0xa88c6c,16.2,4.4,1,.4,2.2);
const seats=[],tunic=[0xd8c8a8,0x8a2a1a,0x6a5236,0xb08a50,0x4a4a5a,0xe8e0d0,0x2f5d7c,0x55702f,0xc47a1e,0x6b2d5c,0x2e7a6e];
for(const[r,y,n]of[[15,3.9,90],[16.2,4.8,96],[16.9,5.8,100]])for(let i=0;i<n;i++){const a=(i+R(-.25,.25))/n*6.283;seats.push({x:Math.cos(a)*r,y:y+R(-.08,.08),z:Math.sin(a)*r,ph:R(0,6)})}
seats.splice(0,seats.length,...seats.filter(p=>!((p.z<-13||p.z>12)&&Math.abs(p.x)<3.2)));
seats.sort(()=>Math.random()-.5);
export const bodiesM=new THREE.InstancedMesh(new THREE.CylinderGeometry(.14,.3,.75,6),new THREE.MeshLambertMaterial(),seats.length),headsM=new THREE.InstancedMesh(new THREE.SphereGeometry(.16,6,5),new THREE.MeshLambertMaterial(),seats.length);
seats.forEach((p,i)=>{bodiesM.setColorAt(i,new THREE.Color(tunic[i%tunic.length]));headsM.setColorAt(i,new THREE.Color(i%3?0xc08760:0x8a5a3c))});
export const armsM=new THREE.InstancedMesh(box,new THREE.MeshLambertMaterial({color:0xb47a55}),seats.length*2);
for(const m of[bodiesM,headsM,armsM]){m.frustumCulled=false;scene.add(m)}
function arms(i,p,y,up){const a=Math.atan2(p.z,p.x),tx=-Math.sin(a),tz=Math.cos(a),th=2.7-up*2.2;dummy.rotation.order='YXZ';
 for(const s of[-1,1]){const d=(.17+Math.sin(th)*.2)*s;dummy.position.set(p.x+tx*d,y+.24+Math.cos(th)*.2,p.z+tz*d);dummy.rotation.set(th*s,-a,0);dummy.scale.set(.07,.42,.07);dummy.updateMatrix();armsM.setMatrixAt(i*2+(s>0?1:0),dummy.matrix)}
 dummy.rotation.order='XYZ'}
const torches=[...Array(8)].map((v,i)=>{const a=(i+.5)*Math.PI/4;return{x:Math.cos(a)*12.7,z:Math.sin(a)*12.7,ph:R(0,9)}});
export const fire=(color,opacity)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false});
export const cone=new THREE.ConeGeometry(.5,1,7),stick=pool(cyl,mat(0x55331a),8),flame=pool(cone,fire(0xff5a10,.85),8),core=pool(cone,fire(0xffd050,.9),8);
export function place(m,i,x,y,z,sx,sy,sz){dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)}
torches.forEach((t,i)=>place(stick,i,t.x,2.1,t.z,.12,.8,.12));
stick.count=flame.count=core.count=8;
torches.forEach(t=>{const a=Math.atan2(t.z,t.x);mk(box,0x3a200d,scene,Math.cos(a)*12.9,1.9,Math.sin(a)*12.9,.45,.1,.12).rotation.y=-a});
const lamps=torches.filter((t,i)=>i%2===0).map(t=>{const l=new THREE.PointLight(0xff7a22,1.2,9,2);l.position.set(t.x*.95,2.9,t.z*.95);scene.add(l);return l});
export const glowTex=canvasTex(64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64)});
export function points(arr,size,color,opacity){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(arr,3));const p=new THREE.Points(g,new THREE.PointsMaterial({color,size,opacity,map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));p.frustumCulled=false;scene.add(p);return g}
points(new Float32Array(torches.flatMap(t=>[t.x,2.75,t.z])),1.8,0xff7a20,.55);
const sparkPos=new Float32Array(480),sparkGeo=points(sparkPos,.07,0xffb040,1),sparkLife=[...Array(160)].map(()=>R(0,1));
export function arena(dt){const t=performance.now()/1000;
 torches.forEach((o,i)=>{const k=1+Math.sin(t*13+o.ph)*.15+Math.sin(t*23+o.ph*2)*.1;place(flame,i,o.x,2.75,o.z,.34/k,.65*k,.34/k);place(core,i,o.x,2.66,o.z,.18,.38*k,.18);if(i%2===0)lamps[i/2].intensity=1.2*k*G.torchMul});
 flame.instanceMatrix.needsUpdate=core.instanceMatrix.needsUpdate=true;
 sparkLife.forEach((v,i)=>{const o=torches[i%8],j=i*3;sparkLife[i]-=dt;if(sparkLife[i]<=0||!sparkPos[j+1]){sparkLife[i]=R(.4,1.3);sparkPos[j]=o.x+R(-.1,.1);sparkPos[j+1]=2.8;sparkPos[j+2]=o.z+R(-.1,.1)}sparkPos[j]+=R(-.4,.4)*dt;sparkPos[j+1]+=dt*R(.6,1.6);sparkPos[j+2]+=R(-.4,.4)*dt});
 sparkGeo.attributes.position.needsUpdate=true;
 G.excite=Math.max(0,G.excite-dt*1.4);if(G.inCity&&G.P.pos.z>21)return;if(G.excite<=0&&!G.crowdMoved)return;G.crowdMoved=G.excite>0;const amp=Math.min(1,G.excite)*.4+(G.excite>1?.25:0);
 crowd(t,amp);
 bodiesM.instanceMatrix.needsUpdate=headsM.instanceMatrix.needsUpdate=armsM.instanceMatrix.needsUpdate=true}
// Декорации
export const D=(g,c,x,y,z,sx,sy,sz,p=scene)=>{const m=mk(g,c,p,x,y,z,sx,sy,sz);m.castShadow=false;return m};
const IRON=0x2b2b30;
mats[IRON]=new THREE.MeshStandardMaterial({color:IRON,metalness:.8,roughness:.45,envMap:G.env});
const card=(tex,w,h,x,y,z,o={})=>{const m=new THREE.Mesh(plane,new THREE.MeshStandardMaterial({map:tex,roughness:.9,...o}));m.position.set(x,y,z);m.scale.set(w,h,1);m.rotation.y=Math.atan2(-x,-z);scene.add(m);return m};
// барельефы: тень со сдвигом и светлый рельеф поверх
function relief(eagle){return canvasTex(256,x=>{x.fillStyle='#a58a6a';x.fillRect(0,0,256,256);for(const[o,c]of[[5,'#3a2a1c'],[0,'#d8c3a0']]){x.save();x.translate(128+o,128+o);x.fillStyle=x.strokeStyle=c;x.lineWidth=10;x.strokeRect(-112,-112,224,224);
 if(eagle){for(const d of[-1,1])for(let i=0;i<5;i++){x.beginPath();x.ellipse(d*(30+i*14),-22+i*11,38,9,d*(-.5+i*.12),0,7);x.fill()}x.beginPath();x.ellipse(0,6,18,42,0,0,7);x.arc(5,-48,14,0,7);x.fill();x.fillRect(12,-52,20,8);x.fillRect(-50,54,100,12)}
 else for(let i=0;i<30;i++){const a=i/30*6.283;x.beginPath();x.ellipse(Math.cos(a)*68+(i%2?9:-9)*Math.cos(a),Math.sin(a)*68+(i%2?9:-9)*Math.sin(a),20,8,a+(i%2?1.1:2),0,7);x.fill()}x.restore()}stroke(x,256,7,16,'#2a1a10aa',2)})}
const reliefs=[relief(true),relief(false)];
[0,45,135,180,225,315].forEach((d,i)=>{const a=d*Math.PI/180,t=reliefs[i%2];card(t,1.5,1.5,Math.cos(a)*12.85,1.8,Math.sin(a)*12.85,{bumpMap:t,bumpScale:.12})});
const sootTex=canvasTex(64,x=>{const g=x.createRadialGradient(32,40,2,32,32,32);g.addColorStop(0,'#000d');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,64,64)});
torches.forEach(o=>{const a=Math.atan2(o.z,o.x),g=new THREE.Group();g.position.set(Math.cos(a)*12.95,0,Math.sin(a)*12.95);g.rotation.y=-a;scene.add(g);
 D(box,IRON,0,2,0,.08,.8,.3,g);D(box,IRON,-.13,2.3,0,.28,.05,.05,g);D(box,IRON,-.12,1.9,0,.38,.05,.05,g).rotation.z=-.7;for(const y of[2.2,2.45])D(cyl,IRON,-.25,y,0,.22,.05,.22,g);
 card(sootTex,1.3,2.3,Math.cos(a)*12.88,3.7,Math.sin(a)*12.88,{transparent:true,depthWrite:false})});
// решётки и цепи на воротах
const links=pool(new THREE.TorusGeometry(.09,.025,5,8),mats[IRON],80);
let ln=0;
for(const z of[-12.5,12.5]){if(z<0){for(let x=-1.4;x<=1.41;x+=.35)D(box,IRON,x,1.6,z,.08,3.2,.08);for(const y of[.4,1.2,2,2.8])D(box,IRON,0,y,z,3,.1,.1)}
 for(const x of[-1.65,1.65])for(let i=0;i<20;i++){dummy.position.set(x,3.5-i*.14,z*.99);dummy.rotation.set(0,i%2*1.57,0);dummy.scale.set(1,1.2,1);dummy.updateMatrix();links.setMatrixAt(ln++,dummy.matrix)}}
links.count=ln;
// обломки щитов, копий и камни у стен
const half=new THREE.CylinderGeometry(.5,.5,.07,12,1,false,0,3.8),rock=new THREE.DodecahedronGeometry(.5);
for(let i=0;i<30;i++){const a=i/30*6.283+R(-.08,.08),x=Math.cos(a)*12.6,z=Math.sin(a)*12.6;if(Math.abs(x)<2)continue;
 if(i%3===0){const m=D(half,i%2?0x80120c:0x55331a,x,.2,z,.9,1,.9);m.rotation.set(R(1,1.5),R(0,6),R(-.4,.4))}
 else if(i%3===1)D(cyl,0x55331a,x,.5,z,.07,R(.8,1.5),.07).rotation.set(R(-.5,.5),0,R(-.5,.5));
 else for(let k=0;k<3;k++)D(rock,0x94795c,x+R(-.3,.3),.08,z+R(-.3,.3),R(.15,.45),R(.12,.3),R(.15,.4)).rotation.y=R(0,6)}
// императорская ложа
const PUR=0x5b1470,GOLD=0xe8b423;
D(box,0xc4b293,0,4.3,-14.4,5.4,.4,2.4);
D(box,PUR,0,4.75,-13.25,5.4,.55,.12);
D(box,GOLD,0,5.05,-13.25,5.5,.09,.18);
for(const x of[-2.5,2.5])for(const z of[-13.4,-15.4])D(cyl,GOLD,x,5.75,z,.18,2.5,.18);
D(box,PUR,0,7.05,-14.4,5.6,.14,2.6).rotation.x=.08;
for(let i=-6;i<=6;i++)D(box,i%2?GOLD:PUR,i*.43,6.8,-13.1,.4,.36,.04);
const flag=canvasTex(128,x=>{x.fillStyle='#5b1470';x.fillRect(0,0,128,128);x.strokeStyle=x.fillStyle='#e8b423';x.lineWidth=8;x.strokeRect(8,8,112,112);x.font='bold 30px serif';x.textAlign='center';x.fillText('SPQR',64,100);x.beginPath();x.arc(64,48,24,0,7);x.stroke()});
for(const x of[-4,-3.1,3.1,4])card(flag,.75,2.4,x,5,-13,{side:THREE.DoubleSide}).rotation.y=0;
// облака, птицы, лучи солнца
export const clouds=new THREE.Mesh(new THREE.SphereGeometry(62,24,8,0,6.284,0,1.45),new THREE.MeshBasicMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,map:canvasTex(512,x=>{for(let i=0;i<22;i++){const cx=R(60,452),cy=R(220,430);for(let k=0;k<14;k++){const a=cx+R(-50,50),b=cy+R(-10,10),r=R(10,30),g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'#fff5');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}}})}));
clouds.renderOrder=-9;
scene.add(clouds);
export const wing=new THREE.BufferGeometry();
wing.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.14,-.5,.2,-.08,0,0,-.08,0,0,.14,0,0,-.08,.5,.2,-.08],3));
const birds=pool(wing,new THREE.MeshBasicMaterial({color:0x1c1410,side:THREE.DoubleSide}),24);
birds.count=24;
let birdT=0;
const rays=new THREE.Group();
scene.add(rays);
export const rayMat=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,map:canvasTex(64,x=>{const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#fff0');g.addColorStop(.5,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64)})});
export const rayGeo=new THREE.CylinderGeometry(.4,1.5,24,10,1,true);
for(let i=0;i<5;i++)rays.add(new THREE.Mesh(rayGeo,rayMat));
const RAYAT=[[-6,-5],[4,-8],[7,3],[-3,6],[0,-1]];
export function world(dt){const t=performance.now()/1000;clouds.rotation.y+=dt*.006;if(G.cheerT>1.2&&birdT<=0)birdT=10;birdT=Math.max(0,birdT-dt);
 const fly=birdT>0?Math.min(1,(10-birdT)/2,birdT/3):0;
 for(let i=0;i<24;i++){const a=i*.262+(birdT>0?(10-birdT)*.35*Math.sin(fly*1.57):0),r=15.5-fly*(3+i%5);dummy.position.set(Math.cos(a)*r,7.6+fly*(4+i%4),Math.sin(a)*r);dummy.rotation.set(0,-a,0);dummy.scale.set(.8,fly?Math.sin(t*14+i)*1.6:.2,.8);dummy.updateMatrix();birds.setMatrixAt(i,dummy.matrix)}birds.instanceMatrix.needsUpdate=true}
if(!TOUCH)document.documentElement.classList.add('pc');
mats[0x6e0404]=new THREE.MeshStandardMaterial({color:0x9c0508,roughness:.08,metalness:.3,envMap:G.env});
const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,fog:false,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
scene.add(halo);
// небо(5), туман, плотность, солнце, сила, рассеянный, позиция, факелы, отражения
export const puffs=[...Array(60)].map(()=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xc9a06a,transparent:true,depthWrite:false,opacity:0}));p.visible=false;scene.add(p);return{p,life:0}});
let puffN=0;
export function puff(x,z){for(let i=0;i<10;i++){const o=puffs[puffN++%60];o.life=1;o.p.position.set(x+R(-.4,.4),R(.1,.35),z+R(-.4,.4));o.p.visible=true}}
export const lens=[...Array(14)].map(()=>{const e=document.createElement('div');e.style.cssText='position:fixed;pointer-events:none;display:none;border-radius:45% 45% 50% 50%;background:radial-gradient(circle at 50% 80%,#b00d0dee,#5a0000cc 60%,#40000055)';document.body.insertBefore(e,$('menu'));return{e,life:0}});
export function lensBlood(n,big){for(const o of lens){if(o.life>0||!n)continue;n--;const w=R(9,26)*(big?1.7:1);o.life=R(2.5,4);o.y=R(0,innerHeight*.6);o.h=w*1.3;o.v=R(14,50);
 Object.assign(o.e.style,{display:'block',width:w+'px',left:(Math.random()<.5?R(0,.16):R(.82,.96))*innerWidth+'px'})}}
const steelTex=canvasTex(128,(x,n)=>{grain(x,n,222,30);stroke(x,n,70,16,'#fff8',1,true);stroke(x,n,25,12,'#2228',1);x.fillStyle='#222';for(let i=0;i<14;i++){const y=R(0,n),e=i%2?n:0;x.beginPath();x.moveTo(e,y-6);x.lineTo(e+(e?-14:14),y);x.lineTo(e,y+4);x.fill()}});
mats.steel=new THREE.MeshStandardMaterial({color:0xc4c8d0,map:steelTex,bumpMap:steelTex,bumpScale:.012,metalness:.85,roughness:.25,envMap:G.env});
// Драматургия боя
export const tun=new THREE.Group(),gate=new THREE.Group();
scene.add(tun);
tun.add(gate);
tun.visible=false;
for(const x of[-1.75,1.75]){D(box,0x75624c,x,1.65,11.1,.5,3.3,3,tun);D(box,0x94795c,x,1.65,9.55,.7,3.3,.4,tun)}
D(box,0x75624c,0,3.5,11.1,4.2,.4,3.3,tun);
D(box,0x94795c,0,3.2,9.5,3.4,.5,.4,tun);
for(let x=-1.4;x<=1.41;x+=.35)D(box,IRON,x,1.5,9.62,.07,3,.07,gate);
for(const y of[.25,1,1.9,2.7])D(box,IRON,0,y,9.62,3,.09,.09,gate);
export const spPos=new Float32Array(180).fill(-9),spGeo=points(spPos,.08,0xff8a20,1),spark=[...Array(60)].map(()=>({p:V(0,-9,0),v:V(0,0,0),t:0}));
export function sparks(a,d){const h=d.pos.clone().lerp(a.pos,.4).setY(1.5);for(const o of spark){o.t=R(.25,.6);o.p.copy(h);o.v.set(R(-3,3),R(-1,4),R(-3,3))}}
// Автокачество: при просадке FPS снижаем разрешение, затем отключаем тени
let frames=0,spent=0;
export function quality(ms){if(ms>200)return;frames++;spent+=ms;if(frames<120)return;if(spent/frames>19){if(rays.visible){rays.visible=false}else if(ren.getPixelRatio()>1){ren.setPixelRatio(1);resize()}else if(sun.castShadow)sun.castShadow=false;else{lamps.forEach(l=>l.visible=false);bodiesM.count=headsM.count=seats.length>>1;armsM.count=bodiesM.count*2}}frames=spent=0}
const geos={};
export function limb(p,col,r1,r2,len,y=0){const k=r1+'_'+r2+'_'+len,flesh2=col===0xa46b47||col===0xc08760,g=geos[k+flesh2]||(geos[k+flesh2]=flesh2?new THREE.LatheGeometry([...Array(11)].map((v,i)=>{const t=1-i/10;return new THREE.Vector2((r1+(r2-r1)*t)*(1+.3*Math.sin(Math.PI*Math.min(1,t*1.4))),(i/10-.5)*len)}),14):new THREE.CylinderGeometry(r1,r2,len,10));return mk(g,col,p,0,y-len/2,0,1,1,1)}
export const grp=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
// Ткань, складки, толпа
export const lathe=(pts,seg,ripple=0,n=9)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg),a=g.attributes.position;for(let i=0;i<a.count;i++){const q=Math.atan2(a.getX(i),a.getZ(i)),k=1+ripple*Math.sin(q*n);a.setX(i,a.getX(i)*k);a.setZ(i,a.getZ(i)*k)}g.computeVertexNormals();return g};
const clothTex=(base,trim)=>canvasTex(128,(x,n)=>{x.fillStyle=base;x.fillRect(0,0,n,n);for(let i=0;i<n;i+=11){x.fillStyle=i%22?'#0003':'#fff2';x.fillRect(i,0,R(3,7),n)}if(trim){x.fillStyle=trim;x.fillRect(0,6,n,10);x.fillRect(0,n-20,n,14);x.strokeStyle='#5a3a00';for(let i=0;i<n;i+=12){x.strokeRect(i+2,n-17,8,8);x.strokeRect(i+3,8,6,6)}}});
export const folds=clothTex('#eee');
bodiesM.geometry=lathe([[.24,-.38],[.2,-.15],[.17,0],[.22,.16],[.25,.24],[.17,.31],[.06,.36],[0,.37]],14,.09,7);
bodiesM.material=new THREE.MeshPhongMaterial({map:folds,bumpMap:folds,bumpScale:.03,shininess:4});
headsM.geometry=new THREE.SphereGeometry(.15,10,8);
const extra=(g)=>{const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial(),seats.length);m.frustumCulled=false;scene.add(m);return m};
export const hairM=extra(new THREE.SphereGeometry(.163,10,6,0,6.29,0,1.45)),beardM=extra(new THREE.SphereGeometry(.09,8,6)),bandM=extra(box),hemM=extra(new THREE.CylinderGeometry(.247,.247,.075,14,1,true)),col=new THREE.Color();
seats.forEach((p,i)=>{p.pat=Math.hypot(p.x,p.z)<15.6;bodiesM.setColorAt(i,col.set(p.pat?0xeee8da:[0xb5832f,0xa4492a,0x34406e,0xcbb894][i%4]));hairM.setColorAt(i,col.set([0x1c1008,0x4a2a12,0x8a6a3a,0x777777,0xa62a20][i%(p.pat?4:5)]));beardM.setColorAt(i,col.set([0x1c1008,0x4a2a12,0x888888][i%3]));bandM.setColorAt(i,col.set(0x6a1478));hemM.setColorAt(i,col.set(0x6a1478))});
function put(m,i,x,y,z,ry,sx,sy,sz,rx=0,rz=0){dummy.rotation.order='YXZ';dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);dummy.rotation.order='XYZ'}
function crowd(t,amp){const ex=Math.min(1,G.excite);seats.forEach((p,i)=>{const a=Math.atan2(p.z,p.x),ry=Math.atan2(-p.x,-p.z),fx=Math.sin(ry),fz=Math.cos(ry),wave=ex*Math.pow(Math.max(0,Math.sin(a*2-t*4)),3),y=p.y+Math.abs(Math.sin(t*9+p.ph))*amp*.6+wave*.35+ex*.12;
 put(bodiesM,i,p.x,y,p.z,ry,1,1,.75);put(headsM,i,p.x,y+.5,p.z,ry,1,1.1,1);put(hairM,i,p.x-fx*.015,y+.52,p.z-fz*.015,ry,1,1,1,-.45);const b=i%3===0?1:0;put(beardM,i,p.x+fx*.1,y+.42,p.z+fz*.1,ry,b,b*1.1,b*.7);const s=p.pat?1:0;put(hemM,i,p.x,y-.31,p.z,ry,s,s,s*.76);put(bandM,i,p.x+fx*.17,y+.08,p.z+fz*.17,ry,s*.06,s*.5,s*.02,0,.5);
 arms(i,p,y,Math.min(1,ex*(.8+.3*Math.sin(t*11+p.ph*3))+wave))});
 for(const m of[hairM,beardM,bandM,hemM]){m.count=bodiesM.count;m.instanceMatrix.needsUpdate=true}}
crowd(0,0);
bodiesM.instanceMatrix.needsUpdate=headsM.instanceMatrix.needsUpdate=armsM.instanceMatrix.needsUpdate=true;
// Император и преторианцы
const gold=new THREE.MeshStandardMaterial({color:0xf0c040,metalness:.85,roughness:.3,envMap:G.env}),goldReg=mats.gold=gold,toga=new THREE.MeshPhongMaterial({map:clothTex('#5b1470','#e8b423'),shininess:20});
toga.bumpMap=toga.map;
toga.bumpScale=.04;
export const put3=(p,g,c,x,y,z,sx=1,sy=1,sz=1)=>{const m=mk(g,typeof c==='number'?c:0,p,x,y,z,sx,sy,sz);if(typeof c!=='number')m.material=c;m.castShadow=false;return m};
const emp=grp(scene,0,4.55,-13.7);
emp.scale.setScalar(1.3);
export const SK=0xc08760,H=0x9a948c;
put3(emp,lathe([[.42,0],[.34,.3],[.24,.65],[.3,.95],[.32,1.08],[.16,1.18],[.08,1.22]],24,.08,11),toga,0,0,0,1,1,.7);
put3(emp,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.28,1.1,.1),V(0,.85,.25),V(.22,.6,.18),V(.28,.2,.22)]),16,.07,8),toga,0,0,0);
put3(emp,new THREE.TorusGeometry(.13,.02,6,20),gold,0,1.15,0).rotation.x=1.57;
put3(emp,sph,SK,0,1.42,0,.33,.4,.33);
for(const x of[-.06,.06]){put3(emp,sph,0xffffff,x,1.46,.15,.05,.028,.02);put3(emp,sph,0x1a0c05,x,1.46,.163,.022,.022,.01);put3(emp,box,0x4a3020,x,1.495,.16,.08,.018,.02)}
put3(emp,sph,SK,0,1.41,.17,.05,.1,.06);
put3(emp,box,0x6a2a20,0,1.34,.155,.09,.016,.02);
for(let i=0;i<60;i++){const beard=i<24,a=beard?R(-1.2,1.2):R(1,5.3);put3(emp,sph,H,Math.sin(a)*(beard?.13:.16),beard?R(1.23,1.32):R(1.4,1.62),Math.cos(a)*(beard?.13:.15),.08,.08,.08)}
put3(emp,sph,H,0,1.6,-.01,.33,.14,.32);
for(let i=0;i<22;i++){const a=.45+i/21*5.4,l=put3(emp,sph,gold,Math.sin(a)*.175,1.57+Math.cos(a)*.02,Math.cos(a)*.175,.035,.11,.02);l.rotation.set(0,a,i%2?.8:-.8)}
const arm=(x)=>{const g=grp(emp,x,1.05,0);put3(g,lathe([[.055,-.34],[.075,-.2],[.095,-.05],[.09,.02],[0,.06]],12),toga,0,0,0);const fr=grp(g,0,-.34,0);put3(fr,lathe([[.035,-.3],[.05,-.18],[.058,-.06],[.05,.02]],12),SK,0,0,0);put3(fr,cyl,gold,0,-.25,0,.09,.05,.09);const h=grp(fr,0,-.34,0);put3(h,sph,SK,0,0,0,.1,.11,.09);for(let i=0;i<4;i++)put3(h,cyl,SK,0,.036-i*.024,.04,.022,.08,.022).rotation.z=1.57;return{g,fr,h}};
const armL=arm(-.34),armR=arm(.34),thumb=grp(armR.h,0,0,0);
put3(thumb,cyl,SK,0,.085,0,.035,.11,.035);
put3(thumb,sph,SK,0,.14,0,.035,.04,.035);
armL.g.rotation.z=-.15;
armL.fr.rotation.x=-1;
for(const x of[-1.55,1.55]){const g=grp(scene,x,4.55,-13.65);put3(g,lathe([[.24,0],[.2,.4],[.18,.6],[.27,.95],[.12,1.1]],14,.07),0x80120c,0,0,0,1,1,.7);put3(g,lathe([[.19,.6],[.25,.85],[.28,.98],[.13,1.1]],14),mats.steel,0,0,0,1.04,1,.74);put3(g,sph,SK,0,1.27,0,.26,.3,.26);put3(g,sph,mats.steel,0,1.37,0,.31,.22,.31);put3(g,box,0x80120c,0,1.53,0,.05,.14,.3);put3(g,box,0x80120c,-Math.sign(x)*.22,.65,.25,.42,.8,.05);put3(g,sph,gold,-Math.sign(x)*.22,.65,.28,.14,.14,.08);put3(g,cyl,0x55331a,Math.sign(x)*.32,.95,.08,.04,2,.04);put3(g,sph,mats.steel,Math.sign(x)*.32,2.02,.08,.07,.22,.04)}
export function emperor(dt){const judging=G.kneel>0||G.verdict,q=Math.min(1,5*dt),r=armR;r.g.rotation.x+=((judging?-1.5:0)-r.g.rotation.x)*q;r.g.rotation.z=judging?0:.15;r.fr.rotation.x+=((judging?-.05:-.5)-r.fr.rotation.x)*q;r.h.rotation.x=-r.g.rotation.x-r.fr.rotation.x;thumb.rotation.z+=((G.verdict>0?0:G.verdict<0?3.14:1.57)-thumb.rotation.z)*q}
// Следы сандалий: лево-право по направлению шага, плавно исчезают
const solTex=canvasTex(64,x=>{for(const[cy,rx,ry]of[[21,17,19],[47,12,14]]){x.fillStyle='#fff';x.beginPath();x.ellipse(32,cy,rx,ry,0,0,7);x.fill();x.strokeStyle='#888';x.lineWidth=4;x.stroke()}x.globalCompositeOperation='destination-out';for(const y of[14,24,34,48])x.fillRect(12,y,40,2)});
export const steps=[...Array(40)].map(()=>{const m=new THREE.Mesh(plane,new THREE.MeshLambertMaterial({map:solTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));m.visible=false;m.receiveShadow=true;scene.add(m);return{m,t:0}});
let stepN=0;
export function footprint(f){if(Math.hypot(f.pos.x,f.pos.z)>13)return;const d=f.pos.clone().sub(f.lp||f.pos);(f.lp||(f.lp=V(0,0,0))).copy(f.pos);if(d.lengthSq()<.01)return;d.setY(0).normalize();const o=steps[stepN%40],side=stepN++%2?.13:-.13,x=f.pos.x-d.z*side,z=f.pos.z+d.x*side;if(pools.some(p=>p&&Math.hypot(p.x-x,p.z-z)<p.r))f.bloody=7;
 o.m.material.color.set(f.bloody>0?(f.bloody--,0x6a0303):0x6a4522);o.m.position.set(x,.023,z);o.m.rotation.set(-Math.PI/2,0,Math.atan2(-d.x,-d.z));o.m.scale.set(.19,.37,1);o.m.visible=true;o.t=14}
// Кровь на стенах
const wallMat=new THREE.MeshLambertMaterial({color:0x4a0202,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,map:canvasTex(64,x=>{x.fillStyle='#fff';for(let i=0;i<12;i++){x.beginPath();x.arc(32+R(-16,16),18+R(-10,10),R(2,8),0,7);x.fill()}for(let i=0;i<4;i++)x.fillRect(R(18,44),18,R(1.5,3.5),R(14,44))})});
export const walls=pool(plane,wallMat,100);
walls.count=0;
export function wallStain(p){const a=Math.atan2(p.z,p.x);dummy.position.set(Math.cos(a)*12.97,clamp(p.y,.3,3),Math.sin(a)*12.97);dummy.rotation.set(0,Math.atan2(-p.x,-p.z),0);dummy.scale.set(R(.2,.6),R(.3,.8),1);dummy.updateMatrix();walls.setMatrixAt(G.wallN++%100,dummy.matrix);walls.count=Math.min(100,G.wallN);walls.instanceMatrix.needsUpdate=true}
// ===== Цикл дня и ночи, закат =====
let envHour=-1;
const KEY=[// час, небо (зенит→горизонт), туман, плотность, свет, яркость, заполняющий, факелы
 [0,'#02040c','#070c1c','#121a30','#27253a','#14100e',0x100e18,.018,0x7f9cff,.3,.22,2.4],[5,'#0b1030','#26204a','#5a3a62','#b06a5a','#3a2a30',0x3a2c40,.016,0x8a8cd0,.35,.3,2],
 [6.5,'#3a4a80','#8a6a98','#f09a78','#ffd090','#c99a78',0xd4a080,.014,0xffb070,.9,.5,.9],[12,'#2f6fc0','#6fa6dd','#b9d6ec','#f0e6cc','#d9bd8c',0xd8d0b8,.008,0xfff4df,1.3,.6,.2],
 [16.5,'#35609e','#8a98c0','#e8c8a0','#ffd088','#cfa070',0xd8a878,.01,0xffd090,1.2,.55,.4],[18,'#1c1a55','#6a2a78','#c8303c','#ff9a28','#a0503a',0xb05a48,.012,0xff6a28,1.35,.4,1.2],
 [19.2,'#0a0c30','#2a1a55','#6a2458','#c8502c','#38202c',0x40243a,.015,0xc05a60,.45,.3,2.2],[21,'#02040c','#070c1c','#121a30','#27253a','#14100e',0x100e18,.018,0x7f9cff,.3,.22,2.4]];
KEY.push([24,...KEY[0].slice(1)]);
const CA=new THREE.Color(),mix=(a,b,k)=>'#'+new THREE.Color(a).lerp(CA.set(b),k).getHexString();
export function daytime(){let i=0;while(KEY[i+1][0]<=G.tod)i++;const a=KEY[i],b=KEY[i+1],k=(G.tod-a[0])/(b[0]-a[0]),n=j=>a[j]+(b[j]-a[j])*k;
 if(!scene||!sun||!hemi||!sky)return;
 const t=sky?.material?.map,x=t?.image?.getContext('2d');if(x){const g=x.createLinearGradient(0,0,0,256);[0,.28,.42,.5,1].forEach((p,j)=>g.addColorStop(p,mix(a[j+1],b[j+1],k)));x.fillStyle=g;x.fillRect(0,0,256,256);t.needsUpdate=true}
 G.fogBase=n(7);if(scene&&scene.fog&&scene.fog.color){scene.fog.color.set(mix(a[6],b[6],k))}if(scene&&scene.fog)scene.fog.density=G.fogBase;if(sun&&sun.color){sun.color.set(mix(a[8],b[8],k))}sun.intensity=n(9);if(hemi)hemi.intensity=n(10);G.torchMul=n(11);
 const night=G.tod<5.5||G.tod>19.6,h=(G.tod-6)/12*Math.PI,dir=night?V(-.4,.75,-.3):V(Math.cos(h),Math.max(.13,Math.sin(h)),.22);dir.normalize();G.sunBase.copy(dir).multiplyScalar(24);if(sun.position)sun.position.copy(G.sunBase);
 duskU.value=Math.max(0,1-Math.abs(G.tod-18)/1.8)*1.6+Math.max(0,1-Math.abs(G.tod-6.5))*.6;
 rays?.children?.forEach((m,j)=>{if(m?.quaternion)m.quaternion.setFromUnitVectors(V(0,1,0),dir);if(m?.position)m.position.set(RAYAT[j][0],0,RAYAT[j][1]).addScaledVector(dir,11)});if(rayMat&&rayMat.color&&sun&&sun.color){rayMat.color.copy(sun.color)}if(rayMat)rayMat.opacity=night?.02:.06+duskU.value*.04;
 if(clouds&&clouds.material&&clouds.material.color&&sun&&sun.color){clouds.material.color.copy(sun.color)}if(clouds&&clouds.material)clouds.material.opacity=night?.25:.85;lamps?.forEach(l=>{if(l)l.distance=G.torchMul>1?18:9});if(halo&&halo.position)halo.position.copy(dir).multiplyScalar(55);if(halo&&halo.material&&halo.material.color&&sun&&sun.color){halo.material.color.copy(sun.color)}if(halo&&halo.scale)halo.scale.setScalar(night?5:9+duskU.value*8);
 if(Math.floor(G.tod)!==envHour){envHour=Math.floor(G.tod);envRT.dispose();envRT=pm.fromScene(es);G.env=envRT.texture;for(const m in mats)if(mats[m].envMap)mats[m].envMap=G.env}}
