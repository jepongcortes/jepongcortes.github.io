# John Paul Cortes — Lead 3D Artist & AI Orchestrator

A static React portfolio for [jepongcortes.github.io](https://jepongcortes.github.io). The 3D studio loads separately. Reduced motion and missing WebGL 2 select the 2D view.

## Run locally

Use Node 20 or 22. Run `npm ci`, then `npm run dev`. Use `npm run build` for the type check and production output in `dist/`. With Chrome installed, run `npm test` after building for browser checks.

## Replace content

- **Models** — Drop self-contained, upright (+Y, front +Z) GLBs in `public/models/`. Use `hero-bust.glb`, `natsume-maya.glb` or `game-prop.glb`. To use different filenames edit `public/models/manifest.json`. Missing, null or unreadable models keep the procedural bust, figurine stand or game prop. Draco decoders ship locally.
- **CV** — Edit the three marked slots in `src/data/cv.json`. Only completed entries appear. Add `public/cv/John_Paul_Cortes_CV.pdf` for direct downloads. Until then the button opens the printable CV.
- **Gallery** — Edit `src/data/portfolio.json`. For a link use `"type": "link"` with a profile name in `link` or an external URL in `src`. For other types use `src` with a public path like `/models/example.glb` for `glb`, `/textures/render.jpg` for `image`, or a Sketchfab embed URL for `sketchfab`. A profile in `link` can provide the 2D alternative to a model.
- **Studio** — Replace `public/textures/monitor-screen.png` for the monitor and `public/textures/studio.jpg` for the static preview. Restart dev or rebuild after adding or removing assets.
- **Consulting & contact** — Edit `src/data/consulting.json` and `src/config/site.ts`. The form opens an email draft until you supply a public Formspree URL in `formEndpoint`. Set `bookingUrl` to show the call link. All public files and client configuration are visible to visitors.

## Deploy

Push to `main` in the repository named `jepongcortes.github.io`. Select **Settings → Pages → GitHub Actions**. Push again or choose **Actions → Deploy portfolio to GitHub Pages → Run workflow**. The workflow publishes only `dist/`.

Routing uses hashes such as `/#work`, `/#cv` and `/#consulting/game-assets`. Keep Vite’s `base: '/'` for the user site. For project hosting, set `base: '/<repo-name>/'` and prefix root-relative public URLs and the 404 redirect with the same subfolder.
