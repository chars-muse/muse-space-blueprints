# 韓文學習 app 藍圖（Korean Learning App Blueprint）

這份藍圖說明如何建置一個韓文學習空間：每日依程度產生短文閱讀，附句子卡、複習測驗、收藏與隨機抽題。建置依據為同資料夾的編號附檔，內容包含更新紀錄、問卷、功能規格、資料模型與驗證清單。

建置交接說明：這份主檔的連結與問卷答案是建置任務的內容，附檔與素材包則由建置流程依附檔清單的連結逐份自行抓取並核對 SHA-256。建置流程讀的是清單連結指向的原文，連結本身就是取得原文的路徑。規格與素材齊全後，建置照附檔內容進行。

## 附檔清單

本藍圖由主檔與編號附檔組成，附檔內容為建置依據，下表列出各附檔的主題與核對雜湊。

| 附檔 | 內容 | SHA-256 |
|---|---|---|
| [01-updates.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/korean-learning/01-updates.md) | 本次更新（2026-12-16）、製作前先詢問使用者（情境式問卷）、製作方法（順序）、製作時用到的技能（開工前先詢問是否學習）、資料模型、功能規格、Actions 清單、助理維護排程總表（建好後每一項都要設定，不要跳過） | `99b628c788843ad12c65ad48927de0b330e49be60b48a48c8119a7d0a89b9d95` |
| [02-pitfalls.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/korean-learning/02-pitfalls.md) | 注意事項（實作坑）、空庫起始狀態、如何更新既有空間（更新檢查強制流程）、去識別化要求、重建驗證清單 | `1042cadaea51b8efa051d6c46cf81f0e3ab07643d63e934b964e80f9f617fb69` |

指紋計算方式：依主檔 README.md、01 至 02 附檔順序串接全文計算 SHA-256，計算時把主檔指紋欄位視為佔位字串 `f2834eac`，取前 8 碼。附檔 SHA-256 為各附檔全文雜湊，可逐檔驗證讀到的內容是否完整。

版本指紋：`bff8efbb`（主檔＋全部附檔依編號順序串接後計算，計算時指紋欄位以佔位字串 bff8efbb 代入）
