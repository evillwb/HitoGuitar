# HitoGuitar progress · 18 December 2026

## Current checkpoint

The Library 3D player now uses an original 24-fret sunburst double-cut with a maple board, inline tuners, cream guard, three single coils, chrome hardware and articulated hands. Open 3D guitar, then try Follow frets and Picking. Hands and Wireframe toggle independently. Drag to rotate, Shift-drag to pan, scroll to zoom and double-click to reset. Course practice still has the illustrated hand and neck.

The hands are procedural teaching guides. The left hand lifts between positions and staggers fingers sharing a fret. Open notes use nearby positions for camera framing. The picking hand follows stroke direction or p/i/m/a assignments. Frets beyond 24 including capo are flagged in the player. WebView2 capture checked the full guitar, Am fretting, plucking, a synthetic downstroke and toggle state. Node tests include separated fingers across an open string and camera anchoring.

Windows x64 and offline HTML builds are in outputs. The active repository is [evillwb/HitoGuitar](https://github.com/evillwb/HitoGuitar) on main. Read AGENTS.md before continuing. Keep releases free of private media, account data, keys and browser profiles.

- Four course stages, 12 lessons, 18 sections across three songs, chord and theory studies, self-rated practice, rhythm lab, pitch drills, tuner, ear training and editable local riff transcription.
- Library, .glesson and six-string Guitar Pro import, score editing, export, undo/redo, tempo, loops, attached media, manual sync and a draggable Three.js instrument.
- Added chord reference diagrams beside the tab for all three songs and selected lessons. They show the harmony even when the melody differs. The hand now holds selected arpeggios and lifts moving fingers. Course scores carry finger numbers. Fixed a 3D rod midpoint error affecting strings.
- Added Windows-only AI transcription and corrections. OpenAI Astra Medium/High, Gemini and OpenRouter have separate session-only keys. Requests require Send. Corrections default to tab only. Preview before applying and use Undo or Save copy. Input is limited to a 30-second excerpt, up to 60 MB per source, 128 selected attacks for correction and 256 returned attacks. No camera frames or video inference. Browser edition keeps local tools.
- Tests passed for 90 practice ranges, three arrangements, synthetic pitch, scheduling, progress, mock recording lifecycle, projected hand coordinates and native WebView2 rendering. The Windows test host produced a reviewable correction with a simulated OpenAI response. The executable contains the standalone HTML byte for byte.

## Resume here

1. Verify transcription and correction with user-chosen, funded provider accounts only after explicit approval to incur costs. Live AI, model availability, quality, provider errors, Gemini and OpenRouter end-to-end paths are unverified. Add audio fixture tests, stale reply and cancel tests, and verify draft acceptance, timing and undo. Do not place real keys in tests.
2. Review fast changes, wide stretches, barres, nonstandard tunings and imported fingering. Poses use swept meshes without a collision solver. Fingers may intersect and held notes can be inferred from nearby attacks. Multiple notes assigned to one picking finger use the first target. Polish hand anatomy, technique curves, camera transitions and the effects rack. Keep diagram fallback while bringing 3D into course practice.
3. Verify real microphone, speakers, save dialogs and video sync on Windows. Hidden video fixture produced a 110-byte invalid WebM and failed demux. This remains open. Replace with a valid fixture before drawing conclusions. Unsigned build, no installer.
4. More GuitarLessons parity, automatic alignment, full Guitar Pro fidelity, video-assisted fret inference, detailed coaching and reference tone matching remain. Keep guitar learning central, offline mode, light/dark themes, clean, neo-soul, math rock and ambient sounds. No hardware-specific USB selector.
