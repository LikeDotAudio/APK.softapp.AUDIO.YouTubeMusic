# Contracts — AUDIO.YouTubeMusic

The app has no bus topic, HTTP route, port, environment variable or storage key.

## External interface
* It loads `https://www.youtube.com/iframe_api` (`index.html:8`).
* The API calls the global `onYouTubeIframeAPIReady` (`index.html:571`).
* It waits 15 seconds for the API (`index.html:541`).
* It loads `/FrontEnd/shared/apk-palette.css` (`index.html:11`).

## Adapter (`youtube-adapter.js`)
`createYouTubeAdapter({ YT, elementId, videoId, onReady, onState, onError })` returns these members (`youtube-adapter.js:56`).

`ready`, `load(id)`, `play()`, `pause()`, `seek(seconds)`, `setVolume(0-100)`, `state()`, `time()`, `duration()` and `title()`.
A call before the player is ready does nothing and returns a neutral value.

| Function | Result | Kept by |
|---|---|---|
| `parseVideoId(text)` | the 11 character ID, or `null` | `youtube-adapter.js:11` |
| `stateName(code)` | state name, or `unknown` | `youtube-adapter.js:19` |
| `uiState(name)` | `{ playing, label }` | `youtube-adapter.js:25` |
| `errorProblem(code)` | `{ problem, detail, fix }` | `youtube-adapter.js:38` |

Accepted links: `?v=`, `youtu.be/`, `/embed/`, `/shorts/` and `/live/`.

## Error codes
| YouTube | APK problem |
|---|---|
| 2 | `bad_input` |
| 5 | `unsupported_browser` |
| 100 | `http_not_found` |
| 101, 150 | `http_forbidden` |
| other | `device_unreachable` |

The page also uses `fetch_failed` when the script does not load.

## Catalogue (`catalog.js`)
`CATALOG` is a frozen list of five entries `{ id, videoId, category }` (`catalog.js:7`).
`catalogTitle(entry, titles)` and `formatTime(seconds)` are also exported.

## Table
The list is an `APKTable` with the id `youtube-music-tracks` and the columns `#`, Title, Video ID, Kind and Time (`track-table.js:15`). The roadmap item is ROAD-3494.

## App description and manifest
The page calls `APKSoftapp.describe()` with these problems: `fetch_failed`, `bad_input`, `http_not_found`, `http_forbidden`, `unsupported_browser` (`index.html:724`).
`display.json` has `id` `Audio_YouTubeMusic`, group `Audio`, sub-group `Stream & Catalog`, stage `03c`, `entry` `index.html` and `app`. It has no `topic` (`display.json:12`).

## Player and data shapes
* Player states: `unstarted` -1, `ended` 0, `playing` 1, `paused` 2, `buffering` 3, `cued` 5 (`youtube-adapter.js:8`). Player variables are `playsinline 1`, `controls 1`, `modestbranding 1` (`youtube-adapter.js:64`).
* The page polls the position every 500 ms (`index.html:596`).
* Table rows are `{ index, n, title, videoId, category, time }` (`track-table.js:6`).
* `catalog.js`, `youtube-adapter.js` and `track-table.js` set `module.exports` under Node; in the page their names are globals. `createYouTubeAdapter`, `trackRows` and `trackTable` are the entry points.

## Audit coverage
Read: `catalog.js`, `youtube-adapter.js`, `track-table.js` (comment lines omitted), `display.json`.
Read in part (searched for scripts, events, storage, fetch and describe): `index.html`.
Not read: `README.md`, `test/*.js`, `test/apk-table-shim.cjs`. `vendor/` is vendored code.

