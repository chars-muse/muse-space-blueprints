# 05 症狀修補手冊

出問題先對症狀編號修，不要整份重讀。

## 症狀 1：所在地全是未分享

原因：用了 Threads 的 user-profile country（永遠空）。修法：所在地改用 Instagram 連接器 user-profile 查 country；舊資料用 updatebatchfeatures 逐批回填（country/current_city）。

## 症狀 2：同一帳號在單一批次看所在地變回未分享

原因：單批檢視時所在地欄位被批次快照覆蓋。修法：所在地以帳號主檔為準，批次檢視讀主檔值；回填後重讀驗證。

## 症狀 3：CN 小寫不算中國／舊中國標記蓋過已回填所在地

修法：國家比對正規化（大小寫、China/中国/中國/cn 統一）；回填值優先於舊標記。

## 症狀 4：時間差 8 小時

原因：UTC 與本地時間混用。修法：顯示一律轉使用者時區（Asia/Taipei 格式 YYYY-MM-DD HH:mm），存儲用 UTC、顯示轉換。

## 症狀 5：帳號名大小寫或 @ 前綴被當兩個人

修法：username 正規化（小寫、去 @）後比對去重複；重疊計算用正規化名。

## 症狀 6：留言連結不合格留下空批次／同一請求重複排隊

修法：savescan 前驗證留言連結格式，不合格整批不寫入；requestscan 同 input 已有 pending 直接回既有 id。

## 症狀 7：彈窗頂部數據列被切掉

原因：固定頂部列蓋住捲動內容第一行。修法：捲動區加 padding-top 等於固定列高度；開啟時截圖驗證粉絲數/所在地/貼文/留言總數完整露出。

## 症狀 8：滑到底返回還要滑上去

修法：所有子頁返回列 sticky 固定頂部（半透明＋模糊），內容從下方捲過。

## 症狀 9：決定按鈕按了沒反應或很慢

修法：樂觀更新（按下即時亮起、背景儲存、失敗回滾）；後端 setdecision 冪等，重送不重複。

## 症狀 10：派工／排程一直跳授權確認（逐人抓基本資料連跳批准卡）

原因：派工路徑沒有帶常設許可——空間 capability manifest 未宣告 threads 的 content.read＋interactions.read／instagram 的 content.read，或批准未持久綁定、seedcheck spawnTask 的 worker 沒繼承許可，逐人查詢就逐人跳卡（手動路徑不跳、派工路徑連跳即此症）。修法：先停下派工、保留已抓進度（已完成者做記號，續跑跳過不重抓）；在空間 capability manifest 宣告 threads 的 content.read＋interactions.read 與 instagram 的 content.read，請使用者批准一次並持久綁定本空間派工路徑；seedcheck 派工訊息明寫授權範圍（threads content.read＋interactions.read／instagram content.read、逐人基本資料與 profile-threads／profile-replies activity 抽樣）與「仍跳批准卡立即停下保留進度回報」處置，worker 繼承同一許可逐人抓基本資料不跳卡；getseedstatus 回傳 dispatch_permission_note 與 declared_capabilities 供讀回核對。不要用臨時 exec 批次硬跑、不要連續觸發批准卡、不要繞過許可。驗證：面板第 52 項探針讀回兩欄位與 manifest 一致，實派一輪逐人抓取零批准卡，續跑跳過已完成者。

## 症狀 11：429 被限流

修法：立即停止本輪、記錄時間、下一輪再試；間隔維持 8–15 秒、平行 ≤2，不要加速重試。

## 症狀 12：清單一次載入太卡

修法：後端分頁每頁 50 筆（首屏一頁）、篩選搜尋在後端、總數用聚合查詢；listaccounts 列只回顯示欄位（每頁約 24KB）、明細點開才抓；清單 DOM 上限 150 列＋顯示更多；量首屏請求數/傳輸量/API 大小/可見時間附修前修後數字。

## 症狀 13：每次開 app 都卡、開完幾十秒又卡一次

原因：失效鏈——開 app 探測寫入推進 data_version，輪詢 invalidate 全部查詢，計分快取同時失效，全量重算全部帳號與成對邊計分。修法：探測寫入不推進 data_version（驗證探測前後版本相同）；計分結果以 score_version 為鍵持久化快照存 DB、seedcheck 預算，決定即時疊加不失效計分；首屏只抓 getoverview 1 支、其他進頁才抓；輪詢 60 秒、頁面不可見暫停、probe 延後 idle。修前修後參考：冷開 5.8s→2.8–3.5s、首屏請求 5→1 支。

## 症狀 14：重新進入慢、每次開 app 卡好幾秒才出數字

原因：冷啟動解析整包計分快照（可達數 MB，實測約 8.57MB）才畫總覽；或寫入後快取過期，下次開啟同步全量重算擋首屏；或預算只靠 5 分鐘 seedcheck，寫入後長時間處於過期狀態。修法三項一起做：(1) 總覽小快取——另存約 156KB（約快照 1.8%）的總覽聚合小快取，冷啟動 getoverview 只讀小快取＋即時疊加決定/已處理/請求/設定，不解析整包快照。(2) 前端存上次總覽——重新進入先畫舊數字標「上次數字，更新中…」，背景抓新版換上，不冒充即時。(3) 寫入後自動預算——回填/掃描/edges/刪批次/計分設定寫入後自動排背景預算快照＋刷新小快取，不等 seedcheck；快取過期先回舊數字標 stale「數字更新中…」背景重算，不擋首屏。修前修後參考：冷啟動 3.46s→1.10s、手機 settle 3.72s→2.38s、probe 重載 settle 0.11s、手機重新進入改善約 10 秒；修復前後核對批次/列數/唯一帳號數，資料不得刪（實測 69 批／5,266 列／唯一 4,908 不變）。

## 症狀 15：請求卡 scanning 整天不結案

原因：資料已入庫但 worker 漏呼叫 updatescanrequest 標 done，重派只認 pending／searching／confirmed，scanning 永遠不被重派或結案，總覽一直顯示待掃。修法：先查批次是否已入庫，已入庫人工核對後標 done 不重掃；seedcheck 每輪回收逾時 scanning（updated_at 超過 max(2 小時, scan_interval_hours) 退回 pending、備註附逾時字樣，下一輪 retry 重派），未逾時不動避免與執行中 worker 重複派工。驗證：逾時探針退回 pending、未逾時仍 scanning。

## 症狀 16：pending 已派工但 worker 未啟動、卡死不掃

原因：派工 spawnTask 只建立 agent 列、任務訊息未送達，worker 從未啟動，請求停在 pending／searching／confirmed 卻已被標記派工；seedcheck 舊邏輯以「已派工」每輪跳過，要等 2 小時逾時才處理。修法：seedcheck stale dispatch 重派——已派工逾 30 分鐘、狀態仍 pending／searching／confirmed、且派工 fingerprint 未變者，判定原 worker 未啟動，當輪立即重派（last_dispatch_note 註明 stale 重派），不等 2 小時；已派工未滿 30 分鐘不重派，避免與正在啟動的 worker 重複派工；baseline 派工不走 stale 路徑；scanning 維持逾時回收（max(2 小時, scan_interval_hours) 退回 pending、下一輪 retry），不要把 scanning 也套 30 分鐘重派。派工 prompt 第一步先查請求狀態：仍待處理立即標 scanning 再掃，已 scanning／done 跳過，防原 worker 遲到啟動雙跑。驗證：probebackdatescanrequest 回溯探針派工 31 分鐘應判 stale 重派、5 分鐘不派，讀回 status 與 dispatched_minutes_ago，驗證後探針刪除無殘留（面板第 51 項）。

## 症狀 17：冷卻中請求被 seedcheck 重複派工叫醒

原因：冷卻只寫在請求備註文字，seedcheck 派工判定不讀備註，stale dispatch／retry／new 路徑照樣派工，worker 只占位不抓取就結束，每輪白燒算力。修法：請求加結構化欄位 cooldown_until（updatescanrequest 寫入／清除），seedcheck 派工前逐筆檢查，未到期一律不派（new／retry／stale／scanning 回收後重派全擋），只有冷卻中請求時回 no_new 靜默結束並回傳 cooldown_blocked；到期派工一次且 dispatched_at 更新重起 stale 計時，不連續補派；無冷卻標記的死 worker stale 重派維持不放寬；派工 prompt 明寫 worker 先查 cooldown_until、未到期直接結束。驗證：探針三情境（冷卻中派工回溯 31 分鐘 dry_run 不派且 cooldown_blocked 含該筆／冷卻到期 dry_run 派工／無冷卻 stale dry_run 重派），探針刪除無殘留。

## 症狀 18：逐筆冷卻擋不住、manual 請求逐筆派工叫醒 AI 燒算力

原因：429 是帳號級限流，但冷卻只逐筆寫在碰到的那筆 cooldown_until；其他 manual 請求沒有冷卻標記，seedcheck 下一輪照樣逐筆派工叫醒 worker，worker 只碰 429 占位結束，直到每一筆都寫上冷卻才停；冷卻到期若全部同時派工，同樣一輪燒多次。修法：全域冷卻閘門——seedcheck 派工前先算 global_cooldown_until（未結案請求未到期 cooldown_until 最大值，或全域 rate_limited 未解除時間），未到期不派工任何 manual 請求、不叫醒 AI，回 no_new 並以 cooldown_blocked 明列全部被擋請求；到期只放行探測 1 筆（最早建立待掃請求），其餘列 probe_pending 繼續擋，探測成功才解除閘門逐步放行，探測再碰 429 延長全域冷卻全部停；閘門在派工前擋，worker 醒來查冷卻只作雙保險。能轉後端分段掃描的 manual 請求優先轉 backend（不雙路掃描、不丟已抓進度），轉不了明說原因。驗證：探針 3 筆（一筆冷卻未到期）dry_run 全不派且 cooldown_blocked 明列 3 筆；冷卻改到期 dry_run 只放探測 1 筆；模擬探測再 429 下一輪全擋；探測成功後依上限逐步放行；驗證不實際抓取，探針刪除無殘留。
