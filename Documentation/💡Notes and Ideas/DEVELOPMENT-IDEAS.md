# Development ideas — AUDIO.YouTubeMusic

These ideas are visible in the files and the history. This page is not a plan. Roadmap items are only in the root `roadmap.htm`.

## An adapter that can be faked
The adapter takes `YT` as an argument. A test gives a false one. A second video source could use the same page with its own adapter.

## Problems as data
Each player error maps to a catalogue code and a first step. New codes go into one function.

## One table for the list
The list is an `APKTable`, so any script can reach it with `APKTable.get('youtube-music-tracks')` (`track-table.js:3`).
