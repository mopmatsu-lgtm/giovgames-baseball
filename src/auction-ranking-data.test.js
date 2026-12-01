import test from 'node:test';
import assert from 'node:assert/strict';
import { topAuctionRankings } from './auction-ranking-data.js';

test('orders by score, then four-of-a-kind count and registration time, returning three', () => {
  const rankings = topAuctionRankings([
    { playerName: '同点遅い', score: 500, fourOfAKindCount: 2, createdAt: { toMillis: () => 200 } },
    { playerName: '高得点', score: 510, fourOfAKindCount: 0, createdAt: { toMillis: () => 300 } },
    { playerName: '同点早い', score: 500, fourOfAKindCount: 2, createdAt: { toMillis: () => 100 } },
    { playerName: '同点役多い', score: 500, fourOfAKindCount: 3, createdAt: { toMillis: () => 300 } },
    { playerName: '四位', score: 490, fourOfAKindCount: 8, createdAt: { toMillis: () => 1 } },
  ]);
  assert.deepEqual(rankings.map(entry => entry.playerName), ['高得点', '同点役多い', '同点早い']);
});

test('ignores invalid scores and limits displayed names to the game maximum', () => {
  const rankings = topAuctionRankings([
    { playerName: '負点', score: -1 },
    { playerName: '小数', score: 1.5 },
    { playerName: '1234567890123456', score: 1 },
  ]);
  assert.equal(rankings.length, 1);
  assert.equal(rankings[0].playerName, '12345678901234');
});
