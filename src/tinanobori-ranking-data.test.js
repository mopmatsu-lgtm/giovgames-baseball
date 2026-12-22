import test from 'node:test';
import assert from 'node:assert/strict';
import { formatTinanoboriTime, topTinanoboriRankings } from './tinanobori-ranking-data.js';

test('orders by time and registration timestamp, returning only the best three', () => {
  const records = topTinanoboriRankings([
    { nickname: '遅い', timeMs: 120000, createdAt: { toMillis: () => 10 } },
    { nickname: '同着後', timeMs: 60000, createdAt: { toMillis: () => 20 } },
    { nickname: '同着先', timeMs: 60000, createdAt: { toMillis: () => 10 } },
    { nickname: '三位', timeMs: 80000, createdAt: { toMillis: () => 30 } },
  ]);
  assert.deepEqual(records.map(record => record.nickname), ['同着先', '同着後', '三位']);
  assert.equal(formatTinanoboriTime(123459), '02:03.45');
  assert.equal(formatTinanoboriTime(3600000), '60:00.00');
});

test('skips non-public and invalid records and safely normalizes names', () => {
  const records = topTinanoboriRankings([
    { nickname: '非公開', timeMs: 1000, isPublic: false },
    { nickname: '範囲外', timeMs: 999 },
    { nickname: '不正', timeMs: NaN },
    { nickname: ' \n ', timeMs: 1200, isPublic: true },
    { nickname: '😀'.repeat(21), timeMs: 1300, isPublic: true },
  ]);
  assert.equal(records[0].nickname, 'ちなプレイヤー');
  assert.equal(records[1].nickname, '😀'.repeat(20));
  assert.equal(records.length, 2);
});
