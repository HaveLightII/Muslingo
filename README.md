# muslingo

game-like 語言學習 App，著重臺灣高中學測英文複習。以 Tauri 2 實作，同一份單檔前端同時用於 Android、Linux 桌面與網頁版。離線可用、無後端，學習進度保存在裝置的 localStorage。

GitHub 儲存庫：https://github.com/HaveLightII/Muslingo

下載：[muslingo 0.1.0 Release](https://github.com/HaveLightII/Muslingo/releases/tag/v0.1.0)（Android `.apk`、Ubuntu／Debian `.deb`、網頁版 `index.html`）。

## 功能

- 首頁：等級與 XP 進度條、連續天數 streak、寶石、今日目標、模式入口、成就牆與錯題本入口。
- 學測題型練習（題目皆為原創，非歷屆試題原文，解析為繁體中文）：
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
- `data/`：題庫來源檔（`vocab.js`、`clozeBank.js`、`readingStructure.js`），內容已組裝進 `src/index.html`；修改題庫後需重新組裝。
- `src-tauri/`：Tauri 2 專案（版本 0.1.0，identifier `tw.havelight.muslingo`）。
- `test_data.mjs`：題庫資料完整性檢查（JS 語法、答案索引、選項數、空格標記等）。
- `scripts/makeIcons.py`：以 PIL 產生 App 圖示。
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

目前以 Wrangler Direct Upload 部署（只上傳 `index.html`，不要把含 `.apk`／`.deb` 的 `dist/` 整包發布）：

```sh
mkdir -p /tmp/muslingo-pages
cp src/index.html /tmp/muslingo-pages/index.html
wrangler pages deploy /tmp/muslingo-pages --project-name muslingo --branch main
```

與 GitHub `main` 自動同步尚未達成：以 API 建立原生 Git integration 專案時，Cloudflare 回覆 Pages Git installation 內部錯誤（code 8000011）。待在 Cloudflare dashboard 重新授權／安裝 GitHub 整合（Workers & Pages → Create → Pages → Connect to Git，選擇 `HaveLightII/Muslingo`）後，改用下列設定，push 到 `main` 即自動部署；Direct Upload 專案無法直接轉換，屆時需刪除後以 Git integration 重建同名專案：

- Project name：`muslingo`
- Production branch：`main`
- Root directory：`/`
- Build command：`mkdir -p pages-dist && cp src/index.html pages-dist/`
- Build output directory：`pages-dist`

## 最終產物（dist/）

- `muslingo-0.1.0-arm64.apk`：Android arm64，已以 uber-apk-signer 以 debug 金鑰簽章，可直接側載；非正式發行簽章。
- `muslingo_0.1.0_amd64.deb`：Ubuntu／Debian amd64 安裝包，`sudo apt install ./muslingo_0.1.0_amd64.deb`。
- `index.html`：Cloudflare Pages 單檔版。

各產物的大小與 SHA-256 見 `HANDOFF.md`。

## 授權

Copyright (C) 2026 HaveLightII

本專案以 GNU General Public License v3 或更新版本（GPL-3.0-or-later）授權，完整授權文字見 [LICENSE](LICENSE)。
