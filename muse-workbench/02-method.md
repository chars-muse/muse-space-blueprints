# 02 製作方法、資料模型與量測方法

## 製作方法總覽

全端空間（前端 React＋後端 actions＋SQLite 儲存）。四文字頁籤（回報／排程／算力／監控）＋頁籤外盾牌自檢鈕與完成度抽屜共用一份資料：回報紀錄、排程清單、排程控制請求、算力取樣、排程成本、派工監控狀態、完成度面板證據、藍圖指紋登記。所有數字由後端 actions 計算後回傳，前端只呈現不重算（避免前後端口徑漂移）；前端僅做顯示格式化（單位換算、千分位）。

建置順序：第 0 步技能版本檢查——查技能庫所需技能（impeccable、list-virtualization、chat-card-reporting）最新指紋，與藍圖記載對照（impeccable `b6aba12d`，2026-12-21）；指紋不同先讀新版技能差異並套用新規則，不得用舊版技能規則建置，完成回報附技能指紋對照（藍圖記載 vs 實際使用）。其後：先建資料模型與 actions → 回報頁 → 排程頁 → 算力頁（雙水池→走勢→構成→量測摘要→排行榜）→ 頂部列（四文字頁籤＋頁籤外盾牌自檢鈕燈號）與完成度抽屜（面板＋證據登錄＋指紋登記）→ 監控頁＋monitor actions＋本地 watchdog（monitor.db／watch_rules.yaml／巡檢 hook）→ 註冊排程工作 → 逐項量測登錄、面板全綠交付。

## 資料模型

- **reports**：id、title、summary、category（問卷定版的分類白名單）、status（done 等狀態值）、completed_at（epoch）、created_at、updated_at。依完成時間由新到舊列出。
- **schedules**：id（排程 job id）、title、description（中文一句說明）、schedule_key（5 欄 cron 表達式，Asia/Taipei）、enabled（bool）、owner（所屬分類鍵）、kind（`once` 一次性／`recurring` 週期性）。整批取代寫入（setschedules），停用的排程 enabled=false 一併存。
- **schedule_requests**：id、schedule_id、op（pause／resume／stop）、status（pending／done）、created_at、done_at。
- **quota_samples**：ts（epoch 秒，量測窗終點）、extra_tokens_yi（額外符元剩餘，億）、free_pct（免費額度已用百分比，整數）、extra_used_pct、free_reset_ts、total_tokens（量測窗全部原始詞元，含對話）、input_tokens／output_tokens（窗內輸入／輸出總量；能拆快取重讀與新輸入時另帶 cached_input_tokens／new_input_tokens）、weighted_quota（依三元權重口徑算出的計價額度，見量測法第 4 點）、quota_model_version（口徑版本，如 v1.0；舊資料缺此欄＝舊口徑、只標版本不假裝能拆）、window_start_ts（窗起點，省略＝上一筆取樣 ts）、schedule_tokens（窗內排程分類 token）、system_tokens（窗內系統背景分類 token）、jobs（JSON：[{id,count,seconds,tokens}]）。同 ts 重送覆蓋（冪等）。
- **costs**：整批取代的排程成本量測（每排程：id、title、owner、執行次數、總秒數、token 總量、量測窗起訖）。已刪除的排程不在 costs 內、也不進排行榜。
- **meta**：blueprint_fingerprint（後端登記的藍圖指紋）、free_pool_total_yi（免費池總額常數，預設 1）、free_pool_calibrated（bool，定版後 true）、prewindow_baseline_yi（量測窗前推估基準，見下）、quota_model_version／quota_model_weights（現行口徑版本與三元權重、監控三檔，重校升版時更新並記錄日期）。
- **blueprint_meta**：單列（id=1）：fingerprint（後端登記的藍圖指紋，8 碼小寫十六進位）、updated_at。前端 expected-fingerprint 常數須與此值一致，藍圖同步時兩處一起更新。
- **monitor_status**：派工監控狀態，整批取代寫入（setmonitorstatus）：checked_at（最後巡檢時間 epoch）、tasks（JSON 陣列，每支：id、title、owner 工作地點鍵、status（ok 上班中／anomaly 出包／uninstrumented 待上班，另 workers[] 逐隻值班員／工人含 role、功能說明、狀態、共用／兼職標記）、last_seen_at 最後回報時間、anomalies[{rule 規則鍵、detail 白話原因、since 異常起始、fingerprint 去重指紋}]）。總覽計數（上班中／出包／待上班／休假，去重人數）不存推送端數字，讀取時由後端依 tasks 重算。
- **panel_evidence**：完成度面板證據登錄，一列一項：item_key（主鍵，小寫英數與連字號）、fingerprint（證據綁定的藍圖指紋）、summary（面板顯示的證據摘要）、detail（選填長紀錄：截圖路徑、SHA-256、量測值）、registered_at。證據綁指紋：指紋變動後舊指紋列讀回為失效，面板判該項 false 直到以新指紋重登錄；缺列＝缺證據＝false。

## Actions 清單

| action | 用途 | 參數要點 |
|---|---|---|
| addreport | 新增完成事項回報 | title、summary、category（白名單）、completed_at 可選、compute 可選{raw_tokens,estimated,method}（使用算力結算） |
| updatereport | 修改既有回報 | id＋要改的欄位 |
| deletereport | 刪除一筆回報 | id |
| listreports | 列出全部回報 | 依完成時間新→舊 |
| setschedules | 整批推送排程清單 | schedules:[{id,title,description,schedule_key,enabled,owner,kind}]；**kind 必帶**（once／recurring），漏帶一次性會被誤顯示，後端缺 kind 時拒收或預設 recurring 並回警告；**推送範圍**＝使用者全部排程＋heartbeat 一筆（runtime 系統排程、每 30 分鐘，owner=system、顯示「心跳檢查」，由 runtime 提供不需建立、漏帶＝清單不完整）；feed-pulse 等系統內部排程不逐筆列入（成本由構成卡系統背景類涵蓋） |
| listschedules | 列出排程與更新時間 | — |
| schedulerequest | 記下一筆排程控制請求 | {id, op: pause\|resume\|stop} |
| listschedulerequests | 列待處理請求 | 只回 pending |
| markschedulerequestdone | 標記請求已處理 | {id} |
| quota_addsample | 寫入一筆算力取樣 | 見 quota_samples 欄位；同 ts 覆蓋 |
| quota_setcategories | 寫入十類分類快照 | measured_at（台北 ISO）、ranges{today,week,all:{total_tokens,total_calls,categories[{key,tokens,calls,detail}]}}；整批取代只存最新、total 以十類加總為準、帶 detail 類以 detail 加總為準、寫入讀回驗證 |
| setscheduledaily | 寫入每日排程消耗歷史（排程頁過去 7 天長條圖，點柱選日看逐支明細） | days:[{date（台北 YYYY-MM-DD，已結束日）, raw_tokens, runs, detail:[{id,title,raw_tokens,runs}]}]；runs 三路同口徑：cron job_runs 完成時間、hook root agent 建立時間抽 hook_id、seedcheck spawnTask 派工計數（與排行榜同源），只計 job_runs 會讓 hook 支執行 0 次單次平均消失、禁止；逐支明細加總須與該日總額對帳（後端強制相等）；title 帶排程中文名（中文標題／說明），不得帶英文 id——明細列表顯示中文排程名、不顯示英文排程 id，title 空或等於 id 時後端以排程清單中文名對照補上，中文名缺失時才退回 id；整批取代近 7 個已結束日、今日不收（後端拒收或忽略今日與未來日期）；缺日不編造——量不到的日子不送、不補 0；寫入後讀回驗證 |
| quota_setdailycategories | 寫入每日十類歷史（額度用在哪裡每日詳細，逐日覆寫） | days:[{date（台北 YYYY-MM-DD，已結束日）, total_tokens, total_calls, categories:[{key,tokens,calls,detail?}]}]；整批取代近 7 個已結束日、今日不收；十類加總＝該日 total（後端以十類加總為準校正）；缺日不編造；寫入後讀回驗證；圖表（點柱選日）只顯示過去 7 天（昨天往前，不含今日），今日即時值走 quota_setcategories 快照與下方十類清單，今日不用推、推了也不顯示；action 描述須照此寫「圖表（點柱選日）」，不得再寫日期膠囊 |
| quota_getdashboard | 算力儀表彙總（含 categories 十類快照） | 回 status／samples／measurement／pools／composition／costs 彙總（見下） |
| setcosts | 整批推送排程成本量測 | 每排程 token 總量、次數、秒數與量測窗 |
| getBlueprintMeta | 讀回後端登記的藍圖指紋 | 回 blueprint_fingerprint 與 updated_at，供三處比對 |
| setBlueprintFingerprint | 登記藍圖指紋到後端 meta | fingerprint（8 碼小寫十六進位）；藍圖同步時與前端 expected-fingerprint 常數一起更新，兩處必須一致 |
| registerPanelEvidence | 登錄完成度面板證據 | {fingerprint, entries:[{item_key, summary, detail?}]}；同 item_key 覆寫（upsert）；寫入後回傳自資料庫讀回的列（registered），呼叫端以回讀確認寫入，不以本地狀態為準 |
| listPanelEvidence | 讀回全部已登錄證據與後端指紋 | 回 {blueprint_fingerprint, evidence:[{item_key, fingerprint, summary, detail, registered_at}]}；面板以此判定證據項（缺列或指紋不符＝false） |
| deletePanelEvidence | 刪除一筆面板證據 | {item_key}；刪後該項回到缺證據 false |
| setmonitorstatus | 整批推送派工監控狀態（watchdog 異常／恢復時由助理推送） | {checked_at, tasks:[{id,title,owner,status,last_seen_at,anomalies:[{rule,detail,since,fingerprint}]}]}；**每支必帶 owner**，缺 owner 拒收或歸「未歸屬」並回警告（owner 為工作地點鍵，介面顯示工作地點）；總覽計數後端依 tasks 重算、不信任推送端計數（推送端帶計數也忽略）；整批取代；寫入後回傳自資料庫讀回的完整狀態（tasks＋重算計數＋checked_at），呼叫端以讀回逐支核對才算推送成功 |
| getmonitorstatus | 讀回派工監控狀態 | 回 {checked_at, counts:{ok,anomaly,uninstrumented}（後端重算）, tasks:[{id,title,owner,status,last_seen_at,anomalies}]}；監控頁總覽、狀態四格、任務清單、「監控」頁籤紅點徽章（counts.anomaly>0 才顯示）同一來源 |

quota_getdashboard 回傳至少含：status{extra_tokens_yi, extra_used_pct, free_pct, free_reset_ts, sample_count, first_sample_ts, last_sample_ts, total_drop_yi}、samples[{ts,extra_tokens_yi,free_pct}] 時間序、measurement{window_start_ts, window_end_ts, measured_hours, total_tokens_per_day, schedule_tokens_per_day, non_schedule_tokens_per_day, input_tokens, output_tokens, weighted_quota, quota_model_version, coefficient_yi_per_100m_raw（改義：監控中檔混合係數換算值，不再是逐輪推估校準係數）}、pools{free_total_yi, free_used_pct, free_remaining_yi, free_calibrated, extra_remaining_yi, extra_total_yi_approx, extra_used_pct, week_total_yi, week_free_yi, week_extra_yi, today_yi, today_official_jump_yi}、composition{today_total_yi, schedule_yi, system_yi, chat_yi, paid_by}、daily_drops[{date, drop_yi}]、costs（排行榜彙總）。

## 完成度面板證據登錄（證據綁指紋）

面板 42 項分三類：即時量測項（以目前資料與畫面實測）、證據登錄項（空間內無法即時量測的截圖、沙箱讀回測試、SHA 紀錄，由建置者驗證後登錄）、混合項（兩邊都要過）。證據登錄規則：

1. **綁指紋**：每列證據帶登錄時的藍圖指紋。面板以 `listPanelEvidence` 讀回判定：缺列＝false；列的 fingerprint ≠ 目前指紋（前端 expected-fingerprint 常數）＝失效 false，面板顯示「證據綁定舊指紋，須重登錄」。指紋變動（藍圖同步）後，全部證據列須以新指紋重登錄，內容沿用既有摘要與截圖路徑，但 detail 內的雜湊須與檔案實際值重新核對。
2. **寫入回讀**：`registerPanelEvidence` 以 item_key upsert，寫入後回傳自資料庫讀回的列；登錄者核對回讀列數與內容才算登錄成功。`deletePanelEvidence` 刪列後該項回到缺證據 false。
3. **指紋三處一致**：後端 `blueprint_meta`（`setBlueprintFingerprint` 登記、`getBlueprintMeta` 讀回）、前端 expected-fingerprint 常數、藍圖指紋，三處在每次藍圖同步時一起更新；面板 #29 以三處比對判定。
4. **截圖存證核對**：證據 detail 記錄截圖路徑與 SHA-256（前 16 碼以上）；登錄前以檔案實際雜湊核對，雜湊不符（例如截圖重截後未更新登錄）視為證據鏈瑕疵，須以正確雜湊重登錄。
5. **燈號與膠囊同源**：頂部列盾牌自檢鈕燈號（只留圖示、無「完整度」文字）（全綠／琥珀）與抽屜膠囊完成數讀同一份量測結果，量測在空間開啟時即執行（不等抽屜打開）；證據重登錄或指紋同步後，燈號狀態須與膠囊完成數一致，不一致視為量測來源分歧、判面板 #1 false。入口改版（頁籤或抽屜型態變更）時，#1、#28 與 delivery-panel-screenshot 三項證據須改用改版後新截圖重登錄，不得沿用舊入口截圖。

## 派工監控：後端狀態與本地 watchdog

監控分工：本地 watchdog 負責判定（便宜、不用算力），空間只負責呈現（監控頁＋「監控」頁籤紅點），助理只在異常時被喚醒處理。

- **埋點三路（monitor.db）**：本地 SQLite，watchdog 巡檢時增量彙整三路埋點寫入埋點表——(1) hook logs（觸發前檢查輪數、結果筆數、錯誤、喚醒）；(2) cron job_runs（排程執行紀錄，今日喚醒統一以此為來源，排程頁與監控頁同數、每日台北 00:00 重置）；(3) run_worker 外殼 exit 99（工人執行失敗）。以 log 位置／log id 浮水印去重，重跑巡檢不重複計。任務清單來源＝監控快照（79 個工作地點，排程＋觸發器 kind 動態計）；排程清單獨有一次性排程不併入監控。值班員次數依檢查輪數、工人次數依喚醒數，role 逐列判定（同一位可兼職）。
- **規則檔（watch_rules.yaml）**：每任務一筆，owner（工作地點鍵，與監控頁工作地點膠囊同一鍵）＋4 個數字：`period_sec`（預期週期秒數）、`zero_streak_limit`（靜默歸零連續 0 筆門檻）、`wake_per_hour_limit`（每小時喚醒上限）、`error_streak_limit`（連續報錯門檻，預設 3）。數字依任務性質逐支設定，不用全域一刀切；改規則檔即生效、下輪巡檢套用。
- **四規則判定**：(1) 排程失聯——距上次成功回報 > period_sec×2.5；(2) 靜默歸零——最近連續 zero_streak_limit 次執行結果皆 0 筆（任務有跑但沒產出）；(3) 喚醒暴走——近 1 小時喚醒次數 > wake_per_hour_limit，命中即建立 pause 旗標檔（路徑寫入異常 detail），受監控任務啟動時先查旗標、存在就跳過本次執行並記錄，人工確認排除後清除旗標才恢復——不直接停用或刪除排程，避免誤殺；(4) 連續報錯——連續錯誤次數 ≥ error_streak_limit（預設 3），中間有一次成功即歸零重計。
- **巡檢 hook（每 15 分鐘）**：本地腳本吃 logs→更新 monitor.db→四規則判定→與上輪異常集合比對。全部上班中：靜默結束、不喚醒助理（0 算力），只更新本地狀態檔。出現新異常：喚醒助理，助理推 `setmonitorstatus`（整批狀態、每支帶 owner、推送後讀回逐支核對計數重算才算成功）＋發異常卡（任務、owner、命中規則、白話原因、pause 旗標路徑如有）。同異常 fingerprint（任務 id＋規則＋異常起始時間雜湊）未恢復前不重發卡、不重複喚醒；異常恢復時喚醒一次推恢復狀態（紅點熄滅）並清除 fingerprint，之後再犯視為新異常再發。
- **呈現同源**：監控頁副標題合計、狀態四格、任務清單、「監控」頁籤紅點徽章全讀 `getmonitorstatus` 同一份後端重算結果；前端不自行由清單重算計數（避免與後端口徑漂移），篩選只影響清單與底部統計、不影響總覽四格。

## 直接 token 量測法（排程成本與構成的唯一口徑）

不用估計、不用迴歸，直接讀平台的 token 紀錄：

1. **資料源**：`muse.db` 的 `agent.agent_message_token_usage`（agent_id、input/output tokens、created_at epoch）。`agent.token_usage` 為空表、不要用。排程歸屬：`scheduler.job_runs.worker_agent_id` 對應排程執行，再展開其後代 agent（descendants）的 token 用量。
2. **completion-time attribution**：token 歸屬以排程執行「完成時間」落在取樣窗內為準（不是開始時間），jobs[] 記該窗內每排程的執行次數、總秒數、token 總量。jobs[] 與 setcosts 只含使用者排程（排程清單中的 cron 排程）：系統背景（feed_pulse、self_improvement_job、space_task、private_copy 等）的執行紀錄不寫入 jobs[]，只計入 system_tokens 與構成卡的系統背景類；排行榜資料源只取排程成本（setcosts），系統背景不進排行榜、不佔名次。
3. **三類分類**：排程（排程執行及其後代）；系統背景（`agent.agents.agent_type` ∈ {self_improvement_job, feed_pulse, space_task, private_copy}）；主副聊天室與手動工作＝總量減前兩類（殘差閉合，不另存）。三類加總必須等於 total_tokens，對帳差額顯示在量測摘要。
4. **三元權重口徑 v1.0（2027-01-01 定版，取代舊單一校準係數）**：三元權重算力口徑 v1.0（2027-01-01 定版）：計價額度＝快取重讀×0.03＋新輸入×0.30＋輸出×1.00；資料源只有 input／output 總量（拆不出快取重讀與新輸入）時用簡化公式計價額度＝Input×0.050＋Output×1.00；只有原始詞元總量的歷史資料只標口徑版本、不假裝能拆成三元。監控三檔混合係數（原始詞元→計價額度的混合換算）：0.035 低檔（樂觀下限）、0.052 中檔（日常監控主數字、以及只有總量時換算）、0.090 高檔（保守上限與預警）。舊單一係數（窗內官方下降÷窗內全部原始詞元逐輪推估）會隨輸入組成漂移、逐輪推估無交集，廢止，不得再用它推免費池總額或當結算係數。權重不是唯一解、必須重校：每週免費重置時對齊一次；額外池累計下降達 10–15 億時做一次結算重校（重校權重與免費池常數）；每次重校升口徑版本（v1.0 起）並記錄日期與新權重，舊資料保留原口徑版本標示不回寫假裝。免費池常數各帳號依既有自校準流程量測（藍圖不寫任何人的常數值）；目標（如 7 天排程算力佔免費池 1/3 以下）一律以自校準常數重算，不寫死數值。 量測 SQL 須同時輸出 input／output 總量（能拆快取重讀／新輸入就拆）；payload 加 `input_tokens`、`output_tokens`、`weighted_quota`、`quota_model_version`，`coefficient`／`coefficient_yi_per_100m_*` 改義為監控中檔混合係數換算值。官方額度下降只作重校對齊的對照，不再逐輪反推單一係數。
5. **加贈扣除**：額外池餘額上升（加贈）不計入消耗。累計消耗＝（首筆餘額－末筆餘額）＋窗內加贈總額；走勢圖標記加贈點與金額。每日下降把消耗歸到取樣當天（Asia/Taipei），加贈當天不產生負下降。
6. **量測窗前推估基準**：若本週免費重置時間早於第一筆取樣，重置到取樣起點之間的消耗用三元權重口徑推估（該區間 input／output 依簡化公式、只有原始詞元總量時用監控中檔 0.052 換算並標口徑版本），存為 prewindow_baseline_yi 併入本週總消耗；量測滿一週後基準自動歸零（條件式套用：基準只在「重置時間 < 首筆取樣」時生效）。畫面註明「含重置後、量測窗前推估 X 億」。
7. **免費池自校準（流程保留、換算改三元權重口徑）**：免費週總額＝校準窗計價額度（weighted_quota，三元權重或簡化公式）÷ free_pct 上升百分比 × 100。free_pct 是整數，跳動幾 % 後估計才穩；定版條件＝重置後 free_pct 再次達 100%（整週量測）或使用者指定結算日。定版後改 meta 的 free_pool_total_yi 並設 free_pool_calibrated=true，畫面移除「約估（測量中）」標示。重置後不必等定版：每週重置後取樣（排程整合第 3 項）即以重置後計價額度÷已用百分比推估總量，直接填入/修改 free_pool_total_yi 並標推估區間與口徑版本，逐週重算收斂（每週重置對齊一次，見第 4 點重校規則），定版條件成立才設 calibrated。常數各帳號自校準、藍圖不寫任何人的常數值；目標（如 7 天排程算力佔免費池 1/3 以下）以自校準常數重算、不寫死數值。

## 雙水池計算（扣款順序寫死）

- 每週免費池優先消耗，扣完才動額外池。本週總消耗＝量測窗內消耗＋量測窗前推估基準；本週免費支付＝min（本週總消耗， 免費總額）；本週額外動用＝本週總消耗－本週免費支付。
- 今日消耗＝今日三類計價額度（weighted_quota，三元權重／簡化公式；只有原始詞元總量時用監控中檔 0.052 換算並標口徑版本），與今日算力構成卡共用同一數字。官方池以億為最小跳動單位：今日官方跳字 <1 億時，今日消耗小字註「三元權重口徑值 · 官方池未滿 1 億尚未跳字」；跳字 ≥1 億時改註已跳字金額。
- 構成卡支付拆分：今日免費池未用完時，今日消耗先扣免費剩餘、不足部分由額外池支付，文案如「今日 X 萬額度全由額外池支付」或「免費支付 A 萬＋額外支付 B 萬」，依 pools 拆分動態生成。
- 日均安全線（定版後啟用）：安全線＝免費剩餘 ÷ 距重置天數；今日消耗超過安全線時顯示超支預警與預計用完日。充裕與超支兩分支都要實測（重置後第一週驗證）。

## 排程整合（三個排程工作，皆為必要排程）

1. **算力取樣（每 12 小時（預設；設定可選 1／3／6／12／24 小時））**：讀官方額度狀態（extra_tokens_yi、free_pct、extra_used_pct、free_reset_ts）＋直接 token 量測（上一筆取樣至現在）——量測窗拉長到 6 小時一起算，窗內每小時級排程的全部執行都落在窗內逐支歸屬，不需要量測頻率跟上被量測排程的頻率；結算看窗內 input／output 總量套三元權重口徑（官方下降只作重校對齊對照、不逐輪反推單一係數），準確度不變，間隔拉長是為了省取樣本身的消耗（量測者也要被量測、也要省）。推 quota_addsample、setcosts 與 quota_setcategories（十類三區間：今天台北 00:00 起、本週週一 00:00 起、全部），並於每輪推送每日圖表歷史 setscheduledaily＋quota_setdailycategories（近 7 個已結束日：昨天往前 7 天、台北日期切分，今日不進圖表也不推送；逐日以實測 SQL 歸屬——排程逐支同排程成本口徑（spawn_metadata.scheduler_cron_job_id 全部階段）、十類同十類歸屬順序，token 以用量列時間歸日；缺日不編造，量不到的日子不送、不補 0）。寫入後讀回 quota_getdashboard 驗證 ts 與筆數，並讀回每日歷史驗證日期清單只含已結束日。失敗只通知一次、不反覆重試。
2. **排程請求處理（每小時）**：呼叫 listschedulerequests；逐筆執行（pause→停用、resume→啟用、stop→移除），執行後 markschedulerequestdone，再以 setschedules 整批推送最新清單（kind 必帶、中文 description 沿用、新排程補一句中文說明、停用的一併推 enabled=false）。沒請求就跳過。
3. **免費額度重置後取樣（必要排程，約 7 天一次）**：免費額度重置時間後約 5 分鐘的一次性取樣排程。理由：常規取樣間隔拉長省算力（預設 12 小時），但重置剛發生、下一輪常規取樣還沒到時，雙水池會繼續顯示重置前的「免費已用完」舊值，使用者會誤以為額度沒重置。做法：建置者先用官方額度狀態量自己帳號的重置時間（free_reset_ts），在重置後約 5 分鐘排一次性取樣（只讀官方額度狀態＋推 quota_addsample 更新雙水池，不跑完整量測，算力很少）；跑完依這次量到的實際重置時間推算下一次（約 7 天後），自己排下一個一次性取樣延續，不靠使用者記。若跑的時候發現還沒重置（免費仍接近用滿），照實記錄、依量到的重置時間重排，不編數字。此排程也進排程清單（一次性 kind 必帶、顯示實際日期）。取樣完就要修改數字——這是本排程的固定收尾步驟，不可只取樣不改數字：重置後取樣完成→立刻算免費額度總量→直接修改算力頁免費池常數（填入新推估值與區間），不等結算才填。步驟：(a) 查重置時刻到取樣時刻的全部原始詞元（agent_message_token_usage 直接量測）；(b) 換算用現行三元權重口徑（版本與權重讀 meta，簡化公式或監控中檔依資料粒度，見量測法第 4 點）；(c) 推估免費週總額＝重置後計價額度（weighted_quota）÷已用百分比（free_pct/100）；(d) 直接填入/修改算力頁免費池常數（meta free_pool_total_yi），畫面標「推估值」、口徑版本與誤差區間（free_pct 整數±0.5%、額外池整億讀數、監控三檔低／高檔換算差三項合成區間），不寫成定版；(e) 每週重置重跑本流程重算、常數隨之收斂，free_pct 再次達 100% 或使用者指定結算日才定版（free_pool_calibrated=true、移除推估標示）。唯一例外：已用百分比太小（<5%）時誤差過大，該輪只更新雙水池、常數等百分比累積後的下一輪取樣再改，並在回報註明未改原因；其餘每輪取樣都必須完成改數字才算跑完。常數一律建置者用自己帳號量測推估，禁止照抄任何範例總額。
4. 排程工作本身也要出現在排程清單裡（自我登記），成本排行榜包含取樣排程自身的消耗——量測者也要被量測。
5. 觸發間隔跟隨設定：觸發分鐘數＝min（工作間隔，檢查間隔>60 時取 60 否則檢查間隔）；使用者把間隔設 60 分鐘，觸發就 60 分鐘跑一次，禁止再疊一層固定短間隔（如 5 分鐘）輪詢閘門空轉檢查；設定變更後同步更新觸發間隔，並讀回排程定義確認 interval 與推導一致，不一致自動修正或警示。

## 數值抓取方法總表（2026-12-23 稽核補齊：每個數字都要有真值來源，禁止亂填）

| 數值 | 來源類型 | 抓取方法（照做可得真值） |
|---|---|---|
| 回報件數／今日件數／每日件數與每日總算力 | 後端聚合 | listreportspage 後端依台北日期聚合 reports 全表（非已載入批次）；每日總算力＝該日各筆計價額度加總（weighted_quota；只有原始詞元總量的舊紀錄用監控中檔 0.052 換算並標口徑版本），分類/搜尋篩選時同條件重算。前端不自行加總 |
| 回報原始詞元／明細組成 | 實測 SQL | 派工工作：代理樹量測（agent_message_token_usage 以 agent_ancestors 展開後代、依十類分組）；主聊天交錯工作：時間窗（上一筆完成→本筆完成）只計互動類依十類分組，標 estimated。addreport／updatereport 標題含裸寫獨立 8 碼藍圖編號（含 a–f 字母）時後端正規化為結尾（藍圖 xxxxxxxx）格式（已有同編號括號格式不重複加、不擋回報、回傳 warning）；addreport compute 必帶、breakdown 非空且加總＝raw_tokens，缺明細後端拒絕；量不到依補記判定標示（breakdown 為 null 且建立時間比完成時間晚超過 5 分鐘＝「補記未拆分」，其餘＝「舊紀錄未拆分」），禁止編成分 |
| 回報使用算力 | 換算 | 依三元權重口徑：能拆快取重讀／新輸入／輸出用 0.03／0.30／1.00，只有 input／output 總量用簡化公式 Input×0.050＋Output×1.00，只有原始詞元總量用監控中檔 0.052 換算並標口徑版本；結算 helper 的權重與口徑版本須與工作台現行版本同步、重校升版時一起更新 |
| 排程清單 | 排程系統讀回 | cron.list 讀全部排程（id/標題/說明/cron/enabled/kind）＋heartbeat 一筆，setschedules 整批推送；禁止手寫清單 |
| 排程成本排行榜 | 實測 SQL | 每排程＝歸屬該排程的全部階段代理樹 token，歸屬三路同口徑：spawn_metadata.scheduler_cron_job_id、hook 叫醒（event_hook_admission_v4 的 source_ref 抽 hook_id）、空間 seedcheck spawnTask（agent_type=space_task 且 space_task_inference_component=space_scheduled_agent_task、slug 對應 seed 排程者歸該 seed 排程）；typed 子代理歸各自大類。次數/秒數歸因：cron 以 job_runs 完成時間歸因；hook 以 root agent 建立時間計，setcosts today_runs、addsample jobs count 與排行榜同源只計這一路，不得再加 hooks/logs wake 筆數（同一批叫醒兩路都計會雙計灌水），hooks/logs 只作診斷對照。setcosts 整批推送，與十類排程工作加總對帳（兩邊歸屬必須同一套，任一邊漏一路都會對帳差一大截、面板 #35 判 false） |
| 算力十類 | 實測 SQL | agent_message_token_usage 依 agent_type／scheduler_cron_job_id／session 對應聊天室歸十類（歸屬順序見下），三區間（今天台北00:00／本週一00:00／全部）同 SQL 一次算，quota_setcategories 推送；十類加總＝全部，副聊天室 detail 依聊天室名分列 |
| 每日歷史（排程逐支／十類逐日） | 實測 SQL | 量測排程每輪取樣（每 12 小時（預設；設定可選 1／3／6／12／24 小時））以同一歸屬 SQL 逐日重算近 7 個已結束日（昨天往前、台北 00:00 切分、今日不進圖表），setscheduledaily＋quota_setdailycategories 整批推送；排程逐支口徑同排行榜、十類口徑同十類歸屬順序；缺日不編造（不送、不補 0），歷史回填同法以 SQL 補齊最近 7 個已結束日 |
| 官方額度（額外剩餘/免費%/重置時間） | 官方狀態工具 | subscription-status 技能的 status 查詢讀官方額度狀態，取樣排程每 12 小時（預設；設定可選 1／3／6／12／24 小時）讀一次寫 quota_addsample；讀不到就停下回報，禁止用範例值或猜測填 |
| 雙水池/今日/本週消耗 | 後端計算 | 依取樣序列＋三元權重計價額度（weighted_quota）＋扣款順序（免費優先）後端算（見雙水池計算節）；免費總額初始約估常數須標「約估（測量中）」與口徑版本，各帳號自校準定版後改常數、藍圖不寫常數值 |
| 量測摘要/監控係數 | 後端計算 | 量測窗 input／output／weighted_quota 與口徑版本；四宮格係數格顯示監控中檔（0.052 換算值）並註明三檔用途，低／高檔只作下限與預警；排程拆分依十類快照佔比套窗總量並註明來源與快照時刻 |
| 走勢/每日下降 | 取樣序列 | quota_samples 序列繪製，加贈（餘額上升）扣除不計消耗 |

十類歸屬順序（先命中先歸）：agent_type browser_*→瀏覽器任務；spaces_builder*/spaces_inspector→製作空間；self_improvement*→自我改進；feed_pulse→動態消息；private_copy→主動幫忙；space_task 且為空間 seedcheck spawnTask（space_task_inference_component=space_scheduled_agent_task、slug 對應 seed 排程）→排程工作（此例外必須排在 space_task→使用空間之前，漏掉會讓該 seed 排程用量進使用空間、與排行榜 schedule_total 對帳差一大截）；其餘 space_task→使用空間；其他有 agent_type→其他；null root 且 spawn_metadata 有 scheduler_cron_job_id 或 hook 叫醒標記（event_hook_admission_v4 source_ref）→排程工作（含全部階段）；session 對應最早聊天室→主聊天室；其他聊天室→副聊天室；其餘→其他。十類排程工作與排行榜逐支歸屬必須同一套三路歸屬（cron／hook／seedcheck），今日停用排程兩邊都算（排行榜標已停用、隔日移除），不得一邊算一邊不算。通用子代理歸根祖先類別。SQL 以 muse.db 執行，表：agent.agent_message_token_usage、agent.agents、agent.agent_ancestors、chat.chats、scheduler.job_runs；helper 腳本隨工作區維護並輸出上述 SQL，建置者須在自己工作區重建 helper（不得假設已存在）。

## 2026-12-27 排行榜口徑與清單推送（取代舊長時間窗平均）

- 排行榜三窗：每日今日至今實測、每週近 7 天÷7、單次近 7 天同窗；資格啟用中＋今日停用（隔日移除、不進分母）；計價統一三元權重口徑 v1.0（逐支帶 input_tokens／output_tokens／weighted_quota；只有原始詞元總量時用監控中檔 0.052 換算，`coefficient_yi_per_100m_tokens` 改義為監控中檔換算值）；榜底對帳榜內＋已排除＝排程工作同窗總量、差額明寫。
- quota_setleaderboard 快照：measured_at、quota_model_version、coefficient_yi_per_100m_tokens（監控中檔換算值）、today/week {jobs:[{id,raw_tokens,input_tokens,output_tokens,weighted_quota,runs}], excluded_raw_tokens, schedule_total_raw_tokens, all_total_raw_tokens}；空間端依 enabled／disabledSince 過濾，diff 必須 0。逐支歸屬含全部階段與 hook 叫醒歸屬。
- setschedules 整批取代：來源 cron＋hook 兩邊都讀（hook trigger:true），title／description 沿用現行卡片，推送後讀回確認 hook 卡都在。只讀 cron 會洗掉 hook 卡，屬缺陷。
