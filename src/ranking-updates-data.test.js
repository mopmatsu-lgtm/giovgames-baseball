import test from 'node:test';
import assert from 'node:assert/strict';
import { rankingUpdates, recentRankingUpdates } from './ranking-updates-data.js';

const timestamp = ms => ({ toMillis: () => ms });
const now = Date.UTC(2026, 11, 2);

test('reports top-ten records with current game ranking and server timestamps', () => {
  const boat = rankingUpdates('BAY', [
    { racerName: '青', timeSeconds: 30, slitTime: 0.2, createdAt: timestamp(now - 2000) },
    { racerName: '赤', timeSeconds: 30, slitTime: 0.1, createdAt: timestamp(now - 1000) },
    { racerName: '壊れた記録', timeSeconds: -1, createdAt: timestamp(now) },
    { racerName: '時刻なし', timeSeconds: 29 },
  ]);
  assert.match(boat[0].text, /湾.*赤.*30\.00秒.*2位/);
  assert.match(boat[1].text, /青.*3位/);
  const auction = rankingUpdates('auction', [
    { playerName: 'A', score: 100, fourOfAKindCount: 1, createdAt: timestamp(now - 1000) },
    { playerName: 'B', score: 100, fourOfAKindCount: 2, createdAt: timestamp(now - 2000) },
  ]);
  assert.match(auction[0].text, /B.*100点.*1位/);
  assert.match(auction[1].text, /A.*2位/);
});

test('only shows five newest records from the last seven days', () => {
  const week = 7 * 24 * 60 * 60 * 1000;
  const updates = Array.from({ length: 7 }, (_, index) => ({ timestamp: now - index * 1000 }));
  updates.push({ timestamp: now - week }, { timestamp: now + 1000 });
  assert.deepEqual(recentRankingUpdates([updates], now), updates.slice(0, 5));
});
