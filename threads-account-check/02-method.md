# 02 製作方法、資料模型與掃描方法

## 製作方法（順序）

1. 問完附檔 01 問卷，讀回確認。
2. 建資料模型與後端 actions（下節），先做 getscan/savescan 與計分函式，用探針批次驗證計分正確（建完探針資料刪除）。
3. 做主頁與方塊子頁、彈窗、標籤說明、評判準則、設定與完成度面板。
4. 助理端建立掃描排程工作（讀設定、掃 pending 請求），實跑一輪驗證。
5. 完成度面板逐項量測，false 項目在建置內修到全 true 才交付；附證據（截圖、量測數字）回報。

## 資料模型

- scan_batches：id、author、url、source（來源說明）、scanned_at、total。
- batch_accounts：batch_id、username（正規化：小寫、去 @ 前綴）、display_name、follower_count、following_count、post_count、bio、has_avatar、is_private、country、current_city、comments（同批留言數）、comment_text、comment_url、comment_ts、comment_likes、flags、feature_tags。
- decisions：username、decisions（mute/restrict/block 陣列）、updated_at。
- handled_accounts：username、handled_at。
- scan_requests：id、input（連結或帳號）、status（pending/done/failed）、note、created_at。
- app_settings：scan_schedule_enabled、scan_interval_hours、scan_max_batches、low_key_mode、connector_status、connector_checked_at、blueprint_fingerprint。

去重複：username 正規化後唯一；同一帳號多批出現＝重疊，appearances 逐批保留（作者、留言內容、留言連結、貼文連結、掃描時間）。

## Actions 清單

- getscan（可帶 batch_id）：回批次清單、該批帳號（含計分、標籤、appearances）、重疊、決定、已處理、統計。
- savescan：推入新批次（batch 來源資訊＋accounts 陣列），後端正規化去重複、算特徵與計分。
- setdecision：username＋action 陣列（mute/restrict/block 多選），樂觀更新由前端做、後端冪等。
- requestscan／listscanrequests／updatescanrequest／deletescanrequest：掃描請求 CRUD；同一 input 已有 pending 時不重複建立。
- deletebatch：刪批次（僅探針/誤掃清理用，正常掃描資料不刪）。
- updatebatchcomments：回填留言時間/連結等欄位。
- updatebatchfeatures：回填特徵欄位（含 country、current_city），逐帳號更新、回報 missing。
- getsettings／updatesettings：排程設定讀寫。
- setconnectorstatus：寫入連接器狀態與檢查時間。
- setblueprintfingerprint：寫入藍圖指紋並登錄綁定證據。

## 掃描方法（助理端，寫進排程工作指令）

1. Threads 連接器取貼文（post 指令取 post_id）或帳號近 5 篇貼文（profile-threads，需 user-id），fetch-post-comments 取留言者（post-ids 需數字 id、一次 ≤10）。
2. 逐一 user-profile 補 follower_count、following_count、post_count、bio、has_anonymous_profile_picture、is_private。Threads 的 country/current_city 永遠為空，不可用。
3. 所在地用 Instagram 連接器 user-profile 查 country（回傳如 台灣／中國／香港／日本）；查不到＝未分享。
4. 節奏低調：每個請求間隔 8–15 秒、平行 ≤2；遇 429 立即停止本輪、記錄時間、下輪再試，不重試轟炸。
5. 計分特徵在掃描端或後端一致計算（附檔 03 公式）；comment 取第一則留言的 text/url/ts/likes；dup_comment＝同批有其他帳號留相同原文；follows_you 取 author_follows_you。
6. savescan 推入、updatescanrequest 標 done 寫統計 note；排程工作用排程專屬授權，不要求使用者每次按同意。

## 排程設定

- 設定存 app_settings；排程工作每小時喚醒讀設定：未開啟或距上次掃描未滿間隔直接結束不回報；無 pending 請求結束。
- 每輪最多掃 scan_max_batches 批（預設 1）；完成才回報一行：批號、帳號數、重疊數、機器人高嫌疑數。
