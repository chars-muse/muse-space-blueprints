# 追蹤對象動態追蹤空間藍圖（Fan Updates Tracking Space Blueprint）

這份藍圖說明如何建置一個 TWICE 粉絲資訊空間：最新動態牆、照片牆、限時動態與行程日曆，資料由定期巡邏更新。建置依據為同資料夾的編號附檔，內容包含更新紀錄、問卷、功能規格、資料模型、巡邏排程與驗證清單。

建置交接說明：建置流程需要附檔全文與素材包檔案才能動工。讀者把附檔 01 起的全文、素材包檔案（assets/）與問卷答案一併提供給建置流程，建置即可照規格完成；只給連結時，部分建置流程不會自行抓取附檔。

## 附檔清單

本藍圖由主檔與編號附檔組成，附檔內容為建置依據，下表列出各附檔的主題與核對雜湊。

| 附檔 | 內容 | SHA-256 |
|---|---|---|
| [01-updates.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/twiceland/01-updates.md) | 本次更新（2026-12-16）、製作前先詢問使用者（情境式問卷）、追蹤對象參數表（範例：TWICE，可整組替換）、製作方法（順序）、製作時用到的技能（開工前先詢問是否學習） | `1ec645294f0ca311d263eb216a57fdccd501430104971c9a2c169db63d7ac698` |
| [02-data-model.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/twiceland/02-data-model.md) | 資料模型、功能規格、Actions 清單 | `36e7f1ec2377ca903648a9f95e47ad004d4682b17af3591319de464da5c8d0ff` |
| [03-notification-cards.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/twiceland/03-notification-cards.md) | 通知卡規格（正式章節）、助理維護排程總表（建好後每一項都要設定，不要跳過）、公開版同步（啟用時）、注意事項（實作坑）、空庫起始狀態 | `49b5f400760ba3c07d0b24dc8463e7fd810774e0435c2384721a6c58feb07ec2` |
| [04-update-flow.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/twiceland/04-update-flow.md) | 如何更新既有空間（更新檢查強制流程）、去識別化要求、重建驗證清單 | `d777264824cb480b351a2a990d09f7597800f0d1f3ba6a1cbc6accb31f00351b` |

指紋計算方式：依主檔 README.md、01 至 04 附檔順序串接全文計算 SHA-256，計算時把主檔指紋欄位視為佔位字串 `________`，取前 8 碼。附檔 SHA-256 為各附檔全文雜湊，可逐檔驗證讀到的內容是否完整。

版本指紋：`647feaf0`（主檔＋全部附檔依編號順序串接後計算，計算時指紋欄位以 ________ 代入）
