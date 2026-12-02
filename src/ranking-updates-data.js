import { topTimeAttackRecords } from './portal-time-attack-data.js';
import { topAuctionRankings } from './auction-ranking-data.js';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const VENUES = { LAKE: '湖', BAY: '湾', RIVER: '川' };

export function rankingUpdates(source, documents) {
  const isAuction = source === 'auction';
  return documents.flatMap(data => {
    const record = isAuction ? topAuctionRankings([data])[0] : topTimeAttackRecords([data])[0];
    const timestamp = typeof data.createdAt?.toMillis === 'function' ? data.createdAt.toMillis() : NaN;
    if (!record) return [];
    return [{ record, timestamp: Number.isFinite(timestamp) && timestamp > 0 ? timestamp : 0 }];
  }).sort((a, b) => isAuction
    ? b.record.score - a.record.score || b.record.fourOfAKindCount - a.record.fourOfAKindCount || a.timestamp - b.timestamp
    : a.record.timeSeconds - b.record.timeSeconds || a.record.slitTime - b.record.slitTime
  ).slice(0, 10).map(({ record, timestamp }, index) => ({
    timestamp,
    text: isAuction
      ? `入札ゲーム：${record.playerName}さんが${record.score}点でランキング${index + 1}位に入りました。`
      : `ボートレース（${VENUES[source]}）：${record.racerName}さんが${record.timeSeconds.toFixed(2)}秒でランキング${index + 1}位に入りました。`,
    href: isAuction ? '#auction-ranking-section' : '#time-attack-ranking',
  })).filter(update => update.timestamp > 0);
}

export function recentRankingUpdates(groups, now = Date.now()) {
  return groups.flat()
    .filter(update => update.timestamp <= now && now - update.timestamp < WEEK_MS)
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 5);
}
