import { Link } from 'react-router-dom';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { buttonVariants } from '../../components/ui/button';
import type { Block } from '../../content/pages';

const CONTAINER = 'mx-auto w-full max-w-[880px] px-4 sm:px-6 lg:px-8';

/** Renders one content block. Same typography as the legal pages. */
function BlockView({ block }: { block: Block }) {
  if ('h' in block)
    return <h2 className="font-heading mt-10 text-[22px] font-bold tracking-[-0.01em] sm:text-[26px]">{block.h}</h2>;

  if ('p' in block)
    return <p className="mt-4 text-[15px] leading-relaxed text-text-muted sm:text-[16px]">{block.p}</p>;

  if ('cards' in block)
    return (
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {block.cards.map(([title, text]) => (
          <div key={title} className="rounded-xl border border-border bg-card p-4">
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-text-muted">{text}</p>
          </div>
        ))}
      </div>
    );

  if ('faq' in block)
    return (
      <div className="mt-6 space-y-2">
        {block.faq.map(([q, a]) => (
          <details key={q} className="rounded-lg border border-border bg-card px-4 py-3">
            <summary className="cursor-pointer font-semibold">{q}</summary>
            <p className="mt-2 text-sm text-text-muted">{a}</p>
          </details>
        ))}
      </div>
    );

  // Call to action: internal paths use <Link>, full URLs open in a new tab.
  const { label, to } = block.cta;
  const classes = `${buttonVariants()} mt-8`;
  return to.startsWith('http')
    ? <a className={classes} href={to} target="_blank" rel="noopener noreferrer">{label}</a>
    : <Link className={classes} to={to}>{label}</Link>;
}

interface Props {
  title: string;
  intro: string;
  meta?: string; // e.g. "By Keshav Roka · 5 Dec 2026"
  blocks: Block[];
}

/** Page chrome shared by every static page and blog post. */
export function ContentLayout({ title, intro, meta, blocks }: Props) {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-card font-sans text-text">
        <section className="border-b border-border">
          <div className={`${CONTAINER} pb-12 pt-28 sm:pt-32`}>
            <h1 className="font-heading text-[32px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[44px]">{title}</h1>
            <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-text-muted">{intro}</p>
            {meta && <p className="mt-5 text-[12px] font-medium uppercase tracking-wider text-text-muted">{meta}</p>}
          </div>
        </section>
        <article className={`${CONTAINER} pb-20 pt-4`}>
          {blocks.map((block, i) => <BlockView key={i} block={block} />)}
        </article>
      </main>
      <Footer />
    </>
  );
}
