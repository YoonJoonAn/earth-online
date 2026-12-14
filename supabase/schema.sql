-- 지구온라인 유저별 저장 테이블
-- Supabase 대시보드 > SQL Editor에서 한 번 실행하세요.

create table if not exists public.saves (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  meta       jsonb  not null default '{}'::jsonb,  -- 환생 포인트, 특성, 도감, 기록
  life       jsonb,                                  -- 진행 중인 인생 (없으면 null)
  updated_ms bigint not null default 0,              -- 클라이언트 기준 마지막 저장 시각(ms), 충돌 판단용
  updated_at timestamptz not null default now()
);

alter table public.saves enable row level security;

-- 프로젝트 생성 시 "새 테이블에 API 접근 자동 허용"을 껐더라도 동작하도록 권한을 직접 부여한다.
-- (로그인한 유저만 사용. 비로그인 anon에는 권한을 주지 않는다. 행 접근은 아래 RLS 정책이 제한한다.)
grant usage on schema public to authenticated;
grant select, insert, update on public.saves to authenticated;

-- 각 유저는 자기 행만 읽고 쓸 수 있다.
drop policy if exists "saves_select_own" on public.saves;
drop policy if exists "saves_insert_own" on public.saves;
drop policy if exists "saves_update_own" on public.saves;

create policy "saves_select_own" on public.saves for select using (auth.uid() = user_id);
create policy "saves_insert_own" on public.saves for insert with check (auth.uid() = user_id);
create policy "saves_update_own" on public.saves for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
