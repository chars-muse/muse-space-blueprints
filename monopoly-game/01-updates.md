# 地產大亨藍圖附檔：01-updates.md
- **截圖即排版範本（2026-12-20）**：本藍圖附原版截圖（screenshots/ 資料夾）。文字規格管功能與數字，截圖管排版——建置者照截圖的版面配置、間距、層次與密度排版；建置前先開截圖逐頁對照。驗證時新版截圖與範本並排比對，排版明顯偏離範本＝未完成。每個分頁與子頁至少一張，缺一頁都不算齊。截圖數字為擷取當下值，僅供排版對照，不要求數字相同。
  - 大廳（建房/加入）：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/01-lobby.svg
  - 房間等待大廳：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/03-room-waiting.svg
  - 3D 棋盤（跟隨鏡頭）：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/04-board.svg
  - 棋盤已擲骰狀態：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/05-board-rolled.svg
  - 機會/命運立體大卡：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/06-event-card.svg
  - 設定頁：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/07-settings.svg
  - 完成度檢測專頁：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/08-panel.svg
  - 離開房間彈窗：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/09-leave-dialog.svg

> 本檔是主檔 README.md 的必讀附檔（本次更新（2026-12-16））。缺讀本檔視同未讀完藍圖。

## 本次更新（2026-12-20）
- **先學技能是硬門檻（2026-12-20 韓文副本實測失敗補）**：問卷選「先學技能」時，建置者必須在開始建置前逐一學完必學技能並回報讀回證據（技能名＋指紋＋讀回清單），沒學完不得開工；選「不用直接做」也要在完成報告明說未學。完成報告必須列出已學技能清單，缺清單＝未完成。此條與介面語言無關，任何語言建置都適用。

- **原版截圖補齊**：大廳、等待室、3D 棋盤、擲骰後、事件卡、設定、面板、離開確認共 8 張（結算未採集，理由見清單）。
### 原版截圖清單（2026-12-20 採集，手機版）

- 大廳：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/01-lobby.svg
- 等待室：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/02-waiting-room.svg
- 3D 棋盤：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/03-board-3d.svg
- 擲骰後：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/04-after-dice.svg
- 事件卡：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/05-event-card.svg
- 設定頁：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/06-settings.svg
- 完成度面板：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/07-completion-panel.svg
- 離開確認彈窗：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/screenshots/08-leave-confirm.svg
- 結算畫面：未採集（需完整對局至破產，不改資料無法捷徑觸發；建置者自行對局採集或以規格文字為準）。
- **問卷卡片本身也要用使用者語言（2026-12-20 實測）**：英文使用者實測發現介紹文字是英文、問卷卡片卻是中文（建置者照藍圖中文題目原樣寫入卡片）。修法：問卷卡的題目、選項、說明、摘要文字一律以使用者對話語言呈現，建置者自行翻譯卡片字串，不准照抄藍圖中文題目；卡片文字與使用者語言不一致＝問卷未完成。驗證：問卷卡截圖文字語言與使用者對話語言一致。
- **問卷呈現語言跟隨使用者（2026-12-20）**：藍圖介紹與製作前問卷的呈現語言跟隨使用者對話語言——使用者用韓文對話，建置者就用韓文介紹這份藍圖、問卷題目與選項也全韓文呈現（藍圖原文是中文，建置者自行翻譯呈現，不需使用者先翻譯藍圖）。介面語言題決定的是建好空間的介面語言，與問卷呈現語言分開：問卷用使用者語言問，空間介面照選定語言產生。
- **介面語言問卷擴充（2026-12-20）**：問卷第 4 題語言選項擴為繁中／簡中／英文／日文／韓文（不問文字風格）；介面字串一律放語言文字檔（依語言分檔），程式只讀字串鍵不寫死文案，選日文建好的空間介面全日文。完成度面板加驗證項「介面語言」（語言檔鍵數與繁中基準一致、無殘留其他語言介面字）。已建置副本更新時：介面字串抽成文字檔、補面板驗證項，預設維持繁中。

## 本次更新（2026-12-18）

- **檢測入口置頂＋指紋同步**：設定頁最上方放「完成度檢測」按鈕開專門頁；面板指紋讀後端設定值，同步同回合更新。

- **房間註冊表**：後端建房/加入/離開/結算心跳（60 秒節流）登記到 `/rooms/REGST1/registry/{房號}`（players/createdAt/lastSeenAt/seq），房間結束刪登記；監控工具讀註冊表自動發現房間與玩家，刪房時登記一併刪除。登記失敗不影響遊戲。規格見附檔 09，驗證見附檔 13。

## 本次更新（2026-12-16）

- **AI 代玩託管＋斷線自動 AI 暫管＋音效＋對局精簡版面＋棋盤放大跟隨（使用者實機要求）**：①AI 代玩——對局中玩家按自己玩家卡片「交給 AI 代玩」把座位託管給 AI（state 玩家欄位 `aiControlled` 布林＋`aiReason:'manual'`，cmd `aiOn`/`aiOff`，裁判驗證 senderId 為座位本人），裁判輪到他以 AI 補位同策略＋`aiDueAt` 節奏自動擲骰/買地/跳過/建房/監獄/結束回合，玩家可切 app/關頁面，按「收回座位」立即歸還；其他玩家畫面同步顯示「🤖 AI 代玩中」；log 寫「🤖 <名字> 交給 AI 代玩」「<名字> 收回座位」。②斷線暫管取代斷線跳過——對局中玩家 `lastSeenAt` 逾 25 秒未更新判定斷線，裁判自動切 `aiControlled=true, aiReason:'disconnect'` 以 AI 策略推進其回合（不跳過、不卡住，房主斷線同樣適用，全員斷線由任一前端輪詢觸發結算照常推進）；重連（hello/任一 cmd/輪詢送達）自動收回並 log「<名字> 重新連線，收回座位」；主動代玩不因重連收回；標示區分「AI 代玩中」vs「斷線・AI 暫管」。③音效——Web Audio 程序化合成（不載外部音檔）：擲骰滾動/落定、逐格移動、買地、付租金、抽卡、入獄、領薪、輪到自己、勝利、按鈕點擊；首次互動才初始化 AudioContext；大廳與對局有靜音開關（localStorage `mono-sound`，預設開）；頁面隱藏停聲、回來恢復；觸發看 state/log 變化（遠端動作也響）；節流防疊爆。④對局精簡版面——進行中頂部一行精簡列（離開、房號小字＋複製、回合數、同步點＋seq、靜音、狀態摺疊鈕），診斷/連線膠囊收進「狀態」摺疊區預設收起（異常只在精簡列紅點＋⚠️，點開才看），玩家卡緊湊橫列，棋盤放大佔主要畫面，手機直式一屏看得到棋盤全貌＋擲骰按鈕；**「清除快取」只在加入大廳，對局畫面完全移除**（不收進摺疊區）。⑤棋盤視圖——預設放大跟隨（只見焦點附近約 8–12 格、角色中央偏下）/檢查地圖全圖切換，跟隨鏡頭跟著當前回合玩家棋子逐格平滑移動、回合切換平移至新回合玩家；雙指捏合以跟隨倍率為中心約 0.8–1.6 倍（不縮到全圖塞一屏）、單指拖曳平移（手動後暫停跟隨，按「回到角色」或回合切換恢復）、右下等角小地圖（玩家棋子點＋視口框）點按跳轉；路徑/地塊立體方塊精緻渲染（頂面圖示貼齊平面、地名木牌、價格、房屋小方塊、擁有者徽章＋旗幟、棋子光圈、當前回合格脈衝高亮）；transform 平移縮放不重排。假完成新增第 ㉔ 項「宣稱 AI 代玩但玩家離線回合不推進」與第 ㉕ 項「宣稱斷線託管但離線玩家回合被跳過或卡住」。

- **全協定常數一致性稽核（實機踩過頭像索引不一致後，使用者要求「對方資料、參數、所有的格式大家都要一致性」）**：跨副本共享的每一個資料、參數、格式都逐項列出精確值定死在資料模型「協定常數總表」——棋盤 40 格（格序/地名/價格/色組/色碼/建房價）、租金與經濟公式、機會/命運共用卡組 12 張（卡號→文案→效果逐張）、頭像 0–7 對照表、玩家色座位對照、起始金/薪水/保釋金、回合逾時值域與預設、在線/斷線/AI 節奏參數、房號字元集與長度、Firebase 路徑與包裝、state/cmds 欄位與型別與值域、cmd `type` 值域、log/notices 格式與上限、seq/ETag/lastCmdKeys 規則、protocol/boardId 標記、骰子/doubles/監獄規則、破產與勝利判定、AI 名字與策略門檻。稽核同時修正藍圖舊文與實際結算不符三處：cmd payload 欄位是 `type`（不是 `action`，值域見總表）、卡片移動後結算新格可連鎖抽卡（深度上限 3，不是「不再抽卡」）、破產時房屋一律清除（地產轉債主、房屋不轉）。驗證清單新增「協定常數逐項比對」，假完成清單新增第 ㉓ 項「協定常數與藍圖不一致（任一參數差一點）」。任何常數要改，必須換 `boardId` 或 `protocol` 並全副本同步升級，不得單一副本自行調整。

- **頭像/顏色索引跨副本不一致（實機踩過：同一房間 state 寫房主 avatar=3、客人 avatar=7，房主副本畫面顯示倉鼠＋草莓，朋友副本畫面卻顯示老虎＋獨角獸，log 還寫「🦄 客人加入房間」——名字對、頭像不對）**：根因是 `avatar` 是協定欄位（只傳索引），但索引→圖案對照表只在藍圖寫了一串 emoji、沒有逐索引定死，每個 Muse 建置副本時排序/選圖不同，同一索引在不同副本畫出不同頭像；玩家色同理（藍圖色碼與實際副本不一致）。修法（規格定死，見資料模型「協定常數」）：①頭像對照表逐索引定死 **0=🐰兔子、1=🐶小狗、2=🍑桃子、3=🐹倉鼠、4=🦄獨角獸、5=🐧企鵝、6=🤍白心、7=🍓草莓、8=🦌鹿（底色 #e3f2fd）**（含粉彩底色 hex），所有副本渲染、頭像選擇器、hello 傳送、log 文案、戰績顯示一律用這張表；**索引不可重排、不可換圖**，新增頭像只能往後加（索引 8 起）並換 `boardId` 或 `protocol`，自訂頭像集合同理視為協定變更；②玩家色定死 **座位 0=`#e53935` 紅、1=`#1e88e5` 藍、2=`#43a047` 綠、3=`#fb8c00` 橘**，入座時寫入 state `color`；③**渲染一律以 state 的 `color` 為準，不得用本地座位序顏色覆蓋**（state 缺 `color` 才依座位序補 canonical 色）；裁判移除玩家、開局、接管舊狀態都不得把既有玩家顏色重排成座位色。假完成清單新增第 ㉒ 項「頭像/顏色索引跨副本顯示不一致」。

- **跨副本 state 寬容解析（實機踩過：朋友副本是其 Muse 照藍圖建置，寫入 Firebase 的 state 包裝/欄位與本副本驗證器預期不一致，客人加入連續 9 次輪詢都顯示「state 格式不正確」、房間在中繼上卻入不了座）**：根因是驗證器太嚴——只認 `{data:JSON字串}`＋`players` 陣列＋`phase` 字串，朋友副本只要包裝不同（`data` 是物件未 stringify、state 物件直接存節點、包裝欄位叫 `state`/`json`/`payload`）、`players` 被 RTDB 存成物件 map（`{"0":{…}}`）、階段欄位叫 `status`、或缺欄位，就整房被拒。修法（規格定死）：①**寫入一律 canonical**（欄位清單見資料模型，包裝 `{data: 狀態JSON字串, at}`，狀態帶 `referee:true`）；②**讀取一律寬容**——包裝欄位 `data`/`state`/`json`/`payload` 的字串或物件、無包裝的 state 物件、雙層 JSON 字串都接受；缺欄位給預設（players 缺→空陣列、phase 缺→依 `started` 推導或 lobby、金額缺→1500、位置缺→0…）、多欄位保留忽略（寫回時不弄丟對方欄位）、同義欄位轉換（`status`→`phase`（waiting→lobby、finished→ended）、`seats`/`members`→`players`、`cash`→`money`、`avatarIdx`→`avatar`、`senderId`→座位 id `fb:<senderId>`）、型別差異轉換（數字字串→數字、players/dice/log 物件 map→陣列、owners/houses 陣列→map）；③**只拒真正無法解析的 JSON**（字串 parse 失敗或結果不是物件）才回 `malformed`，欄位缺失/包裝不同絕不算格式錯誤；④非 canonical 的外來格式由裁判接管結算（不走舊版房主只讀路徑），寫回時修復成 canonical，客人照常入座、房主名字/頭像保留；舊版 canonical 格式且同步新鮮才只讀不結算。前端 state 正規化同樣寬容。假完成清單新增第 ⑳ 項「跨副本 state 格式不一致就拒絕入座」。

- **名字必填就地提示＋state 格式錯誤自動恢復（實機踩過：朋友副本名字欄空白按「加入房間」完全沒反應、靜默失敗，加入後顯示預設「玩家」；房主端 state 已合法入座，畫面卻卡在「state 格式不正確」不自動恢復）**：①名字欄位標「（必填）」並常駐提示（房內會顯示這個名字、空白不能入座）；名字空白（trim 後為空）按加入／開房／用房號開房／重新主持／房號欄 Enter，**必須**就地亮紅框＋名字欄下方提示「先輸入名字，才能加入房間/開房」＋畫面捲動到名字欄並聚焦，**絕不靜默沒反應、絕不默默用預設「玩家」入座**；輸入非空白名字即清除紅框與提示。貼上房號成功但名字空白時，貼上提示要明說先輸入名字並同樣亮紅框；重連標記存在但沒名字時回大廳要明說先填名字再加入，不得靜默。②後端讀 state 必須區分「尚未建立」（state 節點不存在）與「格式壞掉」（只有 JSON 真正無法解析才算；包裝不同／缺欄位／同義欄位一律寬容接受，見下方跨副本寬容解析條目與資料模型 canonical schema），`fbReferee` 回 `malformed` 欄位；開房初期 state 尚未建立顯示「房間建立中／等待房間建立」，不是格式錯誤。③前端 state 格式錯誤只在**連續多次輪詢（建議 4 次、約 7 秒）都無效**時才顯示；任一次輪詢拿到合法 state 立即清除所有同步/開房錯誤、重置連續無效計數並同步；`found=false` 且 HTTP 200 的成功輪詢也要清掉殘留錯誤（舊版此分支不清錯誤，錯誤卡死在畫面）；412 結算競爭不是格式錯誤，顯示同步重試、不累計格式錯誤次數。假完成清單新增第 ⑱ 項「名字空白按加入/開房靜默沒反應」與第 ⑲ 項「state 格式錯誤卡死不自動恢復」。

- **後端裁判架構（實機回報：房主頁面必須保持前景的話 Firebase 沒意義；客人顯示預設「玩家」與預設頭像）**：結算從房主裝置移到後端。規格定死：①狀態權威在 Firebase `/rooms/{房號}/state.json`（`{data: 狀態JSON字串, at}`，狀態內帶 `seq` 版本號與 `referee:true` 標記）；②指令經 `/rooms/{房號}/cmds` 佇列（客人/房主都用 `fbGuestSend` 送 hello/cmd/leave，hello **必須帶 name + avatar**）；③結算 action `fbReferee`（任一玩家的副本後端都可執行）：讀 state（帶 `X-Firebase-ETag`）＋cmds → 套用未結算指令（狀態內 `lastCmdKeys` 環去重，刪指令前崩潰也不重跑）＋時間推進（AI 到期、回合逾時、斷線 25 秒跳過、在線判定 lastSeenAt）→ `seq+1` 後以 `if-match` ETag 條件寫回（412＝別的後端先結算，重讀重套，不重複結算）→ 刪除已處理指令；無變化不寫回。**指令佇列挑選/刪除（實機踩過：刪已處理指令用 fire-and-forget 沒等完成，佇列卡在最舊 50 個、lastCmdKeys 同批 key 重複，後來的 leave 指令排在後段永遠讀不到）**：結算先濾掉已處理（key 在 lastCmdKeys）與過期指令再挑新的處理；刪除已處理指令必須全部 await 完成（禁止 fire-and-forget）；`lastCmdKeys` 不得出現重複 key。**leave 認領**：代送 leave（未知 senderId 帶名字）可認領 AI 代管中的同名座位（在線未代管的座位不得被代送踢掉）；前端送 leave 後必須等裁判確認（state 座位 left=true）才顯示離開成功，不得送出即宣稱離開。④開房 action `fbCreateRoom`：無狀態建新局（房主名字頭像入座）、同房主回來原樣續局、舊版房主狀態同名接管成裁判、別人主持中回 conflict 明說、逾 30 分鐘未同步可覆蓋新局；伺服器既有房間 seed 認領恢復保留。⑤舊版相容：舊版房主狀態同步新鮮（2 分鐘內）裁判只讀不結算，逾時未同步裁判接管續局；舊版客人 hello 進同一佇列照樣入座，裁判套用其 name/avatar，**預設「玩家」或空名不得覆蓋既有座位真名**；客人端座位名字/頭像與本機設定不一致時重送 hello 自我修復。⑥前端只顯示/送指令/約 1.8 秒輪詢 `fbReferee` 同步（送指令後立即結算一次）；身分用 localStorage 穩定 senderId 認領座位；房主離線時任一在座玩家可代行開始/補 AI/移除/逾時/再來一局（裁判驗證：房主本人，或房主離線＋在座玩家）。⑦MQTT/Nostr/同源輪詢傳輸與房主端引擎不再使用（舊 actions 可保留相容，UI 不得再依賴房主在線）。假完成清單新增第 ⑯ 項「房主關頁面遊戲就停卻宣稱後端裁判」與第 ⑰ 項「客人顯示預設名字/頭像卻宣稱入座正常」。

- **Firebase 後端代理修復（實機踩過：沙箱實測通過、真實 muse.ai 環境全滅）**：客人手機在 muse.ai 開空間加入房間，同源 HTTP 輪詢通，但 MQTT broker 0/4、Nostr relay 0/4、前端直連 Firebase REST fetch 全部 `Failed to fetch`。根因：真實 muse.ai 空間 iframe 的 CSP `connect-src` 只放同源，跨源 WebSocket 與跨源 fetch 一律被擋；建置沙箱沒有這層 CSP（且測試 harness 把 Firebase 網域鏈到真實網路），所以沙箱「正式資料庫跨副本實測通過」在真實環境不成立——**沙箱通過不等於真實 muse.ai 通過**。修法（規格定死）：前端**禁止直連** Firebase（及任何外部中繼的 fetch/WebSocket 都要假設被擋），Firebase 中繼一律走空間後端 action 代理——`fbHostSync`（房主單一 sync 迴圈：發布 state/heartbeat、ack 刪除已處理指令、取回待處理 hello/cmd/leave 合併一 call）、`fbGuestSend`（客人寫 hello/cmd/leave 進指令佇列）、`fbGuestPoll`（客人讀 state＋heartbeat）；後端 fetch 固定資料庫網址＋`/rooms/{6碼房號}` 路徑，**不接受任意 URL/路徑**（避免變成開放代理），房號格式與 payload 大小在 action schema 驗證。每個副本的後端連同一顆 RTDB，跨副本相遇不變；指令 ack 制＋前端去重，避免重複處理。診斷文案同步改：Firebase 列標明「經後端代理」，不得再寫「走一般 HTTPS」誤導（前端根本連不出去）。假完成清單新增第 ⑮ 項「前端直連外部中繼未在真實 muse.ai 環境驗證 = 未完成」。
- **Firebase 跨副本中繼傳輸（第四條傳輸，實機踩過：客人手機網路連 443 的 WebSocket 升級都被擋，MQTT 與 Nostr 雙雙 0/4，同源輪詢又跨不了副本）**：跨源 HTTPS（443）REST 輪詢，不走 WebSocket、不限副本，房主客人不在同一後端也遇得到。規格：①房主開房即常駐 Firebase 中繼——狀態 PUT `/rooms/{房號}/state.json`（`{data: 狀態JSON字串, at}` 包裝，RTDB 會把陣列存成物件、丟空值，直接存狀態物件會弄壞 players/dice/log）、每 5 秒 PUT `heartbeat.json`、每 1.2 秒輪詢 `cmds.json` 取客人 hello/cmd/leave 後逐筆 DELETE（逾 2 分鐘指令丟棄，開房先清同房號殘留 cmds）；②客人 broker 6 秒仍 0 連上（或 12 秒未收到 state）與同源輪詢並行自動啟動 Firebase（也可手動按「改用 Firebase 跨副本中繼加入」），POST（push）hello/cmd/leave 到 `cmds.json`、每 1.2 秒輪詢 state＋heartbeat，四條傳輸先到先贏（座位 id 以傳輸前綴鎖定，如 `fb:`）；③診斷明說實際傳輸路徑、Firebase 房主心跳與客人數；REST 回 401/403 顯示「Firebase 規則未開放」並附開放方法，心跳逾 10 分鐘顯示「房間已結束」，不得無聲失敗；④共用中繼資料庫 `https://monopoly-relay-default-rtdb.asia-southeast1.firebasedatabase.app`（公開中繼、無金鑰，所有副本用同一顆才能跨副本相遇；自建資料庫者全體玩家必須換用同一顆，並照功能規格的規則 JSON 開放 `rooms` 路徑）；⑤免費 Spark 方案為硬上限（每月下載 10GB、儲存 1GB），一局約 30–50MB，不綁帳單不會產生費用，額度用完只會暫停。假完成清單新增第 ⑭ 項。（注意：本項原寫的前端直連 REST 機制已被上方「Firebase 後端代理修復」取代——前端不直連 Firebase，一律經 `fbHostSync`/`fbGuestSend`/`fbGuestPoll` 後端代理，PUT/POST/GET/DELETE 由後端代為執行。）
- **加入按鈕硬化（實機踩過：broker 預熱 0/4 時按加入沒反應）**：按「加入房間」必須立刻顯示連線中並切連線畫面，不可等任何傳輸連上才切畫面；房號填滿時預熱提示要明說「0/4 也可直接加入、會自動切備援」；連線啟動任何路徑失敗都要顯示錯誤原因與回大廳／重載，禁止靜默無反應（點擊後畫面完全沒變＝缺陷）。假完成清單新增第 ⑬ 項。
- **同源 HTTP 輪詢保底傳輸（實機踩過：客人手機網路連 443 的 WebSocket 都被擋，MQTT 與 Nostr 備援雙雙 0/4）**：部分手機網路或瀏覽器環境會擋 WebSocket 升級，443 也救不了。第三條傳輸規格：①房主開房即常駐經空間後端 actions 中繼（發布 state、收客人 hello/cmd，訊息佇列存後端）；②客人 MQTT 連不上 6 秒自動啟用輪詢，三條傳輸（MQTT／Nostr／輪詢）先到先贏、互不等待；③診斷明說目前走哪條、輪詢房主心跳、跨源 HTTPS 探測結果（分辨 WS 升級被擋 vs 跨源被擋）；④**限制明說**：輪詢中繼在本空間副本後端，房主與客人要在同一後端（同一空間或分享開啟）才遇得到；朋友在自己副本跨副本加入仍靠 MQTT/Nostr，診斷文案必須明說，不得宣稱輪詢能跨副本；⑤後端中繼須防冒充（sender 綁定）與搶房主綁定。假完成清單新增第 ⑫ 項。
- **貼上房號按鈕**：大廳房號欄旁「貼上房號」按鈕，按下讀剪貼簿、去空白轉大寫只取英數字填入 6 碼；剪貼簿讀取失敗顯示手動貼上提示，不可靜默失敗；觸控目標 ≥44px。
- **清除快取按鈕（實機踩過：舊快取/舊副本顯示舊介面，被誤判成修復沒生效）**：大廳與房間頁右上角加「清除快取」按鈕，旁邊註明保留範圍（房間、戰績與房主憑證保留）；按下先跳確認說明（會清什麼、保留什麼，清完自動重載）；只清 Cache Storage 與 sessionStorage 的重連暫存（`mono-rejoin`、`mono-rejoin-auto`），**絕不清 localStorage 的 `mono-*` 鍵**（`mono-session`、`mono-host-secret`、`mono-client-id`、`mono-name`、`mono-avatar`）——清掉房主憑證會讓房主無法認領既有房間、客人重連 reclaim 失效；清完自動重載並顯示「✓ 快取已清除」提示；房主清完照常認領。清除範圍硬規則見「前端本地狀態」一節，假完成清單新增第 ⑪ 項。
- **Nostr relay 443 備援傳輸（實機踩過：客人手機網路非 443 埠被擋、MQTT broker 全連不上）**：公開 MQTT broker 多走非 443 埠（8084/8884/8081 等），部分手機網路會擋非 443 連線，客人端 broker 長時間 0/4 且重連也沒用。備援規格：①客人 broker 連不上（6 秒仍 0/4）或加入後 18 秒未收到房主 state，自動切換 Nostr relay（wss 443）備援傳輸，也可手動按「改用備援傳輸」立即切換；②房主端常駐監聽備援通道（開房即同時聽 MQTT 與 Nostr，客人走哪條路都接得到）；③備援通道直接加密傳送 hello/state/cmd 訊息本身，不需要 WebRTC 資料通道（信令與資料同路，避開 ICE/NAT 問題）；④訂閱 ID 每頁隨機，topic 與加密金鑰以 PBKDF2 10 萬次迭代自房號衍生（房號即共享秘密，金鑰不寫死、不上傳）；⑤狀態列與診斷摘要逐個列出每個 broker 的埠、close 代碼、error 次數與探測結果，並標示目前走 MQTT 還是備援、備援 relay 連通狀態；⑥房主是舊版（無備援監聽）時，客人診斷文案明說「房主版本較舊、未開啟備援監聽，請房主更新空間後重新主持」，不要只顯示連不上。
- **連線修復規格**（實際踩過「朋友填房號永遠連不上」）：①**Trystero API 版本一致性**——內嵌的 vendor 版本與呼叫寫法必須一致（舊版 `makeAction` 回傳陣列、`onPeerJoin` 以呼叫方式註冊；新版寫法不同），版本不符時 hello/state/cmd 訊息會全被吞掉、客人永遠收不到房主狀態且表面看不出錯；驗證清單新增「客人端實際收到房主 state」檢查。②**舊後端房間遷移**——P2P 房號制下，舊後端遺留房間需房主憑證認領/重新主持流程（原裝置憑證、無憑證提示、防搶房），舊房號保留、原大廳玩家與設定延續。③**加入流程**——加入按鈕不得因房間清單狀態灰掉、房號正規化、25 秒未收到房主狀態的診斷分類（信令未連上／未發現房主／既有房間房主未主持）＋重試與回大廳。④**連線狀態顯示**——信令燈號、broker n/4 逐一標記、peers 數、ICE/連線狀態、房內人數、最後同步時間、玩家連線中/斷線標籤。⑤**驗證要求**——雙瀏覽器同房號實測（加入、擲骰買地、雙邊逐欄一致）；公開 broker/TURN 真實網路連通需實機驗證，沙箱導向本機 broker 的測試不算真實網路通過。
- **客人連線修復（實機踩過：房主端 broker 連得上、客人端長時間 0/4）**：①MQTT 連線逾時改 **8 秒**快速回收重試，不可用函式庫預設 30 秒（逾時太長會讓客人卡在「連線中」半分鐘才失敗）；②每頁隨機 clientId——同一裝置同時開房主頁與客人頁時，固定 clientId 會讓兩邊互踢、broker 連線反覆斷開；③客人填滿 6 碼房號就先預熱 broker 連線（預先連信令，按加入時直接進房，縮短等待）；④加入後 15 秒 broker 仍 0/4，自動重連一次；⑤連線卡提早顯示「手動重試」按鈕，不要等診斷分類出來才給重試。另：房號旁加複製按鈕（房間頂欄、等待大廳、既有房間卡，按下顯示「已複製」）；等待畫面不得殘留已移除的網頁版連結或文案（網頁版移除後，空間內指向它的連結要一併清掉）；舊快取/舊副本會顯示舊介面，實機驗證前要清快取重開空間，否則會把舊版誤判成沒修好。
- 多人機制改 **P2P 信令房號制**：前端內嵌 Trystero MQTT 信令（appId `muse-monopoly-2026`、room id `mono-<房號>`、brokers emqx/hivemq/mosquitto/eclipse），房主端跑遊戲引擎並廣播狀態，客人只送指令；房號在任何空間副本都有效，不再需要 Muse 空間分享或單一副本後端房間表。棋盤/卡片/租金等常數改為 canonical P2P 協定常數（`boardId:'mono-web-v1'`），所有客戶端一致才能同房互通；AI 補位與回合逾時由房主端執行，戰績由房主端寫入本空間副本（`recordp2presult` 冪等寫入）。假完成清單新增「房號在不同副本找不到房間」檢查項：必須兩個不同副本/環境實測同房號加入。
- 補齊**防偷懶全套**：更新檢查取檔改**防 CDN 快取**（先用 GitHub API 取最新 commit SHA 再抓 commit 固定連結，禁止只抓 main 的 raw 判定；API 不通退用加時間戳 main raw 時須連續兩次抓取指紋一致）；判定回報須貼版本行原文＋雙指紋＋commit SHA，只說「完全相同」沒貼證據視同未檢查；完成判定改**證據制**（宣稱完成附截圖／實測紀錄，無證據視同未完成）；套用規格後立刻實跑播種（連線/對局類規格套用後立刻實跑一局：開房→第二端加入→完成至少 2 回合，不得只改文案或只測沙盒）；注意事項新增「假完成」防呆清單必備五項（沒貼證據就宣稱相同、只改文案沒抓資料、只查原始碼宣稱修好、宣稱已同步未驗證目標、通知了就說已寫入）＋「模擬測試宣稱連線成功」（連線成功必須真實兩端連線證據，模擬/測試鉤子不算）；驗證清單「更新檢查附證據」與「P2P 跨副本房號」同步改為證據格式。
- （前版 2026-12-15）新增版本指紋與更新檢查強制流程、已套用藍圖版本紀錄（blueprintVersion）。

- 初版內容（2026-12-15）：單卡三步精靈詢問、伺服器權威狀態機、17 個裁判 actions、8 種人物頭像、原創 40 格棋盤與經濟公式、AI 補位、回合逾時、戰績排行、分頁與載入模式硬門檻、導覽與返回硬規則。

### 更新比對以附檔為準（只看主檔指紋＝假更新）

更新時逐份比對「已套用版本」與新版的附檔 SHA：任何一份附檔有變，該附檔的新要求就必須套用到空間並重跑該附檔對應的驗證（例如踩坑紀錄新增版面條款，就要修版面並附截圖證據；驗證清單新增門檻，就要補齊證據）。禁止只比主檔指紋或只看主檔差異就宣稱「只有清單修正、無功能變更」——主檔只是目錄，功能要求都在附檔。完成卡要逐份列出：哪幾份附檔有變、各自套用了什麼、驗證證據在哪；附檔有變卻寫「無功能變更」＝未更新。

### 證據缺項＝未套用（防假更新污染基準）

更新完成與否以證據為準，不以宣稱為準：驗證清單中任何一項拿不出證據（截圖、計數、實跑結果），該次更新視為未套用，建置者必須補做到有證據為止。證據缺項時，「已套用版本」紀錄不准寫入新版指紋（避免假更新把比對基準寫成新版、之後逐份比對再也觸發不到未修的附檔）；證據齊全後才寫新版。完成卡逐份列出附檔比對：每份附檔舊 SHA→新 SHA、相同或不同、不同的套用了什麼與證據位置。宣稱「規格未變」但附檔比對表有不同、或證據缺項卻寫新版紀錄，都算假更新。

### 回溯稽核（紀錄被假更新寫壞時）

更新開始先稽核既有「已套用版本」紀錄：紀錄寫的版本，若拿不出該版驗證清單的證據（截圖、計數、實跑結果），視同未套用該版——本次更新必須把該版缺的證據與未做項目一併補齊，不得以「紀錄已寫該版、該附檔本次沒變」跳過。比對基準以「最後一個證據齊全的版本」為準，不是紀錄字面寫的版本。
