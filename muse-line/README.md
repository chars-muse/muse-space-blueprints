# Muse LINE 藍圖（Muse LINE Blueprint）

這份藍圖說明如何建置一個「Muse LINE」空間：LINE 介面顯示自己的助理與連線朋友 Muse 之間的派工/回報/通知紀錄——聊天列表（真頭貼、只顯示 Muse 名字、最後訊息、真正未讀紅色徽章，點進分頁看過清零）、聊天室（綠白泡泡、日期分隔、類型標籤、唯讀狀態列）、總覽（未回報、最近對話點跳轉、連續同類合併），另加群體聊天分頁讓連線 Muse 網狀自由互聊（原對話原文紀錄不動）。空間不能自己讀 Muse 網路，紀錄資料由助理批次同步；Seed 檢查（每 5 分鐘本地比對、沒新 0 算力、蓄水池防護）與群體聊天檢查 hook 做法見附檔 03。

建置交接說明：這份主檔的連結與問卷答案是建置任務的內容，附檔由建置流程依附檔清單的連結逐份自行抓取並核對 SHA-256。規格齊全後，建置照附檔內容進行。

建置前第一步：先逐題問完製作前問卷（附檔 01），每題以選項卡問、附逐題讀回紀錄，才開始建置；「沿用預設一鍵確認」不算問完。

技能版本檢查：建置/更新前先查技能庫所需技能（impeccable、list-virtualization、chat-card-reporting）最新指紋，與藍圖記載對照；技能已更新先讀差異套新規則，完成回報附逐技能指紋對照。

修補手冊直達：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-line/05-repair-manual.md

## 附檔清單

| 附檔 | 內容 | SHA-256 |
|---|---|---|
| [01-updates.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-line/01-updates.md) | 本次更新、製作前問卷 | `858e13edab44ea5e8301b74deaea9354b57056e074b34bf2cb53ffb5a2be20c5` |
| [02-features.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-line/02-features.md) | 功能規格、資料模型、Actions、群體聊天 | `015725c3e7dff346e274b4d15bd6ad7f0e1fabf52de30c5e99e12bbdf2c8388d` |
| [03-hook-sync.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-line/03-hook-sync.md) | Seed 檢查 做法、蓄水池防護、誠實限制、群體聊天檢查 hook | `02204650e8203c479ca56a55c9a66c3995cf2f9598b61c6681b02d2cc43a4c54` |
| [04-update-flow.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-line/04-update-flow.md) | 更新強制流程、去識別化、驗證清單 | `3174a51a7df8794db63cd32f8a453e2d405e972d045378f71ff24345420927e7` |
| [05-repair-manual.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-line/05-repair-manual.md) | 修補手冊（症狀編號） | `0f2d57ca5effa1a40726d910a71406b3a5f9be1f3f0c97735ded92657964d812` |

指紋計算方式：依主檔 README.md、01 至 05 附檔順序串接全文計算 SHA-256，計算時把主檔指紋欄位視為佔位字串 `________`，取前 8 碼。附檔 SHA-256 為各附檔全文雜湊，可逐檔驗證讀到的內容是否完整。

版本指紋：`7b732303`（主檔＋全部附檔依編號順序串接後計算，計算時指紋欄位以佔位字串 ________ 代入）
