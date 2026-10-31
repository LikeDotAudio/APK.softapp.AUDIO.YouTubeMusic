// The page makes no claim it does not keep, only the adapter names YT, and the
// inline script runs end to end against a fake IFrame API.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { CATALOG, catalogTitle } = require('../catalog.js');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'display.json'), 'utf8'));

test('no bus claim in the page or the manifest', () => {
  assert.doesNotMatch(html, /NowPlaying|Publishes track state|APK Bus/);
  // Nothing publishes, so the manifest names no topic (WS-03): the default
  // APK.audio/Gui/Display/<id> applies.
  assert.equal(manifest.topic, undefined);
  assert.doesNotMatch(manifest.description, /bus bridge|studio reference|FFT/i);
  assert.match(manifest.description, /nothing on the bus/);
});

test('no entry claims calibration material; no fake spectrum or telemetry', () => {
  for (const t of CATALOG) {
    const text = `${catalogTitle(t)} ${t.category}`;
    assert.doesNotMatch(text, /sine|noise|sweep|LUFS|dBFS|Atmos|calibrat|phase|sub-bass/i, text);
  }
  assert.doesNotMatch(html, /Opus 48kHz|&lt; 15 ms|< 15 ms|createOscillator|audioVisualizer/);
  assert.doesNotMatch(html, /Studio Calibration|Dolby Atmos|Frequency Sweep/);
});

test('only the adapter names the IFrame API', () => {
  assert.doesNotMatch(inline, /\bYT\.|ytPlayer\.|new YT\b|loadVideoById|playVideo|pauseVideo|seekTo|getCurrentTime/);
  assert.match(html, /<script src="youtube-adapter\.js"><\/script>/);
});

test('the neutrals come from the shared palette', () => {
  assert.match(html, /href="\/FrontEnd\/shared\/apk-palette\.css"/);
});

function el() {
  const e = { textContent: '', innerHTML: '', style: {}, dataset: {}, className: '', value: '75', children: [],
    appendChild(c) { this.children.push(c); }, querySelector: () => ({ parentNode: el() }) };
  return e;
}

test('the inline script runs: ready, play, ended → next video, real title shown', () => {
  const els = {}; const calls = []; let events = null; let onload; const timers = [];
  const YT = { PlayerState: { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 },
    Player: class {
      constructor(id, o) { events = o.events; calls.push(['new', o.videoId]); }
      loadVideoById(v) { calls.push(['load', v]); } playVideo() { calls.push(['play']); } pauseVideo() { calls.push(['pause']); }
      setVolume(v) { calls.push(['vol', v]); } seekTo() {} getCurrentTime() { return 30; } getDuration() { return 120; }
      getPlayerState() { return 1; } getVideoData() { return { title: 'Reported <b>title</b>' }; } } };
  const ctx = { console, Math, Object, String, Number,
    document: { getElementById: id => (els[id] ||= el()), createElement: () => el(), querySelectorAll: () => [] },
    window: { addEventListener: (t, fn) => { if (t === 'load') onload = fn; }, YT },
    setInterval: (fn) => { timers.push(fn); return 1; }, prompt: () => 'https://youtu.be/dQw4w9WgXcQ' };
  vm.createContext(ctx);
  for (const f of ['catalog.js', 'youtube-adapter.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  vm.runInContext(inline, ctx, { filename: 'index.html' });
  onload();
  assert.equal(els.bottomTitle.textContent, `YouTube video ${CATALOG[0].videoId}`);
  vm.runInContext('onYouTubeIframeAPIReady()', ctx);
  assert.deepEqual(calls[0], ['new', CATALOG[0].videoId]);
  events.onReady({});
  assert.deepEqual(calls.at(-1), ['vol', 75]);
  assert.equal(els.streamPosition.textContent, '0:30 / 2:00');
  vm.runInContext('togglePlay()', ctx);
  assert.deepEqual(calls.at(-1), ['play']);
  events.onStateChange({ data: 1 });
  assert.equal(els.streamState.textContent, 'Playing');
  assert.equal(els.bottomTitle.textContent, 'Reported <b>title</b>');   // as text, never HTML
  events.onStateChange({ data: 0 });                                     // ended → the next example
  assert.deepEqual(calls.at(-1), ['load', CATALOG[1].videoId]);
  vm.runInContext('loadCustomUrl()', ctx);
  assert.deepEqual(calls.at(-1), ['load', 'dQw4w9WgXcQ']);
  assert.equal(els.streamVideo.textContent, 'dQw4w9WgXcQ');
  events.onStateChange({ data: 1 });                                     // its title arrives: the panel keeps the URL's video
  assert.equal(els.streamVideo.textContent, 'dQw4w9WgXcQ');
});
