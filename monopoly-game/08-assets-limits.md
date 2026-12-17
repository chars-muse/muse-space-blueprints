# 地產大亨藍圖附檔：08-assets-limits.md

> 本檔是主檔 README.md 的必讀附檔（素材包（圖像包＋音樂包）、硬門檻、明確不做的功能）。缺讀本檔視同未讀完藍圖。

### 素材包（圖像包＋音樂包）

- **圖像包**：藍圖 `assets/images/` 附 57 張自製 PNG（PIL 向量繪製＋圖片生成等角圖集切片去背，無外部素材）：Lovely 頭像 `lovely-0.png`–`lovely-8.png`（對應協定頭像索引 0–8，大廳選圖與玩家徽章用 Lovely 真圖頭像）、骰子面 `dice-1.png`–`dice-6.png`（1 點紅點）、格子圖示 `icon-start/jail/parking/gotojail`（角落格）、`icon-station`（車站）、`icon-electric/water`（公用事業）、`icon-chance/fate/tax/property`、房屋 `house.png`、飯店 `hotel.png`、機會/命運卡面 `card-chance.png`/`card-fate.png`（384×512，其餘 256×256）；等角城鎮圖集 27 張（透明底，寬 320px）：`iso-castle`、`iso-cottage-a`–`iso-cottage-e`、`iso-station`、`iso-watermill`、`iso-power`、`iso-signpost`、`iso-tent`、`iso-jail`、`iso-camp`、`iso-fountain`、`iso-market`、`iso-house`、`iso-hotel`、`iso-farm`、`iso-grass`、`iso-path`、`iso-wheat`、`iso-pines`、`iso-river`、`iso-plaza`、`iso-trees`、`iso-rocks`、`iso-bridge`（對照表見「棋盤美術」章節）。通用頭像 `avatar-*` 與通用棋子 `iso-pawn-*` 已於 v6 從包內移除，包內不得再出現。
- **音樂包**：音效為 Web Audio 程序化合成、無音檔；規格寫在 `assets/manifest.json` 的 `audio` 節——12 種音效（click/diceRoll/diceLand/step/buy/build/rent/card/jail/salary/myTurn/win）逐項觸發點、節流毫秒、波形/頻率/增益/時長，masterGain 0.55、同時發聲上限 6、首次互動初始化、靜音開關 `mono-sound`、隱藏停聲。照表實作即同聲。
- **manifest 與雜湊驗證**：`assets/manifest.json` 逐檔列檔名、SHA-256、bytes、尺寸、用途與總大小，`storage` 欄位標示存放方式。圖檔在 repo 內以 `.png.b64` 文字鏡像存放（GitHub 文字推送限制，repo 內沒有 PNG 原檔連結）；套用原版包時依 `assets/README.md` 的連結逐檔抓取 `.png.b64`、base64 解碼回 PNG、複製進空間 `client/src/assets/`，重算解碼後 PNG 的 SHA-256 與 manifest 比對，57 圖全數一致才算套用。任一檔抓不到或雜湊不符：停下回報使用者（哪個檔、預期與實際雜湊），不要使用半套、不要默默改成自己生成或自繪頂替；使用者同意改自己生成才切換。
- **渲染規則**：頭像、骰子、等角棋盤建築/地塊/造景/騎士棋子、機會/命運卡面一律用包內圖檔渲染；確保各副本畫面一致。
- **棋子人物模組（定版參數，照包內程式碼、不得自行改比例）**：`assets/code/characters3d.tsx` 介面固定 `createPawnCharacter(index, baseColor)`＋`createCharacter(index, baseColor)`（只保留 Lovely 粉絲版；通用棋子 createGenericCharacter 已移除，不得再提供或使用通用棋子），回傳 `{group, body, shadow}`。Lovely 版定版（2026-12-16 實機對照官方實體圖定版）：頭寬高比約 1:0.84（頭寬約身高 55%）、白色心形臉貼合頭部曲面（邊緣與頭套齊平、不凸出成板）、**愛心耳：耳寬約頭寬 59–60%、耳高 0.56、耳心 x=±0.36（雙耳分開、中間留空隙）、耳心 y=1.58 耳根在頭頂兩側上方、耳面法線嚴格朝正前方（+Z）、傾斜只用平面內旋轉 rotation.z 外傾約 25°（0.436 rad，左右鏡像）、rotation.x/y=0、耳厚 0.28、愛心雙圓弧＋深凹口、尖端沒入頭套只露雙圓弧、圓潤絨毛枕頭心形無方塊切面**；身體短寬白上衣＋深藍領口/下擺滾邊＋胸前小字標、短粗手腳角色色。驗證：正面特寫＋遊戲俯角截圖，兩種角度都讀得出愛心（雙圓弧＋凹口），只用俯角遠景充數視同未驗證。**棋子站位**：四角格建築縮小佔格面內側角，棋子站外側角（監獄格＝探監區），棋子不得與建築/造景模型穿插重疊；同格多人 2×2 錯開站位並避開建築佔地。
- **只放自製素材**：素材包只收自製或使用者有權使用的素材，不放來路不明的圖/音檔。
- **版權與授權（硬規則）**：素材包與藍圖 repo 不得使用 MIT/Apache 等允許商用的開源授權（無權把第三方角色授權給別人商用）；repo 授權選 None，並在 README 加版權聲明：本藍圖與素材為非官方粉絲二創（Fanart）、非官方資產，角色設計與原始智慧財產權歸原權利方所有；僅供個人學習、非商業性質之粉絲專案（網頁展示、非營利同人遊戲、動畫練習）使用，嚴禁將模型/素材或其衍生之實體/數位產物用於任何商業販售、募資或營利行為（CC BY-NC 4.0 姓名標示-非商業性）。第三方 IP 角色（如 TWICE Lovely）的粉絲二創模型可進素材包，但必須：①只放自製建模程式碼（不放第三方模型檔、不放官方圖像）；②包內附上述版權聲明與 CC BY-NC 4.0 條款，manifest 標示該組素材為 fan-art-NC；③問卷棋子步驟讓使用者自己選：★Lovely 粉絲版棋子（選此項即顯示聲明「非官方粉絲二創、僅供非商業個人使用」）／使用我自己的角色圖（使用者上傳、權利自負、圖片只存該使用者空間、不上傳藍圖 repo）；素材包只保留 Lovely 棋子、通用棋子已移除；④選 Lovely 版但把模型拿去商用或宣稱官方 = 違反條款。素材包人物模組（Lovely 粉絲版建模程式碼）同一 manifest 逐檔 SHA-256。

### 硬門檻（分頁、載入、導覽、點按）

- **分頁與載入模式**：戰績歷史分頁載入（首屏 20 局、捲動載下一頁，後端 limit/offset，總數用聚合查詢）；禁止一次全載全部戰績。P2P state 廣播只含該房狀態（不帶全站資料）；首屏只載首頁所需（建立/加入表單＋戰績摘要），進房才加入信令房間。Trystero 信令庫內嵌於前端，不依賴外部 CDN 即時載入。
- **導覽與返回（硬規則）**：每個畫面都有返回路徑——房間頂欄「← 離開」回大廳、錯誤卡「回大廳」、格子詳情 ✕ 關閉、戰績摺疊區可收合；系統返回（Android 返回鍵/瀏覽器上一頁）要同步層級（詳情開著先關詳情、房間中先回大廳），不能一按就跳出空間。長頁面（首頁房間＋戰績、紀錄區）必須有浮動「回到頂部」按鈕：捲動超過約一屏浮現、點按平滑回頂、不遮擋底部操作、回頂後自動隱藏。返回大廳保留名字與頭像選擇。
- **點按灰色方塊防護**：全域 `* { -webkit-tap-highlight-color: transparent !important; }`，button/a/[role=button]/img 透明底、無 outline/border 殘影、:active 無灰底、img 不可拖曳選取；交付前必須有按下（:active/touch）狀態截圖證據，只查原始碼不算通過。
- **手機棋盤可讀性**：390px 寬下等角棋盤不溢出、四角名牌可讀、放大模式全格名牌＋價格可讀；點格詳情卡文字 ≥12px、對比 ≥4.5:1；主操作鈕在拇指熱區、觸控 ≥44px。
- **數字防切字**：玩家卡與結算的金額、回合數、日期先量寬度再定字級，格子 flex:1 1 0＋min-width:0，長數字用 clamp() 縮字，禁止 nowrap 溢出裁切；貼卡/交付前以 320–360px 窄寬驗證 scrollWidth≤clientWidth。
- **對局一頁版面（硬規則）**：對局畫面固定 100dvh 一頁搞定、禁止整頁捲動——頂部精簡列一行、玩家條一行、棋盤 flex 填滿剩餘高度、底部操作列固定（GO 鈕 ≥64px 且完整可見、不被切邊），地產以橫向 chips、對局紀錄一行 ticker＋全屏抽屜、格子詳情底部 sheet。390×844 與 360×667 兩種高度都要實測 scrollHeight≤100dvh、GO 完整入鏡；要往下滑才看得到 GO 視同未完成（假完成第 ㉞ 項）。

### 明確不做的功能（範圍外）

交易、抵押、拍賣、聊天、平均建房限制、難度分級、起始資金即時設定（起始金在建置問卷定案，不做局內設定）、房主接任/房主離線續局。這些不在藍圖範圍，不要自行發明規則；使用者之後要求再另行加。

素材包的檔案清單、雜湊與套用方式見獨立文件 assets/README.md（主程式建置完成後套用素材包，棋子與 3D 程式碼以素材包為準）。
