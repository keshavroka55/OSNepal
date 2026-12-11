import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Heart, Info, Lightbulb, MessageSquare, MessagesSquare, Rocket, Trophy, Users,
  type LucideIcon,
} from 'lucide-react';
import { SEO } from '../../components/SEO';
import { Navbar } from '../../components/layout/Navbar';
import { Card, EmptyState, ErrorNote, InvestorMark, ProjectLogo, Segmented, Spinner, TypeBadge, UserAvatar } from '../../components/nepal/ui';
import { cn } from '../../components/ui/utils';
import { useAuth } from '../../contexts/AuthContext';
import { errMsg, listPeople, listProjects, rankings, toggleLike, topPeople } from '../../features/nepal/api';
import { TYPES, TYPE_META } from '../../features/nepal/meta';
import type { ProjectType, Ranking } from '../../features/nepal/types';
import { getFeed, listSpaces } from '../../features/ecosystem/api/ecosystemApi';
import { getSpaceIcon } from '../../features/ecosystem/spaceIcons';
import { relativeTime } from '../../features/ecosystem/relativeTime';
import { useRequireAuth } from '../../features/ecosystem/hooks/useRequireAuth';
import { useAsync } from '../../hooks/useAsync';
import notify from '../../utils/notify';

type Period = 'daily' | 'weekly' | 'monthly' | 'all';
// `viewerLiked` is optional: the page lights the heart up if the API ever returns it.
type Row = Ranking & { viewerLiked?: boolean };

// Copy matches how the backend really computes each window (weekly = rolling 7 days).
const PERIODS: Record<Period, { label: string; title: string; note: string }> = {
  daily: { label: 'Today', title: "Today's top projects", note: 'Likes received since midnight' },
  weekly: { label: 'Week', title: "This week's top projects", note: 'Likes received in the last 7 days' },
  monthly: { label: 'Month', title: "This month's top projects", note: 'Likes received in the last 30 days' },
  all: { label: 'All time', title: 'Top projects of all time', note: 'Total likes received' },
};

const MEDAL = ['bg-amber-400 text-amber-950', 'bg-slate-300 text-slate-900', 'bg-orange-400 text-orange-950'];

const ROLES: { to: string; icon: LucideIcon; title: string; hint: string }[] = [
  { to: '/create', icon: Rocket, title: 'I have a project', hint: 'Share it and get honest feedback' },
  { to: '/discover', icon: Users, title: 'I want to join a team', hint: 'Find projects that need your skills' },
  { to: '/ecosystem/new?type=IDEA', icon: Lightbulb, title: 'I have an idea', hint: 'Test it before you build it' },
];

const linkPrimary = 'inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover';
const linkOutline = 'inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-medium transition-colors hover:bg-surface-raised';

export default function Launchpad() {
  const { user } = useAuth() as { user: { name: string } | null };
  const requireAuth = useRequireAuth();

  const [period, setPeriod] = useState<Period>('weekly');
  const [type, setType] = useState<ProjectType | ''>('');
  // `liked` comes from server responses; `delta` is the optimistic count change since the last fetch.
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [delta, setDelta] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const board = useAsync(() => rankings({ period, type, limit: 20 }), [period, type]);
  const builders = useAsync(() => topPeople(5), []);
  const posts = useAsync(() => getFeed({ sort: 'hot', limit: 4 }), []);
  const spaces = useAsync(listSpaces, []);
  const projectTotal = useAsync(() => listProjects({ limit: 1 }), []);
  const peopleTotal = useAsync(() => listPeople({}), []);

  const changePeriod = (p: Period) => { setPeriod(p); setDelta({}); };
  const changeType = (t: ProjectType | '') => { setType(t); setDelta({}); };

  const like = async (row: Row) => {
    if (!requireAuth('like projects')) return;
    if (busy) return;
    setBusy(row.id);
    try {
      const r = await toggleLike(row.id);
      setLiked((m) => ({ ...m, [row.id]: r.voted }));
      setDelta((m) => ({ ...m, [row.id]: (m[row.id] ?? 0) + (r.voted ? 1 : -1) }));
    } catch (e) {
      notify.error(errMsg(e));
    } finally {
      setBusy(null);
    }
  };

  const rows = (board.data ?? []) as Row[];
  const ListHeading = (user ? 'h1' : 'h2') as 'h1';
  const projects = projectTotal.data?.pagination.total;
  const people = peopleTotal.data?.pagination.total;

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Open Source Nepal" description="Nepal's community for student developers, designers and early founders. Share your project, get feedback, find teammates and build a portfolio of real work." url="/" />
      <Navbar />

      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-24 sm:px-6">
        {/* Logged-out visitors: answer "what is this / is it for me / what do I do first" immediately. */}
        {!user && (
          <section className="mb-8 rounded-xl border border-border bg-gradient-to-br from-primary/10 via-surface to-surface p-6 sm:p-8">
            <h1 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">Turn ideas into meaningful projects, together.</h1>
            <p className="mt-3 max-w-2xl text-text-muted">
              Nepal's community for student developers, designers and early founders. Share a project, get honest feedback and find the teammates you're missing. Free to join.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {ROLES.map((r) => (
                <Link key={r.to} to={r.to} className="group flex items-start gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-primary/50">
                  <span className="grid size-9 shrink-0 place-items-center rounded-md bg-primary/10 text-primary"><r.icon className="size-4" aria-hidden /></span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold group-hover:text-primary">{r.title}</span>
                    <span className="block text-xs text-text-muted">{r.hint}</span>
                  </span>
                </Link>
              ))}
            </div>
            {(projects !== undefined || people !== undefined) && (
              <p className="mt-4 text-xs text-text-muted">
                {projects !== undefined && <><span className="tabular font-semibold text-text">{projects}</span> projects</>}
                {projects !== undefined && people !== undefined && ' · '}
                {people !== undefined && <><span className="tabular font-semibold text-text">{people}</span> builders</>}
              </p>
            )}
          </section>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* ───────── Main column: the leaderboard ───────── */}
          <section className="min-w-0" aria-labelledby="board-title">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <ListHeading id="board-title" className="text-xl font-bold tracking-tight">{PERIODS[period].title}</ListHeading>
                <p className="mt-0.5 text-sm text-text-muted">{PERIODS[period].note}. Like a project to push it up.</p>
              </div>
              <Segmented<Period>
                label="Period" value={period} onChange={changePeriod}
                options={(Object.keys(PERIODS) as Period[]).map((p) => ({ value: p, label: PERIODS[p].label }))}
              />
            </div>

            {/* Type filter as chips: no hidden dropdown */}
            <div className="-mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Project type">
              {[{ value: '' as const, label: 'All', Icon: null }, ...TYPES.map((t) => ({ value: t, label: TYPE_META[t].plural, Icon: TYPE_META[t].icon }))].map((o) => (
                <button
                  key={o.value || 'all'} type="button" onClick={() => changeType(o.value)} aria-pressed={type === o.value}
                  className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors',
                    type === o.value ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-text-muted hover:border-primary/50 hover:text-text')}
                >
                  {o.Icon && <o.Icon className="size-3.5" aria-hidden />}{o.label}
                </button>
              ))}
            </div>

            {board.loading && !board.data ? <Spinner /> : board.error ? <ErrorNote message={board.error} onRetry={board.reload} /> : rows.length === 0 ? (
              <EmptyState
                title="No projects here yet"
                hint="Be the first to share one in this category, or try a wider period."
                action={<Link to="/create" className={linkPrimary}>Share a project</Link>}
              />
            ) : (
              <Card className="overflow-hidden p-0">
                <ul className="divide-y divide-border">
                  {rows.map((r) => (
                    <ProjectRow
                      key={r.id} row={r}
                      liked={liked[r.id] ?? !!r.viewerLiked}
                      score={Math.max(0, r.score + (delta[r.id] ?? 0))}
                      onLike={() => like(r)}
                    />
                  ))}
                </ul>
              </Card>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
              <span className="inline-flex items-center gap-1.5"><Info className="size-3.5" aria-hidden />“Investor” means an investor showed interest, confirmed by our team.</span>
              <Link to="/leaderboard" className="font-medium text-primary hover:underline">Full leaderboard →</Link>
            </div>
          </section>

          {/* ───────── Sidebar ───────── */}
          <aside className="min-w-0 space-y-6">
            <Card className="bg-primary/5">
              <h2 className="font-semibold">What is Open Source Nepal?</h2>
              <p className="mt-1.5 text-sm text-text-muted">A free community where Nepal's builders share projects, get honest feedback and find the teammates they're missing.</p>
              <ol className="mt-4 space-y-2.5 text-sm">
                {['Share a project or idea', 'Get feedback and likes', 'Accept join requests and build together'].map((s, i) => (
                  <li key={s} className="flex items-center gap-3">
                    <span className="tabular grid size-6 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-bold text-primary">{i + 1}</span>{s}
                  </li>
                ))}
              </ol>
              <div className="mt-5 flex flex-wrap gap-2">
                {user ? (
                  <>
                    <Link to="/create" className={linkPrimary}>Share a project</Link>
                    <Link to="/people" className={linkOutline}>Find teammates</Link>
                  </>
                ) : (
                  <>
                    <Link to="/register" className={linkPrimary}>Create your profile</Link>
                    <Link to="/login" className={linkOutline}>Sign in</Link>
                  </>
                )}
              </div>
              <Link to="/welcome" className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">Read the full story <ArrowRight className="size-3" aria-hidden /></Link>
            </Card>

            <Card>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-semibold"><Trophy className="size-4 text-amber-500" aria-hidden />Top builders</h2>
                <Link to="/leaderboard" className="text-xs font-medium text-primary hover:underline">See all</Link>
              </div>
              {builders.loading && !builders.data ? <Spinner /> : !builders.data?.length ? <p className="text-sm text-text-muted">No builders ranked yet.</p> : (
                <ul className="space-y-3">
                  {builders.data.map((p, i) => (
                    <li key={p.id}>
                      <Link to={`/u/${p.username ?? p.id}`} className="flex items-center gap-3 text-sm hover:text-primary">
                        <span className="tabular w-4 text-text-muted">{i + 1}</span>
                        <UserAvatar user={p} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{p.name}</span>
                          {p.headline && <span className="block truncate text-xs text-text-muted">{p.headline}</span>}
                        </span>
                        <span className="tabular text-xs text-text-muted">{p.reputationPoints ?? 0} pts</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-semibold"><MessagesSquare className="size-4 text-primary" aria-hidden />Hot discussions</h2>
                <Link to="/ecosystem" className="text-xs font-medium text-primary hover:underline">All</Link>
              </div>
              {posts.loading && !posts.data ? <Spinner /> : !posts.data?.items.length ? (
                <p className="text-sm text-text-muted">Nothing here yet. <Link to="/ecosystem/new" className="text-primary underline">Start the first discussion</Link>.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {posts.data.items.map((p) => (
                    <li key={p.id}>
                      <Link to={`/ecosystem/s/${p.space.slug}/post/${p.id}`} className="block py-2.5 first:pt-0 last:pb-0 hover:text-primary">
                        <p className="line-clamp-2 text-sm font-medium">{p.title}</p>
                        <p className="mt-0.5 text-xs text-text-muted">{p.space.name} · {p.commentCount} comments · {relativeTime(p.createdAt)}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Link to="/ecosystem/new" className={cn(linkOutline, 'mt-4 w-full')}>Start a discussion</Link>
            </Card>

            {!!spaces.data?.length && (
              <Card>
                <h2 className="mb-3 font-semibold">Spaces</h2>
                <ul className="space-y-1">
                  {spaces.data.map((s) => {
                    const Icon = getSpaceIcon(s.icon);
                    return (
                      <li key={s.id}>
                        <Link to={`/ecosystem/s/${s.slug}`} className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-text-muted hover:bg-surface-raised hover:text-text">
                          <Icon className="size-4" aria-hidden /><span className="flex-1 truncate">{s.name}</span>
                          <span className="tabular text-xs">{s.memberCount}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}

function ProjectRow({ row, liked, score, onLike }: { row: Row; liked: boolean; score: number; onLike: () => void }) {
  const extra = row.lookingFor.length - 2;
  return (
    <li className="relative flex items-center gap-3 p-4 transition-colors hover:bg-surface-raised/60 sm:gap-4">
      <span
        aria-label={`Rank ${row.rank}`}
        className={cn('tabular grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold', MEDAL[row.rank - 1] ?? 'bg-surface-raised text-text-muted')}
      >{row.rank}</span>
      <ProjectLogo project={row} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {/* The whole row is clickable through this link's overlay; the like button sits above it. */}
          <Link to={`/projects/${row.slug}`} className="truncate font-semibold after:absolute after:inset-0 hover:text-primary">{row.name}</Link>
          <TypeBadge type={row.type} />
          {row.investorBacked && <InvestorMark compact />}
        </div>
        <p className="truncate text-sm text-text-muted">{row.tagline}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-text-muted">
          {row.lookingFor.length > 0 ? (
            <span><span className="font-medium text-text">Looking for:</span> {row.lookingFor.slice(0, 2).join(', ')}{extra > 0 && ` +${extra}`}</span>
          ) : row.category ? <span>{row.category.name}</span> : null}
          <span className="inline-flex items-center gap-1"><MessageSquare className="size-3.5" aria-hidden />{row.totalComments}</span>
          <span className="hidden items-center gap-1.5 sm:inline-flex"><UserAvatar user={row.founder} size="xs" />{row.founder.name}</span>
        </p>
      </div>
      <button
        type="button" onClick={onLike} aria-pressed={liked} aria-label={`${liked ? 'Unlike' : 'Like'} ${row.name}`}
        className={cn('relative z-10 flex h-14 w-12 shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg border text-sm font-semibold transition-colors',
          liked ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/60 hover:text-primary')}
      >
        <Heart className={cn('size-4', liked && 'fill-current')} aria-hidden />
        <span className="tabular">{score}</span>
      </button>
    </li>
  );
}