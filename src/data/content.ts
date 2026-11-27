import hyve from '../assets/hyve.webp'
import turbo1031 from '../assets/turbo1031.webp'
import finsnap from '../assets/finsnap.webp'
import hermitcrab from '../assets/hermitcrab.webp'
import bulletin from '../assets/bulletin.webp'
import dept from '../assets/dept.webp'

export interface ProjectLink {
  label: string
  href: string
}

export interface Project {
  slug: string
  name: string
  slogan: string
  image: string
  description: string
  stack: readonly string[]
  links: readonly ProjectLink[]
  featured: boolean
}

export interface Role {
  position: string
  company: string
  dates: string
  location: string
  stack: readonly string[]
  highlights: readonly string[]
}

export interface Degree {
  name: string
  date: string
}

export interface SkillGroup {
  category: string
  items: readonly string[]
}

export interface SocialLink {
  label: string
  href: string
  icon: 'github' | 'youtube' | 'instagram' | 'linkedin'
}

export const contact = {
  email: 'vincentle2021@gmail.com',
  phoneDisplay: '+1 (818) 207-7859',
  phoneHref: 'tel:+18182077859',
  resume: '/Vincent_Le_Resume.pdf',
} as const

export const socials: readonly SocialLink[] = [
  { label: 'GitHub', href: 'https://github.com/vkl2109', icon: 'github' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/vincentkhacle', icon: 'linkedin' },
  { label: 'YouTube', href: 'https://www.youtube.com/c/vincentlemusic', icon: 'youtube' },
  { label: 'Instagram', href: 'https://www.instagram.com/vincentlemusic', icon: 'instagram' },
]

export const projects: readonly Project[] = [
  {
    slug: 'hyve',
    name: 'Hyve',
    slogan: 'Fund events with friends',
    image: hyve,
    description:
      'An event scheduling and payments app for 1,200 users: send invites, collect money upfront with card holds, chat, and withdraw funds in one place.',
    stack: ['React Native', 'TypeScript', 'Firebase', 'Stripe', 'Twilio'],
    links: [
      { label: 'joinhyve.io', href: 'https://www.joinhyve.io/' },
      { label: 'App Store', href: 'https://apps.apple.com/us/app/hyve-fund-events-with-friends/id6449512036' },
    ],
    featured: true,
  },
  {
    slug: 'turbo1031',
    name: 'Turbo1031',
    slogan: 'Lightning-fast 1031 exchanges',
    image: turbo1031,
    description:
      'An automated 1031 exchange forms platform with secure auth, Stripe payments, PDF auto-completion, and automated email reminders.',
    stack: ['React', 'Django', 'Ant Design'],
    links: [{ label: 'turbo1031exchange.com', href: 'https://www.turbo1031exchange.com/' }],
    featured: true,
  },
  {
    slug: 'finsnap',
    name: 'FinSnap',
    slogan: 'Finance in a snap',
    image: finsnap,
    description: 'A live chat mobile app that teaches financial literacy with a custom AI model built on GPT-4.',
    stack: ['GPT-4', 'React', 'Firebase'],
    links: [{ label: 'finsnap.org', href: 'https://finsnap.org/' }],
    featured: false,
  },
  {
    slug: 'hermitcrab',
    name: 'Coding for Hermit Crabs',
    slogan: 'Beginner-friendly coding',
    image: hermitcrab,
    description:
      'An educational nonprofit platform that teaches IT skills to the disenfranchised as a path to financial independence.',
    stack: ['Ruby on Rails', 'React', 'TypeScript'],
    links: [{ label: 'codingforhermitcrabs.org', href: 'https://www.codingforhermitcrabs.org/' }],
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
]

export const featuredProjects = projects.filter((p) => p.featured)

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
]

export const education: { school: string; degrees: readonly Degree[] } = {
  school: 'Columbia University',
  degrees: [
    { name: 'MS, Computer Science', date: 'Dec 2024' },
    { name: 'BA, Pre-Medicine and Music', date: 'May 2021' },
  ],
}

export const skills: readonly SkillGroup[] = [
  {
    category: 'Palantir',
    items: ['Foundry', 'Ontology', 'Pipeline Builder', 'Code Repositories', 'Workshop', 'Functions', 'OSDK', 'Contour', 'Quiver', 'AIP', 'AIP Logic'],
  },
  {
    category: 'Languages and data',
    items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'SQL', 'PySpark', 'PostgreSQL', 'MongoDB', 'GraphQL'],
  },
  { category: 'Frameworks', items: ['React', 'React Native', 'Next.js', 'FastAPI', 'Flask'] },
  { category: 'AI and cloud', items: ['LLMs', 'RAG', 'LangChain', 'Whisper', 'AWS', 'Azure', 'GCP', 'CI/CD'] },
]

export const bio: readonly string[] = [
  "I'm Vincent Le, a software developer in New York. My path here has been a blend of technology, creativity, and medicine.",
  'As an undergraduate at Columbia I double-majored in Pre-Medicine and Music, driven by a love for both healing and harmony. That led me to music therapy, where I researched the therapeutic uses of music.',
  'After graduating I worked in clinical research at NYU, specializing in pain management. Medical school seemed like the natural next step, but I pivoted to software, teaching myself first and then going back to Columbia for a Master\'s in Computer Science.',
  "Since then I've built a RAG chat app for New York City's Department of Investigation, worked on identity APIs at AWS, and spent two years as a forward deployed developer at Palantir. There I built hospital transfer-center and bed-management tools for a 65-hospital health system, and AI document pipelines for automotive factories.",
  "When I'm not coding, I'm making music or exploring where technology meets art. If you have a project that bridges creativity and computation, I'd love to hear about it.",
]
