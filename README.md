# 陳子圻｜個人工程作品集

繁體中文靜態網站，介紹土木工程經歷、研究室實作及技師規劃。網站由 Node.js 在建置階段輸出四頁 HTML，瀏覽端無需安裝套件。

## 本機預覽及測試

需要 Node.js 22 以上及隨附的 npm。多媒體測試使用 Google Chrome，Windows 也可使用 Microsoft Edge。在專案根目錄執行以下指令。

```sh
npm ci
npm test
npm run preview
```

開啟 [本機預覽](http://127.0.0.1:4173/)。測試在 4174 埠啟動自己的本機伺服器。可用 `PREVIEW_PORT` 指定其他預覽埠。若使用 Edge，在 Windows PowerShell 設定 `$env:BROWSER_CHANNEL = 'msedge'` 後執行測試。

只要預覽時，可直接執行 `node scripts/build.mjs` 及 `node scripts/preview.mjs`。瀏覽器測試才需要 npm 相依套件。

| 指令 | 用途 |
| --- | --- |
| `npm run build` | 產生 `dist/` |
| `npm run check` | 檢查公開檔案、相對連結、頁面索引限制與可疑私人資料 |
| `npm run test:smoke` | 實際開啟四個頁面，驗證基本資源、導覽、鍵盤操作與 404 |
| `npm test` | 建置、檢查及執行完整瀏覽器測試，含 320 至 1440 px 和觸控 |

## 修改文字及加入素材

| 內容 | 位置 |
| --- | --- |
| 首頁、經歷、技師規劃與關於本站 | `content/site.json` |
| 兩個作品、流程圖文字與媒體 | `content/projects.json` |
| HTML 樣板、工程示意圖與樣式 | `src/` |
| 瀏覽器驗收 | `tests/` |

使用 JSON 編輯器保留欄位與標點結構。確認可以公開後，將媒體放入 `assets/projects/`，再把相對檔名寫至對應媒體項目的 `file`。檔名使用小寫英數及連字號。

- 原檔放在版本庫外。網站圖檔優先使用 WebP，以 `robotic-arm-` 或 `solar-demo-` 開頭。詳頁圖檔填寫實際 `width`、`height`、替代文字 `alt` 及照片說明 `caption`。`cover` 可指向另存的橫幅 WebP。
- 操作影片在作品詳頁有獨立連結區。將審核通過的 YouTube 觀看網址填進 `content/projects.json` 的影片項目 `youtubeUrl`。支援一般觀看連結及 `youtu.be` 分享連結，頁面以新分頁開啟。確認訪客可觀看後，可把舊的 `file` 設定刪除，將舊 MP4 移到版本庫外，並清理本機 `dist/` 後重新建置。尚未設定 YouTube 時，`file` 可指向本機 H.264 MP4。
- 保留 `caption` 和 `kind`，沒有檔案時省略 `file`，版面會顯示中性佔位。移除或改名素材後若檢查發現舊檔，先清理本機生成的 `dist/` 再建置。
- 發佈前請核對公司及研究室的公開許可、第三方來源授權、可識別畫面及檔案中繼資料。自動掃描只能辨識部分敏感模式。公開 Git 歷史也可能被讀取。

## 發佈與維護

預覽經本人確認後，依 [部署與健康檢查手冊](docs/operations.md) 設定 GitHub Pages、檢查排程、可用性監測及私人通知。網頁的 noindex 僅為搜尋引擎索引請求，持有連結者可以瀏覽或轉傳。
