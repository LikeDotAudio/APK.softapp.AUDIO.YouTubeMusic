# AUDIO.YouTubeMusic principles

AUDIO.YouTubeMusic is a single-page softapp that puts a YouTube player inside APK.audio: a
catalog table, a transport bar, the embedded YouTube video and a spectrum view. The YouTube half is
real: it uses the IFrame Player API to load, play, pause, seek and set the volume of videos, and
any video can be loaded by URL or ID. The spectrum half is not: the browser cannot read audio out
of a cross-origin YouTube frame, so the bars are drawn from a test-tone oscillator the page plays
alongside the video.

## The rules it keeps

1. **One folder, one page, nothing to build.** The whole app is `index.html`; markup, style and
   script are inline. `display.json:10` (`"entry": "index.html"`) and `display.json:11`
   (`"tech": "web"`) are the two keys the softapp catalogue reads
   (`PODS/POD.THIN/WEB.OsApi/SRC/server.py:2757`).
2. **YouTube is driven through its own API, not scraped.** The page loads the official IFrame API
   (`index.html:8`) and controls the player only through it: `new YT.Player` (`index.html:594`),
   `loadVideoById` (`index.html:658`, `index.html:842`), `seekTo` (`index.html:729`) and
   `setVolume` (`index.html:692`).
3. **The player state is the play state.** `onPlayerStateChange` (`index.html:614`) sets the play
   button and the stream-state label from YouTube's own `PLAYING`, `PAUSED` and `ENDED` events.
4. **It runs in the browser and nowhere else.** No server, port, volume or config file.

## Where it breaks them

- **The bus claim is not backed by code.** The sidebar (`index.html:476`), the README and the
  `display.json` description say it publishes track state to
  `APK.audio/Gui/Softapps/Audio/YouTubeMusic/NowPlaying`. The page has no MQTT client and
  publishes nothing. The `topic` key (`display.json:14`) is not read by the softapp catalogue
  either.
- **The catalog labels do not match the videos.** `CATALOG` (`index.html:574`) is a hard-coded list
  of five entries titled as calibration material ("1kHz Precision Sine", "Pink Noise", "Frequency
  Sweep"). The video IDs behind them are not those recordings; at least `9bZkp7q19f0`
  (`index.html:575`) and `kJQP7kiw5Fk` (`index.html:578`) are widely known pop music videos.
- **The spectrum is not the video's audio.** `playAudioEngine` (`index.html:734`) starts an audible
  triangle-wave oscillator at the entry's `freq` (`index.html:759`) and the analyser reads that.
  Selecting a track starts the tone even while the video is paused.
- **Visualizer loops pile up.** `startVisualizer` (`index.html:779`) is called from both
  `playAudioEngine` (`index.html:765`) and the `PLAYING` event (`index.html:619`) and never cancels
  the previous `requestAnimationFrame` loop.
- **"Play Channel" throws.** The banner button calls `playCurrentTrack()` (`index.html:493`), which
  is not defined anywhere in the page.
- **Track time is a counter, not the video.** A one-second interval advances to the next entry at
  the catalog's `durationSec`, regardless of the real video length.
- **Static telemetry.** "Opus 48kHz (YouTube Dash)" and "< 15 ms" latency (`index.html:535`,
  `index.html:536`) are fixed text, not measured.
- **README features with no code.** The README describes an audio-only/video mode switch, an
  oscilloscope, queues and history. None of these exist in `index.html`.
- **Inert manifest keys.** `app` (`display.json:12`), `kind`, `class`, `topic` and `autostart` are
  ignored for a folder under Softapps (`server.py:2757`).
