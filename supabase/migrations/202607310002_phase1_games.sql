-- Phase 1: Multi Reaction, Simon Says, and Quick Math.
-- Safe to run once on a database that already applied 202607310001_pulse_arena.sql.
-- Preserves existing reaction / aim / timing data and replaces ranking helpers in place.

alter type public.game_kind add value if not exists 'multi_reaction';
alter type public.game_kind add value if not exists 'simon';
alter type public.game_kind add value if not exists 'quick_math';

-- Lower is better: reaction, aim, multi_reaction.
-- Higher is better: timing, simon, quick_math.
create or replace function public.game_lower_is_better(p_game public.game_kind)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_game in ('reaction', 'aim', 'multi_reaction');
$$;

alter table public.game_attempts
  drop constraint if exists game_attempts_score_is_plausible;

alter table public.game_attempts
  add constraint game_attempts_score_is_plausible check (
    case game
      when 'reaction' then score between 80 and 5000
      when 'aim' then score between 1000 and 120000
      when 'timing' then score between 0 and 100
      when 'multi_reaction' then score between 80 and 5000
      when 'simon' then score between 0 and 64
      when 'quick_math' then score between 0 and 60
    end
  );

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
  where case
    when public.game_lower_is_better(excluded.game)
      then excluded.score < personal_bests.score
    else excluded.score > personal_bests.score
  end;

  return new;
end;
$$;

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
declare
  lower_is_better boolean := public.game_lower_is_better(p_game);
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
      case when lower_is_better then ea.score end asc nulls last,
      case when not lower_is_better then ea.score end desc nulls last,
      ea.created_at asc,
      ea.id asc
  ),
  ranked as (
    select
      row_number() over (
        order by
          case when lower_is_better then bpu.score end asc nulls last,
          case when not lower_is_better then bpu.score end desc nulls last,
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
  lower_is_better boolean := public.game_lower_is_better(p_game);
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
      case when lower_is_better then ea.score end asc nulls last,
      case when not lower_is_better then ea.score end desc nulls last,
      ea.created_at asc,
      ea.id asc
  ),
  ranked as (
    select
      row_number() over (
        order by
          case when lower_is_better then bpu.score end asc nulls last,
          case when not lower_is_better then bpu.score end desc nulls last,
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

create index if not exists game_attempts_multi_reaction_leaderboard_idx
  on public.game_attempts (created_at desc, score asc, user_id)
  where game = 'multi_reaction';
create index if not exists game_attempts_simon_leaderboard_idx
  on public.game_attempts (created_at desc, score desc, user_id)
  where game = 'simon';
create index if not exists game_attempts_quick_math_leaderboard_idx
  on public.game_attempts (created_at desc, score desc, user_id)
  where game = 'quick_math';

create index if not exists personal_bests_multi_reaction_leaderboard_idx
  on public.personal_bests (score asc, achieved_at asc, user_id)
  where game = 'multi_reaction';
create index if not exists personal_bests_simon_leaderboard_idx
  on public.personal_bests (score desc, achieved_at asc, user_id)
  where game = 'simon';
create index if not exists personal_bests_quick_math_leaderboard_idx
  on public.personal_bests (score desc, achieved_at asc, user_id)
  where game = 'quick_math';

grant execute on function public.game_lower_is_better(public.game_kind) to anon, authenticated;

comment on function public.game_lower_is_better(public.game_kind) is
  'Returns true when a lower numeric score ranks better for the given game.';
