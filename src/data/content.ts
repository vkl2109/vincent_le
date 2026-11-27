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
      'An event scheduling and payments platform: send invites, collect money upfront, and withdraw funds all in one place.',
    stack: ['React Native', 'Firebase', 'Expo'],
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
    featured: true,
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
      'An AI chatbot trained on real-time city government web data, giving residents easy access to city resources.',
    stack: ['GPT-4', 'React', 'Azure'],
    links: [{ label: 'chat.nyc.gov', href: 'https://chat.nyc.gov/' }],
    featured: false,
  },
]

export const featuredProjects = projects.filter((p) => p.featured)

export const experience: readonly Role[] = [
  { position: 'Back End Developer', company: 'The Bulletin', dates: 'Aug 2023 – present' },
  { position: 'Machine Learning Researcher', company: 'NYC Department of Investigation', dates: 'Jul 2023 – present' },
  { position: 'Full Stack Software Developer Intern', company: 'Turbo 1031 Exchange', dates: 'Jun – Aug 2023' },
  { position: 'Web Developer Apprentice', company: 'Coding for Hermit Crabs', dates: 'Feb – Aug 2023' },
]

export const education = {
  school: 'Columbia University',
  degrees: ['MS, Computer Science', 'BA, Music and Pre-Medicine'],
} as const

export const skills: readonly SkillGroup[] = [
  { category: 'Front end', items: ['React', 'React Native', 'Next.js', 'TypeScript'] },
  { category: 'Back end', items: ['Django', 'Flask', 'Ruby on Rails'] },
  { category: 'Databases', items: ['PostgreSQL', 'MongoDB', 'Firebase'] },
  { category: 'Cloud', items: ['AWS', 'Azure', 'GCP'] },
]

export const bio: readonly string[] = [
  "I'm Vincent Le, a developer currently pursuing a Master's in Computer Science at Columbia University. My path here has been a blend of technology, creativity, and medicine.",
  'As an undergraduate at Columbia I double-majored in Pre-Medicine and Music, driven by a love for both healing and harmony. That led me to music therapy, where I researched the therapeutic uses of music.',
  'After graduating I worked in clinical research at NYU, specializing in pain management. Medical school seemed like the natural next step, but I pivoted to web development, teaching myself first and then sharpening my skills through online courses.',
  "Now I'm in Columbia's CS Master's program, focused on machine learning. I've been the lead mobile developer for Hyve, a social event scheduling app, and a freelance developer automating 1031 exchanges for a real estate firm.",
  "When I'm not coding, I'm making music or exploring where technology meets art. If you have a project that bridges creativity and computation, I'd love to hear about it.",
]
