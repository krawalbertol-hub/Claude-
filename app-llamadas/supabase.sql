-- Orbixel Llamadas: base de datos en Supabase
-- Cómo usarlo: Supabase > SQL Editor > New query, pega TODO este archivo y pulsa Run.
-- ANTES de ejecutarlo, cambia los dos emails de la sección 1 por el tuyo y el de tu socio.
-- Se puede ejecutar más de una vez sin romper nada.

-- 1) Emails autorizados: solo estas dos personas pueden crear cuenta.
create table if not exists public.permitidos (email text primary key);
insert into public.permitidos (email) values
  ('TU_EMAIL@ejemplo.com'),
  ('EMAIL_DE_TU_SOCIO@ejemplo.com')
on conflict do nothing;
alter table public.permitidos enable row level security; -- sin políticas: la app no puede leerla
-- Grupo de reparto de cada socio: 'K' o 'P'. Los clientes con para='K' van al socio del grupo K, etc.
alter table public.permitidos add column if not exists grupo text not null default '';
-- update public.permitidos set grupo = 'K' where email = 'TU_EMAIL@ejemplo.com';
-- update public.permitidos set grupo = 'P' where email = 'EMAIL_DE_TU_SOCIO@ejemplo.com';

-- 2) Tablas
create table if not exists public.socios (
  id uuid primary key references auth.users on delete cascade,
  nombre text not null,
  color text not null default '#A78BFA',
  alta timestamptz not null default now()
);

create table if not exists public.clientes (
  id text primary key default gen_random_uuid()::text,
  nombre text not null,
  empresa text default '', telefono text default '', email text default '',
  sector text default '', ciudad text default '', notas text default '',
  prioridad text default '', puntos int default 0,
  porque text default '', oferta text default '',
  resenas int default 0, nota_google numeric default 0,
  direccion text default '', maps text default '',
  socio text default '', estado text not null default 'pendiente',
  ultima text default '', ultima_nota text default '', proxima text default '',
  orden int default 0, alta text default ''
);
alter table public.clientes add column if not exists para text not null default '';

create table if not exists public.llamadas (
  id uuid primary key default gen_random_uuid(),
  cliente text, cliente_nombre text, socio text,
  fecha text, hora text, ts bigint,
  resultado text, nota text default ''
);
create index if not exists llamadas_ts on public.llamadas (ts desc);

create table if not exists public.tareas (
  id uuid primary key default gen_random_uuid(),
  titulo text not null, socio text,
  fecha text default '', diaria boolean default false,
  hecha boolean default false, hecha_fecha text default '',
  hechos jsonb default '{}'::jsonb,
  creado_por text, ts bigint
);

-- 3) Al crear una cuenta: comprobar que el email está autorizado y crear su perfil de socio.
create or replace function public.orbixel_nuevo_usuario() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.permitidos where lower(email) = lower(new.email)) then
    raise exception 'Email no autorizado en Orbixel Llamadas';
  end if;
  insert into public.socios (id, nombre, color)
  values (new.id,
          coalesce(nullif(new.raw_user_meta_data->>'nombre', ''), split_part(new.email, '@', 1)),
          coalesce(nullif(new.raw_user_meta_data->>'color', ''), '#A78BFA'))
  on conflict (id) do nothing;
  -- Le pasan los clientes de su grupo que estaban esperando a que creara la cuenta.
  update public.clientes set socio = new.id::text
   where coalesce(socio, '') = '' and para <> ''
     and para = (select grupo from public.permitidos where lower(email) = lower(new.email));
  return new;
end $$;

drop trigger if exists orbixel_nuevo_usuario on auth.users;
create trigger orbixel_nuevo_usuario after insert on auth.users
  for each row execute function public.orbixel_nuevo_usuario();

-- 3b) Un cliente nuevo con grupo (para) va directo al socio de ese grupo, si ya tiene cuenta.
create or replace function public.orbixel_socio_de(g text) returns text
language sql stable security definer set search_path = public as $$
  select u.id::text from auth.users u join public.permitidos p on lower(p.email) = lower(u.email)
   where p.grupo = g and g <> '' limit 1
$$;
revoke execute on function public.orbixel_socio_de(text) from public, anon, authenticated;

create or replace function public.orbixel_cliente_reparto() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(new.socio, '') = '' and coalesce(new.para, '') <> '' then
    new.socio := coalesce(public.orbixel_socio_de(new.para), '');
  end if;
  return new;
end $$;
drop trigger if exists orbixel_cliente_reparto on public.clientes;
create trigger orbixel_cliente_reparto before insert on public.clientes
  for each row execute function public.orbixel_cliente_reparto();

-- 4) Permisos: solo los socios ven y cambian los datos.
create or replace function public.es_socio() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.socios where id = auth.uid())
$$;

-- Privilegios: los visitantes sin cuenta no tocan nada; los usuarios con sesión pasan por las políticas de abajo.
revoke all on public.permitidos, public.socios, public.clientes, public.llamadas, public.tareas from anon, authenticated;
grant select, update on public.socios to authenticated;
grant select, insert, update, delete on public.clientes, public.llamadas, public.tareas to authenticated;
revoke execute on function public.es_socio() from anon;

alter table public.socios   enable row level security;
alter table public.clientes enable row level security;
alter table public.llamadas enable row level security;
alter table public.tareas   enable row level security;

drop policy if exists "socios leen socios" on public.socios;
create policy "socios leen socios" on public.socios for select to authenticated using (public.es_socio());
drop policy if exists "cada socio edita su perfil" on public.socios;
create policy "cada socio edita su perfil" on public.socios for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "socios gestionan clientes" on public.clientes;
create policy "socios gestionan clientes" on public.clientes for all to authenticated
  using (public.es_socio()) with check (public.es_socio());
drop policy if exists "socios gestionan llamadas" on public.llamadas;
create policy "socios gestionan llamadas" on public.llamadas for all to authenticated
  using (public.es_socio()) with check (public.es_socio());
drop policy if exists "socios gestionan tareas" on public.tareas;
create policy "socios gestionan tareas" on public.tareas for all to authenticated
  using (public.es_socio()) with check (public.es_socio());

-- 5) Cambios en directo entre los dos móviles.
do $$
declare t text;
begin
  foreach t in array array['socios','clientes','llamadas','tareas'] loop
    if not exists (select 1 from pg_publication_tables
                   where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
