-- Pinby: one row per user with their places, history and inbox (JSON).
create table if not exists public.user_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint user_state_size check (pg_column_size(data) < 2000000)
);

alter table public.user_state enable row level security;

drop policy if exists "own row select" on public.user_state;
drop policy if exists "own row insert" on public.user_state;
drop policy if exists "own row update" on public.user_state;
drop policy if exists "own row delete" on public.user_state;
create policy "own row select" on public.user_state for select to authenticated using ((select auth.uid()) = user_id);
create policy "own row insert" on public.user_state for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own row update" on public.user_state for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own row delete" on public.user_state for delete to authenticated using ((select auth.uid()) = user_id);

-- Lets a signed-in user delete their own account and all their data.
create or replace function public.delete_me() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end; $$;
revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
