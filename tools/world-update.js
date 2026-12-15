// AI 세계 정보 갱신 초안 생성기: 새 시대 사건/나라 데이터의 "초안"만 만든다. 게임에는 자동 반영하지 않는다.
// 사용: ANTHROPIC_API_KEY=... node tools/world-update.js [--dry]
//   --dry  : API를 호출하지 않고 출력 형식 검증만 한다.
// 결과: data/drafts/YYYY-MM-DD.json  → 사람이 사실을 확인한 뒤 index.html의 EVENTS/COUNTRIES에 옮긴다.
const fs = require('fs');
const path = require('path');
const MODEL = process.env.WORLD_MODEL || 'claude-sonnet-5-5';
const dry = process.argv.includes('--dry');
const day = new Date().toISOString().slice(0, 10);
const out = path.join(__dirname, '..', 'data', 'drafts', day + '.json');

const PROMPT = `지구온라인(인생 시뮬레이션 게임)에 넣을 "최근 세계 소식" 초안을 만들어 주세요.
조건:
- 최근 1~2년 안에 실제로 있었던, 경제·사회·스포츠 사건 중 일반 시민의 소득과 삶에 영향을 준 것만.
- 확실하지 않은 것은 넣지 말고, 각 항목에 confidence(high|medium|low)와 근거가 되는 출처 설명(source_hint)을 적으세요.
- JSON 배열만 출력하세요. 각 항목: {"y":연도,"c":"국가코드 또는 *","dur":지속연수,"title":"제목","news":"한 문장 설명(한국어)","all":-0.15~0.15 사이 소득 영향,"confidence":"...","source_hint":"..."}`;

async function draft() {
  if (dry) return [{ y: 2025, c: '*', dur: 1, title: '(샘플)', news: '형식 확인용 샘플입니다.', all: 0, confidence: 'low', source_hint: 'dry-run' }];
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('ANTHROPIC_API_KEY가 없습니다. (--dry로 형식만 확인할 수 있습니다)');
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: MODEL, max_tokens: 4000, messages: [{ role: 'user', content: PROMPT }] }),
  });
  if (!r.ok) throw new Error('API 오류 ' + r.status);
  const j = await r.json();
  const text = (j.content || []).map(x => x.text || '').join('');
  const m = text.match(/\[[\s\S]*\]/);
  if (!m) throw new Error('JSON 배열을 찾지 못했습니다.');
  return JSON.parse(m[0]);
}
function valid(e) {
  return e && Number.isInteger(e.y) && e.y >= 1980 && typeof e.c === 'string' && Number.isFinite(e.dur) && e.dur >= 1 && e.dur <= 10 &&
    typeof e.title === 'string' && typeof e.news === 'string' && Number.isFinite(e.all) && Math.abs(e.all) <= 0.15;
}
(async () => {
  const items = await draft();
  const ok = items.filter(valid), bad = items.length - ok.length;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify({ generated: day, model: dry ? 'dry-run' : MODEL, review: 'TODO: 사람이 사실 확인 후 반영', items: ok }, null, 2));
  console.log(`초안 ${ok.length}건 저장 (형식 오류 ${bad}건 제외): ${out}`);
})().catch(e => { console.error(e.message); process.exit(1); });
