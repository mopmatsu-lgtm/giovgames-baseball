import { initializeApp } from 'firebase/app';
import { collection, getFirestore, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { topTimeAttackRecords } from './portal-time-attack-data.js';
import { rankingNewsUnavailable, updateRankingNews } from './ranking-updates.js';

// Firebase Web configuration is public client configuration, shared with the game.
const app = initializeApp({
  projectId: 'arctic-position-801dl',
  appId: '1:419532730406:web:5d273973865c5b6322f6e7',
  apiKey: 'AIzaSyAjNcV3Btq1m6zhwTLJdPdT0_B0qwneBJk',
});
const db = getFirestore(app, 'ai-studio-boatracegrandpri-96eeef9b-3c1b-45e9-b313-39eb30144c80');

for (const venue of ['LAKE', 'BAY', 'RIVER']) {
  const container = document.getElementById(`ranking-${venue}`);
  const rankingQuery = query(collection(db, 'venues', venue, 'records'), orderBy('timeSeconds', 'asc'), limit(10));
  let waitingForServer = true;
  let connectionDelayed = false;
  const connectionTimer = setTimeout(() => {
    connectionDelayed = true;
    if (waitingForServer && !container.querySelector('.ranking-list')) {
      container.textContent = 'ランキングに接続できません。接続を確認しています…';
    }
    if (waitingForServer) rankingNewsUnavailable(venue);
  }, 10000);

  onSnapshot(rankingQuery, { includeMetadataChanges: true }, snapshot => {
    if (!snapshot.metadata.fromCache) {
      waitingForServer = false;
      clearTimeout(connectionTimer);
    }
    const documents = snapshot.docs.map(doc => doc.data());
    updateRankingNews(venue, documents, snapshot.metadata.fromCache);
    const records = topTimeAttackRecords(documents);
    container.replaceChildren();

    if (records.length) {
      const list = document.createElement('ol');
      list.className = 'ranking-list';
      for (const [index, record] of records.entries()) {
        const row = document.createElement('li');
        const name = document.createElement('span');
        const time = document.createElement('span');
        name.className = 'ranking-name';
        name.textContent = `${index + 1}位 ${record.racerName}`;
        time.className = 'ranking-time';
        time.textContent = `${record.timeSeconds.toFixed(2)}秒`;
        row.append(name, time);
        list.append(row);
      }
      container.append(list);
    } else {
      const message = document.createElement('p');
      message.textContent = snapshot.metadata.fromCache
        ? (connectionDelayed ? 'ランキングに接続できません。接続を確認しています…' : 'ランキングを取得中です…')
        : 'まだ記録がありません。';
      container.append(message);
    }

    if (snapshot.metadata.fromCache && records.length) {
      const status = document.createElement('p');
      status.className = 'ranking-status';
      status.textContent = '保存済みの記録を表示中（更新待ち）';
      container.append(status);
    }
  }, error => {
    clearTimeout(connectionTimer);
    rankingNewsUnavailable(venue);
    console.error(`タイムアタックランキングの取得に失敗しました (${venue})`, error);
    const message = document.createElement('p');
    message.textContent = 'ランキングを取得できませんでした。時間をおいて再度お試しください。';
    container.replaceChildren(message);
  });
}
