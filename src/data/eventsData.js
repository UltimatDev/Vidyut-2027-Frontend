const RAW_EVENTS = [
  {
    id: 'comp-robowars',
    slug: 'robowars-15kg',
    type: 'competition',
    title: 'ROBOWARS 15KG',
    category: 'ROBOTICS',
    pattern: 'robotics',
    status: 'OPEN',
    day: 'DAY 1',
    dateLabel: '22 JAN',
    isoDate: '2027-01-22',
    timeLabel: '10:30 AM – 04:30 PM',
    startMinutes: 630,
    endMinutes: 990,
    deadline: '18 JAN 2027',
    teamSize: '2–5 MEMBERS',
    teamMax: 5,
    prizeOrCert: '₹60,000 PRIZE',
    prizeValue: 60000,
    fee: '₹800 / TEAM',
    venue: 'MAIN ARENA',
    tag: 'FLAGSHIP',
    featured: true,
    poster: '/images/events/robowars.webp',
    tagline: 'Full-contact combat robotics inside the polycarbonate cage.',
    description:
      'Design, wire, and pilot a 15kg combat robot through knockout brackets. Judges score aggression, active weapon damage, and arena control.',
    highlights: [
      '15kg weight limit with 2% tolerance',
      '3-minute knockout rounds',
      'Mandatory bot safety inspection at 08:30 AM',
    ],
    rules: [
      {
        heading: 'Arena & Safety Compliance',
        items: [
          'All bots must have an externally accessible master kill switch.',
          'Flame-based weapons, untethered projectiles, and entanglement devices are prohibited.',
          'LiPo batteries must be housed inside a rigid protective chassis compartment.',
        ],
      },
      {
        heading: 'Judging & Scoring',
        items: [
          'Knockout occurs if a bot fails to show translational movement for 10 seconds.',
          'Judges split 100 points across Damage (45), Aggression (30), and Control (25).',
        ],
      },
    ],
  },
  {
    id: 'comp-hack-change',
    slug: 'be-the-change-hack',
    type: 'competition',
    title: 'BE THE CHANGE HACK',
    category: 'AI & CODING',
    pattern: 'coding',
    status: 'CLOSING_SOON',
    day: 'DAY 1',
    dateLabel: '22 JAN',
    isoDate: '2027-01-22',
    timeLabel: '09:30 AM – 09:30 AM (+1D)',
    startMinutes: 570,
    endMinutes: 1200,
    deadline: '16 JAN 2027',
    teamSize: '2–4 MEMBERS',
    teamMax: 4,
    prizeOrCert: '₹45,000 PRIZE',
    prizeValue: 45000,
    fee: '₹400 / TEAM',
    venue: 'CSE LAB BLOCK 1',
    tag: '24H SPRINT',
    featured: true,
    poster: '/images/events/hackathon.webp',
    tagline: '24-hour sustainability, climate resilience, and civic-tech build sprint.',
    description:
      'Ship a working prototype solving urban waste, clean micro-grids, or campus mobility within 24 hours with live industry mentor reviews.',
    highlights: [
      '24-hour overnight build sprint',
      'Two live mentor checkpoint evaluations',
      'Open software and hardware tracks',
    ],
    rules: [
      {
        heading: 'Submission & Code Originality',
        items: [
          'All commits must occur during the official 24-hour window in a fresh Git repository.',
          'Open-source libraries and pretrained weights are permitted if declared in README.md.',
        ],
      },
    ],
  },
  {
    id: 'comp-circuit-debug',
    slug: 'silicon-overload',
    type: 'competition',
    title: 'SILICON OVERLOAD',
    category: 'ELECTRONICS',
    pattern: 'electronics',
    status: 'OPEN',
    day: 'DAY 2',
    dateLabel: '23 JAN',
    isoDate: '2027-01-23',
    timeLabel: '11:00 AM – 02:30 PM',
    startMinutes: 660,
    endMinutes: 870,
    deadline: '20 JAN 2027',
    teamSize: '1–2 MEMBERS',
    teamMax: 2,
    prizeOrCert: '₹20,000 PRIZE',
    prizeValue: 20000,
    fee: '₹250 / TEAM',
    venue: 'VLSI & EMBEDDED LAB',
    tag: 'HARDWARE',
    featured: false,
    poster: '',
    tagline: 'Diagnose faulty PCBs and optimize microcontroller firmware against the clock.',
    description:
      'Two-stage embedded systems showdown combining oscilloscope fault isolation and bare-metal C optimization on STM32 dev boards.',
    highlights: [
      'Oscilloscopes and logic analyzers provided',
      'Round 1: Fault hunting · Round 2: Latency optimization',
    ],
    rules: [
      {
        heading: 'Lab Conduct',
        items: [
          'Personal flash drives are not permitted on lab workstations.',
          'Datasheets are provided locally on the offline test server.',
        ],
      },
    ],
  },
  {
    id: 'comp-ui-clash',
    slug: 'pixel-forge-ui',
    type: 'competition',
    title: 'PIXEL FORGE UI/UX',
    category: 'DESIGN & MEDIA',
    pattern: 'design',
    status: 'OPEN',
    day: 'DAY 3',
    dateLabel: '24 JAN',
    isoDate: '2027-01-24',
    timeLabel: '10:00 AM – 01:30 PM',
    startMinutes: 600,
    endMinutes: 810,
    deadline: '21 JAN 2027',
    teamSize: 'INDIVIDUAL',
    teamMax: 1,
    prizeOrCert: '₹15,000 PRIZE',
    prizeValue: 15000,
    fee: '₹200',
    venue: 'MEDIA STUDIO A',
    tag: 'BEGINNER FRIENDLY',
    featured: false,
    poster: '',
    tagline: 'Design an interactive civic dashboard from a live mystery brief in 3.5 hours.',
    description:
      'Craft an end-to-end interactive prototype, design tokens, and micro-interaction flow in Figma under a surprise theme revealed at kickoff.',
    highlights: [
      'Figma & Penpot permitted',
      'Judged on accessibility, hierarchy, and prototype polish',
    ],
    rules: [
      {
        heading: 'Deliverables',
        items: [
          'Submit a clickable prototype link plus a 3-slide rationale deck before 01:30 PM.',
        ],
      },
    ],
  },
  {
    id: 'ws-genai-agents',
    slug: 'agentic-ai-systems',
    type: 'workshop',
    title: 'AGENTIC AI SYSTEMS',
    category: 'AI & CODING',
    pattern: 'coding',
    status: 'OPEN',
    day: 'DAY 1',
    dateLabel: '22 JAN',
    isoDate: '2027-01-22',
    timeLabel: '10:00 AM – 04:00 PM',
    startMinutes: 600,
    endMinutes: 960,
    deadline: '19 JAN 2027',
    teamSize: 'INDIVIDUAL',
    teamMax: 1,
    prizeOrCert: 'CERTIFIED',
    prizeValue: 0,
    fee: '₹499',
    venue: 'SEMINAR HALL A',
    tag: 'HANDS-ON LAB',
    featured: true,
    poster: '/images/events/ai-agents.webp',
    tagline: 'Build tool-calling LLM workflows, structured outputs, and local RAG pipelines.',
    description:
      'Hands-on engineering workshop covering deterministic tool use, hybrid vector retrieval, evaluation harnesses, and lightweight inference deployment.',
    highlights: [
      'Bring a laptop with Python 3.11+ installed',
      'Starter repository & API sandbox credits included',
      'Verified Vidyut ’27 completion certificate',
    ],
    rules: [
      {
        heading: 'Prerequisites & Setup',
        items: [
          'Basic familiarity with Python and REST APIs is recommended.',
          'Setup instructions and Docker image links are emailed 48 hours prior.',
        ],
      },
    ],
  },
  {
    id: 'ws-retro-shaders',
    slug: 'retro-3d-dither-shaders',
    type: 'workshop',
    title: 'RETRO 3D & DITHER SHADERS',
    category: 'DESIGN & MEDIA',
    pattern: 'design',
    status: 'CLOSING_SOON',
    day: 'DAY 2',
    dateLabel: '23 JAN',
    isoDate: '2027-01-23',
    timeLabel: '01:30 PM – 05:30 PM',
    startMinutes: 810,
    endMinutes: 1050,
    deadline: '20 JAN 2027',
    teamSize: 'INDIVIDUAL',
    teamMax: 1,
    prizeOrCert: 'CERTIFIED',
    prizeValue: 0,
    fee: '₹399',
    venue: 'MEDIA LAB 2',
    tag: 'BEGINNER FRIENDLY',
    featured: true,
    poster: '',
    tagline: 'Craft CRT halftone shaders and low-poly game assets in Blender & WebGL.',
    description:
      'Build ordered Bayer dithering, CRT scanline post-processing, and lightweight .glb scenes ready for interactive browser experiences.',
    highlights: [
      'Blender 4.x shader node templates included',
      'Zero prior GLSL math experience required',
    ],
    rules: [
      {
        heading: 'Software Requirements',
        items: [
          'Install Blender 4.0 or newer before arriving at the venue.',
        ],
      },
    ],
  },
  {
    id: 'ws-ros2-nav',
    slug: 'autonomous-ros2-navigation',
    type: 'workshop',
    title: 'AUTONOMOUS ROS 2 & SLAM',
    category: 'ROBOTICS',
    pattern: 'robotics',
    status: 'OPEN',
    day: 'DAY 3',
    dateLabel: '24 JAN',
    isoDate: '2027-01-24',
    timeLabel: '09:30 AM – 03:30 PM',
    startMinutes: 570,
    endMinutes: 930,
    deadline: '21 JAN 2027',
    teamSize: '1–2 MEMBERS',
    teamMax: 2,
    prizeOrCert: 'CERTIFIED',
    prizeValue: 0,
    fee: '₹549',
    venue: 'ROBOTICS BAY 1',
    tag: 'HARDWARE KIT',
    featured: false,
    poster: '',
    tagline: 'Deploy LiDAR SLAM and Nav2 path planning on differential-drive rovers.',
    description:
      'Configure sensor transforms, map an indoor obstacle course in real time, and tune Nav2 controllers on physical LiDAR-equipped testbeds.',
    highlights: [
      'Shared LiDAR rover kits provided per pair',
      'Ubuntu 22.04 VM image supplied on USB',
    ],
    rules: [
      {
        heading: 'Hardware Handling',
        items: [
          'Lab rover kits remain on-site; participants take home full ROS 2 launch packages.',
        ],
      },
    ],
  },
];

let compCounter = 0;
let wsCounter = 0;

export const EVENTS_DATA = RAW_EVENTS.map((event) => {
  const num =
    event.type === 'workshop'
      ? String(++wsCounter).padStart(2, '0')
      : String(++compCounter).padStart(2, '0');

  const code =
    event.code || `${event.type === 'workshop' ? '#WS' : '#COMP'}-${num}`;
  const timeLabel = event.timeLabel || event.time || '10:00 AM';

  return {
    status: 'OPEN',
    isoDate: '2027-01-22',
    startMinutes: 600,
    endMinutes: 780,
    deadline: '20 JAN 2027',
    prizeValue: 0,
    teamMax: 1,
    tag: 'VIDYUT 27',
    highlights: [],
    rules: [],
    ...event,
    code,
    timeLabel,
    _searchIndex: `${event.title} ${code} ${event.category} ${event.tagline} ${event.day} ${event.venue}`.toLowerCase(),
  };
});

export const getEventsByType = (type) =>
  EVENTS_DATA.filter((item) => item.type === type);

export const derivedShowcaseConfig = {
  workshops: EVENTS_DATA.filter((e) => e.type === 'workshop' && e.featured),
  competitions: EVENTS_DATA.filter((e) => e.type === 'competition' && e.featured),
};