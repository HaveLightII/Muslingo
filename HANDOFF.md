# HANDOFF：muslingo 0.2.0

## 最終狀態

- 專案位於遠端 Ubuntu 主機 `havelight-ubuntu-main` 的 `/home/havelight/gits/muslingo/`，2026-12-19 完成 0.2.0 修改並 push 到 GitHub `main`（本文件不寫死自身 commit hash，版本以 `git log` 為準）。
- game-like 語言學習 App，著重臺灣高中學測英文複習；Tauri 2，版本 0.2.0，productName `muslingo`，identifier `tw.havelight.muslingo`。
- 單檔前端 `src/index.html` 同時作為網頁版與 Tauri 前端（`frontendDist` 指向 `../src`），無 bundler、無後端、離線可用，進度存 localStorage（鍵 `muslingoStateV1`）。
- 介面繁體中文（台灣用語），圖示為 inline SVG，JS 函數與變數為 camelCase。
- GitHub 儲存庫：https://github.com/HaveLightII/Muslingo（origin `git@github.com:HaveLightII/Muslingo.git`，分支 `main`）。
- GitHub Release：`v0.2.0` 為 latest（https://github.com/HaveLightII/Muslingo/releases/tag/v0.2.0，資產含 0.2.0 apk、deb、index.html）；`v0.1.0` 保留未動。
- 網頁版：https://muslingo.pages.dev ，push 到 `main` 後由 GitHub Actions workflow `.github/workflows/deploy-pages.yml` 以 Wrangler 自動部署 `src/index.html`（GitHub Secrets `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`，值不寫入儲存庫）。背景：Cloudflare Pages 原生 Git integration 以 API 建立時回覆 HTTP 401、code 8000011，故改用 GitHub Actions 同步至既有 Direct Upload 專案 `muslingo`；不要把含 `.apk`／`.deb` 的 `dist/` 當輸出目錄。

## 授權與作者

- 作者：HaveLightII；Copyright (C) 2026 HaveLightII。
- 授權：GNU General Public License v3 或更新版本（GPL-3.0-or-later），完整文字見根目錄 `LICENSE`。
- `package.json`、`src-tauri/Cargo.toml`、`src-tauri/tauri.conf.json` bundle（publisher／copyright／license／licenseFile）皆已標示作者與授權，版本皆為 0.2.0。

## 功能摘要

- 首頁：等級／XP 進度條、streak、寶石、今日目標（20 題）、每日挑戰、模擬測驗、錯題複習、歷屆試題入口、六種題型入口、關卡地圖、成就牆、錯題本、紀錄備份、累計表現。
- 題型：單字挑戰、綜合測驗（克漏字）、文意選填、閱讀測驗、篇章結構（段落排序）、聽力／聽寫（speechSynthesis，無語音時顯示文字提示）、模擬測驗（23 題、計時 15 分鐘、級分估計與題型正確率分析）、每日挑戰（依日期固定題組）、歷屆試題。
- 遊戲化：即時回饋與解析、combo 連對加分、生命值 3、關卡地圖節點、XP 升級、12 項成就徽章。
- 錯題本與 SRS：答錯自動收錄，間隔 1／3／7／14 天；複習答對拉長間隔，連續答對移出錯題本。
- 深色／淺色模式可切換，預設跟隨系統；響應式版面，手機直式優先。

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

## 題庫規模

- 原創題庫：單字 180 個（`data/vocab.js`）、綜合測驗 4 篇 20 題與文意選填 3 篇 15 題（`data/clozeBank.js`）、閱讀測驗 4 篇 16 題與篇章結構 3 組（`data/readingStructure.js`）。
- 歷屆試題：112 至 114 學年度，每年度 25 題，合計 75 題（`data/pastExam.js`），覆蓋範圍與未收錄部分見上。
- 題庫內容已組裝進 `src/index.html`；修改 `data/` 後需重新組裝並同步 `dist/index.html`。

## 最終產物（dist/）

- `muslingo-0.2.0-arm64.apk`：11,319,891 bytes，SHA-256 `0597b66860a5fd0e58d9e9c72410925c2d86fa6f21e0a7cf50be8d581b9ca843`。arm64-v8a，package `tw.havelight.muslingo`，versionName 0.2.0（versionCode 2000）；以 `~/bin/uber-apk-signer-1.3.0.jar` 以 debug 金鑰簽章（v2／v3，zipalign 驗證通過），可側載，非正式發行簽章。內含 `lib/arm64-v8a/libmuslingo_lib.so` 與 mipmap launcher 圖示資源（`aapt2 dump resources` 確認 `mipmap/ic_launcher` 與 `mipmap/ic_launcher_foreground`）。
- `muslingo_0.2.0_amd64.deb`：3,094,168 bytes，SHA-256 `5d6ec0ed4f325cb49b928e438497d4d81279dddce6b5ac96645c1c9ec89f42dc`。Package `muslingo`，Version 0.2.0，Architecture amd64，Depends `libwebkit2gtk-4.1-0, libgtk-3-0`，Maintainer `HaveLightII`；含 `usr/bin/muslingo`、desktop 檔與 hicolor 圖示（32x32、128x128、256x256@2）。
- `index.html`：149,295 bytes，SHA-256 `f0f00a337305ad33f6b0fc8cecf490212b45e4c9afacbf3e80ce015a1f1c89cc`。與 `src/index.html` 內容相同，為 Cloudflare Pages 網頁版來源，含 favicon。

## 建置指令（遠端主機）

- 環境：Node v22.22.1、npm 9.2.0、cargo／rustc 1.99.0、Android SDK `~/Android/Sdk`、NDK 27.2.12479018。
- `npm install`；`npm test`
- 圖示：`python3 scripts/makeIcons.py` 後 `npx tauri icon src-tauri/icons/icon.png`，再 `python3 scripts/makeIcons.py` 還原 1024 主圖。
- Android：`export ANDROID_HOME=$HOME/Android/Sdk NDK_HOME=$HOME/Android/Sdk/ndk/27.2.12479018 JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64`，再 `npx tauri android build --apk --target aarch64`；產出 `src-tauri/gen/android/app/build/outputs/apk/universal/release/app-universal-release-unsigned.apk`。不要執行 `tauri android init`，以免還原 `enableEdgeToEdge()` 與圖示資源；若執行了，需重新移除該呼叫並重跑圖示產生。
- 簽章：`java -jar ~/bin/uber-apk-signer-1.3.0.jar --apks <unsigned.apk> --out <輸出目錄>`。
- Linux：`npx tauri build --bundles deb`；產出 `src-tauri/target/release/bundle/deb/muslingo_0.2.0_amd64.deb`。

## 驗證結果

- `npm test`（`node test_data.mjs`）：JS 語法檢查通過；原創題庫與歷屆試題（112 至 114 學年度各詞彙 10 題、綜合測驗 5 題、文意選填 10 題；答案索引、選項數、空格標記、出處與官方連結）全部通過。
- App 邏輯煙霧測試（Node DOM stub）：三年度歷屆題目產生（10／5／10／綜合 25 題）、歷屆試題畫面與官方 PDF 連結、紀錄匯出／匯入（含錯誤 JSON 拒絕）、Tauri Android class 偵測、歷屆 session 出處標籤渲染，皆通過。
- APK：uber-apk-signer 簽章與驗證成功（zipalign、v2／v3）；build-tools `apksigner verify` 通過；`aapt2 dump badging` 確認 package 與版本 0.2.0；launcher 圖示資源存在。
- deb：`dpkg-deb -I` 與 `dpkg-deb -c` 檢查通過，含執行檔、desktop 檔與新圖示。
- `dist/index.html` 與 `src/index.html` 以 `cmp` 確認相同。

## 未驗證項目

- 未在實體 Android 裝置安裝執行 APK；狀態欄修正與新圖示的桌面顯示效果未經實體裝置驗證。未驗證 WebView 內 speechSynthesis 語音可用性（無語音時有文字提示降級）。
- 未實際安裝 .deb 執行桌面版。
- 登入與自動同步未實作，僅有提案文件與匯出／匯入過渡功能。
- 歷屆閱讀測驗與篇章結構僅提供官方 PDF 連結，未在 App 內作答；綜合測驗第 16 至 20 題未收錄。
- 級分估計為練習用粗估，非官方換算。
