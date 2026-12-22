import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('./three-second-game.js', import.meta.url), 'utf8');

function openPage(storage, clock, failSave = false) {
  const elements = {
    'three-second-time': { textContent: '0.00' },
    'three-second-button': { textContent: 'スタート', disabled: true, addEventListener(_type, callback) { this.click = callback; } },
    'three-second-status': { textContent: '' },
  };
  let animation;
  let reloaded = false;
  runInNewContext(source, {
    document: { getElementById: id => elements[id] },
    performance: { now: () => clock.now },
    requestAnimationFrame: callback => { animation = callback; return 1; },
    cancelAnimationFrame: () => { animation = null; },
    sessionStorage: {
      getItem: key => storage[key] ?? null,
      setItem: (key, value) => {
        if (failSave) throw new Error('Storage unavailable');
        storage[key] = value;
      },
    },
    window: { location: { reload: () => { reloaded = true; } } },
    console: { error() {} },
  });
  return {
    counter: elements['three-second-time'],
    button: elements['three-second-button'],
    status: elements['three-second-status'],
    animate: () => animation(),
    reloaded: () => reloaded,
  };
}

test('starts, counts, reloads on stop and restores the result for another attempt', () => {
  const storage = {};
  const clock = { now: 100 };
  const first = openPage(storage, clock);
  first.button.click();
  assert.equal(first.button.textContent, 'ストップ');
  clock.now = 1600;
  first.animate();
  assert.equal(first.counter.textContent, '1.50');
  clock.now = 3100;
  first.button.click();
  assert.equal(first.reloaded(), true);

  const second = openPage(storage, clock);
  assert.equal(second.counter.textContent, '3.00');
  assert.equal(second.status.textContent, 'ぴったり3.00秒！');
  assert.equal(second.button.textContent, 'スタート');
  second.button.click();
  clock.now = 4350;
  second.button.click();
  assert.equal(second.reloaded(), true);
  assert.equal(openPage(storage, clock).counter.textContent, '1.25');
});

test('shows an error and keeps the result visible if session storage fails', () => {
  const clock = { now: 0 };
  const page = openPage({}, clock, true);
  page.button.click();
  clock.now = 2400;
  page.button.click();
  assert.equal(page.reloaded(), false);
  assert.equal(page.counter.textContent, '2.40');
  assert.match(page.status.textContent, /保存できない/);
  assert.equal(page.button.disabled, false);
  assert.equal(page.button.textContent, 'スタート');
});
