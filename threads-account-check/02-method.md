# 02 製作方法、資料模型與掃描方法

## 製作方法（順序）

1. 問完附檔 01 問卷，讀回確認。
2. 建資料模型與後端 actions（下節），先做 getscan/savescan 與計分函式，用探針批次驗證計分正確（建完探針資料刪除）。
3. 做主頁與主頁指標子頁、彈窗、標籤說明、評判準則、設定與完成度面板。
4. 助理端建立掃描排程工作（讀設定、掃 pending 請求），實跑一輪驗證。
5. 完成度面板逐項量測，false 項目在建置內修到全 true 才交付；附證據（截圖、量測數字）回報。

## 資料模型

- scan_batches：id、author、url、source（來源說明）、scanned_at、total。
- batch_accounts：batch_id、username（正規化：小寫、去 @ 前綴）、display_name、follower_count、following_count、post_count、bio、has_avatar、is_private、country、current_city、comments（同批留言數）、comment_text、comment_url、comment_ts、comment_likes、flags、feature_tags、account_year_band（2023／2024／2025／2026／unknown，Threads 加入年份）、account_year_evidence（證據文字）、original_count（原創串文總數，null＝發文還沒算完）、media_originals（原創串文中帶影音則數：media_type 為 IMAGE／CAROUSEL／VIDEO 者，null＝未量測）、original_estimated（達 200 上限以時間密度推估）、activity_evidence（原創計數證據）、liker_total／liker_accomplice／liker_checked（互動來源檢查：總讚、同夥讚、是否已查）、ig_post_count（IG 貼文數，null＝未量測）、ig_video_count（IG 影音／Reels 則數，null＝未量測；>0 觸發 IG 有發影音 -1）、ig_is_verified（IG 驗證帳號）、ig_is_private（IG 私人帳號）、ig_has_anonymous_profile_picture（IG 無頭像）、threads_is_private（Threads 私人帳號）、threads_has_anonymous_profile_picture（Threads 無頭像）、threads_is_verified（Threads 驗證帳號；驗證扣分以 IG 或 Threads 任一驗證判定）、reply_activity（回覆時間分布量測：sample_n 樣本數、max_gap_hours 最長空檔小時、interval_cv 間隔變異係數、evidence 證據文字；null＝未量測）。活動型態（純留言型／常自己發文／中間帶）由後端以 original_count ÷ post_count 與設定門檻 original_ratio_threshold（預設 25）推導，不另存型態欄位。進化訊號量測欄位（2026-12-22）：topic_pivot（內容主題突變 JSON：recent_n／recent_political／earlier_n／earlier_political／earlier_life／pivot_date／recent_per_week／earlier_per_week／evidence，未量測 null）、ai_avatar_suspect（三態 true／false／null）＋ai_avatar_evidence、user_id（字串存，號段聚集判定用）；reply_activity 擴充 hour_counts（24 格台北時間分布，舊量測無此欄＝未量測）；bio 深挖時保存、updatebatchfeatures 可回填。
- decisions：username、decisions（mute/restrict/block 陣列）、updated_at。
- handled_accounts：username、handled_at。
- scan_requests：id、input（連結或帳號）、status（pending/done/failed）、note、created_at、include_reposts_quotes（是否同時掃描轉發與引用者，預設 false；連結掃描頁勾選狀態記住上次選擇，存 app_settings，下次開啟維持）；關鍵字掃描欄位：type（post／account／keyword）、keyword、min_likes（爆文門檻，預設 1000、0＝不限熱度）、max_posts（抓取篇數 3 或 5，預設 3）、keyword_results（搜尋寫回貼文清單：author／likes／title／url）、comment_cap（個人資料深挖預算上限 300，2026-12-22 改：留言分頁全抓、comment_cap 只決定每篇先深挖人數）、關鍵字狀態 searching／awaiting_confirm／confirmed／cancelled。scan_batches 帶 keyword_request_id／keyword 歸屬關鍵字群組。
- app_settings：scan_schedule_enabled、scan_interval_hours、scan_max_batches、low_key_mode、connector_status、connector_checked_at、connector_note、connector_username（連接器帳號名，自動探測讀回）、blueprint_fingerprint、original_ratio_threshold（原創占比門檻，預設 25）、signal_points（難判定訊號計分十二項＋新一代進化型假帳號分組八項（2026-12-22 加進化六訊號 persona_location_mismatch／farming_pivot／ai_avatar_suspect／schedule_persona_conflict／id_segment_cluster／semantic_cluster 預設皆 0，設定頁獨立「新一代進化型假帳號」副分類、不在難判定區；同日外部審查七項加 rapid_growth 異常高速漲粉預設 2 可調 0–3、self_repeat 短時自我複讀預設 2 可調 0–2，另 media_offset_mode 群聚鎖定減分 zero 歸零預設／half 減半／full 照扣；batch_accounts 加 first_post_ts 首篇時間戳與 recent_comments 近期留言 JSON 供異常高速漲粉／號段年份補全／短時自我複讀判定，savescan／updatebatchfeatures 可回填）：fixed_reply 0、fixed_cooccurrence 2、fixed_partner 2、single_topic_reply 1、no_sleep_gap 2、accomplice_likes 1、zero_reply_interaction 1、template_group 2、template_comment 2、meta_ai_summon 1、local_tag_disguise 1 各 0／1／2、cross_post_sweep 3 為 0–3；0＝只掛標籤不計分）。

去重複：username 正規化後唯一；同一帳號多批出現＝重疊，appearances 逐批保留（作者、留言內容、留言連結、貼文連結、掃描時間、comment_ts 該則留言時間戳）。comment_edges：留言接話配對（from_username 回覆 to_username 的留言），savescan 帶入 comment_edges 陣列（每筆 from_username、to_username、comment_ts、comment_url），後端以正規化 username 存入並累計配對次數；雙方互回各 ≥3 次或單向 ≥3 次觸發「固定接話搭檔」標籤（只掛標籤不計分，signal_points.fixed_reply 預設 0；2026-12-21 抽查定案）。固定同夥出沒（同對帳號在 ≥3 個不同來源同時出現）與固定搭檔（同對帳號在 ≥2 個不同來源 group_key 的 comment_ts 時間差 ≤2 分鐘；同 group_key 拆批只算一次）由後端以 appearances 的來源與 comment_ts 推導，不另存欄位。難判定訊號分數（固定接話搭檔／固定同夥出沒／固定搭檔／話題單一／全天候無休／自己人互讚／留言沒人理／同模板帳號群／同模板留言／召喚 AI 洗版／本土標籤偽裝）由計分函式讀 app_settings.signal_points 套用，設定變更即全站重算，標籤說明與評判準則顯示跟隨設定。同模板帳號群、同模板留言、召喚 AI 洗版、本土標籤偽裝皆由後端以既有資料推導（帳號名模板鍵與詞幹分群、appearances comment_text 骨架相似聚類與 @meta.ai 提及計數、bio 本土標籤關鍵字），不另存欄位；getscan 最外層回 template_groups（key／stem／count／members 含分數）供群組檢視，每帳號回 template_group。

## Actions 清單

- getscan（可帶 batch_id 或 group_key）：回批次清單（依同來源分組的合併呈現項，見下「批次合併呈現」）、該批或該合併項帳號（含計分、標籤、appearances）、重疊、決定、已處理、統計。帶任一成員 batch_id 或 group_key 皆回傳該分組合併後的帳號清單與重算統計。
- savescan：推入新批次（batch 來源資訊＋accounts 陣列＋可選 comment_edges 接話配對陣列），後端正規化去重複、算特徵與計分；accounts 每筆 appearances 帶 comment_ts（該則留言時間戳），供固定搭檔判定。
- setdecision：username＋action 陣列（mute/restrict/block 多選），樂觀更新由前端做、後端冪等。
- requestscan／listscanrequests／updatescanrequest／deletescanrequest：掃描請求 CRUD；同一 input 已有 pending 時不重複建立。requestscan 給 keyword（一般文字）記為關鍵字掃描、狀態 searching；requestscan／updatescanrequest 的 golden_role 參數與 getgoldenstatus 僅相容保留（黃金角色 UI 與統計已移除、前端不再傳入，嚴格篩選靠設定頁 signal_points 權重與門檻；舊資料不動）。seedcheck 每輪先回收逾時 scanning：scanning 且 updated_at 超過 max(2 小時, scan_interval_hours) 自動退回 pending（備註附逾時字樣保留原文），回收當輪不派工、下一輪 retry 重派，回傳 requeued_scanning，getseedstatus 顯示最近回收；未逾時 scanning 與 done／cancelled／awaiting_confirm 不動。seedcheck stale dispatch 重派（2026-12-28）：已派工逾 30 分鐘、狀態仍 pending／searching／confirmed、且派工 fingerprint 未變者，判定原 worker 未啟動，當輪立即重派、不等 2 小時逾時，重派時 last_dispatch_note 註明 stale 重派；已派工未滿 30 分鐘不重派，baseline 派工不走 stale 重派路徑，scanning 維持逾時回收（不適用 30 分鐘 stale）。派工 prompt 第一步先查請求狀態：仍待處理者立即標 scanning 再掃描，已 scanning／done 者跳過不重複掃描。probebackdatescanrequest（探針回溯派工時間用）回傳 status 與 dispatched_minutes_ago，供驗證 stale 判定。冷卻閘門（2026-12-29）：請求 cooldown_until（ISO，可為 null，updatescanrequest 寫入／清除、requestscan 可選帶、listscanrequests 與 getseedstatus tracked 讀回）未到期者 seedcheck 一律不派工（new／retry／stale／scanning 回收後重派全擋），只有冷卻中請求回 no_new 並回傳 cooldown_blocked，getseedstatus 顯示最近擋下紀錄；到期派工一次、dispatched_at 更新重起 stale 計時不連續補派；無冷卻標記 stale 重派不放寬；派工 prompt 明寫 worker 先查 cooldown_until 未到期直接結束；probebackdatescanrequest 支援 cooldown_minutes_from_now 探針三情境驗證。全域冷卻閘門（2026-12-29 補漏）：429 為帳號級限流，seedcheck 每輪派工前先算 global_cooldown_until＝所有未結案請求未到期 cooldown_until 的最大值（或全域 rate_limited 未解除時間）；now < global_cooldown_until 時不派工任何 manual 請求、不叫醒 AI，回 no_new，cooldown_blocked 明列全部待掃請求與 global_cooldown_until。到期後只放行探測 1 筆（最早建立待掃請求，派工標 probe，getseedstatus 讀回 probe_request_id），其餘列 cooldown_blocked 原因 probe_pending；探測成功（有抓取進度或完成且未碰 429）解除閘門、其後每輪依派工上限逐步放行；探測再碰 429 延長該筆 cooldown_until 並視為新的全域冷卻，全部停。閘門判斷在派工前完成，worker 醒來查冷卻只作雙保險、不得作為主要擋法。manual 請求可轉 backend 後端分段掃描者優先轉（不雙路、不丟進度），轉不了明說原因。資料版本（單一藍圖規格內的功能，不是兩套藍圖）：舊庫 rule_version 舊版值（`v1`）備存不刪、新掃描寫新版值（`v2`），前端預設新版、可切舊版，主統計只算同版本、跨版本重疊保留比對，新安裝無舊庫時舊版為空不造假；新掃描存 activity_timestamps、initial_snapshot（只進不出）、fetch_status（ok／rate_limited／not_found）。
- updatekeywordresults／confirmkeywordrequest／cancelkeywordrequest／retrykeywordrequest：關鍵字搜尋結果寫回（轉 awaiting_confirm）、使用者確認（轉 confirmed 待逐篇掃描）、取消（cancelled）、改門檻重撈（清除舊結果回 searching）。
- deletebatch：刪批次（僅探針/誤掃清理用，正常掃描資料不刪）。刪合併呈現項時逐一刪除其全部成員批次；刪除前先標示受影響的成員批號與批數供確認，確認後才逐批刪除。刪單批（非合併項）維持刪該批。
- updatebatchcomments：回填留言時間/連結等欄位。
- updatebatchfeatures：回填特徵欄位（含 country、current_city、account_year_band、account_year_evidence、ig_post_count、ig_video_count、ig_is_verified、ig_is_private、ig_has_anonymous_profile_picture、threads_is_private、threads_has_anonymous_profile_picture、threads_is_verified、reply_activity），逐帳號更新、回報 missing。
- getsettings／updatesettings：排程設定與判定設定讀寫（含 original_ratio_threshold 與 signal_points 十八項（十七項 0／1／2＋cross_post_sweep 0–3）；signal_points 變更後計分即時重算）。
- probeconnector：開 app 自動探測連接器狀態（privileged 通道由程式跑 threads-cli accounts＋自己的 profile 最小讀取；成功 connected、429 才 rate_limited、無已連結帳號／未授權 disconnected、其他失敗 unknown 不沿用舊值；寫入 connector_status／connector_username／connector_checked_at／程式產生的 connector_note，帳號 id 與原始回傳不離開 privileged 層；60 秒內已有自動探測結果回快取 probed=false，force=true 強制重探供面板量測）。
- setconnectorstatus：掃描實際碰到 429 等證據回報連接器狀態與檢查時間；平時以 probeconnector 自動探測為準，下次開 app 探測覆寫，不憑印象手寫狀態。
- setblueprintfingerprint：寫入藍圖指紋並登錄綁定證據。
- Drive 中繼入庫（2026-12-29 定版流程）：掃描腳本打包入庫 payload 上傳 Drive 中繼共同資料夾，seedcheck 每輪（每 5 分鐘）自己列資料夾中自己建立的檔案、比對已入庫 file id、下載新檔走與 ingestdrivepayload 相同驗證路徑入庫（checksum、expected_pushed／expected_lowfan 人數、已入庫 file id 不重複、同倉庫批次＋checksum 只補標記、先前其他路徑入庫同批同貼文 checksum 相符只補標記；帳號分批寫入、失敗整批回滾；入庫後標已入庫、對應掃描請求標 done；驗證不過不入庫不標記）。setdriveoauth（owner 專用）：寫入 Drive drive.file OAuth 三件存 DB 供 seedcheck 列共同資料夾下載入庫，不用 Drive 連接器、不用公開連結，明文永不回傳、設定頁只顯示已設定與否，folder_name 缺省 muse-warehouse-ingest，寫入後下一輪 seedcheck 自動比對入庫。ingestdrivepayload（owner 專用）：手動補入一個 Drive 入庫檔案內容（file_id、file_name、payload_json 原文），自動比對漏檔或驗證修復後補入用。getseedstatus 回傳 drive_configured、drive_folder_name、drive_ingested_count、drive_last_checked_at、drive_last_result、drive_last_note 與最近入庫檔名／人數供核對。AI 不推資料：掃描結果不經 AI 以 savescan 直推（savescan 保留相容與探針），AI 只核對人數、貼結果卡、異常判斷。
- 分享層與搬運腳本（2026-12-29 定版）：協作者（小弟）不得直接寫擁有者的 Drive，其批次一律先交數據倉庫中心收件；搬運腳本定時掃倉庫目錄新批次（savescan-args 形狀 JSON），打包成 threads-scan-relay-v1 payload（schema、request_id 編號、expected_pushed／expected_lowfan、checksum＝SHA-256 穩定 JSON（accounts＋comment_edges）、accounts、comment_edges）上傳擁有者 Drive 中繼資料夾 muse-warehouse-ingest，擁有者自己的掃描資料也放同一資料夾，兩邊同一格式、同一入庫驗證。去重複用編號＋檢查碼：檔名 req{編號}-{檢查碼前 8 碼}.json，搬運腳本維護已上傳清單（編號、檢查碼、檔名、上傳時間），掃到已在清單者跳過不重傳，同編號不同檢查碼視為新版另傳並更新清單；Drive 端已有同名同大小檔案亦視為已上傳（冪等回 reused）。搬運腳本支援 dry-run（只掃描、打包、比對清單、列出將上傳／將跳過，不上傳、不改清單、不做任何分享變更），定時排程以 dry-run 通過為前提另行建立，未建前不得宣稱定時上線。分享執行需擁有者逐次確認：分享對象與範圍逐次問擁有者、確認後才分享唯讀，不自動全開、不自動分享給任何人，搬運腳本本身不做任何分享變更。小弟取得唯讀分享後，其空間 seedcheck 自己拉同一資料夾入庫比對（checksum、人數對帳、已入庫不重複、失敗整批回滾），AI 不推資料；搬運與拉取段 AI 算力 0。本輪分享未執行。
- getoverview：首屏總覽一支回九方格後端聚合、待掃數與設定摘要（約 14 KB）；首屏只抓這一支。
- listaccounts：清單後端分頁（每頁 50 筆，篩選搜尋在後端、總數聚合查詢），列只回顯示欄位（每頁約 24KB）。
- getaccount：單帳號明細，點開彈窗才抓。

## 載入與快取（2026-12-26/27 定版，硬規格）

資料累積數千帳號後，卡頓根源常是失效鏈而非資料量：開 app 自動探測寫入 app_settings 推進 data_version → 輪詢 invalidate 全部查詢 → 計分快取以版本為鍵同時失效 → 全量重算全部帳號與成對邊計分，每次開 app 必卡一次。規格：

- 探測寫入不得推進 data_version：probeconnector 只更新連接器狀態欄位；驗證探測前後 data_version 相同、開 app 60 秒內全量重抓 0 次。
- 計分結果以 score_version 為鍵持久化快照存 DB：seedcheck 每輪預算、入庫後節流存快照；批次/關鍵字範圍由 unique 計算衍生；不靠記憶體 TTL 快取（切批次全量重算即不合格）。決定/已處理即時疊加顯示，不使計分快照失效。
- 首屏只抓總覽：getoverview 一支（九方格後端聚合＋待掃數＋設定摘要，約 14 KB）；listscanrequests/getsettings 等進頁才抓。輪詢 60 秒、頁面不可見暫停、probe 延後 idle。
- 清單後端分頁每頁 50 筆，篩選搜尋在後端、總數聚合查詢；listaccounts 列只回顯示欄位（每頁約 24KB，目標 <30KB），明細點開才抓 getaccount。
- 清單 DOM 上限 150 列＋顯示更多、列 memo；捲動不連鎖抓頁。
- 平台 bundler 不支援 code-split（dynamic import 被 inline）時，替代做法是進頁才掛載元件＋進頁才抓資料，並在資料計畫文件註明，不得宣稱有 lazy chunk。
- 總覽小快取（2026-12-27 重新進入加速 1）：計分快照全包可達數 MB（實測約 8.57MB），冷啟動解析整包即慢。另存總覽小快取（實測約 156KB、約快照的 1.8%）：只含總覽呈現所需聚合（九方格、批次清單摘要、覆蓋行等），冷啟動 getoverview 只讀小快取，再即時疊加決定/已處理/請求/設定（這四類即時讀、不進小快取），不解析整包計分快照。小快取大小應維持在快照的個位數百分比，塞入逐帳號明細即不合格。
- 前端存上次總覽（重新進入加速 2）：前端保存上次成功取得的總覽，重新進入先畫舊數字並明確標「上次數字，更新中…」，背景抓新版後換上並移除標示；舊數字不得冒充即時（無標示直接顯示舊數字＝不合格）。無上次總覽（首次進入）照常顯示載入狀態。
- 寫入後自動預算（重新進入加速 3）：任何會改變計分或總覽的寫入（回填 updatebatchfeatures、掃描 savescan、edges updatebatchedges、刪批次 deletebatch、計分設定 updatesettings 等）完成後，自動排背景預算：重算計分快照＋刷新總覽小快取，不等 5 分鐘 seedcheck 週期才預算。快取過期（score_version 與現行資料不一致）時 getoverview 先回舊數字並標 stale「數字更新中…」、背景重算完成後刷新，不得同步全量重算擋首屏；stale 標示在新數字換上後移除。
- 量測證據（修前→修後）：冷開 5.8s→2.8–3.5s、首屏請求 5 支→1 支、listaccounts 每頁 137KB→約 24KB；重新進入加速後冷啟動 3.46s→1.10s、手機 settle 3.72s→2.38s、probe 重載 settle 0.11s、手機重新進入改善約 10 秒，資料未刪（69 批／5,266 列／唯一 4,908）；交付附首屏請求數/傳輸量/API 大小/可見時間前後數字。

## 批次合併呈現（getscan 分組）

同一來源分段掃描會留下多個批次（先掃部分留言、再續掃其餘），批次清單若逐批呈現，同一來源會被看成多個來源、統計也會重複計。合併呈現是呈現層分組，規則如下：

- **同來源定義**：兩批符合任一條件即同來源——(1) 貼文連結正規化後相同（正規化：去除查詢字串與尾斜線、主機與路徑大小寫統一）；(2) 作者相同，且兩批的留言連結（comment_url 集合）有交集。share 連結每次產生都不同、不可只靠連結比對，故 (2) 為必要備援。同來源關係具傳遞性：A 與 B 同來源、B 與 C 同來源，則 A、B、C 同一分組。
- **合併項欄位**：分組後的每一筆呈現項含 group_key（分組鍵，查詢用）、member_batch_ids（成員批號陣列）、batch_count（成員批數；>1 即合併項，呈現標示「N 批合併」）、total（去重複人數：成員帳號以正規化 username 去重複後計數）、scanned_at（取成員中最新掃描時間）、author 與 url（取最新成員的來源，呈現一個來源連結按鈕：貼文掃描「原貼文 ↗」、帳號掃描「帳號 ↗」）。單批分組（batch_count=1）即原批次本身，欄位同上。
- **合併查詢口徑**：getscan 帶任一成員 batch_id 或該分組 group_key，回傳合併帳號清單與重算統計——帳號以正規化 username 去重複合併，同一帳號在多個成員批出現時 appearances 逐批保留（留言內容、留言連結、貼文連結、掃描時間逐批可查），指標人數、機器人／網軍計分與各項統計以合併後清單重算，不得把成員批統計直接相加。
- **重疊只算不同來源**：跨批重疊以分組（來源）為計數單位，帳號出現在 ≥2 個不同分組才算重疊；同一分組內的成員批互不算重疊。此口徑與「同貼文重掃不算重疊」一致，分組即來源單位，計分（機器人跨批重疊 +1、網軍 ≥2 來源 +2／≥3 來源 +3）與重疊帳號指標皆用分組數判定。
- **底層資料不刪**：合併只影響呈現與查詢分組，scan_batches 與 batch_accounts 的原始批次資料不動、不刪、不改寫；分組條件不成立時自然回復逐批呈現。
- **刪除合併項**：deletebatch 刪合併項時逐一刪除其全部成員批次，刪除前先標示受影響的成員批號與批數供使用者確認；僅探針／誤掃清理用，正常掃描資料不刪（既有原則不變）。

## 掃描方法（助理端，寫進排程工作指令）

1. Threads 連接器取貼文（post 指令取 post_id）或帳號近 5 篇貼文（profile-threads，需 user-id），fetch-post-comments 取留言者（post-ids 需數字 id、一次 ≤10）。留言分頁一律全抓（2026-12-22 改）：--limit 50 分頁、has_next_page 為 true 時以 cursor --after 續抓至無下一頁（安全上限 100 頁、每頁間隔 8–15 秒），不以則數截斷留言——Threads 分頁新→舊回傳，截斷只抓到最新段，早期網軍波次在最後幾頁（實測千則文前 500 只涵蓋機器人高嫌疑 22.7%）。留言全抓後先算預篩加權分決定 profile 深挖順序（見第 2 點末與「排程設定」）：預篩只用留言 payload 與清單層資料（author_follower_count、留言時間與文字、帳號名），零額外請求。掃描請求勾選「同時掃描轉發與引用者」（include_reposts_quotes=true）時，另抓該貼文的轉發者與引用者一併入庫，appearances 來源標記「轉發」或「引用」（留言者標記留言），計分與去重複口徑不變。
2. 個人資料深挖依預篩排序與預算進行（2026-12-22 候選優先深挖）：預篩加權分——payload 粉絲數 <100／同模板帳號群／同模板留言／同批留言 ≥3 則／跨文重疊（出現在 ≥2 批或 ≥2 篇不同作者貼文）／時間群聚（±60 秒 ≥5 夥伴）各 2 分；早期留言（貼文後 3 小時內，以貼文時間或最早留言近似）／重複留言／亂數 ID／帳號尾 4+ 數字／無頭像各 1 分（早期權重小於低粉/同模板）。命中任一＝候選。深挖序列 70/30：每 10 名額 7 候選（加權分高→低）＋3 非候選隨機盲抽（固定種子可重現）；先深挖人數＝設定 comment_fetch_limit（50/100/200 人；全部＝全員；關鍵字群組每篇 300）。深挖名單內逐一 user-profile 補 follower_count、following_count、post_count、bio、has_anonymous_profile_picture、is_private。Threads 的 country/current_city 永遠為空，不可用。預算外帳號先以留言層資料 savescan 入批（留言層訊號照常計分、activity_type 留 unknown、profile 欄位留空），並寫入補抓待抓清單（帶 candidate_score/candidate_hits/blind_sample/queue_position），由補抓排程依同一候選序續補到 100%。
3. 所在地與加入年份同一次抓取（不分兩輪補抓）：所在地用 Instagram 連接器 user-profile 查 country/current_city（回傳如 台灣／中國／香港／日本）；查不到＝未分享。加入年份同一次判定，建立年份以 Threads 加入年份為準（2023-07 上線起），來源優先序：(1) Threads 個人檔案回應的加入日期欄位（連接器目前未提供此欄位，抓取端偵測欄位、有了自動採用）；(2) user_id 門檻推算——user_id 是底層 IG 註冊順序，user_id ≥ 17841475000000000 代表 IG 本身 2025 年中後才註冊，Threads 年份帶必為 2025+，直接定案免探測（證據註明「user_id 門檻推算（ID ≥ 17841475000000000，IG 2025 年中後註冊）」與實際 ID，account_year_band 寫 2025）；此推算單向成立，ID 小於門檻不可推論（早期 IG 可能 2026 才開通 Threads，實測反例存在），門檻以下進第 (3) 步；(3) Threads 最早活動年份段判定——profile-threads 與 profile-replies 以 --until 2025-01-01 分段先分 pre-2025／2025+，再以 2024-01-01 或 2026-01-01 細分，寫 account_year_band 與 account_year_evidence。判定成立條件：分段回空且 has_next_page=false（確無更早貼文）或分段回傳到貼文（以其日期歸段）；分段回空但 has_next_page=true＝不結論，改以 --after 游標逐頁往舊走（上限 30 頁），以走訪中跨過切點的最舊日期歸段，仍未跨切點＝unknown 並註明走訪頁數與最舊日期。post_count=0＝unknown。Instagram 年份不直接當 Threads 年份（僅記錄參考）；無 Threads 證據＝unknown；2023-07 之前的日期視為資料異常標 unknown。每位留言者抓個人資料時同一次完成所在地＋年份判定＋原創總數計數（不限機器人分數），原創總數以 profile-threads 分頁抓到底（上限 200 則，超過以首末時間密度推估、original_estimated=true 並在 activity_evidence 註明），同一次分頁逐則讀 media_type 累計原創影音則數（IMAGE／CAROUSEL／VIDEO 計入 media_originals，純文字不計；輪播以則計、不以子圖計），寫 original_count／original_estimated／media_originals／activity_evidence 與所在地、年份同筆入庫；不得以首頁抽樣比例代替全生涯計數。連接器呼叫收斂：已抓資料一律重用、不重複讀同一帳號；Instagram 個人檔案只在 Threads 資料不足以判年份或占比時才用，能用 Threads 連接器解決的不打 Instagram；批量補抓（年份或占比）先算清單總數、集中分批抓取並在每批之間停下等使用者確認，不連續轟炸。節奏同第 4 點；429 立即停止本輪、已抓先存檔、下輪續抓。既有批次在規則定版前未抓年份者，可事後以同方法補抓（補抓節奏更保守：單 worker、15–20 秒、429 後冷卻至少 15 分鐘再續）；原創占比未量測者標「發文還沒算完」、暫以現行計分，補抓清單保存於助理端、分批補抓後重算。補抓由掃描排程承接（見「排程設定」補抓步驟）：排程無掃描工作時跑補抓，不得讓待抓清單無排程可達——待抓清單存在而排程只處理掃描請求，是排程缺陷、須修復（2026-12-21 實測發現並修復）。IG 側欄位（真人防誤殺用）同一次個人資料抓取取得：Instagram user-profile 同時讀 ig_post_count（貼文數）、ig_video_count（影音／Reels 則數；個人檔案媒體清單計數，抓不到寫 null、不扣分）、ig_is_verified（驗證）、ig_is_private（私人）、ig_has_anonymous_profile_picture（無頭像），Threads 側 is_private／has_anonymous_profile_picture／is_verified 寫 threads_is_private／threads_has_anonymous_profile_picture／threads_is_verified，與所在地、年份、原創總數同筆入庫，不另開一輪。回覆時間分布（reply_activity）只量高嫌疑（機器人分 ≥5）與邊緣層（3–4 分）帳號：以 profile-replies 取回覆時間戳樣本，算 sample_n（樣本數）、max_gap_hours（最長連續空檔小時）、interval_cv（間隔變異係數＝間隔標準差÷平均間隔），evidence 註明樣本範圍與判定依據；樣本 <20 不判定（reply_activity 寫樣本數與「樣本不足」證據、不計分）。
4. 節奏低調：每個請求間隔 8–15 秒、平行 ≤2；遇 429 立即停止本輪、記錄時間、下輪再試，不重試轟炸。
5. 計分特徵在掃描端或後端一致計算（附檔 03 公式）；comment 取第一則留言的 text/url/ts/likes；dup_comment＝同批有其他帳號留相同原文；follows_you 取 author_follows_you。接話配對：留言若為回覆另一留言者，記 comment_edges 一筆（from＝回覆者、to＝被回覆者、comment_ts、comment_url），savescan 一併帶入。
6. savescan 推入、updatescanrequest 標 done 寫統計 note；排程工作用派工常設許可（見下「派工常設許可」），不要求使用者每次按同意。

## 排程設定

- 設定存 app_settings；排程工作每小時喚醒讀設定：未開啟或距上次掃描未滿間隔直接結束不回報；無 pending 請求結束。
- 補抓步驟（2026-12-21 加入；2026-12-22 改候選優先序）：本輪無掃描工作（無 scanning 續掃、無 pending 請求）時，排程跑原創占比與原創影音補抓：自待抓清單依 queue_position（預篩加權分 70/30 序列，見掃描方法第 2 點）取至多 20 人，低調節奏逐人抓 profile-threads 分頁計數（原創總數＋原創影音則數），組檔以 updatebatchfeatures 推入並以 getscan 驗證跨門檻變化；推入後移除已完成者、其餘保持相對序重編 queue_position（不重算分、不重抽盲抽）；429 立即停輪、已抓先存下輪續。回報口徑：有人跨越高嫌疑門檻或待抓清單歸零才在掃描副聊天留一行，例行輪次靜默。清單歸零後補抓步驟自動閒置（清單再現待抓者時續跑）。補抓同輪一併量測 IG 側欄位（ig_post_count／ig_video_count／ig_is_verified／ig_is_private／ig_has_anonymous_profile_picture）與高嫌疑／邊緣層的 reply_activity（回覆時間分布），同筆推入。補抓分兩階段（2026-12-21 定版）：階段 A 原創占比待抓清單（清零後先補早期量測缺 media_originals 者）；階段 B IG 全覆蓋——原創待抓清零後接續，以 getscan 建 IG 待抓清單（ig_post_count 為 null 的帳號；IG 查無帳號者標記完成、不重抓），建清單時先算預篩加權分、序列 70/30 交錯（每筆帶 candidate_score/candidate_hits/blind_sample/queue_position），每輪依 queue_position 取至多 20 人量測 IG 側欄位與高嫌疑／邊緣層 reply_activity，推入後更新清單；階段 B 清零後重算統計、整理門檻邊緣名單定案，補抓步驟閒置。兩階段節奏與停輪規則相同（單 worker、8–15 秒、429 立即停輪、例行輪次靜默、有人跨門檻或階段完成才回報）。候選序只決定先後、背景補齊跑到 100%，不淘汰任何人（2026-12-22 使用者核准）。
- 每輪最多掃 scan_max_batches 批（預設 1）；完成才回報一行：批號、帳號數、重疊數、機器人高嫌疑數。

## 派工常設許可（硬規格）

- **端點對照（connector manifest 實查，勿猜）**：threads user-profile／profile-threads／profile-replies／post＝content.read；threads fetch-post-comments／fetch-post-likers＝interactions.read；instagram user-profile＝content.read。掃描腳本新增端點前先查 connector manifest commands 對照，缺宣告先補宣告再派工。
- **宣告**：空間 capability manifest 必須宣告 threads 的 content.read＋interactions.read 與 instagram 的 content.read；宣告是建置／更新的一部分，缺任一項＝未完成，不得以派工訊息文字或臨時授權代替宣告。
- **持久綁定**：使用者批准一次後，許可持久綁定本空間的派工路徑，後續排程與派工不逐人、不逐輪重新批准；排程工作不得設計成需要使用者守著按同意。
- **worker 繼承**：seedcheck 以 spawnTask 派工時，worker 繼承同一常設許可；worker 逐人抓 Threads＋Instagram 基本資料（個人資料、所在地等掃描所需欄位）不跳批准卡。派工路徑與手動路徑許可不一致（手動不跳、派工連跳）視為缺陷，先修許可再派工。
- **派工訊息明寫授權**：每則派工訊息必須寫明授權範圍（threads content.read＋interactions.read／instagram content.read、逐人基本資料與 profile-threads／profile-replies activity 抽樣）與處置：「已由常設許可授權，不需再請求批准；若仍跳批准卡，立即停下、保留已抓進度（已完成者做記號）並回報，不得連續觸發批准卡、不得繞過許可、不得改用臨時批次硬跑；許可修復後續跑並跳過已完成者、不重抓。」
- **讀回欄位**：getseedstatus 必須回傳 dispatch_permission_note（常設許可狀態與派工授權說明，非空且含仍跳卡停下回報的處置）與 declared_capabilities（manifest 宣告清單，須同時含 threads 的 content.read＋interactions.read 與 instagram 的 content.read）；設定頁或面板可顯示讀回值供核對，宣告與讀回不一致＝未完成。
- **驗證**：完成度面板第 52 項探針讀回上述兩欄位並與 manifest 對照（斷言見 04-verification）；交付證據另附實派一輪逐人抓取零批准卡的紀錄，只驗宣告不算派工路徑已通。
