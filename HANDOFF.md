# HANDOFF：muslingo 0.3.1

## 最終狀態

- 專案位於遠端 Ubuntu 主機 `havelight-ubuntu-main` 的 `/home/havelight/gits/muslingo/`，2026-12-21 完成 0.3.1 修改並 push 到 GitHub `main`，已發布 GitHub Release `v0.3.1` 為 latest（本文件不寫死自身 commit hash，版本以 `git log` 為準）。
- game-like 語言學習 App，著重臺灣高中學測英文複習；Tauri 2，版本 0.3.1，productName `muslingo`，identifier `tw.havelight.muslingo`。
- 單檔前端 `src/index.html` 同時作為網頁版與 Tauri 前端（`frontendDist` 指向 `../src`），無 bundler、無後端、離線可用，進度存 localStorage（鍵 `muslingoStateV1`）。
- 介面繁體中文（台灣用語），圖示為 inline SVG，JS 函數與變數為 camelCase。
- GitHub 儲存庫：https://github.com/HaveLightII/Muslingo（origin `git@github.com:HaveLightII/Muslingo.git`，分支 `main`）。
- GitHub Release：`v0.3.1` 為 latest（https://github.com/HaveLightII/Muslingo/releases/tag/v0.3.1，資產含 0.3.1 apk、deb、index.html）；`v0.1.0`、v0.2.0、v0.2.1、v0.2.2 與 v0.3.0 保留未動。
- 網頁版：https://muslingo.pages.dev ，push 到 `main` 後由 GitHub Actions workflow `.github/workflows/deploy-pages.yml` 以 Wrangler 自動部署 `src/index.html`（GitHub Secrets `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`，值不寫入儲存庫）。背景：Cloudflare Pages 原生 Git integration 以 API 建立時回覆 HTTP 401、code 8000011，故改用 GitHub Actions 同步至既有 Direct Upload 專案 `muslingo`；不要把含 `.apk`／`.deb` 的 `dist/` 當輸出目錄。

## 授權與作者

- 作者：HaveLightII；Copyright (C) 2026 HaveLightII。
- 授權：GNU General Public License v3 或更新版本（GPL-3.0-or-later），完整文字見根目錄 `LICENSE`。
- `package.json`、`src-tauri/Cargo.toml`、`src-tauri/tauri.conf.json` bundle（publisher／copyright／license／licenseFile）皆已標示作者與授權，版本皆為 0.3.1。

## 功能摘要

- 首頁：等級／XP 進度條、streak、寶石、今日目標（20 題）、每日挑戰、模擬測驗、錯題複習、歷屆試題入口、六種題型入口、關卡地圖、成就牆、錯題本、紀錄備份、累計表現。
- 題型：單字挑戰、綜合測驗（克漏字）、文意選填、閱讀測驗、篇章結構（段落排序）、聽力／聽寫（speechSynthesis，無語音時顯示文字提示）、模擬測驗（23 題、計時 15 分鐘、級分估計與題型正確率分析）、每日挑戰（依日期固定題組）、歷屆試題。
- 遊戲化：即時回饋與解析、combo 連對加分、生命值 3、關卡地圖節點、XP 升級、12 項成就徽章。
- 錯題本與 SRS：答錯自動收錄，間隔 1／3／7／14 天；複習答對拉長間隔，連續答對移出錯題本。
- 深色／淺色模式可切換，預設跟隨系統；響應式版面，手機直式優先。
- 7000 單字練習區（0.3.0）：大考中心 7000 單字第 3 至 6 級單字卡與測驗，不熟標示與熟練排除（見 0.3.0 變更節）。
- 挑戰續作（0.2.1）：進行中的挑戰保存於 localStorage 鍵 `muslingoSessionV1`，中途離開後首頁顯示「繼續挑戰」卡片，從該題繼續；時間以牆鐘照算（見下節）。

## 0.2.0 變更

### Android 狀態欄覆蓋修正

- 原因：Tauri Android 產生的 `MainActivity.kt` 呼叫 `enableEdgeToEdge()`，WebView 內容延伸至狀態欄下方，且 CSS 未處理 top safe-area。
- 修正一：移除 `src-tauri/gen/android/app/src/main/java/tw/havelight/muslingo/MainActivity.kt` 的 `enableEdgeToEdge()` 呼叫與 import，恢復系統狀態欄內縮。注意：重新執行 `npx tauri android init` 可能重新產生該呼叫，需再次移除。
- 修正二：CSS 以 `env(safe-area-inset-top/right/bottom/left)` 為 `#app` 加 padding、`.topBar` sticky 位置加上 top inset；viewport 已有 `viewport-fit=cover`。另以 JS 偵測 Tauri Android（User-Agent 含 Android 且存在 `window.__TAURI__` 或 `window.__TAURI_INTERNALS__`）加上 `tauriAndroid` class，頂部間距取 `max(env(safe-area-inset-top), 30px)` 作為保險。網頁版 inset 為 0，不受影響。
- 未驗證：實體 Android 裝置的視覺效果（狀態欄是否完全不覆蓋、圖示桌面顯示）。

### 歷屆試題

- 新增「歷屆試題」模式，依學年度（112、113、114）與題型（詞彙題、綜合測驗、文意選填、綜合練習 25 題、閱讀測驗、篇章結構）篩選。
- 收錄範圍：每年度詞彙題第 1 至 10 題、綜合測驗第 11 至 15 題（一篇）、文意選填第 21 至 30 題（一組 10 字庫），共每年度 25 題、合計 75 題；逐題作答、即時繁體中文解析、顯示出處（學年度與題號），計入 XP、combo、生命值、錯題本與 SRS。
- 著作權處理：題目出自大學入學考試中心歷屆試題並標示出處，解析為原創；閱讀測驗（第 35 至 46 題）與篇章結構（第 31 至 34 題）不收錄長文原文，改在 App 內提供大考中心官方試題 PDF 連結對照作答。綜合測驗第 16 至 20 題未收錄。
- 資料來源檔 `data/pastExam.js`，內容已組裝進 `src/index.html`；修改後需重新組裝並同步 `dist/index.html`。題目原文與答案已對照大考中心官方試題 PDF 查證（連結存於資料檔 `sourceUrl`）。

### 登入與同步方案、紀錄匯出／匯入

- 提案文件 `docs/login-sync-proposal.md`：比較 Cloudflare Workers + D1 + Google OAuth／magic link、Supabase Auth + Postgres（RLS）、Firebase Auth + Firestore、無伺服器（匯出／匯入、GitHub Gist）四案，含登入方式、資料模型（`muslingoStateV1` 同步、last-write-wins 加 `updatedAt`、離線優先）、免費額度、隱私、實作工作量與 Tauri deep link 相容性。推薦方案 A（Workers + D1 + Google OAuth），含落地步驟與需使用者提供事項（Google OAuth 用戶端、Cloudflare token 權限範圍、衝突策略確認）。登入本身未實作。
- 過渡功能已實作：首頁「紀錄備份」可匯出 JSON（下載檔案、複製到剪貼簿）、貼上匯入與檔案匯入；匯入前驗證格式並要求確認覆蓋。

### 應用程式圖示

- 設計：幾何字母 M 結合開啟書本的書頁意象，白色前景、黃色四角星芒，背景為 App 主色靛藍（`#4f46e5`）至青色（`#06b6d4`）漸層；無文字、扁平色塊。主體位於中央約 66% 安全區內（x 300–724、y 330–700，星芒中心 y 248），符合 Android adaptive icon 裁切。
- 產生方式：`python3 scripts/makeIcons.py`（Pillow，4 倍超取樣）產出 1024x1024 主圖 `src-tauri/icons/icon.png`；再執行 `npx tauri icon src-tauri/icons/icon.png` 產生 Android mipmap（含 adaptive foreground 與 `mipmap-anydpi-v26/ic_launcher.xml`）、Linux、Windows、iOS 全套圖示。注意 `tauri icon` 會把 `icon.png` 覆寫為 512x512，執行後需再跑一次 `makeIcons.py` 還原 1024 主圖。
- 網頁版 favicon 已同步：`src/index.html` 內嵌 64x64 PNG data URI。

## 0.2.1 變更：挑戰續作，時間照算

- 工作階段持久化：進行中的挑戰（所有模式，含每日挑戰、模擬測驗、歷屆試題、錯題複習）保存於 localStorage 鍵 `muslingoSessionV1`（`version:1`），內容含模式、完整題目集合（含選項順序與正確答案，回來不變樣）、目前題號、已作答結果、生命值、combo、correctCount／answeredCount、xpGained／gemsGained、exam 旗標、startedAt 時間戳記、timeLimitSec（模擬測驗 900 秒，其餘 0）、answered 與 lastPicked／orderPicked（已作答未按下一題就離開，回來停在該題顯示解析且鎖定，不重複計分）。
- 保存時機：開始挑戰、每題作答後（recordAnswer）、切題（nextQuestion）、段落排序點選（pickOrder）、離開挑戰（quitBtn／goView）、`visibilitychange` 隱藏與 `pagehide`。完成（finishSession，含逾時結算）或首頁卡片按「放棄」確認後清除。開始新挑戰時若已有未完成工作階段，先 confirm 提示將覆蓋，取消則不開始。
- 回來繼續：首頁在「每日與挑戰」上方顯示未完成挑戰卡片（模式、進度第 X／Y 題、已答對數、已用或剩餘時間），「繼續挑戰」從該題繼續，「放棄」清除。挑戰畫面非計時模式顯示累計「已用 mm:ss」，結果頁顯示總用時（含離開期間）。
- 時間照算：已用時間 = `floor((Date.now() - startedAt) / 1000)`，剩餘 = `timeLimitSec - 已用`，皆以牆鐘計算，離開、關閉 App 期間照算，不暫停、不重置。計時器每秒以牆鐘重算顯示（不再遞減計數）；回到前景（visibilitychange visible）立即重算。模擬測驗回來時若已逾時，`resumeSession` 直接以逾時結算（未作答計為未答），清除工作階段。
- 匯出／匯入：匯出 JSON 新增 `session` 欄位（含未完成工作階段），匯入時驗證後還原，無效或缺漏則清除本機未完成工作階段。匯出 version 欄位為 0.2.2（0.2.1 起含 session）。
- 資料安全：`validateSessionData` 驗證 version、mode、題目陣列與每題 inputType／promptHtml／typeLabel、index 範圍、startedAt 與數值欄位；損壞或版本不符直接丟棄並移除該鍵，不影響 App 啟動。localStorage 寫入失敗以 try/catch 忽略。
- 測試：新增 `test_session.mjs`（DOM stub），`npm test` 改為依序執行 `test_data.mjs` 與 `test_session.mjs`。涵蓋中途保存重新載入續作（題目與選項順序不變）、已用時間含離開期間、模擬測驗逾時結算、已作答離開不重複計分、完成與放棄清除、損壞資料丟棄、匯出／匯入含工作階段，共 22 項檢查。

## 0.2.2 變更：.deb 應用中心資訊

- 背景：使用者安裝 0.2.1 deb 後，Ubuntu 應用中心顯示「未知的發布者」、授權 `unknown`、灰色預設圖示、描述中文變 `?????` 且長描述 `(none)`。診斷：deb control 本有 `Maintainer: HaveLightII` 與正確中文短描述，desktop `Icon=muslingo` 與 hicolor 圖示檔名一致；根因是缺少 AppStream metainfo（應用中心以 AppStream 取得 developer／license／icon／description）、未設定 longDescription（故 `(none)`）、control 無 Homepage、desktop Categories 為空、hicolor 缺 64x64 與 256x256 尺寸。
- 新增 `src-tauri/metainfo/tw.havelight.muslingo.metainfo.xml`（desktop-application）：id `tw.havelight.muslingo`、summary 與 description 繁體中文、developer HaveLightII、project_license GPL-3.0-or-later、homepage https://muslingo.pages.dev、bugtracker GitHub issues、launchable `muslingo.desktop`、icon `muslingo`、categories Education／Languages、releases 0.1.0 至 0.2.2。`appstreamcli validate --no-net` 通過（僅 3 項 info：summary／description 首字未大寫，因以 game-like／muslingo 開頭）。
- Tauri bundle 設定：`homepage`、`category: Education`、`shortDescription`、`longDescription`（繁體中文）；`linux.deb.section: education`；`linux.deb.files` 打包 metainfo 至 `/usr/share/metainfo/`，並補 hicolor 64x64 與 256x256 圖示。
- 版本升 0.2.2（package.json、tauri.conf.json、Cargo.toml、src/index.html 頁尾與匯出 version）。
- 未驗證：Ubuntu 應用中心實際顯示（需使用者安裝 0.2.2 deb 後確認）。

## 0.3.0 變更：7000 單字練習區

- 資料來源：使用者 homepage 專案 `/home/havelight/gits/homepage/English/vocab_data.js`（高中英文參考詞彙表，111 學年度起適用），只取第 3、4、5、6 級，各 1002 字、共 4008 字（全不重複）。背面內容含詞性與中譯、詞性變化、搭配詞、例句與例句中譯。匯入腳本 `scripts/importCeec.py`（參數為 homepage 路徑，預設 `/home/havelight/gits/homepage`）產生 `data/ceec7000.js`（1,396,750 bytes），並將同一份資料併入 `src/index.html` 的 `CEEC7000-BEGIN`／`CEEC7000-END` 標記之間；重跑腳本可更新資料。完整背面併入後 `src/index.html` 為 1,574,721 bytes（約 1.5 MB），未精簡格式，單字卡可完整顯示中譯解釋、搭配與例句。授權疑慮：詞彙表出處為大學入學考試中心，字卡內容來自使用者 homepage 專案，README 與 App 頁尾已註明出處；若日後公開散布範圍擴大，應再確認字卡內容授權。
- 入口與進度：首頁「每日與挑戰」新增「7000 單字練習區」卡片（顯示已熟練／總字數與不熟數）；練習區可選級別 3／4／5／6／全部，顯示各級總字數、已熟練數、不熟數與進度條。
- 單字卡：每輪 20 張，不熟字優先、其餘隨機（已熟練不出現）。正面單字可發音（speechSynthesis），翻面顯示完整背面（中譯解釋、詞性變化、搭配、例句與中譯）；標示「不熟」加入不熟清單、「已會」標示熟練並移除不熟標示，標示後自動下一張；也可不標示直接下一張。本輪結束顯示已會／不熟張數。
- 測驗：模式 id `ceec:<級別或 all>`，10 題英選中與中選英交替，干擾選項取同級未熟練單字（同級不足 3 個時以其他級別未熟練單字補足，中譯選項去重）；計入 XP、combo、生命值、錯題本與 SRS，沿用 `muslingoSessionV1` 續作機制（題目含 `ceecKey` 與 `optionKeys`，續作不變樣）。題目可點播放單字發音（不自動播放）。
- 選項標示不熟：測驗每個選項旁有「不熟」按鈕，點按只標示／取消標示該選項單字，不觸發作答（stopPropagation）；標示後加入不熟清單並移除其熟練狀態，之後優先作為題目與單字卡出現，直到取消標示或在單字卡／不熟清單標示已會。答題後仍可標示；已答對的題目字取消不熟標示時即標示熟練。
- 熟練排除：題目單字答對且未標示不熟即熟練，之後不再作為題目、也不作為干擾選項；答錯或標示不熟則不熟練、繼續出現。單字卡與不熟清單標示「已會」同樣排除。管理介面：不熟清單（查看、標示已會、取消標示）、重置熟練紀錄（依所選級別或全部，不熟標示保留）。某範圍全部熟練時練習區顯示完成狀態，測驗不啟動並提示重置。
- 狀態持久化：`state.ceec = { mastered:{}, unfamiliar:{} }`，鍵為 `<級別>:<單字>`，存於 `muslingoStateV1`；載入與匯入時以 `sanitizeCeecState` 清理（不熟優先於熟練）。匯出／匯入 JSON 一併包含（匯出 version 0.3.0）。
- 測試：新增 `test_ceec.mjs`（`npm test` 依序執行 test_data、test_session、test_ceec），涵蓋各級字數、答對熟練與題目／干擾選項排除、答錯不熟練、不熟標示與優先出題（測驗與單字卡）、標示不熟答對仍不熟練、已會排除、依級別與全部重置、全部熟練回傳空題組、匯出／匯入含新狀態、測驗中途續作；`test_data.mjs` 新增 ceecData 檢查（各級 1002 字、總數 4008、不重複、背面格式）。
- 版本升 0.3.0（package.json、tauri.conf.json、Cargo.toml／Cargo.lock、src/index.html 頁尾與匯出 version、metainfo releases 新增 0.3.0）。

## 0.3.1 變更：18% 圓角圖示

- App 圖示改為圓角半徑為圖示邊長 18% 的圓角圖示，四角透明；圖案主體（幾何 M／書頁意象、黃色星芒、靛藍至青色漸層）不變。
- `scripts/makeIcons.py` 在 4 倍超取樣階段以 `rounded_rectangle` 遮罩（`radius=round(S * 0.18)`，1024 主圖半徑約 184 px）套用 alpha，再縮放至 1024x1024 主圖 `src-tauri/icons/icon.png`；其後以 `npx tauri icon src-tauri/icons/icon.png` 重新產生桌面 PNG、Windows Square／StoreLogo、`icon.ico`、`icon.icns`、iOS AppIcon 與 Android mipmap（`src-tauri/gen/android/.../mipmap-*/ic_launcher.png` 與 `ic_launcher_foreground.png` 四角透明；`ic_launcher_round.png` 原為圓形遮罩，內容未變），再重跑 `makeIcons.py` 還原 1024 主圖。iOS 圖示由 `tauri icon` 攤平為不透明（四角白色），顯示時由 iOS 系統圓角遮罩裁切；Android 與 iOS 系統遮罩會再裁切圖案邊緣。
- 網頁版 favicon 同步更新為 64x64 圓角版（`src/index.html` 內嵌 PNG data URI，四角透明）。
- 版本升 0.3.1（package.json、tauri.conf.json、Cargo.toml／Cargo.lock、`src/index.html` 頁尾與匯出 version、metainfo releases 新增 0.3.1、README 下載連結與產物檔名、`test_ceec.mjs` 匯出 version 檢查）。

## 題庫規模

- 原創題庫：單字 180 個（`data/vocab.js`）、綜合測驗 4 篇 20 題與文意選填 3 篇 15 題（`data/clozeBank.js`）、閱讀測驗 4 篇 16 題與篇章結構 3 組（`data/readingStructure.js`）。
- 歷屆試題：112 至 114 學年度，每年度 25 題，合計 75 題（`data/pastExam.js`），覆蓋範圍與未收錄部分見上。
- 7000 單字：第 3、4、5、6 級各 1002 字、共 4008 字（`data/ceec7000.js`，由 `scripts/importCeec.py` 自 homepage 專案匯入）。
- 題庫內容已組裝進 `src/index.html`；修改 `data/` 後需重新組裝並同步 `dist/index.html`。

## 最終產物（dist/）

- `muslingo-0.3.1-arm64.apk`：11,815,507 bytes，SHA-256 `909eb77a6c245964c7e28cd4ad0a51ce3838baa5b0a91ff18e745b3b1e93a412`。arm64-v8a，package `tw.havelight.muslingo`，versionName 0.3.1（versionCode 3001）；以 `~/bin/uber-apk-signer-1.3.0.jar` 以 debug 金鑰簽章（v2／v3，zipalign 驗證通過），可側載，非正式發行簽章。
- `muslingo_0.3.1_amd64.deb`：3,577,296 bytes，SHA-256 `8730ecb7d20e244b7c85a982188ab3c446860b9d180acfdbd97539c507d7eb6e`。Package `muslingo`，Version 0.3.1，Architecture amd64，Section education，Homepage https://muslingo.pages.dev，Depends `libwebkit2gtk-4.1-0, libgtk-3-0`，Maintainer `HaveLightII`，Description 含繁體中文長描述；含 `usr/bin/muslingo`、desktop 檔（Categories=Education）、AppStream metainfo 與 hicolor 圖示（32x32、64x64、128x128、256x256、256x256@2）。
- `index.html`：1,575,569 bytes，SHA-256 `4fad115390a668bca48a00a8deffcfe18eac06beeb0ef1074095f82253f280c2`。與 `src/index.html` 內容相同，為 Cloudflare Pages 網頁版來源，含 favicon。

## 建置指令（遠端主機）

- 環境：Node v22.22.1、npm 9.2.0、cargo／rustc 1.99.0、Android SDK `~/Android/Sdk`、NDK 27.2.12479018。
- `npm install`；`npm test`
- 圖示：`python3 scripts/makeIcons.py`（18% 圓角、四角透明）後 `npx tauri icon src-tauri/icons/icon.png`，再 `python3 scripts/makeIcons.py` 還原 1024 主圖。
- Android：`export ANDROID_HOME=$HOME/Android/Sdk NDK_HOME=$HOME/Android/Sdk/ndk/27.2.12479018 JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64`，再 `npx tauri android build --apk --target aarch64`；產出 `src-tauri/gen/android/app/build/outputs/apk/universal/release/app-universal-release-unsigned.apk`。不要執行 `tauri android init`，以免還原 `enableEdgeToEdge()` 與圖示資源；若執行了，需重新移除該呼叫並重跑圖示產生。
- 簽章：`java -jar ~/bin/uber-apk-signer-1.3.0.jar --apks <unsigned.apk> --out <輸出目錄>`。
- Linux：`npx tauri build --bundles deb`；產出 `src-tauri/target/release/bundle/deb/muslingo_0.3.1_amd64.deb`。

## 驗證結果

- `npm test`（`node test_data.mjs && node test_session.mjs && node test_ceec.mjs`）：JS 語法檢查通過；原創題庫、歷屆試題與 7000 單字資料全部通過；挑戰續作煙霧測試 22 項、7000 單字煙霧測試（熟練排除、不熟優先、重置、匯出／匯入、續作）全部通過。
- App 邏輯煙霧測試（Node DOM stub）：三年度歷屆題目產生（10／5／10／綜合 25 題）、歷屆試題畫面與官方 PDF 連結、紀錄匯出／匯入（含錯誤 JSON 拒絕）、Tauri Android class 偵測、歷屆 session 出處標籤渲染，皆通過（0.2.0 時驗證）。
- APK：uber-apk-signer 簽章與驗證成功（zipalign、v2／v3）；build-tools `apksigner verify` 通過，簽署憑證 SHA-256 與 0.3.0 相同（`1e08a903aef9c3a721510b64ec764d01d3d094eb954161b62544ea8f187b5953`）；`aapt2 dump badging` 確認 package 與版本 0.3.1（versionCode 3001）；APK 內 432x432 adaptive foreground 圖示四角透明。
- deb：`dpkg-deb -I` 確認 Version 0.3.1、Maintainer、Section、Homepage 與繁體中文長描述（無 `(none)`、無亂碼）；`dpkg-deb -c` 含 metainfo、desktop 與 hicolor 圖示（32／64／128／256）；解出 desktop 確認 Categories=Education、Icon=muslingo，解出 256x256 圖示四角透明、上緣中央不透明；`appstreamcli validate --no-net` 通過（4 項 info：summary／description 首字未大寫）。
- `dist/index.html` 與 `src/index.html` 以 `cmp` 確認相同。主圖 `icon.png` 四角 alpha 為 0、距角約 184 px 處上緣與左緣不透明，符合 18% 圓角半徑。

## 未驗證項目

- 使用者於 2026-12-22 回報 0.3.1 測試完成、功能正常（未指明測試平台為 Android、Linux 或網頁版）；以下各平台未驗證項目不因該回報而視為已驗證。
- 0.3.1 APK 是否已在實體 Android 裝置安裝執行未確認（使用者回報未指明平台；7000 單字練習區實機操作與 18% 圓角圖示桌面顯示是否已驗證未確認）；挑戰續作的實機行為（關閉 App 後重開、系統回收 WebView）未經實體裝置驗證，僅 DOM stub 模擬重新載入。狀態欄修正與圖示已由使用者回報改善。未驗證 WebView 內 speechSynthesis 語音可用性（無語音時有文字提示降級）。
- 0.2.1 deb 已由使用者安裝（截圖確認）；0.2.2、0.3.0 與 0.3.1 deb 是否已實際安裝未確認（使用者 2026-12-22 回報未指明平台），Ubuntu 應用中心顯示與圓角圖示顯示是否已確認未確認。
- 登入與自動同步未實作，僅有提案文件與匯出／匯入過渡功能。
- 歷屆閱讀測驗與篇章結構僅提供官方 PDF 連結，未在 App 內作答；綜合測驗第 16 至 20 題未收錄。
- 級分估計為練習用粗估，非官方換算。
