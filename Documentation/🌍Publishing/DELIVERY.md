# AUDIO.YouTubeMusic delivery

AUDIO.YouTubeMusic is static files. It is served as it sits in the tree.

- **Repository:** https://github.com/LikeDotAudio/APK.softapp.AUDIO.YouTubeMusic (private), a
  submodule of the APK.audio monorepo at `PODS/POD.THIN/Softapps/AUDIO/AUDIO.YouTubeMusic`.
- **Build:** none. There is no bundler, package file or compile step.
- **Test:** `node --test` from the repo root (Node 20+, no install): `test/adapter.test.js`, `test/page.test.js`.
- **Images:** `PODS/POD.THIN/WEB.Frontend-Assets/Docker/Dockerfile` copies the whole
  `PODS/POD.THIN/Softapps` tree to `/srv/www/Softapps` and links it as `/srv/www/APK:Softapps`.
  That image (web-static) is the only one that carries Softapps. Since PLAN-3421.01 the
  Storage-Portal image built by `PODS/POD.database/DATABASE.server.SQL/Docker/Dockerfile` keeps an
  empty `Softapps/` placeholder and its `nginx.conf` proxies `/APK:Softapps/` and `/Softapps/` to
  web-static.
- **Where it lands:** `/APK:Softapps/AUDIO/AUDIO.YouTubeMusic/index.html` on web-static, and the
  same path on the Storage-Portal at :8080 through the proxy. The OS launcher opens it as
  `/repo/PODS/POD.THIN/Softapps/AUDIO/AUDIO.YouTubeMusic/index.html`. No container, port, volume
  or config file of its own.
- **After an edit:** run `up-stack.sh WEB.Frontend-Assets`
  (`PODS/POD.manager/MANAGER.Docktor/K8/up-stack.sh`). Rebuilding `DATABASE.server.SQL` is no
  longer needed for Softapps, since that image proxies them. Then commit in this repository and bump
  the submodule pointer in APK.audio.

## Delivered from the 2026-10-30 audit
A softapp tile in the OS Launch Pad (group Audio), carried by the WEB.Frontend-Assets image.
- **False bus claim removed** — the sidebar's "Publishes track state onto `…/YouTubeMusic/NowPlaying`" is now "Not connected: this page publishes nothing on the bus"; `display.json`'s description drops "studio reference tracks … FFT visualizer … APK broadcast bus bridge". Verified by `test/page.test.js`.
- **`topic` with no publisher (WS-03, LOOSE-sdk-audio-youtubemusic)** — the `topic` key is gone from `display.json` and the sidebar's "APK Bus" block is gone from `index.html`: nothing publishes, so WEB.OsApi's default `APK.audio/Gui/Display/<id>` identity applies. Verified by `test/page.test.js` (no `topic`, no "APK Bus").
- **Catalog relabelled** — `CATALOG` moved to `catalog.js` as five "Example video" entries with their IDs; a row shows the title YouTube itself reports (`getVideoData`) once known, else "YouTube video <id>"; no calibration names, invented artists or durations. The "Studio Calibration / Dolby Atmos / Frequency Sweep" nav and banner are gone. The audible triangle-wave tone that played over the video, the spectrum drawn from it, and the fixed "Opus 48kHz / < 15 ms" telemetry are removed; the panel shows the real video ID, position and state, and says why there is no spectrum. Track time now comes from the player (`getCurrentTime` / `getDuration`), and `ended` loads the next example. Verified by `test/page.test.js`.
- **`YT.Player` behind one adapter** — `youtube-adapter.js` (`createYouTubeAdapter`) is the only file that names `YT` or a player method; every call is a safe no-op until `onReady`; `parseVideoId` replaces the page's split-on-`v=` parsing (now also `embed/`, `shorts/`, and rejects non-IDs). Verified by `test/page.test.js` ("only the adapter names the IFrame API").
- **Headless state-mapping check** — `test/adapter.test.js` drives the adapter with a fake `YT.Player`: every documented state code → UI state, the calls and their clamping, the pre-ready guard, error reporting; `test/page.test.js` runs the inline script against a fake IFrame API (ready → volume, play, ended → next, real title shown as text, URL load). `node --test`: 9/9 pass.
- **Shared palette** — neutrals read the fixed dark tier-1 tokens of `/FrontEnd/shared/apk-palette.css` (WEB.Frontend-Assets, W09), with inline fallbacks; YouTube red stays local.

## Delivered 2026-11-11 – 2026-11-12

From this repository's own commits (the commit message is the record):

- vendor: apk-contracts web bundle refreshed from contracts/generated/web (report.ts: LogLine + ProblemRecord, System/Problems family) (`dff76fc`)
- vendor/apk-softapp: re-vendored — every problem card is reported through the SDK (ROAD-3695 step 2) (`7320b64`)
- vendor: apk-contracts web bundle refreshed from contracts/generated/web (five report codes, ROAD-3695; unit-gate, ROAD-3684) (`b31c6fb`)
- re-vendor apk-contracts web bundle: contracts 2.4.0 retires APK.audio/Tests/{suite} (ROAD-3729) (`c9a8057`)
- vendor: apk-contracts re-vendored (contracts gained the youtube_audio problem codes, root f013ba68a) (`3ae160c`)
- vendor/apk-contracts: refresh to contracts/generated/web after ROAD-3759 (contracts split; CHAT_TOPIC origin note) (`3880160`)
- vendor: apk-softapp / apk-table re-joined from their parts (one GENERATED banner line; ROAD-3762) (`6c8658a`)

## Releases
- **Released `2.0.0`, tag `v2.0.0`** (2026-11-01, ROAD-3452, the owner's V2) — no SDK pin; every manifest says 2.0.0; GitHub release `v2.0.0`.
