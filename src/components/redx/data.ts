// The work index — one source for the home index and /projects.
// Years come from the GitHub API (repo creation date) where the repo is public;
// no year is printed where there is none to show. Descriptions are the original
// site's copy, kept verbatim. Titles verbatim.
export type WorkItem = {
  slug: string; // public/work/<slug>.jpg; empty string = no real screenshot exists
  title: string; // full title, kept from the old data
  short: string; // one-line row name for the index
  discipline: string;
  year?: string;
  description: string;
  tech: string[];
  link?: string; // absent on the three linkless sample rows
  imageUrl?: string; // only on rows stored in the database (their screenshot lives at this URL)
  home: boolean; // appears in the home index
  ip?: 'center' | 'top'; // object-position for the exhibit frame
};

export const workItems: WorkItem[] = [
  {
    slug: 'nizam',
    title: 'Nizam Programming Language',
    short: 'Nizam',
    discipline: 'Language',
    year: '2026',
    description:
      'A modern systems programming language with Python-like syntax, designed for high performance, explicit memory management, native compilation, and low-level software development.',
    tech: ['LLVM', 'Zig', 'Systems Programming', 'Compiler'],
    link: 'https://github.com/nizam-mantiq-lang/mantiq',
    home: true,
    ip: 'top',
  },
  {
    slug: 'mantiq',
    title: 'Mantiq Programming Language',
    short: 'Mantiq',
    discipline: 'Language',
    year: '2026',
    description:
      'A modern general purpose programming language that combines Python-like simplicity with native performance, built for scripting, desktop, web, AI, and scalable application development.',
    tech: ['LLVM', 'Zig', 'Programming Language', 'Compiler'],
    link: 'https://github.com/nizam-mantiq-lang/mantiq',
    home: true,
    ip: 'top',
  },
  {
    slug: '',
    title: 'WAEC Insights — WAEC Performance Predictor',
    short: 'WAEC Insights',
    discipline: 'Machine learning',
    year: '2025',
    description:
      'Roadmap and implementation for improving WAEC pass-rate prediction (2016–2021) by upgrading a Random Forest baseline to time-aware XGBoost/CatBoost models.',
    tech: ['Python', 'XGBoost', 'CatBoost', 'Feature Engineering', 'TimeSeriesSplit', 'Data Engineering', 'Machine Learning'],
    link: 'https://github.com/itsredx/waec-insights',
    home: false,
  },
  {
    slug: 'courier',
    title: 'Courier Dashboard',
    short: 'Courier Dashboard',
    discipline: 'Django platform',
    year: '2025',
    description:
      'A dashboard for delivery companies to manage deliveries and riders; part of a larger delivery platform. Backend: Django; frontend link below.',
    tech: ['Django', 'Dashboard', 'Logistics', 'React', 'Frontend'],
    link: 'https://courier-dashboard-five.vercel.app/',
    home: true,
    ip: 'top',
  },
  {
    slug: 'fintech',
    title: 'Fintech Payouts',
    short: 'Fintech Payouts',
    discipline: 'Django platform',
    year: '2025',
    description:
      'Cross-currency transactions platform using blockchain tech to enable fast, easy business payments. Backend: Django; frontend link below.',
    tech: ['Django', 'Blockchain', 'Fintech', 'Payments', 'React'],
    link: 'https://finntech-payouts.vercel.app/',
    home: true,
  },
  {
    slug: 'ramadan',
    title: 'Ramadan Room — Tournament Website',
    short: 'Ramadan Room',
    discipline: 'Tournament site',
    description:
      'A tournament website for mobile PUBG clan competitions with clear rules (punctual start, room ID sharing, mobile only), anti-cheat policies, and respectful community guidelines.',
    tech: ['React', 'Vercel', 'Tournaments', 'Gaming', 'UI/UX'],
    link: 'https://ramadan-room.vercel.app/',
    home: false,
  },
  {
    slug: 'pythra',
    title: 'Pythra – Python GUI Framework Inspired by Flutter',
    short: 'Pythra',
    discipline: 'GUI framework',
    year: '2024',
    description:
      'A Flutter-like experience for Python developers. Build beautiful, responsive GUIs with a familiar and intuitive API.',
    tech: ['Python', 'UI/UX', 'Framework'],
    link: 'https://github.com/pythra-toolkit/pythra-toolkit',
    home: true,
    ip: 'top',
  },
  {
    slug: 'inquisistem',
    title: 'InquisiSTEM AI App',
    short: 'InquisiSTEM',
    discipline: 'AI teacher trainer',
    year: '2025',
    description:
      'The AI Biology Teacher Trainer! Interactive 3D models and AI chat to enhance your teaching skills.',
    tech: ['NextJS', 'React', 'Groq AI', 'ThreeJS'],
    link: 'https://inquisi-stem.vercel.app/',
    home: true,
  },
  {
    slug: 'hetan',
    title: 'HETAN Kano Chapter',
    short: 'HETAN',
    discipline: 'Landing page',
    year: '2025',
    description:
      'Responsive and sleek  landing page for Home Economics Teachers Association of Nigeria HETAN Kano Chapter',
    tech: ['JavaScript', 'React', 'NextJS', 'UI/UX'],
    link: 'https://hetan.vercel.app/',
    home: false,
  },
  {
    slug: 'agrotech',
    title: 'Greenland Agrotech',
    short: 'Greenland Agrotech',
    discipline: 'Landing page',
    year: '2025',
    description:
      'Responsive and sleek  landing page for Greenland Agrotech R&D in powdered food innovations to AI-powered farming solutions',
    tech: ['JavaScript', 'Mobile first', 'Vite', 'UI/UX'],
    link: 'https://greenland-agrotech.vercel.app/',
    home: false,
  },
  {
    slug: 'clippath',
    title: 'Responsive Clip-Path Generator',
    short: 'Clip-Path Gen',
    discipline: 'Dev tool',
    year: '2025',
    description:
      'A visual tool for creating responsive CSS clip-path shapes with rounded corners. Features live preview, canvas visualization, and auto-copy CSS output.',
    tech: ['HTML', 'CSS', 'JavaScript', 'Canvas', 'UI/UX'],
    link: 'https://responsive-clip-path-gen.vercel.app/',
    home: false,
  },
  {
    slug: 'farmwisely',
    title: 'FarmWisely',
    short: 'FarmWisely',
    discipline: 'AI for farmers',
    description:
      'An AI-powered assistant that gives smart farm recommendations based on user-submitted data. Built for rural impact and simplicity.',
    tech: ['Flutter', 'Groq', 'Llama 3.3', 'AI', 'UI/UX'],
    link: 'https://farmwisely.vercel.app/',
    home: true,
  },
  {
    slug: '',
    title: 'E-commerce Analytics Tool',
    short: 'E-commerce',
    discipline: 'Analytics',
    description:
      'Analytics platform for e-commerce businesses to track sales, customer behavior, and inventory management.',
    tech: ['React', 'Node.js', 'MongoDB', 'Data Analysis'],
    home: false,
  },
  {
    slug: '',
    title: 'Content Management System',
    short: 'CMS',
    discipline: 'CMS',
    description:
      'Custom CMS built for content creators and small businesses, with a focus on ease of use and flexibility.',
    tech: ['PHP', 'MySQL', 'JavaScript', 'CMS'],
    home: false,
  },
  {
    slug: '',
    title: 'Mobile App for Task Management',
    short: 'Task App',
    discipline: 'Mobile',
    description:
      'Cross-platform mobile application for personal and team task management with real-time synchronization.',
    tech: ['React Native', 'Firebase', 'Mobile App'],
    home: false,
  },
  {
    slug: 'askmydata',
    title: 'Ask My Data – AI Chat With Your Own Notes',
    short: 'Ask My Data',
    discipline: 'AI for your notes',
    description:
      'Upload your personal notes or documents, then chat with an AI that answers questions based only on your uploaded content. Powered by Groq API for fast, context-aware responses.',
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Groq API', 'Prisma'],
    link: 'https://ask-my-data.vercel.app',
    home: true,
  },
];

/** Home index order: the eight with real screenshots, languages first. */
const homeOrder = ['nizam', 'mantiq', 'pythra', 'farmwisely', 'askmydata', 'courier', 'fintech', 'inquisistem'];

export const homeItems = homeOrder
  .map((slug) => workItems.find((w) => w.slug === slug))
  .filter((w): w is WorkItem => Boolean(w));

export const categories = ['All', 'Python', 'React', 'E-commerce', 'PHP', 'Mobile', 'Gaming', 'Fintech'];
