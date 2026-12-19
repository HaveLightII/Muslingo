# HANDOFF：muslingo 0.1.0

## 最終狀態

- 2026-12-19 於遠端 Ubuntu 主機 `havelight-ubuntu-main` 的 `/home/havelight/gits/muslingo/` 從零實作完成。
- game-like 語言學習 App，著重臺灣高中學測英文複習；Tauri 2，版本 0.1.0，productName `muslingo`，identifier `tw.havelight.muslingo`。
- 單檔前端 `src/index.html` 同時作為網頁版與 Tauri 前端（`frontendDist` 指向 `../src`），無 bundler、無後端、離線可用，進度存 localStorage（鍵 `muslingoStateV1`）。
- 介面繁體中文（台灣用語），圖示為 inline SVG，JS 函數與變數為 camelCase。
- GitHub 儲存庫：https://github.com/HaveLightII/Muslingo（origin `git@github.com:HaveLightII/Muslingo.git`，分支 `main`）。
- GitHub Release：`v0.1.0`，https://github.com/HaveLightII/Muslingo/releases/tag/v0.1.0，資產為 `dist/` 三個產物（.apk、.deb、index.html）。

## 授權與作者

- 作者：HaveLightII；Copyright (C) 2026 HaveLightII。
- 授權：GNU General Public License v3 或更新版本（GPL-3.0-or-later），完整文字見根目錄 `LICENSE`（取自系統 `/usr/share/common-licenses/GPL-3`，674 行）。
- `package.json`、`src-tauri/Cargo.toml`、`src-tauri/tauri.conf.json` bundle（publisher／copyright／license／licenseFile）皆已標示作者與授權；bundle metadata 變更後已重新建置 .apk 與 .deb。
- 本文件不寫死自身 commit hash，版本以 `git log` 為準。

## 功能摘要

- 首頁：等級／XP 進度條、streak、寶石、今日目標（20 題）、每日挑戰、模擬測驗、錯題複習、六種題型入口、關卡地圖、成就牆、錯題本、累計表現。
- 題型：單字挑戰、綜合測驗（克漏字）、文意選填、閱讀測驗、篇章結構（段落排序）、聽力／聽寫（speechSynthesis，無語音時顯示文字提示）、模擬測驗（23 題、計時 15 分鐘、級分估計與題型正確率分析）、每日挑戰（依日期固定題組）。
- 遊戲化：即時回饋與解析、combo 連對加分、生命值 3、關卡地圖節點、XP 升級、12 項成就徽章。
- 錯題本與 SRS：答錯自動收錄，間隔 1／3／7／14 天；複習答對拉長間隔，連續答對移出錯題本。
- 深色／淺色模式可切換，預設跟隨系統；響應式版面，手機直式優先。

## 題庫規模（原創，非歷屆試題原文）

- 單字：180 個（含中文釋義、詞性、例句、例句中譯），來源 `data/vocab.js`。
- 綜合測驗：4 篇，每篇 5 題，共 20 題，來源 `data/clozeBank.js`。
- 文意選填：3 篇，每篇 5 題（10 字庫），共 15 題，來源 `data/clozeBank.js`。
- 閱讀測驗：4 篇，每篇 4 題，共 16 題，來源 `data/readingStructure.js`。
- 篇章結構：3 組，每組 4 段排序，來源 `data/readingStructure.js`。
- 題庫內容已組裝進 `src/index.html`；修改 `data/` 後需重新組裝並同步 `dist/index.html`。

## 最終產物（dist/）

- `muslingo-0.1.0-arm64.apk`：11,274,499 bytes，SHA-256 `dfa1592906f2633d6b41707bcfbb4fca4cbce5f9da3f9f86a89f2261bad5b3cd`。arm64-v8a，package `tw.havelight.muslingo`，versionName 0.1.0；以 `~/bin/uber-apk-signer-1.3.0.jar` 以 debug 金鑰簽章（v2／v3），可側載，非正式發行簽章。
- `muslingo_0.1.0_amd64.deb`：3,098,736 bytes，SHA-256 `6c79b12b22f67404fdb76ef0d4de54b2985cb160d5ee60e1cb56150b6402612b`。Package `muslingo`，Version 0.1.0，Architecture amd64，Depends `libwebkit2gtk-4.1-0, libgtk-3-0`，Maintainer `HaveLightII`。
- `index.html`：113,649 bytes，SHA-256 `49114abd436b43c3e98ef9060aa70e5f69475dfa0074b43a422706d9cd4fdb02`。與 `src/index.html` 內容相同，為 Cloudflare Pages 網頁版來源。

## 建置指令（遠端主機）

- 環境：Node v22.22.1、npm 9.2.0、cargo／rustc 1.99.0、Android SDK `~/Android/Sdk`、NDK 27.2.12479018。
- `npm install`
- `python3 scripts/makeIcons.py` 後 `npx tauri icon src-tauri/icons/icon.png`
- Android：`export ANDROID_HOME=$HOME/Android/Sdk NDK_HOME=$HOME/Android/Sdk/ndk/27.2.12479018 JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64`，再 `npx tauri android init` 與 `npx tauri android build --apk --target aarch64`；產出 `src-tauri/gen/android/app/build/outputs/apk/universal/release/app-universal-release-unsigned.apk`。
- 簽章：`java -jar ~/bin/uber-apk-signer-1.3.0.jar --apks <unsigned.apk> --out <輸出目錄>`。
- Linux：`npx tauri build --bundles deb`；產出 `src-tauri/target/release/bundle/deb/muslingo_0.1.0_amd64.deb`。

## 驗證結果

- `npm test`（`node test_data.mjs`）：JS 語法檢查通過；單字 180、克漏字 4 篇 20 題、文意選填 3 篇 15 題、閱讀 4 篇 16 題、篇章結構 3 組，答案索引、選項數、空格標記、例句含單字原形等檢查全部通過。
- App 邏輯煙霧測試（Node DOM stub）：八種模式題目產生正常（單字 10、克漏字 5、文意選填 5、閱讀 4、篇章結構 1、聽力 9、每日 10、模擬 23），首頁渲染正常。
- APK：uber-apk-signer 簽章與驗證成功（zipalign、v2／v3 簽章）；build-tools `apksigner verify` 通過；`aapt dump badging` 確認 package 與版本；內含 `lib/arm64-v8a/libmuslingo_lib.so`。
- deb：`dpkg-deb -I` 與 `dpkg-deb -c` 檢查通過，含 `usr/bin/muslingo`、desktop 檔與圖示。
- `dist/index.html` 與 `src/index.html` 以 `cmp` 確認相同。

## 未驗證項目

- 未在實體 Android 裝置安裝執行 APK；未驗證 WebView 內 speechSynthesis 語音可用性（無語音時有文字提示降級）。
- 未實際安裝 .deb 執行桌面版。
- Cloudflare Pages 已部署：https://muslingo.pages.dev（2026-12-19 以裝置 `~/.config/cloudflare/api-token` 的權杖、Wrangler Direct Upload 首次部署，只上傳 `index.html`；curl 驗證 HTTP 200，內容 SHA-256 與 `src/index.html` 相同）。與 GitHub `main` 自動同步已改用 GitHub Actions 達成：workflow `.github/workflows/deploy-pages.yml` 在 push 到 `main` 時（亦支援 workflow_dispatch）以 `mkdir -p pages-dist && cp src/index.html pages-dist/` 準備輸出，再以 cloudflare/wrangler-action@v3 執行 `pages deploy pages-dist --project-name=muslingo --branch=main`；GitHub Secrets 為 `CLOUDFLARE_API_TOKEN` 與 `CLOUDFLARE_ACCOUNT_ID`（權杖由裝置 `~/.config/cloudflare/api-token` 複製，值不寫入儲存庫或文件）。背景：原生 Git integration 以 API 建立時 Cloudflare 回覆 HTTP 401、code 8000011（Pages Git installation 內部錯誤），故未採用；不要把 `dist/` 當輸出目錄。GitHub About homepage 已設為部署 URL。
- 級分估計為練習用粗估，非官方換算。
