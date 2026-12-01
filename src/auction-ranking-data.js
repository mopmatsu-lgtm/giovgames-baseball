export function topAuctionRankings(documents) {
  return documents.flatMap(data => {
    if (typeof data.score !== 'number' || !Number.isInteger(data.score) || data.score < 0) return [];
    return [{
      playerName: typeof data.playerName === 'string' && data.playerName.trim()
        ? data.playerName.trim().slice(0, 14)
        : 'プレイヤー',
      score: data.score,
      fourOfAKindCount: typeof data.fourOfAKindCount === 'number' ? data.fourOfAKindCount : 0,
      createdAtMs: typeof data.createdAt?.toMillis === 'function' ? data.createdAt.toMillis() : 0,
    }];
  }).sort((a, b) =>
    b.score - a.score ||
    b.fourOfAKindCount - a.fourOfAKindCount ||
    a.createdAtMs - b.createdAtMs
  ).slice(0, 3);
}
