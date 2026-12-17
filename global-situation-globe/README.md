# 全球情勢地球空間藍圖（Global Situation Globe Space Blueprint）

這份藍圖說明如何建置一個全球情勢地球空間：可拖曳旋轉的 3D 地球，標示航運咽喉點、每日國際新聞與主要市場指標。建置依據為同資料夾的編號附檔，內容包含更新紀錄、問卷、功能規格、資料來源與驗證清單。

建置交接說明：建置流程需要附檔全文與素材包檔案才能動工。讀者把附檔 01 起的全文、素材包檔案（assets/）與問卷答案一併提供給建置流程，建置即可照規格完成；只給連結時，部分建置流程不會自行抓取附檔。

## 附檔清單

本藍圖由主檔與編號附檔組成，附檔內容為建置依據，下表列出各附檔的主題與核對雜湊。

| 附檔 | 內容 | SHA-256 |
|---|---|---|
| [01-updates.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/global-situation-globe/01-updates.md) | 本次更新（2026-12-16）、製作前先詢問使用者（情境式問卷）、參數表（預設值，可整組替換）、製作方法（順序）、製作時用到的技能（開工前先詢問是否學習）、資料模型 | `f862c8cc14b4e8f6878ccf785e84c09422fd1dd36f87c6675d6e2595be0c55d1` |
| [02-features.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/global-situation-globe/02-features.md) | 功能規格、Actions 清單、助理維護排程總表（建好後每一項都要設定，不要跳過）、注意事項（實作坑，逐條避開）、空庫起始狀態 | `d91a98629bfd4b6639723dc6bf7c938dc3d776d82f4e359f5b672da4847538f5` |
| [03-update-flow.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/global-situation-globe/03-update-flow.md) | 如何更新既有空間（更新檢查強制流程）、去識別化要求、重建驗證清單 | `558a89d43d25b21903a4b729a81cd3bab20060a49f30b51da247e0991d6cb1f9` |

指紋計算方式：依主檔 README.md、01 至 03 附檔順序串接全文計算 SHA-256，計算時把主檔指紋欄位視為佔位字串 `________`，取前 8 碼。附檔 SHA-256 為各附檔全文雜湊，可逐檔驗證讀到的內容是否完整。

版本指紋：`d6b98a1c`（主檔＋全部附檔依編號順序串接後計算，計算時指紋欄位以 ________ 代入）
