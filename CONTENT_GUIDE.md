# Content and editing guide

How this website is put together and where to go to change things. Most edits are
"open this file, change this text, save."

## 1. How it works

This is an [Astro](https://docs.astro.build) site. Every page is built ahead of time
into plain HTML, so there's no server and very little JavaScript.

- **Pages** are files in `src/pages/`. The file's place decides its address:
  `src/pages/resume.astro` becomes `/resume`.
- **Components** in `src/components/` are the parts that pages share.
- **Projects** are one file each in `src/content/projects/`. The site builds a page
  for every file and adds it to the Work page.
- **Styles** are ordinary CSS in `src/styles/site.css`.

Pictures go in `src/assets/`. Astro makes smaller copies in the right sizes and
formats. Files in `public/` are copied as they are, so only put things there that
need a fixed address, like the résumé PDF.

## 2. Where things are

| To change | Open |
| --- | --- |
| Name, search description, email and profile links | `src/consts.ts` |
| Home page text, and which projects it shows | `src/pages/index.astro` |
| The animated dot over the “i” | `src/components/JoeName.astro` |
| Shot replay, radar measurements and trajectory | `src/components/TeeShot.astro` and `src/lib/shot-7.json` |
| Shot 7 comparison and the matched frame numbers | `src/components/ShotComparison.astro` |
| Tournament story, photos and sequence | `src/data/tournament-week.ts` and `src/components/TournamentWeek.astro` |
| Sky, seasons and snowfall | `src/components/Sky.astro` |
| Golf course and ski slope | `src/components/Desert.astro` and `src/assets/course.svg` |
| Project topics and search terms | `src/data/project-topics.ts` |
| Project filters | `src/pages/projects/index.astro` |
| About page | `src/pages/about.astro` |
| AI coding page | `src/pages/ai-coding.astro` (section 9) |
| Company logos and the line under each | `src/components/Companies.astro` |
| Résumé | `src/pages/resume.astro`, then make a new PDF (section 7) |
| A project | its file in `src/content/projects/` |
| Photo captions, order and favorites | `src/data/photos.ts` |
| Menu | `src/components/Masthead.astro` |
| Footer | `src/components/SiteFooter.astro` |
| Colors and spacing | `src/styles/site.css`, with the colors at the top |
| Fonts | `astro.config.mjs` |
| Pixel characters | `src/lib/sprites.ts` |
| The 3D hike | `src/components/SummitSplat.astro` |
| Browser icons | `favicon.svg`, `favicon.ico` and `apple-touch-icon.png` in `public/` |
| The picture people see when the site is shared | `public/card.png`, 1200 × 630 |

## 3. Working on it

```bash
npm ci               # the first time
npm run dev -- --background  # http://localhost:4321, updates when you save
npm run check        # builds everything and checks it, the same as before a deploy
```

`npm run check` stops if a link is broken, a picture has no description, two pages
have the same title, a page loads too much JavaScript, or a photo still says where
it was taken. It says which page it is and what's wrong.

## 4. Projects

### Add one

1. Make a file such as `src/content/projects/my-project.mdx`. The name becomes the
   address: `/projects/my-project`.
2. Put the pictures in `src/assets/work/my-project/`.
3. Start the file like this. Every field is needed, and the build says so if one is
   missing.

```mdx
---
title: "My Project"
description: "One or two plain sentences. They open the page and appear in lists."
category: "professional"            # or "personal"
sprite: "tablet"                    # a character from src/lib/sprites.ts
role: "Design and code"
when: "January and February 2027"
status: "Prototype. Only I have used it"
built: "Python, FastAPI, React"
state: "Prototype"                  # two or three words for the Work page
image: "../../assets/work/my-project/main.webp"
imageAlt: "What the picture shows, for people who can't see it"
order: 6                            # lower numbers come first
updated: 2027-02-15
---

import main from '../../assets/work/my-project/main.webp';

What it's for, in a few sentences.

<Figure wide eager src={main} alt="What the picture shows">
	The caption. The number is added for you.
</Figure>

## How it works
```

Add the filename without the extension to `src/data/project-topics.ts`. Give it
one topic and any extra search terms a reader might use, such as “iOS” for an
iPhone app. The category in the MDX file still determines whether it appears
under Trackman & PGA TOUR or Personal projects.

On Work, copy the address after choosing a topic or typing a search to share
that selection. For example, `/projects/?topic=embedded&q=C%2B%2B` shows
hardware projects using C++.

To take a project off the site, delete its file and topic entry. Check the picks
in `src/pages/index.astro`, the steps in `src/data/tournament-week.ts` and the
related links in `src/pages/projects/[...slug].astro` for references to it.

### Pictures and videos

| Write | To get |
| --- | --- |
| `<Figure src={picture} alt="…">` | a picture as wide as the text |
| `<Figure wide src={picture} alt="…">` | as wide as the page |
| `<Figure max={19} src={picture} alt="…">` | at most 19rem wide, for phone screens |
| `<Clip src={video} poster={still} label="…">` | a video with a still picture |
| `<div class="phones">` around several figures | phone screens in a row |
| `<div class="side-by-side">` around two figures | two pictures next to each other |

Clicking a picture opens a large version. A video only downloads when someone
presses play. Keep it to a few megabytes:

```bash
ffmpeg -i input.mov -vf "scale=-2:1080,fps=30" -c:v libx264 -crf 25 -c:a aac -movflags +faststart output.mp4
```

### What the pages have in common

They say what my part was, what state the project is in, and what hasn't been
tested. Captions say when the data in a picture is made up. Before adding a picture
from work, look for names, addresses, serial numbers, access codes and locations.

## 5. Pixel characters

Each character in `src/lib/sprites.ts` is drawn with letters, one letter per pixel.
The list at the top of the file says which letter is which color. Copy one, change
its name and draw over it. The eyes have their own letter so that they can blink.

```astro
<Sprite name="cactus" scale={3} />
```

Put characters inside `<div class="ground">` and they stand on a line.

The homepage uses the visitor’s calendar to show winter from December through
February. Click the sun or moon to preview the other season. The skier moves
between the ridge in `course.svg` and the bank in `Desert.astro`. If you change
the slope, adjust the `downhill` keyframes to match. The pause button stops the
scenery independently of the shot replay.

The shot repeats every 8.5 seconds, including a short rest at the pin. With
reduced motion enabled, it waits for a click and plays once. The apex label
uses the first sample at the maximum recorded height and shows the horizontal
distance from the tee. Playback interpolates by time and dragging along the
arc interpolates by distance. If you replace the recording, update the metrics from the video
readout too. The rounded coordinates alone won’t give you the exact carry.

## 6. Life page

**Add photos.** Put them in a folder inside `src/assets/personal/`. They appear on
the page by themselves, in order of file name.

**Add a trip.** Make a new folder there, such as `patagonia-2027`, and give it a
title in `GROUPS` in `src/data/photos.ts`.

**Add captions.** Add a line per photo to `CAPTIONS` in the same file. Until then
the photo is only described as "Photo from Patagonia", and the build reminds you.

**Change the favorites.** Edit `FAVORITES` in the same file.

**Add a video.** Use an `.mp4` in the trip's folder. In `src/assets/video-previews/`,
put a `.jpg` with the same name for the picture on the page and, if the video is
large, a smaller `.mp4` to play.

"Save or share" gives people the original file. If a photo has a location in it, the
site makes a copy without one and gives out that instead. It doesn't do this for
videos, so check those yourself.

**Write something.** Add a Markdown file to `src/content/journal/`, for example
`weekend-in-the-mountains.md`. The Life page gets a Writing section as soon as
there's one post, and the post gets its own page at `/life/weekend-in-the-mountains`.

```markdown
---
title: A weekend in the mountains
description: Notes and photos from a trip.
pubDate: 2027-06-15
heroImage: ./weekend.jpg    # optional, next to this file
heroAlt: What the picture shows
---

Write the post here.
```

## 7. Résumé PDF

The PDF is the résumé page, printed. After changing the page:

1. Open `/resume` in Chrome and print it (⌘P).
2. Choose "Save as PDF" and turn off "Headers and footers". It should be one page.
3. Save it over `public/docs/Joe-Quinn-Resume.pdf`.

Keep only that PDF in `public/docs`. Older copies and drafts are downloadable
even when no page links to them.

## 8. The 3D hike

The home page uses `SummitPreview.astro` to show an eight-second silent loop.
In `src/assets/work/summit-splat/`, `tour-preview.mp4` follows the trail from
the high point toward the ridge and back. `tour-cover.webp` is its first frame.
Keep both at the card’s 1.95:1 aspect ratio. The preview pauses offscreen and
waits for a tap when reduced motion or data saving is enabled.

The scene is a Gaussian splat in two files, `src/assets/splat/summit-0.bin` and
`summit-1.bin`, with a picture of the distant mountains and one of the sky.
The preview and trail map appear right away. The model downloads when someone
chooses **Explore in 3D**. In `src/scripts/splat/`, `viewer.ts` draws it and
`worker.ts` unpacks and sorts it. `route.ts` uses the 141 camera positions in
`trail.json` for both the map and the walk. The orange path uses estimated
ground clearances in `viewer.ts` that are specific to this recording.

The viewer starts with the smaller V1 splat and a photographic horizon.
**360° background** switches both the sky and the horizon off and on without
moving the camera. **Path** and **Map** control the two trail overlays separately.
The gamepad button below the scene shows the movement pad, which starts hidden.
The pad, W/A/S/D controls and **Play tour** live in `src/scripts/splat/navigation.ts`.
The tour follows the same 141 camera positions at 2.5× speed. Edit the angles in
`tour` to change where it looks along the way.

The training notes and totals are in `src/content/projects/summit-splat.mdx`. The three
images in `SummitComparison.astro` show the same crop of one test view from
the two models and the video. Replace them together to keep the views aligned.

## 9. The AI coding page

The tools and commit counts in “What I give an agent” are from December 28,
2026. Keep the dates with those numbers when you update them.

The chart is drawn from `src/lib/rebuild.json`, one line for each piece of work with
its start and end in Phoenix time. The times are from the branches of Range Support
Tool 3. Lines with `"holds": true` are research, design, joining and fixing, and are
drawn in blue. The home page links to the full story from the file picker example.

## 10. Putting it online

Vercel builds a preview for every pull request and publishes `main` to
[joequinn.dev](https://joequinn.dev). It runs `npm run check` first each time. Old
addresses that should lead somewhere else are in `vercel.json`.
