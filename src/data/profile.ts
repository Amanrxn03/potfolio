import type { CategoryMeta } from '../types/portfolio';

export const PROFILE = {
  name: 'AMANDEEP PRADHAN',
  shortName: 'AMANDEEP',
  roleTitle: 'VIDEO EDITOR / VISUAL STORYTELLER',
  roles: [
    'Video Editor',
    'Visual Storyteller',
    'Cinematographer',
    'Creative Content Creator',
  ],
  location: 'Gurugram, India',
  headline: 'TURNING FRAMES INTO STORIES.',
  supportingLine: 'Crafting cinematic visuals, meaningful stories, and unforgettable experiences.',
  introHeading: 'I CREATE VISUAL EXPERIENCES.',
  introBody:
    'I am a video editor and visual storyteller passionate about transforming ideas into compelling visual experiences. My work combines cinematic editing, storytelling, motion, and creativity to create content that connects with audiences.',
  professionalIntro:
    'I create cinematic visual experiences through storytelling, editing, motion, and creative direction. From brand films and promotional videos to real estate films and social media content, I transform ideas into engaging visual stories.',
  aboutBio:
    'Based in Gurugram, India, I work across the full visual pipeline — framing shots on set, building pacing and rhythm in the timeline, shaping mood through colour grading and sound design, and tailoring stories for brand campaigns, real estate showcases, podcasts, and high-retention short-form social media.',
  showreelHeading: 'MY VISUAL WORLD.',
  contactHeading: 'HAVE A STORY TO TELL?',
  contactSupporting: "Let's create something worth watching.",
  links: {
    linkedin: 'https://www.linkedin.com/in/amandeep-pradhan-31ba932a4/',
    // Editable contact placeholders — replace with your live email and Instagram handle
    email: 'amandeep.pradhan.edit@example.com',
    emailIsPlaceholder: true,
    instagramHandle: '@amandeep.frames',
    instagramUrl: 'https://www.instagram.com/',
    instagramIsPlaceholder: true,
    driveArchive: 'https://drive.google.com/drive/folders/1_ZQgPUFYbabGJ1nuFbuq2Lt25NWq9XQN?usp=drive_link',
  },
} as const;

export const EXPERIENCES = [
  {
    company: 'Pro Housypoint Tech Solutions Pvt. Ltd.',
    role: 'Videography & Video Editing Intern',
    period: 'August 2026 – January 2027',
    primary: true,
    responsibilities: [
      'Corporate and promotional video production.',
      'Real estate videography and cinematic editing.',
      'Social media content creation.',
      'Brand storytelling and promotional campaigns.',
      'Video editing, colour grading, and post-production.',
    ],
  },
  {
    company: 'Prodigy Infotech',
    role: 'Software Developer Intern',
    period: 'June 2025 – July 2025',
    primary: false,
    responsibilities: [
      'Earlier software engineering internship grounding technical problem-solving and digital production workflows.',
    ],
  },
] as const;

export const SKILL_GROUPS = [
  {
    title: 'VIDEO PRODUCTION',
    items: ['Videography', 'Cinematography', 'Camera Composition', 'Visual Storytelling'],
  },
  {
    title: 'POST-PRODUCTION',
    items: ['Video Editing', 'Colour Grading', 'Sound Design', 'Motion Graphics'],
  },
  {
    title: 'CREATIVE',
    items: ['Brand Storytelling', 'Social Media Content', 'Promotional Films', 'Creative Direction'],
  },
  {
    title: 'TOOLS',
    items: ['DaVinci Resolve', 'CapCut', 'Adobe Premiere Pro', 'After Effects'],
  },
] as const;

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: 'all',
    label: 'ALL WORK',
    shortLabel: 'ALL',
    description: 'Complete curated archive across commercial films, cinematography, podcasts, and reels.',
  },
  {
    slug: 'ads-promotional',
    label: 'ADS & PROMOTIONAL VIDEOS',
    shortLabel: 'ADS & PROMOS',
    description: 'Brand spots, real estate films, healthcare messaging, and promotional campaign cuts.',
  },
  {
    slug: 'cinematography',
    label: 'CINEMATOGRAPHY',
    shortLabel: 'CINEMATOGRAPHY',
    description: '4K & high-frame-rate atmospheric compositions, camera movement, and visual studies.',
  },
  {
    slug: 'podcast-editing',
    label: 'PODCAST EDITING',
    shortLabel: 'PODCASTS',
    description: 'Long-form conversation highlights, pacing, and dynamic multi-beat social clips.',
  },
  {
    slug: 'reels-short-form',
    label: 'REELS & SHORT-FORM CONTENT',
    shortLabel: 'REELS',
    description: 'Rhythmic vertical edits, hooks, transitions, and high-retention social storytelling.',
  },
];
