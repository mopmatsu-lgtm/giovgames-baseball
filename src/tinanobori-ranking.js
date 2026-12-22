import { initializeApp } from 'firebase/app';
import { collection, getFirestore, limit, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { formatTinanoboriTime, topTinanoboriRankings } from './tinanobori-ranking-data.js';

// Firebase Web configuration is public client configuration, shared with the game.
const app = initializeApp({
  projectId: 'arctic-position-801dl',
  appId: '1:419532730406:web:dcb1f4de6192371f22f6e7',
  apiKey: 'AIzaSyAjNcV3Btq1m6zhwTLJdPdT0_B0qwneBJk',
}, 'tinanobori-ranking');
const db = getFirestore(app, 'ai-studio-75954ccc-c596-47ef-916a-3203e075282e');
const container = document.getElementById('tinanobori-ranking');
const rankingsQuery = query(
  collection(db, 'rankings'),
  where('timeMs', '>=', 1000),
  where('timeMs', '<=', 3600000),
  orderBy('timeMs', 'asc'),
  limit(10)
);

let waitingForServer = true;
let connectionDelayed = false;
const connectionTimer = setTimeout(() => {
  connectionDelayed = true;
  if (waitingForServer && !container.querySelector('.ranking-list')) {
    container.textContent = 'ランキングに接続できません。接続を確認しています…';
  }
}, 10000);

onSnapshot(rankingsQuery, { includeMetadataChanges: true }, snapshot => {
  if (!snapshot.metadata.fromCache) {
    waitingForServer = false;
    clearTimeout(connectionTimer);
  }
  const rankings = topTinanoboriRankings(snapshot.docs.map(doc => doc.data()));
  container.replaceChildren();
  if (rankings.length) {
    const list = document.createElement('ol');
    list.className = 'ranking-list';
    for (const [index, entry] of rankings.entries()) {
      const row = document.createElement('li');
      const name = document.createElement('span');
      const time = document.createElement('span');
      name.className = 'ranking-name';
      name.textContent = `${index + 1}位 ${entry.nickname}`;
      time.className = 'ranking-time';
      time.textContent = formatTinanoboriTime(entry.timeMs);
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
  if (snapshot.metadata.fromCache && rankings.length) {
    const status = document.createElement('p');
    status.className = 'ranking-status';
    status.textContent = '保存済みの記録を表示中（更新待ち）';
    container.append(status);
  }
}, error => {
  clearTimeout(connectionTimer);
  console.error('ちな登りランキングの取得に失敗しました', error);
  const message = document.createElement('p');
  message.textContent = 'ランキングを取得できませんでした。時間をおいて再度お試しください。';
  container.replaceChildren(message);
});
