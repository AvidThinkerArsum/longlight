# Longlight

A demo landing page for a fictional wedding venue: a barn and five acres in Woodinville, WA.
One daytime photograph of the barn plays a whole wedding day as you scroll, from 3:30 pm to
the sparkler send-off, with the real sunset for the configured town.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to out/
```

## About this demo

Longlight is invented. It shows how one photograph, a real sunset calculation and a
seven-day date hold can turn a wedding venue's page into something a couple can play with.
It is a Next.js static export (`output: "export"`), built with Tailwind and Framer Motion, and it
deploys to GitHub Pages on every push to `main`.

No email address appears on the page: the letters and every call to action lead to the hold
form, so the demo never shows a fake inbox. `email` in `lib/site.ts` is kept for a real client.

To see the page as it was before the December upgrade:

```bash
git checkout pre-upgrade
```

## Making it someone else's

Everything a client changes is in `lib/site.ts`:

- name, town, state, lat/lon and time zone (every mention and every sunset follows the town)
- phone, email, owners
- photo URLs (Pexels, hotlinked) and credits
- prices, packages, the five spaces, the run of show
- `showConceptBanner`: shows "Unofficial concept for {name}, not affiliated" and tags every
  invented figure "sample"
- the hero calibration, in photo pixels: skyline, window panes, lamps, sun track, focal stops

Availability is sample data from `scripts/make-availability.mjs` (seeded, deterministic):
`node scripts/make-availability.mjs` rewrites `lib/availability.json`.

### Calibrating a new photo

Run `npm run dev` and open `/?calibrate`. The photo is shown whole with the current
calibration and the computed sky and cloud masks; click to read off points in photo pixels.
`/?calibrate&photo=<url>` does the same for any photo. A photo with no sky: set
`hero.hasSky` to `false` and the sky layers switch off.

## First screen, enquiries and accessibility

- The hero's headline, promise, from-price and **Check a date** button are plain
  server-rendered text over a sky-and-lawn gradient, so they show before the photo or any
  script. The photo is preloaded with high priority, with a 480px copy underneath.
- Every call to action ends at the hold form (`components/Hold.tsx`): it validates names,
  email and an optional phone, then shows "Thanks, Name. We'll reply within one business
  day." **It sends nothing anywhere**: there is no fetch and no mailto. Wire it to a real
  inbox or CRM when the venue is real.
- Animated headings keep each word in the DOM once, so screen readers read them once.
  Reduced motion gets a still hero, no word rise and no smooth scrolling.
- Phones (375 px): no sideways scroll, 44 px tap targets, and a fixed Call / Check a date bar.

## How the hero works

- **Stage** (`components/stage/Stage.tsx`): one box the photo's own size; every overlay is
  written in photo pixels, and the parent applies a single cover-plus-camera transform.
- **Grades**: copies of the same `<img>` under different CSS filters, cross-faded.
- **Sky** (`lib/masks.ts`): a mask computed once on a canvas from the bright pixels above the
  skyline. It holds the tints, the clouds and the sun, so nothing stains the roof.
- **Windows**: each pane's glow is built from that pane's own pixels, so frames and mullions
  stay dark.
- **Light** (`lib/light.ts`): every layer's opacity as a function of minutes from sunset.
- **Sunset** (`lib/sun.ts`): NOAA solar equations.
- Only transform and opacity animate. Reduced motion gets the lit 9:40 pm frame as a still.
