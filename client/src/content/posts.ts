// Blog posts. Add a post = add one object here, then add its URL to public/sitemap.xml.
import type { Block } from './pages';

export interface Post {
  slug: string;
  title: string;
  description: string;
  date: string; // ISO date, shown on the page and used in structured data
  body: Block[];
}

export const POSTS: Post[] = [
  {
    slug: 'find-open-source-projects-nepal',
    title: 'How to Find Open-Source Projects to Contribute to in Nepal',
    description: 'A practical way to find open-source projects in Nepal, pick one that fits your skills and make your first contribution.',
    date: '2026-12-05',
    body: [
      { p: 'Open-source projects in Nepal exist, but they are spread across GitHub, chat groups and campus communities, which makes them easy to miss.' },
      { h: 'Start with what you can do' },
      { p: 'List your skills and what you want to learn. A beginner in React should look for front-end issues, not infrastructure.' },
      { h: 'Where to look' },
      { p: 'Browse the OSNepal project directory, check local developer communities, and search GitHub for repositories by Nepali maintainers.' },
      { h: 'Pick a project you can reach' },
      { p: 'Choose a project with recent activity and a maintainer who replies. Read the README, then send a short join request saying what you can help with.' },
      { h: 'Start small' },
      { p: 'Fix a typo, improve documentation or take a beginner-labelled issue. Small, finished contributions build trust.' },
      { cta: { label: 'Browse projects', to: '/discover' } },
    ],
  },
  {
    slug: 'find-cofounder-nepal',
    title: 'How to Find a Co-Founder or Teammates in Nepal',
    description: 'How to find a co-founder or teammates in Nepal: define the roles you need, share your idea early and test working together.',
    date: '2026-12-05',
    body: [
      { p: 'Most early projects stall because one person cannot cover every skill. A good co-founder fills the gap rather than copying you.' },
      { h: 'Define the role' },
      { p: 'Write down what you need: a designer, a backend developer, someone to talk to users. Be clear about time commitment and expectations.' },
      { h: 'Share the idea early' },
      { p: 'Post your project with its stage and open roles. Specific posts attract specific people.' },
      { h: 'Work together first' },
      { p: 'Run a small trial project for a few weeks before agreeing on anything long term. You learn more from shipping together than from talking.' },
      { cta: { label: 'Post your idea', to: '/register' } },
    ],
  },
  {
    slug: 'build-developer-portfolio-nepal-students',
    title: 'Building a Developer Portfolio in Nepal With Real Projects',
    description: 'Students in Nepal can build a portfolio employers trust by contributing to real projects instead of only tutorials.',
    date: '2026-12-05',
    body: [
      { p: 'A list of tutorial clones says little. Real projects show that you can work with others, read existing code and finish things.' },
      { h: 'Choose real work' },
      { p: "Join a project that has users or a team, even a small one. Contributions to someone else's codebase stand out." },
      { h: 'Show your part' },
      { p: 'For each project, write what you built, which tools you used and what you learned. Link the repository and a live demo.' },
      { h: 'Keep it current' },
      { p: 'Update your profile as you finish work, so your portfolio grows with you.' },
      { cta: { label: 'Find a project', to: '/discover' } },
    ],
  },
];
