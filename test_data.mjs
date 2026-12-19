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
  dataPart + '\nthis.__data = { vocabData, clozeData, bankData, readingData, structureData, pastExamData, ceecData };',
  sandbox
);
const { vocabData, clozeData, bankData, readingData, structureData, pastExamData, ceecData } = sandbox.__data;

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


check(Array.isArray(pastExamData) && pastExamData.length >= 3, '歷屆試題年度少於 3');
pastExamData.forEach((exam) => {
  check(Number.isInteger(exam.year), '歷屆試題缺學年度');
  check(typeof exam.sourceUrl === 'string' && exam.sourceUrl.startsWith('https://www.ceec.edu.tw/'),
    `${exam.year} 官方試題連結不正確`);
  check(exam.vocab.length === 10, `${exam.year} 詞彙題不是 10 題`);
  exam.vocab.forEach((item, i) => {
    check(item[0] === i + 1, `${exam.year} 詞彙第 ${i + 1} 題題號不正確`);
    check(item[2].length === 4 && new Set(item[2]).size === 4, `${exam.year} 詞彙第 ${item[0]} 題選項不正確`);
    check(Number.isInteger(item[3]) && item[3] >= 0 && item[3] < 4, `${exam.year} 詞彙第 ${item[0]} 題答案索引不合法`);
    check(!!item[1] && !!item[4], `${exam.year} 詞彙第 ${item[0]} 題缺題幹或解析`);
  });
  check(exam.cloze.questions.length === 5, `${exam.year} 綜合測驗不是 5 題`);
  exam.cloze.questions.forEach((item, i) => {
    check(item[0] === 11 + i, `${exam.year} 綜合測驗題號不正確`);
    check(exam.cloze.passage.includes('{{' + item[0] + '}}'), `${exam.year} 綜合測驗缺空格 {{${item[0]}}}`);
    check(item[1].length === 4 && new Set(item[1]).size === 4, `${exam.year} 綜合測驗第 ${item[0]} 題選項不正確`);
    check(Number.isInteger(item[2]) && item[2] >= 0 && item[2] < 4, `${exam.year} 綜合測驗第 ${item[0]} 題答案索引不合法`);
    check(!!item[3], `${exam.year} 綜合測驗第 ${item[0]} 題缺解析`);
  });
  check(exam.bank.wordBank.length === 10, `${exam.year} 文意選填字庫不是 10 個`);
  check(exam.bank.answers.length === 10 && new Set(exam.bank.answers).size === 10,
    `${exam.year} 文意選填答案不是 10 個不重複索引`);
  check(exam.bank.explains.length === 10, `${exam.year} 文意選填解析不是 10 則`);
  exam.bank.answers.forEach((a, i) => {
    const no = 21 + i;
    check(exam.bank.passage.includes('{{' + no + '}}'), `${exam.year} 文意選填缺空格 {{${no}}}`);
    check(a >= 0 && a < exam.bank.wordBank.length, `${exam.year} 文意選填第 ${no} 題答案索引超出字庫`);
    check(!!exam.bank.explains[i], `${exam.year} 文意選填第 ${no} 題缺解析`);
  });
  console.log(`歷屆試題 ${exam.year}：詞彙 ${exam.vocab.length} 題、綜合測驗 ${exam.cloze.questions.length} 題、文意選填 ${exam.bank.answers.length} 題`);
});

check(ceecData && typeof ceecData === 'object', 'ceecData 不存在');
const ceecSeen = new Set();
['3', '4', '5', '6'].forEach((level) => {
  const rows = ceecData[level];
  check(Array.isArray(rows) && rows.length === 1002, `7000 單字第 ${level} 級不是 1002 字`);
  rows.forEach((row, i) => {
    check(Array.isArray(row) && row.length === 2 && !!row[0] && !!row[1],
      `ceec[${level}][${i}] 格式錯誤`);
    check(!ceecSeen.has(row[0].toLowerCase()), `7000 單字重複：${row[0]}`);
    ceecSeen.add(row[0].toLowerCase());
    const lines = row[1].split('\n');
    check(lines.length >= 6, `ceec ${row[0]} 背面行數不足`);
    check(lines[0].includes(')'), `ceec ${row[0]} 首行缺詞性與中譯`);
  });
  console.log(`7000 單字第 ${level} 級：${rows.length} 字`);
});
check(ceecSeen.size === 4008, `7000 單字 3~6 級總數 ${ceecSeen.size} 不是 4008`);

if (failures > 0) {
  console.error(`共 ${failures} 項檢查失敗`);
  process.exit(1);
}
console.log('全部題庫檢查通過');
