// Publication list: add a new object at the top to publish a new paper
export const PUBLICATIONS = [
  {
    id: 'mtdm-voc-2026',
    // Journal or Conference, short venue label, and IEEE-style source for citations
    type: 'Conference',
    venueShort: 'ACM NanoCom 2026',
    ref: 'in Proc. ACM NanoCom, 2026, pp. 127–128',
    authors: 'I. F. Akyildiz, S. Sayin, E. I. Saygili and B. D. Unluturk',
    title: 'Molecular Type Division Multiplexing via Algae Volatile Organic Compounds',
    venue: 'ACM NanoCom 2026, Association for Computing Machinery, New York, NY, USA',
    year: 2026,
    doi: '10.1145/3818305.3830272',
    // Figure from the paper, shown under the finding
    fig: { src: '/papers/mtdm-fig1.jpg', w: 1200, h: 744, alt: 'Diagram of molecular type division multiplexing: N algal VOC species are released together, diffuse with different coefficients and are decoded by one selective receptor each.', credit: 'Fig. 1 from the paper. © ACM.' },
    // One-sentence finding shown under the title
    finding: 'Treats each algal VOC species as its own sub-channel, so the bits per symbol grow linearly with the number of VOC types and decoding no longer needs equal diffusion coefficients.',
    url: 'https://dl.acm.org/doi/abs/10.1145/3818305.3830272',
  },
  {
    id: 'internet-of-algae-2026',
    // Journal or Conference, short venue label, and IEEE-style source for citations
    type: 'Journal',
    venueShort: 'IEEE TMBMC',
    ref: 'IEEE Trans. Mol. Biol. Multi-Scale Commun., vol. 12, pp. 796–816, 2026',
    authors: 'I. F. Akyildiz, S. H. Sayin, E. I. Saygili and B. D. Unluturk',
    title:
      'The Internet of Algae: End-to-End Communication-Theoretic Models for Photosynthetic Molecular Networks',
    venue: 'IEEE Transactions on Molecular, Biological, and Multi-Scale Communications, vol. 12, pp. 796–816',
    year: 2026,
    doi: '10.1109/TMBMC.2026.3711050',
    // Figure from the paper, shown under the finding
    fig: { src: '/papers/ioa-fig2.jpg', w: 1200, h: 493, alt: 'Diagram comparing an algal cell with an IoT device: nucleus, chloroplast, receptors and cilium mapped to processor, solar panel, sensors and actuator.', credit: 'Fig. 2 from the paper. © IEEE.' },
    // One-sentence finding shown under the title
    finding: 'Derives end-to-end models for four algal signaling channels and maps their reach: quorum sensing over millimeters with minutes-to-hours delay, VOCs over meters to kilometers, electrical signals over centimeters to meters, and optical signals with microsecond-to-millisecond latency.',
    url: 'https://doi.org/10.1109/TMBMC.2026.3711050',
  },
  {
    id: 'algae-communication-2025',
    // Journal or Conference, short venue label, and IEEE-style source for citations
    type: 'Journal',
    venueShort: 'IEEE TMBMC',
    ref: 'IEEE Trans. Mol. Biol. Multi-Scale Commun., vol. 11, no. 4, pp. 468–481, Dec. 2025',
    authors: 'I. F. Akyildiz, S. Sayin, E. I. Saygili and B. D. Unluturk',
    title: 'Algae Communication: Nature’s Oldest Networks for Sustainability and Biotechnology',
    venue:
      'IEEE Transactions on Molecular, Biological, and Multi-Scale Communications, vol. 11, no. 4, pp. 468–481, Dec. 2025',
    year: 2025,
    doi: '10.1109/TMBMC.2025.3615926',
    // Figure from the paper, shown under the finding
    fig: { src: '/papers/algae-comm-fig.jpg', w: 820, h: 770, alt: 'Circular diagram of macroalgae and microalgae taking in CO2 and nitrogen to make proteins, lipids, pigments and other products, ringed by applications: biofuel, energy, food packaging, tissue engineering, bioceramics, textiles, climate regulation, air purification and sustainable architecture.', credit: 'Figure from the paper. © IEEE.' },
    // One-sentence finding shown under the title
    finding: 'Reviews chemical, optical, electrical and physical signaling in algae and sets out open problems, from decoding the algal interactome to biohybrid interfaces.',
    url: 'https://doi.org/10.1109/TMBMC.2025.3615926',
  },
];
