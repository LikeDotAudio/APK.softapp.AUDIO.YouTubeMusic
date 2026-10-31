# AUDIO.YouTubeMusic principles

AUDIO.YouTubeMusic is a single-page softapp that puts a YouTube player inside APK.audio: an
example table, a transport bar and the embedded YouTube video. It uses the IFrame Player API to
load, play, pause, seek and set the volume of videos, and any video can be loaded by URL or ID.
It draws no spectrum: the browser cannot read audio out of a cross-origin YouTube frame, and a
tone played beside the video would measure the wrong thing.

## The rules it keeps

1. **One folder, one page, nothing to build.** `index.html` plus two plain scripts
   (`catalog.js`, `youtube-adapter.js`); no bundler.
2. **YouTube is driven through its own API, behind one adapter.** The page loads the official
   IFrame API and controls the player only through `youtube-adapter.js`; the UI script never names
   `YT` or a player method (`test/page.test.js` checks).
3. **The player state is the play state.** The play button, the state label, the position and the
   duration come from YouTube's own state events and `getCurrentTime` / `getDuration`
   (`uiState` in the adapter; `test/adapter.test.js`).
4. **Say only what is true.** The examples are labelled as ordinary videos and show the title
   YouTube reports; nothing claims a tone, a level, a codec or a latency; the page and manifest say
   it publishes nothing on the bus.
5. **It runs in the browser and nowhere else.** No server, port, volume or config file.

## Where it breaks them

- **Inert manifest keys.** `app`, `kind`, `class` and `autostart` are ignored for a folder under
  Softapps (`server.py` `project_apps`). There is no `topic` key, since nothing publishes.
- **Remote content.** The example IDs are third-party videos; one can be removed or region-blocked
  at any time (the adapter reports the player's error code in the state label).
