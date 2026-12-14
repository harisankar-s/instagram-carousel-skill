# instagram-carousel-skill

A Claude Code skill that makes Instagram carousels with **your** name, photo and handle at the top. It has two styles:

| Style | What you get |
|---|---|
| **Plain** | A simple text post per slide (still PNGs): your photo, name and handle, `1/ Course Name (Creator):`, one sentence, a screenshot of the website in a black-bordered box, and `Comment "KEYWORD" to get it in your DM.` |
| **Motion** | 8-second MP4s. The camera moves over the screenshot, the badge counts up, a black terminal box types the install command, and the cover chips orbit. |

### Plain carousel

![Plain carousel example: a simple text post per slide with the name at the top, the course title, one sentence, a website screenshot and the Comment LEARN line](docs/plain-example.png)

### Motion carousel

![Motion carousel example: cover, and skill slides with the black terminal box](docs/motion-example.png)

<img src="docs/motion-demo.gif" width="300" alt="One motion slide playing: the headline rises, the camera moves over the screenshot, the badge counts up and the terminal types the install command">

*"Your Name" and the grey avatar are placeholders. After setup, your own name, handle and photo show there.*

Every slide is exported at **1080x1350 (4:5)**, the Instagram post size that works in the app, on the web and in schedulers. Videos are H.264 MP4, 30 fps, 8 s each, and a post can hold up to 20 slides. The skill also writes the caption, a short DM automation message, and (if you ask) a Substack post and Note.

Made by [@brainbytebyhari](https://www.instagram.com/brainbytebyhari/).

## Install (one time)

Needs [Claude Code](https://claude.com/claude-code), Node 18+, Google Chrome and ffmpeg (`brew install ffmpeg` on Mac).

```bash
git clone https://github.com/harisankar-s/instagram-carousel-skill ~/.claude/skills/instagram-carousel-skill
```

```bash
cd ~/.claude/skills/instagram-carousel-skill/scripts && npm install
```

Set `CHROME=/path/to/chrome` if Chrome is not in the default place.

## Prompts: copy, paste, edit the parts in [brackets]

Open Claude Code in an empty folder and paste one of these.

### 1. Set up your brand (first time only)

```text
Set up my Instagram carousel brand.
Name: [Your Name]
Instagram handle: [@yourhandle]
Photo: [/full/path/to/your-photo.jpg]
Verified tick: [yes/no]
Follow line: [Follow @yourhandle for more AI tools.]
```

Your details are saved in `my-brand/` inside the skill folder. That folder is git-ignored, so your photo never gets pushed. If you skip this step, Claude will ask you for these the first time you make a carousel.

### 2. Plain carousel

```text
Make a plain carousel.
Keyword: [LEARN]
Topic: [Free AI courses you can take this week]
Items:
1. [Microsoft AI For Beginners] - [https://github.com/microsoft/AI-For-Beginners]
2. [Elements of AI] - [https://www.elementsofai.com]
3. [Hugging Face LLM Course] - [https://huggingface.co/learn/llm-course]
```

### 3. Motion carousel

```text
Make a motion carousel.
Keyword: [SKILLS]
Topic: [Claude skills that make your designs look better]
Items (name - link - install command):
1. [Taste] - [https://tasteskill.dev] - [npx skills add leonxlnx/taste-skill]
2. [Frontend Design] - [https://skills.sh] - [npx skills add anthropics/skills --skill frontend-design]
3. [UI UX Pro Max] - [https://uupm.cc] - [npx skills add nextlevelbuilder/ui-ux-pro-max-skill]
```

For motion, give each item an install command or a repo link. That is what the black terminal box types.

### 4. From someone else's post

```text
Make a [plain/motion] carousel from these screenshots. Keyword: [GUIDE].
Rewrite it in my style and my words, and check every link and number on the real sites.
[attach the screenshots]
```

### 5. Extras

```text
Write the Instagram caption and a short DM message for this carousel.
```

```text
Turn this carousel into a Substack post and a Substack Note.
```

When it's done, Claude tells you where the files are. **Plain** PNGs are in `export-plain/` and **motion** MP4s are in `export/`. On your phone, select all of them in order in one Instagram **Post** (not a Reel) and keep the original (4:5) crop. For motion, add music in the app.

## By hand (without Claude)

```bash
node scripts/setup.mjs --name "Your Name" --handle "@you" --photo ~/me.jpg --verified   # once
node scripts/new.mjs ~/my-carousel                 # new folder with your brand filled in
# edit ~/my-carousel/content.js and shots.json
node scripts/capture.mjs ~/my-carousel             # screenshots, icons, avatars
node scripts/render.mjs ~/my-carousel snap         # quick check of motion: snaps/sheet-*.png
node scripts/render.mjs ~/my-carousel plain        # plain: export-plain/slide-XX.png
node scripts/render.mjs ~/my-carousel motion       # motion: export/slide-XX.mp4 + .png (add --3x4 for 1080x1440)
```

Open `~/my-carousel/index.html?s=3` in a browser to watch slide 4 live (open `plain.html?s=3` for the plain look).

`examples/claude-design-skills` is a finished motion carousel (9 Claude design skills). Start from it with `node scripts/new.mjs ~/x --example claude-design-skills`.

## Files

| Path | What |
|---|---|
| `SKILL.md` | the workflow Claude follows |
| `references/` | design system, copy playbook, Substack steps |
| `template/` | the carousel page (GSAP, config-driven) + placeholder avatar |
| `scripts/` | setup, new, capture, render |
| `docs/` | example images for this README |
| `brand.example.json` | the brand fields; your real one lives in `my-brand/` (git-ignored) |
| `examples/` | finished carousel configs |
