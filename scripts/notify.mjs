import { appendFile } from 'node:fs/promises';

const {
  GITHUB_API_URL: api, GITHUB_TOKEN: token, GITHUB_REPOSITORY: repo,
  GITHUB_RUN_ID: runId, GITHUB_REF_NAME: branch, GITHUB_SERVER_URL: server,
  GITHUB_STEP_SUMMARY: summary, PRIVATE_HEALTH_WEBHOOK: endpoint,
  LOCAL_RESULT: local, LIVE_RESULT: live, SITE_URL: url
} = process.env;

async function github(path) {
  const response = await fetch(api + '/repos/' + repo + path, {
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error('GitHub 診斷紀錄讀取失敗（HTTP ' + response.status + '）。');
  return response.json();
}

const params = new URLSearchParams({ branch, status: 'completed', per_page: '20' });
const { workflow_runs: runs } = await github('/actions/workflows/health.yml/runs?' + params);
const previous = runs.find((run) => String(run.id) !== runId && ['success', 'failure'].includes(run.conclusion));
const preceding = previous ? (await github('/actions/runs/' + previous.id + '/jobs?filter=latest')).jobs : [];
const previousState = (name) => preceding.find((job) => job.name.startsWith(name + ' / '))?.conclusion === 'failure';
const previousDeliveryFailed = preceding.some((job) => job.name === '異常與恢復通知' && job.conclusion === 'failure');
const before = [previousState('本機建置'), previousState('正式站')];
const after = [local === 'failure', live === 'failure'];
const changed = before.some((value, index) => value !== after[index]);
const failed = after.some(Boolean);
const state = failed ? '異常' : before.some(Boolean) ? '恢復' : '正常';
const time = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Taipei' }) + ' Asia/Taipei';
const record = server + '/' + repo + '/actions/runs/' + runId;
const publicUrl = url && url.startsWith('https://') && !/[?@#]/.test(url) ? url : undefined;
const affected = [];
if (after[0]) affected.push('本機建置及四頁瀏覽器檢查');
if (after[1]) affected.push('正式站四頁瀏覽器檢查');

const message = {
  status: state,
  time,
  url: publicUrl,
  pages: ['/', '/projects/robotic-arm/', '/projects/solar-demo/', '/about-site/'],
  affected,
  error: failed ? '一項以上檢查未通過。請開啟紀錄查看失敗步驟及頁面。' : '',
  record,
  suggested_action: failed ? '先確認失敗步驟及對應頁面，再於本機重現並審核修正。' : '可於紀錄中確認最近的成功檢查。'
};

await appendFile(summary, [
  '## 定期健康檢查｜' + state, '', '- ' + time,
  '- 網址：' + (publicUrl || '尚未設定正式網址'),
  '- 範圍：' + (affected.join('、') || '四個頁面'),
  '- [測試執行紀錄與可用的測試報告](' + record + ')',
  '- ' + message.suggested_action, ''
].join('\n'));

if (endpoint && (changed || previousDeliveryFailed)) {
  try {
    if (new URL(endpoint).protocol !== 'https:') throw new Error();
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
      redirect: 'error',
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error();
  } catch {
    throw new Error('私人通知傳遞失敗。請確認秘密設定與接收服務。');
  }
}
