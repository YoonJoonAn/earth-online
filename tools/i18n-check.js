// 번역 누락 검사: 게임을 여러 번 끝까지 플레이하면서 화면에 쓰인 모든 문구를 모아,
// 지정한 언어에서 한글이 남아 있는 문구를 출력한다. (번역이 빠진 키가 있다는 뜻)
//   node tools/i18n-check.js [언어코드=en] [플레이 횟수=300]
const fs = require('fs'), vm = require('vm'), path = require('path');
const LANG = process.argv[2] || 'en', RUNS = +process.argv[3] || 300;
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const src = html.match(/<script>([\s\S]*)<\/script>/)[1];

const texts = new Set();
let opts = [], dis = false;
const mk = () => new Proxy(function () {}, {
  get: (t, k) => (k === 'querySelectorAll' ? () => [] : mk()),
  set: (t, k, v) => {
    if (['innerHTML', 'textContent', 'title'].includes(k)) texts.add(String(v));
    if (k === 'innerHTML' && /<h3>/.test(v)) { opts = []; dis = false; }
    if (k === 'disabled') dis = !!v;
    if (k === 'onclick') { opts.push({ fn: v, dis }); dis = false; }
    return true;
  },
  apply: () => mk(), construct: () => mk(),
});
const sandbox = {
  document: { querySelector: () => mk(), querySelectorAll: () => [], createElement: () => mk(), addEventListener() {}, documentElement: mk() },
  localStorage: { getItem: k => (k === 'jigu_lang' ? LANG : null), setItem() {}, removeItem() {} },
  confirm: () => true, setInterval() {}, clearInterval() {}, console, Math, JSON, Intl, Object, Array,
};
sandbox.window = sandbox;
vm.createContext(sandbox);
if (LANG !== 'ko') vm.runInContext(fs.readFileSync(path.join(root, 'locales', LANG + '.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'story.js'), 'utf8'), sandbox);
vm.runInContext(src + `
;globalThis.__api={get L(){return L},set meta(v){meta=v},get meta(){return meta},defMeta,startLife,advance,renderHome,TRAITS,get LANG(){return LANG}};`, sandbox);
const A = sandbox.__api;
if (A.LANG !== LANG) { console.log('언어 설정 실패: LANG=' + A.LANG); process.exit(1); }

for (let i = 0; i < RUNS; i++) {
  A.meta = A.defMeta();
  A.meta.lives = Math.floor(Math.random() * 12);
  A.meta.owned = Object.keys(A.TRAITS);
  A.meta.equipped = Math.random() < .5 ? ['genius', 'lucky', 'promo'] : [];
  A.meta.hist = [{ c: 'KR', by: 1990, job: 'doctor', win: true, age: 40, pts: 100, ratio: 1.2 }];
  A.startLife();
  let g = 0;
  while (!A.L.ended && g++ < 900) {
    if (A.L.pending) {
      const ok = opts.filter(o => !o.dis);
      (Math.random() < .5 ? ok[0] : ok[Math.floor(Math.random() * ok.length)]).fn();
    } else A.advance();
  }
  A.renderHome();
}
const bad = [...texts].filter(t => /[가-힣]/.test(t));
console.log(`언어 ${LANG}: 수집한 문구 ${texts.size}개, 한글이 남은 문구 ${bad.length}개`);
bad.slice(0, 80).forEach(t => console.log(' -', t.replace(/\s+/g, ' ').slice(0, 170)));
if (process.env.SAMPLE) [...texts].filter(t=>/Married|Age|Born|Goal/.test(t)).slice(0,6).forEach(t=>console.log(' *',t.replace(/\s+/g,' ').slice(0,140)));
process.exit(bad.length ? 1 : 0);
