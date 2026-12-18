# HitoGuitar developer handoff

Start with PROGRESS.md. The primary app is Windows x64. Preserve the standalone offline browser edition. Review unfinished items before claiming a feature is complete.

## Source map

- The active 2.0 player uses stage.js and concert.js, audio graph in rig.js, export.js, history.js and compare.js. Keep the eight original tone parameters compatible with provider responses. Extra settings are separate. Performance must share the current score, audio clock and undo history.
- Offline Basic Pitch runs in a blob worker bundled into the HTML. The source archive setup script installs pinned dependencies in work/neural and builds worker.min.js with esbuild. transcribe.js filters lead guesses, estimates fret paths and makes phrases. Keep private inference inputs and outputs out of the package.
- concertcheck.js runs in the hidden native test and should end with a completed concert record containing no error. The ordinary test uses a generated two-tone signal. HITO_REVIEW and HITO_AUDIO_CHECK are only for the separate private study workspace. Leave both unset for routine tests.

- work/HitoGuitar.source.html contains the curriculum, practice engine, library, editor, playback and Web Audio. Notes use string indices 0–5 from high e. Score files use strings 1–6 from high e. Times are seconds.
- work/chords.js supplies shapes in low E to high e order, suggested fingers and SVG diagrams. work/additions.css styles diagrams and AI. work/model.js builds the Three.js scene in millimetres.
- work/assistant.js handles audio excerpts, prompts, validation, preview and reversible edits. work/Provider.cs controls fixed HTTPS destinations and native key entry. Keep keys out of JavaScript, storage, logs and Git. Preserve per-request review, cancellation, HTTPS host restrictions and offline defaults.
- work/studio.js contains saved preferences, the transport, tutorial picker and practice tools. work/tools.js adds course 3D rendering, effects and theory tools. work/analysis.js contains local waveform, alignment, recording comparison and calibrated camera code.
- work/lesson0.webm through work/lesson3.webm and work/lessons.json are prebuilt original teaching assets. Keep them with the bundle. To regenerate on Windows use Python with Pillow, numpy, imageio-ffmpeg and Segoe UI, then run work/render_lessons.py. The encoder is a build tool only.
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
pwsh -NoProfile -File work/installer.ps1
```

After editing model.js, rerun the esbuild line at the end of setup.ps1 before bundling. The native check uses a separate hidden window and dummy responses, never live model calls. Inspect work/desktop-test.json, work/desktop-error.txt if present, and screenshots. A process exit alone is insufficient. Check the AI result, browser console failures, hand placement and video fixture. Update PROGRESS.md with tested behavior and remaining limitations. Never commit the validation EXE, recordings, user screenshots, downloaded SDK caches or profiles.

The Library calls refresh3 in HitoGuitar.source.html with the current grip and upcoming attack. In model.js, pose resolves contacts, fretHand and pickingHand deform the meshes, and view selects the camera. Inspect guitar.png, follow.png, picking.png and strum.png in work after a native check. The strum probe overrides the visual frame only. The preceding pluck cue remains in the UI for that synthetic test.

Inspect settings.png after the fast dialog switch and verify rack reports 180 spacing. The native test drags a slider through DevTools and checks training, the audio decoder, the synthetic offset and mock AI tone application. Video now uses a real embedded WebM. The MSI targets the current Windows account and includes a Start menu shortcut. Check install, upgrade and uninstall on a clean machine before distribution. Assign a new package identity and upgrade policy for the next public release.
