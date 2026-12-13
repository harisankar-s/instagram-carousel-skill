# Design system

Design canvas **1080 x 1440** (the motion template). `render.mjs` scales finished slides to Instagram's 4:5 **1080 x 1350**; the plain template is 1080 x 1350 natively. Everything below is in that pixel space and already built into `template/index.html`. Change content in `content.js`, not the template, unless the user asks for a design change (then change the template for all future carousels).

## Colors

| Token | Hex | Use |
|---|---|---|
| bg | `#FBF9F7` | warm off-white page |
| ink | `#0F0F10` | headline line 1, body text, terminal |
| grey | `#A3A09C` | headline line 2 |
| sub | `#6E6A66` | sub line, handle |
| orange | `#E07A50` / `#C96442` | `$` prompt, ring highlight, center tile, `USE IT FOR`, numbers on CTA |
| green | `#4ADE80` on `#10301C` | "Added" chip |
| rings | `#EFEAE4` | faint concentric circles in the background |

Background = off-white + faint rings + a soft peach glow that drifts. Never a flat color, and never dark.

## Type

- Headlines: **Inter Tight 800**, 100px, letter-spacing -0.058em, centered. Line 1 black, line 2 grey.
- Body/sub: **Inter 400**, 33px, `sub` color, centered, one line.
- Header name: Inter 700 30px + blue verified tick. Handle: Inter 400 24px.
- Mono (eyebrow, counter, terminal, footer, `USE IT FOR`): **JetBrains Mono 500**, uppercase, wide letter-spacing (.36em eyebrow, .48em footer).

## Layout (y positions)

| Element | Position |
|---|---|
| Header (avatar 80, name, handle, `01 / 11` counter pill) | top 55 |
| Eyebrow `—• ITEM 01 / 09 · BY X •—` | top 192 |
| Headline line 1 / line 2 | top 236 / 330 |
| Sub line | top 460 |
| Browser window (traffic lights + url bar, 936 x 470, radius 24) | top 530 |
| Stat badge (icon + big number + label), overlaps the window's top-right | top 494, right 53 |
| Terminal (black, radius 24, 96 tall, `$` orange, typed text, "Added") | top 1034 |
| `USE IT FOR` + one line | top 1160 (1060 when there is no terminal) |
| Footer: circle arrow + `SWIPE FOR THE NEXT …` | top 1316 |

Cover: headline at 216/314, sub 458, orange 220px tile at the center (y 706) with a pulsing outline, item chips orbiting on an ellipse (rx 372, ry 232), terminal at 1190, footer 1322.
CTA: list rows start at 540 in 2 columns (an odd last item is centered), then the black Comment pill, "send this to" line, Save/Share/Follow pills, handle at 1330.

## Motion (8 s per slide, loops on Instagram)

| Time | What happens |
|---|---|
| 0.1 | eyebrow lines draw out, text letter-spacing tightens in |
| 0.25 / 0.45 | headline words rise out of a mask with a little blur, one word after another |
| 0.85 | sub fades up |
| 1.0 | browser window rises and scales in |
| 1.4 | stat badge pops and counts up |
| 1.7+ | camera starts moving on the screenshot (push in / scroll); the ring draws around the key area around 3.3 |
| 1.75 / 2.15 | terminal slides up, then the command types out at about 42 chars/s with a blinking block caret; the green "Added" chip pops |
| 2.3 / 2.6 | `USE IT FOR` and the footer rise; the arrow keeps nudging right |
| whole slide | rings breathe, glow drifts, camera keeps moving, so no frame is ever still |

## Camera recipes (`shot.cam`)

`[time, scale, x, y]`: x/y = the top-left page pixel that is visible. The visible area is 936 x 422 screen px, so at scale `s` you see `936/s x 422/s` page px.

- Whole 1440px page width: scale `.65`.
- Hero then scroll: `[[0,.65,0,0],[1.7,.65,0,0],[4.4,.65,0,600],[7.9,.74,100,690]]`
- Zoom to a number: get its rect from `capture.mjs --find`, choose scale 1.4 to 1.6, and set x/y so the rect sits in the middle. Add `ring: [x-12, y-10, w+24, h+20]`.
- A wide image (like a 1920px product shot): `w: 1920`, start at `.488` (fits), then push to `.78` and pan right.
- Always end on something readable: never on empty space or a cut-off heading.
