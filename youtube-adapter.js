// youtube-adapter.js — the one door to the YouTube IFrame Player API.
// The page talks to this adapter only; nothing else names YT or a player
// method. The pure parts (parseVideoId, stateName, uiState) and the adapter
// itself (given a fake YT) are tested under `node --test` (test/adapter.test.js).
// Classic script for index.html; CommonJS under Node.

// YT.PlayerState's documented codes, used when the API object lacks them.
const YT_STATES = Object.freeze({ UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 });

// An 11-character video ID from a bare ID or any common YouTube URL; null otherwise.
function parseVideoId(input) {
  const text = String(input || '').trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(text)) return text;
  const m = text.match(/(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/);
  return m ? m[1] : null;
}

// A player state code → its name.
function stateName(code, states = YT_STATES) {
  for (const [name, value] of Object.entries(states)) if (value === code) return name.toLowerCase();
  return 'unknown';
}

// A state name → what the UI shows: is the transport "playing", and the label.
function uiState(name) {
  switch (name) {
    case 'playing': return { playing: true, label: 'Playing' };
    case 'buffering': return { playing: true, label: 'Buffering' };
    case 'paused': return { playing: false, label: 'Paused' };
    case 'ended': return { playing: false, label: 'Ended' };
    case 'cued': return { playing: false, label: 'Ready' };
    default: return { playing: false, label: 'Standby' };
  }
}

// A YouTube onError code (the IFrame API's documented ones) → the APK problem
// code to show, what it means, and the first thing to do. Wire constants only.
function errorProblem(code) {
  switch (Number(code)) {
    case 2: return { problem: 'bad_input', detail: 'YouTube error 2: the video ID is not valid',
      fix: ['Check the URL or ID: an ID is 11 letters, digits, - or _ (the part after v= or youtu.be/).'] };
    case 5: return { problem: 'unsupported_browser', detail: 'YouTube error 5: this browser cannot play the video in its HTML5 player',
      fix: ['Try another video, or open it in a current Chrome, Edge or Firefox.'] };
    case 100: return { problem: 'http_not_found', detail: 'YouTube error 100: the video was removed or made private',
      fix: ['Pick another row, or load a different video by URL.'] };
    case 101: case 150: return { problem: 'http_forbidden', detail: 'YouTube error ' + code + ': the owner does not allow this video to play embedded',
      fix: ['Watch it on youtube.com instead, or pick a video that allows embedding.'] };
    default: return { problem: 'device_unreachable', detail: 'YouTube player error ' + code,
      fix: ['Press Retry to load the video again; check this machine can reach youtube.com.'] };
  }
}

// Build the player in `elementId`. Callbacks: onReady(), onState(name, ui),
// onError(code). Every method is safe before the player is ready (it is a no-op
// that returns a neutral value) — the page never checks `player && player.x`.
function createYouTubeAdapter({ YT, elementId, videoId, onReady, onState, onError }) {
  let player = null;
  let ready = false;
  const states = (YT && YT.PlayerState) || YT_STATES;
  const call = (method, ...args) => (ready && player && typeof player[method] === 'function' ? player[method](...args) : undefined);

  player = new YT.Player(elementId, {
    height: '100%', width: '100%', videoId,
    playerVars: { playsinline: 1, controls: 1, modestbranding: 1 },
    events: {
      onReady: () => { ready = true; if (onReady) onReady(); },
      onStateChange: (event) => { const name = stateName(event.data, states); if (onState) onState(name, uiState(name)); },
      onError: (event) => { if (onError) onError(event && event.data); },
    },
  });

  return {
    get ready() { return ready; },
    load(id) { const vid = parseVideoId(id); if (vid) call('loadVideoById', vid); return vid; },
    play() { call('playVideo'); },
    pause() { call('pauseVideo'); },
    seek(seconds) { call('seekTo', Math.max(0, seconds), true); },
    setVolume(percent) { call('setVolume', Math.max(0, Math.min(100, Math.round(Number(percent) || 0)))); },
    state() { const code = call('getPlayerState'); return code === undefined ? 'unstarted' : stateName(code, states); },
    time() { return Number(call('getCurrentTime')) || 0; },
    duration() { return Number(call('getDuration')) || 0; },
    // The title YouTube reports for the loaded video ('' until it knows).
    title() { const data = call('getVideoData'); return (data && data.title) || ''; },
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { YT_STATES, parseVideoId, stateName, uiState, errorProblem, createYouTubeAdapter };
}
