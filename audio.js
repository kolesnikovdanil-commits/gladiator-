// Звук и голоса
// Первая строка задаёт порядок загрузки модулей, не удаляйте и не переставляйте её
import './state.js?v=5';
import { G, R, clamp } from './state.js?v=5';
import { NPC } from './city.js?v=5';

export function creak(){if(!AC)return;for(let i=0;i<14;i++)setTimeout(()=>{tone(R(90,160),.18,.16,'sawtooth',R(60,200));noise(.07,R(1800,3500),.25,'bandpass')},i*140)}
export function scream(){if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),q=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(330,t);o.frequency.linearRampToValueAtTime(470,t+.15);o.frequency.exponentialRampToValueAtTime(150,t+.9);q.type='bandpass';q.frequency.value=900;q.Q.value=2;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.8,t+.08);g.gain.exponentialRampToValueAtTime(.001,t+.95);o.connect(q);q.connect(g);g.connect(out);o.start(t);o.stop(t+1)}
// Звук синтезируется на лету
export let AC,noiseBuf,out,rumble,voices;
export function initAudio(){if(AC){if(AC.state!=='running')AC.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();
 out=AC.createDynamicsCompressor();out.connect(AC.destination);
 noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R(-1,1);
 rumble=noise(0,220,.14,'lowpass',true);voices=noise(0,750,.015,'bandpass',true)}
for(const e of['pointerdown','touchend','keydown'])addEventListener(e,initAudio);
export function noise(dur,freq,vol,type='lowpass',loop){if(!AC)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;s.loop=!!loop;f.type=type;f.frequency.value=freq;g.gain.value=vol;
 s.connect(f);f.connect(g);g.connect(out);if(!loop){g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+dur);s.start(0,R(0,1));s.stop(AC.currentTime+dur)}else s.start();return g}
export function tone(freq,dur,vol,type='sine',to){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(freq,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(out);o.start();o.stop(t+dur)}
export const thud=()=>{tone(130,.22,.9,'sine',38);tone(62,.32,.8,'sine',30);noise(.12,260,.9);noise(.04,900,.3)};
export const flesh=()=>{noise(.2,1300,.55);noise(.07,3200,.2,'bandpass');tone(100,.16,.5,'sine',45)};
export const clang=()=>{for(const[f,v,d]of[[1180,.12,.5],[1873,.1,.4],[2741,.08,.3],[4210,.05,.18],[3322,.07,.65],[5587,.04,.4]])tone(f*R(.96,1.04),d,v,'triangle');noise(.05,5000,.4,'highpass')};
export function swoosh(vol=1){if(!AC)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;s.buffer=noiseBuf;f.type='bandpass';f.Q.value=2.5;
 f.frequency.setValueAtTime(350,t);f.frequency.exponentialRampToValueAtTime(2200,t+.11);f.frequency.exponentialRampToValueAtTime(500,t+.24);
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.5*vol,t+.1);g.gain.exponentialRampToValueAtTime(.001,t+.25);s.connect(f);f.connect(g);g.connect(out);s.start(0,R(0,1));s.stop(t+.26)}
// Выкрик трибун: шум с плавным нарастанием на «гласных» частотах
export function crowdCry(big){if(!AC)return;const t=AC.currentTime,len=big?1:.65;for(const fr of[520,880,1350]){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;s.loop=true;f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(fr*.85,t);f.frequency.linearRampToValueAtTime(fr*1.15,t+len*.4);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(big?.34:.2,t+.14);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f);f.connect(g);g.connect(out);s.start(t,R(0,1));s.stop(t+len)}}
export const roar=(len=1.5)=>G.cheerT=Math.max(G.cheerT,len);
export function crowdTick(dt){if(!AC)return;G.cheerT=Math.max(0,G.cheerT-dt);const k=Math.min(1,G.cheerT/1.5),t=AC.currentTime,m=G.conc>0?.2:1;
 rumble.gain.setTargetAtTime(((G.tense?.22:.14)+k*.2)*m,t,.2);voices.gain.setTargetAtTime(((G.tense?.05:.015)+k*.4)*m,t,.15);
 if(k>0&&Math.random()<dt*14)noise(R(.2,.6),R(700,1700),.12*k,'bandpass')}
export function chop(){if(!AC)return;const t=AC.currentTime;for(const[at,type,fr,vol,dur]of[[0,'highpass',2500,.9,.07],[.035,'bandpass',900,1,.06],[.08,'bandpass',1700,.8,.05],[.11,'lowpass',500,1,.28]]){const n=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;q.type=type;q.frequency.value=fr;g.gain.setValueAtTime(vol,t+at);g.gain.exponentialRampToValueAtTime(.001,t+at+dur);n.connect(q);q.connect(g);g.connect(out);n.start(t+at,R(0,1));n.stop(t+at+dur)}tone(240,.16,.35,'square',55)}
// Новые звуки
export const later=(ms,fn)=>setTimeout(fn,ms);
export function fanfare(notes){if(!AC)return;notes.forEach((n,i)=>later(i*170,()=>{tone(n,.45,.22,'sawtooth');tone(n*1.5,.4,.08,'square')}))}
export function grunt(base,vol){if(!AC)return;const p=base*R(.85,1.15);tone(p,.2,vol,'sawtooth',p*.6);noise(.14,p*6,vol*.8,'bandpass')}
let crackT=0,breathT=0,cryT=8,chantT=12;
export function sfx(dt){if(!AC||!G.P)return;
 if((crackT-=dt)<=0){crackT=R(.08,.4);noise(.025,R(2000,5000),.05,'highpass')}
 if((breathT-=dt)<=0&&G.P.st<G.P.maxSt*.3&&!G.over){breathT=.9;noise(.35,700,.16,'bandpass');later(420,()=>noise(.3,450,.12,'bandpass'))}
 if((cryT-=dt)<=0){cryT=R(14,30);tone(2300,.5,.05,'triangle',1300)}
 if((chantT-=dt)<=0&&!G.over){chantT=R(11,20);for(let i=0;i<3;i++)later(i*420,()=>{noise(.3,620,.22,'bandpass');tone(150,.28,.1,'sawtooth',135)})}}
addEventListener('click',e=>{if(e.target.tagName==='BUTTON'){tone(520,.07,.15,'triangle',340)}});
// Влажные звуки плоти
export function squelch(len,vol){if(!AC)return;const t=AC.currentTime,n=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain(),l=AC.createOscillator(),d=AC.createGain();n.buffer=noiseBuf;n.loop=true;q.type='bandpass';q.Q.value=7;q.frequency.value=650;l.frequency.setValueAtTime(23,t);l.frequency.linearRampToValueAtTime(9,t+len);d.gain.value=420;l.connect(d);d.connect(q.frequency);g.gain.setValueAtTime(vol*3,t);g.gain.exponentialRampToValueAtTime(.001,t+len);n.connect(q);q.connect(g);g.connect(out);n.start(t);l.start(t);n.stop(t+len);l.stop(t+len)}
function shot(at,type,fr,vol,dur,to){const t=AC.currentTime+at,n=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;n.loop=true;q.type=type;q.Q.value=type==='bandpass'?5:1;q.frequency.setValueAtTime(fr,t);if(to)q.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(q);q.connect(g);g.connect(out);n.start(t,R(0,1));n.stop(t+dur)}
export function tearSound(){if(!AC)return;
 for(let i=0;i<36;i++)shot(i*.018+R(0,.012),'bandpass',R(900,1800)+i*70,R(.7,1.6),R(.015,.05));// рвётся кожа
 for(const a of[.05,.21,.27,.52]){shot(a,'lowpass',1400,1.6,.05);shot(a+.012,'highpass',3000,.8,.025)}// кости
 for(const[a,d]of[[.1,.35],[.38,.45],[.7,.6]]){shot(a,'bandpass',260,2.6,d,1300);shot(a+.08,'bandpass',900,1.8,d*.7,220)}// кишки
 for(let i=0;i<14;i++)shot(.9+i*.09+R(0,.05),'bandpass',R(500,1600),R(.5,1.1),.045,R(200,500));// капли
 squelch(1.4,.7)}
export function gateSound(){if(!AC)return;for(let i=0;i<24;i++)later(i*140,()=>{noise(.06,R(2200,4200),.35,'bandpass');tone(R(380,720),.09,.09,'square',R(200,300));tone(R(70,110),.2,.18,'sawtooth',R(50,80))});later(3400,()=>{thud();clang()})}
// ---------- Голоса и звуки мира ----------
const say=text=>{try{if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(text);u.lang='ru-RU';u.rate=1;u.pitch=.9;const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith('ru'));if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}};
const VENDORS=[{x:10.6,z:27,lines:['Приветствую, боец! Клинок затупился? Давай сюда.','Лучшая сталь в Риме, гладиатор!']},{x:-10.6,z:27,lines:['Свежий хлеб, вино и целебные травы!','Ты ранен? Мои зелья поставят тебя на ноги.']},{x:3,z:20.6,lines:['Народ Рима ждёт нового боя!','Слава победителю арены!']}];
let surf,hum,anvilT=0;
export function worldAudio(dt){if(!AC||!G.P)return;if(!surf){surf=noise(0,480,0,'lowpass',true);hum=noise(0,380,0,'bandpass',true)}
 const t=performance.now()/1000,now=AC.currentTime,dSea=Math.hypot(G.P.pos.x+40,(G.P.pos.z-46)*.35);
 surf.gain.setTargetAtTime(G.explore&&G.inCity?clamp(1-dSea/55,0,1)*(.28+.2*Math.sin(t*.9))+.01:0,now,.25);hum.gain.setTargetAtTime(G.explore&&G.inCity?clamp(1-Math.hypot(G.P.pos.x,G.P.pos.z-40)/45,0,1)*(.07+.02*Math.sin(t*3.1)*Math.sin(t*1.3)):0,now,.3);
 const d=Math.hypot(G.P.pos.x-10.6,G.P.pos.z-27);if((anvilT-=dt)<=0){anvilT=R(.7,2);if(G.explore&&G.inCity&&d<16){const v=.16*(1-d/16);tone(1870*R(.98,1.02),.45,v,'triangle');tone(3120,.25,v*.6,'sine')}}
 for(const v of VENDORS){const near=G.explore&&G.inCity&&Math.hypot(G.P.pos.x-v.x,G.P.pos.z-v.z)<4.2;if(near&&!v.was&&t-(v.last||-99)>14){v.last=t;say(v.lines[Math.random()*v.lines.length|0]);const n=NPC.find(n=>Math.hypot(n.x-v.x,n.z-v.z)<.1);if(n)n.wave=2.2}v.was=near}}
