// youtube-adapter.js: player states map to UI states, and the adapter drives a
// fake YT.Player — the headless check the 2026-10-30 audit asked for.
const test = require('node:test');
const assert = require('node:assert/strict');
const { YT_STATES, parseVideoId, stateName, uiState, createYouTubeAdapter } = require('../youtube-adapter.js');

test('every documented player state maps to a UI state', () => {
  const expected = { unstarted: ['Standby', false], ended: ['Ended', false], playing: ['Playing', true],
    paused: ['Paused', false], buffering: ['Buffering', true], cued: ['Ready', false] };
  for (const [key, code] of Object.entries(YT_STATES)) {
    const name = stateName(code);
    assert.equal(name, key.toLowerCase());
    assert.deepEqual(uiState(name), { label: expected[name][0], playing: expected[name][1] });
  }
  assert.equal(stateName(42), 'unknown');
  assert.deepEqual(uiState('unknown'), { playing: false, label: 'Standby' });
});

test('parseVideoId reads bare IDs and the common URL shapes, and refuses the rest', () => {
  const id = 'dQw4w9WgXcQ';
  for (const s of [id, `https://www.youtube.com/watch?v=${id}`, `https://www.youtube.com/watch?list=x&v=${id}&t=3`,
    `https://youtu.be/${id}?si=abc`, `https://www.youtube.com/embed/${id}`, `https://youtube.com/shorts/${id}`, `  ${id}  `]) {
    assert.equal(parseVideoId(s), id, s);
  }
  for (const s of ['', 'hello', 'https://example.com/', `https://youtu.be/${id}EXTRA`, '<script>']) {
    assert.equal(parseVideoId(s), null, s);
  }
});

function fakeYT() {
  const calls = [];
  let opts = null;
  class Player {
    constructor(el, o) { opts = o; this.el = el; }
    loadVideoById(v) { calls.push(['load', v]); }
    playVideo() { calls.push(['play']); }
    pauseVideo() { calls.push(['pause']); }
    seekTo(s, a) { calls.push(['seek', s, a]); }
    setVolume(v) { calls.push(['vol', v]); }
    getCurrentTime() { return 12.5; }
    getDuration() { return 200; }
    getPlayerState() { return 1; }
    getVideoData() { return { title: 'A real title' }; }
  }
  return { YT: { Player, PlayerState: YT_STATES }, calls, fire: (ev, data) => opts.events[ev]({ data }), opts: () => opts };
}

test('before onReady every call is a safe no-op', () => {
  const f = fakeYT();
  const p = createYouTubeAdapter({ YT: f.YT, elementId: 'x', videoId: 'dQw4w9WgXcQ' });
  p.play(); p.pause(); p.seek(3); p.setVolume(50); p.load('dQw4w9WgXcQ');
  assert.deepEqual(f.calls, []);
  assert.equal(p.time(), 0);
  assert.equal(p.title(), '');
  assert.equal(p.state(), 'unstarted');
  assert.equal(f.opts().videoId, 'dQw4w9WgXcQ');
});

test('after onReady the adapter drives the player and reports state changes', () => {
  const f = fakeYT();
  const seen = [];
  let ready = 0, error = null;
  const p = createYouTubeAdapter({ YT: f.YT, elementId: 'x', videoId: 'dQw4w9WgXcQ',
    onReady: () => ready++, onState: (n, ui) => seen.push([n, ui.label]), onError: c => { error = c; } });
  f.fire('onReady');
  assert.equal(ready, 1);
  assert.equal(p.ready, true);
  p.play(); p.pause(); p.seek(-5); p.setVolume('130'); p.setVolume(42.4);
  assert.equal(p.load('not a video'), null);
  assert.equal(p.load('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.deepEqual(f.calls, [['play'], ['pause'], ['seek', 0, true], ['vol', 100], ['vol', 42], ['load', 'dQw4w9WgXcQ']]);
  assert.equal(p.time(), 12.5);
  assert.equal(p.duration(), 200);
  assert.equal(p.state(), 'playing');
  assert.equal(p.title(), 'A real title');
  f.fire('onStateChange', 1); f.fire('onStateChange', 2); f.fire('onStateChange', 0);
  assert.deepEqual(seen, [['playing', 'Playing'], ['paused', 'Paused'], ['ended', 'Ended']]);
  f.fire('onError', 150);
  assert.equal(error, 150);
});

test('errorProblem: each documented YouTube error is a catalogue problem with a first step', () => {
  const { errorProblem } = require('../youtube-adapter.js');
  assert.equal(errorProblem(2).problem, 'bad_input');
  assert.equal(errorProblem(5).problem, 'unsupported_browser');
  assert.equal(errorProblem(100).problem, 'http_not_found');
  assert.equal(errorProblem(101).problem, 'http_forbidden');
  assert.equal(errorProblem(150).problem, 'http_forbidden');
  for (const c of [2, 5, 100, 150, 999]) assert.ok(errorProblem(c).fix.length >= 1 && errorProblem(c).detail);
  // In the whole tree, each code is one the catalogue knows (a lone submodule checkout skips this).
  const cat = require('node:path').join(__dirname, '..', '..', '..', '..', '..', '..', 'contracts', 'problems', 'problems.json');
  if (!require('node:fs').existsSync(cat)) return;
  const json = require(cat); const codes = Object.keys(json.problems || json);
  for (const c of [2, 5, 100, 150, 999]) assert.ok(codes.includes(errorProblem(c).problem), errorProblem(c).problem);
});
