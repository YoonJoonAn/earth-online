// 장면 그림: 모든 이미지는 코드로 그린 SVG(외부 그림 파일 없음). 표시 전용이며 게임 규칙에는 영향이 없다.
(function () {
  const W = 400, H = 220;
  // ---- 기본 도형 ----
  const R = (x, y, w, h, f, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r || 0}"/>`;
  const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const E = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const P = (d, f, s, sw) => `<path d="${d}" fill="${f || 'none'}"${s ? ` stroke="${s}" stroke-width="${sw || 3}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`;
  const G = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  // 계절·시간대는 나이(v)에 따라 바뀐다. 0 봄 · 1 여름 · 2 가을 · 3 겨울
  let SE = 1;
  const A = (cls, body, i) => `<g class="${cls}"${i ? ` style="animation-delay:-${(i % 7) * .4}s"` : ''}>${body}</g>`;

  // ---- 사람: 발 위치가 (0,0), 어른 키 약 100 ----
  const SKIN = '#f2c29b', HAIR = '#3b2a22';
  function person(o) {
    o = o || {};
    const stage = o.stage || 'adult', f = o.g === 'F';
    const k = { baby: .42, child: .62, teen: .85, adult: 1, elder: .95 }[stage];
    const hair = stage === 'elder' ? '#c9c9cf' : HAIR;
    const shirt = o.shirt || (f ? '#e2647a' : '#2f7fc1'), pants = o.pants || '#34495e';
    const mood = o.mood || 'smile';
    const mouth = mood === 'sad' ? P('M-6 -70 Q0 -75 6 -70', null, '#8a4b3a', 2)
      : mood === 'wow' ? C(0, -71, 3.5, '#8a4b3a')
      : P('M-6 -73 Q0 -67 6 -73', null, '#8a4b3a', 2);
    let s = '';
    if (stage === 'baby') {
      s = E(0, -22, 26, 24, o.shirt || '#ffd86b') + C(0, -58, 24, SKIN) + P('M-4 -82 Q2 -92 8 -82', null, hair, 4)
        + A('blink', C(-9, -60, 3, '#2b2b2b') + C(9, -60, 3, '#2b2b2b')) + P('M-6 -50 Q0 -45 6 -50', null, '#8a4b3a', 2)
        + C(-24, -26, 7, SKIN) + C(24, -26, 7, SKIN);
      return A('bob', G(o.x || 200, o.y || 195, (o.s || 1) * .9, s), Math.round(o.x || 0) % 5);
    }
    const legs = o.sit ? R(-16, -30, 40, 11, pants, 5) + R(14, -26, 11, 26, pants, 5)
      : R(-13, -34, 11, 34, pants, 5) + R(2, -34, 11, 34, pants, 5);
    const arms = o.up ? P('M-17 -54 L-32 -80', null, shirt, 9) + P('M17 -54 L32 -80', null, shirt, 9) + C(-33, -82, 5, SKIN) + C(33, -82, 5, SKIN)
      : P('M-17 -54 L-24 -30', null, shirt, 9) + P('M17 -54 L24 -30', null, shirt, 9) + C(-25, -27, 5, SKIN) + C(25, -27, 5, SKIN);
    s = legs + (f && !o.pants ? P('M-20 -28 L-12 -56 L12 -56 L20 -28 Z', shirt) : R(-18, -60, 36, 30, shirt, 10)) + arms
      + (f ? P('M-21 -82 Q-24 -104 0 -104 Q24 -104 21 -82 L22 -60 L12 -66 L-12 -66 L-22 -60 Z', hair) : '')
      + C(0, -80, 18, SKIN)
      + P(f ? 'M-18 -84 Q-12 -104 6 -98 Q18 -94 18 -84 Q4 -92 -18 -84 Z' : 'M-18 -82 Q-20 -102 0 -100 Q20 -102 18 -82 Q10 -94 -18 -82 Z', hair)
      + A('blink', C(-7, -80, 2.4, '#2b2b2b') + C(7, -80, 2.4, '#2b2b2b'), Math.round(o.x || 0) % 6) + mouth
      + (stage === 'elder' ? C(-7, -80, 6, 'none').replace('fill="none"', 'fill="none" stroke="#555" stroke-width="1.5"') + C(7, -80, 6, 'none').replace('fill="none"', 'fill="none" stroke="#555" stroke-width="1.5"') + P('M26 -30 L32 0', null, '#8d6e53', 4) : '')
      + (o.extra || '');
    return A('bob', G(o.x || 200, o.y || 195, (o.s || 1) * k, s), Math.round((o.x || 0) / 40));
  }

  // ---- 배경 ----
  const cloud = (x, y, s) => G(x, y, s, E(0, 0, 26, 12, '#fff') + E(-18, 4, 16, 9, '#fff') + E(20, 4, 18, 9, '#fff'));
  const fall = (n, col, r) => many(n, i => A('fall', C((i * 67) % 396 + 2, (i * 29) % 60, r, col), i + 1));
  const sky = (top, ground) => {
    const g = ground || '#8cc474', green = g === '#8cc474';
    return R(0, 0, W, H, top || ['#cfeafb', '#bfe4f7', '#f9e2c4', '#d5e3ee'][SE]) + A('drift', cloud(70, 36, 1)) + A('drift', cloud(300, 52, .8), 3)
      + R(0, 180, W, 40, green ? ['#9bcf7e', '#8cc474', '#c9a75b', '#eef3f7'][SE] : g)
      + (SE === 0 ? fall(14, '#f7b6c9', 3) : SE === 3 ? fall(22, '#fff', 2.6) : SE === 2 ? fall(10, '#d9822b', 3.5) : '');
  };
  const room = (wall, floor) => R(0, 0, W, H, wall || '#f4ecdc') + R(0, 172, W, 48, floor || '#c9a67d') + P('M0 172 H400', null, '#b08f68', 2);
  const night = () => R(0, 0, W, H, '#14233d') + many(28, i => C((i * 53) % 396 + 2, (i * 37) % 120 + 6, i % 3 ? 1 : 1.8, '#fff')) + R(0, 185, W, 35, '#0c1628');
  const windowBox = (x, y, day) => R(x, y, 80, 64, '#fff', 6) + R(x + 5, y + 5, 70, 54, day || ['#cfeafb', '#bfe4f7', '#f6b98a', '#c9d6e3'][SE], 3) + P(`M${x + 40} ${y + 5} V${y + 59} M${x + 5} ${y + 32} H${x + 75}`, null, '#fff', 4);
  const building = (x, w, h, f, wf) => R(x, 180 - h, w, h, f, 3) + many(Math.floor(h / 24), r => many(Math.floor(w / 18), c => R(x + 6 + c * 18, 180 - h + 9 + r * 24, 9, 11, wf || '#fff6c8', 2)));
  const tree = (x, y, s) => { const a = ['#e8a0b8', '#4e9a54', '#c8742c', '#e9eef2'][SE], b = ['#f2b9cc', '#5aa85f', '#dd9138', '#fff'][SE];
    return G(x, y || 185, s || 1, R(-4, -24, 8, 24, '#8d6239') + C(0, -34, 18, a) + C(-11, -24, 11, b) + C(11, -24, 11, b)); };

  // ---- 나라별 대표 풍경 ----
  const LAND = {
    KR: () => P('M40 180 Q110 80 190 180 Z', '#7aa981') + R(268, 70, 8, 110, '#9aa7b3') + E(272, 66, 22, 10, '#c0392b') + P('M272 56 V30', null, '#9aa7b3', 3),
    US: () => building(60, 40, 90, '#6c7f99') + building(104, 30, 130, '#566b85') + R(285, 100, 26, 80, '#5fa59a') + C(298, 86, 12, '#5fa59a') + P('M310 92 L326 56', null, '#5fa59a', 7) + C(327, 50, 7, '#ffb703'),
    JP: () => P('M40 180 L150 62 L260 180 Z', '#6d88b5') + P('M122 92 L150 62 L178 92 L164 86 L150 98 L136 86 Z', '#fff') + C(320, 56, 22, '#d9534f'),
    DE: () => R(120, 110, 160, 70, '#d8c9a8') + many(5, i => R(132 + i * 30, 118, 14, 62, '#b8a67f')) + R(112, 96, 176, 16, '#c6b48c') + P('M170 96 L200 70 L230 96 Z', '#8b7a55'),
    IN: () => R(130, 130, 140, 50, '#f7f3ea') + P('M165 130 Q160 90 200 70 Q240 90 235 130 Z', '#fff') + R(112, 94, 10, 86, '#fff') + R(278, 94, 10, 86, '#fff') + C(117, 90, 8, '#fff') + C(283, 90, 8, '#fff'),
    BR: () => P('M20 180 Q90 60 150 180 Z', '#4f8f5b') + P('M110 180 Q200 100 290 180 Z', '#5fa56b') + P('M88 98 V58 M66 70 H110', null, '#eceff1', 7) + C(88, 54, 7, '#eceff1'),
    CN: () => P('M0 150 Q60 110 120 140 T240 120 T400 130', null, '#c8b48a', 16) + many(4, i => R(40 + i * 100, 104 + (i % 2) * 6, 26, 36, '#b59c6c')),
    GB: () => R(280, 60, 34, 120, '#c2a36b') + C(297, 86, 13, '#fff') + P('M297 86 V77 M297 86 H304', null, '#333', 2) + P('M280 60 L297 26 L314 60 Z', '#8a6f3f') + building(60, 70, 60, '#9b5b4a'),
    FR: () => P('M160 180 Q200 130 200 30 Q200 130 240 180', null, '#6b5b4b', 8) + P('M176 140 H224 M188 100 H212', null, '#6b5b4b', 5),
    MX: () => P('M110 180 V156 H130 V132 H155 V108 H180 V88 H220 V108 H245 V132 H270 V156 H290 V180 Z', '#c99a5b') + R(188, 72, 24, 18, '#b5854a'),
    AR: () => R(190, 60, 20, 120, '#eef2f4') + P('M190 60 L200 40 L210 60 Z', '#eef2f4') + building(70, 60, 70, '#8a7fa8') + building(270, 60, 60, '#a8907f'),
    NG: () => tree(90, 180, 1.8) + E(280, 130, 70, 46, '#7d8a6a') + building(150, 60, 70, '#c97b4a'),
    ZA: () => P('M60 180 L110 90 H280 L340 180 Z', '#7c93a8') + tree(60, 182, 1.2),
    EG: () => P('M70 180 L160 70 L250 180 Z', '#d9b36a') + P('M160 70 L250 180 H200 Z', '#c09a52') + P('M220 180 L285 105 L350 180 Z', '#d9b36a') + C(330, 50, 24, '#f6c453'),
    AU: () => E(200, 182, 130, 14, '#3f8fc0') + P('M130 172 Q150 100 196 172 Z M176 172 Q205 70 250 172 Z M232 172 Q260 110 292 172 Z', '#fdfdfb'),
  };
  function land(c) {
    const ground = c === 'EG' ? '#e3c583' : '#8cc474';
    return sky('#bfe4f7', ground) + (LAND[c] ? LAND[c]() : building(120, 60, 90, '#8796ab') + building(200, 50, 120, '#6c7f99'));
  }

  // ---- 소품 ----
  const heart = (x, y, s, f) => A('pulse', G(x, y, s, P('M0 8 C-18 -4 -14 -22 0 -12 C14 -22 18 -4 0 8 Z', f || '#e74c6c')));
  const coin = (x, y, r) => A('float', C(x, y, r, '#f4b400') + C(x, y, r * .66, '#ffd34d') + P(`M${x} ${y - r * .4} V${y + r * .4}`, null, '#b7791f', 2.5), Math.round(x / 20));
  const star = (x, y, s, f) => A('twinkle', G(x, y, s, P('M0 -12 L3.5 -4 L12 -3.5 L5.5 2 L8 11 L0 6 L-8 11 L-5.5 2 L-12 -3.5 L-3.5 -4 Z', f || '#ffd34d')), Math.round(x / 30));
  const confetti = () => many(34, i => A('fall', R((i * 61) % 390 + 4, (i * 43) % 120 + 8, 6, 10, ['#e74c6c', '#f4b400', '#2f7fc1', '#2e8b57', '#9b59b6'][i % 5], 1), i + 1));
  const desk = (x, y) => R(x - 55, y - 40, 110, 9, '#a9744f', 3) + R(x - 50, y - 32, 8, 32, '#8d5f3d') + R(x + 42, y - 32, 8, 32, '#8d5f3d');
  const laptop = (x, y) => R(x - 22, y - 30, 44, 28, '#2c3e50', 3) + R(x - 18, y - 26, 36, 20, '#7fd1f5', 2) + R(x - 28, y - 3, 56, 5, '#95a5a6', 2);
  const board = (text) => R(100, 30, 200, 90, '#2f5d50', 8) + P('M120 60 H220 M120 80 H260 M120 98 H190', null, '#e8f5ee', 3) + (text || '');
  const books = (x, y) => R(x, y - 10, 46, 10, '#c0392b', 2) + R(x + 3, y - 20, 42, 10, '#2f7fc1', 2) + R(x + 1, y - 30, 40, 10, '#2e8b57', 2);
  const bed = () => R(70, 150, 190, 22, '#fff', 6) + R(70, 118, 14, 76, '#7f8c9b', 4) + R(252, 140, 12, 54, '#7f8c9b', 4) + R(90, 136, 42, 18, '#dfe9f5', 8) + R(130, 148, 122, 20, '#9fc5e8', 8);
  const car = (x, y, f) => G(x, y, 1, P('M-52 0 V-18 Q-40 -20 -30 -38 H20 Q34 -22 52 -18 V0 Z', f || '#d9534f') + R(-24, -33, 20, 13, '#bfe4f7', 3) + R(0, -33, 18, 13, '#bfe4f7', 3) + C(-28, 0, 12, '#2b2b2b') + C(28, 0, 12, '#2b2b2b') + C(-28, 0, 5, '#bbb') + C(28, 0, 5, '#bbb'));
  const chart = (up) => R(70, 30, 260, 130, '#fff', 12) + P(up ? 'M95 138 L140 112 L180 124 L230 78 L300 50' : 'M95 50 L140 78 L180 66 L230 112 L300 140', null, up ? '#1a8f4c' : '#c0392b', 7)
    + P(up ? 'M278 48 L302 48 L300 72' : 'M278 142 L302 142 L300 118', null, up ? '#1a8f4c' : '#c0392b', 7);
  const plane = (x, y, s) => G(x, y, s, P('M-50 0 Q-50 -10 -34 -10 H36 Q56 -8 56 0 Q56 8 36 10 H-34 Q-50 10 -50 0 Z', '#f4f6f8') + P('M-4 -8 L-26 -42 H-12 L22 -8 Z M-4 8 L-26 42 H-12 L22 8 Z', '#5d8fc4') + P('M-42 -8 L-54 -28 H-44 L-26 -8 Z', '#5d8fc4') + many(5, i => C(-18 + i * 12, -1, 3, '#5d8fc4')));
  const medal = (x, y, f) => P(`M${x - 14} ${y - 34} L${x} ${y} L${x + 14} ${y - 34}`, null, '#d9534f', 8) + C(x, y + 8, 15, f || '#f4b400') + star(x, y + 8, .8, '#fff4c2');

  // ---- 장면 ----
  // ctx: {g:'M'|'F', stage:'baby'|'child'|'teen'|'adult'|'elder', c:나라코드}
  const me = (ctx, o) => person(Object.assign({ g: ctx.g, stage: ctx.stage }, o));
  const adult = (ctx, o) => person(Object.assign({ g: ctx.g, stage: ctx.stage === 'elder' ? 'elder' : 'adult' }, o));
  const mate = (ctx, o) => person(Object.assign({ g: ctx.g === 'F' ? 'M' : 'F', shirt: ctx.g === 'F' ? '#2c3e50' : '#f7f7fb' }, o));
  const office = () => room('#e6eef4', '#aab7c4') + windowBox(30, 30) + windowBox(290, 30);

  const S = {
    life: x => land(x.c) + me(x, { x: 200, y: 202, s: 1.05 }),
    birth: x => night() + C(200, 250, 110, '#2f7fc1') + P('M140 170 Q170 150 190 170 T240 165 Q235 190 205 188 Z', '#4e9a54') + person({ stage: 'baby', x: 200, y: 140, s: 1.3 }) + star(90, 60, 1.4) + star(315, 48, 1) + heart(280, 110, 1),
    baby: x => room('#fde9ef') + windowBox(36, 34) + R(230, 120, 120, 8, '#d7a86e', 3) + many(7, i => R(234 + i * 18, 124, 5, 58, '#d7a86e', 2)) + person({ stage: 'baby', x: 165, y: 190, s: 1.5 }) + C(80, 182, 13, '#f4b400'),
    family: x => room('#f7efe1') + windowBox(160, 24) + person({ g: 'M', stage: 'adult', x: 110, y: 200 }) + person({ g: 'F', stage: 'adult', x: 290, y: 200 }) + me(x, { x: 200, y: 204 }) + heart(200, 62, .9),
    elementary: x => room('#eaf4e4') + board() + desk(200, 200) + person({ g: x.g, stage: 'child', x: 200, y: 172, s: 1.15 }) + books(300, 172),
    middle: x => room('#e8f0f8') + board() + person({ g: x.g, stage: 'teen', x: 165, y: 200, shirt: '#34495e' }) + person({ g: x.g === 'F' ? 'M' : 'F', stage: 'teen', x: 245, y: 200, shirt: '#34495e' }),
    study: x => room('#f3eee0') + windowBox(40, 30, '#2b3f66') + desk(220, 198) + books(245, 158) + me(x, { x: 190, y: 190, sit: 1 }) + C(300, 120, 14, '#ffd34d') + P('M300 134 V158', null, '#666', 4),
    university: x => sky() + R(100, 90, 200, 90, '#c9855f') + P('M90 92 L200 36 L310 92 Z', '#a5634a') + many(5, i => R(116 + i * 38, 112, 14, 68, '#f4ecdc', 2)) + tree(50) + tree(350) + person({ g: x.g, stage: 'teen', x: 200, y: 206, extra: P('M-24 -100 L0 -112 L24 -100 L0 -90 Z', '#1f2d3d') }),
    job: x => office() + desk(200, 200) + laptop(225, 160) + adult(x, { x: 165, y: 200, shirt: '#2c3e50' }),
    doctor: x => room('#eef7f8', '#b9c9cf') + R(40, 36, 60, 60, '#fff', 8) + P('M70 48 V84 M52 66 H88', null, '#d9534f', 12) + bed() + adult(x, { x: 315, y: 202, shirt: '#fafafa', extra: P('M-10 -58 Q0 -34 10 -58', null, '#4a6572', 3) }),
    lawyer: x => room('#efe6d8', '#8d6a48') + R(60, 30, 280, 20, '#a9845c') + many(4, i => R(80 + i * 76, 50, 14, 80, '#c9ab82')) + R(130, 140, 140, 60, '#7b5236', 6) + P('M200 70 V112 M170 82 H230 M170 82 L158 104 H182 Z M230 82 L218 104 H242 Z', null, '#8a6d2f', 4) + adult(x, { x: 92, y: 204, shirt: '#1f2d3d' }),
    teacher: x => room('#eaf4e4') + board() + adult(x, { x: 90, y: 204, shirt: '#8a6d4b' }) + person({ stage: 'teen', g: 'F', x: 290, y: 212, s: .7 }) + person({ stage: 'teen', g: 'M', x: 345, y: 212, s: .7 }),
    code: x => room('#1f2a44', '#3b4764') + R(60, 40, 120, 76, '#0f172a', 8) + P('M76 60 H130 M86 76 H160 M86 92 H140 M76 104 H120', null, '#5ee6a8', 4) + R(215, 50, 110, 66, '#0f172a', 8) + P('M232 100 L252 74 L272 92 L306 64', null, '#7fd1f5', 4) + desk(200, 200) + laptop(225, 160) + adult(x, { x: 160, y: 200, shirt: '#44506b' }),
    engineer: x => office() + C(200, 76, 30, '#f4b400') + C(200, 76, 12, '#e6eef4') + many(8, i => `<rect x="194" y="34" width="12" height="16" fill="#f4b400" transform="rotate(${i * 45} 200 76)"/>`) + desk(200, 200) + adult(x, { x: 120, y: 202, shirt: '#e67e22' }),
    lab: x => room('#eef2fb', '#b7c0d6') + desk(230, 200) + P('M220 110 V132 L204 160 H256 L240 132 V110 Z', '#d9f1ff', '#5b7aa6') + P('M210 150 H250 L256 160 H204 Z', '#57c48a') + C(232, 96, 5, '#57c48a') + C(224, 82, 3, '#57c48a') + adult(x, { x: 130, y: 202, shirt: '#fafafa' }),
    startup: x => room('#fff3e0') + G(290, 84, 1.2, P('M0 -40 Q22 -12 12 30 H-12 Q-22 -12 0 -40 Z', '#eceff1') + C(0, -8, 8, '#5d8fc4') + P('M-12 30 L-22 44 L-8 36 Z M12 30 L22 44 L8 36 Z', '#d9534f') + P('M-6 34 Q0 60 6 34', '#f4b400')) + desk(160, 200) + laptop(180, 160) + adult(x, { x: 110, y: 200, shirt: '#2e8b57' }),
    stage: x => R(0, 0, W, H, '#2a1745') + P('M60 0 L150 190 H30 Z', '#4b2d73') + P('M340 0 L370 190 H250 Z', '#4b2d73') + R(0, 176, W, 44, '#7b4a2e') + adult(x, { x: 200, y: 192, s: 1.15, up: 1, shirt: '#e2647a' }) + star(110, 60, 1.6) + star(300, 80, 1.2) + star(250, 34, .9),
    studio: x => room('#f6f0ff') + R(250, 50, 90, 70, '#fff', 4) + C(275, 74, 12, '#f4b400') + P('M255 115 L292 82 L316 104 L335 90 V115 Z', '#57a773') + P('M262 120 L250 182 M328 120 L342 182', null, '#8d6239', 5) + adult(x, { x: 140, y: 202, shirt: '#9b59b6', extra: P('M24 -30 L44 -52', null, '#8d6239', 4) }),
    athlete: x => sky('#bfe4f7', '#c65f45') + P('M0 196 H400 M0 210 H400', null, '#fff', 2) + adult(x, { x: 190, y: 200, up: 1, shirt: '#e74c3c', pants: '#c0392b' }) + medal(300, 84),
    construction: x => sky('#cfe8f7', '#c9b08a') + P('M90 180 V34 H290 M90 34 L130 180 M200 34 V80', null, '#e6a400', 7) + R(178, 80, 44, 26, '#b5651d', 3) + building(280, 80, 80, '#aab4bf') + adult(x, { x: 170, y: 204, shirt: '#e67e22', extra: P('M-20 -94 Q0 -116 20 -94 Z', '#f4c20d') }),
    factory: x => sky('#d8dde6', '#9aa3ad') + R(80, 100, 220, 80, '#8a6f62') + P('M80 100 L120 76 V100 L160 76 V100 L200 76 V100 Z', '#7a5f52') + R(250, 40, 24, 62, '#a0503c') + C(268, 28, 12, '#fff') + C(286, 16, 9, '#fff') + adult(x, { x: 340, y: 204, shirt: '#3d7ea6' }),
    restaurant: x => room('#fdeede', '#b98a62') + P('M50 30 H350 L330 62 H70 Z', '#d9534f') + R(110, 134, 180, 46, '#a9744f', 6) + E(170, 132, 24, 7, '#fff') + E(235, 132, 24, 7, '#fff') + P('M165 120 Q160 108 170 100 M235 120 Q228 108 240 100', null, '#aaa', 3) + adult(x, { x: 340, y: 204, shirt: '#fafafa', extra: P('M-14 -96 Q-22 -120 0 -116 Q22 -120 14 -96 Z', '#fff') }),
    driver: x => land(x.c) + R(0, 180, W, 40, '#6b7280') + P('M20 200 H90 M140 200 H210 M260 200 H330', null, '#fff', 4) + R(110, 118, 120, 70, '#f4b400', 6) + P('M230 134 H270 L296 166 V188 H230 Z', '#e08e0b') + R(240, 142, 26, 20, '#bfe4f7', 3) + C(145, 190, 15, '#222') + C(265, 190, 15, '#222'),
    wedding: x => sky('#ffe6ee', '#e8d3c0') + P('M90 190 V90 Q200 -10 310 90 V190', null, '#fff', 10) + many(12, i => C(96 + i * 19, 90 - Math.sin(i / 11 * Math.PI) * 62, 8, i % 2 ? '#f7a8c0' : '#fff')) + adult(x, { x: 170, y: 204, shirt: x.g === 'F' ? '#fdfdff' : '#2c3e50' }) + mate(x, { x: 232, y: 204 }) + heart(200, 66, 1.3),
    newborn: x => room('#fde9ef') + windowBox(30, 28) + adult(x, { x: 140, y: 204 }) + mate(x, { x: 280, y: 204 }) + person({ stage: 'baby', x: 210, y: 166, s: 1 }) + heart(210, 66, 1.2),
    love: x => sky('#ffd9c7', '#8cc474') + tree(60, 190, 1.3) + adult(x, { x: 165, y: 202 }) + mate(x, { x: 240, y: 202, shirt: '#57a773' }) + heart(202, 80, 1.4),
    sad: x => R(0, 0, W, H, '#9fb0c4') + cloud(130, 50, 1.6) + cloud(270, 40, 1.4) + many(22, i => P(`M${110 + (i * 29) % 210} ${70 + (i * 17) % 70} l-4 12`, null, '#e8f1fa', 3)) + R(0, 180, W, 40, '#6d7b8c') + me(x, { x: 200, y: 204, mood: 'sad', shirt: '#5d6d7e' }),
    hospital: x => room('#eef7f8', '#b9c9cf') + windowBox(286, 30) + R(52, 36, 56, 56, '#fff', 8) + P('M80 46 V82 M62 64 H98', null, '#d9534f', 11) + bed() + G(112, 140, .9, C(0, 0, 18, SKIN) + P('M-18 -2 Q-12 -24 8 -18 Q18 -12 16 -2 Z', HAIR) + P('M-8 2 H-2 M4 2 H10', null, '#333', 2) + P('M-4 11 Q2 7 8 11', null, '#8a4b3a', 2)) + P('M330 90 V190 M318 90 H342', null, '#7f8c9b', 5) + R(318, 94, 24, 30, '#d9f1ff', 5),
    accident: x => land(x.c) + R(0, 180, W, 40, '#6b7280') + car(130, 190) + car(262, 190, '#2f7fc1') + star(196, 140, 2.6, '#f4b400') + star(196, 140, 1.4, '#e74c3c'),
    money: x => room('#eaf7ee', '#9fc7ac') + many(9, i => coin(60 + (i * 47) % 290, 34 + (i * 31) % 80, 12)) + adult(x, { x: 200, y: 204, up: 1, shirt: '#2e8b57' }),
    loss: x => room('#fbeceb', '#c9a6a0') + P('M250 70 h90 v60 h-90 Z', '#8d5f3d') + P('M262 100 H300', null, '#5a3b25', 4) + many(4, i => coin(250 + i * 30, 150 + i * 8, 9)) + me(x, { x: 140, y: 204, mood: 'sad' }) + P('M330 30 V90 M310 72 L330 94 L350 72', null, '#c0392b', 10),
    lottery: x => R(0, 0, W, H, '#fff4cc') + confetti() + R(110, 62, 180, 86, '#fff', 10) + P('M140 62 V148', null, '#e74c6c', 2) + many(6, i => C(165 + (i % 3) * 36, 90 + Math.floor(i / 3) * 34, 12, ['#f4b400', '#2f7fc1', '#e74c6c'][i % 3])) + R(0, 180, W, 40, '#f3d67a') + me(x, { x: 340, y: 208, up: 1, mood: 'wow' }),
    stockup: x => room('#eaf7ee', '#9fc7ac') + chart(true) + me(x, { x: 350, y: 208, up: 1, s: .8 }),
    stockdown: x => room('#fbeceb', '#c9a6a0') + chart(false) + me(x, { x: 350, y: 208, mood: 'sad', s: .8 }),
    crisis: x => R(0, 0, W, H, '#8f9bb0') + building(40, 54, 90, '#4a566b', '#2d3544') + building(110, 44, 130, '#3f4a5e', '#2d3544') + building(250, 60, 100, '#4a566b', '#2d3544') + R(0, 180, W, 40, '#5b6575') + P('M150 50 L190 90 L215 70 L265 128', null, '#ff6b57', 9) + P('M240 128 H268 V100', null, '#ff6b57', 9),
    war: x => R(0, 0, W, H, '#c4a68f') + C(110, 60, 26, '#8a6a5a') + C(140, 46, 30, '#7c5e50') + C(170, 62, 22, '#8a6a5a') + building(60, 50, 70, '#5e4b42', '#3b2e28') + building(270, 64, 84, '#5e4b42', '#3b2e28') + R(0, 180, W, 40, '#8b735f') + P('M200 180 V110', null, '#eee', 5) + P('M200 112 H244 L232 126 L244 140 H200 Z', '#fff'),
    disaster: x => R(0, 0, W, H, '#7f93a8') + building(180, 50, 110, '#4a566b') + P('M0 130 Q50 90 100 130 T200 130 T300 130 T400 130 V220 H0 Z', '#2f6f9f') + P('M0 160 Q50 130 100 160 T200 160 T300 160 T400 160 V220 H0 Z', '#3f87ba') + P('M310 30 L286 76 H306 L290 116', null, '#ffd34d', 7),
    virus: x => R(0, 0, W, H, '#e6f0ea') + many(5, i => { const cx = 60 + i * 74, cy = 44 + (i % 2) * 34; return many(8, k => `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(k * .785) * 26}" y2="${cy + Math.sin(k * .785) * 26}" stroke="#6aa06a" stroke-width="4"/>`) + C(cx, cy, 17, '#7fbf7f'); }) + R(0, 180, W, 40, '#b7c9bd') + me(x, { x: 200, y: 206, extra: R(-11, -76, 22, 13, '#9fd3f0', 4) }),
    tech: x => R(0, 0, W, H, '#17233f') + P('M40 40 H120 V90 H200 M360 30 H300 V100 H260 M60 160 H130 V130', null, '#3fd0c9', 3) + many(6, i => C([40, 200, 360, 260, 60, 130][i], [40, 90, 30, 100, 160, 130][i], 6, '#3fd0c9')) + R(176, 44, 70, 118, '#0b1222', 12) + R(182, 54, 58, 92, '#7fd1f5', 6) + C(211, 154, 4, '#888') + star(130, 60, 1),
    news: x => room('#e9eef3', '#b9c3cc') + R(110, 36, 180, 126, '#fff', 8) + R(124, 50, 152, 18, '#34495e', 3) + R(124, 78, 70, 50, '#9fc5e8', 3) + P('M206 84 H276 M206 98 H276 M206 112 H260 M124 140 H276 M124 150 H240', null, '#8a96a3', 4),
    olympics: x => sky('#bfe4f7', '#c65f45') + [['#2f7fc1', 130, 52], ['#222', 200, 52], ['#d9534f', 270, 52], ['#f4b400', 165, 82], ['#2e8b57', 235, 82]].map(r => `<circle cx="${r[1]}" cy="${r[2]}" r="31" fill="none" stroke="${r[0]}" stroke-width="7"/>`).join('') + me(x, { x: 90, y: 204, up: 1 }) + person({ stage: 'adult', g: 'M', x: 310, y: 204, up: 1, shirt: '#2e8b57' }),
    worldcup: x => sky('#bfe4f7', '#4f9d52') + P('M40 180 V90 H360 V180', null, '#fff', 6) + P('M0 200 H400', null, '#fff', 2) + C(250, 120, 22, '#fff') + P('M250 108 l11 8 -4 13 h-14 l-4 -13 Z', '#222') + me(x, { x: 140, y: 206, up: 1 }) + confetti(),
    medal: x => R(0, 0, W, H, '#fff4cc') + confetti() + R(150, 160, 100, 60, '#d9a441') + R(52, 184, 98, 36, '#c9ced4') + R(250, 194, 98, 26, '#c48a5a') + adult(x, { x: 200, y: 160, up: 1 }) + medal(200, 118),
    promotion: x => office() + many(4, i => R(230 + i * 34, 150 - i * 28, 30, 32 + i * 28, '#2e8b57', 3)) + P('M225 110 L345 36 M320 34 H348 V62', null, '#f4b400', 8) + adult(x, { x: 140, y: 204, up: 1, shirt: '#2c3e50' }),
    migrate: x => sky('#bfe4f7', '#8cc474') + plane(210, 70, 1.3) + me(x, { x: 110, y: 204 }) + R(142, 170, 34, 32, '#b5651d', 5) + P('M150 170 V160 H168 V170', null, '#8a4b13', 4),
    travel: x => sky('#aee0f7', '#f1d7a0') + E(280, 196, 130, 22, '#3f9fc8') + C(330, 46, 24, '#ffd34d') + P('M110 190 Q120 130 104 90', null, '#8d6239', 8) + P('M104 90 Q70 70 50 96 M104 90 Q100 56 66 56 M104 90 Q130 60 160 74 M104 90 Q140 90 150 118', null, '#3f8f4a', 9) + me(x, { x: 200, y: 206, up: 1 }),
    pet: x => sky() + tree(70, 190, 1.2) + me(x, { x: 165, y: 204 }) + G(270, 196, 1, E(0, -18, 30, 17, '#c98a4b') + C(26, -34, 16, '#c98a4b') + E(16, -44, 6, 11, '#8a5a2b') + E(37, -44, 6, 11, '#8a5a2b') + C(30, -36, 2.5, '#222') + C(41, -30, 3, '#222') + R(-20, -8, 7, 12, '#c98a4b', 3) + R(10, -8, 7, 12, '#c98a4b', 3) + P('M-28 -22 Q-44 -34 -38 -46', null, '#c98a4b', 6)) + heart(230, 110, .9),
    party: x => room('#fff0f5') + confetti() + R(150, 140, 100, 40, '#f7d9a8', 6) + R(160, 122, 80, 20, '#fff', 5) + many(4, i => R(172 + i * 18, 106, 5, 18, '#e74c6c') + E(174.5 + i * 18, 102, 4, 6, '#ffb703')) + adult(x, { x: 90, y: 204, up: 1 }) + person({ stage: 'adult', g: 'F', x: 320, y: 204, shirt: '#9b59b6' }),
    gift: x => room('#f7efe1') + me(x, { x: 140, y: 204 }) + person({ stage: 'elder', g: 'F', x: 268, y: 204, shirt: '#8a6d9b' }) + R(184, 132, 40, 34, '#e74c6c', 4) + P('M204 132 V166 M184 146 H224 M204 132 Q184 112 192 132 M204 132 Q224 112 216 132', null, '#ffd34d', 5),
    friend: x => room('#eef3fb') + adult(x, { x: 140, y: 204 }) + person({ stage: 'adult', g: 'M', x: 262, y: 204, shirt: '#8a6d4b' }) + R(170, 34, 130, 52, '#fff', 20) + P('M250 84 L262 102 L268 80 Z', '#fff') + coin(205, 60, 13) + coin(235, 60, 13) + coin(265, 60, 13),
    volunteer: x => sky() + tree(340) + me(x, { x: 150, y: 204, shirt: '#f4b400' }) + person({ stage: 'adult', g: 'F', x: 230, y: 204, shirt: '#f4b400' }) + heart(190, 74, 1.6),
    cheer: x => room('#1f3556', '#33466b') + R(100, 26, 200, 108, '#0b1222', 10) + R(110, 36, 180, 88, '#4f9d52', 4) + C(200, 80, 14, '#fff') + me(x, { x: 130, y: 214, up: 1 }) + person({ stage: 'adult', g: 'M', x: 270, y: 214, up: 1, shirt: '#d9534f' }),
    meeting: x => room('#eef0f6', '#aab0c4') + R(110, 26, 180, 84, '#fff', 6) + P('M130 90 L170 68 L205 78 L262 44', null, '#2f7fc1', 5) + person({ g: 'M', stage: 'adult', x: 70, y: 206, shirt: '#8a6d4b' }) + person({ g: 'F', stage: 'adult', x: 332, y: 206, shirt: '#57a773' }) + adult(x, { x: 205, y: 200, shirt: '#2c3e50' }) + R(120, 162, 170, 12, '#a9744f', 5) + R(140, 174, 10, 34, '#8d5f3d') + R(260, 174, 10, 34, '#8d5f3d'),
    commute: x => land(x.c) + R(0, 180, W, 40, '#6b7280') + A('drive', R(60, 118, 190, 64, '#3fa66a', 12) + many(4, i => R(74 + i * 42, 128, 32, 24, '#d9f1ff', 4)) + C(100, 184, 13, '#222') + C(212, 184, 13, '#222')) + adult(x, { x: 330, y: 208, extra: R(20, -34, 16, 14, '#6d4a2c', 3) }),
    evening: x => room('#e9d8c4', '#a98a6a') + windowBox(40, 28, '#2b3f66') + P('M300 0 V40', null, '#666', 3) + P('M278 58 Q300 26 322 58 Z', '#f4b400') + person({ g: x.g === 'F' ? 'M' : 'F', stage: 'adult', x: 120, y: 204 }) + adult(x, { x: 290, y: 204 }) + R(150, 156, 110, 12, '#8d5f3d', 4) + R(160, 168, 8, 38, '#6d4a2c') + R(242, 168, 8, 38, '#6d4a2c') + E(180, 154, 18, 6, '#fff') + E(232, 154, 18, 6, '#fff') + A('float', P('M178 144 q-6 -8 2 -14 M232 144 q-6 -8 2 -14', null, '#fff', 3)),
    playground: x => sky() + tree(48, 186, 1.3) + P('M270 180 V90 H360 V180 M270 90 L360 90', null, '#d9534f', 7) + P('M295 92 V148 M325 92 V148', null, '#555', 3) + R(288, 146, 44, 8, '#8d6239', 3) + person({ g: x.g, stage: x.stage === 'teen' ? 'teen' : 'child', x: 150, y: 204, up: 1 }) + person({ g: x.g === 'F' ? 'M' : 'F', stage: x.stage === 'teen' ? 'teen' : 'child', x: 220, y: 204, shirt: '#f4b400' }) + A('float', C(186, 90, 14, '#e74c3c')),
    exam: x => room('#eef1ea') + board() + C(340, 48, 24, '#fff') + P('M340 48 V32 M340 48 H354', null, '#333', 3) + many(3, i => desk(90 + i * 110, 206)) + person({ g: 'M', stage: x.stage === 'child' ? 'child' : 'teen', x: 90, y: 192, s: .95 }) + me(x, { x: 200, y: 192 }) + person({ g: 'F', stage: x.stage === 'child' ? 'child' : 'teen', x: 310, y: 192, s: .95 }),
    shop: x => sky() + tree(48, 186, 1.1) + R(90, 74, 220, 108, '#f7ead0', 6) + R(90, 56, 220, 34, '#2f5d50', 6) + `<text x="200" y="79" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">${x.name || 'OPEN'}</text>` + P('M90 90 H310 L298 112 H102 Z', '#d9534f') + R(108, 122, 78, 46, '#bfe4f7', 4) + R(214, 118, 40, 64, '#8d6239', 3) + adult(x, { x: 330, y: 204, up: 1, shirt: '#2e8b57' }),
    write: x => room('#fff6dc') + R(100, 40, 150, 130, '#fff', 10) + P('M122 72 H228 M122 98 H228 M122 124 H190', null, '#b9c3cc', 6) + P('M214 150 L292 62', null, '#f4b400', 18) + P('M214 150 L206 166 L224 160 Z', '#3b2a22') + P('M286 68 L298 55', null, '#e74c6c', 18) + me(x, { x: 335, y: 208, s: .9 }),
    checkup: x => room('#eef7f8', '#b9c9cf') + R(230, 40, 120, 90, '#fff', 8) + P('M242 90 H265 L276 62 L292 112 L304 90 H338', null, '#d9534f', 4) + me(x, { x: 120, y: 204 }) + person({ stage: 'adult', g: 'F', x: 200, y: 204, shirt: '#fafafa' }),
    home: x => sky('#bfe4f7', '#8cc474') + R(130, 100, 140, 80, '#f4ecdc') + P('M115 104 L200 46 L285 104 Z', '#c0605a') + R(184, 132, 32, 48, '#8d6239', 3) + R(142, 118, 28, 26, '#bfe4f7', 3) + R(230, 118, 28, 26, '#bfe4f7', 3) + tree(75) + tree(330, 186, 1.2),
    retire: x => sky('#ffd9a8', '#8cc474') + C(300, 120, 40, '#ff9f5a') + tree(60, 190, 1.4) + R(150, 176, 110, 10, '#8d6239', 3) + R(158, 186, 8, 18, '#6d4a2c') + R(244, 186, 8, 18, '#6d4a2c') + person({ g: x.g, stage: 'elder', x: 200, y: 204, sit: 1 }),
    death: x => night() + C(320, 50, 24, '#f4f1d0') + E(200, 200, 150, 26, '#22344f') + R(170, 120, 60, 72, '#aab4c0', 28) + P('M200 136 V166 M188 146 H212', null, '#6b7785', 5) + many(6, i => C(140 + i * 25, 192 - (i % 2) * 6, 6, ['#e74c6c', '#ffd34d', '#fff'][i % 3])) + star(120, 90, 1.2) + star(250, 56, .8),
    win: x => R(0, 0, W, H, '#fff1c2') + confetti() + P('M160 56 H240 V88 Q240 126 200 130 Q160 126 160 88 Z', '#f4b400') + P('M160 70 Q132 68 138 90 Q144 106 166 104 M240 70 Q268 68 262 90 Q256 106 234 104', null, '#f4b400', 8) + R(190, 128, 20, 24, '#d99a00') + R(168, 150, 64, 14, '#8d6239', 3) + star(200, 90, 1.6, '#fff') + R(0, 182, W, 38, '#e8c96a') + adult(x, { x: 75, y: 208, up: 1 }) + person({ stage: 'adult', g: x.g === 'F' ? 'M' : 'F', x: 325, y: 208, up: 1 }),
  };

  // 직업 id → 장면
  const JOB = { doctor: 'doctor', lawyer: 'lawyer', professor: 'teacher', accountant: 'job', developer: 'code', engineer: 'engineer', researcher: 'lab', dataai: 'code', civil: 'job', banker: 'job', trader: 'stockup', manager: 'job', founder: 'startup', entertainer: 'stage', creator: 'studio', athlete: 'athlete', craftsman: 'construction', factory: 'factory', restaurant: 'restaurant', driver: 'driver' };

  // 문구(한국어·영어) → 장면. 위에서부터 먼저 맞는 것을 쓴다. [정규식, 장면, 중요도]
  const RULES = [
    [/🌱|You were born/i, 'birth', 90],
    [/암 진단|cancer/i, 'hospital', 86],
    [/사업이 망|business (failed|went under|collapsed)/i, 'loss', 80],
    [/💍|결혼했|married/i, 'wedding', 90],
    [/👶|아이가 태어|baby|child was born/i, 'newborn', 85],
    [/태어났다|was born/i, 'newborn', 84],
    [/💔|인연을 만나지|didn.t meet/i, 'sad', 60],
    [/✈.*(이민|Emigrat)|이민/i, 'migrate', 85],
    [/🏅|메달을 땄|medal/i, 'medal', 85],
    [/🎊|당첨|jackpot/i, 'lottery', 88],
    [/복권|🎟|lottery|ticket/i, 'lottery', 50],
    [/교통사고|car accident|traffic accident/i, 'accident', 75],
    [/🏥|🛌|🩹|치료|요양|입원|다치셨|다쳤|앓았|부상|골절|부러져|허리|식중독|독감|hurt|injur|sick|\bflu\b|hospital|treatment/i, 'hospital', 70],
    [/검진|🩺|check-?up/i, 'checkup', 55],
    [/⬆|승진|promot/i, 'promotion', 70],
    [/🌅|은퇴|retire/i, 'retire', 70],
    [/🎓|대학|전공|university|major|college/i, 'university', 72],
    [/초등학교|elementary|primary school/i, 'elementary', 58],
    [/중학교|middle school/i, 'middle', 58],
    [/고등학교|입시|high school/i, 'study', 58],
    [/사업을 시작|🚀|창업|startup|own business|founded/i, 'startup', 74],
    [/올림픽|Olympic/i, 'olympics', 45],
    [/월드컵|World Cup/i, 'worldcup', 45],
    [/국가대표|national team|🎖|🎽/i, 'athlete', 74],
    [/코로나|팬데믹|감염|전염|COVID|pandemic|SARS|MERS|influenza/i, 'virus', 55],
    [/전쟁|침공|테러|9\/11|\bwar\b|invasion|attack/i, 'war', 55],
    [/지진|쓰나미|태풍|홍수|원전|참사|earthquake|tsunami|hurricane|flood|disaster/i, 'disaster', 55],
    [/위기|침체|폭락|붕괴|파산|불황|디폴트|crisis|recession|crash|collapse|shock|쇼크/i, 'crisis', 55],
    [/인터넷|스마트폰|AI\b|닷컴|비트코인|암호화|반도체|internet|smartphone|bitcoin|crypto|dot-?com|\bchips?\b/i, 'tech', 52],
    [/사기였다|돌려받지 못|scam|never paid back/i, 'loss', 65],
    [/돌려받았|월급이 올|용돈을 벌|🧰|paid back|raise|side job/i, 'money', 50],
    [/부업|side (job|gig)/i, 'money', 50],
    [/📈|주식이.*올|stocks? (rose|up)/i, 'stockup', 48],
    [/📉|주식이.*떨|stocks? (fell|down)|사업에 실패/i, 'stockdown', 48],
    [/주식|투자를 할|투자할|invest|stock/i, 'stockup', 40],
    [/반려|🐶|\bpet\b/i, 'pet', 55],
    [/여행|trip|travel/i, 'travel', 55],
    [/경조사|축의|🎉|💌|celebrat|wedding invitation/i, 'party', 45],
    [/용돈|🎁|allowance|gift/i, 'gift', 45],
    [/친구.*(투자|돈)|friend.*(invest|money)/i, 'friend', 55],
    [/자원봉사|🙌|volunteer/i, 'volunteer', 45],
    [/📺|함께 응원|응원했|cheer/i, 'cheer', 45],
    [/🏟|경기장|stadium/i, 'worldcup', 45],
    [/부모|형제|동생|언니|오빠|누나|family|parent|sibling|brother|sister|👪/i, 'family', 35],
    [/결혼|marriage|marry/i, 'love', 45],
    [/아이|자녀|child|kids/i, 'newborn', 45],
    [/학원|독학|공부|수강|course|study|learn/i, 'study', 40],
    [/집에서|쉰다|쉬었|\brest|home/i, 'home', 30],
    [/📰/, 'news', 25],
    [/💼|취업|직장|직업|이직|경력|career|job|work/i, 'job', 40],
  ];
  function pick(text) {
    if (/^✨/.test(String(text))) return null; // 새 인생 단계 알림은 나이에 맞는 기본 장면을 쓴다
    for (const [re, key, pri] of RULES) if (re.test(String(text))) return { key, pri };
    return null;
  }

  function scene(key, ctx, label) {
    ctx = Object.assign({ g: 'M', stage: 'adult', c: 'KR' }, ctx);
    const fn = S[key] || S.life;
    SE = ((ctx.v === undefined ? 1 : ctx.v) % 4 + 4) % 4;
    return `<svg class="art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${String(label || '').replace(/[<>&"]/g, '')}">${fn(ctx)}</svg>`;
  }
  window.ART = { scene, pick, JOB, keys: Object.keys(S) };
})();
