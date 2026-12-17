# HitoGuitar

Practice guitar on Windows or open the standalone HTML in a modern browser. Start with **My path**, then try **Songs** or the timed **Library** player. All course material works offline.

- [Windows x64 app](outputs/HitoGuitar.exe) requires WebView2 and .NET Framework. The executable is unsigned.
- [Browser edition](outputs/HitoGuitar.html) runs locally after download. Download the raw file, then open it in your browser.
- [Development and handoff](AGENTS.md) covers the source layout, rebuild and tests. [Progress](PROGRESS.md) tracks outstanding work.

### Optional AI on Windows

Choose **Library → AI transcription** for a clip or **AI corrections** in an open score. Select a provider, enter your own key in the Windows dialog and check the selection before sending. OpenAI uses GPT-6.3 Astra. Try Medium for clean single notes and High for difficult voicings. Gemini and OpenRouter use their own model IDs. Choose an audio-capable model for recordings. Account access and charges depend on the provider.

Only the selected provider receives a request. Sessions keep separate keys in app memory. Clear the key or exit the app when finished. No API key is required for local practice. Requests can include instructions, selected tab and up to 30 seconds of audio. Review suggestions before applying, then use Save copy or Export. AI suggestions can misidentify strings, pitches and timing. No real provider was billed in validation.

### Credits

The application embeds third-party acknowledgements and licenses under How to play. The fingering planner adapts work from [Eran Shir’s GuitarLessons](https://github.com/eranshir/GuitarLessons). See the included LICENSE and NOTICE under work for that project. The 3D player uses Three.js. Guitar Pro import uses alphaTab.
