# The Washington Monument — Advent of AI Slop, day 11

A photoreal Washington Monument in the browser, built with three.js. The obelisk stands on a
grassy hill over a seamless green studio cloth, ringed by its circle of US flags. A pane on the
left lists ten true facts; clicking **Next** flies the camera to the part of the monument each fact
is about and sets a scene transform that illustrates it (a cutaway, crack decals, cattle, a
height dimension line, a glowing quarry band, and more).

Orbit by dragging, zoom by scrolling/pinching, and step through facts with the buttons, the dots,
or the arrow keys. On phones the pane becomes a bottom sheet.

## Run it

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build    # typecheck + build to dist/
pnpm preview  # serve dist/
```

## Sources

Facts (each in the pane carries its publisher + link; full research log in the workspace notes):

- National Park Service — History & Culture: <https://www.nps.gov/wamo/learn/historyculture/index.htm>
- NPS — Construction timeline: <https://www.nps.gov/wamo/learn/historyculture/monumentconstruction.htm>
- NPS — FAQs: <https://www.nps.gov/wamo/faqs.htm>
- NPS — 2011 Earthquake: <https://www.nps.gov/wamo/learn/historyculture/earthquake.htm>
- NPS — "The Point of the Matter" (aluminum cap): <https://www.nps.gov/articles/000/wamocap.htm>
- U.S. National Archives, *Prologue*: <https://www.archives.gov/publications/prologue/2016/spring/monument>,
  <https://www.archives.gov/publications/prologue/2014/summer/aluminum-tip-monument>
- Smithsonian NMAH: <https://americanhistory.si.edu/explore/stories/washington-monument-view-museum>
- NOAA National Geodetic Survey: <https://www.ngs.noaa.gov/surveys/ngs/wm2013/>,
  leveling report <https://www.ngs.noaa.gov/PUBS_LIB/WashingtonMallLevelingReport.pdf>
- JOM (TMS): <https://www.tms.org/pubs/journals/JOM/9511/Binczewski-9511.html>
- U.S. GPO / govinfo, House Doc. No. 528 (1933): <https://www.govinfo.gov/content/pkg/SERIALSET-09677_00_00-002-0528-0000/pdf/SERIALSET-09677_00_00-002-0528-0000.pdf>
- "Washington Monument: A History" (NPS history publication): <https://npshistory.com/publications/wamo/history/chap3.htm>

Dimensions (HABS DC-428 measured data): 555 ft 5⅛" total; 55 ft 1½" square base tapering to
34 ft 5½" at 500 ft; 55 ft pyramidion; 2 ft marble courses; 150 ft quarry colour band.

Reference imagery (Wikimedia Commons, public domain / CC): full views, the 1885 section &
elevation engraving, HABS entrance photograph, and 19th-century construction photographs.

## How it was made

- Model: Qwen 4 (strata). Agent: OpenCode.
- Tokens (main session `ses_d9875a9daffefOvYH4hrarOhp1`, as of this push): 1,298,880 in /
  37,658 out / 50,916 reasoning / 11,176,263 cache-read. The fact-research ran as a subagent
  (`ses_d9873e418ffdxFIDMB0Pxys0jx`: 90,426 in / 13,556 out / 26,026 reasoning).
- Rendering: three.js with a world-space procedural marble shader (bed joints, per-block tint,
  veins, weathering, the 150 ft band), a PMREM sky environment for the aluminum tip, ACES tone
  mapping, and per-fact clip-plane / decal / prop transforms. No downloaded 3D models; the
  monument is built from measured primitives.