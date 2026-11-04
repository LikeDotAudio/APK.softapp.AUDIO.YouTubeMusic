// THE ONE TABLE (ROAD-3494): the example-video list registers as APKTable
// 'youtube-music-tracks' (track-table.js on the vendored apk-table, in a stub
// DOM: apk-table-shim.cjs); a reported title is text; a row click selects.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { loadApkTable, runInShim, rowsOf } = require('./apk-table-shim.cjs');
const ROOT = path.join(__dirname, '..');

test('the list is APKTable youtube-music-tracks; a row click selects that video', () => {
  const { window, document } = loadApkTable(path.join(ROOT, 'vendor/apk-table/apk-table.js'));
  for (const f of ['catalog.js', 'track-table.js']) runInShim(window, path.join(ROOT, f));
  const picked = [];
  let current = 0;
  const t = window.trackTable(document.createElement('div'), { onSelect: (i) => picked.push(i), isActive: (i) => i === current });
  assert.equal(window.APKTable.get('youtube-music-tracks'), t);
  const CATALOG = vm.runInContext('CATALOG', window);   // a top-level const, not a window property
  const ids = CATALOG.map((c) => c.videoId);
  t.setRows(window.trackRows(CATALOG, { [ids[1]]: 'Reported <b>title</b>' }));
  const rows = rowsOf(t);
  assert.equal(rows.length, ids.length);
  assert.deepEqual(rows[1].slice(0, 3), ['2', '▶️Reported <b>title</b>', ids[1]]);
  const trs = t.el.querySelector('tbody').children;
  assert.ok(trs[0].classList.contains('active-track'));
  trs[2].onclick({ target: trs[2] });
  assert.deepEqual(picked, [2]);
});

test('index.html loads the vendored table and draws no <table> itself', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(html, /vendor\/apk-table\/apk-table\.js/);
  assert.doesNotMatch(html, /<table|createElement\(['"]table/);
});
