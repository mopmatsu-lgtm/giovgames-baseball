export function topTinanoboriRankings(documents) {
  return documents.flatMap(data => {
    if (data.isPublic === false || typeof data.timeMs !== 'number' ||
        !Number.isFinite(data.timeMs) || data.timeMs < 1000 || data.timeMs > 3600000) return [];
    const name = typeof data.nickname === 'string'
      ? data.nickname.replace(/[\r\n\t\0]/g, ' ').trim()
      : '';
    return [{
      nickname: Array.from(name).slice(0, 20).join('') || 'ちなプレイヤー',
      timeMs: Math.max(1000, Math.min(3600000, Math.round(data.timeMs))),
      createdAtMs: typeof data.createdAt?.toMillis === 'function' ? data.createdAt.toMillis() : 0,
    }];
  }).sort((a, b) => a.timeMs - b.timeMs || a.createdAtMs - b.createdAtMs).slice(0, 3);
}

export function formatTinanoboriTime(ms) {
  const centiseconds = Math.floor(ms / 10);
  const minutes = Math.floor(centiseconds / 6000);
  const seconds = Math.floor(centiseconds / 100) % 60;
  const hundredths = centiseconds % 100;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
}
