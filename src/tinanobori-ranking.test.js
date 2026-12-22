import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { formatTinanoboriTime, topTinanoboriRankings } from './tinanobori-ranking-data.js';

const source = readFileSync(new URL('./tinanobori-ranking.js', import.meta.url), 'utf8')
  .replace(/^import .*;\n/gm, '');

function createElement(tag) {
  return {
    tag,
    children: [],
    textContent: '',
    className: '',
    append(...items) { this.children.push(...items); },
    replaceChildren(...items) { this.children = items; },
    querySelector(selector) {
      return this.children.find(child => `.${child.className}` === selector) || null;
    },
  };
}

test('renders live updates safely and reports an error instead of stale results', () => {
  const container = createElement('div');
  let onData;
  let onError;
  runInNewContext(source, {
    initializeApp: () => ({}), getFirestore: () => ({}),
    collection: () => ({}), where: () => ({}), orderBy: () => ({}), limit: () => ({}),
    query: () => ({}), onSnapshot: (_query, _options, data, error) => { onData = data; onError = error; },
    formatTinanoboriTime, topTinanoboriRankings,
    document: { getElementById: () => container, createElement },
    setTimeout: () => 1, clearTimeout: () => {},
    console: { error() {} },
  });
  const snapshot = (entries, fromCache = false) => ({
    metadata: { fromCache },
    docs: entries.map(entry => ({ data: () => entry })),
  });
  onData(snapshot([{ nickname: '<img>', timeMs: 12000 }]));
  assert.equal(container.children[0].children[0].children[0].textContent, '1位 <img>');
  assert.equal(container.children[0].children[0].children[1].textContent, '00:12.00');
  onData(snapshot([]));
  assert.equal(container.children[0].textContent, 'まだ記録がありません。');
  onError(new Error('permission denied'));
  assert.match(container.children[0].textContent, /取得できませんでした/);
});
