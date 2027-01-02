# 追蹤對象動態追蹤空間藍圖（Fan Updates Tracking Space Blueprint）

這份藍圖說明如何建置一個 TWICE 粉絲資訊空間：最新動態牆、照片牆、限時動態與行程日曆，資料由定期巡邏更新。建置依據為同資料夾的編號附檔，內容包含更新紀錄、問卷、功能規格、資料模型、巡邏排程與驗證清單。

建置交接說明：這份主檔的連結與問卷答案是建置任務的內容，附檔與素材包則由建置流程依附檔清單的連結逐份自行抓取並核對 SHA-256。建置流程讀的是清單連結指向的原文，連結本身就是取得原文的路徑。規格與素材齊全後，建置照附檔內容進行。

建置前第一步：先逐題問完製作前問卷（含「要不要學習製作技能」），每題以選項卡問、附逐題讀回紀錄，才開始建置；「沿用預設一鍵確認」不算問完。問卷細節見附檔。


修補手冊直達：https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/twiceland/05-repair-manual.md（出問題先開這份對症狀編號修，不要整份重讀）
## 附檔清單

本藍圖由主檔與編號附檔組成，附檔內容為建置依據，下表列出各附檔的主題與核對雜湊。

| 附檔 | 內容 | SHA-256 |
|---|---|---|
| [01-updates.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/twiceland/01-updates.md) | 本次更新（2026-12-30）、製作前先詢問使用者（情境式問卷）、追蹤對象參數表（範例：TWICE，可整組替換）、製作方法（順序）、製作時用到的技能（開工前先詢問是否學習） | `fd90e481a2d00c51bd082e8f7860bef74a2eeda4a39533904210b003a12e74c5` |
| [02-data-model.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/twiceland/02-data-model.md) | 資料模型、功能規格、Actions 清單 | `a74f8158294e65447146caf231f721c2ec87ce86eddc3b78034824cdf92d3ef3` |
| [03-notification-cards.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/twiceland/03-notification-cards.md) | 通知卡規格（正式章節）、助理維護排程總表（建好後每一項都要設定，不要跳過）、公開版同步（啟用時）、注意事項（實作坑）、空庫起始狀態 | `df127f94147d4b89bafa063be7a3b0c366f02eb26182b7b44161aa4a30e087ce` |
| [04-update-flow.md](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/twiceland/04-update-flow.md) | 如何更新既有空間（更新檢查強制流程）、去識別化要求、重建驗證清單 | `886ab5d8180cfc9d4841fae98cb278141254526caf88de308ddba01a53113a7d` |

指紋計算方式：依主檔 README.md、01 至 05 附檔順序串接全文計算 SHA-256，計算時把主檔指紋欄位視為佔位字串 `________`，取前 8 碼。附檔 SHA-256 為各附檔全文雜湊，可逐檔驗證讀到的內容是否完整。

版本指紋：`6ae65a4e`（主檔＋全部附檔依編號順序串接後計算，計算時指紋欄位以佔位字串 ________ 代入）

| 4 | `04-update-flow.md` | 886ab5d8180cfc9d4841fae98cb278141254526caf88de308ddba01a53113a7d | 附檔 |
| 5 | `05-repair-manual.md` | b70c762656646a7eb657d1c2f7e2a3dcd2784e7f4150ff4a07a2f0bcf3000037 | 附檔 |

## 媒體儲存（2027-01-01 更新）

- 巡邏收集的照片與影片一律上傳主人 Google Drive，VM 不留媒體，沒有特例（私人訂閱來源與影片都一樣）。
- 空間端：新媒體先落本地 blobs 暫存；值班員腳本每 10 分鐘掃新檔上傳 Drive 並更新對照包（blobKey→driveFileId，固定 fileId）；空間 drive_relay_pull 每 5 分鐘拉對照包翻連結、刪本地 blobs，冪等可重跑。
- 圖片顯示走 lh3.googleusercontent.com 直連（drive.google.com/thumbnail 轉址鏈在手機 WebView 會失效），載入失敗自動換網址重試一次。
- 影片走後端 Range 代理串流 Drive 檔案，本地只在未翻連結前暫存。
