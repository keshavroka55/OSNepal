// Static content pages. Add a page = add one object here (route is created automatically).
// Blocks keep the copy as plain data, so no HTML is injected into the page.
export type Block =
  | { h: string }                                  // section heading
  | { p: string }                                  // paragraph
  | { cards: [title: string, text: string][] }    // grid of small cards
  | { faq: [question: string, answer: string][] } // collapsible questions
  | { cta: { label: string; to: string } };       // call-to-action button

export interface ContentPage {
  slug: string;
  title: string;       // used in <title> and the page heading
  description: string; // meta description (keep under ~160 characters)
  intro: string;       // short lead paragraph under the heading
  body: Block[];
}

export const UPDATED = '2026-12-05';

export const PAGES: ContentPage[] = [
  {
    slug: 'about',
    title: 'About OSNepal',
    description: "OSNepal is a community platform connecting developers, students and founders in Nepal to discover open-source projects and find collaborators.",
    intro: "A community-driven platform connecting developers, students, startup founders and technology enthusiasts across Nepal.",
    body: [
      { p: "Finding open-source projects, the right collaborators and people with similar interests is hard in Nepal. Many developers have ideas, skills and projects, but no common place to show their work, find teammates and get useful feedback." },
      { p: "OSNepal makes it easier to discover local projects, connect with developers, work together on real ideas, and grow Nepal's technology and startup ecosystem." },
      { h: 'Our mission' },
      { p: "To make technology collaboration more accessible in Nepal. We help people discover open-source projects, find co-founders and teammates, share their work, exchange feedback and contribute to meaningful projects. Great projects grow when the right people come together." },
      { h: 'Our vision' },
      { p: "A connected technology ecosystem in Nepal where anyone can find opportunities, contribute to open source, meet like-minded people and turn ideas into impactful products." },
      { cta: { label: 'Explore projects', to: '/discover' } },
    ],
  },
  {
    slug: 'why-i-built-osnepal',
    title: 'Why I Built OSNepal',
    description: "The story behind OSNepal: why finding open-source projects and teammates in Nepal was hard, and how I'm trying to fix it.",
    intro: "Finding collaborators in Nepal's tech scene was harder than it should be.",
    body: [
      { p: "I started OSNepal because discovering open-source projects and finding people to collaborate with in Nepal was not easy. Many students, developers and early-stage founders have ideas or projects, but struggle to find teammates, get feedback from users, or meet people who share their interests." },
      { p: "Most platforms focus on professional networking or on launching finished products. There was no easy way to find local projects and get involved from the very beginning." },
      { p: "I wanted a place where people can share what they are working on, find collaborators, meet potential co-founders, test their ideas and grow projects together. OSNepal is that place, and it keeps growing with the community." },
      { cta: { label: 'Join OSNepal', to: '/register' } },
    ],
  },
  {
    slug: 'how-it-works',
    title: 'How OSNepal Works',
    description: "Discover projects, find collaborators by skill and role, send join requests and build a portfolio from real work on OSNepal.",
    intro: "OSNepal focuses on real projects and meaningful collaboration, not just networking.",
    body: [
      { cards: [
        ['Share your project', 'Post what you are building, its stage, and the roles you need.'],
        ['Discover what others build', 'Browse startups, open-source, learning and hardware projects.'],
        ['Find collaborators', 'Search people by skills and roles, then connect.'],
        ['Join or invite', 'Send a request to join a project, or accept requests to yours.'],
      ] },
      { h: 'What makes it different' },
      { p: "You can showcase your actual work, share your contributions and build a portfolio around projects you have worked on. People do not just talk about ideas, they find others to build them with." },
      { cta: { label: 'Browse projects', to: '/discover' } },
    ],
  },
  {
    slug: 'problems-we-solve',
    title: "The Challenges Facing Nepal's Tech Community",
    description: "Project discovery, finding collaborators, building a portfolio and getting feedback: the gaps OSNepal is built to close.",
    intro: "Nepal has talented students, developers and aspiring entrepreneurs. Working together is the hard part.",
    body: [
      { cards: [
        ['Project discovery', 'Open-source projects and local initiatives are scattered across platforms and communities.'],
        ['Finding collaborators', 'Developers struggle to find teammates with the right skills and shared interests.'],
        ['Building a portfolio', 'Students need real projects to show their skills.'],
        ['Getting feedback', 'Early builders need a way to reach users and learn what to improve.'],
        ['Connecting the ecosystem', 'Developers, founders and enthusiasts need better ways to find one another.'],
      ] },
      { cta: { label: 'Join OSNepal', to: '/register' } },
    ],
  },
  {
    slug: 'for-students',
    title: 'OSNepal for Students',
    description: "Students in Nepal: find a first collaboration, join learning projects and build a portfolio from real work on OSNepal.",
    intro: 'Turn coursework and curiosity into projects people can see.',
    body: [
      { cards: [
        ['Join a learning project', 'Find projects that welcome beginners.'],
        ['Build a portfolio', 'Show contributions and finished work, not just a CV.'],
        ['Meet teammates', 'Connect with people who share your interests.'],
        ['Ask for feedback', 'Share early work and hear what to improve.'],
      ] },
      { cta: { label: 'Find a project', to: '/discover' } },
    ],
  },
  {
    slug: 'for-developers',
    title: 'OSNepal for Developers',
    description: "Developers in Nepal: publish your open-source project, find contributors and connect with other builders on OSNepal.",
    intro: 'Share what you are building and find people who want to help.',
    body: [
      { cards: [
        ['Publish your project', 'List it with its stage, stack and the roles you need.'],
        ['Find contributors', 'Receive join requests from people with matching skills.'],
        ['Discover local work', 'Browse Nepali open-source and hardware projects.'],
        ['Join the conversation', 'Post ideas and questions in the Ecosystem spaces.'],
      ] },
      { cta: { label: 'Share a project', to: '/register' } },
    ],
  },
  {
    slug: 'for-founders',
    title: 'OSNepal for Founders',
    description: "Founders in Nepal: find co-founders and teammates, share an early idea and get feedback on OSNepal.",
    intro: 'Find the people and feedback you need before you launch.',
    body: [
      { cards: [
        ['Find a co-founder', 'Meet technical and business partners with complementary skills.'],
        ['Test your idea', 'Share it early and learn what people actually need.'],
        ['Recruit teammates', 'Describe the roles you need and review join requests.'],
        ['Get seen', "Show your project to Nepal's developer and startup community."],
      ] },
      { cta: { label: 'Post your idea', to: '/register' } },
    ],
  },
  {
    slug: 'faq',
    title: 'OSNepal FAQ',
    description: "Answers about joining projects, finding co-founders, sharing ideas and how join requests work on OSNepal.",
    intro: 'Quick answers to common questions.',
    body: [
      { faq: [
        ['What is OSNepal?', 'A community platform where developers, students and founders in Nepal share projects, find collaborators and get feedback.'],
        ['How do I find a project to join?', 'Open Discover, filter by type, stage or skills, and send a join request to the project owner.'],
        ['How do I find a co-founder?', 'Share your idea with the roles you need, browse people by skills, and connect with those who fit.'],
        ['Can I share an idea that is not built yet?', 'Yes. Early ideas are welcome, and the Ecosystem spaces are a good place to get feedback.'],
        ['How do join requests work?', 'You send a request to a project; the owner reviews it and accepts or declines.'],
      ] },
    ],
  },
  {
    slug: 'community-guidelines',
    title: 'Community Guidelines',
    description: "How to take part in OSNepal: be specific, be kind, critique the work not the person, and no spam.",
    intro: 'Simple rules that keep OSNepal useful for everyone.',
    body: [
      { h: 'Be specific and honest' },
      { p: 'Describe your project, what you need, and your real commitment. Do not exaggerate progress.' },
      { h: 'Critique the work, not the person' },
      { p: 'Keep feedback constructive and specific.' },
      { h: 'No spam or pure self-promotion' },
      { p: 'Share progress and lessons, not repeated advertising.' },
      { h: 'Respect privacy' },
      { p: "Do not share other people's personal information." },
    ],
  },
  {
    slug: 'contact',
    title: 'Contact OSNepal',
    description: 'Get in touch with OSNepal: report a problem, suggest a feature or ask a question.',
    intro: 'Questions, bugs and ideas are welcome.',
    body: [
      { p: 'The fastest way to reach us is to open an issue on GitHub: github.com/keshavroka55/OSNepal/issues.' },
      { cta: { label: 'Open an issue', to: 'https://github.com/keshavroka55/OSNepal/issues' } },
    ],
  },
];
