import type { DailyIssue } from '../types';

export const FALLBACK_CURRENT_ISSUE: DailyIssue = {
  date: '2026-12-19',
  issueNumber: 42,
  dateLabel: 'Dec 19',
  setups: [
    {
      id: '2026-12-19-s1',
      category: 'CORPORATE SUBTEXT',
      setup:
        '“No rush on this at all—whenever you get a quiet five minutes before Thursday morning.”',
      options: [
        'Take the rest of the week to reflect deeply on quality.',
        'It was already late twenty minutes ago and I am refreshing my inbox.',
        'This task genuinely takes under three hundred seconds.',
        'Thursday afternoon is also completely fine.',
      ],
      answerIndex: 1,
      hint: "Count how many hard deadlines are disguised inside the phrase 'no rush.'",
      reaction:
        "In workplace physics, 'no rush' and a specific weekday morning cannot occupy the same sentence peacefully.",
    },
    {
      id: '2026-12-19-s2',
      category: 'DEADPAN WORDPLAY',
      setup:
        'A boutique hotel describes your room as featuring “intimate heritage proportions and lively courtyard acoustics.”',
      options: [
        'A historic corner suite overlooking a private string quartet.',
        'Your suitcase only opens on the bed, directly above a 5 a.m. bottle alley.',
        'Original 19th-century oil paintings in a soundproofed garden wing.',
        'Complimentary espresso served on a wrap-around terrace.',
      ],
      answerIndex: 1,
      hint: "Translate 'intimate proportions' into square footage and 'lively acoustics' into glass recycling.",
      reaction:
        'Hospitality copywriting remains the noble art of charging extra for structural claustrophobia.',
    },
    {
      id: '2026-12-19-s3',
      category: 'SOCIAL TRANSLATION',
      setup:
        'At 9:14 p.m., your host slaps both knees simultaneously, exhales “Welp,” and gazes mildly toward the coat rack.',
      options: [
        'They are warming up before uncorking a second bottle of wine.',
        'They would love forty-five more minutes on municipal zoning.',
        'Collect your jacket within ninety seconds and vacate the premises.',
        'They suddenly remembered an inspiring childhood memory.',
      ],
      answerIndex: 2,
      hint: 'In polite domestic law, a synchronized double knee-slap carries the force of an eviction notice.',
      reaction:
        "Anthropologists confirm 'Welp' is the gentlest legal method of turning off the porch light while guests are still indoors.",
    },
    {
      id: '2026-12-19-s4',
      category: 'MODERN LITERALISM',
      setup:
        'The self-checkout register chirps “Unexpected item in the bagging area” half a second after telling you to bag your item.',
      options: [
        'The scale is marveling at your bold seasonal produce selection.',
        'The machine ordered you to place it there and is now shocked you obeyed.',
        'You accidentally scanned an invisible heirloom tomato.',
        'A nearby attendant is thrilled to sprint over and congratulate you.',
      ],
      answerIndex: 1,
      hint: 'Consider who specifically instructed you to use the bagging area two seconds earlier.',
      reaction:
        'Nothing builds weekday resilience quite like being publicly accused of theft by a scale with short-term amnesia.',
    },
  ],
  poll: {
    id: '2026-12-19-poll',
    question:
      'Someone you vaguely know waves from 45 feet down a long corridor. What is your tactical move?',
    options: [
      'Wave back immediately, then endure 9 seconds of silent closing distance',
      'Inspect an urgent imaginary text until roughly 7 feet out',
      'Glance behind yourself to verify they meant someone more popular',
      'Deliver one solemn lighthouse nod and accelerate slightly',
    ],
    baseVotes: [384, 742, 219, 455],
    verdict:
      "Tactical phone acting remains civilization's primary defense against sustained corridor eye contact.",
  },
};

export const FALLBACK_ARCHIVE_ISSUES: DailyIssue[] = [
  {
    date: '2026-12-18',
    issueNumber: 41,
    dateLabel: 'Dec 18',
    setups: [
      {
        id: 'fallback-2026-12-18-s1',
        category: 'CORPORATE SUBTEXT',
        setup:
          '“I’d love to challenge our assumptions here and keep this super high-level.”',
        options: [
          'I read every footnote of your forty-page specification.',
          'I did not open the attachment before joining this call.',
          'Let us review the raw spreadsheet formulas row by row.',
          'Your budget was approved ten minutes ago.',
        ],
        answerIndex: 1,
        hint: "Notice how 'high-level' conveniently hovers above every detail inside the unread PDF.",
        reaction:
          "'Strategic altitude' remains the cleanest executive synonym for skimming the subject line in the elevator.",
      },
      {
        id: 'fallback-2026-12-18-s2',
        category: 'MENU SUBTEXT',
        setup:
          'A café chalkboard announces “Deconstructed Brioche Toast with Artisanal Dairy Reduction — Market Price.”',
        options: [
          'A Michelin tasting course flown in from Lyon.',
          'Unassembled bread and warm butter for nineteen dollars.',
          'Complimentary sourdough refills for the table.',
          'A family recipe unchanged since 1894.',
        ],
        answerIndex: 1,
        hint: "'Deconstructed' means the kitchen handed you the assembly labor at a markup.",
        reaction:
          "'Market price' on toast implies bread futures fluctuated violently since 8:30 a.m.",
      },
      {
        id: 'fallback-2026-12-18-s3',
        category: 'DEADPAN WORDPLAY',
        setup:
          'A contractor squints at your bathroom tile, inhales through clenched teeth, and asks, “Who did this work originally?”',
        options: [
          'They wish to nominate the previous installer for a design award.',
          'Your invoice just doubled before a single wrench left the truck.',
          'The repair requires one quick turn of an Allen key.',
          'They are offering a neighborly discount out of sympathy.',
        ],
        answerIndex: 1,
        hint: "Every sharp intake of breath through a tradesperson's teeth adds roughly four hundred dollars.",
        reaction:
          'Even if they installed it themselves in 2019, they remain appalled by whoever did it.',
      },
      {
        id: 'fallback-2026-12-18-s4',
        category: 'SOCIAL TRANSLATION',
        setup:
          'A friend replies “Haha totally, we HAVE to catch up soon!!” without naming a month, week, or hemisphere.',
        options: [
          'Clear your Saturday evening immediately.',
          'See you accidentally in a pharmacy aisle in 2028.',
          'They are currently booking a table for two.',
          'Expect a calendar invite before noon.',
        ],
        answerIndex: 1,
        hint: 'Measure sincerity by the ratio of exclamation marks to actual calendar dates.',
        reaction:
          "'Soon' without a Tuesday attached is a gentle monument to theoretical friendship.",
      },
    ],
    poll: {
      id: 'fallback-2026-12-18-poll',
      question:
        'The barista spins the tablet around for a 22% tip after handing you an unopened canned sparkling water. You:',
      options: [
        'Tap 20% in a fugue state of eye-contact cowardice',
        "Tap 'Custom' with the focused guilt of a bank safecracker",
        "Hit 'No Tip' cleanly while staring straight at the pastry case",
        'Swear off hydration outside the home forever',
      ],
      baseVotes: [685, 310, 440, 265],
      verdict:
        'Swivel-screen guilt continues to outperform willpower across metropolitan coffee counters.',
    },
  },
];
