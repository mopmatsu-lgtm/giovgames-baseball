const STORAGE_KEY = 'giovgames_three_second_result';
const counter = document.getElementById('three-second-time');
const button = document.getElementById('three-second-button');
const status = document.getElementById('three-second-status');
let startedAt = null;
let frame = 0;

function showResult(seconds) {
  const formatted = seconds.toFixed(4);
  counter.textContent = formatted;
  status.textContent = formatted === '3.0000' ? 'ぴったり3.0000秒！' : `記録：${formatted}秒`;
}

try {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  if (saved !== null && /^\d+\.(?:\d{2}|\d{4})$/.test(saved) && Number.isFinite(Number(saved))) {
    showResult(Number(saved));
  }
} catch (error) {
  console.error('3秒ゲームの記録を読み込めませんでした。', error);
  status.textContent = '記録を読み込めませんでした。';
}

function updateCounter() {
  counter.textContent = ((performance.now() - startedAt) / 1000).toFixed(4);
  frame = requestAnimationFrame(updateCounter);
}

button.disabled = false;
button.addEventListener('click', () => {
  if (startedAt === null) {
    startedAt = performance.now();
    counter.textContent = '0.0000';
    status.textContent = '';
    button.textContent = 'ストップ';
    frame = requestAnimationFrame(updateCounter);
    return;
  }

  const seconds = (performance.now() - startedAt) / 1000;
  cancelAnimationFrame(frame);
  startedAt = null;
  button.disabled = true;
  try {
    sessionStorage.setItem(STORAGE_KEY, seconds.toFixed(4));
    window.location.reload();
  } catch (error) {
    console.error('3秒ゲームの記録を保存できませんでした。', error);
    showResult(seconds);
    status.textContent += ' 記録を保存できないため、ページを再読み込みできません。';
    button.textContent = 'スタート';
    button.disabled = false;
  }
});
