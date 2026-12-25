# Character — AUDIO.YouTubeMusic

This player is honest to the point of being dry. It refuses to claim what it cannot measure.

## Its voice
The panel says `No spectrum: the video's audio plays inside YouTube's cross-origin frame, which this page cannot measure.` (`index.html:488`).
The catalogue comment insists `They are NOT calibration material` (`catalog.js:3`).

## What it cares about
* Truth over decoration. The title is the one YouTube reports (`catalog.js:15`).
* One door to the outside. Only the adapter names `YT` (`youtube-adapter.js:1`).
* Safe calls. A call before the player is ready is a no-op (`youtube-adapter.js:54`).

## Scars
* A title from YouTube is text and never HTML (`track-table.js:4`).
* A lost script used to leave a silent page. Now a card says why, with a Retry button (`index.html:541`).

## A loose end in the page
The HTML comment still says `Video Frame & FFT Visualizer`. There is no FFT (`index.html:472`).
