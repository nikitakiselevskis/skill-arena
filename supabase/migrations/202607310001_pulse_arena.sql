-- Pulse Arena's public identity, immutable score history, and derived leaderboards.
-- Score submissions are client-reported; these constraints reject malformed or
-- implausible values, but authoritative anti-cheat still requires trusted game servers.

create type public.game_kind as enum ('reaction', 'aim', 'timing');
create type public.leaderboard_period as enum ('daily', 'weekly', 'all_time');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  display_name text not null,
  avatar_key text not null default 'nova',
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp(),
  constraint profiles_username_format
    check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  constraint profiles_display_name_length
    check (
      char_length(display_name) between 1 and 50
      and display_name = btrim(display_name)
    ),
  constraint profiles_avatar_key
    check (avatar_key in ('nova', 'echo', 'vanta', 'flux', 'orbit', 'apex'))
);

-- A functional index keeps usernames case-insensitively unique without requiring
-- clients to understand PostgreSQL's citext extension.
create unique index profiles_username_lower_uidx
  on public.profiles (lower(username));

create table public.game_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  game public.game_kind not null,
  score numeric(12, 4) not null,
  metadata jsonb not null default '{}'::jsonb,
  client_attempt_id uuid not null,
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp(),
  constraint game_attempts_score_is_plausible check (
    case game
      when 'reaction' then score between 80 and 5000
      when 'aim' then score between 1000 and 120000
      when 'timing' then score between 0 and 100
    end
  ),
  constraint game_attempts_metadata_is_object
    check (jsonb_typeof(metadata) = 'object'),
  constraint game_attempts_metadata_size
    check (octet_length(metadata::text) <= 8192),
  constraint game_attempts_client_id_unique
    unique (user_id, client_attempt_id)
);

create table public.personal_bests (
  user_id uuid not null references public.profiles (id) on delete cascade,
  game public.game_kind not null,
  score numeric(12, 4) not null,
  attempt_id uuid not null references public.game_attempts (id) on delete cascade,
  achieved_at timestamptz not null,
  updated_at timestamptz not null default statement_timestamp(),
  primary key (user_id, game)
);

-- Supports owner history, rolling rate checks, and period-filtered leaderboard scans.
create index game_attempts_user_game_created_idx
  on public.game_attempts (user_id, game, created_at desc);
create index game_attempts_reaction_leaderboard_idx
  on public.game_attempts (created_at desc, score asc, user_id)
  where game = 'reaction';
create index game_attempts_aim_leaderboard_idx
  on public.game_attempts (created_at desc, score asc, user_id)
  where game = 'aim';
create index game_attempts_timing_leaderboard_idx
  on public.game_attempts (created_at desc, score desc, user_id)
  where game = 'timing';

create index personal_bests_reaction_leaderboard_idx
  on public.personal_bests (score asc, achieved_at asc, user_id)
  where game = 'reaction';
create index personal_bests_aim_leaderboard_idx
  on public.personal_bests (score asc, achieved_at asc, user_id)
  where game = 'aim';
create index personal_bests_timing_leaderboard_idx
  on public.personal_bests (score desc, achieved_at asc, user_id)
  where game = 'timing';

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := statement_timestamp();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger game_attempts_set_updated_at
before update on public.game_attempts
for each row execute function public.set_updated_at();

create or replace function public.prepare_game_attempt()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  authenticated_user uuid := auth.uid();
  attempts_in_last_minute integer;
begin
  -- Browser callers cannot backdate attempts or submit on another user's behalf.
  -- Service-role inserts may select a user explicitly, but still receive server time.
  if authenticated_user is not null then
    new.user_id := authenticated_user;
  end if;

  new.created_at := statement_timestamp();
  new.updated_at := new.created_at;

  -- Serialize each user's per-game submissions so concurrent requests cannot race
  -- past the rolling limit. Twenty completed games per minute allows normal retries.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(new.user_id::text || ':' || new.game::text, 0)
  );

  select count(*)
    into attempts_in_last_minute
  from public.game_attempts ga
  where ga.user_id = new.user_id
    and ga.game = new.game
    and ga.created_at >= statement_timestamp() - interval '1 minute';

  if attempts_in_last_minute >= 20 then
    raise exception using
      errcode = 'P0001',
      message = 'game attempt rate limit exceeded';
  end if;

  return new;
end;
$$;

create trigger game_attempts_prepare
before insert on public.game_attempts
for each row execute function public.prepare_game_attempt();

create or replace function public.maintain_personal_best()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.personal_bests (
    user_id,
    game,
    score,
    attempt_id,
    achieved_at,
    updated_at
  )
  values (
    new.user_id,
    new.game,
    new.score,
    new.id,
    new.created_at,
    statement_timestamp()
  )
  on conflict (user_id, game) do update
  set score = excluded.score,
      attempt_id = excluded.attempt_id,
      achieved_at = excluded.achieved_at,
      updated_at = statement_timestamp()
  where case excluded.game
    when 'timing' then excluded.score > personal_bests.score
    else excluded.score < personal_bests.score
  end;

  return new;
end;
$$;

create trigger game_attempts_maintain_personal_best
after insert on public.game_attempts
for each row execute function public.maintain_personal_best();

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_username text;
  candidate_username text;
  selected_display_name text;
  selected_avatar text;
  suffix_attempt integer;
begin
  requested_username := lower(
    pg_catalog.regexp_replace(
      coalesce(
        new.raw_user_meta_data ->> 'username',
        new.raw_user_meta_data ->> 'user_name',
        ''
      ),
      '[^A-Za-z0-9_]',
      '',
      'g'
    )
  );

  if char_length(requested_username) not between 3 and 20 then
    requested_username := null;
  end if;

  selected_display_name := nullif(
    btrim(
      left(
        coalesce(
          new.raw_user_meta_data ->> 'display_name',
          new.raw_user_meta_data ->> 'full_name',
          requested_username,
          'Player'
        ),
        50
      )
    ),
    ''
  );
  selected_display_name := coalesce(selected_display_name, 'Player');

  selected_avatar := new.raw_user_meta_data ->> 'avatar_key';
  if selected_avatar is null
     or selected_avatar not in ('nova', 'echo', 'vanta', 'flux', 'orbit', 'apex') then
    selected_avatar := 'nova';
  end if;

  -- A requested username is an explicit choice: let the unique index reject a
  -- collision so signup can ask the user to choose another one.
  if requested_username is not null then
    insert into public.profiles (
      id,
      username,
      display_name,
      avatar_key
    )
    values (
      new.id,
      requested_username,
      selected_display_name,
      selected_avatar
    );
    return new;
  end if;

  -- OAuth users without a username receive a deterministic, non-email fallback.
  for suffix_attempt in 0..10 loop
    candidate_username := 'player_' || substr(
      pg_catalog.md5(new.id::text || ':' || suffix_attempt::text),
      1,
      13
    );

    begin
      insert into public.profiles (
        id,
        username,
        display_name,
        avatar_key
      )
      values (
        new.id,
        candidate_username,
        selected_display_name,
        selected_avatar
      );
      return new;
    exception
      when unique_violation then
        if exists (select 1 from public.profiles p where p.id = new.id) then
          return new;
        end if;
    end;
  end loop;

  raise exception using
    errcode = '23505',
    message = 'could not allocate a unique username';
end;
$$;

create trigger auth_user_create_profile
after insert on auth.users
for each row execute function public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.game_attempts enable row level security;
alter table public.personal_bests enable row level security;

create policy profiles_public_read
on public.profiles
for select
to anon, authenticated
using (true);

create policy profiles_owner_update
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create policy game_attempts_owner_read
on public.game_attempts
for select
to authenticated
using (auth.uid() = user_id);

create policy game_attempts_owner_insert
on public.game_attempts
for insert
to authenticated
with check (auth.uid() = user_id);

create policy personal_bests_public_read
on public.personal_bests
for select
to anon, authenticated
using (true);

revoke all on table public.profiles from anon, authenticated;
revoke all on table public.game_attempts from anon, authenticated;
revoke all on table public.personal_bests from anon, authenticated;

grant select on table public.profiles to anon, authenticated;
grant update (display_name, avatar_key)
  on table public.profiles to authenticated;
grant select, insert on table public.game_attempts to authenticated;
grant select on table public.personal_bests to anon, authenticated;

-- No UPDATE or DELETE policy/grant exists for attempts or personal bests.
-- Consequently browser roles can append validated attempts but cannot rewrite scores.

create or replace function public.get_leaderboard(
  p_game public.game_kind,
  p_period public.leaderboard_period default 'all_time',
  p_limit integer default 50,
  p_offset integer default 0
)
returns table (
  rank_position bigint,
  user_id uuid,
  username text,
  display_name text,
  avatar_key text,
  score numeric,
  achieved_at timestamptz,
  is_current_user boolean,
  current_user_position bigint,
  total_count bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_game is null or p_period is null then
    raise exception using errcode = '22004', message = 'game and period are required';
  end if;
  if p_limit not between 1 and 100 then
    raise exception using errcode = '22023', message = 'limit must be between 1 and 100';
  end if;
  if p_offset < 0 then
    raise exception using errcode = '22023', message = 'offset must be non-negative';
  end if;

  return query
  with eligible_attempts as (
    -- All-time reads use the compact, indexed personal-best projection. Period
    -- leaderboards use immutable history because a user's period best can differ.
    select pb.attempt_id as id, pb.user_id, pb.score, pb.achieved_at as created_at
    from public.personal_bests pb
    where p_period = 'all_time'
      and pb.game = p_game

    union all

    select ga.id, ga.user_id, ga.score, ga.created_at
    from public.game_attempts ga
    where p_period <> 'all_time'
      and ga.game = p_game
      and ga.created_at >= case p_period
        when 'daily' then
          pg_catalog.date_trunc(
            'day',
            pg_catalog.statement_timestamp() at time zone 'UTC'
          ) at time zone 'UTC'
        when 'weekly' then
          pg_catalog.date_trunc(
            'week',
            pg_catalog.statement_timestamp() at time zone 'UTC'
          ) at time zone 'UTC'
        else 'infinity'::timestamptz
      end
  ),
  best_per_user as (
    select distinct on (ea.user_id)
      ea.user_id,
      ea.score,
      ea.created_at as achieved_at
    from eligible_attempts ea
    order by
      ea.user_id,
      case when p_game = 'timing' then ea.score end desc nulls last,
      case when p_game <> 'timing' then ea.score end asc nulls last,
      ea.created_at asc,
      ea.id asc
  ),
  ranked as (
    select
      row_number() over (
        order by
          case when p_game = 'timing' then bpu.score end desc nulls last,
          case when p_game <> 'timing' then bpu.score end asc nulls last,
          bpu.achieved_at asc,
          bpu.user_id asc
      ) as rank_position,
      bpu.user_id,
      bpu.score,
      bpu.achieved_at
    from best_per_user bpu
  ),
  annotated as (
    select
      r.*,
      max(case when r.user_id = auth.uid() then r.rank_position end)
        over () as current_user_position,
      count(*) over () as total_count
    from ranked r
  )
  select
    a.rank_position,
    a.user_id,
    p.username,
    p.display_name,
    p.avatar_key,
    a.score,
    a.achieved_at,
    coalesce(a.user_id = auth.uid(), false) as is_current_user,
    a.current_user_position,
    a.total_count
  from annotated a
  join public.profiles p on p.id = a.user_id
  order by a.rank_position
  limit p_limit
  offset p_offset;
end;
$$;

create or replace function public.get_user_rank(
  p_game public.game_kind,
  p_period public.leaderboard_period default 'all_time',
  p_user_id uuid default null
)
returns table (
  rank_position bigint,
  user_id uuid,
  username text,
  display_name text,
  avatar_key text,
  score numeric,
  achieved_at timestamptz,
  is_current_user boolean,
  total_count bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  requested_user uuid := coalesce(p_user_id, auth.uid());
begin
  if p_game is null or p_period is null then
    raise exception using errcode = '22004', message = 'game and period are required';
  end if;
  if requested_user is null then
    raise exception using
      errcode = '22004',
      message = 'user_id is required for anonymous callers';
  end if;

  return query
  with eligible_attempts as (
    select pb.attempt_id as id, pb.user_id, pb.score, pb.achieved_at as created_at
    from public.personal_bests pb
    where p_period = 'all_time'
      and pb.game = p_game

    union all

    select ga.id, ga.user_id, ga.score, ga.created_at
    from public.game_attempts ga
    where p_period <> 'all_time'
      and ga.game = p_game
      and ga.created_at >= case p_period
        when 'daily' then
          pg_catalog.date_trunc(
            'day',
            pg_catalog.statement_timestamp() at time zone 'UTC'
          ) at time zone 'UTC'
        when 'weekly' then
          pg_catalog.date_trunc(
            'week',
            pg_catalog.statement_timestamp() at time zone 'UTC'
          ) at time zone 'UTC'
        else 'infinity'::timestamptz
      end
  ),
  best_per_user as (
    select distinct on (ea.user_id)
      ea.user_id,
      ea.score,
      ea.created_at as achieved_at
    from eligible_attempts ea
    order by
      ea.user_id,
      case when p_game = 'timing' then ea.score end desc nulls last,
      case when p_game <> 'timing' then ea.score end asc nulls last,
      ea.created_at asc,
      ea.id asc
  ),
  ranked as (
    select
      row_number() over (
        order by
          case when p_game = 'timing' then bpu.score end desc nulls last,
          case when p_game <> 'timing' then bpu.score end asc nulls last,
          bpu.achieved_at asc,
          bpu.user_id asc
      ) as rank_position,
      bpu.user_id,
      bpu.score,
      bpu.achieved_at,
      count(*) over () as total_count
    from best_per_user bpu
  )
  select
    r.rank_position,
    r.user_id,
    p.username,
    p.display_name,
    p.avatar_key,
    r.score,
    r.achieved_at,
    coalesce(r.user_id = auth.uid(), false) as is_current_user,
    r.total_count
  from ranked r
  join public.profiles p on p.id = r.user_id
  where r.user_id = requested_user;
end;
$$;

create or replace function public.get_profile_attempt_count(p_user_id uuid)
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)
  from public.game_attempts
  where user_id = p_user_id;
$$;

revoke all on function public.get_leaderboard(
  public.game_kind,
  public.leaderboard_period,
  integer,
  integer
) from public;
revoke all on function public.get_user_rank(
  public.game_kind,
  public.leaderboard_period,
  uuid
) from public;
revoke all on function public.get_profile_attempt_count(uuid) from public;

grant execute on function public.get_leaderboard(
  public.game_kind,
  public.leaderboard_period,
  integer,
  integer
) to anon, authenticated;
grant execute on function public.get_user_rank(
  public.game_kind,
  public.leaderboard_period,
  uuid
) to anon, authenticated;
grant execute on function public.get_profile_attempt_count(uuid) to anon, authenticated;

comment on table public.game_attempts is
  'Append-only, client-reported game results; browser roles cannot update or delete rows.';
comment on table public.personal_bests is
  'Automatically maintained all-time best score for each user and game.';
comment on function public.get_leaderboard(
  public.game_kind,
  public.leaderboard_period,
  integer,
  integer
) is
  'Returns a paginated UTC-period leaderboard with one best result per user.';
comment on function public.get_user_rank(
  public.game_kind,
  public.leaderboard_period,
  uuid
) is
  'Returns one user''s rank for a UTC daily, weekly, or all-time leaderboard.';
comment on function public.get_profile_attempt_count(uuid) is
  'Returns the public total completed-game count for a profile without exposing attempt metadata.';
