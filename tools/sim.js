// 지구온라인 밸런스 시뮬레이터 (브라우저 없이 Node.js로 실행)
//   node tools/sim.js [환생횟수목록] [직업당횟수]
//   예) node tools/sim.js 0,3,6,10 150
//   PROG=1 node tools/sim.js 0,4,8,12 150   (환생 보너스를 일부 반영: 시작 스탯, 특성)
// 각 직업을 "끝까지 유지하는" 플레이어를 가정하고, 그 직업을 얻은 인생 중 목표 달성 비율(승률)을 출력한다.
// 지능 요건 등으로 직업을 얻지 못한 인생은 집계에서 제외된다(선별 효과 주의).
const fs = require('fs'), vm = require('vm'), path = require('path');

const FILE = process.env.GAME_FILE || path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(FILE, 'utf8');
const src = html.match(/<script>([\s\S]*)<\/script>/)[1];

// 브라우저 DOM을 흉내 내는 만능 스텁
const mk = () => new Proxy(function () {}, {
  get: (t, k) => (k === 'querySelectorAll' ? () => [] : mk()),
  set: () => true, apply: () => mk(), construct: () => mk(),
});
const sandbox = {
  document: { querySelector: () => mk(), querySelectorAll: () => [], createElement: () => mk(), addEventListener() {} },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  confirm: () => true, setInterval() {}, clearInterval() {}, console, Math, JSON, Intl, Object, Array,
};
sandbox.window = sandbox;
vm.createContext(sandbox);
const storyFile = path.join(path.dirname(FILE), 'story.js');
if (fs.existsSync(storyFile)) vm.runInContext(fs.readFileSync(storyFile, 'utf8'), sandbox);
vm.runInContext(src + `
;globalThis.__api={get L(){return L},get meta(){return meta},set meta(v){meta=v},
  JOBS,COUNTRIES,EVENTS,defMeta,newLife,advance,setSIM(v){SIM=v}};`, sandbox);
const A = sandbox.__api;

const CAT = { pro: '의·법학', tech: '공학·자연', fin: '경영·경제', biz: '예술·체육' };

function applyProgress(lives) {
  const f = Math.floor;
  A.meta.lv = { int: f(lives / 4), hp: f(lives / 6), con: f(lives / 6), luck: f(lives / 6) };
  A.meta.equipped = [...(lives >= 3 ? ['genius'] : []), ...(lives >= 5 ? ['promo'] : []), ...(lives >= 8 ? ['diligent'] : [])];
}

function measure(lives, n, ids) {
  const out = {};
  A.setSIM(true);
  for (const id of ids || Object.keys(A.JOBS)) {
    const J = A.JOBS[id];
    let used = 0, win = 0, tries = 0;
    // 선택 정책: 목표 직업으로 가는 길을 고르고, 이후 갈림길에서는 유지, 큰 병은 치료
    sandbox.__policy = (ch, ok) => {
      const t = ch.title, by = s => ok.find(o => o.label.startsWith(s));
      if (t === '고등학교 진로') return by(J.uni ? '대학' : '실업');
      if (t === '졸업 후 진로') return by(J.uni ? '대학' : '바로');
      if (t === '전공 선택') return by(CAT[J.cat] || '경영');
      if (/첫 직장/.test(t)) return by(J.n);
      if (/갈림길/.test(t)) return by('지금');
      if (t.startsWith('⚠')) return by('제대로') || ok[0];
      return null;
    };
    while (used < n && tries++ < 8000) {
      A.meta = A.defMeta(); A.meta.lives = lives;
      if (process.env.PROG) applyProgress(lives);
      A.newLife();
      let g = 0; while (!A.L.ended && g++ < 200) A.advance();
      if (A.L.job === id && A.L.jobStart > 0) { used++; win += A.L.result.win ? 1 : 0; }
    }
    out[id] = used ? +(win / used).toFixed(2) : null;
  }
  return out;
}

module.exports = { measure, A, sandbox };

if (require.main === module) {
  const lv = (process.argv[2] || '0,3,6,10').split(',').map(Number);
  const n = +(process.argv[3] || 150);
  const res = {};
  for (const l of lv) res[l] = measure(l, n);
  console.log(['job', ...lv.map(l => 'L' + l)].join('\t'));
  for (const id of Object.keys(res[lv[0]])) console.log([id, ...lv.map(l => res[l][id])].join('\t'));
}
