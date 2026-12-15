// 클라우드 저장(Supabase + 구글 로그인)
// config.js의 SUPABASE_URL / SUPABASE_ANON_KEY가 비어 있으면 자동으로 꺼지고 브라우저 로컬 저장만 사용한다.
(function () {
  const cfg = window.EARTH_CONFIG || {};
  const enabled = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  const C = { enabled, user: null, client: null, status: enabled ? 'out' : 'off', onChange() {}, onAuth() {} };
  let timer = null, pending = null;

  const setStatus = s => { C.status = s; C.onChange(s); };

  C.init = async function () {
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
  };

  C.signIn = () => C.client.auth.signInWithOAuth({
    provider: 'google', options: { redirectTo: location.origin + location.pathname },
  });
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
  C.flushNow = flush;
  window.addEventListener('pagehide', () => { flush(); });
  window.Cloud = C;
})();
