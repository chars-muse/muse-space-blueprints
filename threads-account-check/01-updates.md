# 01 本次更新與製作前問卷

## 本次更新（2026-12-20）
- **問卷卡片本身也要用使用者語言（2026-12-20 實測）**：英文使用者實測發現介紹文字是英文、問卷卡片卻是中文（建置者照藍圖中文題目原樣寫入卡片）。修法：問卷卡的題目、選項、說明、摘要文字一律以使用者對話語言呈現，建置者自行翻譯卡片字串，不准照抄藍圖中文題目；卡片文字與使用者語言不一致＝問卷未完成。驗證：問卷卡截圖文字語言與使用者對話語言一致。
- **問卷呈現語言跟隨使用者（2026-12-20）**：藍圖介紹與製作前問卷的呈現語言跟隨使用者對話語言——使用者用韓文對話，建置者就用韓文介紹這份藍圖、問卷題目與選項也全韓文呈現（藍圖原文是中文，建置者自行翻譯呈現，不需使用者先翻譯藍圖）。介面語言題決定的是建好空間的介面語言，與問卷呈現語言分開：問卷用使用者語言問，空間介面照選定語言產生。
- **介面語言問卷新增（2026-12-20）**：製作前問卷加第 6 題介面語言（繁中／簡中／英文／日文／韓文五選一，不問文字風格）；介面字串一律放語言文字檔（依語言分檔），程式只讀字串鍵不寫死文案，選日文建好的空間介面全日文（掃描資料維持原樣）。完成度面板加驗證項「介面語言」（語言檔鍵數與繁中基準一致、無殘留其他語言介面字）。已建置副本更新時：介面字串抽成文字檔、補面板驗證項，預設維持繁中。
- **截圖即排版範本（2026-12-20）**：本藍圖附原版截圖（screenshots/ 資料夾）。文字規格管功能與數字，截圖管排版——建置者照截圖的版面配置、間距、層次與密度排版；建置前先開截圖逐頁對照。驗證時新版截圖與範本並排比對，排版明顯偏離範本＝未完成。每個分頁與子頁至少一張，缺一頁都不算齊。截圖數字為擷取當下值，僅供排版對照，不要求數字相同。
  - 主頁 12 方塊：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/threads-account-check/screenshots/01-main.svg
  - 檢查帳號子頁：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/threads-account-check/screenshots/02-check-accounts.svg
  - 方塊子頁清單：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/threads-account-check/screenshots/03-box-list.svg
  - 標籤說明：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/threads-account-check/screenshots/04-tag-guide.svg
  - 評判準則：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/threads-account-check/screenshots/05-criteria.svg
  - 設定頁：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/threads-account-check/screenshots/06-settings.svg
  - 完成度面板：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/threads-account-check/screenshots/07-panel.svg

## 本次更新（2026-12-20）

- **掃描完成卡片樣式規格（2026-12-20 定版）**：每批掃描完成在「Threads 掃描」副聊天發一張卡，主聊天只留一行（批號、帳號數、重疊數、機器人高嫌疑數），樣式如下。深色漸層底（#0f172a→#1e293b→#312e81）、圓角 16px、內距 16px；標題列左「THREADS SCAN · 帳號掃描」或「THREADS SCAN · 貼文掃描」（照本次掃描類型二選一）、右上硬碟可用空間（發卡前實測）；次行「批次 N 掃描完成」、日期時間。數字三格並排（留言者/機器人高嫌疑/跨批重疊）：flex 1 1 0、min-width 0、標籤短詞不換行（white-space:nowrap），數字 22px 粗體、標籤 11px；數字格顏色依序藍 #38bdf8、粉 #fb7185、黃 #facc15，半透明底＋同色邊框。內文三行各一行不換行：所在地分佈（台灣/未分享/中國）、低粉數 · 隨機特徵數、讀回驗證結果。連結按鈕列並排兩個：左「此次掃描帳號 ↗」或「此次掃描貼文 ↗」（照類型只放一個，不得兩個都放），右「等待掃描 N 件 ↗」連到下一件待掃目標（無待掃則不放右鈕）；按鈕 target=_blank。卡片去識別化：不顯示帳號名與貼文標題，連結只掛在按鈕上。最下面一行：下次掃描時間（依排程間隔推算）。數字一律以空間 getscan 讀回重算為準（低粉＝粉絲<100 人數、機器人高＝bot_score≥3 人數、重疊＝出現在多批的人數），不得抄排程回報的口頭數字。

## 本次更新（2026-12-19）

- 首版藍圖。空間功能：12 分類方塊、機器人／網軍雙計分、所在地標籤（Instagram 來源）、決定紀錄（噤聲／限制／封鎖多選＋已處理標記）、連結掃描請求、低調排程掃描、標籤說明與評判準則頁、完成度檢測面板。

## 製作前問卷（逐題問、逐題讀回）

建置前依序問完下列問題，每題用選項卡問、記錄答案並讀回確認；「沿用預設」或文字摘要不算問完。更新既有空間時沿用舊答案，只重問有變更的安裝項目。

1. 要不要學習製作技能（blueprint-self-verification 必備技能）？選項：學習／不學習。
2. 掃描排程預設：開啟每小時低調掃描／只手動掃描。選項：排程開啟／手動。
3. 掃描請求來源：空間內貼連結／聊天貼連結即時掃／兩者。選項：兩者／只空間／只聊天。
4. 所在地查詢：使用 Instagram 連接器查 country（Threads 的 country 永遠空，查不到所在地）。選項：使用 IG 查詢／不查所在地（所在地標籤全為未分享）。
5. 決定執行方式：只記錄決定（使用者自己去 Threads 處理後回來標記已處理）／助理代執行（需另行確認清單與瀏覽器流程）。選項：只記錄／代執行。
6. 介面語言：★ 繁體中文／簡體中文／英文／日文／韓文。選項：五選一。介面字串一律放語言文字檔（依語言分檔），程式只讀字串鍵不寫死文案；選日文，建好的空間介面全日文（按鈕、標籤、面板、提示），掃描資料維持原樣。完成度面板加驗證項「介面語言」：選定語言檔字串齊全、畫面無殘留其他語言介面字，才 true。

安裝項目（觸發安裝前逐項問，列名稱／版本／用途，同意才裝；更新沿用也要問）：

- blueprint-self-verification（必備技能，藍圖自我驗證）：名稱 blueprint-self-verification、版本以技能庫最新為準、用途：完成度面板量測與證據登錄。
- 本藍圖無額外套件安裝；連接器（Threads、Instagram）用平台既有連接器，不安裝。
