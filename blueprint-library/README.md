# 空間藍圖庫藍圖（Blueprint Library Blueprint）

這份藍圖說明如何建置一個空間藍圖庫：收錄可分享的空間藍圖，支援瀏覽、搜尋、複製分享文案、更新檢查與指紋核對。建置依據為同資料夾的編號附檔，內容包含更新紀錄、問卷、功能規格、拆分架構規格與驗證清單。

建置交接說明：建置流程需要附檔全文與素材包檔案才能動工。讀者把附檔 01 起的全文、素材包檔案（assets/）與問卷答案一併提供給建置流程，建置即可照規格完成；只給連結時，部分建置流程不會自行抓取附檔。

## 附檔清單

本藍圖由主檔與編號附檔組成，附檔內容為建置依據，下表列出各附檔的主題與核對雜湊。

| 附檔 | 內容 | SHA-256 |
|---|---|---|
| [01-updates.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/blueprint-library/01-updates.md) | 本次更新（2026-12-16）、製作前先詢問使用者（情境式問卷）、前置：藍圖 repo（有 GitHub 才需要；沒 GitHub 走本地模式）、製作方法（順序）、製作時用到的技能（開工前先詢問是否學習） | `6baa539d5c329aa63aa27141b570172cb9676ac4a45b73936c4f26de3d109b49` |
| [02-data-model.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/blueprint-library/02-data-model.md) | 資料模型、功能規格、Actions 清單 | `1fa8b86052b68486e39a55a1b96464fa6a294bfeb227d3d61740c9cc40c555c9` |
| [03-schedules.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/blueprint-library/03-schedules.md) | 助理維護排程總表（建好後每一項都要設定，不要跳過）、原版素材包問卷通則（所有藍圖通用） | `1c38d008e1f5aefd8955999892f8c4f0f11cff778be2ce5216f3f08c248d6d03` |
| [04-multiplayer-standards.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/blueprint-library/04-multiplayer-standards.md) | 藍圖撰寫標準：多人連線規範（硬門檻，附連線功能才適用）、藍圖撰寫標準：版本指紋與更新檢查（硬門檻）、注意事項（實作坑，逐條避開） | `3840ad72240deee208ddf1e54bfaa99584804ce1bdb7373127927d8e2b484c83` |
| [05-empty-start.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/blueprint-library/05-empty-start.md) | 空庫起始狀態、如何更新既有空間（更新檢查強制流程）、去識別化要求、重建驗證清單 | `baecae7d58534001643562f89dae9aa471705271d305a4496f59623f0f5b387c` |

指紋計算方式：依主檔 README.md、01 至 05 附檔順序串接全文計算 SHA-256，計算時把主檔指紋欄位視為佔位字串 `________`，取前 8 碼。附檔 SHA-256 為各附檔全文雜湊，可逐檔驗證讀到的內容是否完整。

