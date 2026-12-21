# muslingo

game-like 語言學習 App，著重臺灣高中學測英文複習。以 Tauri 2 實作，同一份單檔前端同時用於 Android、Linux 桌面與網頁版。離線可用、無後端，學習進度保存在裝置的 localStorage。

GitHub 儲存庫：https://github.com/HaveLightII/Muslingo

下載：[muslingo 0.3.1 Release](https://github.com/HaveLightII/Muslingo/releases/tag/v0.3.1)（Android `.apk`、Ubuntu／Debian `.deb`、網頁版 `index.html`）。

## 功能

- 首頁：等級與 XP 進度條、連續天數 streak、寶石、今日目標、模式入口、成就牆與錯題本入口。
- 歷屆試題：112 至 114 學年度學測英文詞彙（各 10 題）、綜合測驗（各第 11 至 15 題）與文意選填（各第 21 至 30 題），可依年度與題型篩選，逐題作答附繁體中文解析，計入 XP、錯題本與間隔複習，並顯示出處。閱讀測驗與篇章結構不收錄長文原文，改提供大考中心官方試題 PDF 連結對照作答。
- 7000 單字練習區：大考中心高中英文參考詞彙表 7000 單字第 3 至 6 級（共 4008 字）單字卡與測驗，可依級別（3／4／5／6／全部）練習並查看熟練與不熟進度。單字卡可發音、翻面看中譯解釋、搭配與例句，並標示不熟或已會；測驗每個選項旁可標示不熟（不影響作答），不熟字之後優先出現。答對且未標示不熟的字視為熟練，之後不再作為題目或干擾選項出現；可查看不熟清單與重置熟練紀錄（全部或依級別）。字卡內容來自作者 homepage 專案的詞彙表資料（`scripts/importCeec.py` 匯入）。
- 挑戰續作：挑戰中途離開會自動保存進度，回到首頁可從該題繼續；用時以牆鐘計算，離開期間照算，模擬測驗逾時回來直接結算。
- 紀錄備份：匯出／匯入 JSON（下載、複製貼上、檔案匯入，含未完成挑戰），可備份或搬移學習紀錄；跨裝置自動同步的登入方案見 [docs/login-sync-proposal.md](docs/login-sync-proposal.md)（提案，尚未實作）。
- 學測題型練習（以下題目皆為原創，非歷屆試題原文，解析為繁體中文）：
  - 單字挑戰：180 個核心單字，英選中、中選英、例句填空混合，含詞性與例句。
  - 綜合測驗（克漏字）：4 篇短文，每篇 5 格，涵蓋文法、詞彙搭配與轉折語。
  - 文意選填：3 篇短文，每篇從 10 個字庫選字填入 5 格。
  - 閱讀測驗：4 篇短文，每篇 4 題，涵蓋主旨、細節、推論與字彙。
  - 篇章結構：3 組段落排序，練習銜接線索。
  - 聽力／聽寫：以 speechSynthesis 朗讀單字與句子，選答或拼寫輸入；裝置不支援語音時改顯示文字提示。
  - 模擬測驗：混合題型 23 題計時 15 分鐘，結束提供分數、級分估計與各題型正確率分析。
  - 每日挑戰：依日期產生固定題組，完成獎勵寶石。
- 遊戲化：每題即時回饋與解析、連對 combo 加分、生命值、關卡地圖、XP 升級、成就徽章。
- 錯題本與間隔複習：答錯自動收錄，依 1、3、7、14 天間隔排程複習；複習答對拉長間隔，連續答對移出錯題本。
- 響應式版面，手機直式優先；深色／淺色模式可切換，預設跟隨系統。

## 專案結構

- `src/index.html`：單檔前端（HTML、CSS、JS 與題庫全內嵌），同時作為網頁版與 Tauri 前端（`frontendDist` 指向 `../src`），不使用 bundler。
- `data/`：題庫來源檔（`vocab.js`、`clozeBank.js`、`readingStructure.js`、`pastExam.js`、`ceec7000.js`），內容已組裝進 `src/index.html`；修改題庫後需重新組裝。
- `docs/login-sync-proposal.md`：登入與跨裝置同步方案提案。
- `src-tauri/`：Tauri 2 專案（版本 0.3.1，identifier `tw.havelight.muslingo`）。
- `test_data.mjs`：題庫資料完整性檢查（JS 語法、答案索引、選項數、空格標記、7000 單字各級字數等）。
- `test_session.mjs`：挑戰續作煙霧測試。`test_ceec.mjs`：7000 單字熟練排除、不熟標示與優先出題、重置、匯出／匯入與續作測試。
- `scripts/importCeec.py`：自 homepage 專案匯入 7000 單字 3~6 級字卡，產生 `data/ceec7000.js` 並併入 `src/index.html`。
- `scripts/makeIcons.py`：以 Pillow 繪製 App 圖示（幾何 M 結合書頁意象，1024x1024，18% 圓角、四角透明），再以 `npx tauri icon src-tauri/icons/icon.png` 產生全套圖示。
- `dist/`：最終產物。

## 建置

需求：Node.js、Rust、Tauri 2 系統相依套件；Android 建置另需 Android SDK、NDK 與 JDK 17。

```sh
npm install
npm test
```

Linux 桌面（.deb）：

```sh
npx tauri build --bundles deb
```

Android（arm64 APK）：

```sh
export ANDROID_HOME=$HOME/Android/Sdk
export NDK_HOME=$HOME/Android/Sdk/ndk/27.2.12479018
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
npx tauri android init
npx tauri android build --apk --target aarch64
java -jar ~/bin/uber-apk-signer-1.3.0.jar --apks <產出的 apk 路徑>
```

## Cloudflare Pages 部署

網頁版已部署於 https://muslingo.pages.dev 。`src/index.html` 與 `dist/index.html` 內容相同，為單檔版。

與 GitHub `main` 自動同步已達成：push 到 `main` 後，GitHub Actions workflow `.github/workflows/deploy-pages.yml` 會自動部署（亦支援 workflow_dispatch 手動觸發）。workflow 以 `mkdir -p pages-dist && cp src/index.html pages-dist/` 準備輸出，再以 cloudflare/wrangler-action 執行 `pages deploy pages-dist --project-name=muslingo --branch=main`，只發布 `index.html`，不會把含 `.apk`／`.deb` 的 `dist/` 整包發布。所需 GitHub Secrets 為 `CLOUDFLARE_API_TOKEN` 與 `CLOUDFLARE_ACCOUNT_ID`（值不寫入儲存庫）。

背景：原先嘗試 Cloudflare Pages 原生 Git integration，但以 API 建立專案時 Cloudflare 回覆 HTTP 401、code 8000011（Pages Git installation 內部錯誤），故改用 GitHub Actions 同步部署至既有 Direct Upload 專案 `muslingo`。

## 最終產物（dist/）

- `muslingo-0.3.1-arm64.apk`：Android arm64，已以 uber-apk-signer 以 debug 金鑰簽章，可直接側載；非正式發行簽章。
- `muslingo_0.3.1_amd64.deb`：Ubuntu／Debian amd64 安裝包，`sudo apt install ./muslingo_0.3.1_amd64.deb`。含 AppStream metainfo，Ubuntu 應用中心可顯示開發者、授權、圖示與中文描述。
- `index.html`：Cloudflare Pages 單檔版。

各產物的大小與 SHA-256 見 `HANDOFF.md`。

## 授權

Copyright (C) 2026 HaveLightII

本專案以 GNU General Public License v3 或更新版本（GPL-3.0-or-later）授權，完整授權文字見 [LICENSE](LICENSE)。
