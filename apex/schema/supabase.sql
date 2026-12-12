-- APEX: esquema relacional (PostgreSQL / Supabase). Espelha schema/apex.schema.json.
-- Os resultados guardados são cache: a fonte da verdade são as "entradas" + a versão do motor.

create type plano_t     as enum ('free', 'pro', 'escritorio');
create type conselho_t  as enum ('CREA', 'CAU', 'CFT');
create type tipologia_t as enum ('casa', 'gourmet', 'varanda', 'salao', 'custom');
create type peca_t      as enum ('viga', 'pilar', 'laje', 'sapata', 'obra');
create type status_t    as enum ('ok', 'fail', 'pend', 'out');

create table perfis (
  id                uuid primary key references auth.users (id) on delete cascade,
  nome              text check (char_length(nome) <= 120),
  conselho          conselho_t,
  registro_numero   text check (char_length(registro_numero) <= 30),
  registro_uf       char(2) check (registro_uf ~ '^[A-Z]{2}$'),
  plano             plano_t not null default 'free',
  termos_aceitos_em timestamptz,
  criado_em         timestamptz not null default now()
);

create table obras (
  id                 uuid primary key default gen_random_uuid(),
  dono_id            uuid not null references perfis (id) on delete cascade,
  nome               text not null check (char_length(nome) <= 120),
  tipologia          tipologia_t not null default 'casa',
  fck                smallint not null default 25 check (fck between 20 and 50),
  caa                smallint not null default 2 check (caa between 1 and 4),
  solo_tensao_kpa    numeric check (solo_tensao_kpa > 0),
  solo_fonte         text not null default 'sem_sondagem' check (solo_fonte in ('sondagem', 'sem_sondagem')),
  geometria          jsonb,            -- {X, Y, peDireito, filasX[], filasY[], pilaresRetirados[]}
  criado_em          timestamptz not null default now(),
  atualizado_em      timestamptz not null default now()
);
create index obras_dono_idx on obras (dono_id);

create table pecas (
  id               uuid primary key default gen_random_uuid(),
  obra_id          uuid not null references obras (id) on delete cascade,
  tipo             peca_t not null,
  nome             text not null check (char_length(nome) <= 120),
  entradas         jsonb not null,     -- exatamente o que o motor recebe
  versao_motor     text not null,
  status           status_t not null,
  concreto_m3      numeric not null default 0 check (concreto_m3 >= 0),
  forma_m2         numeric not null default 0 check (forma_m2 >= 0),
  aco_ca50_kg      numeric not null default 0 check (aco_ca50_kg >= 0),
  aco_ca60_kg      numeric not null default 0 check (aco_ca60_kg >= 0),
  plano_corte      jsonb,              -- [{bitolaMm, barras12m, kg, aproveitamento}]
  criado_em        timestamptz not null default now()
);
create index pecas_obra_idx on pecas (obra_id);

-- Resumo consolidado por obra (aço CA-50/CA-60, concreto, fôrma)
create view obra_resumo as
select o.id as obra_id, o.nome,
       count(p.id)                       as pecas,
       coalesce(sum(p.concreto_m3), 0)   as concreto_m3,
       coalesce(sum(p.forma_m2), 0)      as forma_m2,
       coalesce(sum(p.aco_ca50_kg), 0)   as aco_ca50_kg,
       coalesce(sum(p.aco_ca60_kg), 0)   as aco_ca60_kg,
       bool_or(p.status = 'fail')        as tem_reprovada
from obras o left join pecas p on p.obra_id = o.id
group by o.id, o.nome;

-- Segurança por linha: cada usuário só vê o que é dele
alter table perfis enable row level security;
alter table obras  enable row level security;
alter table pecas  enable row level security;
create policy perfil_proprio on perfis for all using (id = auth.uid()) with check (id = auth.uid());
create policy obra_propria   on obras  for all using (dono_id = auth.uid()) with check (dono_id = auth.uid());
create policy peca_propria   on pecas  for all
  using (exists (select 1 from obras o where o.id = obra_id and o.dono_id = auth.uid()))
  with check (exists (select 1 from obras o where o.id = obra_id and o.dono_id = auth.uid()));

-- Limite do plano gratuito (ex.: 3 obras). A interface também avisa; o banco garante.
create or replace function limite_plano() returns trigger language plpgsql as $$
begin
  if (select plano from perfis where id = new.dono_id) = 'free'
     and (select count(*) from obras where dono_id = new.dono_id) >= 3 then
    raise exception 'Plano Free permite até 3 obras';
  end if;
  return new;
end $$;
create trigger obras_limite before insert on obras for each row execute function limite_plano();
