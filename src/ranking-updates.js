import { rankingUpdates, recentRankingUpdates } from './ranking-updates-data.js';

const list = document.getElementById('updates-list');
const status = document.getElementById('ranking-updates-status');
const sources = new Map(['LAKE', 'BAY', 'RIVER', 'auction'].map(source => [source, { state: 'loading', updates: [] }]));
const dateFormatter = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit',
});
let expiryTimer;

function render() {
  clearTimeout(expiryTimer);
  for (const item of list.querySelectorAll('[data-ranking-update]')) item.remove();
  const updates = recentRankingUpdates([...sources.values()].map(source => source.updates));
  for (const update of updates) {
    const item = document.createElement('li');
    item.className = 'update-item';
    item.dataset.rankingUpdate = 'true';
    const date = document.createElement('time');
    date.className = 'update-date';
    date.dateTime = new Date(update.timestamp).toISOString();
    date.textContent = dateFormatter.format(update.timestamp);
    const tag = document.createElement('span');
    tag.className = 'update-tag';
    tag.textContent = 'NEW RECORD';
    const description = document.createElement('p');
    const link = document.createElement('a');
    link.href = update.href;
    link.textContent = update.text;
    description.append(link);
    item.append(date, tag, description);
    const next = [...list.children].find(child => {
      const time = child.querySelector('time');
      return time && new Date(time.dateTime).getTime() < update.timestamp;
    });
    list.insertBefore(item, next || null);
  }
  const states = [...sources.values()].map(source => source.state);
  status.textContent = states.includes('error')
    ? '一部のランキング更新情報を取得できません。'
    : states.includes('loading') ? 'ランキングの更新情報を確認中です…' : '';
  if (updates.length) {
    const earliestExpiry = Math.min(...updates.map(update => update.timestamp + 7 * 24 * 60 * 60 * 1000));
    expiryTimer = setTimeout(render, Math.max(1, earliestExpiry - Date.now()));
  }
}

export function updateRankingNews(source, documents, fromCache) {
  sources.set(source, fromCache
    ? { state: sources.get(source).state === 'loading' ? 'loading' : 'error', updates: [] }
    : { state: 'ready', updates: rankingUpdates(source, documents) });
  render();
}

export function rankingNewsUnavailable(source) {
  sources.set(source, { state: 'error', updates: [] });
  render();
}
