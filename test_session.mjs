// 挑戰續作煙霧測試：以 DOM stub 載入 src/index.html 的 script，模擬中途離開與重新載入。
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('./src/index.html', import.meta.url), 'utf8');
const scriptText = html.match(/<script>([\s\S]*)<\/script>/)[1];

let failures = 0;
function check(condition, message) {
  if (!condition) { failures++; console.error('FAIL:', message); }
  else { console.log('ok:', message); }
}

function makeElement() {
  const el = {
    innerHTML: '', textContent: '', value: '', disabled: false, style: {},
    classList: { add() {}, remove() {}, toggle() {} },
    addEventListener() {}, setAttribute() {}, getAttribute() { return null; },
    querySelectorAll() { return []; },
    querySelector() { return makeElement(); },
    scrollIntoView() {}, focus() {}, select() {}, click() {}, remove() {},
  };
  return el;
}

function loadApp(storage) {
  const elements = {};
  const sandbox = {
    console,
    setTimeout, clearTimeout, setInterval, clearInterval,
    navigator: { userAgent: 'node-test' },
    localStorage: {
      getItem(k) { return storage.has(k) ? storage.get(k) : null; },
      setItem(k, v) { storage.set(k, String(v)); },
      removeItem(k) { storage.delete(k); },
    },
    document: {
      documentElement: makeElement(),
      body: makeElement(),
      visibilityState: 'visible',
      getElementById(id) { if (!elements[id]) { elements[id] = makeElement(); } return elements[id]; },
      querySelectorAll() { return []; },
      createElement() { return makeElement(); },
      addEventListener() {},
    },
  };
  sandbox.window = sandbox;
  sandbox.window.confirm = () => true;
  sandbox.window.scrollTo = () => {};
  sandbox.window.addEventListener = () => {};
  vm.createContext(sandbox);
  vm.runInContext(scriptText + `
    ;this.__api = {
      startSession, resumeSession, answerQuestion, nextQuestion, finishSession,
      loadSavedSession, clearSavedSession, sessionElapsedSec, sessionRemainingSec,
      exportStateText, importStateText,
      getSession: function(){ return session; },
      getView: function(){ return currentView; },
      getLastResult: function(){ return lastResult; },
      setStartedAt: function(ts){ if(session){ session.startedAt = ts; } },
    };`, sandbox);
  return sandbox.__api;
}

// 1. 中途保存後重新載入，從該題繼續，題目與選項順序不變
{
  const storage = new Map();
  const app1 = loadApp(storage);
  app1.startSession('vocab');
  const q0 = app1.getSession().questions[0];
  app1.answerQuestion(q0.answer, null);
  app1.nextQuestion();
  check(app1.getSession().index === 1, '作答後進到第 2 題');
  const saved = app1.loadSavedSession();
  check(!!saved && saved.index === 1, '工作階段已保存於第 2 題');
  const promptBefore = saved.questions[1].promptHtml;
  const optionsBefore = JSON.stringify(saved.questions[1].options);

  const app2 = loadApp(storage);
  app2.resumeSession();
  check(app2.getView() === 'quiz', '重新載入後回到挑戰畫面');
  check(app2.getSession().index === 1, '從第 2 題繼續');
  check(app2.getSession().questions[1].promptHtml === promptBefore, '題目不變樣');
  check(JSON.stringify(app2.getSession().questions[1].options) === optionsBefore, '選項順序不變');
  check(app2.getSession().correctCount === 1, '已作答紀錄保留');
  app2.finishSession(false);
  check(app2.loadSavedSession() === null, '完成後工作階段清除');
}

// 2. 已用時間含離開期間（牆鐘計算）
{
  const storage = new Map();
  const app1 = loadApp(storage);
  app1.startSession('daily');
  app1.setStartedAt(Date.now() - 5 * 60 * 1000);
  const saved = JSON.parse(storage.get('muslingoSessionV1'));
  saved.startedAt = Date.now() - 5 * 60 * 1000;
  storage.set('muslingoSessionV1', JSON.stringify(saved));
  const app2 = loadApp(storage);
  const loaded = app2.loadSavedSession();
  check(app2.sessionElapsedSec(loaded) >= 300, '已用時間含離開的 5 分鐘');
  app2.resumeSession();
  check(app2.sessionElapsedSec(app2.getSession()) >= 300, '繼續後用時不重置');
  app2.clearSavedSession();
  check(app2.loadSavedSession() === null, '放棄後工作階段清除');
}

// 3. 計時模式回來已逾時，直接結算
{
  const storage = new Map();
  const app1 = loadApp(storage);
  app1.startSession('mock');
  const q0 = app1.getSession().questions[0];
  app1.answerQuestion(q0.answer, null);
  const saved = JSON.parse(storage.get('muslingoSessionV1'));
  saved.startedAt = Date.now() - 16 * 60 * 1000;
  storage.set('muslingoSessionV1', JSON.stringify(saved));
  const app2 = loadApp(storage);
  check(app2.sessionRemainingSec(app2.loadSavedSession()) <= 0, '模擬測驗剩餘時間已歸零');
  app2.resumeSession();
  check(app2.getView() === 'result', '逾時直接結算到結果頁');
  check(app2.getLastResult().timeUp === true, '結算標示逾時');
  check(app2.getLastResult().answered === 1, '未作答題目計為未答');
  check(app2.loadSavedSession() === null, '逾時結算後工作階段清除');
}

// 4. 已作答未按下一題就離開，回來不重複計分
{
  const storage = new Map();
  const app1 = loadApp(storage);
  app1.startSession('vocab');
  const q0 = app1.getSession().questions[0];
  app1.answerQuestion(q0.answer, null);
  const app2 = loadApp(storage);
  app2.resumeSession();
  check(app2.getSession().index === 0 && app2.getSession().answered === true, '回來停在已作答的該題且鎖定');
  app2.answerQuestion(q0.answer, null);
  check(app2.getSession().answeredCount === 1, '不重複計分');
  app2.nextQuestion();
  check(app2.getSession().index === 1, '按下一題後繼續');
  app2.clearSavedSession();
}

// 5. 資料損壞安全丟棄；匯出／匯入包含未完成工作階段
{
  const storage = new Map();
  storage.set('muslingoSessionV1', '{broken json');
  const app1 = loadApp(storage);
  check(app1.loadSavedSession() === null, '損壞的工作階段被丟棄');
  app1.startSession('cloze');
  const exported = app1.exportStateText();
  check(JSON.parse(exported).session && JSON.parse(exported).session.mode === 'cloze', '匯出包含未完成工作階段');
  const storage2 = new Map();
  const app2 = loadApp(storage2);
  check(app2.importStateText(exported) === true, '匯入成功');
  check(app2.loadSavedSession() && app2.loadSavedSession().mode === 'cloze', '匯入還原未完成工作階段');
  app2.clearSavedSession();
}

if (failures) { console.error(failures + ' 項失敗'); process.exit(1); }
console.log('挑戰續作煙霧測試全部通過');
process.exit(0);
