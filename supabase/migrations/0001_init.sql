-- DepositProof database. Run once in the Supabase SQL editor.

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 60),
  address text not null check (char_length(address) between 1 and 250),
  move_in_date date not null,
  deposit_amount numeric(12, 2) check (deposit_amount >= 0),
  created_at timestamptz not null default now()
);

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  position int not null default 0,
  unique (property_id, name)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  type text not null check (type in ('move_in', 'move_out')),
  share_token_hash text unique check (share_token_hash ~ '^[0-9a-f]{64}$'),
  locked_at timestamptz,
  created_at timestamptz not null default now(),
  unique (property_id, type)
);

create table public.entries (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  room_id uuid not null references public.rooms (id) on delete cascade,
  previous_entry_id uuid references public.entries (id) on delete set null,
  photo_path text not null unique,
  tag text not null check (tag in ('Scratch', 'Crack', 'Stain', 'Broken', 'Damp', 'Missing', 'Working fine', 'Other')),
  note text not null default '' check (char_length(note) <= 300),
  created_at timestamptz not null default now()
);

create table public.responses (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null unique references public.entries (id) on delete cascade,
  reviewer_name text not null check (char_length(reviewer_name) between 1 and 60),
  status text not null check (status in ('agree', 'dispute')),
  comment text not null default '' check (char_length(comment) <= 300),
  created_at timestamptz not null default now()
);

create index on public.properties (owner_id);
create index on public.entries (report_id);
create index on public.entries (room_id);
create index on public.entries (previous_entry_id);

-- Ownership helpers
create function public.owns_property(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.properties where id = p and owner_id = auth.uid());
$$;

create function public.owns_report(r uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.reports where id = r and public.owns_property(property_id));
$$;

create function public.room_is_locked(r uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.entries e join public.reports rp on rp.id = e.report_id
    where e.room_id = r and rp.locked_at is not null
  );
$$;

create function public.is_photo_locked(path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.entries e join public.reports rp on rp.id = e.report_id
    where e.photo_path = path and rp.locked_at is not null
  );
$$;

-- A new entry must sit in an open report, with a room and earlier photo from the same home
create function public.entry_is_valid(p_report uuid, p_room uuid, p_previous uuid, p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.reports rp
    join public.rooms rm on rm.property_id = rp.property_id and rm.id = p_room
    where rp.id = p_report
      and rp.locked_at is null
      and public.owns_property(rp.property_id)
      and p_path like auth.uid()::text || '/' || rp.property_id::text || '/%'
      and (
        p_previous is null
        or (rp.type = 'move_out' and exists (
          select 1 from public.entries pe join public.reports pr on pr.id = pe.report_id
          where pe.id = p_previous and pr.property_id = rp.property_id
            and pr.type = 'move_in' and pe.room_id = p_room
        ))
      )
  );
$$;

create function public.can_start_move_out(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.reports where property_id = p and type = 'move_in' and locked_at is not null
  );
$$;

-- At most 40 photos in a report
create function public.limit_entries() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.reports where id = new.report_id for update;
  if (select count(*) from public.entries where report_id = new.report_id) >= 40 then
    raise exception 'A report can hold at most 40 photos';
  end if;
  return new;
end;
$$;
create trigger limit_entries before insert on public.entries
  for each row execute function public.limit_entries();

-- Sharing locks the report. Calling it again replaces the link.
create function public.share_report(p_report uuid, p_token_hash text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.owns_report(p_report) then
    raise exception 'Report not found';
  end if;
  if not exists (select 1 from public.entries where report_id = p_report) then
    raise exception 'Add at least one photo before sharing';
  end if;
  update public.reports
  set share_token_hash = p_token_hash, locked_at = coalesce(locked_at, now())
  where id = p_report;
end;
$$;

create function public.revoke_share(p_report uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.owns_report(p_report) then
    raise exception 'Report not found';
  end if;
  update public.reports set share_token_hash = null where id = p_report;
end;
$$;

revoke execute on function public.share_report(uuid, text), public.revoke_share(uuid) from public, anon;
grant execute on function public.share_report(uuid, text), public.revoke_share(uuid) to authenticated;

-- Permissions: only what the app needs. Visitors without an account get nothing.
revoke all on public.properties, public.rooms, public.reports, public.entries, public.responses from anon, authenticated;

grant select, delete on public.properties, public.rooms, public.entries to authenticated;
grant insert (nickname, address, move_in_date, deposit_amount) on public.properties to authenticated;
grant insert (property_id, name, position) on public.rooms to authenticated;
grant select on public.reports, public.responses to authenticated;
grant insert (property_id, type) on public.reports to authenticated;
grant insert (report_id, room_id, previous_entry_id, photo_path, tag, note) on public.entries to authenticated;
grant all on public.properties, public.rooms, public.reports, public.entries, public.responses to service_role;

alter table public.properties enable row level security;
alter table public.rooms enable row level security;
alter table public.reports enable row level security;
alter table public.entries enable row level security;
alter table public.responses enable row level security;

create policy "read own" on public.properties for select to authenticated using (owner_id = auth.uid());
create policy "add own" on public.properties for insert to authenticated with check (owner_id = auth.uid());
create policy "delete own" on public.properties for delete to authenticated using (owner_id = auth.uid());

create policy "read own" on public.rooms for select to authenticated using (public.owns_property(property_id));
create policy "add own" on public.rooms for insert to authenticated with check (public.owns_property(property_id));
create policy "delete unlocked" on public.rooms for delete to authenticated
  using (public.owns_property(property_id) and not public.room_is_locked(id));

create policy "read own" on public.reports for select to authenticated using (public.owns_property(property_id));
create policy "add own" on public.reports for insert to authenticated
  with check (public.owns_property(property_id) and (type = 'move_in' or public.can_start_move_out(property_id)));

create policy "read own" on public.entries for select to authenticated using (public.owns_report(report_id));
create policy "add to open report" on public.entries for insert to authenticated
  with check (public.entry_is_valid(report_id, room_id, previous_entry_id, photo_path));
create policy "delete from open report" on public.entries for delete to authenticated
  using (public.owns_report(report_id) and not public.is_photo_locked(photo_path));

create policy "read own" on public.responses for select to authenticated
  using (exists (select 1 from public.entries e where e.id = entry_id and public.owns_report(e.report_id)));

-- Photos: private bucket, one folder per user, no overwriting
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 1048576, array['image/jpeg']);

create policy "read own photos" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "add own photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own unlocked photos" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text and not public.is_photo_locked(name));
