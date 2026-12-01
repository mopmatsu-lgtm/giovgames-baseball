export function topTimeAttackRecords(documents) {
  return documents.flatMap(data => {
    if (typeof data.timeSeconds !== 'number' || !Number.isFinite(data.timeSeconds) || data.timeSeconds <= 0) return [];
    const slitTime = typeof data.slitTime === 'number' && Number.isFinite(data.slitTime)
      ? Math.max(0, Math.min(1, Number(data.slitTime.toFixed(2))))
      : 0.15;
    return [{
      racerName: typeof data.racerName === 'string' && data.racerName.trim()
        ? data.racerName.trim().slice(0, 16)
        : 'あなた',
      timeSeconds: Number(data.timeSeconds.toFixed(2)),
      slitTime,
    }];
  }).sort((a, b) => a.timeSeconds - b.timeSeconds || a.slitTime - b.slitTime).slice(0, 3);
}
