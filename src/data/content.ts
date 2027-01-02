import sandyScan from '../assets/sandyscan-favicon.svg';
import alienSmashBros from '../assets/alien-smashbros-favicon.svg';
import pollIo from '../assets/poll-io-favicon.png';
import rudeEmailGenerator from '../assets/rudemailgenerator-favicon.svg';
import bulletin from '../assets/bulletin.webp';
import dept from '../assets/dept.webp';

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  slug: string;
  name: string;
  slogan: string;
  image: string;
  description: string;
  stack: readonly string[];
  links: readonly ProjectLink[];
  featured: boolean;
}

export interface Role {
  position: string;
  company: string;
  dates: string;
  location: string;
  stack: readonly string[];
  highlights: readonly string[];
}

export interface Degree {
  name: string;
  date: string;
}

export interface SkillGroup {
  category: string;
  items: readonly string[];
}

export interface SocialLink {
  label: string;
  href: string;
  icon: 'github' | 'youtube' | 'instagram' | 'linkedin';
}

export const contact = {
  email: 'vincentle2021@gmail.com',
  phoneDisplay: '+1 (818) 207-7859',
  phoneHref: 'tel:+18182077859',
  resume: '/Vincent_Le_Resume.pdf',
} as const;

export const socials: readonly SocialLink[] = [
  { label: 'GitHub', href: 'https://github.com/vkl2109', icon: 'github' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/vincentkhacle', icon: 'linkedin' },
  { label: 'YouTube', href: 'https://www.youtube.com/c/vincentlemusic', icon: 'youtube' },
  { label: 'Instagram', href: 'https://www.instagram.com/vincentlemusic', icon: 'instagram' },
];

export const projects: readonly Project[] = [
  {
    slug: 'sandyscan',
    name: 'SandyScan',
    slogan: 'QR code scanner and organizer',
    image: sandyScan,
    description:
      'Scan QR codes, save them to your profile, and organize them with color tags and notes. Share saved codes with friends or download them to your device.',
    stack: ['React', 'TypeScript', 'Supabase', 'TanStack Query', 'Vercel'],
    links: [{ label: 'Live site', href: 'https://sandyscan.vercel.app/' }],
    featured: true,
  },
  {
    slug: 'alien-smashbros-game',
    name: 'Alien Smash Bros',
    slogan: 'Browser tower defense game',
    image: alienSmashBros,
    description:
      'Build a team of Smash Bros. fighters to defend your base from aliens. Earn tokens, recruit new fighters, and upgrade your team between battles.',
    stack: ['React', 'JavaScript', 'Vite'],
    links: [{ label: 'Play game', href: 'https://soft-jelly-9d9c4f.netlify.app/' }],
    featured: true,
  },
  {
    slug: 'poll-io',
    name: 'poll.io',
    slogan: 'Mobile polls for friends',
    image: pollIo,
    description:
      'Create two-option polls, vote on questions from friends, and see how the votes add up.',
    stack: ['React Native', 'Expo', 'Flask', 'Django'],
    links: [{ label: 'YouTube demo', href: 'https://www.youtube.com/watch?v=O_F-JSW5woQ' }],
    featured: false,
  },
  {
    slug: 'rudemailgenerator',
    name: 'RudeEmailGenerator',
    slogan: 'Snarky email drafts',
    image: rudeEmailGenerator,
    description:
      'Generate a random topic and turn it into a snarky email. Copy the draft or open it in your device’s email app.',
    stack: ['React', 'TypeScript', 'Firebase'],
    links: [{ label: 'Live site', href: 'https://rudemailgenerator.web.app/' }],
    featured: false,
  },
  {
    slug: 'bulletin',
    name: 'The Bulletin',
    slogan: 'A virtual campus bulletin board',
    image: bulletin,
    description:
      'A platform that connects students with campus organizations and makes running those organizations easier.',
    stack: ['Next.js', 'MongoDB', 'AWS'],
    links: [
      { label: 'thebulletin.info', href: 'https://www.thebulletin.info/about' },
      { label: 'App Store', href: 'https://apps.apple.com/us/app/the-bulletin-cu/id6447767280' },
    ],
    featured: false,
  },
  {
    slug: 'nyc-doi',
    name: 'NYC DOI',
    slogan: 'Department of Investigation',
    image: dept,
    description:
      'A GPT-powered RAG chat app on city and public-health data that answers resident questions and helps file complaints.',
    stack: ['GPT', 'LangChain', 'Python', 'React', 'Azure'],
    links: [{ label: 'chat.nyc.gov', href: 'https://chat.nyc.gov/' }],
    featured: true,
  },
];

export const featuredProjects = projects.filter((p) => p.featured);

export const experience: readonly Role[] = [
  {
    position: 'Forward Deployed Software Developer',
    company: 'Palantir',
    dates: 'Sep 2024 – Sep 2026',
    location: 'New York, NY',
    stack: ['Foundry', 'AIP', 'OSDK', 'TypeScript', 'React', 'PySpark', 'GCP'],
    highlights: [
      'Built a full-stack React transfer center app on the Foundry Ontology via OSDK, cutting average patient transfer time from 65 to 30 minutes.',
      'Built a bed-management and patient-tracking platform for a 65-hospital health system, unifying seven EMRs into one Ontology.',
      'Connected Five9 call logs to a Whisper transcription service and TypeScript Functions to prefill patient-intake forms.',
      'Built an LLM vision and OCR pipeline with AIP Logic that normalizes orders from nine PDF formats into a planning dashboard for four automotive factories.',
      'Refactored PySpark pipelines over 30–50M records with incremental transforms, cutting processing time 60% and refresh latency to 3–5 minutes.',
    ],
  },
  {
    position: 'Software Developer Intern',
    company: 'Amazon Web Services',
    dates: 'Jun – Aug 2024',
    location: 'Seattle, WA',
    stack: ['Java', 'DynamoDB', 'AWS'],
    highlights: [
      'Extended Universal Identity Store APIs with metadata and version tokens for optimistic locking, preventing data duplication.',
      'Validated backward compatibility with unit and integration tests, and documented sequence diagrams for future extensions.',
    ],
  },
  {
    position: 'Machine Learning Researcher',
    company: 'NYC Department of Investigation, with Columbia',
    dates: 'Jan – May 2024',
    location: 'New York, NY',
    stack: ['React', 'Python', 'GPT', 'LangChain', 'Azure'],
    highlights: [
      'Built a GPT-powered RAG chat app on city and public-health data for resident questions and complaint filing, deployed on Azure with input and output classification.',
    ],
  },
  {
    position: 'React Native Software Developer',
    company: 'Hyve',
    dates: 'Jan 2022 – Jun 2023',
    location: 'New York, NY',
    stack: ['React Native', 'TypeScript', 'Firebase', 'Stripe', 'Twilio'],
    highlights: [
      'Built an event-scheduling and payments app for 1,200 users with card authorization holds, real-time chat, push notifications, and SMS and email reminders.',
    ],
  },
];

export const education: { school: string; degrees: readonly Degree[] } = {
  school: 'Columbia University',
  degrees: [
    { name: 'MS, Computer Science', date: 'Dec 2024' },
    { name: 'BA, Pre-Medicine and Music', date: 'May 2021' },
  ],
};

export const skills: readonly SkillGroup[] = [
  {
    category: 'Palantir',
    items: [
      'Foundry',
      'Ontology',
      'Pipeline Builder',
      'Code Repositories',
      'Workshop',
      'Functions',
      'OSDK',
      'Contour',
      'Quiver',
      'AIP',
      'AIP Logic',
    ],
  },
  {
    category: 'Languages and data',
    items: [
      'Python',
      'TypeScript',
      'JavaScript',
      'Java',
      'SQL',
      'PySpark',
      'PostgreSQL',
      'MongoDB',
      'GraphQL',
    ],
  },
  { category: 'Frameworks', items: ['React', 'React Native', 'Next.js', 'FastAPI', 'Flask'] },
  {
    category: 'AI and cloud',
    items: ['LLMs', 'RAG', 'LangChain', 'Whisper', 'AWS', 'Azure', 'GCP', 'CI/CD'],
  },
];

export const bio: readonly string[] = [
  "I'm Vincent Le, a software developer in New York. My path here has been a blend of technology, creativity, and medicine.",
  'As an undergraduate at Columbia I double-majored in Pre-Medicine and Music, driven by a love for both healing and harmony. That led me to music therapy, where I researched the therapeutic uses of music.',
  "After graduating I worked in clinical research at NYU, specializing in pain management. Medical school seemed like the natural next step, but I pivoted to software, teaching myself first and then going back to Columbia for a Master's in Computer Science.",
  "Since then I've built a RAG chat app for New York City's Department of Investigation, worked on identity APIs at AWS, and spent two years as a forward deployed developer at Palantir. There I built hospital transfer-center and bed-management tools for a 65-hospital health system, and AI document pipelines for automotive factories.",
  "When I'm not coding, I'm making music or exploring where technology meets art. If you have a project that bridges creativity and computation, I'd love to hear about it.",
];
