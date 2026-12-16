# 地產大亨藍圖附檔：03-protocol-data-a.md

> 本檔是主檔 README.md 的必讀附檔（資料模型：房間狀態上半（Firebase 權威、後端裁判結算））。缺讀本檔視同未讀完藍圖。

## 資料模型

### 房間狀態（Firebase 權威、後端裁判結算）

房間狀態存在共用 Firebase `/rooms/{房號}/state.json`（`{data: 狀態JSON字串, at}`），指令佇列在 `/rooms/{房號}/cmds`；前端經自己副本後端 action 代理讀寫（`fbCreateRoom` 開房、`fbGuestSend` 送 hello/cmd/leave、`fbReferee` 結算＋輪詢）。房號 6 碼（字元集 `ABCDEFGHJKMNPQRSTUVWXYZ23456789`）。狀態帶 `referee:true`、`seq` 版本號、`lastCmdKeys` 已結算指令環、`deadlineKey`/`aiDueAt` 裁判推進欄位，玩家帶 `lastSeenAt` 在線判定；寫回一律 ETag 條件寫入（`if-match`，412 重讀重套）。

state canonical schema（寫入定死，欄位清單如下；額外欄位其他副本可忽略、讀取端必須保留不弄丟）：

- 包裝：`/rooms/{房號}/state.json` = `{data: 狀態JSON字串, at: 寫入時間戳}`（必須字串包裝：RTDB 直接存物件會把陣列轉成物件 map、丟空值）。
- 頂層欄位：`phase`（lobby/playing/ended）、`players`（陣列，≤4）、`owners`（格索引字串→玩家索引）、`houses`（格索引字串→棟數，5＝飯店）、`turn`（當前玩家索引）、`turnPhase`（roll/jail/decide/build）、`dice`（[d1,d2]）、`doubles`、`log`（字串陣列，上限 80）、`winner`（-1＝未定）、`deck`（卡號陣列）、`deckPos`、`lastCard`、`started`、`protocol:2`、`boardId:'mono-web-v1'`、`gameId`、`seq`（遞增版本號）、`timeoutSec`、`deadline`（時間戳或 null）、`turnCount`、`recordSaved`、`notices`（[{peerId,kind,text,at}]）、`hostLeft`、`roomCode`、`syncedAt`、`restored`、`referee:true`（後端裁判權威標記）、`deadlineKey`、`aiDueAt`、`lastCmdKeys`（已結算指令 key 環）。
- `players[]` 每位：`id`（`fb:<senderId>` 或 AI id）、`name`、`avatar`（0–7）、`color`、`money`、`pos`（0–39）、`inJail`、`jailTries`、`jailCards`、`bankrupt`、`connected`、`isAI`（AI 才有）、`aiControlled`（布林必填，AI 代玩/斷線暫管中 true）、`aiReason`（`'manual'` 主動代玩／`'disconnect'` 斷線暫管／`'left'` 已離開永久託管／`null` 未代玩，必填）、`left`（布林必填，已離開對局 true、AI 補位座位恆 false）、`lastSeenAt`（在線判定）。

**協定常數（頭像/玩家色逐字定死，所有副本完全相同）**：`avatar` 與 `color` 是跨副本協定欄位——state 與 hello 只傳索引/色碼，圖案由各副本本地對照表畫出；對照表只要有一個副本不同，同一玩家在兩邊就會顯示不同頭像/顏色（實機踩過：avatar=3 一邊是倉鼠、另一邊是老虎）。以下對照表是協定的一部分，建置時逐字照抄，**禁止自行排序、換圖、換色**：

| avatar 索引 | 圖案 | 名稱 | 粉彩底色 |
|---|---|---|---|
| 0 | 🐰 | 兔子 | `#ffe3f1` |
| 1 | 🐶 | 小狗 | `#fff3c4` |
| 2 | 🍑 | 桃子 | `#ffe0d6` |
| 3 | 🐹 | 倉鼠 | `#ffe9b8` |
| 4 | 🦄 | 獨角獸 | `#f3e4ff` |
| 5 | 🐧 | 企鵝 | `#dff6ff` |
| 6 | 🤍 | 白心 | `#f1f1f1` |
| 7 | 🍓 | 草莓 | `#ffe0e3` |

- 玩家色（入座依座位序分配、寫入 state `color`）：座位 0=`#e53935`（紅）、1=`#1e88e5`（藍）、2=`#43a047`（綠）、3=`#fb8c00`（橘）。
- **索引不可重排、不可換圖**：戰績（records）與進行中房間都以索引存頭像，重排/換圖會讓所有舊資料與其他副本顯示全錯。新增頭像只能往後加（索引 8 起）並換 `boardId` 或 `protocol`，全副本同步升級；自訂頭像集合視為協定變更，同樣必須換 `boardId`/`protocol`，不得在同一協定下各副本各用一套。
- 渲染、頭像選擇器、hello 傳送的 avatar 值、log 裡的頭像 emoji、戰績排行/歷史顯示，一律用上表；hello 傳的是使用者在選擇器點的那格索引，不得在傳送端再做任何映射。
- **玩家色渲染以 state `color` 為準**：前端正規化與渲染不得用本地座位序顏色覆蓋 state 已有的 `color`（state 缺 `color` 時才依座位序補 canonical 色）；裁判在移除玩家、開局、再來一局、接管舊狀態時保留既有玩家 `color`，不得重排成座位色。

**協定常數總表（逐項定死，精確值；任一項不同就是不同協定）**：以下每一項都是跨副本共享參數，建置時逐字照抄、逐項比對（驗證清單「協定常數逐項比對」）。改任何一項必須換 `boardId` 或 `protocol` 並全副本同步升級。

1. **協定標記**：`protocol:2`、`boardId:'mono-web-v1'`、`referee:true`（後端裁判權威標記），state 每次寫回必帶。
2. **人數**：2–4 人；開始遊戲至少 2 人（真人＋AI 合計）；滿 4 人或非 lobby 階段 hello 不入座（回 notices 說明）。
3. **房號**：長度 6 碼；產生字元集逐字 `ABCDEFGHJKMNPQRSTUVWXYZ23456789`（30 字元，排除易混淆的 I、L、O、0、1），每碼均勻隨機；輸入接受正規表達式 `^[A-Za-z0-9]{6}$` 並轉大寫後使用。
4. **Firebase 中繼**：資料庫 `https://monopoly-relay-default-rtdb.asia-southeast1.firebasedatabase.app`；路徑只有三條——`/rooms/{房號}/state.json`、`/rooms/{房號}/cmds.json`（單筆 `/rooms/{房號}/cmds/{key}.json`）、`/rooms/{房號}/heartbeat.json`；前端禁止直連，一律經自己副本後端 action 代理，後端只認固定網址＋此路徑格式、不接受任意 URL。RTDB 規則只開放 `rooms/{6碼房號}` 讀寫。
5. **state 包裝**：`{data: 狀態JSON字串, at: 毫秒時間戳}`，`data` 必須是字串；heartbeat 包裝 `{at: 毫秒時間戳}`，每次 state 寫回成功同步更新。
