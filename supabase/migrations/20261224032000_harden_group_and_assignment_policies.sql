-- Harden group membership policies and student assignment updates.
-- Helper functions are isolated in a non-exposed schema and only return
-- membership/ownership booleans for the authenticated caller.

create schema if not exists private authorization postgres;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_group_member(target_group uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    exists (
      select 1 from public.study_groups g
      where g.id = target_group and g.owner_id = (select auth.uid())
    )
    or exists (
      select 1 from public.study_group_members m
      where m.group_id = target_group and m.user_id = (select auth.uid())
    );
$$;

create or replace function private.is_group_owner(target_group uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.study_groups g
    where g.id = target_group
      and g.owner_id = (select auth.uid())
  );
$$;

revoke all on function private.is_group_member(uuid) from public, anon;
revoke all on function private.is_group_owner(uuid) from public, anon;
grant execute on function private.is_group_member(uuid) to authenticated;
grant execute on function private.is_group_owner(uuid) to authenticated;

drop policy if exists "Members view groups" on public.study_groups;
create policy "Members view groups"
on public.study_groups for select to authenticated
using (private.is_group_member(id));

drop policy if exists "Members view group membership" on public.study_group_members;
create policy "Members view group membership"
on public.study_group_members for select to authenticated
using ((select auth.uid()) = user_id or private.is_group_owner(group_id));

drop policy if exists "Owners add group members" on public.study_group_members;
create policy "Owners add group members"
on public.study_group_members for insert to authenticated
with check (private.is_group_owner(group_id));

drop policy if exists "Owners remove group members" on public.study_group_members;
create policy "Owners remove group members"
on public.study_group_members for delete to authenticated
using (private.is_group_owner(group_id) or (select auth.uid()) = user_id);

drop policy if exists "Group members view challenges" on public.group_challenges;
create policy "Group members view challenges"
on public.group_challenges for select to authenticated
using (private.is_group_member(group_id));

drop policy if exists "Group owners manage challenges" on public.group_challenges;
create policy "Group owners manage challenges"
on public.group_challenges for all to authenticated
using ((select auth.uid()) = created_by and private.is_group_owner(group_id))
with check ((select auth.uid()) = created_by and private.is_group_owner(group_id));

drop policy if exists "Users manage own challenge progress" on public.challenge_progress;
create policy "Users manage own challenge progress"
on public.challenge_progress for all to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.group_challenges c
    where c.id = challenge_progress.challenge_id
      and private.is_group_member(c.group_id)
  )
);

create or replace function private.guard_student_assignment_updates()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if (select auth.uid()) = old.student_id
     and (select auth.uid()) is distinct from old.teacher_id then
    if (to_jsonb(new) - 'status') is distinct from (to_jsonb(old) - 'status') then
      raise exception 'Students may only update assignment status';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists guard_student_assignment_updates on public.hifz_assignments;
create trigger guard_student_assignment_updates
before update on public.hifz_assignments
for each row execute function private.guard_student_assignment_updates();
