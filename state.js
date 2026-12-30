// Общие данные и состояние игры. THREE подключён глобально в index.html.

// ---------- Помощники ----------
export const $ = id => document.getElementById(id);
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const R = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- Справочники ----------
// название, дальность, урон, стамина, крит, вес
export const W = [['Кулаки',1.7,9,9,0,.5],['Пугио',1.9,15,10,.25,1],['Гладиус',2.4,24,16,.08,2],['Топор',2.4,42,30,.05,4.5],['Копьё',2.55,25,20,.08,3],['Трезубец',2.45,28,23,.07,3.5],['Щит',1.6,5,12,0,5],['Молот',2.3,46,32,.04,4.8]];
export const isLong = w => w === 4 || w === 5;
export const NAMES = ['Спартак','Крикс','Фламма','Коммод','Приск','Вер','Эномай','Каст','Ганник','Тетраит','Карпофор','Гермес'];
export const STATS = ['Сила','Выносливость','Скорость','Владение оружием','Защита','Реакция'];
export const TOUCH = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;

// ---------- Изменяемое состояние ----------
// Импортированные переменные нельзя переприсваивать, поэтому всё общее лежит в объекте G
export const fresh = () => ({coins:0,hpf:1,armor:0,own:[0],gore:[],round:1,pts:0,L:[0,0,0,0,0,0],w:0,sh:false});

export const G = {
  // сохранение
  S: fresh(),

  // бой
  P: undefined, E: undefined,
  round: new THREE.Group(),
  bodies: [], items: [], drops: [], decals: [],
  lock: 2.5, over: true, stop: 0, slow: 0, shake: 0, vigFlash: 0,
  noteT: 0, tense: false, ename: '', pitch: 0, endT: 0,
  result: null, corpse: null, lastCrit: false,
  cleaning: null, patients: [],

  // приёмы и постановка
  charge: 0, kick: 0, kickT: 0, kicked: false,
  thr: null, tear: null, tearView: 0,
  sway: 0, lastYaw: 0,
  conc: 0, kneel: 0, verdict: 0,

  // кровь и следы
  fountains: [], arteries: [], grow: [],
  printN: 0, stainN: 0, smallN: 0, streakN: 0, domeN: 0, wallN: 0,

  // арена, толпа, свет
  excite: 0, crowdMoved: true, cheerT: 0,
  torchMul: 1, fogBase: .019,
  env: null,
  sunBase: V(-18, 12, 8),
  tod: 17,

  // город
  explore: false, inCity: false,
  gateOpen: 0, gateGoal: 0,
  leftArena: false, closing: false
};

try { G.S = JSON.parse(localStorage.getItem('glad')) || G.S } catch (e) {}
export const save = () => { try { localStorage.setItem('glad', JSON.stringify(G.S)) } catch (e) {} };

export const t01 = () => (G.S.round - 1) / 49;
export const champ = () => G.S.round % 10 === 0;

// ---------- Рекорды ----------
export const REC = (() => {
  try { return Object.assign({best:0,spared:0,killed:0}, JSON.parse(localStorage.getItem('glad_rec'))) }
  catch (e) { return {best:0,spared:0,killed:0} }
})();
export const saveRec = () => { try { localStorage.setItem('glad_rec', JSON.stringify(REC)) } catch (e) {} };
export const rep = () => {
  const v = G.S.round * 2 + REC.spared * 3 + REC.killed * 2;
  return v < 8 ? 'Новичок' : v < 25 ? 'Боец арены' : v < 60 ? 'Любимец толпы' : 'Легенда Рима';
};

// ---------- Ввод ----------
export const keys = {};
export const joy = {x:0, y:0, id:null};
