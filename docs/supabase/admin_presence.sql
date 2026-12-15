-- 관리자 전용 접속자 확인 (Supabase 대시보드 > SQL Editor 에서 한 번 실행)
-- 보안은 이 RLS 정책이 서버에서 강제한다. 화면의 관리자 버튼은 편의일 뿐이며,
-- 관리자가 아닌 계정은 접속 기록을 읽을 수 없다(조회 시 0건).

-- 1) 관리자 목록: 본인 행만 읽을 수 있고, 클라이언트에서는 추가/수정/삭제할 수 없다
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
drop policy if exists "admins self read" on public.admins;
create policy "admins self read" on public.admins for select using (auth.uid() = user_id);

-- 2) 접속 기록: 로그인한 사용자가 1분마다 자기 행만 갱신한다 (이메일은 로그인 토큰에서 서버가 채움)
create table if not exists public.presence_log (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email   text default (auth.jwt() ->> 'email'),
  country text,
  job     text,
  age     int,
  seen    timestamptz not null default now()
);
alter table public.presence_log enable row level security;

drop policy if exists "presence insert own" on public.presence_log;
create policy "presence insert own" on public.presence_log for insert with check (auth.uid() = user_id);
drop policy if exists "presence update own" on public.presence_log;
create policy "presence update own" on public.presence_log for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "presence delete own" on public.presence_log;
create policy "presence delete own" on public.presence_log for delete using (auth.uid() = user_id);
-- 읽기는 관리자만
drop policy if exists "presence admin read" on public.presence_log;
create policy "presence admin read" on public.presence_log for select
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- 3) 테이블 접근 권한(GRANT): 최근 Supabase는 새 테이블에 로그인 사용자 권한을 자동 부여하지 않아 없으면 403이 난다.
--    누가 어떤 행을 읽고 쓰는지는 위 RLS 정책이 계속 서버에서 강제한다.
grant usage on schema public to authenticated;
grant select on public.admins to authenticated;
grant select, insert, update, delete on public.presence_log to authenticated;

-- 4) 관리자 등록: 아래 이메일을 본인 구글 계정으로 바꿔 한 번만 실행 (코드/저장소에는 이메일을 남기지 않는다)
-- insert into public.admins (user_id) select id from auth.users where email = '관리자@example.com' on conflict do nothing;
