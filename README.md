# HitoGuitar

Practice guitar on Windows or open the standalone HTML in a modern browser. Start with **My path**, then try **Songs** or the timed **Library** player. All course material works offline.

- [Windows x64 app](outputs/HitoGuitar.exe) requires WebView2 and .NET Framework. The executable is unsigned.
- [Browser edition](outputs/HitoGuitar.html) runs locally after download. Download the raw file, then open it in your browser.
- [Development and handoff](AGENTS.md) covers the source layout, rebuild and tests. [Progress](PROGRESS.md) tracks outstanding work.

### Watch both hands

Open **3D guitar** or select a score in **Library**. Try **Follow frets** for the left hand or **Picking** for the right. Slow down playback and step through the tab. Toggle **Hands** for an unobstructed neck and **Wireframe** to inspect the geometry. Drag to rotate, scroll to zoom, Shift-drag to pan, or double-click to reset. Hand positions are estimated from the tab and may overlap on difficult shapes.

### Optional AI on Windows

Choose **Library → AI transcription** for a clip or **AI corrections** in an open score. Select a provider, enter your own key in the Windows dialog and check the selection before sending. OpenAI uses GPT-6.3 Astra. Try Medium for clean single notes and High for difficult voicings. Gemini and OpenRouter use their own model IDs. Choose an audio-capable model for recordings. Account access and charges depend on the provider.

Only the selected provider receives a request. Sessions keep separate keys in app memory. Clear the key or exit the app when finished. No API key is required for local practice. Requests can include instructions, selected tab and up to 30 seconds of audio. Review suggestions before applying, then use Save copy or Export. AI suggestions can misidentify strings, pitches and timing. No real provider was billed in validation.

### Credits

The application embeds third-party acknowledgements and licenses under How to play. The fingering planner adapts work from [Eran Shir’s GuitarLessons](https://github.com/eranshir/GuitarLessons). See the included LICENSE and NOTICE under work for that project. The 3D player uses Three.js. Guitar Pro import uses alphaTab.

### Video to tab

Open **Video to tab**, drop a local recording, choose Basic Pitch or Quick and select **Generate tab**. Preview or save the result, then choose **Play & edit** to check it against the recording. The offline engine uses audio only. Hammer-ons, pull-offs and bends are estimates. Open **Symbols** for the key.

See [the review report](REVIEW.md) for video lessons, the effects rack, practice tools, settings and limitations.
