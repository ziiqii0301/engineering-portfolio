# 部署與健康檢查

## 經審核後部署

1. 本人預覽四頁並確認文字、素材及發佈範圍。若使用公開版本庫，先確認現有 Git 歷史及所有上傳的檔案均可公開。
2. 將已核准版本提交到本人指定的 GitHub repository。Settings → Pages → Build and deployment 將 Source 設為 GitHub Actions。可在 `github-pages` 環境依版本庫方案增加部署審核。 [GitHub Pages 官方說明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. 從預設分支手動執行「手動部署 GitHub Pages」，勾選已由本人審核的欄位。流程會執行完整本機測試，僅上傳已檢查的 `dist/`。部署後使用 Pages 回傳的 HTTPS 網址執行 smoke test。
4. 確認四個正式頁面與 HTTPS，再把含 repository 子路徑的首頁填入 Actions 變數 `PORTFOLIO_URL`。暫未填寫時，排程只會跑本機建置及瀏覽器測試。
5. 如需回復，將已審核的修正或回退提交合併到預設分支，再重新手動部署。

## GitHub Actions

| 觸發 | 檢查 |
| --- | --- |
| Push／PR | 安裝、建置、隱私、站內連結及素材、Playwright smoke |
| 手動部署 | 部署前完整測試及隱私檢查，部署後正式站 smoke |
| 每天 08:23 台灣時間 | 本機建置和 smoke；設定正式網址時另跑正式站 smoke |
| 每週一 08:41 台灣時間 | 本機完整桌面、平板、手機與觸控測試；另跑已設定的正式站 smoke |

排程使用 UTC cron，GitHub 可能延後執行。手動觸發「定期健康檢查」可驗證執行狀態。先在 GitHub 個人 Notifications 設定下接收 Actions 失敗通知，再以測試分支的刻意失敗驗證收件。正式版本不要刻意下線。

定期診斷提供可選的 HTTPS JSON webhook。擁有者在 GitHub Actions Secret 設定 `PRIVATE_HEALTH_WEBHOOK`，由私人接收方將 JSON 轉成 Email 或內部通知。接收方需接受原始 JSON POST 並回傳 2xx。排程比較前次完成的本機及正式站檢查，首次失敗、受影響類別改變或恢復時通知，連續同類失敗去重。收件資料包含台灣時間、已設定的網站網址、檢查路徑與類別、錯誤摘要、Actions 紀錄及處理方向。詳細失敗路徑可在紀錄查看。通過隱私檢查的本機測試在瀏覽器失敗時可保留截圖與報告；正式站測試不會上傳瀏覽器憑證或頁面轉儲。未設 webhook 時，可在 Actions 檢查紀錄並使用 GitHub 原生失敗通知。

## 外部可用性監測

1. 由本人在外部監測服務設定首頁與兩個作品詳頁的 HTTPS 完整網址。目標檢查頻率為每五分鐘，並確認方案的頻率、連續失敗確認及告警延遲功能。 [UptimeRobot 檢查頻率](https://help.uptimerobot.com/en/articles/11360876-what-is-a-monitoring-interval-in-uptimerobot)
2. 檢查 HTTPS 與 200 狀態。方案支援時也檢查 HTML 關鍵字，依序用「立足土木」、「五軸機械手臂控制系統」、「太陽能光電轉換教學展示模組」。先確認方案涵蓋狀態與關鍵字檢查，必要時增加同頁的個別監測項目。 [UptimeRobot 方案功能](https://uptimerobot.com/pricing/)
3. 在服務端填寫及驗證私人收件地址，開啟異常與恢復通知，停用定期重複提醒。若支援，設定兩次失敗或等效的告警門檻。
4. 在同一服務上用由本人控制的測試網址模擬頁面缺少關鍵字或回傳非 200，再還原成 200 且關鍵字存在。確認實際收到異常及恢復通知，記錄台灣時間、網址、頁面、狀態與處理方向。完成後移除測試監測項目。

## Codex 定期診斷

Codex 可每日在此聊天執行本機建置與測試，若已設定 GitHub remote 且可讀取 Actions，檢查最近的測試、部署及例行診斷結果。工作區與執行環境可用時才能執行，實際網站可用性由外部服務監測。若環境停用 Codex 排程，GitHub Actions 使用相同的檢查。診斷工作應提出修正方向，公開文字、推送與部署由本人另行審核。

## 排查

- Pages 404 或樣式消失時，檢查 Pages Source、部署網址的 repository 子路徑與工作流程產物是否含 `index.html`。本機以 Playwright 重現子路徑情境。
- 隱私檢查失敗時，在本機確認命中類別及提交內容。個資與憑證不要複製到 Issue、報告或測試截圖。若憑證曾公開，撤銷並按 GitHub 的敏感資料處理程序清理歷史。
- 媒體失敗時，核對副檔名、JSON 引用、大小寫、影像尺寸、瀏覽器可解碼格式與 EXIF。將未核准原檔保存在版本庫之外。
- 沒收到通知時，檢查 Actions 是否已啟用、排程是否已執行、GitHub 收件偏好、webhook 的 HTTPS 回應，以及外部服務的收件驗證與告警門檻。
