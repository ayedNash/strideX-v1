export const nav = [
  ['Overview', 'overview'],
  ['Technology', 'technology'],
  ['Features', 'features'],
  ['Specifications', 'specifications'],
  ['About', 'about'],
] as const
export const research = {
  sample: 20,
  period: '4–17 November 2026',
  results: [
    { percent: 75, label: 'Frequently check their phone during exercise' },
    { percent: 70, label: 'Find carrying a phone uncomfortable' },
    { percent: 40, label: 'Struggle to check speed and distance' },
    { percent: 35, label: 'Find it difficult to monitor performance' },
  ],
}
export const features = [
  [
    'AR Heads-Up Display',
    'See training metrics in your line of sight while keeping your hands free.',
  ],
  [
    'Virtual Pacer',
    'Compare your accumulated distance with a pacer moving at your chosen target.',
  ],
  [
    'Performance Monitoring',
    'Follow pace, distance and elapsed time throughout a session.',
  ],
  [
    'Navigation Assistance',
    'Preview directional cues alongside your training information.',
  ],
  [
    'Wireless Connectivity',
    'Explore a proposed connection to compatible devices. Supported devices are still under review.',
  ],
  [
    'Running and Cycling Modes',
    'Switch between minutes per kilometre on foot and kilometres per hour on the bike.',
  ],
]
export const specs = [
  ['Product name', 'StrideX'],
  ['Product category', 'AR sports glasses concept'],
  ['Display technology', 'Proposed AR heads-up display'],
  ['Virtual Pacer technology', 'Target-based visual pacing concept'],
  ['Supported activities', 'Running and cycling (intended)'],
  ['Connectivity', 'Wireless proposed; protocol to be confirmed'],
  ...[
    'Sensors',
    'Battery capacity',
    'Operating duration',
    'Frame material',
    'Lens material',
    'Product dimensions',
    'Product weight',
    'Charging method',
    'Device compatibility',
  ].map((name) => [name, 'To be confirmed']),
  ['Development status', 'ENT600 NPD prototype concept'],
]
export const team: {
  name: string
  position: string
  responsibility: string
  photo?: string
}[] = Array.from({ length: 5 }, () => ({
  name: 'Name to be confirmed',
  position: 'Position pending',
  responsibility: 'Responsibility pending',
}))
export const faq = [
  [
    'What is StrideX?',
    'StrideX is a PaceNova Technologies sports eyewear concept that combines a heads-up display with visual pacing guidance.',
  ],
  [
    'How does the Virtual Pacer work?',
    'Choose a target pace or speed. The simulation tracks the distance covered by you and by a virtual athlete moving at that target. The gap shows who is ahead.',
  ],
  [
    'Does StrideX support running and cycling?',
    'Both activities are part of the proposed design and can be explored in the simulator.',
  ],
  [
    'Does StrideX require a smartphone?',
    'Device requirements and compatibility are to be confirmed. The showroom runs in a web browser.',
  ],
  [
    'What information can the AR HUD display?',
    'The concept preview shows current and target pace or speed, distance, heart rate, elapsed time, navigation cues and pacer status.',
  ],
  [
    'Is StrideX commercially available?',
    'StrideX is currently an academic NPD prototype concept. Commercial availability has not been announced.',
  ],
  [
    'Can customers purchase StrideX?',
    'There is no ordering or pre-order programme. Pricing and release plans are unconfirmed.',
  ],
  [
    'Is the website connected to an actual device?',
    'All training metrics in the showroom are simulated. The website does not access sensors or GPS.',
  ],
]
