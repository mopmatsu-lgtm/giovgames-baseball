const STORAGE_KEY = 'giovgames_three_second_result';
const counter = document.getElementById('three-second-time');
const button = document.getElementById('three-second-button');
const status = document.getElementById('three-second-status');
let startedAt = null;
let frame = 0;

function showResult(seconds) {
  counter.textContent = seconds.toFixed(2);
  status.textContent = seconds.toFixed(2) === '3.00' ? 'ぴったり3.00秒！' : `記録：${seconds.toFixed(2)}秒`;
}

try {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  if (saved !== null && /^\d+\.\d{2}$/.test(saved) && Number.isFinite(Number(saved))) {
    showResult(Number(saved));
  }
} catch (error) {
  console.error('3秒ゲームの記録を読み込めませんでした。', error);
  status.textContent = '記録を読み込めませんでした。';
}

function updateCounter() {
  counter.textContent = ((performance.now() - startedAt) / 1000).toFixed(2);
  frame = requestAnimationFrame(updateCounter);
}

button.disabled = false;
button.addEventListener('click', () => {
  if (startedAt === null) {
    startedAt = performance.now();
    counter.textContent = '0.00';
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
    sessionStorage.setItem(STORAGE_KEY, seconds.toFixed(2));
    window.location.reload();
  } catch (error) {
    console.error('3秒ゲームの記録を保存できませんでした。', error);
    showResult(seconds);
    status.textContent += ' 記録を保存できないため、ページを再読み込みできません。';
    button.textContent = 'スタート';
    button.disabled = false;
  }
});
