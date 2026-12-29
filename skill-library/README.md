# 空技能庫藍圖（Skill Library Blueprint）

這份藍圖說明如何建置一個技能庫空間：把助理學到的技能整理成可瀏覽的圖鑑，包含技能分類、收藏、使用紀錄、等級與組隊小遊戲。空間附帶圖片與音樂素材包，建置依據為同資料夾的編號附檔（01–14），內容包含更新紀錄、問卷、功能規格、資料模型、素材與限制、維護排程與驗證清單。

建置交接說明：這份主檔的連結與問卷答案是建置任務的內容，附檔與素材包則由建置流程依附檔清單的連結逐份自行抓取並核對 SHA-256。建置流程讀的是清單連結指向的原文，連結本身就是取得原文的路徑。規格與素材齊全後，建置照附檔內容進行。

建置前第一步：先逐題問完製作前問卷（含「要不要學習製作技能」），每題以選項卡問、附逐題讀回紀錄，才開始建置；「沿用預設一鍵確認」不算問完。問卷細節見附檔。

## 必做功能總覽（主檔即完整清單，附檔是細節）

以下每一項都是必做，缺任一項＝未完成；完成度檢測面板逐項對應。建置者即使只讀主檔，也要能照這份清單做齊；附檔提供每項的細節規格與數字。

1. 技能列表：分類瀏覽、搜尋、收藏星號、使用次數、改進紀錄、推薦區（助理推薦、使用者確認/略過）、候選技能；清單分頁載入（首屏約 15、捲動載入下一頁）；篩選兩層收斂（分段＋分類下拉，禁止橫向膠囊列）；排序雙向（編號小→大/大→小、使用次數多→少/少→多，標題同步顯示方向，細節附檔 03）；所有日期時間好讀格式（YYYY-MM-DD HH:mm，禁止原始 ISO 字串上畫面，數字格防切字；使用 0 次最後使用顯示「—」，細節附檔 03）；改進只算使用驗證驅動（實際使用後驗證發現錯誤並修正；技能觸發 bug 等非使用驗證驅動的修復一律稱「修正」不計改進，誤計扣回留更正，細節附檔 02、15 症狀 13）。
2. 模式切換：列表模式頂部精簡經驗條卡（Lv、EXP、稱號）右上「MMORPG ›」入口；MMORPG 模式點角色面板右上「☰ 列表模式」返回；首次開啟預設 MMORPG，重整維持上次模式。
3. MMORPG 角色面板：頭像動畫、EXP 經驗條（使用×10、學新技能×5、改進×5、任務×2）、HP 健康度、心情/親密度、成長階段稱號、六屬性（力量/智慧/敏捷/防禦/魅力/毅力）數值與實際效果。
4. 戰場：BOSS 與小怪、點打攻擊、技能出招、每日訓練任務、戰場展開/收起、BGM（和平/BOSS/狂暴）、情境提示行。
5. 主操作列：技能練功（選技能面板入佇列）、裝備、商店三按鈕永遠可見；捲離戰場出現底部黏性列；底部四格（技能練功/裝備/商店/組隊）。
6. 商店：底部滑出面板、像素商人與對話泡泡、道具/裝備/強化/外觀四分頁、外觀分頭像外觀與戰場背景兩子分類、購買自動裝備、帳本冪等、金幣餘額。
7. 裝備面板：像素小人＋六部位技能格（屬性對應、收藏並裝備一鍵）、部位裝備道具、物理/魔法雙攻防。
8. 技能樹：依屬性分區、節點點開詳情、熟練階級動畫（精通發光/大師粒子/傳說全屏）。
9. 組隊（Firebase 同步，照地產大亨同等硬規格）：組隊大廳、邀請碼、隊伍 BOSS 戰、隊員貢獻。大廳、隊伍傷害與聯軍一律走 Firebase Realtime Database，經空間後端 action 代理（前端直連 Firebase 網域＝失敗，iframe 同源限制下必然被擋）。資料結構寫死：大廳索引 `/rooms/LOBBY1/skillLobby`、隊伍房 `/rooms/{隊長邀請6碼}/skillParty`、聯軍房 `/rooms/{聯軍6碼}/skillRaid`，RTDB 規則只開 `/rooms/{6碼}` 讀寫（`$room.matches(/^[A-Z0-9]{6}$/)`，根目錄讀寫全關）。後端 actions 必備：`fbLobbyRead`／`fbLobbyWrite`／`fbPartySync`／`fbPartyDamage`／`fbRaidSync`／`fbRaidDamage`／`fbSyncCheck`。寫入一律 ETag 樂觀鎖（if-match）＋412 重讀重套、只寫變動欄位、累計傷害取 max 冪等（重送不重複計）；無變化讀取走 meta 快速路徑（seq 未變只回 meta，≤100 bytes 等級）。申請與核准走助理訊息附人物卡，核准後成員寫入隊伍房；隊長關閉招募大廳卡消失、重開卡回來；解散聯軍清大廳殘留卡與聯軍房。大廳生命週期（2026-12-21）：只列本週卡（week=本週一、台北時間週一正規化）、隊長身分鍵去重（Threads id 優先、否則名字＋等級，同鍵只留最新）、隊長入隊後招募卡自動下架且離隊不自動復活、清理冪等（讀大廳時正規化）、只下架索引不刪隊伍房資料、按鈕三態（申請加入／我的隊伍／已在其他隊伍）。GitHub 大廳檔案不是同步來源，傷害包只留手動備援。完成證據（缺一＝未完成）：fbSyncCheck 全 true 輸出（大廳卡寫入後讀回一致、隊伍總傷害＝成員加總、ETag 412 重試成功）、攻擊後 Firebase 房間總傷害更新且頁面一致、關閉招募後大廳卡消失截圖、meta 無變化回應大小數字、大廳生命週期讀回（索引只剩本週卡、無同身分鍵重複、被下架房間資料仍在、按鈕三態截圖）。房間註冊表必做：隊伍房/聯軍房建立、隊員加入離開、傷害同步心跳（60 秒節流，先讀登記判斷）由後端登記到 `/rooms/REGST1/registry/{房號}`（欄位 code、kind（skillParty 或 skillRaid）、players、createdAt、lastSeenAt、seq），解散隊伍刪登記；大廳 LOBBY1 不登記；登記失敗不影響組隊同步。讓監控能自動發現房間與隊員。細節見附檔 12、13；同步異常照附檔 15 症狀 10 修，監控看不到房間照症狀 15 修。
10. 寵物：寵物圖鑑、餵食、等級徽記。
11. 地下城與遠征：地下城入口卡與樓層進度、遠征地圖與獎勵。
12. 玩法說明：整螢幕全頁、3 步新手引導、屬性說明章節（數字以程式實際值為準）。
13. 排程 6 項：每日學習、定期檢查（含觸發間隔同步步）、練功觸發（跟隨設定）、每週維護、每月復盤、每日戰況卡（建立後查證啟用中）；每日戰況結算含使用紀錄對帳步（逐筆比對紀錄檔與空間、雙向修正、未入庫補登、結果一行回報），每週維護含完整對帳（細節附檔 08）。練功排程與定期檢查分離（2026-12-20，2026-12-21 改觸發方式）：練功排程的觸發間隔跟隨設定，不固定高頻喚醒做閘門檢查（固定 5 分鐘喚醒已被移除：每次喚醒都耗算力，未到期的喚醒全是浪費）。觸發分鐘數＝min（練功間隔， 檢查間隔>60 分鐘時取 60 否則檢查間隔）；每小時由閒置檢查排程讀 `getSettings` 後同步觸發頻率（設定改了下一小時自動跟上）。每趟先過 `claimTrainingRun` 閘門作安全網，依設定頁「練功間隔」（底部抽屜 5／15／30 分鐘＋1／2／3／6 小時共 7 值、未設定預設 60 分鐘、選完即存，顯示上次/下次練功時間；已存設定不因預設變更被覆寫）到期（上次練功＋間隔）且佇列有待練才執行；未到期安靜結束，到期佇列空不更新上次執行時間。檢查間隔未設定預設同為 60 分鐘。**排程清單鎖定（2026-12-21）**：技能庫排程只准藍圖清單內的 6 項（每日學習、定期檢查、練功觸發、每日結算/戰報、每週維護、每月復盤），清單外排程一律禁止新增；大廳招募狀態由定期檢查順帶處理，不另建大廳招募檢查排程（細節附檔 08）。練功成果清理（刪修改時間逾 3 小時的成果檔＋清空的目錄）併入練功排程每趟執行，不另建清理排程（獨立清理排程已移除，不要建兩個練功相關排程）。完整檢查照「檢查間隔」執行（設定頁選擇器 8 選項：15／30／60 分鐘＋1／2／3／6／12／24 小時；≤60 分鐘用時鐘刻度對齊判定到期、>60 分鐘用 `getSettings` 的 `checkDue` 判定、完成後呼叫 `recordPeriodicCheck` 記錄），練功不被檢查間隔綁住（細節附檔 01、13、14）。**排程指向正式空間（2026-12-29）**：全部排程一律綁正式空間（使用者實際使用的那一份），不得指向測試副本或舊副本；改指向後逐支讀回啟用狀態，正式空間缺的 action 先補齊並實測通過再綁排程，不得綁到缺 action 的副本讓排程空跑（細節附檔 08）。
14. 素材包：圖像包與音樂包各自獨立詢問、預設使用原版；使用時逐檔 SHA-256 驗證（圖像 452 檔、音樂 35 檔），不符停下回報。
15. 完成度檢測面板：設定頁逐項 true/false（對應以上 1–16 的關鍵項，含「載入不閃 0／定向失效」實測項（計數載入中保留舊值或佔位符、熱路徑不觸發全表失效，細節第 16 項）、「組隊 Firebase 同步」實測項、「房間註冊表」實測項、「練功觸發跟隨設定」實測項與「排程清單與間隔預設」實測項（排程集合與藍圖清單逐項一致、多一條少一條 false；未設定預設檢查/練功皆 60 分鐘；練功選項 7 值齊全；觸發 ≤60 分鐘）——四件證據齊全才 true：排程清單讀回觸發存在且啟用、getSettings 兩間隔算出的期望觸發分鐘數與實際一致、實跑 skipped/executed 證據、改間隔後同步跟上；實際讀 `/rooms/REGST1/registry/{本隊房號}` 確認登記存在且 players 為目前隊員才 true）＋藍圖指紋，實際量測、false 紅字。含「字級收斂」實測項：全空間字級只用四階 32/20/14/12px（主標題/大數字 32、區塊標題 20、內文 14、輔助小字 12，最小 12px，禁止更小字級與階外任意值）；面板逐頁（列表/詳情/戰場/商店/裝備/組隊/設定）掛載時實際掃描 computed font-size 集合登錄彙總，缺頁或出現階外字級即 false，並登錄逐頁實測證據。細節見附檔 14、驗證見附檔 12、修補見附檔 15 症狀 14。量測登錄一律原子合併（以「畫面＋項目」為鍵逐項合併，禁止整包覆寫互相蓋掉）；面板開啟有未實測項就自動實掃全部畫面（約 10 秒），不用逐頁逛。驗證見附檔 12「面板量測登錄原子合併」、修補見附檔 15 症狀 17。
16. 載入穩定與失效防範（2026-12-29 實測補）：所有計數（技能總數、收藏數、戰場與組隊人數等）在載入完成前保留舊值或顯示佔位符「—」，禁止以空陣列或未載入狀態算出 0 閃爍，戰場計數同樣適用。查詢失效一律定向到受影響的查詢，禁止全域失效重抓技能全表；探針／量測登錄不觸發失效，組隊聯軍同步、戰鬥結算、藍圖檢查、設定寫入等熱路徑只失效自己影響的查詢。主要查詢快取約 60 秒；輪詢照規格間隔執行，無新資料（meta／版本未變）只回輕量回應、不重載全表，畫面不得每幾秒整頁重新載入。驗證見附檔 12、修補見附檔 15 症狀 22。


修補手冊直達：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/15-repair-manual.md（出問題先開這份對症狀編號修，不要整份重讀）
## 附檔清單

本藍圖由主檔與編號附檔組成，附檔內容為建置依據，下表列出各附檔的主題與核對雜湊。

| 附檔 | 內容 | SHA-256 |
|---|---|---|
| [01-updates.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/01-updates.md) | 本次更新（2026-12-16）、製作前先詢問使用者（情境式問卷）、原版素材包（圖像包＋音樂包，問卷第 2、3 步分別選「使用」時） | `f19fc70781613b6d85c3eb166938bf748d44a03717fc58a3f281da224dfe8187` |
| [02-method.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/02-method.md) | 製作方法（順序）、製作時用到的技能（開工前先詢問是否學習）、資料模型 | `b352e20bcf6ff50731b6f364d3ac0f2906948922660bfd2bb7558aac2adc64dc` |
| [03-features.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/03-features.md) | 功能規格 | `3361aa4588ba2101f3c2366c5d3df1b8387933c297c0c4f118b8d9881a9f25fe` |
| [04-features-b.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/04-features-b.md) | 功能規格 | `2ea8e6e8a6f2e83b1cdc0bd59e3f8ff14c4047722a9302fb3b89fce4e5881b31` |
| [05-features-c.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/05-features-c.md) | 功能規格 | `d0bfe07a7c29e461a2c0016dd82f7bfbbf522601202d5c3383ee13d1beb313ff` |
| [06-features-d.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/06-features-d.md) | 功能規格 | `a84d3cb2c85ba0344b1f0defbd1671ec7f02d31131ab8833463f4220ef1f8813` |
| [07-features-e.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/07-features-e.md) | 功能規格、Actions 清單、助理維護規則（寫進你自己的工作守則） | `67c94103678fda551e70f42b744701b2187c8b276bc262e8322e35a152253b92` |
| [08-daily-schedules.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/08-daily-schedules.md) | 每日學習排程（建議設定）、助理維護排程總表（建好後每一項都要設定，不要跳過）、美感升級步驟（安裝後必做，之後每週維護） | `6eaae8830a936bfebf2c9c298005d5070b382d38c1ae31799afc4cb125eee1a6` |
| [09-pitfalls.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/09-pitfalls.md) | 注意事項（實作坑，逐條避開）、空庫起始狀態 | `72339fa2134a814456aafab5dccfeab234819cc5542705797487fd66b1f4c55e` |
| [10-update-flow.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/10-update-flow.md) | 如何更新既有空間（更新檢查強制流程）、去識別化要求 | `ae13bc5103bf8f2e7e812de9a9e6944a8bfb095dfb22ed35d0671bed362f16c2` |
| [11-verification.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/11-verification.md) | 重建驗證清單 | `17d2644aca1669ccaccff84af2e4032fab552ec669d5af4919031ad0e8b16d4e` |
| [12-verification-b.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/12-verification-b.md) | 重建驗證清單、2026-12-13 更新：聊天卡片系統與好友組隊大廳 | `f9f6141b4cdd57d9157510a3efa90bf962bc255e96ecb2f8d5ff1b1c44cd08aa` |
| [13-version-supplement.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/13-version-supplement.md) | 2026-12-13 補強：版本、更新與開局學習、流程補完（2026-12-13 檢查後補上）、旁白與像素動圖實作規格（照抄可重現）、技能進化技巧（多用才會變強） | `3122642d2971ba978107749a03f80218a97929d89bd3ebb46dae4e0a7789d071` |
| [14-style-checklist.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/skill-library/14-style-checklist.md) | 風格樣式檢驗清單（逐項驗，缺一不可） | `35ef8e1c954478082a4f685f8af86457883d36ae7d361abc7496324aa6f413f2` |

指紋計算方式：依主檔 README.md、01 至 15 附檔順序串接全文計算 SHA-256，計算時把主檔指紋欄位視為佔位字串 `________`，取前 8 碼。附檔 SHA-256 為各附檔全文雜湊，可逐檔驗證讀到的內容是否完整。


版本指紋：`71aac54f`（主檔＋全部附檔依編號順序串接後計算，計算時指紋欄位以佔位字串 ________ 代入）

| 15 | `15-repair-manual.md` | 8a13772315cceae368de505dc9193a8cb01f21ba31793951bb4895b3dac5e67a | 附檔 |
