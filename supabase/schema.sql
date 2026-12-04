-- Bocconillion: database su Supabase. Generato da tools/build_db.py.
-- Incollalo tutto nel SQL Editor di Supabase e premi Run. Si può rieseguire senza perdere dati.

-- 1. Tabella delle partite. Nessuno la legge o la scrive direttamente: solo le funzioni qui sotto.
create table if not exists public.plays (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  day date not null,
  device uuid not null,
  name text not null,
  mode text not null check (mode in ('daily','free','sfida','arch')),
  score int not null check (score between 0 and 700),
  answers jsonb not null default '{}'::jsonb,
  hidden boolean not null default false  -- metti true per togliere qualcuno dalla classifica
);
create unique index if not exists plays_one_daily on public.plays (device, day) where mode = 'daily';
create index if not exists plays_day on public.plays (day, mode, hidden, score desc);
create index if not exists plays_device_day on public.plays (device, day);
alter table public.plays enable row level security;
revoke all on public.plays from anon, authenticated;
revoke all on sequence public.plays_id_seq from anon, authenticated;

-- 2. Filtro nomi (stessa lista del browser, in filter.js).
create or replace function public.bocc_is_bad(t text) returns boolean
language sql immutable as $$
  with n as (
    select translate(translate(lower(t),'àáâäãåèéêëìíîïòóôöõùúûüñç','aaaaaaeeeeiiiiooooouuuunc'),'0134578@$','oieastbas') as s
  ), j as (
    select s, regexp_replace(regexp_replace(s,'[^a-z]','','g'),'(.)\1+','\1','g') as joined from n
  )
  select exists (select 1 from j, unnest(array['asole','bastard','bitch','bocin','cazat','caze','cazi','cazo','cazon','cazut','coglion','cunt','diobestia','dioboia','diocan','diomaial','diomerda','dioporc','fagot','fancul','fascist','froci','frocio','fuck','handicapat','hitler','incul','kaso','kazo','madonamaial','madonaputana','madonatroia','merda','merdos','mignot','minchi','mongoloid','musolini','nazist','negra','negri','negro','pedofil','pompin','porcamadona','porcodi0','porcodio','porn','pusy','putan','rapist','retard','ricion','ritardat','sbor','segaiol','shit','siegheil','strons','stronz','stupr','teron','troia','troie','troio','twat','vafancul','vagin','wanker','whore','zocol']::text[]) r where position(r in j.joined) > 0)
      or exists (select 1 from j, regexp_split_to_table(trim(regexp_replace(j.s,'[^a-z]+',' ','g')),' ') tok
                 where tok <> '' and (tok = any(array['admin','ass','cock','cul','culo','cum','dick','duce','fag','fck','fica','figa','jiz','kkk','moderatore','nazi','niga','niger','pene','penis','rape','sega','sex','slut','tete']::text[]) or regexp_replace(tok,'(.)\1+','\1','g') = any(array['admin','ass','cock','cul','culo','cum','dick','duce','fag','fck','fica','figa','jiz','kkk','moderatore','nazi','niga','niger','pene','penis','rape','sega','sex','slut','tete']::text[])));
$$;

create or replace function public.bocc_today() returns date language sql stable as $$
  select (now() at time zone 'Europe/Rome')::date;
$$;

-- 3. Salva una partita. Controlla nome, giorno, punteggio e risposte; una sola partita al giorno in classifica per dispositivo.
--    Il nome è facoltativo: con nome vuoto la partita conta per la rarità ma non entra in classifica.
create or replace function public.submit_play(p_device uuid, p_name text, p_day date, p_mode text, p_score int, p_tiers int[], p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_name text := regexp_replace(trim(coalesce(p_name,'')),'\s+',' ','g');
  v_today date := bocc_today();
  v_id bigint;
  v_rank int; v_total int;
begin
  if v_name <> '' then
    if char_length(v_name) < 2 or char_length(v_name) > 20 or v_name !~ '^[[:alpha:][:digit:] ._''-]+$' then
      return jsonb_build_object('ok',false,'error','name_format');
    end if;
    if bocc_is_bad(v_name) then return jsonb_build_object('ok',false,'error','bad_name'); end if;
  end if;
  if p_mode not in ('daily','free','sfida','arch') then return jsonb_build_object('ok',false,'error','mode'); end if;
  if p_day is null or p_day > v_today or (p_mode = 'daily' and p_day < v_today - 1) or p_day < date '2026-12-01' then
    return jsonb_build_object('ok',false,'error','day');
  end if;
  if p_tiers is null or cardinality(p_tiers) > 7
     or exists (select 1 from unnest(p_tiers) x where x not in (0,10,15,30,60,85,100))
     or (select coalesce(sum(x),0) from unnest(p_tiers) x) <> p_score then
    return jsonb_build_object('ok',false,'error','score');
  end if;
  if jsonb_typeof(p_answers) <> 'object'
     or (select count(*) from jsonb_object_keys(p_answers)) > 7
     or exists (select 1 from jsonb_each(p_answers) e
                where e.key !~ '^p[a-z0-9]{1,12}$' or jsonb_typeof(e.value) <> 'string' or (e.value #>> '{}') !~ '^[a-z0-9]{1,80}$') then
    return jsonb_build_object('ok',false,'error','answers');
  end if;
  if (select count(*) from plays where device = p_device and created_at > now() - interval '1 day') >= 40 then
    return jsonb_build_object('ok',false,'error','too_many');
  end if;
  insert into plays(day, device, name, mode, score, answers)
  values (p_day, p_device, v_name, p_mode, p_score, p_answers)
  on conflict do nothing returning id into v_id;
  if v_id is null then return jsonb_build_object('ok',false,'error','already'); end if;
  if p_mode = 'daily' and v_name <> '' then
    select count(*) filter (where score > p_score) + 1, count(*) into v_rank, v_total
      from plays where day = p_day and mode = 'daily' and not hidden and name <> '';
  end if;
  return jsonb_build_object('ok',true,'rank',v_rank,'total',v_total);
end $$;

-- 4. Quante persone (dispositivi diversi) hanno dato ogni risposta alle domande indicate. a = '' è il totale della domanda.
create or replace function public.get_counts(p_keys text[])
returns table(k text, a text, n int) language sql stable security definer set search_path = public as $$
  with e as (
    select p.device, x.key as k, x.value as a
    from plays p, jsonb_each_text(p.answers) x
    where p.answers ?| p_keys and x.key = any(p_keys) and not p.hidden
  )
  select k, a, count(distinct device)::int from e group by k, a
  union all
  select k, '' as a, count(distinct device)::int from e group by k;
$$;

-- 5. Classifica di un giorno (solo appello del giorno con un soprannome, una partita per dispositivo).
create or replace function public.leaderboard(p_day date, p_limit int default 100)
returns table(pos int, name text, score int) language sql stable security definer set search_path = public as $$
  select (rank() over (order by score desc))::int, name, score
  from plays where day = p_day and mode = 'daily' and not hidden and name <> ''
  order by score desc, created_at asc
  limit least(greatest(coalesce(p_limit,100),1),200);
$$;

-- 6. La tua posizione in un giorno.
create or replace function public.my_rank(p_day date, p_device uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when me.score is null then jsonb_build_object('total',(select count(*) from plays where day=p_day and mode='daily' and not hidden and name <> ''))
    else jsonb_build_object(
      'score', me.score,
      'rank', (select count(*) from plays where day=p_day and mode='daily' and not hidden and name <> '' and score > me.score) + 1,
      'total', (select count(*) from plays where day=p_day and mode='daily' and not hidden and name <> '')) end
  from (select (select score from plays where day=p_day and mode='daily' and device=p_device and not hidden and name <> '' limit 1) as score) me;
$$;

revoke all on function public.submit_play(uuid,text,date,text,int,int[],jsonb) from public;
revoke all on function public.get_counts(text[]) from public;
revoke all on function public.leaderboard(date,int) from public;
revoke all on function public.my_rank(date,uuid) from public;
grant execute on function public.submit_play(uuid,text,date,text,int,int[],jsonb) to anon, authenticated;
grant execute on function public.get_counts(text[]) to anon, authenticated;
grant execute on function public.leaderboard(date,int) to anon, authenticated;
grant execute on function public.my_rank(date,uuid) to anon, authenticated;
