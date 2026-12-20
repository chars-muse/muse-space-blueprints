# 空間藍圖庫藍圖（Blueprint Library Blueprint）

這份藍圖說明如何建置一個空間藍圖庫：收錄可分享的空間藍圖，支援瀏覽、搜尋、複製分享文案、更新檢查與指紋核對。建置依據為同資料夾的編號附檔，內容包含更新紀錄、問卷、功能規格、拆分架構規格與驗證清單。

建置交接說明：這份主檔的連結與問卷答案是建置任務的內容，附檔與素材包則由建置流程依附檔清單的連結逐份自行抓取並核對 SHA-256。建置流程讀的是清單連結指向的原文，連結本身就是取得原文的路徑。規格與素材齊全後，建置照附檔內容進行。

建置前第一步：先逐題問完製作前問卷（含「要不要學習製作技能」），每題以選項卡問、附逐題讀回紀錄，才開始建置；「沿用預設一鍵確認」不算問完。問卷細節見附檔。


修補手冊直達：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/blueprint-library/06-repair-manual.md（出問題先開這份對症狀編號修，不要整份重讀）
## 附檔清單

本藍圖由主檔與編號附檔組成，附檔內容為建置依據，下表列出各附檔的主題與核對雜湊。

| 附檔 | 內容 | SHA-256 |
|---|---|---|
| [01-updates.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/blueprint-library/01-updates.md) | 本次更新（2026-12-16）、製作前先詢問使用者（情境式問卷）、前置：藍圖 repo（有 GitHub 才需要；沒 GitHub 走本地模式）、製作方法（順序）、製作時用到的技能（開工前先詢問是否學習） | `940f419b3248e5412ae9b03fb6ef76e236202202f71e18a901e4741697e795bf` |
| [02-data-model.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/blueprint-library/02-data-model.md) | 資料模型、功能規格、Actions 清單 | `1fa8b86052b68486e39a55a1b96464fa6a294bfeb227d3d61740c9cc40c555c9` |
| [03-schedules.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/blueprint-library/03-schedules.md) | 助理維護排程總表（建好後每一項都要設定，不要跳過）、原版素材包問卷通則（所有藍圖通用） | `1c38d008e1f5aefd8955999892f8c4f0f11cff778be2ce5216f3f08c248d6d03` |
| [04-multiplayer-standards.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/blueprint-library/04-multiplayer-standards.md) | 藍圖撰寫標準：多人連線規範（硬門檻，附連線功能才適用）、藍圖撰寫標準：版本指紋與更新檢查（硬門檻）、注意事項（實作坑，逐條避開） | `0167004325858dfeaf54bfed19616b06b5b6f2e2bb2b29a7cd6eb63b6dcb3440` |
| [05-empty-start.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/blueprint-library/05-empty-start.md) | 空庫起始狀態、如何更新既有空間（更新檢查強制流程）、去識別化要求、重建驗證清單 | `f56184f6490e6000fefe6affee3c93971f32a6d82d75ac074571f9ad97cbcbca` |

指紋計算方式：依主檔 README.md、01 至 06 附檔順序串接全文計算 SHA-256，計算時把主檔指紋欄位視為佔位字串 `________`，取前 8 碼。附檔 SHA-256 為各附檔全文雜湊，可逐檔驗證讀到的內容是否完整。

版本指紋：`47fd8602`（主檔＋全部附檔依編號順序串接後計算，計算時指紋欄位以佔位字串 ________ 代入）

| 5 | `05-empty-start.md` | f56184f6490e6000fefe6affee3c93971f32a6d82d75ac074571f9ad97cbcbca | 附檔 |
| 6 | `06-repair-manual.md` | 203b32f5d2c5fb927851e411bbe8a36b8b26f37119ef6185b3524ae4547d7a5a | 附檔 |
