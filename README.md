# brainbyte-carousel

A Claude Code skill that makes animated Instagram carousels in the **BrainByte by Hari** style ([@brainbytebyhari](https://www.instagram.com/brainbytebyhari/)).

- Off-white background, big black + grey headlines, real website screenshots in a browser window with a moving camera, a terminal that types the install command, stat badges, an orbiting cover, and a "Comment KEYWORD" final slide.
- Each slide is rendered to a **1080x1440 MP4 + PNG** (8 s, 30 fps), ready to post as one Instagram carousel.
- It also writes the caption, a short DM automation message, a Substack post and a Substack Note.

## Install

```bash
git clone https://github.com/harisankar-s/brainbyte-carousel ~/.claude/skills/brainbyte-carousel
cd ~/.claude/skills/brainbyte-carousel/scripts && npm install
```

Needs Node 18+, Google Chrome and ffmpeg (`brew install ffmpeg`). Set `CHROME=/path/to/chrome` if Chrome is not in the default place.

## Use

Ask Claude: *"Make a carousel about these 7 tools…"* or *"make it like my last carousel"*. The skill handles the rest.

By hand:

```bash
node scripts/new.mjs ~/my-carousel                 # new folder from the template
# edit ~/my-carousel/content.js and shots.json
node scripts/capture.mjs ~/my-carousel             # screenshots, icons, avatars
node scripts/render.mjs ~/my-carousel snap         # quick check: snaps/sheet-*.png
node scripts/render.mjs ~/my-carousel motion       # motion carousel: export/slide-XX.mp4 + .png
node scripts/render.mjs ~/my-carousel plain        # plain carousel: export-plain/slide-XX.png (no motion, keyword on every slide)
```

Open `~/my-carousel/index.html?s=3` in a browser to watch slide 4 live.

`examples/claude-design-skills` is the first carousel made with it (9 Claude design skills). Start from it with `node scripts/new.mjs ~/x --example claude-design-skills`.

## Files

| Path | What |
|---|---|
| `SKILL.md` | the workflow Claude follows |
| `references/` | design system, copy playbook, Substack steps |
| `template/` | the carousel page (GSAP, config-driven) + avatar |
| `scripts/` | new, capture, render |
| `examples/` | finished carousel configs |
