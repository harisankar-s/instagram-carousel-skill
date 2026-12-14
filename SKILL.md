---
name: instagram-carousel-skill
description: Make an Instagram carousel, PLAIN (a simple text post per slide as still PNGs: name + handle, "1/ Title (By):", one sentence, a website screenshot and a "Comment KEYWORD" line) or MOTION (animated MP4s with a typing black terminal box), in the BrainByte house style - the user's own name, photo and handle at the top, warm off-white background, a big centered black headline with a grey second line, real website screenshots inside a browser window with a moving camera, a black terminal that types the install command, floating stat badges, an orbiting cover and a "Comment KEYWORD" final slide. Exports every slide at Instagram's 4:5 post size (1080x1350): PNGs for plain, H.264 MP4 + PNG for motion. Also writes the caption, the DM automation message, a Substack post and a Substack Note. Use whenever the user asks for a carousel, a "plain carousel", a "motion carousel", an Instagram post with slides, a "list of tools/skills/repos/videos" post, or says "make it like my last carousel".
---

# BrainByte carousel

## First run: the user's brand

Before the first carousel, check `<skill>/my-brand/brand.json` exists (`node <skill>/scripts/setup.mjs` with no arguments prints the current brand).
If it does not, ask the user for their **name**, **Instagram handle**, **profile photo path** and whether they have a **verified tick**, then run:
`node <skill>/scripts/setup.mjs --name "Their Name" --handle "@theirhandle" --photo /path/to/photo.jpg [--verified] [--follow "Follow @theirhandle for more AI tools."]`
This saves to `my-brand/` (git-ignored, never pushed). `new.mjs` then fills the name, handle, tick and photo into every new carousel. Never type a brand into `content.js` by hand, and never use the placeholders (`Your Name`, `@yourhandle`) in a real post.

## Two styles: PLAIN or MOTION

The user says which one. If they do not, ask.

- **"plain carousel"**: a SIMPLE TEXT POST per slide, still PNGs (`template/plain.html`). Every slide: the user's photo, name, tick and handle at the top. Cover: the hook as 1-2 short paragraphs. Item slides: `1/ Title (By):`, one plain sentence, the website screenshot (captured from the item's URL) in a black-bordered rounded box, then `Comment "KEYWORD" to get it in your DM.` Last slide: "Want all N? Here's the full list:" + the numbered list + the Comment line. No headline styling, badges, terminal or motion. Render: `render.mjs <folder> plain` -> `export-plain/slide-XX.png` (takes seconds).
- **"motion carousel"**: 8 s MP4 per slide: camera push-in on the screenshot, orange ring, count-up badge, the BLACK terminal box typing the install command (`cmd`), orbiting cover chips, swipe line. Render: `render.mjs <folder> motion` -> `export/slide-XX.mp4` + `.png`. Give every item a `cmd` (install command or repo URL) for the black box.

Both styles use the same `content.js`, so one folder can produce both. Plain reads `cover.l1 + l2` and `cover.sub`, and for each item `l1`, `by`, `sub` and `shot.src` (the screenshot is shown from the top of the page). To change the plain wording use `cover.plain: ["para 1", "para 2"]`, `item.plainTitle`, `item.plainText`, `item.plainImage` or `cta.plain: ["..."]`. Plain reads like a tweet: pink-white background, normal sentence case (not Title Case), short sentences. For plain ALWAYS write `cover.plain` as 2 short paragraphs: the problem, then the promise ending in a colon, e.g. `['People spend thousands on AI courses.', 'Meanwhile, the smart ones learn from these 6 free courses at zero cost:']`. Keep each item's `sub` to one sentence; the text shrinks to fit, but long text looks crowded.

Every carousel follows one fixed design. Do not invent a new look: change the **content**, keep the **design**.
The design spec is in `references/design-system.md`. The copy rules (hooks, caption, DM, Substack) are in `references/copy-playbook.md`. Read both before writing slides.

## Slide structure (always)

1. **Cover**: black line + grey line headline, one-line promise, the item chips orbiting an orange center tile, optional terminal, "Swipe for #1".
2. **One slide per item** (5 to 10 items works best): eyebrow `ITEM 01 / 09 · BY CREATOR`, black name line, grey benefit line ending in a period, one sub sentence, a browser window with real media, an optional stat badge, an optional typing terminal command, a `USE IT FOR` line, and "Swipe for the next …".
3. **CTA**: "Your Turn", "Want All N / [Things]?", a numbered 2-column list of every item, a black "Comment “KEYWORD”" pill, a "send this to…" line, Save / Share / Follow pills, and the handle.

Brand: comes from `my-brand/brand.json` (see First run). Do not change it unless the user asks.

## Workflow

Scripts are in `scripts/` (run `npm install` there once; needs Node 18+, Google Chrome and ffmpeg). `<skill>` is this skill's folder.

1. **Get the content.** The user usually sends a topic, a list or screenshots of someone else's post. Pull out the items, their creators, links, commands and stats. Check facts and numbers on the real sites, and say which numbers you could not check. Rewrite the copy in simple English, in the user's voice, not copied word for word.
2. **Start a folder:** `node <skill>/scripts/new.mjs <folder>` (or `--example claude-design-skills` to start from the reference carousel).
3. **Write `content.js`** (see `examples/claude-design-skills/content.js`, which documents every field). Choose media for each item:
   - a real website, docs page or GitHub page → `shot` (best: it looks real and proves the claim)
   - something with no good page, or an idea → a small built `demo` (a UI made in HTML, animated)
   - an image the project ships (README image, product shot) → `shot` with `w` = the image's width
4. **Capture media:** list pages in `shots.json`, then `node <skill>/scripts/capture.mjs <folder>`. Use `find` to get page coordinates for the camera zoom and for the orange `ring` highlight around the key number or command.
5. **Check before rendering:** `node <skill>/scripts/render.mjs <folder> snap`, then LOOK at `snaps/sheet-*.png` and any mid-animation frames (for example `snap 2 0.6,2.2,3.6`). Fix clipped headlines, a camera showing empty space, badges covering key content, a badge number that does not match the screenshot, and chips overlapping. Repeat until clean.
6. **Render:**
   - Motion: `node <skill>/scripts/render.mjs <folder> motion` (about 30 s per slide; run it in the background). Output: `export/slide-XX.mp4` and `.png`.
   - Plain: `node <skill>/scripts/render.mjs <folder> plain`. Output: `export-plain/slide-XX.png`. LOOK at every PNG, since a still has no motion to hide a bad crop. 
7. **Write the copy** from `references/copy-playbook.md`: Instagram caption, a short DM automation message (keep DMs SHORT: top 2 items + one link), the public comment replies, and on request the Substack post (`references/substack.md`) and a Note.
8. **Tell the user how to post:** for plain, select all PNGs from `export-plain/` together in one Post, in order. For motion, select all MP4s together in one Post on the phone app (not Reel), in order, keep the 3:4 crop, add music in the app (the web can't add music). Keep the default 4:5 (original) crop when Instagram asks. Plain and motion can't be mixed in one post unless both are 1080x1350 (they are by default).

## Hard rules

- Instagram output is ALWAYS 1080x1350 (4:5), the size every Instagram upload path accepts, and every slide in a post must share it. Plain is designed at 1080x1350; motion is designed at 1080x1440 and `render.mjs` scales it into 1080x1350 automatically (pass `--3x4` only if the user explicitly wants 3:4). All coordinates in content.js and design-system.md stay in the 1080x1440 design space.
- Instagram limits: at most 20 slides per post (so at most 18 items: cover + items + CTA); each video under 60 s (ours are 8 s); MP4 is H.264 High, yuv420p, 30 fps, AAC 44.1 kHz. `render.mjs` handles this and warns over 20 slides.
- Every slide is the same length (default 8 s) and every animation is driven by the GSAP timeline (no `Date.now`/`Math.random`), so frame export is exact.
- Headline line 1 is black and line 2 is grey, Title Case, line 2 ends with a period (or `?` on the CTA). Keep both lines short enough to fit at 100px or more (the template shrinks longer lines automatically; if it shrinks below about 80px, shorten the text).
- One idea per slide. No paragraphs. The sub line is one sentence.
- Real screenshots over mockups. Keep the camera moving slowly (push in or scroll) for the whole slide.
- A stat badge number must match what the screenshot shows.
- Never copy another creator's name, face or exact wording. The layout and style are this skill's house style.
- Use simple English everywhere (slides, caption, DM, Substack).
