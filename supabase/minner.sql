-- Run once on a dedicated project. Only the administrator provisions members.
create schema if not exists minner_private;
revoke all on schema minner_private from public, anon, authenticated;
grant usage on schema minner_private to authenticated;

create table minner_private.members (
  slot smallint primary key check (slot in (1, 2)),
  email text not null unique check (email = lower(email))
);
alter table minner_private.members enable row level security;
revoke all on minner_private.members from public, anon, authenticated;

-- Only these two preconfigured slots can be assigned, once. Deleting a user
-- or changing their email must not transfer access to another account.
alter table minner_private.members add column user_id uuid unique;
create function minner_private.assign_member() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update minner_private.members set user_id = new.id
    where email = lower(new.email) and user_id is null;
  if not found then
    raise exception 'Registration is closed';
  end if;
  return new;
end;
$$;
revoke all on function minner_private.assign_member() from public, anon, authenticated;
create trigger assign_minner_member after insert on auth.users
  for each row execute function minner_private.assign_member();

update minner_private.members m set user_id = u.id
  from auth.users u where m.user_id is null and m.email = lower(u.email) and u.email_confirmed_at is not null;

-- Check the verified address and a live session. Never trust user metadata.
create function minner_private.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u
    join auth.sessions s on s.user_id = u.id
    join minner_private.members m on m.user_id = u.id and m.email = lower(u.email)
    where u.id = (select auth.uid())
      and s.id = ((select auth.jwt()) ->> 'session_id')::uuid
      and u.email_confirmed_at is not null
      and u.deleted_at is null
      and (s.not_after is null or s.not_after > now())
  );
$$;
revoke all on function minner_private.is_member() from public, anon;
grant execute on function minner_private.is_member() to authenticated;

create table public.minner_content (
  id smallint primary key check (id = 1),
  reasons text[] not null,
  sky jsonb,
  playlist text[] check (cardinality(playlist) = 4),
  help text[] not null check (cardinality(help) = 4)
);
alter table public.minner_content enable row level security;
revoke all on public.minner_content from public, anon, authenticated;
grant select on public.minner_content to authenticated;
create policy read_memories on public.minner_content for select to authenticated
  using ((select minner_private.is_member()));
create policy read_memory_files on storage.objects for select to authenticated
  using (bucket_id = 'minner-private' and (select minner_private.is_member()));
create policy read_minner_collection on storage.objects for select to authenticated
  using (bucket_id = 'minner-collection' and (select minner_private.is_member()));
