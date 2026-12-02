import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import { ArrowLeft, MessageSquare, Rocket, Users, type LucideIcon } from 'lucide-react';
import Logo from '../Logo';
import { NepalFlag } from '../NepalFlag';
import { ThemeToggle } from '../ThemeToggle';

/**
 * Want a video on the left panel? Put the file in client/public/videos/ and set it here,
 * e.g. '/videos/auth-bg.mp4'. Leave it empty to show only the image.
 * The image is also used as the video poster, and as the fallback when the
 * visitor has "reduce motion" turned on.
 */
export const AUTH_VIDEO_SRC = '';

/** Shared input style so login and register fields match. */
export const authInputCls =
  'h-12 w-full rounded-lg border border-border bg-background text-[14px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20';

const POINTS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Rocket, title: 'Share your project early', text: 'Startup, open source, learning build or just an idea.' },
  { icon: MessageSquare, title: 'Get honest feedback', text: 'Comments from people who build things too.' },
  { icon: Users, title: 'Find your team', text: 'Meet developers, designers and mentors across Nepal.' },
];

export function GoogleButton({ label = 'Continue with Google', onClick }: { label?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-border bg-card px-4 text-[14px] font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
      </svg>
      <span>{label}</span>
    </button>
  );
}

export function OrDivider({ children }: { children: ReactNode }) {
  return (
    <div className="relative my-6">
      <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
      <div className="relative flex justify-center text-[12px]">
        <span className="bg-background px-3 font-medium uppercase tracking-wider text-muted-foreground">{children}</span>
      </div>
    </div>
  );
}

type Props = {
  /** Photo for the left panel (a path inside client/public). */
  image: string;
  /** Small label above the headline. */
  eyebrow: string;
  /** Big headline on the left panel. */
  headline: ReactNode;
  /** One or two sentences under the headline. */
  subline: string;
  children: ReactNode;
};

export default function AuthSplitLayout({ image, eyebrow, headline, subline, children }: Props) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="grid min-h-screen bg-background text-foreground lg:grid-cols-[1.1fr_1fr]">
        {/* ───────── Left: image / video + what you get (desktop only) ───────── */}
        <aside className="relative hidden overflow-hidden bg-black text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
          <img src={image} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
          {AUTH_VIDEO_SRC && (
            <video
              className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
              src={AUTH_VIDEO_SRC}
              poster={image}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
            />
          )}
          {/* Darken for readable text, then a soft brand tint */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/20" />
          <div className="absolute inset-0 bg-primary/25 mix-blend-multiply" />

          <Link to="/" className="relative inline-flex w-fit items-center gap-3" aria-label="Open Source Nepal home">
            <span className="rounded-xl bg-white p-1.5 shadow-lg"><Logo size="sm" /></span>
            <span className="text-lg font-bold tracking-tight">Open Source Nepal</span>
          </Link>

          <div className="relative max-w-lg">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/70">{eyebrow}</p>
            <h2 className="text-4xl font-extrabold leading-[1.1] tracking-[-0.02em] xl:text-5xl">{headline}</h2>
            <p className="mt-4 text-base leading-relaxed text-white/80">{subline}</p>

            <ul className="mt-9 space-y-5">
              {POINTS.map(({ icon: Icon, title, text }, i) => (
                <motion.li
                  key={title}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.1, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-start gap-4"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/12 ring-1 ring-white/25 backdrop-blur">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[15px] font-semibold">{title}</span>
                    <span className="block text-sm text-white/70">{text}</span>
                  </span>
                </motion.li>
              ))}
            </ul>
          </div>

          <p className="relative flex items-center gap-2 text-xs text-white/65">
            <NepalFlag className="h-4 w-auto" />
            Built by the community, for the community.
          </p>
        </aside>

        {/* ───────── Right: the form ───────── */}
        <div className="flex min-h-screen flex-col">
          <div className="flex items-center justify-between px-5 py-4 sm:px-8">
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to home
            </Link>
            <ThemeToggle />
          </div>

          <main className="flex flex-1 items-center justify-center px-5 pb-12 pt-2 sm:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[420px]"
            >
              {/* On phones the left panel is hidden, so show the logo here */}
              <div className="mb-6 lg:hidden"><Logo size="md" /></div>
              {children}
              <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
                By continuing you agree to our{' '}
                <Link to="/terms" className="underline underline-offset-2 hover:text-foreground">Terms</Link> and{' '}
                <Link to="/privacy" className="underline underline-offset-2 hover:text-foreground">Privacy Policy</Link>.
              </p>
            </motion.div>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}