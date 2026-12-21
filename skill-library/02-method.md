# 空技能庫藍圖附檔：02-method.md

> 本檔是主檔 README.md 的必讀附檔（製作方法（順序）、製作時用到的技能（開工前先詢問是否學習）、資料模型）。缺讀本檔視同未讀完藍圖。

## 製作方法（順序）

1. 建 fullstack 空間與資料表（見下方資料模型），先寫 actions 再做 UI。
2. 列表模式：分類列表、排序、搜尋、詳情頁。
3. 收藏與分享：星號收藏、收藏滑出頁面、連結版分享（單一/多選/整個類別）。
4. 使用紀錄與推薦：使用次數統計、連結健康檢查、推薦區、候選區。
5. MMORPG 模式：角色面板（EXP 曲線經驗條、養成元素、像素圖示全套）、任務區、技能樹、成就牆。
6. 驗證：用真瀏覽器在手機尺寸實測每個互動，並驗證正式資料（筆數、收藏狀態、分享內容），不要只看 code 就宣稱完成。

## 製作時用到的技能（開工前先詢問是否學習）

下面這些技能是原作者製作這個空間時實際用到的。開工前先用選項按鈕問使用者要不要學習（流程見開頭「第一步」）：選先學習就逐一打開連結讀 SKILL.md、存成自己的 custom skill 並實際套用，品質會接近原版；選不用就先講明代價（觸控熱區與安全區沒處理好、抽屜滑動穿透、分享失敗沒有備援、或驗證只看 code 沒實測），照規格做、驗收更嚴格。之後做這類工作時優先使用這些技能。

| 技能 | 用途 | 連結 |
|---|---|---|
| mobile-design-system | 手機硬規則：44px 觸控熱區、安全區避讓、抽屜防穿透、表單 16px 防縮放 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/mobile-design-system/SKILL.md |
| mobile-design | 版面審查方法：結構化 critique、P0–P3 嚴重度分級、狀態與邊界情況補齊 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/mobile-design/SKILL.md |
| mobile-app-ui-design | 8 點網格、拇指熱區、60/30/10 配色等行動介面設計律 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/mobile-app-ui-design/SKILL.md |
| impeccable | 出貨前介面審查：反模板感、逐元件打磨、啟發式評分 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/impeccable/SKILL.md |
| browser-testing-with-devtools | 真瀏覽器實測驗證：用 console/network/DOM 證據確認頁面行為，修完同路徑重測 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/browser-testing-with-devtools/SKILL.md |
| verify_production_delivery | 正式環境驗證：交付前查正式資料筆數、篩選、入口與手機版面，不靠沙盒結果宣稱完成 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/verify_production_delivery/SKILL.md |
| hermes-evolution | 技能生命週期設計：使用紀錄、候選升級門檻、封存不刪除、閉環學習 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/hermes-evolution/SKILL.md |
| performance-optimization | 量測找瓶頸再修：先量數字、只修真瓶頸、修完重測 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/performance-optimization/SKILL.md |
| pixel-asset-master-skills | 像素素材製作：MMORPG 模式的點陣圖示與像素風邊框 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/pixel-asset-master-skills/SKILL.md |
| game-balance-analysis | 遊戲數值平衡：EXP 曲線與成長節奏設計，先定平衡目標、用三原型模擬驗算到達天數再定參數 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/game-balance-analysis/SKILL.md |
| pixelforge | 純 Python 像素產圖：逐像素產 16×16 圖示、鎖定色票、產完跑 QA（孤兒像素/色票一致/輪廓清晰） | https://raw.githubusercontent.com/chars-muse/muse-skills/main/pixelforge/SKILL.md |
| game-feel | 打擊感分級回饋：small/medium/large 回饋包（trauma 震屏、hit-stop 凍幀、粒子、閃光、擠壓拉伸）與減震減閃無障礙開關，怪獸撲擊/擊退/晉升動畫的強度依據 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/game-feel/SKILL.md |
| game-audio | Web Audio 零音檔合成音效：playTone/playNotes/playNoise 配方（升級琶音、命中低擊、爆炸噪聲、得分雙音、點擊音）、手勢解鎖、master 總線與靜音持久化 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/game-audio/SKILL.md |
| frontend-design | 前端視覺設計：版面層級、色彩、字體、間距系統 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/frontend-design/SKILL.md |
| ui-ux-pro-max | UI/UX 設計指南：元件規格、配色、字體配對、無障礙 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/ui-ux-pro-max/SKILL.md |
| motion-design-skill | 動態設計原則：轉場、微互動、動畫節奏 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/motion-design-skill/SKILL.md |
| pixel-art-studio | 逐像素手繪：角色/圖示像素圖、色票管理 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/pixel-art-studio/SKILL.md |
| accessibility-wcag | WCAG 2.2 無障礙：對比、觸控目標、焦點、減動 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/accessibility-wcag/SKILL.md |
| game-economy-designer | 遊戲經濟設計：faucet/sink 分類、存量流量建模、通膨監控，金幣收入/商店/強化定價的平衡依據 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/game-economy-designer/SKILL.md |
| chat-card-reporting | 聊天卡片通知與工作報告通用規格：通知卡/工作報告卡/新技能上架卡/心跳卡的內容與呈現硬規則（防切字、不靠 JS、數字查證）；本藍圖的新技能卡樣式以本藍圖統一閃亮骨架為準，通用規則照此技能 | https://raw.githubusercontent.com/chars-muse/muse-skills/main/chat-card-reporting/SKILL.md |

## 資料模型

### skills（技能）

| 欄位 | 型別 | 說明 |
|---|---|---|
| slug | string | 唯一識別，kebab-case |
| name | string | 英文名 |
| nameZh | string | 中文顯示名 |
| category | string | 分類（UI 依此分組；取值照「類別體系」的建議類別，不要自由發明新類別名） |
| summary | string | 一句話能力描述，不用行銷詞 |
| useCase | string | 何時用這個技能 |
| source | string | 來源（repo/作者/授權，標星數與授權更好） |
| kind | enum | `learned`（自學）/ `builtin`（助理內建）/ `skipped`（評估後未學，保留紀錄與理由） |
| learnedAt | string | 學到的日期（YYYY-MM-DD）；內建填「內建」、未學填「未學」 |
| useCount | number | 實際使用次數 |
| patchCount | number | 修訂次數（強化） |
| lastActivityAt | string | 最後使用日期 |
| usageState | enum | `active` / `stale`（可能過時）/ `archived`（已封存） |
| isFavorite | boolean | 是否收藏 |
| linkStatus | enum | `ok` / `broken` / `unknown`（SKILL.md 連結健康） |
| linkCheckedAt | string | 連結最後檢查時間 |
| fingerprint | string | 技能版本指紋：SKILL.md 全文 SHA-256 前 8 碼（計算時把版本行指紋欄位視為佔位字串 `________`），學入/修訂/同步時計算記錄；詳情頁顯示，傳送門巡邏與 repo 最新版比對 |
| fingerprintCheckedAt | string | 指紋最後比對時間（傳送門巡邏更新） |

### skillImprovements（改進紀錄）

每次技能因實際使用驗證發現錯誤而修正（改進）、或技能滿 10 次進化成「·改」版時，助理必須留一筆改進紀錄，讓使用者看得懂「這次改了什麼、為什麼改」，不能只剩一個次數。整批修改與版本標記不記改進紀錄（見下方改進定義）。

| 欄位 | 說明 |
|---|---|
| skillSlug | 對應技能 slug |
| summary | 一句改進摘要（白話講改了什麼、為什麼） |
| detail | 詳細說明（可選，改了哪些段落/步驟） |
| kind | `improvement`（一般改進）/ `evolution`（滿 10 次進化「·改」） |
| useCountAt | 記錄當下該技能的使用次數 |
| patchCountAt | 記錄當下該技能的修訂次數 |
| createdAt | 記錄時間 |
| dedupeKey | 冪等鍵（同一次改進重送不重複記錄；沒給時以 slug＋摘要＋日期推導） |

規則：

- 記錄預設同時算一次改進：patchCount +1（EXP 改進來源 +5），可用參數關閉（純補登舊紀錄時不重複給點）。
- **改進定義（硬規則，2026-12-18 收緊）**：「改進」只算**技能實際使用後、驗證發現錯誤或缺口並修正**者——三條件缺一不可：①技能真的被使用過（有使用紀錄）；②使用中或使用後驗證發現具體錯誤/缺口（實測失敗、輸出不對、步驟缺漏等，有證據）；③針對該錯誤修正技能內容。符合才 +patchCount、給 EXP、記改進紀錄，摘要必須寫明「哪次使用發現什麼問題、怎麼修」。**進化檢討屬使用驅動**：滿 10 次進化「·改」的複盤修正可算改進（kind=evolution）。
- **「修正」與「改進」用詞區分（硬規則，2026-12-18 釐清）**：紀錄用詞只能二選一，不得混用——**「修正」**指 bug 修復與一切非使用驗證驅動的修復（技能觸發 bug、格式修復、整批修改、版本標記、連結/中繼資料維護、藍圖更新合併等）：不 +patchCount、不給 EXP，留痕紀錄一律標「修正」（countAsPatch=false），不得出現在「最近改進」與改進篩選。**「改進」**專指符合上方改進定義者（實際使用→驗證發現錯誤→修正，三條件齊全）：才 +patchCount、給 EXP、記改進紀錄。**進化複盤屬使用驅動，可稱「改進」/「進化」**（kind=evolution）。判定口訣：這次修改是「用出來的問題」還是「整理出來的修改」？前者才配稱改進，後者一律稱修正。把修正寫成改進＝誤計（見誤計校正）。
- **整批修改不算改進（硬規則）**：整批修改——批次格式修復、整批補欄位/補觸發描述、版本標記（加版本行、重算指紋、補更新檢查章節）、連結或中繼資料維護、套用藍圖更新的合併——都不是使用驗證驅動，一律不 +patchCount、不給 EXP、不記改進紀錄（需要留痕時用 countAsPatch=false 標「修正」留痕，且不得出現在「最近改進」與改進篩選）。單一技能的主動改寫若無使用驗證證據，同樣只稱修正。
- **誤計校正**：整批修改或版本標記若已誤計改進，事後逐一校正扣除：patchCount 扣回、誤計的改進紀錄作廢並留更正紀錄（countAsPatch=false，寫明扣回原因；原紀錄用詞同步改稱「修正」）、等級與 EXP 照校正後數值誠實顯示（下降照實顯示，不保留灌水等級）。抽查判準：任一筆稱「改進」的紀錄都要能指回一次實際使用與驗證證據，指不回＝誤計，改稱修正並扣回。
- 同 dedupeKey 重送回傳既有紀錄，不重複建立、不重複給點。
- 誤記可在技能詳情刪除（兩段確認：先按刪除、再確認），刪除後時間軸與列表最近改進即時更新；刪除不回退已給的 EXP（避免反覆刪除刷點，刪除只修紀錄正確性）。
- 沒有任何紀錄的技能，詳情顯示空狀態（「還沒有改進紀錄」）；patchCount > 0 但沒有摘要紀錄的舊改進，要誠實註明「早期改進未留摘要」，不要編造摘要。

### candidates（技能候選）

| 欄位 | 說明 |
|---|---|
| name | 候選方法名稱 |
| useCount | 已驗證使用次數 |
| improveCount | 改進次數 |
| notes | 說明 |

門檻：驗證使用滿 **5 次**且改進滿 **2 次**，才提議升級為正式技能，經使用者同意才建立。

### recommendations（推薦收藏）

| 欄位 | 說明 |
|---|---|
| slug | 推薦的技能 |
| reason | 一句推薦理由（給使用者看的白話理由） |
| dismissed | 使用者已略過 |
| confirmedFavorite | 使用者已確認收藏 |

### 遊戲狀態（MMORPG 擴充）

| 欄位 | 說明 |
|---|---|
| expClaims | 每日任務領取紀錄（日期＋任務項，冪等防重複給點） |
| dailyTarget | 每日達標點數目標（10/20/30 三檔，預設 20） |
| checkIntervalMinutes | 檢查間隔設定（15／30／60 分鐘＋1／2／3／6／12／24 小時，未設定預設 60 分鐘；已存設定不因預設變更被覆寫） |
| lazinessValue | 偷懶值（介面顯示「偷懶值」；每日未達標差額累積，超標抵扣；每 50 點生成一隻偷懶怪） |
| dailySettlements | 每日時區結算紀錄（日期、當日點數、偷懶值變化、怪獸/BOSS 攻擊扣血與防禦擋下量） |
| goldBalance | 金幣餘額 |
| goldLedger | 金幣帳本（每筆收入/支出：來源、金額、時間、冪等鍵，防重複領取） |
| ownedItems | 已擁有外觀（頭像框/戰場背景主題）與道具數量（HP 藥水/偷懶抵扣券/經驗藥水/護盾藥水/鐵壁卷軸） |
| equippedFrame / equippedBackground | 目前裝備的頭像框與戰場背景 |
| skillEnhancements | 技能強化等級（slug→+0~+5） |
| bossState | BOSS 狀態（階段試煉待打等級、週 BOSS 血量與截止、點打累計傷害、討伐紀錄） |
| dungeonProgress | 地下城通關紀錄（類別→已通關樓層；由真實 useCount 推導，紀錄僅存獎勵領取冪等鍵） |
| stamina | 點打體力（上限 20，每分鐘回復 1 點；存最後回復時間戳推導，不需背景計時器） |
| attackRequests | 出招/練功佇列（技能 slug、建立時間、狀態 pending/completed/cancelled、完成日期；上限 5 個待執行） |
| trainingIntervalMinutes | 練功間隔設定（5／15／30 分鐘＋1／2／3／6 小時共 7 值，未設定預設 60 分鐘；設定頁底部抽屜選完即存，schema 驗證非法值拒絕；>60 分鐘到期判定＝上次練功＋間隔） |
| lastTrainingRunAt | 上次練功執行時間（`claimTrainingRun` 閘門放行時更新；到期但佇列空不更新；下次練功時間＝此值＋trainingIntervalMinutes） |
| defenseState | 防禦狀態（防禦姿態到期時間、護盾藥水到期時間、鐵壁卷軸數量、累計擋下傷害、格擋次數） |
| tapDamage | 點打累計（每隻 BOSS/怪獸的點打傷害，用來執行 BOSS 點打上限 30% 與小怪半額獎勵判定） |
| combatLogs | 戰鬥紀錄（來襲扣血、擊退、討伐、練功完成；進成長日誌顯示） |

### 技能觸發描述為必需（2026-12-17）

每份 SKILL.md 必須有 frontmatter，description 寫觸發情境（何時該用、使用者會怎麼問）而非功能摘要；沒有觸發描述的技能在搜尋中找不到，等於不存在。學習新技能與技能改版都適用：交付前驗證 frontmatter 合法，並以自然問法實搜確認命中。既有技能缺此項者，巡檢時整批補齊並重算指紋。

## 必學技能（組隊 Firebase 同步，2026-12-18）
建置組隊 Firebase 同步前必學 `cross-copy-multiplayer-sync` 技能（跨副本多人同步）：取全文、讀回指紋、照 Procedure 實作（後端代理、ETag 樂觀鎖＋412 重試、meta 快速路徑、冪等累計），並附 Verification 證據（fbSyncCheck 全 true、meta 大小、412 重試）。技能沒存檔或沒附證據＝組隊未完成。技能庫藍圖的 Firebase 寫法與地產大亨藍圖同等規格，不准簡化成「有同步就好」。
