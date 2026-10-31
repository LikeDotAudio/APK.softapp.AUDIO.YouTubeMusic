// catalog.js — the example videos the player opens with.
// They are ordinary YouTube videos, picked only to show the player working.
// They are NOT calibration material: no entry claims a tone, a noise or a
// level. Until YouTube reports a video's real title (adapter.title()), the
// row shows "YouTube video <id>". Classic script; CommonJS under Node.

const CATALOG = Object.freeze([
  '9bZkp7q19f0',
  'fJ9rUzIMcZQ',
  'L_LUpnjgPso',
  'kJQP7kiw5Fk',
  '3JZ_D3ELwOQ',
].map((videoId, i) => Object.freeze({ id: i + 1, videoId, category: 'Example video' })));

function catalogTitle(entry, titles = {}) {
  return titles[entry.videoId] || `YouTube video ${entry.videoId}`;
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CATALOG, catalogTitle, formatTime };
}
