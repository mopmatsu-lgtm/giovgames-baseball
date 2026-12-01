import test from 'node:test';
import assert from 'node:assert/strict';
import { topTimeAttackRecords } from './portal-time-attack-data.js';

test('matches the game ranking order including start-time tie breaking and returns three', () => {
  const records = topTimeAttackRecords([
    { racerName: '遅い', timeSeconds: 54, slitTime: 0.1 },
    { racerName: '二位', timeSeconds: 50, slitTime: 0.2 },
    { racerName: '一位', timeSeconds: 50, slitTime: 0.1 },
    { racerName: '三位', timeSeconds: 51, slitTime: 0.3 },
  ]);
  assert.deepEqual(records.map(record => record.racerName), ['一位', '二位', '三位']);
});

test('ignores invalid times and handles missing names like the game', () => {
  const records = topTimeAttackRecords([
    { timeSeconds: 0 },
    { timeSeconds: NaN },
    { timeSeconds: '42' },
    { timeSeconds: 42.123, racerName: '  ' },
  ]);
  assert.deepEqual(records, [{ racerName: 'あなた', timeSeconds: 42.12, slitTime: 0.15 }]);
});
