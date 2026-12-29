// 클라우드 저장(Supabase + 구글 로그인)
// config.js의 SUPABASE_URL / SUPABASE_ANON_KEY가 비어 있으면 자동으로 꺼지고 브라우저 로컬 저장만 사용한다.
(function () {
  const cfg = window.EARTH_CONFIG || {};
  const enabled = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  const C = { enabled, user: null, client: null, status: enabled ? 'out' : 'off', onChange() {}, onAuth() {} };
  let timer = null, pending = null;

  const setStatus = s => { C.status = s; C.onChange(s); };

  let initing = null; // 로그인 버튼을 준비 전에 눌러도 클라이언트를 한 번만 만든다
  C.init = function () { return initing || (initing = start().then(u => { if (!C.client) initing = null; return u; })); };
  async function start() {
    if (!enabled) { setStatus('off'); return null; }
    try {
      if (!window.supabase) {
        await new Promise((res, rej) => {
          const s = document.createElement('script');
          s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
          s.onload = res; s.onerror = rej; document.head.appendChild(s);
        });
      }
      C.client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      });
      const { data } = await C.client.auth.getSession();
      C.user = data.session ? data.session.user : null;
      C.client.auth.onAuthStateChange((_e, sess) => {
        const had = !!C.user; C.user = sess ? sess.user : null;
        setStatus(C.user ? 'in' : 'out');
        if (!!C.user !== had) C.onAuth(C.user);
      });
      setStatus(C.user ? 'in' : 'out');
      return C.user;
    } catch (e) { setStatus('error'); return null; }
  }

  C.signIn = async () => {
    if (!C.client) await C.init();
    if (!C.client) return; // 연결 실패: 상태 표시는 'error'
    return C.client.auth.signInWithOAuth({
      provider: 'google', options: { redirectTo: location.origin + location.pathname },
    });
  };
  C.signOut = async () => { await flush(); await C.client.auth.signOut(); };

  // 서버에 저장된 내 데이터 한 건 읽기
  C.pull = async function () {
    if (!C.user) return null;
    const { data, error } = await C.client.from('saves').select('meta,life,updated_ms').eq('user_id', C.user.id).maybeSingle();
    if (error) { setStatus('error'); return undefined; } // undefined = 읽기 오류, null = 저장된 기록 없음
    return data;
  };

  // 저장 요청 (연속 저장은 묶어서 1.5초 뒤 한 번만 전송)
  C.push = function (meta, life) {
    if (!C.user) return;
    pending = { meta, life };
    clearTimeout(timer); timer = setTimeout(flush, 1500);
  };
  async function flush() {
    if (!C.user || !pending) return;
    const p = pending; pending = null; setStatus('saving');
    const { error } = await C.client.from('saves').upsert({
      user_id: C.user.id, meta: p.meta, life: p.life,
      updated_ms: Math.max(p.meta && p.meta.ts || 0, p.life && p.life.ts || 0, 1),
      updated_at: new Date().toISOString(),
    });
    setStatus(error ? 'error' : 'in');
  }
  // 실시간 접속자(presence)와 같은 직업 응원(broadcast). 개인 식별 정보는 보내지 않는다.
  C.joinLobby = function (info, onSync, onCheer) {
    if (!C.client || C.ch) return;
    const key = Math.random().toString(36).slice(2, 10);
    const ch = C.client.channel('lobby', { config: { presence: { key }, broadcast: { self: false } } });
    ch.on('presence', { event: 'sync' }, () => {
      const list = Object.values(ch.presenceState()).map(a => a[0]).filter(Boolean);
      onSync(list, key);
    });
    ch.on('broadcast', { event: 'cheer' }, m => onCheer(m && m.payload));
    ch.subscribe(st => { if (st === 'SUBSCRIBED') ch.track(info()); });
    C.ch = ch;
    C.updatePresence = () => { try { ch.track(info()); } catch (e) {} };
    C.sendCheer = pl => { try { ch.send({ type: 'broadcast', event: 'cheer', payload: pl }); } catch (e) {} };
  };
  // ===== 관리자 전용 접속자 확인 =====
  // 서버 RLS(docs/supabase/admin_presence.sql)가 권한을 강제한다. 여기서는 내 행을 기록하고, 관리자일 때만 목록을 읽는다.
  C.isAdmin = false;
  C.checkAdmin = async function () {
    C.isAdmin = false;
    if (!C.client || !C.user) return false;
    try {
      const { data, error } = await C.client.from('admins').select('user_id').eq('user_id', C.user.id).maybeSingle();
      C.isAdmin = !error && !!data;
    } catch (e) {}
    return C.isAdmin;
  };
  C.beat = async function (info) { // 로그인한 사용자만, 자기 행 1건
    if (!C.client || !C.user) return;
    try {
      await C.client.from('presence_log').upsert({
        user_id: C.user.id, country: info.c || null, job: info.j || null,
        age: info.a == null ? null : info.a, seen: new Date().toISOString(),
      });
    } catch (e) {}
  };
  C.listOnline = async function (minutes) {
    if (!C.isAdmin) return null;
    const since = new Date(Date.now() - (minutes || 3) * 60000).toISOString();
    const { data, error } = await C.client.from('presence_log').select('email,country,job,age,seen').gte('seen', since).order('seen', { ascending: false });
    return error ? null : data;
  };
  C.flushNow = flush;
  window.addEventListener('pagehide', () => { flush(); });
  window.Cloud = C;
})();
