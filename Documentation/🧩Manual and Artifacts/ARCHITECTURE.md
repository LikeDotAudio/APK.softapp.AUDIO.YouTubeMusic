# AUDIO.YouTubeMusic architecture

## Using it

The OS launcher finds the app through `display.json`. The walker `PODS/POD.THIN/WEB.OsApi/SRC/osapi/apps.py` reads it (`WEB.OsApi/SRC/osapi/apps.py:270`). It puts the portal `app` address on the tile (`WEB.OsApi/SRC/osapi/apps.py:118`). The Launch Pad frames that address.

To open it on its own, browse to `/APK:Softapps/AUDIO/AUDIO.YouTubeMusic/index.html` on web-static
or on the Storage-Portal at :8080, or open `index.html` from a checkout. The YouTube player needs
internet access; the rest of the page works without it. The shared palette comes from
`/FrontEnd/shared/apk-palette.css`, with inline fallbacks for a checkout opened from disk.

## Parts

| Part | File | What it holds |
| :-- | :-- | :-- |
| Manifest | `display.json` | Launcher name, icon, group "Audio", stage `03c`, `entry` and `tech`; the description says it publishes nothing. No `topic` key: nothing publishes, so WEB.OsApi's default display identity `APK.audio/Gui/Display/<id>` applies. |
| Page | `index.html` | Header, sidebar (video list only; no bus block), example table, YouTube viewport, player panel, transport bar; CSS and the UI script inline. The UI script talks to `player` (the adapter) only. |
| Table | `track-table.js` | The `APKTable` for the example list. Its host element carries the class `apk-table-host`, which the vendored style hides. |
| Example videos | `catalog.js` | `CATALOG`: five ordinary YouTube video IDs, labelled "Example video" — not calibration material; `catalogTitle` shows YouTube's reported title once known; `formatTime`. |
| YouTube adapter | `youtube-adapter.js` | `createYouTubeAdapter({YT, elementId, videoId, onReady, onState, onError})` → `load`, `play`, `pause`, `seek`, `setVolume`, `state`, `time`, `duration`, `title`; every call a safe no-op until ready. Pure `parseVideoId`, `stateName`, `uiState`. The only file that names `YT` or a player method. |
| Tests | `test/` | `node --test`: the adapter against a fake `YT.Player` (state → UI mapping, calls, guards), URL parsing, and the page run in a vm over a stub DOM (no bus claim, no calibration labels, only the adapter names YT). |

## Data flow

1. **Load.** The page loads `https://www.youtube.com/iframe_api` and renders the `CATALOG` rows.
   When the API calls `onYouTubeIframeAPIReady`, the page builds the adapter, which creates a
   `YT.Player` cued to the first example.
2. **Select and play.** A row click or the transport buttons call `player.load` / `play` / `pause`.
3. **Player events.** The adapter turns each state code into a name and a UI state
   (`playing`/`buffering` → playing; `paused`, `ended`, `cued`, `unstarted` → not); the page sets
   the play button and label from it, records the title YouTube reports, and on `ended` loads the
   next example.
4. **Position.** Every 500 ms the page reads `player.time()` and `player.duration()` — the video's
   real position and length — for the progress bar and the panel.
5. **Seek and volume.** A click on the progress bar seeks to that fraction of the real duration.
   The slider sets the YouTube volume (0 to 100).
6. **No spectrum.** The video's audio plays inside YouTube's cross-origin frame, which the page
   cannot measure, so there is no analyser and no tone (the panel says so).
7. **Fetch.** The only network traffic is YouTube's own and the shared palette. No bus topic is
   written and no APK.audio HTTP endpoint is called.
