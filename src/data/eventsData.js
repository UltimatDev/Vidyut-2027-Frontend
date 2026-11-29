export const EVENTS_DATA = [
  {
    id: 'comp-robowars',
    slug: 'robowars-15kg',
    type: 'competition',
    title: 'ROBOWARS 15KG',
    category: 'ROBOTICS',
    day: 'DAY 1',
    dateLabel: '22 JAN',
    teamSize: '2–5 MEMBERS',
    prizeOrCert: '₹60,000 PRIZE',
    venue: 'MAIN ARENA',
    time: '10:30 AM',
    fee: '₹800 / TEAM',
    featured: true,
    poster: '/images/events/robowars.webp',
    tagline: 'Full-contact combat robotics inside the polycarbonate cage.',
    description:
      'Design, wire, and pilot a 15kg combat robot through knockout brackets. Judges score aggression, weapon damage, and control.',
    highlights: ['15kg weight limit + 2% tolerance', '3-minute knockout rounds', 'Safety inspection mandatory at 8:30 AM'],
  },
  {
    id: 'comp-hack-change',
    slug: 'code-for-change-hackathon',
    type: 'competition',
    title: 'BE THE CHANGE HACK',
    category: 'AI & CODING',
    day: 'DAY 1',
    dateLabel: '22 JAN',
    teamSize: '2–4 MEMBERS',
    prizeOrCert: '₹45,000 PRIZE',
    venue: 'CSE BLOCK LAB 1',
    time: '09:00 AM',
    fee: '₹400 / TEAM',
    featured: true,
    poster: '/images/events/hackathon.webp',
    tagline: '24-hour sustainability & civic-tech build sprint.',
    description:
      'Ship a working prototype addressing urban waste, clean energy, or campus mobility within 24 hours.',
    highlights: ['24-hour overnight build', 'Live mentor checkpoints', 'Open API & hardware track'],
  },
  {
    id: 'ws-genai-agents',
    slug: 'autonomous-ai-agents-workshop',
    type: 'workshop',
    title: 'AGENTIC AI SYSTEMS',
    category: 'AI & CODING',
    day: 'DAY 1',
    dateLabel: '22 JAN',
    teamSize: 'INDIVIDUAL',
    prizeOrCert: 'CERTIFIED',
    venue: 'SEMINAR HALL A',
    time: '10:00 AM',
    fee: '₹499',
    featured: true,
    poster: '/images/events/ai-agents.webp',
    tagline: 'Build tool-calling LLM pipelines and local RAG workflows.',
    description:
      'Hands-on session covering structured outputs, vector retrieval, evaluation harnesses, and deploying lightweight inference APIs.',
    highlights: ['Bring your laptop (Python 3.11+)', 'Starter repo & API credits included', 'Signed participation certificate'],
  },
  {
    id: 'ws-blender-shader',
    slug: 'stylized-3d-dither-shaders',
    type: 'workshop',
    title: 'RETRO 3D & SHADERS',
    category: 'DESIGN & MEDIA',
    day: 'DAY 2',
    dateLabel: '23 JAN',
    teamSize: 'INDIVIDUAL',
    prizeOrCert: 'CERTIFIED',
    venue: 'MEDIA LAB 2',
    time: '01:30 PM',
    fee: '₹399',
    featured: false,
    poster: '/images/events/blender-shader.webp',
    tagline: 'Craft PS1/CRT dither shaders and low-poly assets in Blender.',
    description:
      'Learn node-based halftone shading, pixelation post-processing, and optimized WebGL asset export pipelines.',
    highlights: ['Blender 4.x node templates provided', 'Export-ready .glb asset pack', 'No prior shader coding needed'],
  },
  // Add up to ~60 total entries here
].map((event) => ({
  ...event,
  // Pre-compute search string once at startup for O(1)-feel filtering
  _searchIndex: `${event.title} ${event.category} ${event.tagline} ${event.day} ${event.venue}`.toLowerCase(),
}));

export const getEventsByType = (type) =>
  EVENTS_DATA.filter((item) => item.type === type);

export const derivedShowcaseConfig = {
  workshops: EVENTS_DATA.filter((e) => e.type === 'workshop' && e.featured),
  competitions: EVENTS_DATA.filter((e) => e.type === 'competition' && e.featured),
};