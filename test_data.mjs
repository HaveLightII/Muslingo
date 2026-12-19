// 題庫資料完整性檢查：從 src/index.html 抽出 script 並驗證資料結構。
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('./src/index.html', import.meta.url), 'utf8');
const match = html.match(/<script>([\s\S]*)<\/script>/);
if (!match) { console.error('找不到 script 區塊'); process.exit(1); }
const scriptText = match[1];

// 語法檢查
new vm.Script(scriptText);
console.log('JS 語法檢查通過');

// 只執行資料宣告部分（第一個 const iconPaths 之前）
const dataPart = scriptText.split('const iconPaths')[0];
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(
  dataPart + '\nthis.__data = { vocabData, clozeData, bankData, readingData, structureData };',
  sandbox
);
const { vocabData, clozeData, bankData, readingData, structureData } = sandbox.__data;

let failures = 0;
function check(condition, message) {
  if (!condition) { failures++; console.error('FAIL:', message); }
}

check(vocabData.length >= 150, `單字數 ${vocabData.length} < 150`);
const seenWords = new Set();
vocabData.forEach((entry, i) => {
  check(Array.isArray(entry) && entry.length === 5, `vocab[${i}] 長度不是 5`);
  const [word, pos, zh, example, exampleZh] = entry;
  check(!seenWords.has(word.toLowerCase()), `單字重複：${word}`);
  seenWords.add(word.toLowerCase());
  check(pos && zh && exampleZh, `vocab ${word} 欄位缺漏`);
  check(new RegExp('\\b' + word + '\\b', 'i').test(example), `vocab ${word} 例句未包含原形`);
});
console.log(`單字：${vocabData.length} 個`);

check(clozeData.length >= 4, `克漏字篇數 ${clozeData.length} < 4`);
clozeData.forEach((item, i) => {
  check(item.questions.length === 5, `cloze[${i}] 題數不是 5`);
  for (let n = 1; n <= 5; n++) {
    check(item.passage.includes('{{' + n + '}}'), `cloze[${i}] 缺空格 {{${n}}}`);
  }
  item.questions.forEach((q, j) => {
    check(q.options.length === 4, `cloze[${i}][${j}] 選項數不是 4`);
    check(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, `cloze[${i}][${j}] 答案索引不合法`);
    check(new Set(q.options).size === 4, `cloze[${i}][${j}] 選項重複`);
    check(!!q.explain, `cloze[${i}][${j}] 缺解析`);
  });
});
console.log(`克漏字：${clozeData.length} 篇，共 ${clozeData.length * 5} 題`);

check(bankData.length >= 3, `文意選填篇數 ${bankData.length} < 3`);
bankData.forEach((item, i) => {
  check(item.wordBank.length === 10, `bank[${i}] 字庫不是 10 個`);
  check(item.answers.length === 5, `bank[${i}] 答案不是 5 個`);
  check(new Set(item.answers).size === 5, `bank[${i}] 答案重複`);
  item.answers.forEach((a) => check(a >= 0 && a < item.wordBank.length, `bank[${i}] 答案索引超出字庫`));
  for (let n = 1; n <= 5; n++) {
    check(item.passage.includes('{{' + n + '}}'), `bank[${i}] 缺空格 {{${n}}}`);
  }
  check(!!item.explain, `bank[${i}] 缺解析`);
});
console.log(`文意選填：${bankData.length} 篇，共 ${bankData.length * 5} 題`);

check(readingData.length >= 4, `閱讀篇數 ${readingData.length} < 4`);
readingData.forEach((item, i) => {
  check(item.questions.length >= 3, `reading[${i}] 題數少於 3`);
  item.questions.forEach((q, j) => {
    check(q.options.length === 4, `reading[${i}][${j}] 選項數不是 4`);
    check(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, `reading[${i}][${j}] 答案索引不合法`);
    check(!!q.explain, `reading[${i}][${j}] 缺解析`);
  });
});
console.log(`閱讀測驗：${readingData.length} 篇，共 ${readingData.reduce((s, x) => s + x.questions.length, 0)} 題`);

check(structureData.length >= 2, `篇章結構組數 ${structureData.length} < 2`);
structureData.forEach((item, i) => {
  check(item.paragraphs.length === 4, `structure[${i}] 段落不是 4 段`);
  check(!!item.explain, `structure[${i}] 缺解析`);
});
console.log(`篇章結構：${structureData.length} 組`);

if (failures > 0) {
  console.error(`共 ${failures} 項檢查失敗`);
  process.exit(1);
}
console.log('全部題庫檢查通過');
