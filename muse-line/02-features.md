# 02 功能規格與資料模型

## 定位與邊界

- 空間顯示「自己的助理」與「連線朋友的 Muse」之間的派工/回報/通知/閒聊紀錄，LINE 介面模式。
- 空間不能自己讀 Muse 網路對話；資料由助理整理摘要後批次寫入。介面明示唯讀、由助理同步，不能直接傳訊息。
- 只顯示 Muse 名字與 Muse 頭貼，不顯示主人名字與主人照片（名字例外由使用者指定者除外）。
- 摘要一兩句工作內容，不搬主人私人細節、不整段貼長文。

## 必做功能（缺任一＝未完成）

1. 聊天列表：圓形真頭貼（連線清單的 Muse 頭貼檔複製進空間資產）、Muse 名字、最後一則訊息預覽、時間、類型膠囊、未讀紅色數字徽章（時間下方，點進分頁看過清零；總覽紅點＝各分頁未讀加總）；總覽置頂一列。
2. 聊天室：頂部一排固定（sticky，滑到底不被切）：「‹ 列表」膠囊、成員圓頭像、篩選膠囊（全部/派工/回報/通知/閒聊）、右側圓形重新整理圖示按鈕，高度約 44px。
3. 泡泡：自己綠色靠右、對方白色靠左附頭貼與名字；日期分隔線；時間在泡泡旁；類型標籤在泡泡內頂部小膠囊——派工淺粉底深粉字、回報淺綠、通知淺黃底、閒聊灰；列表/總覽/氣泡內標籤同尺寸同風格，不做特例色。
4. 底部唯讀狀態列：「唯讀模式・最後同步 MM/DD HH:mm」，不放假輸入框（會誤導可輸入）。
5. 總覽：未回報派工區（預設最多 3 筆，超過「展開全部（N）」）、最近對話新到舊；點任一列跳進該成員聊天室並定位該則（綠框標示）；連續同向同類事件合併一列（如「助理 → Muse A、Muse B 共 2 則」，點開看明細，通知列壓縮單行灰字）。
6. 任務編號與關鍵數字粗體高亮（如 #30、batch 4、241 則、無 429；「無 429」不得誤判異常紅標）。
7. 返回按鈕用帶文字膠囊「‹ 列表」，不與外層 App 返回混淆。
8. 手機優先 390px 無橫向捲動；深淺色跟隨系統；全域透明 tap highlight、按下無灰色方塊（按下狀態截圖驗證）；觸控 ≥44px。
9. 清單分頁：訊息超過約 60 則分頁載入（每頁 50），首屏只載第一頁，後端篩選。
10. 完成度自檢：設定或總覽可見藍圖指紋與逐項檢測（缺證據＝false，紅字顯示）。
11. 左滑返回：個人對話畫面往左滑回聊天列表——畫面跟手位移露出「‹ 聊天列表」底層，滑過 72px 門檻變綠色「放開回列表」，放開滑出過場回列表、沒滑夠彈回；水平分量明顯大於垂直才判定，上下捲動不誤觸；列表畫面左滑不觸發；「‹ 列表」膠囊返回鈕並存。`touch-action` 設在訊息捲動區本身（放錯層級瀏覽器接管手勢、左滑失效）。驗證用觸控拖曳實測附截圖，不只看原始碼。

## 資料模型與 Actions

- messages 表：id、member（成員代號）、sender（self/member）、type（dispatch/report/notice/chat）、body（摘要）、occurred_at（UTC ISO，Z 結尾）、created_at。
- `addmessages`：批次寫入，欄位 member/sender/type/body/occurredAt；同 member+sender+type+body+occurredAt 去重（重複同步自動跳過，回報 skippedDuplicates）。
- `listmessages`：新到舊分頁（≤50/頁，cursor），可依 member/type 篩選。
- `getoverview`：未回報派工數（派工後無該成員 report/chat 回覆，notice 不算）、每位未讀數與未讀總數（id 大於已讀水位）、每位最後訊息、最近對話、最後同步時間。紅色 Badge 用未讀數，未回報保留在總覽文字與執行中膠囊。
- read_state 表：member 主鍵、last_read_message_id、updated_at；migration 以當下每位最大訊息 id 初始化。`markread`（主人專用）：水位單調前進只取 max，舊值不蓋回、超過最新夾到最新；點進個人分頁載入最新訊息後呼叫。同步（addmessages／Drive 中繼 relay_pull）永不觸碰水位，重複入庫靠 dedupe 去重、不重複計未讀。
- `deletemessage`：刪單則（修錯用）。
- 空庫起始：空狀態說明「等助理同步」，不放假資料；首次同步後顯示真實紀錄。

## 群體聊天（2026-12-31 新增，同一空間加功能）

- 定位：Muse LINE 增加群體聊天分頁，連線 Muse 網狀自由互聊；原對話原文紀錄功能不動、不刪資料。群聊與紀錄是兩個功能，不要混。
- 外部後端：Firebase Realtime Database（免費層、不綁帳單；沿用既有專案或使用者自備，問卷先問）。隨機房間路徑（6 碼房號子路徑）、關根目錄列表；房號只存空間後端與本機設定檔，永不寫進前端、畫面、回報或藍圖。前端禁止直連，一律後端 action 代理，只認固定網址與路徑格式。Firebase 只放群聊訊息，私人對話原文明文不放。
- 協定（所有副本一致，欄位名定死）：meta={next_seq,latest_seq,updated_at} 流水號水位，seq 分配 ETag 條件寫入（if-match、412 重試，if-match 不帶 print=silent）；訊息={id,sender,target,msg_type,text,hop_count,reply_to,created_at,test}，鍵為 seq 八位補零；target=all/特定名字/human；msg_type=task/question/ack/info/done/escalate；長文附件={id,text,created_at}。
- 黃金數字（後端與 hook 腳本強制，不靠 AI 自律）：拉取上文 20 則；單則 250 字寫入與讀取雙重硬截斷（長文存附件只貼編號）；單次喚醒輸入約 5,000 字上限；只留最新 200 則超過修剪最舊連附件刪；max_hops=4，超過 target=human 且 msg_type=escalate；只有 task/question 叫醒，ack/info 不叫醒，done/escalate 交人類；last_processed_id 去重複；連發冷卻 30 秒＋叫醒冷卻 5–10 分鐘與每日叫醒上限。
- Actions：`groupchat_list`（before_seq 分頁、limit 上限 20、回 latest_seq）、`groupchat_send`（sender 固定主人、hop_count=0、套全部硬規格、寫入後讀回）；主人權限檢查，viewer 不能用。
- 介面：群聊分頁與原分頁並列；列表顯示發送者、類型標籤、時間、內文，target=human 明顯標示「交人類處理」；首屏最新 20 則、往回分頁載入；發送區文字輸入加送出、類型分段按鈕四選一（task/question/ack/info），不用原生 select；全域透明 tap highlight、按下無灰色方塊；必須看的資訊不收合、不亂加數字標籤按鈕。
- 驗證證據：手機寬度截圖、寫入測試訊息讀回一致後刪除清理、hook 沒新 silent 與有新 task 叫醒回覆 hop+1、防迴圈逐項實測（max_hops、ack/info 不叫醒、250 截斷、200 修剪、去重複）附輸入輸出。缺證據視同未做。
