import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('./three-second-game.js', import.meta.url), 'utf8');

function openPage(storage, clock, failSave = false) {
  const elements = {
    'three-second-time': { textContent: '0.0000' },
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
  clock.now = 1600.1234;
  first.animate();
  assert.equal(first.counter.textContent, '1.5001');
  clock.now = 3100;
  first.button.click();
  assert.equal(first.reloaded(), true);

  const second = openPage(storage, clock);
  assert.equal(second.counter.textContent, '3.0000');
  assert.equal(second.status.textContent, 'ぴったり3.0000秒！');
  assert.equal(second.button.textContent, 'スタート');
  second.button.click();
  clock.now = 4350.4;
  second.button.click();
  assert.equal(second.reloaded(), true);
  assert.equal(openPage(storage, clock).counter.textContent, '1.2504');
});

test('distinguishes a near miss and restores older saved results', () => {
  const storage = {};
  const clock = { now: 0 };
  const page = openPage(storage, clock);
  page.button.click();
  clock.now = 3000.4;
  page.button.click();
  const restored = openPage(storage, clock);
  assert.equal(restored.counter.textContent, '3.0004');
  assert.equal(restored.status.textContent, '記録：3.0004秒');
  const legacy = openPage({ giovgames_three_second_result: '2.40' }, clock);
  assert.equal(legacy.counter.textContent, '2.4000');
});

test('shows an error and keeps the result visible if session storage fails', () => {
  const clock = { now: 0 };
  const page = openPage({}, clock, true);
  page.button.click();
  clock.now = 2400.3;
  page.button.click();
  assert.equal(page.reloaded(), false);
  assert.equal(page.counter.textContent, '2.4003');
  assert.match(page.status.textContent, /保存できない/);
  assert.equal(page.button.disabled, false);
  assert.equal(page.button.textContent, 'スタート');
});
