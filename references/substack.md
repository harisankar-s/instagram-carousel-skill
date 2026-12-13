# Substack post: images

Substack can't use local file paths, so make the images, then give the user a preview page that shows where each one goes.

1. **Cover (1456 x 816):** a simple HTML page in the house style (black + grey headline on the left, item chips on the right, off-white background). Render it with puppeteer at 1456x816. Check that no chip overlaps the headline or goes past the edge.
2. **One image per item:** crop the browser window out of each final slide PNG with ffmpeg. Use PNGs rendered with `render.mjs <folder> motion --3x4` (the coordinates below are for 1080x1440). First paint over the sub line and the badge so they don't show at the top, then crop and pad:

```
ffmpeg -y -i export/slide-02.png -vf "drawbox=x=0:y=440:w=834:h=88:color=0xFBF9F7:t=fill,drawbox=x=834:y=440:w=246:h=52:color=0xFBF9F7:t=fill,crop=1000:546:40:470,pad=1080:626:40:40:0xFBF9F7" substack/images/01-name.png
```

   Name the files `00-cover.png`, `01-<item>.png` … in order (zsh arrays start at 1, so use a counter).
3. **`post.md`:** the text, following the structure in `copy-playbook.md`.
4. **`post-preview.html`:** the same post as HTML with a red label above each image naming its file, so the user can copy the text into Substack and upload each image in the right place.
