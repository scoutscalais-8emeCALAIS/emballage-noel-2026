-- À exécuter une fois dans Supabase > SQL Editor

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  prenom text not null,
  couleur text not null check (couleur in ('violet', 'rouge', 'gris')),
  created_at timestamptz not null default now()
);

create table if not exists public.reponses (
  participant_id uuid not null references public.participants(id) on delete cascade,
  slot_id text not null,
  -- 'valide' est réservé pour la phase "validation" à venir
  valeur text not null check (valeur in ('oui', 'non', 'valide')),
  updated_at timestamptz not null default now(),
  primary key (participant_id, slot_id)
);

alter table public.participants enable row level security;
alter table public.reponses enable row level security;

grant usage on schema public to anon;
grant select, insert, update, delete on public.participants, public.reponses to anon;

drop policy if exists "participants_all" on public.participants;
create policy "participants_all" on public.participants
  for all to anon using (true) with check (true);

drop policy if exists "reponses_all" on public.reponses;
create policy "reponses_all" on public.reponses
  for all to anon using (true) with check (true);

-- Mise à jour en direct
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'participants'
  ) then
    alter publication supabase_realtime add table public.participants;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'reponses'
  ) then
    alter publication supabase_realtime add table public.reponses;
  end if;
end
$$;
