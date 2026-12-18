# HitoGuitar 2.0 · Local review

## Start here

For six original exercises based on your listening preferences, open Library and search for a style. Choose **Play with tone** to start the study with its suggested preset.

| Study | Style | Practice goal |
|---|---|---|
| Paper Lanterns | J-pop | IVmaj7 – V7 – iii7 – vi7 arpeggios |
| Balcony Light | Mandopop | Melody above a ringing bass |
| After Hours | Neo-soul | Offbeat shell voicings |
| Glass Steps | Math rock | 3 + 3 + 2 accents |
| Low Tide | Ambient | Delay and controlled note releases |
| Pocket Change | Clean funk | Short upper-string triads |

Open **Library → First Light → Performance**. Play, drag the tab or waveform, then try the Picking and Follow frets cameras. Use the arrows beside the song name to change lessons. Attach an audio file for Original and Pan. Use the plus button to add a separate backing track synchronized from time zero. Choose Guide to loop a phrase at 60% and increase speed every three passes. The speed slider follows the available speed presets.

Click a fret to audition just that string. Use the up and down arrows to edit it, or Position to move the same pitch between strings. Undo, redo and save a copy are available below the waveform. Compare tab accepts a separate Guitar Pro or .glesson lead and lists disagreements for manual review. It searches a limited offset and tempo range. It never silently replaces notes.

In Tone studio try Sea glass, Sunset stack or Pulse clean. Drag dials vertically, toggle devices, adjust the cabinet or EQ, solo a string, save named presets, or store A and swap with B. The guitar pickup and picking changes affect new attacks. The rack processes reconstruction and offline mono DI files. The modulation, gate and space effects are approximations. Shimmer uses octave harmonics. They are not measurements of specific hardware.

In **Library → Video to tab** choose Quick, Basic Pitch, or E♭ lead. Neural mode accepts 0.75 to 120 seconds of decodable audio or video up to 120 MB. It runs locally on CPU. Select Cancel to stop. Choose Generate tab for a preview, save the draft or choose Play & edit. The top navigation also opens Video to tab. Symbols explains h, p, b, r, slides and other marks. Turn off Suggest techniques for a plain draft. Check the recording before trusting any fret or technique. Saved lessons can retain linked media when you explicitly choose Keep media offline. Pending import storage is opt-in. Analyze take keeps up to 75 recent summaries across lessons and offers a loop around a difficult passage.

Performance → Export prepares stereo guitar mix, wet stem, dry mono DI, 24-bit cabinet response, mono WAV reamping, MIDI, MusicXML or the editable lesson. Audio includes reconstruction only and uses current speed. The rendered length limit is five minutes including the five-second effects tail. MIDI and 4/4 MusicXML use score time and a single tempo. Complex ornaments, nonstandard meter, repeats and multitrack arrangements need manual checking. Verify interoperability in your target editor.

## Test evidence and remaining work

- Windows WebView2 passed the original lesson suite and a new studio test. The player retained the time across layout switches, edits were reversible, knobs retained the active effects graph, and local file storage round-tripped. The comparison test matched 64 of 64 notes against the same score.
- Checked the MIDI header, parsed 86 MusicXML technical entries including split notes, detected nonzero audio in dry, processed and mix renders, and generated a mono 24-bit impulse and stereo reamp. Real listening tests, DAW import and full round trips remain open.
- A synthetic two-tone signal produced both expected pitches and one duplicate. A separate real solo study gave 232 lead estimates over 32.53 seconds. Only 75 estimates matched a separate arrangement by pitch and timing after alignment and 34 of those matched string. The two sources differ. This is a diagnostic comparison, not an accuracy guarantee.
- Preview playback advanced at 40%, 60% and 100%. Pan played a local teaching video alongside synthesis with opposite stereo settings. Layout checks included 859 and 413 CSS pixels at zoom. Physical phones, high-DPI hardware, microphone and camera still need testing.
- The 3D hands are procedural. Taps, pitch curves and tremolo arm movement depend on input metadata. Realistic anatomy, robust transitions at extreme stretches and automatic hand tracking from video remain unfinished. Some diagrams are intentionally retained for study and fallback.
- The toolbar language selector translates primary actions only. The visual design uses original artwork. Exact site parity, a matching commercial song catalog, personalized song recommendations, full video-based transcription and automatic YouTube imports remain incomplete.
- The per-user MSI contains the same Windows app and adds upgrade detection. Setup, upgrade, rollback and removal on a clean Windows profile are untested. Both binaries are unsigned. Live cloud AI remains unverified.

## Earlier 1.1 notes for regression testing

18 December 2026 · Windows x64 and offline browser

This is a test build. The installer and portable executable are unsigned. For the first playthrough, use the portable executable or standalone HTML.

## Five-minute playthrough

1. Open Library → First three notes. The 16-second original animation shows finger numbers above synchronized tab. Listen once and play the second half. Drag the waveform while playing, then pause and drag the tab itself. Both should land at the chosen position. Dragging outside A–B turns the loop off.
2. Open First Light → 3D guitar → Follow frets. Press F to alternate fret and finger labels. Try Beat guide, Auto camera, Picking and Focus. Escape leaves Focus. In Settings change the tab spacing, starting speed and volume. Save, close, then reopen to check the defaults.
3. Open Tone studio, choose Glass math and compare with Velvet soul. Effects process the synthesized tab guitar. With attached video choose Audio · Tab to hear them. Use Audio · Recording to hear the source. Under Practice tools enable Speed ladder. A loop starts at 50% and rises one speed step every three repeats until 100%.
4. Under Theory, try Chord explorer. Build a progression, preview each strum, and open it as a practice score. Try Scale builder or Live spectrum. The latter asks for microphone permission and does not monitor the mic through your speakers.
5. Try Library → Video to tab with a short, isolated guitar line. Choose the tempo for the estimated 4/4 bar grid. Review and edit the result before saving. Media links last for the session. Export the tab separately to keep a backup.

## Feature review

| Area | What works in this build | Remaining work |
| --- | --- | --- |
| Sunburst guitar | Original procedural 24-fret model, maple neck, three pickups, cream guard, corrected tuner routing and tremolo arm | Approximation of the supplied photo. Body carving, finish, neck profile and hardware still differ. |
| Hands and motion | Two articulated hands, staggered contacts, middle knuckle separation, bends, vibrato, picking and strumming. The guide arcs toward the next attack. | Stylized anatomy. Fast changes, extended chords, repeated picking fingers and barres can intersect or use an awkward position. No full anatomical collision solver. |
| Course and player | Both use 3D by default. Auto camera visits both hands. Focus, zoom, tab and waveform seeking, labels, loop and playback tools work together. | The 2D views remain selectable for precise fret entry, quizzes, accessibility and WebGL fallback. No frame-rate or latency guarantee. |
| Reference studio | Side rack on wide screens, waveform for recordings, attack overview for scores, technique curves and a moving beat marker. | Some cameras and playing techniques are approximations. No physical reconstruction of a particular recorded performance. |
| Tone and AI | Seven presets and eight controls for compression, drive, phaser, bass, mids, treble, delay and room. One custom slot. Optional AI tone preview and application. | No direct hardware control, live pedalboard input, exact amp/cabinet modeling or independent validation of tone quality. |
| Transcription | Four original animated mini-lessons with audio. Local video-to-tab estimates single notes from audio. Optional Windows AI uses short audio excerpts. | No automatic visual fingering reconstruction from uploaded videos, reliable offline chord separation or sustained full-song AI analysis. No live provider request was sent. |
| Fret camera | Practice tools → Fret camera. With a fixed camera, mark the nut and 12th fret on an empty neck. It measures the most changed region and offers a same-pitch string substitution for eligible single notes. | Experimental. Lighting, neck motion, perspective and other fingers can mislead it. No physical camera test or individual fingertip identification. |
| Video alignment | Sync → Auto-align proposes a recording offset and small linear drift correction. Review before applying. Manual anchors and undo remain available. | Repeated patterns can produce several matches. Long intros, tempo changes and unrelated recordings need manual adjustment. |
| GuitarLessons coverage | Local score library, file queue with retry, tab folder import, six-string Guitar Pro track selection, editable .glesson scores, original recording, timed tab, A/B, slow practice, hand views and corrections. | No persistent local tab index, restartable queue, web reference search, direct YouTube analysis, community service, full Guitar Pro fidelity or full upstream parity. |
| Coaching | Analyze take compares an isolated recording with the score at original speed. It reports matched onsets, timing, levels, single-note pitch and bend peak. Existing tuner, ear drills, microphone practice and rhythm lab remain. | Timing assumes a known intro offset. Pitch tracking can fail on chords, effects or noise. The app cannot identify which finger caused stray string noise. |
| Windows | Portable EXE and per-user MSI with Start menu shortcut. Requires WebView2 and .NET Framework. | No suitable signing certificate was available. A clean Windows install, upgrade, removal, hardware and speaker tests remain. |

## Evidence and release criteria

- Windows WebView2 received a mouse drag on a 16-second timeline and landed at 11.55 seconds. A separate playing-state test paused at 7 seconds while seeking and resumed on release. The late-song check showed six stationary lines and switched the same note from fret 2 to finger 3.
- All four video audio tracks decoded. The first lesson loaded video at four seconds. Local transcription recovered its 16 expected pitches. The coach matched 16 attacks. A separate synthetic alignment test recovered a 370 ms offset. These measurements cover controlled audio only.
- The Windows test exercised saved settings, the effect graph, the speed ladder, all 38 chord shape selections and creation of a scale study. The camera-region estimator recognized a synthetic change at fret 3. No images were sent.
- The provider bridge used mock replies. A four-second excerpt passed through the audio preparation path. The mock tone result applied eight parameters. No configured OpenAI key was available, so live availability, billing, transcription accuracy, tone estimates and Gemini/OpenRouter behavior remain unverified. Keep keys out of chat and source files.
- Before public distribution, test with a physical guitar, camera, representative recordings and multiple Windows display sizes. Validate installation on a clean system, sign the builds, review upstream licensing and retest the provider paths with real credentials.

## Design references

The supplied photos and screenshots informed the instrument and layout. The [public preview of the X example](https://top101.site/gpt-6-3-astra/beat-it-guitar-solo-simulator/) informed camera and studio controls. The live demo was inaccessible. The [GuitarLessons project](https://github.com/eranshir/GuitarLessons) informed the feature comparison and the credited fingering adaptation.
