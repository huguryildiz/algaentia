// Research areas: each entry becomes a card on the home page; icon names come from Icon.astro
export const AREAS = [
  {
    slug: 'algal-communication',
    icon: 'network',
    // Background photo and card width in the bento grid
    img: '/research/comm-radial.webp',
    wide: false,
    title: 'Algal Communication Networks',
    short: 'Chemical, electrical, optical, mechanical and VOC-mediated signaling.',
    body: [
      'Algae sense their surroundings and respond to them through several signaling channels. We study chemical, electrical, optical and mechanical signals, and the volatile organic compounds (VOCs) that algae release into air and water.',
      'We describe each channel with communication-theoretic models: what is transmitted, how it propagates and how a receiving cell responds. This lets us treat an algal culture as a measurable information system.',
    ],
    pubs: ['mtdm-voc-2026', 'internet-of-algae-2026', 'algae-communication-2025'],
  },
  {
    slug: 'internet-of-algae',
    // The card links to the interactive lab section
    lab: true,
    icon: 'globe',
    img: '/research/ioa-network.webp',
    wide: true,
    // Scale chain shown as linked steps on the card
    steps: ['Cell', 'Population', 'Photobioreactor', 'Ecosystem'],
    title: 'Internet of Algae',
    short:
      'Multiscale communication modeling from individual algal cells to populations, photobioreactors and networked ecosystems.',
    body: [
      'The Internet of Algae framework links communication models across scales. It starts at the single cell, moves to populations and photobioreactors, and extends to networked ecosystems.',
      'End-to-end models connect a stimulus at the transmitter side to a measurable response at the receiver side. They give a common language for experiments, simulation and future bio-cyber systems.',
    ],
    pubs: ['internet-of-algae-2026', 'algae-communication-2025'],
  },
  {
    slug: 'multimodal-sensing',
    icon: 'sensing',
    img: '/research/sensing-buoy.webp',
    wide: true,
    // Sensing modes shown as separate chips (no arrows)
    modes: ['Optical', 'Electrochemical', 'Environmental'],
    title: 'Multimodal Sensing and Bio-Cyber Interfaces',
    short: 'Optical, electrochemical and environmental sensing.',
    body: [
      'Models need measurements. We combine optical, electrochemical and environmental sensors to read the state of living algal cultures over time.',
      'These interfaces connect biological signals to digital systems. They are the first step toward closed-loop monitoring and control of algal networks.',
    ],
    pubs: ['mtdm-voc-2026'],
  },
  {
    slug: 'sustainable-biotechnology',
    icon: 'leaf',
    img: '/research/sustain-coast.webp',
    wide: false,
    title: 'Sustainable Algal Biotechnology',
    short: 'Biopolymers, carbon capture and environmental applications.',
    body: [
      'Algae fix carbon, produce useful biomolecules and grow on resources that other crops cannot use. We study how communication-aware models can improve these processes.',
      'Target applications include biopolymers, carbon capture and environmental monitoring. Each application is pursued only where it can be tested and validated.',
    ],
    pubs: ['algae-communication-2025'],
  },
];

// Topics under development, shown as the second layer of the research vision
export const EMERGING = [
  'Communication-aware digital twins',
  'Multimodal sensing',
  '6G integration',
  'Bio-cyber systems',
  'Future product concepts',
];
