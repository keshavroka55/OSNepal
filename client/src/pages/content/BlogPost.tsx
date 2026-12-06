import { useParams } from 'react-router-dom';
import { SEO } from '../../components/SEO';
import { POSTS } from '../../content/posts';
import NotFoundPage from '../NotFoundPage';
import { ContentLayout } from './ContentLayout';

const AUTHOR = 'Keshav Roka'; // change if you want a different byline

export default function BlogPost() {
  const { slug } = useParams();
  const post = POSTS.find((p) => p.slug === slug);

  // Unknown slug: show the 404 page and keep it out of search results.
  if (!post) return <><SEO noindex title="Page not found" /><NotFoundPage /></>;

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    author: { '@type': 'Person', name: AUTHOR },
    publisher: { '@type': 'Organization', name: 'Open Source Nepal' },
  };

  return (
    <>
      <SEO title={post.title} description={post.description} url={`/blog/${post.slug}`} type="article" author={AUTHOR} structuredData={structuredData} />
      <ContentLayout title={post.title} intro={post.description} meta={`By ${AUTHOR} · ${post.date}`} blocks={post.body} />
    </>
  );
}
