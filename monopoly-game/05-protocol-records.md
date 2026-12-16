# 地產大亨藍圖附檔：05-protocol-records.md

> 本檔是主檔 README.md 的必讀附檔（資料模型：戰績 records、前端本地狀態、藍圖版本紀錄）。缺讀本檔視同未讀完藍圖。

### records（戰績）

| 欄位 | 型別 | 說明 |
|---|---|---|
| room_code | text | 對局房號 |
| winner_name | text | 勝者名字 |
| winner_avatar | integer | 勝者頭像索引（對應頭像清單順序，索引不可重排） |
| turns | integer | 總回合數 |
| players | JSON | 全員快照：name、avatar、isAI、cash、地產數、資產（現金＋地產售價＋房屋價值）、bankrupt |
| finished_at | timestamp | 結束時間 |

寫入時機：對局進入 ended 時，房主端呼叫後端 action `recordp2presult`（帶 gameId 冪等鍵、房號、勝者、全員快照、回合數），寫入本空間副本並標記 recordSaved，同一局只寫一次。records 另存 `game_id` 唯一欄位防重。getRecords 回最近 50 局，並聚合排行（排除 AI、依名字彙總勝場與局數、勝場優先排序）。不同副本的戰績各自保存，介面註明「戰績保存在目前這個空間副本」。

### 前端本地狀態（localStorage）

- `mono-name`：玩家名字（下次自動帶入）；`mono-avatar`：上次選的頭像索引；`mono-client-id`：持久 clientId（斷線重連 reclaim 用）；`mono-session`：目前房間 code＋是否房主，重開頁面自動以同一房號重連 P2P 房間。房主不在線或被拒絕時清除 session 並回大廳。
- **清除快取範圍（硬規則）**：「清除快取」按鈕只清兩樣——①Cache Storage（頁面與靜態資源快取）；②sessionStorage 的重連暫存 `mono-rejoin`、`mono-rejoin-auto`。**localStorage 的 `mono-*` 鍵一律絕不清**，包括 `mono-session`、`mono-host-secret`（房主認領憑證）、`mono-client-id`、`mono-name`、`mono-avatar`；後端伺服器資料（rooms、records）更不得因清除快取被刪。後果寫明：清掉 `mono-host-secret` 或 `mono-session`，房主就無法認領既有房間（見舊後端房間遷移的憑證要求），等於把房主鎖在自己房間外；清掉 `mono-client-id` 客人重連無法 reclaim 回原玩家。清除流程：按下先跳確認說明（明寫清除範圍與保留範圍），確認後清除並自動重載，重載後顯示「✓ 快取已清除」提示；房主清完必須仍能認領既有房間、戰績與房間資料不變。實作時禁止呼叫 `localStorage.clear()` 或以「清全部本機資料」名義擴大範圍；要刪個別鍵只能刪上面列的重連暫存。

### 已套用藍圖版本紀錄（blueprintVersion，助理端）

空間建好或每次套用藍圖更新後，記錄已套用的藍圖版本（日期＋版本指紋短雜湊，例如 `2026-12-15#a1b2c3d4`），存在空間設定或助理狀態檔。這是日後更新檢查比對的依據，沒有這筆紀錄就無法判定空間落後幾版；新建空間時寫入建置當下藍圖的版本字串。

