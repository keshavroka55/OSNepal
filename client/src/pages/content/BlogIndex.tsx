import { Link } from 'react-router-dom';
import { SEO } from '../../components/SEO';
import { POSTS } from '../../content/posts';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';

export default function BlogIndex() {
  return (
    <>
      <SEO
        title="OSNepal Blog"
        description="Guides for developers, students and founders in Nepal on open source, finding teammates and building projects."
        url="/blog"
      />
      <Navbar />
      <main className="min-h-screen bg-card font-sans text-text">
        <div className="mx-auto w-full max-w-[880px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
          <h1 className="font-heading text-[32px] font-extrabold tracking-[-0.03em] sm:text-[44px]">OSNepal blog</h1>
          <p className="mt-4 text-[16px] text-text-muted">Guides for Nepal's builders.</p>
          <div className="mt-8 grid gap-3">
            {POSTS.map((post) => (
              <Link key={post.slug} to={`/blog/${post.slug}`} className="rounded-xl border border-border bg-card p-4 hover:border-primary">
                <h2 className="font-semibold">{post.title}</h2>
                <p className="mt-1 text-sm text-text-muted">{post.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
