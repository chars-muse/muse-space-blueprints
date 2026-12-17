# 韓文學習 app 藍圖（Korean Learning App Blueprint）

這份藍圖說明如何建置一個韓文學習空間：每日依程度產生短文閱讀，附句子卡、複習測驗、收藏與隨機抽題。建置依據為同資料夾的編號附檔，內容包含更新紀錄、問卷、功能規格、資料模型與驗證清單。

## 附檔清單

本藍圖由主檔與編號附檔組成，附檔內容為建置依據，下表列出各附檔的主題與核對雜湊。

| 附檔 | 內容 | SHA-256 |
|---|---|---|
| [01-updates.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/korean-learning/01-updates.md) | 本次更新（2026-12-16）、製作前先詢問使用者（情境式問卷）、製作方法（順序）、製作時用到的技能（開工前先詢問是否學習）、資料模型、功能規格、Actions 清單、助理維護排程總表（建好後每一項都要設定，不要跳過） | `db4a3aa955197b41427cb86f8413c5b921741ff58a092930a29486262cfe1d32` |
| [02-pitfalls.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/korean-learning/02-pitfalls.md) | 注意事項（實作坑）、空庫起始狀態、如何更新既有空間（更新檢查強制流程）、去識別化要求、重建驗證清單 | `e746fbe87ee392215fc9e6bc2221b44e82040c650848fe5fe70832d45e0aa7ea` |

指紋計算方式：依主檔 README.md、01 至 02 附檔順序串接全文計算 SHA-256，計算時把主檔指紋欄位視為佔位字串 `________`，取前 8 碼。附檔 SHA-256 為各附檔全文雜湊，可逐檔驗證讀到的內容是否完整。

版本指紋：`72dbddde`（主檔＋全部附檔依編號順序串接後計算，計算時指紋欄位以 ________ 代入）
