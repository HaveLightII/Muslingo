# muslingo 登入與跨裝置同步方案

狀態：提案文件（2026-12-19），尚未實作登入。現行過渡方案為 App 內建的紀錄匯出／匯入（JSON 下載、複製貼上、檔案匯入），見首頁「紀錄備份」。

## 需求與現況

- 現況：進度存於各裝置 localStorage（鍵 `muslingoStateV1`），單一 JSON 物件，含 XP、寶石、streak、成就、錯題本（含 SRS 排程）、主題等；無帳號、無後端，網頁版部署於 Cloudflare Pages，App 為 Tauri 2（Android／Linux）。
- 目標：登入後紀錄持久保存於雲端，跨裝置（手機 App、桌面、網頁）自動同步；離線可繼續練習，連線後同步；不遺失錯題本與 streak。
- 資料量極小：單一使用者狀態 JSON 約數 KB 至數十 KB，同步頻率低（每場練習結束或 App 啟動時），任何方案的免費額度都綽綽有餘，選型關鍵是維運成本、隱私與 Tauri 相容性，而非效能。

## 同步策略（各方案共通）

- 本機優先（offline-first）：localStorage 仍為即時來源，雲端為備份與跨裝置交換點；未登入時功能完全不變。
- 狀態封裝：上傳 `{ schemaVersion, updatedAt, deviceId, state }`。`updatedAt` 為毫秒時間戳，`deviceId` 為首次啟動產生的隨機 ID。
- 衝突解決：第一版採 last-write-wins（以 `updatedAt` 較新者覆蓋），登入或啟動時先拉取雲端、與本機比較後決定上傳或下載；練習結束、切換到背景時上傳。
  - 已知限制：兩台裝置同時離線練習，較舊的一方紀錄會被覆蓋。可接受的緩解：上傳前若雲端較新，先提示使用者選擇；第二版再考慮欄位級合併（錯題本取聯集、XP 取最大值、streak 依日期重算）。
- 傳輸：HTTPS；伺服器只存狀態 JSON 與帳號識別，不存題目作答明細以外的個資。

## 方案比較

### A. Cloudflare Workers + D1 + Google OAuth／Email magic link

- 登入方式：Worker 處理 OAuth 授權碼流程（Google）或寄送 magic link（需另接寄信服務，如 Resend 免費額度）；登入後發行自簽 JWT 或 session cookie。
- 資料模型：D1（SQLite）一張表 `users(id, email, state_json, updated_at)` 即可；Worker 提供 `GET/PUT /api/state`，以 JWT 驗證身分。
- 成本：Workers 與 D1 免費額度對個人專案綽綽有餘（每日請求與讀寫列數上限遠高於本 App 需求；實際數字以 Cloudflare 官方文件為準）。與現有 Pages 同帳號、同生態，可共用網域與部署流程（Wrangler）。
- 隱私：資料在自己的 Cloudflare 帳號下，無第三方分析；Google 登入僅取得 email 與基本識別。
- 實作工作量：中。需自寫 OAuth 流程、JWT 簽發驗證、D1 schema 與 API，約數百行；magic link 另需寄信網域驗證（SPF／DKIM）。
- Tauri 相容性：網頁版同網域 cookie 或 Bearer token 皆可；Android App 需以系統瀏覽器開 OAuth 頁，再以 deep link（自訂 scheme 如 `muslingo://auth`，需 Tauri deep-link plugin）或 localhost 回跳接收授權碼，token 存於 App 安全儲存（Tauri store plugin 或系統 keyring）。

### B. Supabase Auth + Postgres（RLS）

- 登入方式：Supabase Auth 內建 Google OAuth、Email magic link／OTP，免自寫寄信。
- 資料模型：Postgres 表 `profiles(user_id uuid primary key, state jsonb, updated_at timestamptz)`，啟用 Row Level Security，policy 限制只能讀寫自己的列；前端以 supabase-js 直接存取，幾乎不需自寫後端。
- 成本：免費方案含資料庫與 Auth 使用者額度，個人專案足夠；注意免費專案閒置會暫停、需手動喚醒（以官方文件為準）。
- 隱私：資料託管於 Supabase（底層 AWS），需信任第三方；可選區域。
- 實作工作量：低至中。前端整合 supabase-js、設定 RLS 與 OAuth provider 即可；但本 App 為無 bundler 單檔 HTML，需以 CDN 或內嵌方式載入 SDK，離線與 CSP 需一併考量。
- Tauri 相容性：OAuth 需 deep link 回跳（Supabase 支援自訂 redirect URL）；session token 存本機儲存。

### C. Firebase Auth + Firestore

- 登入方式：Firebase Auth 支援 Google、Email 連結登入，SDK 成熟。
- 資料模型：Firestore 文件 `users/{uid}` 存狀態 JSON，Security Rules 限制本人存取。
- 成本：Spark 免費方案額度足夠個人使用（文件讀寫次數與儲存上限以官方文件為準）。
- 隱私：資料託管於 Google，需信任第三方；與 Google 帳號綁定較深。
- 實作工作量：低至中。SDK 同樣需載入單檔前端；Firestore 離線快取與本 App 自有 localStorage 策略重疊，需取捨。
- Tauri 相容性：Web SDK 在 WebView 可用；Google 登入在 Android WebView 內受限，通常需改走系統瀏覽器加 deep link，或原生 plugin，整合較繞。

### D. 無伺服器方案（匯出／匯入 JSON、GitHub Gist）

- 登入方式：無帳號；匯出／匯入已於 0.2.0 實作。進階版可讓使用者貼上自己的 GitHub token，將狀態存入私人 Gist 達成半自動同步。
- 資料模型：同匯出 JSON 格式；Gist 方案以單一檔案 `muslingo-state.json` 存放。
- 成本：零；無維運。
- 隱私：最佳，資料不經專案方伺服器；但 Gist 方案要求使用者交出 token 給 App，權限範圍與保管責任需清楚說明，不建議一般使用者使用。
- 實作工作量：匯出／匯入已完成；Gist 同步約百行。
- Tauri 相容性：完全相容，無 deep link 需求。
- 限制：非自動同步，搬移需手動操作；不適合「換手機自動接續」的期待。

## 比較摘要

| 項目 | A. Workers + D1 | B. Supabase | C. Firebase | D. 無伺服器 |
|---|---|---|---|---|
| 自動同步 | 是 | 是 | 是 | 否（手動／半自動） |
| 後端自寫量 | 中 | 低 | 低 | 無 |
| 與現有部署整合 | 最佳（同 Cloudflare） | 另開服務 | 另開服務 | 無 |
| 免費額度 | 足夠 | 足夠（閒置暫停） | 足夠 | 零成本 |
| 資料保管 | 自己的 Cloudflare 帳號 | Supabase | Google | 使用者裝置／GitHub |
| Tauri Android 登入 | 系統瀏覽器 + deep link | 系統瀏覽器 + deep link | 較繞 | 無需登入 |

## 推薦

推薦 **A. Cloudflare Workers + D1 + Google OAuth**，理由：

1. 網頁版已在 Cloudflare Pages，同一帳號部署 Worker 與 D1，維運與帳單單一入口，免費額度足夠。
2. 資料模型只有一張表、兩個 API 端點，自寫後端範圍小且完全掌控，不受第三方 Auth 服務的閒置暫停或政策變更影響。
3. 前端維持單檔、無 SDK 相依：登入與同步皆以 `fetch` 呼叫自家 API，離線與 CSP 行為可控。
4. 隱私最佳：只存 email 與學習狀態，無第三方追蹤。

若希望最快上線且不在意第三方託管，B. Supabase 是次選，實作量最低。

## 落地步驟（方案 A）

1. Google Cloud Console 建立 OAuth 2.0 用戶端（Web 類型），授權重新導向 URI 指向 Worker 的 `/auth/callback`；取得 client ID 與 secret，secret 存入 Cloudflare Workers Secrets，不進儲存庫。
2. 建立 D1 資料庫與 `users` 表；撰寫 Worker：`/auth/login`（導向 Google）、`/auth/callback`（換 token、建帳號、發行 JWT）、`GET /api/state`、`PUT /api/state`（含 `updatedAt` 比較與衝突回應）。
3. 網頁版：首頁新增登入按鈕與同步狀態顯示；登入後拉取雲端狀態與本機比較，練習結束自動上傳。
4. Tauri Android：加入 deep-link plugin 註冊 `muslingo://auth`，以系統瀏覽器完成 OAuth 後回跳 App；JWT 存於安全儲存。Linux 桌面版可用 localhost 回跳或手動貼上授權碼。
5. 衝突提示 UI：雲端與本機皆有較新進度時，讓使用者選擇保留哪一份（顯示 XP、作答數與更新時間）。
6. 隱私說明與帳號刪除：提供刪除雲端紀錄的端點與按鈕，並在 README 說明收集範圍。

## 需要使用者提供或決定

- 是否採用推薦方案 A，或改選 Supabase／維持無伺服器。
- Google OAuth 用戶端（需以你的 Google 帳號在 Google Cloud Console 建立），或同意改用 Email magic link（需寄信服務與網域驗證）。
- Cloudflare 帳號權限：現有 API token 是否具 Workers 與 D1 權限，不足時需在 dashboard 調整 token 權限範圍。
- 是否接受第一版 last-write-wins 的衝突策略。

## 參考（官方文件，額度數字以連結為準）

- Cloudflare Workers 定價與限制：https://developers.cloudflare.com/workers/platform/pricing/
- Cloudflare D1 定價：https://developers.cloudflare.com/d1/platform/pricing/
- Supabase 定價：https://supabase.com/pricing
- Firebase 定價：https://firebase.google.com/pricing
- Tauri deep linking：https://v2.tauri.app/plugin/deep-linking/
