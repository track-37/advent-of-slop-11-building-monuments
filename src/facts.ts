// The ten best facts (ranked in research/day11-facts.md), each with its source, the monument
// part it concerns, a camera viewpoint, and the scene transform that illustrates it.
// Text is condensed from the sourced research; every fact keeps its publisher + URL.

export type Viewpoint = { pos: [number, number, number]; target: [number, number, number] };
export type TransformKey = 'none' | 'glint' | 'plumb' | 'cattle' | 'ticks' | 'cracks' | 'marker' | 'band' | 'cutaway';

export type Fact = {
  n: number;
  title: string;
  text: string;
  sources: Array<{ publisher: string; url: string }>;
  part: string;
  view: Viewpoint;
  transform: TransformKey;
};

export const FACTS: Fact[] = [
  {
    n: 1,
    title: "The Pope's Stone",
    text:
      "On the night of March 5–6, 1854, Know-Nothings stole a marble gift from Pope Pius IX — stone from the 2,000-year-old Temple of Concord in Rome — and threw it into the Potomac. It was never recovered; a replacement stone went in in 1982.",
    sources: [
      { publisher: 'NPS history publication', url: 'https://npshistory.com/publications/wamo/history/chap3.htm' },
      { publisher: 'Smithsonian NMAH', url: 'https://americanhistory.si.edu/explore/stories/washington-monument-view-museum' },
    ],
    part: 'lower shaft',
    view: { pos: [45, 45, 35], target: [0, 40, 0] },
    transform: 'none',
  },
  {
    n: 2,
    title: 'The Know-Nothing years',
    text:
      'The nativist Know-Nothing Party seized the Monument Society, added 26 feet of marble the master mason had rejected (later ripped out), and killed a $200,000 congressional appropriation — stalling the monument for over two decades.',
    sources: [
      { publisher: 'National Park Service', url: 'https://www.nps.gov/wamo/learn/historyculture/index.htm' },
      { publisher: 'U.S. National Archives, Prologue', url: 'https://www.archives.gov/publications/prologue/2016/spring/monument' },
    ],
    part: 'lower shaft',
    view: { pos: [30, 60, 40], target: [0, 50, 0] },
    transform: 'none',
  },
  {
    n: 3,
    title: 'The aluminum apex',
    text:
      'The 8.9-inch aluminum tip set on December 6, 1884 was the world’s largest aluminum casting, priced like silver (~$1.10/oz), displayed without permission at Tiffany’s, and nearly volunteered for a 1941 WWII scrap drive.',
    sources: [
      { publisher: 'NPS, "The Point of the Matter"', url: 'https://www.nps.gov/articles/000/wamocap.htm' },
      { publisher: 'U.S. National Archives, Prologue', url: 'https://www.archives.gov/publications/prologue/2014/summer/aluminum-tip-monument' },
      { publisher: 'JOM (TMS)', url: 'https://www.tms.org/pubs/journals/JOM/9511/Binczewski-9511.html' },
    ],
    part: 'apex',
    view: { pos: [18, 170, 18], target: [0, 167, 0] },
    transform: 'glint',
  },
  {
    n: 4,
    title: 'The lean that was un-leaned',
    text:
      'The unfinished stub settled out of plumb, leaning 1¾ inches to the north. During the 1879–80 foundation underpinning, engineers restored it to vertical by carefully increasing loads at the proper points and times.',
    sources: [
      { publisher: 'U.S. House Doc. No. 528 (1933), via govinfo', url: 'https://www.govinfo.gov/content/pkg/SERIALSET-09677_00_00-002-0528-0000/pdf/SERIALSET-09677_00_00-002-0528-0000.pdf' },
      { publisher: 'U.S. National Archives, Prologue', url: 'https://www.archives.gov/publications/prologue/2016/spring/monument' },
    ],
    part: 'foundation',
    view: { pos: [26, 6, 18], target: [0, 3, 0] },
    transform: 'plumb',
  },
  {
    n: 5,
    title: 'A Civil War cattle pasture',
    text:
      'In 1861 the grounds became the "Washington National Monument Cattle Yard": cattle, sheep and pigs grazed at the base of the unfinished stub while the Civil War consumed the nation.',
    sources: [
      { publisher: 'National Park Service', url: 'https://www.nps.gov/wamo/learn/historyculture/monumentconstruction.htm' },
      { publisher: 'NPS history publication', url: 'https://npshistory.com/publications/wamo/history/chap3.htm' },
    ],
    part: 'grounds',
    view: { pos: [70, 12, 70], target: [0, 4, 0] },
    transform: 'cattle',
  },
  {
    n: 6,
    title: 'Tallest building in the world',
    text:
      'Completed in 1884 the monument was the tallest building in the world — surpassing Cologne Cathedral — and it remains the world’s tallest free-standing masonry structure.',
    sources: [
      { publisher: 'National Park Service', url: 'https://www.nps.gov/wamo/learn/historyculture/index.htm' },
      { publisher: 'JOM (TMS)', url: 'https://www.tms.org/pubs/journals/JOM/9511/Binczewski-9511.html' },
    ],
    part: 'whole',
    view: { pos: [0, 90, 320], target: [0, 85, 0] },
    transform: 'ticks',
  },
  {
    n: 7,
    title: 'The 2011 earthquake',
    text:
      'The magnitude 5.8 earthquake of August 23, 2011 threw visitors about on the observation deck and cracked stone throughout the shaft. The monument closed for 32 months and reopened in spring 2014.',
    sources: [
      { publisher: 'NPS, 2011 Earthquake', url: 'https://www.nps.gov/wamo/learn/historyculture/earthquake.htm' },
      { publisher: 'NOAA NGS leveling report', url: 'https://www.ngs.noaa.gov/PUBS_LIB/WashingtonMallLevelingReport.pdf' },
    ],
    part: 'upper shaft',
    view: { pos: [45, 120, 35], target: [0, 118, 0] },
    transform: 'cracks',
  },
  {
    n: 8,
    title: 'The cornerstone time capsule',
    text:
      'The July 4, 1848 cornerstone — a 24,500-lb marble block — hid a zinc case of 71 newspapers, coins and documents, laid before some 20,000 people including President Polk, Dolley Madison and a young Abraham Lincoln.',
    sources: [
      { publisher: 'National Park Service', url: 'https://www.nps.gov/wamo/learn/historyculture/monumentconstruction.htm' },
      { publisher: 'U.S. National Archives, Prologue', url: 'https://www.archives.gov/publications/prologue/2016/spring/monument' },
    ],
    part: 'foundation',
    view: { pos: [18, 4, 12], target: [8, 1.5, 0] },
    transform: 'marker',
  },
  {
    n: 9,
    title: 'Three quarries, three marbles',
    text:
      'Three quarries supplied three marbles. The brown-streaked beltline one-third of the way up is Massachusetts stone, and wind, rain and erosion make the two main phases weather to different colors.',
    sources: [
      { publisher: 'National Park Service', url: 'https://www.nps.gov/wamo/learn/historyculture/index.htm' },
      { publisher: 'NPS FAQs', url: 'https://www.nps.gov/wamo/faqs.htm' },
    ],
    part: 'lower shaft',
    view: { pos: [30, 50, 26], target: [0, 46, 0] },
    transform: 'band',
  },
  {
    n: 10,
    title: '896 steps and a steam elevator',
    text:
      'There are 896 steps to the 500-foot observation deck, closed to climbers since 1976. The original steam elevator took 10–12 minutes to the top, and 193 commemorative stones line the interior.',
    sources: [
      { publisher: 'National Park Service', url: 'https://www.nps.gov/wamo/faqs.htm' },
      { publisher: 'Smithsonian NMAH', url: 'https://americanhistory.si.edu/explore/stories/washington-monument-view-museum' },
    ],
    part: 'observation deck',
    view: { pos: [40, 152, 30], target: [0, 150, 0] },
    transform: 'cutaway',
  },
];