# Sujay Paul · Portfolio

[Explore the portfolio](https://sujaypaul-builds.onrender.com/) · [Email Sujay](mailto:sujaypaul.builds@gmail.com)

I study electronics and communication engineering and spend much of my free time drawing, building circuits and making things by hand. This is my workbench on the web. Pull the lamp chain, rearrange the desk or press **Start** on the monitor to see what I make.

![A sunlit 3D desk with a green CRT, toy car, books and brass lamp](docs/desk.jpg)

## Take a tour

After pressing **Start**, use the sun or moon on the taskbar to switch between light and dark. The portfolio starts in light mode and remembers your choice in this browser when storage is available.

| Stop | Try it |
| --- | --- |
| Desk | Drag objects, close the curtains and pull the lamp chain. On a phone, use the arrows to explore both sides. **Reset desk** restores the layout. |
| About | Flip the portrait, preview the CV or download it through the instant camera. |
| Work | Open the folders for electronics, drawing, design, crochet and embroidery. Swipe through the collection or use the arrow keys. |
| Music | Pick an original tape or pair a Classics cassette with a local audio file. Playback continues as you browse. |
| Arcade | Play Orbit Break, catch Pip or draw a sprite in Pixel Studio and save a PNG. |
| Contact | Type a letter and watch the paper rise. Choose **Gmail** or **Mail app** to open your draft, then press **Send** in your own account. |

![The vintage typewriter, metal carriage and animated hands](docs/typewriter.jpg)

## Run locally

Use Node.js 22.12 or later and npm. The 3D models, audio, fonts and fallback renders are included. You can run the website without Blender or a database.

```sh
git clone https://github.com/sujay-for-tech-01/Portfolio.git
cd Portfolio
npm ci
npm run dev
```

Open the local URL printed by Vite. The **Start → Edit portfolio** menu is available in development. Changes made there stay in the current browser. To update the published content, edit the source and push a commit.

## Build and publish

```sh
npm run build
npm run preview
```

Serve **dist/** at the site root. The production entry point uses visitor mode. For a Render static site, use branch `main`, build command `npm ci --include=dev && npm run build` and publish directory `dist`.

For an editable, self-contained HTML copy, run `npm run portable` and open `dist/Sujay-Paul.html`. The portable build also creates the local export template. Run the normal build again before publishing to keep the hosting bundle small.

## Project map

| Files | Purpose |
| --- | --- |
| `content.js`, `about.js`, `gallery.js`, `editor.js` | Profile, work folders, project ideas and local editing |
| `room.js`, `desk.js`, `solid.js`, `lighting.js` | Three.js scene, pointer picking, collision checks and lighting |
| `deck.js`, `model.js`, `arcade.js`, `pip.js` | Cassette player, games and pixel tools |
| `press.js`, `carriage.js`, `hands.js`, `fun.js` | CV camera, paper feed, background loop and email delivery |
| `studio/` | Blender source scenes, textures and modelling scripts. Start with `Solstice.blend` and `player.blend`. |
| `public/` | Runtime geometry, images, CV, media and license notices |

The desk uses WebGL 2 on supported hardware. A layered renderer uses the same camera and picking meshes on software graphics. For the production canopy, `canopy.py` replaces the foliage in `public/room.bin`. The optional offline render pipeline in `layers.py` uses Python, NumPy, Pillow, ModernGL and EGL.

## Checks

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

The collision test simulates 1,500 drag paths. Browser checks cover moving the monitor, touch dragging, reset, responsive paper feed and the contact animation. Set `CHROME_PATH` to use an existing Chromium executable.

## Media and privacy

The CV is a public download. Personal artwork, photos, videos and audio retain their respective owners’ rights. Font and Three.js notices live in [public/licenses](public/licenses/). The Classics labels do not include commercial recordings. Audio selected from a visitor’s device stays local. The typewriter opens a draft in the visitor’s mail app or Gmail. The visitor chooses the sending account and confirms delivery there. The subject and message travel in the compose URL, which may appear in browser history. **Copy text** is available for long drafts or devices without a default mail app. No mail credentials or form service are required.
