import { initializeApp } from 'firebase/app';
import { collection, getFirestore, limit, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { topAuctionRankings } from './auction-ranking-data.js';
import { rankingNewsUnavailable, updateRankingNews } from './ranking-updates.js';

// Firebase Web configuration is public client configuration, shared with the game.
const app = initializeApp({
  projectId: 'arctic-position-801dl',
  appId: '1:419532730406:web:310b564c0e047c1b22f6e7',
  apiKey: 'AIzaSyAjNcV3Btq1m6zhwTLJdPdT0_B0qwneBJk',
}, 'nyusats-ranking');
const db = getFirestore(app, 'ai-studio-cardauction-114be2a4-6e1c-4aa9-bc9a-7efa9d9cbb93');
const container = document.getElementById('auction-ranking');
const rankingsQuery = query(
  collection(db, 'rankings'),
  where('score', '>=', 0),
  orderBy('score', 'desc'),
  limit(10)
);

let waitingForServer = true;
let connectionDelayed = false;
const connectionTimer = setTimeout(() => {
  connectionDelayed = true;
  if (waitingForServer && !container.querySelector('.ranking-list')) {
    container.textContent = 'ランキングに接続できません。接続を確認しています…';
  }
  if (waitingForServer) rankingNewsUnavailable('auction');
}, 10000);

onSnapshot(rankingsQuery, { includeMetadataChanges: true }, snapshot => {
  if (!snapshot.metadata.fromCache) {
    waitingForServer = false;
    clearTimeout(connectionTimer);
  }

  const documents = snapshot.docs.map(doc => doc.data());
  updateRankingNews('auction', documents, snapshot.metadata.fromCache);
  const rankings = topAuctionRankings(documents);
  container.replaceChildren();
  if (rankings.length) {
    const list = document.createElement('ol');
    list.className = 'ranking-list';
    for (const [index, entry] of rankings.entries()) {
      const row = document.createElement('li');
      const name = document.createElement('span');
      const score = document.createElement('span');
      name.className = 'ranking-name';
      name.textContent = `${index + 1}位 ${entry.playerName}`;
      score.className = 'ranking-time';
      score.textContent = `${entry.score}点`;
      row.append(name, score);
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
  rankingNewsUnavailable('auction');
  console.error('入札ゲームスコアランキングの取得に失敗しました', error);
  const message = document.createElement('p');
  message.textContent = 'ランキングを取得できませんでした。時間をおいて再度お試しください。';
  container.replaceChildren(message);
});
