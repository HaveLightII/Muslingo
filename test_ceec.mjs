// 7000 單字練習區煙霧測試：熟練排除、不熟標示與優先出題、重置、匯出／匯入、續作。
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
  return {
    innerHTML: '', textContent: '', value: '', disabled: false, style: {},
    classList: { add() {}, remove() {}, toggle() {} },
    addEventListener() {}, setAttribute() {}, getAttribute() { return null; },
    querySelectorAll() { return []; },
    querySelector() { return makeElement(); },
    scrollIntoView() {}, focus() {}, select() {}, click() {}, remove() {},
  };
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
      ceecData, ceecStats, buildCeecQuestions, buildCeecCardQueue,
      toggleCeecUnfamiliar, markCeecMastered, resetCeecMastered,
      isCeecMastered, isCeecUnfamiliar,
      startSession, resumeSession, answerQuestion, nextQuestion, finishSession,
      loadSavedSession, clearSavedSession, exportStateText, importStateText,
      getSession: function(){ return session; },
      getState: function(){ return state; },
      getView: function(){ return currentView; },
    };`, sandbox);
  return sandbox.__api;
}

// 1. 資料規模與統計
{
  const app = loadApp(new Map());
  ['3', '4', '5', '6'].forEach((level) => {
    check(app.ceecData[level].length === 1002, `第 ${level} 級 1002 字`);
  });
  check(app.ceecStats('all').total === 4008, '3~6 級共 4008 字');
  check(app.ceecStats('3').remain === 1002, '初始待練習 1002 字');
}

// 2. 答對且未標不熟 -> 熟練，之後題目與干擾選項都不再出現
{
  const storage = new Map();
  const app = loadApp(storage);
  app.startSession('ceec:3');
  const q0 = app.getSession().questions[0];
  check(q0.ceecLevel === '3' && q0.optionKeys.length === 4, '測驗題目含選項單字鍵');
  app.answerQuestion(q0.answer, null);
  check(app.isCeecMastered(q0.ceecKey), '答對後標示熟練');
  app.finishSession(false);
  for (let round = 0; round < 30; round++) {
    const questions = app.buildCeecQuestions('3', 10);
    check(questions.every((q) => q.ceecKey !== q0.ceecKey), '熟練字不再作為題目');
    check(questions.every((q) => !q.optionKeys.includes(q0.ceecKey)), '熟練字不再作為干擾選項');
    if (failures) break;
  }
  // 重新載入後熟練紀錄保留
  const app2 = loadApp(storage);
  check(app2.isCeecMastered(q0.ceecKey), '重新載入後熟練紀錄保留');
  check(app2.ceecStats('3').mastered === 1, '熟練數統計正確');
}

// 3. 答錯不熟練；標示不熟後答對仍不熟練，且優先出題
{
  const app = loadApp(new Map());
  app.startSession('ceec:4');
  const q0 = app.getSession().questions[0];
  const wrongIdx = (q0.answer + 1) % q0.options.length;
  app.answerQuestion(wrongIdx, null);
  check(!app.isCeecMastered(q0.ceecKey), '答錯不標示熟練');
  app.finishSession(false);

  const markedKey = '5:' + app.ceecData['5'][0][0];
  app.toggleCeecUnfamiliar(markedKey);
  check(app.isCeecUnfamiliar(markedKey), '不熟標示生效');
  const questions = app.buildCeecQuestions('5', 10);
  check(questions[0].ceecKey === markedKey, '不熟字優先作為題目');
  const queue = app.buildCeecCardQueue('5', 20);
  check(queue[0] === markedKey, '不熟字優先進入單字卡');

  app.startSession('ceec:5');
  const first = app.getSession().questions[0];
  check(first.ceecKey === markedKey, '測驗第一題為不熟字');
  app.answerQuestion(first.answer, null);
  check(!app.isCeecMastered(markedKey) && app.isCeecUnfamiliar(markedKey),
    '標示不熟時答對仍不熟練');
  app.finishSession(false);
  // 取消標示後答對即熟練
  app.toggleCeecUnfamiliar(markedKey);
  app.startSession('ceec:5');
  const again = app.getSession().questions.find((q) => q.ceecKey === markedKey);
  if (again) {
    while (app.getSession().questions[app.getSession().index].ceecKey !== markedKey) {
      const cur = app.getSession().questions[app.getSession().index];
      app.answerQuestion(cur.answer, null);
      app.nextQuestion();
    }
    app.answerQuestion(again.answer, null);
    check(app.isCeecMastered(markedKey), '取消不熟標示後答對標示熟練');
  }
  app.finishSession(false);
}

// 4. 單字卡已會排除、重置熟練紀錄、全部熟練回傳空題組
{
  const app = loadApp(new Map());
  const key = '6:' + app.ceecData['6'][0][0];
  app.toggleCeecUnfamiliar(key);
  app.markCeecMastered(key);
  check(app.isCeecMastered(key) && !app.isCeecUnfamiliar(key), '已會同時移除不熟標示');
  check(!app.buildCeecCardQueue('6', 20).includes(key), '已會字不進單字卡');
  app.resetCeecMastered('6');
  check(!app.isCeecMastered(key), '依級別重置熟練紀錄');
  check(app.buildCeecQuestions('6', 10).length === 10, '重置後可再次出題');

  app.ceecData['6'].forEach((row) => app.markCeecMastered('6:' + row[0]));
  check(app.ceecStats('6').remain === 0, '第 6 級全部熟練');
  check(app.buildCeecQuestions('6', 10).length === 0, '全部熟練時回傳空題組而非失敗');
  app.resetCeecMastered('all');
  check(app.ceecStats('all').mastered === 0, '重置全部級別熟練紀錄');
}

// 5. 匯出／匯入包含熟練與不熟狀態；續作相容
{
  const storage = new Map();
  const app = loadApp(storage);
  const masteredKey = '3:' + app.ceecData['3'][1][0];
  const unfamiliarKey = '4:' + app.ceecData['4'][1][0];
  app.markCeecMastered(masteredKey);
  app.toggleCeecUnfamiliar(unfamiliarKey);
  app.startSession('ceec:all');
  const q0 = app.getSession().questions[0];
  app.answerQuestion(q0.answer, null);
  app.nextQuestion();
  const exported = app.exportStateText();
  const parsed = JSON.parse(exported);
  check(parsed.version === '0.3.1', '匯出 version 為 0.3.1');
  check(parsed.state.ceec.mastered[masteredKey] === true, '匯出包含熟練紀錄');
  check(parsed.state.ceec.unfamiliar[unfamiliarKey] === true, '匯出包含不熟清單');
  check(parsed.session && parsed.session.mode === 'ceec:all', '匯出包含未完成測驗');

  const app2 = loadApp(new Map());
  check(app2.importStateText(exported) === true, '匯入成功');
  check(app2.isCeecMastered(masteredKey), '匯入還原熟練紀錄');
  check(app2.isCeecUnfamiliar(unfamiliarKey), '匯入還原不熟清單');
  app2.resumeSession();
  check(app2.getView() === 'quiz' && app2.getSession().index === 1, '7000 單字測驗可中途續作');
  app2.finishSession(false);
  check(app2.loadSavedSession() === null, '完成後工作階段清除');
}

if (failures) { console.error(failures + ' 項失敗'); process.exit(1); }
console.log('7000 單字練習區煙霧測試全部通過');
process.exit(0);
