import { SEO } from '../../components/SEO';
import { PAGES } from '../../content/pages';
import NotFoundPage from '../NotFoundPage';
import { ContentLayout } from './ContentLayout';

/** Renders any page from content/pages.ts by slug. */
export default function ContentPage({ slug }: { slug: string }) {
  const page = PAGES.find((p) => p.slug === slug);
  if (!page) return <NotFoundPage />;

  // FAQ pages also get FAQPage structured data for search engines.
  const faq = page.body.find((b) => 'faq' in b);
  const structuredData = faq && 'faq' in faq
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faq.faq.map(([q, a]) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      }
    : undefined;

  return (
    <>
      <SEO title={page.title} description={page.description} url={`/${page.slug}`} structuredData={structuredData} />
      <ContentLayout title={page.title} intro={page.intro} blocks={page.body} />
    </>
  );
}
