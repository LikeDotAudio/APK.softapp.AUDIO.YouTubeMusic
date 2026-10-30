# AUDIO.YouTubeMusic architecture

## Using it

The OS launcher finds the app through `display.json`. WEB.OsApi's `project_apps()` walks the
repository, reads `entry` and `tech` from each folder's `display.json`, and files this folder as a
`web` project app with the URL `/repo/PODS/POD.THIN/Softapps/AUDIO/AUDIO.YouTubeMusic/index.html`
(`PODS/POD.THIN/WEB.OsApi/SRC/server.py:3838`). Opening it from the Launch Pad mounts that URL in an
iframe (`PODS/POD.THIN/OS/Apps/Project/mount-project-app/mount-project-app.js:15`). The `app` key,
`APK:Softapps/AUDIO/AUDIO.YouTubeMusic/index.html`, is the served path of the same file.

To open it on its own, browse to `/APK:Softapps/AUDIO/AUDIO.YouTubeMusic/index.html` on web-static
or on the Storage-Portal at :8080, or open `index.html` from a checkout. The YouTube player needs
internet access; the rest of the page works without it.

## Parts

| Part | File | What it holds |
| :-- | :-- | :-- |
| Manifest | `display.json` | Launcher name, icon, group "Audio", stage `03c`, `entry` and `tech`. |
| Page | `index.html` | Header, sidebar, catalog table, YouTube viewport, spectrum canvas, transport bar; all CSS and JS inline. |
| Catalog | `index.html:574` | `CATALOG`: five hard-coded entries (YouTube video ID, title, artist, category, duration, tone frequency). |
| YouTube player | `index.html:593` | `onYouTubeIframeAPIReady`, `onPlayerReady`, `onPlayerStateChange`: the `YT.Player` in `#ytPlayer` and its events. |
| Tone engine | `index.html:734` | `playAudioEngine` / `pauseAudioEngine`: a triangle oscillator, analyser and gain node. |
| Visualizer | `index.html:779` | `startVisualizer`: a `requestAnimationFrame` loop drawing analyser bins as bars. |
| Custom video | `index.html:832` | `loadCustomUrl`: takes a `watch?v=` URL, a `youtu.be/` URL or a bare ID and loads it. |

## Data flow

1. **Load.** The page loads `https://www.youtube.com/iframe_api` (`index.html:8`) and renders the
   `CATALOG` rows. When the API calls `onYouTubeIframeAPIReady`, it creates a `YT.Player` cued to
   the first entry's video ID.
2. **Select and play.** A row click or the transport buttons call `loadVideoById` on the player and
   start the tone engine at the entry's `freq`. Play/pause calls `playVideo` / `pauseVideo`.
3. **Player events.** `PLAYING` starts the visualizer and the one-second timer; `PAUSED` and
   `ENDED` stop the timer and update the labels.
4. **Visualize.** Each animation frame reads the analyser's byte frequency data (the oscillator, not
   the video) and draws 32 bars.
5. **Seek and volume.** A click on the progress bar calls `seekTo` at the matching second of the
   catalog duration. The slider sets the YouTube volume (0 to 100) and the tone gain.
6. **Fetch.** The only network traffic is YouTube's own: the IFrame API script and the embedded
   player. No bus topic is written and no APK.audio HTTP endpoint is called.
