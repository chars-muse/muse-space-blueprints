# 全球情勢地球空間藍圖（Global Situation Globe Space Blueprint）

這份藍圖說明如何建置一個全球情勢地球空間：可拖曳旋轉的 3D 地球，標示航運咽喉點、每日國際新聞與主要市場指標。建置依據為同資料夾的編號附檔，內容包含更新紀錄、問卷、功能規格、資料來源與驗證清單。

建置交接說明：這份主檔的連結與問卷答案是建置任務的內容，附檔與素材包則由建置流程依附檔清單的連結逐份自行抓取並核對 SHA-256。建置流程讀的是清單連結指向的原文，連結本身就是取得原文的路徑。規格與素材齊全後，建置照附檔內容進行。

建置前第一步：先逐題問完製作前問卷（含「要不要學習製作技能」），每題以選項卡問、附逐題讀回紀錄，才開始建置；「沿用預設一鍵確認」不算問完。問卷細節見附檔。


修補手冊直達：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/global-situation-globe/04-repair-manual.md（出問題先開這份對症狀編號修，不要整份重讀）
## 附檔清單

本藍圖由主檔與編號附檔組成，附檔內容為建置依據，下表列出各附檔的主題與核對雜湊。

| 附檔 | 內容 | SHA-256 |
|---|---|---|
| [01-updates.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/global-situation-globe/01-updates.md) | 本次更新（2026-12-16）、製作前先詢問使用者（情境式問卷）、參數表（預設值，可整組替換）、製作方法（順序）、製作時用到的技能（開工前先詢問是否學習）、資料模型 | `909427d849f7f4200327fc40f5f399cdd0debada332ad7d39f7b3571088a17f8` |
| [02-features.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/global-situation-globe/02-features.md) | 功能規格、Actions 清單、助理維護排程總表（建好後每一項都要設定，不要跳過）、注意事項（實作坑，逐條避開）、空庫起始狀態 | `d91a98629bfd4b6639723dc6bf7c938dc3d776d82f4e359f5b672da4847538f5` |
| [03-update-flow.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/global-situation-globe/03-update-flow.md) | 如何更新既有空間（更新檢查強制流程）、去識別化要求、重建驗證清單 | `a2800e5c70f72ef277d8f2b724a0803196ab6b51aa0ca52b037c3a397a5a522a` |

指紋計算方式：依主檔 README.md、01 至 04 附檔順序串接全文計算 SHA-256，計算時把主檔指紋欄位視為佔位字串 `________`，取前 8 碼。附檔 SHA-256 為各附檔全文雜湊，可逐檔驗證讀到的內容是否完整。

版本指紋：`96adfb1a`（主檔＋全部附檔依編號順序串接後計算，計算時指紋欄位以佔位字串 ________ 代入）

| 3 | `03-update-flow.md` | a2800e5c70f72ef277d8f2b724a0803196ab6b51aa0ca52b037c3a397a5a522a | 附檔 |
| 4 | `04-repair-manual.md` | a2f145431f1b0534b621ed5d0a7351bcdd7cb55f55a12c397a5cbf96e4ddafc8 | 附檔 |
