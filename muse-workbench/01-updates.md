# 01 本次更新與製作前問卷

## 本次更新（2026-12-21）

- **排行榜範圍與校準單位修正**：排行榜明定只列使用者排程（排程清單中的 cron 排程），系統背景（系統資訊脈衝 feed_pulse、self_improvement_job、space_task、private_copy 等）不進排行榜、不佔名次，只計入今日算力構成的系統背景類；排行榜資料源只取排程成本（setcosts 排程清單），jobs[] 不寫入系統背景執行紀錄。右欄校準值套單位規則：0<值<1 萬顯示「<1 萬」，不得出現「校準 0 萬」而同列 token 非 0。面板 #14 補排行榜範圍與校準格式證據、#30 補排行榜右欄抽查；修補手冊新增 S18、S19。已建置副本更新時：排行榜資料源改只取排程成本、系統背景移回構成卡、校準小值改「<1 萬」格式，重跑面板 #14、#30。
- **心跳檢查釐清＋取樣排程實跑證據**：心跳檢查（id=heartbeat、每 30 分鐘）是 runtime 系統排程、每個 Muse 都有（定期喚醒助理主動檢查），由 runtime 提供、建置者不需建立；setschedules 推送範圍明定為「使用者全部排程＋heartbeat 一筆」（owner=system、顯示「心跳檢查」，漏帶＝清單不完整），feed-pulse 等系統內部排程不逐筆列入排程清單與排行榜（成本由構成卡系統背景類涵蓋）。藍圖必做的整合排程是算力取樣（每小時推 quota_addsample＋setcosts）。面板新增 #32「算力取樣排程實跑」（面板 31→32 項）：排程清單讀回取樣排程存在且啟用、最近取樣時間 ≤2 小時、setcosts 推送後排行榜數字有變或取樣筆數增加，三證據齊全才 true；#12 補清單範圍證據（清單含心跳檢查一筆、無 feed-pulse 逐筆條目）；修補手冊新增 S20「算力頁數字不動／只有種子資料」、S21「排程清單缺心跳檢查／被 feed 脈衝洗版」。已建置副本更新時：setschedules 推送補帶 heartbeat、移除 feed-pulse 逐筆條目，確認取樣排程存在且在跑（缺失依附檔 02 補建），重跑面板 #12、#32。
- **滾輪光 Bar 明定為選擇器唯一型態**：回報分類與排程所屬／狀態／頻率三篩選器，規格改寫為滾輪光 Bar 定版（中央固定光 Bar＋勾勾、滑動吸附不套用、點選立即套用關閉、約 2/3 高奇數列、存在感色票、手勢分流、選項 >15 加迷你搜尋），刪除「底部抽屜或滾輪選擇器」二選一；≤4 選項維持分段按鈕。新增選擇器開啟狀態截圖範本（07 淺色開啟、08 吸附狀態）。已建置副本更新時：把一般清單式抽屜改為光 Bar（修補手冊 S17），面板重跑 #31。
- **面板 30→31 項**：新增 #31「滾輪光 Bar 行為」（開啟／吸附未套用／點選套用／高度量測／色票讀回五證據）；#5、#12 措辭改「滾輪選擇器」。
- **面板 #27 改三段證據**：點按無灰方塊改以樣式表掃描＋計算值判定（瀏覽器未回報不單獨判 false）＋按下截圖三段齊全才 true，避免探測讀不到值造成假陰性。
- **首版藍圖**。空間功能：三頁籤（回報／排程／算力）；回報紀錄（分類膠囊全上色、狀態藥丸可點篩選、分類底部抽屜、摘要收合展開與數字高亮、即時搜尋、錨點落地閃爍）；排程管理（篩選與三種排序、暫停／恢復／中止請求流程、成本排行榜每日／每週／單次）；算力監測（雙水池額度：每週免費池優先消耗＋額外池、今日消耗與本週累計消耗對照、額外符元剩餘走勢、每日下降、今日算力構成三類與支付拆分、量測摘要四宮格與對帳、直接 token 量測與校準係數）；完成度檢測面板。
- **免費額度自校準（首版即內建）**：免費週池總額不寫死任何人的量測值。新帳號先以常數 `FREE_POOL_TOTAL_YI = 1`（億額度）顯示並標「約估（測量中）」，依附檔 02 的校準法量測（全部 raw token ÷ free_pct 上升百分比 × 100），第一次用滿或重置時定版、改常數，標示改為定版值。校準期所有免費池相關數字（已用百分比、剩餘、本週動用拆分）都以約估值計算並保留「約估」標示，不得假裝精確。

## 製作前問卷（逐題問、逐題讀回）

建置前依序問完下列問題，每題用選項卡問、記錄答案並讀回確認；「沿用預設」或文字摘要不算問完。更新既有空間時沿用舊答案，只重問有變更的安裝項目。

1. **必學技能確認**：卡片逐一列出必學技能（技能名保留原文＋一句使用者語言說明）：impeccable（介面視覺巡檢與量測協議）、list-virtualization（長清單分頁與虛擬捲動）、chat-card-reporting（聊天卡片報告規格）。使用者選「先學」後，建置者逐一學完並在開工回報列出已學清單（技能名＋指紋），缺一項＝未學完、不得開工；選「不用直接做」也要在完成報告明說未學。直接 token 量測法寫在附檔 02，照附檔做、不需另學。
2. **介面語言**：繁體中文／簡體中文／英文／日文／韓文五選一，預設＝使用者對話語言。介面字串一律放語言文字檔（依語言分檔），程式只讀字串鍵不寫死文案；`index.html` 的 `lang` 設為所選語言（繁中用 `zh-Hant-TW`，避免行動裝置字形 fallback 變簡體字形）。問卷卡本身的題目、選項、說明一律以使用者對話語言呈現，建置者自行翻譯，不得照抄藍圖中文題目。語言等同條款：任何語言建置，規格、面板門檻、證據要求、先學技能、排程、截圖對照全部與中文版一致，不得因語言省略步驟或降低門檻。
3. **回報分類**：分類由使用者依自己的工作領域定義（建議 6–9 類，超過 9 類先收斂）。範例九類：技能庫、追星、角色、社群、藍圖、工具、算力、音樂、其他。逐類確認名稱與膠囊配色（每類一組淺色＋深色色票，全部上色、不准灰色；配色規則見附檔 03）。分類一經定版，寫入 action 的分類白名單與前端推導映射，新增分類要同步改兩處。
4. **免費額度校準狀態**：問使用者目前免費額度狀態（未用滿／已用滿待重置／不知道）。無論答案為何，建置一律走自校準：常數先填約估 1 億、畫面標「約估（測量中）」，取樣排程開始累積；定版條件與算法見附檔 02。不得把範例數字（207 億剩餘、1,876 萬今日消耗等截圖值）寫進程式當真值。
5. **取樣與排程整合**：確認建立兩個排程工作——(a) 算力取樣（每小時）：讀官方額度狀態＋直接 token 量測，推 `quota_addsample` 與 `setcosts`；(b) 排程請求處理（每小時）：讀 `listschedulerequests` 執行暫停／恢復／中止，標記完成後 `setschedules` 推送最新清單。排程授權用排程專屬授權，不要求使用者每次按同意；排程觸發間隔跟隨設定，不用固定短間隔喚醒做閘門檢查。
6. **截圖範本確認**：本藍圖附原版截圖（screenshots/，個人內容已馬賽克、數字為範例值）。文字規格管功能與數字，截圖管排版——建置者照截圖的版面配置、間距、層次與密度排版；建置前先開截圖逐頁對照。驗證時新版截圖與範本並排比對，排版明顯偏離範本＝未完成。每頁籤至少一張，缺一頁都不算齊。
   - 回報頁：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-workbench/screenshots/01-reports.svg
   - 排程頁：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-workbench/screenshots/02-schedules.svg
   - 算力頁雙水池首屏：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-workbench/screenshots/03-quota-pools.svg
   - 算力走勢與每日下降：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-workbench/screenshots/04-quota-trend.svg
   - 算力構成與量測摘要：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-workbench/screenshots/05-quota-composition.svg
   - 排程成本排行榜（每週模式）：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-workbench/screenshots/06-quota-leaderboard.svg
   - 滾輪光 Bar 選擇器（開啟狀態）：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-workbench/screenshots/07-selector-wheel-open.svg
   - 滾輪光 Bar 選擇器（吸附狀態）：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-workbench/screenshots/08-selector-wheel-snapped.svg
7. **交付門檻確認**：完成報告出現任一必填項 false＝未完成，不得交付、不得以「之後再補」結案；建置者須在同一建置內修到全 true 才交付。真有外部阻礙（官方額度狀態讀不到、排程授權缺失）時，停下回報阻礙與證據、等使用者決定，不得自行降級交付（假數字代替量測、少註冊排程都算降級）。流程順序寫死：問卷（使用者語言呈現）→ 先學技能並列清單 → 建置 → 面板全 true → 交付報告（附已學技能清單與面板證據）。
