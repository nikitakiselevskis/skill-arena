-- Production query helpers and ranking indexes.
-- Safe to run after 202607310002_phase1_games.sql.

-- Batch rank lookup for profile pages (avoids N get_user_rank RPCs).
create or replace function public.get_user_ranks(
  p_user_id uuid,
  p_period public.leaderboard_period default 'all_time'
)
returns table (
  game public.game_kind,
  rank_position bigint,
  score numeric,
  total_count bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  requested_user uuid := coalesce(p_user_id, auth.uid());
  game_row public.game_kind;
  lower_is_better boolean;
begin
  if requested_user is null then
    raise exception using
      errcode = '22004',
      message = 'user_id is required for anonymous callers';
  end if;
  if p_period is null then
    raise exception using errcode = '22004', message = 'period is required';
  end if;

  foreach game_row in array enum_range(null::public.game_kind)
  loop
    lower_is_better := public.game_lower_is_better(game_row);

    return query
    with eligible_attempts as (
      select pb.attempt_id as id, pb.user_id, pb.score, pb.achieved_at as created_at
      from public.personal_bests pb
      where p_period = 'all_time'
        and pb.game = game_row

      union all

      select ga.id, ga.user_id, ga.score, ga.created_at
      from public.game_attempts ga
      where p_period <> 'all_time'
        and ga.game = game_row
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
        count(*) over () as total_count
      from best_per_user bpu
    )
    select
      game_row,
      r.rank_position,
      r.score,
      r.total_count
    from ranked r
    where r.user_id = requested_user;
  end loop;
end;
$$;

grant execute on function public.get_user_ranks(uuid, public.leaderboard_period) to anon, authenticated;

comment on function public.get_user_ranks(uuid, public.leaderboard_period) is
  'Returns rank position and score for every game for a single user.';

-- Better support for period leaderboards that distinct-on by user then order by score.
create index if not exists game_attempts_reaction_user_score_idx
  on public.game_attempts (user_id, score asc, created_at asc, id)
  where game = 'reaction';
create index if not exists game_attempts_aim_user_score_idx
  on public.game_attempts (user_id, score asc, created_at asc, id)
  where game = 'aim';
create index if not exists game_attempts_timing_user_score_idx
  on public.game_attempts (user_id, score desc, created_at asc, id)
  where game = 'timing';
create index if not exists game_attempts_multi_reaction_user_score_idx
  on public.game_attempts (user_id, score asc, created_at asc, id)
  where game = 'multi_reaction';
create index if not exists game_attempts_simon_user_score_idx
  on public.game_attempts (user_id, score desc, created_at asc, id)
  where game = 'simon';
create index if not exists game_attempts_quick_math_user_score_idx
  on public.game_attempts (user_id, score desc, created_at asc, id)
  where game = 'quick_math';

create index if not exists game_attempts_game_created_idx
  on public.game_attempts (game, created_at desc);

create index if not exists personal_bests_user_idx
  on public.personal_bests (user_id);
