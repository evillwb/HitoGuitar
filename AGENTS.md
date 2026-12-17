# HitoGuitar developer handoff

Start with PROGRESS.md. The primary app is Windows x64. Preserve the standalone offline browser edition. Review unfinished items before claiming a feature is complete.

## Source map

- work/HitoGuitar.source.html contains the curriculum, practice engine, library, editor, playback and Web Audio. Notes use string indices 0–5 from high e. Score files use strings 1–6 from high e. Times are seconds.
- work/chords.js supplies shapes in low E to high e order, suggested fingers and SVG diagrams. work/additions.css styles diagrams and AI. work/model.js builds the Three.js scene in millimetres.
- work/assistant.js handles audio excerpts, prompts, validation, preview and reversible edits. work/Provider.cs controls fixed HTTPS destinations and native key entry. Keep keys out of JavaScript, storage, logs and Git. Preserve per-request review, cancellation, HTTPS host restrictions and offline defaults.
- work/HitoGuitar.cs hosts the app in WebView2. work/bundle.cjs injects the source modules, libraries and notices. Generated HTML and EXE live in outputs. Keep the application sources and rebuilt outputs together.

## Build from a fresh Windows checkout

Use Node.js 22+, npm, PowerShell 7, .NET Framework 4.8 and WebView2. From the repository root run the following commands. The setup script fetches dependencies. Use the workspace command prefix if your environment requires one.

```powershell
pwsh -NoProfile -File work/setup.ps1
node work/bundle.cjs
node work/check.cjs
node work/layout.cjs
pwsh -NoProfile -File work/build.ps1 -Check
pwsh -NoProfile -File work/build.ps1
```

After editing model.js, rerun the esbuild line at the end of setup.ps1 before bundling. The native check uses a separate hidden window and dummy responses, never live model calls. Inspect work/desktop-test.json, work/desktop-error.txt if present, and screenshots. A process exit alone is insufficient. Check the AI result, browser console failures, hand placement and video fixture. Update PROGRESS.md with tested behavior and remaining limitations. Never commit the validation EXE, recordings, user screenshots, downloaded SDK caches or profiles.

The Library calls refresh3 in HitoGuitar.source.html with the current grip and upcoming attack. In model.js, pose resolves contacts, fretHand and pickingHand deform the meshes, and view selects the camera. Inspect guitar.png, follow.png, picking.png and strum.png in work after a native check. The strum probe overrides the visual frame only. The preceding pluck cue remains in the UI for that synthetic test.
