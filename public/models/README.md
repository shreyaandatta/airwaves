# Hero models

The landing's 3D scenes can each load a web-ready `.glb`. Neither file is
included, so procedural models render instead:

| File | Where it renders | Source image direction |
|---|---|---|
| `headphone.glb` | Vertical scroll hero | the white/blue over-ear headphone |
| `note.glb` | Horizontal "how it works" section (rotating accent) | the white/blue eighth note |

Wire them in by setting `HEADPHONE_MODEL_URL` / `NOTE_MODEL_URL` in
`src/landing/landing.js` (relative paths, e.g. `models/headphone.glb`, because
the site deploys under a sub-path on GitHub Pages). Until then the procedural
low-poly placeholders in `src/landing/models.js` render.

Raw Meshy exports are often 10–50MB — optimize first:

```bash
npx @gltf-transform/cli optimize in.glb public/models/headphone.glb --compress draco --texture-compress webp
```

(If you ship a Draco-compressed file, wire up `DRACOLoader` in
`src/landing/webglScene.js`.)

Each scene auto-centers and auto-scales its model, so any `.glb` frames
correctly without manual tuning; refine the camera/rotation mappings in
`src/landing/models.js` (`applyHeadphone`, `applyNoteSpin`) afterwards.
