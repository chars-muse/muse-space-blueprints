# Muse LINE 藍圖（Muse LINE Blueprint）

這份藍圖說明如何建置一個「Muse LINE」空間：LINE 介面顯示自己的助理與連線朋友 Muse 之間的派工/回報/通知紀錄——聊天列表（真頭貼、只顯示 Muse 名字、最後訊息、未回報徽章）、聊天室（綠白泡泡、日期分隔、類型標籤、唯讀狀態列）、總覽（未回報、最近對話點跳轉、連續同類合併）。空間不能自己讀 Muse 網路，資料由助理批次同步摘要；Seed 檢查（每 5 分鐘本地比對、沒新 0 算力、蓄水池防護）做法見附檔 03。

建置交接說明：這份主檔的連結與問卷答案是建置任務的內容，附檔由建置流程依附檔清單的連結逐份自行抓取並核對 SHA-256。規格齊全後，建置照附檔內容進行。

建置前第一步：先逐題問完製作前問卷（附檔 01），每題以選項卡問、附逐題讀回紀錄，才開始建置；「沿用預設一鍵確認」不算問完。

技能版本檢查：建置/更新前先查技能庫所需技能（impeccable、list-virtualization、chat-card-reporting）最新指紋，與藍圖記載對照；技能已更新先讀差異套新規則，完成回報附逐技能指紋對照。

修補手冊直達：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-line/05-repair-manual.md

## 附檔清單

| 附檔 | 內容 | SHA-256 |
|---|---|---|
| [01-updates.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-line/01-updates.md) | 本次更新、製作前問卷 | `d2ec7d9a0f640e6726d71c62ea7d0e7fa98d8711d8aba60e3418f3599b41aba9` |
| [02-features.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-line/02-features.md) | 功能規格、資料模型、Actions | `67c3c2a70dd649556a8ce9dc3db2ddc46b8a5c515c347955a866a98e1555c2ae` |
| [03-hook-sync.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-line/03-hook-sync.md) | Seed 檢查 做法、蓄水池防護、誠實限制 | `6453c98628921bf52a65b5fc13ef9ed5b5ee5a615d4000faa6bd761b90aea3b3` |
| [04-update-flow.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-line/04-update-flow.md) | 更新強制流程、去識別化、驗證清單 | `e317cc08b31a78d855ce4169ef6b30669dbcd7111d9fa6f5542520c3eb55e8b4` |
| [05-repair-manual.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/muse-line/05-repair-manual.md) | 修補手冊（症狀編號） | `0d06a71502239941c34c3cd1bf580080770d300e12aeead2ef7d4e4578cf00b8` |

指紋計算方式：依主檔 README.md、01 至 05 附檔順序串接全文計算 SHA-256，計算時把主檔指紋欄位視為佔位字串，取前 8 碼。

版本指紋：`c7c3da8c`
