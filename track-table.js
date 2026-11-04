// track-table.js — THE ONE TABLE (ROAD-3494) for the example-video list: an
// APKTable (vendor/apk-table, held to /FrontEnd/shared by check.sh webshared),
// reachable by any script as APKTable.get('youtube-music-tracks'). A title
// YouTube reported is text, never HTML. Classic script; CommonJS under Node.

function trackRows(catalog, titles = {}) {
  return catalog.map((t, i) => ({
    index: i, n: i + 1, title: catalogTitle(t, titles), videoId: t.videoId, category: t.category, time: '—',
  }));
}

function trackTable(host, { onSelect, isActive }) {
  const el = (tag, css, text) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; };
  return APKTable.create(host, {
    id: 'youtube-music-tracks',
    editable: false,
    toolbar: false,              // the page's search box filters it (handleSearch → filter)
    columns: [
      { key: 'n', label: '#', width: '30px' },
      { key: 'title', label: 'Title (as YouTube reports it)', render: (v) => {
        const box = el('div', 'display:flex; align-items:center; gap:10px;');
        const thumb = el('div', '', '▶️'); thumb.className = 'track-thumb';
        box.appendChild(thumb);
        box.appendChild(el('div', 'font-weight:600; color:var(--ink);', v));
        return box;
      } },
      { key: 'videoId', label: 'Video ID', render: (v) => el('code', '', v) },
      { key: 'category', label: 'Kind', render: (v) => el('span', 'font-size:10px; padding:2px 6px; border-radius:3px; background:rgba(255,0,0,0.15); color:var(--yt-red); font-weight:700;', v) },
      { key: 'time', label: 'Time' },
    ],
    rows: [],
    rowClass: (row) => 'track-row' + (isActive(row.index) ? ' active-track' : ''),
    onSelect: (i, row) => onSelect(row.index),
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { trackRows, trackTable };
}
