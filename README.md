# 創會會長青之（吳少芳）｜香港少年兒童詩歌協會

香港少年兒童詩歌協會創會會長 **青之（吳少芳）** 個人專頁與互動童詩繪本網站。

- **現有 Cloudflare Pages 網址**：<https://hkycpa-qingzhi.pages.dev/>
- **特色功能**：
  - 雙語朗讀（廣東話 / 普通話），朗讀時逐行標亮詩句並自動翻頁
  - 互動童詩繪本（四首童詩共 15 頁插畫、畫布動態特效與音效）
  - 著作與榮譽、文學職務介紹，完整支援手機與桌面閱讀

## 檔案結構

```text
.
├── index.html          # 主頁內容、簡介、四首童詩全文、著作與榮譽、文學職務
├── style.css           # 全站版面與響應式樣式
├── app.js              # 繪本分頁、雙語朗讀、詩句互動熱區設定
├── motion.js           # 畫布動態效果與互動音效（Web Audio API）
├── _headers            # Cloudflare Pages 安全標頭設定
├── .nojekyll           # 供 GitHub Pages 直接提供靜態檔案
└── art/                # 所有插畫（.webp）、圖示、字型（display.otf）與字型授權
```

## 日後如何修改內容

### 1. 修改簡介、詩句、著作或職務
直接編輯 [`index.html`](./index.html)：
- **會長簡介**：搜尋 `id="home"`
- **四首最新童詩全文**：搜尋 `id="verse"`，每首詩的全文都放在 `<template>...</template>` 內
- **著作與榮譽**：搜尋 `id="titles"`
- **文學職務與更新日期**：搜尋 `id="roles"`

> 提示：若在繪本中增減詩句行數，請一併檢查 [`app.js`](./app.js) 內的 `scenes` 陣列（每頁對應的行數與插畫檔名）。

### 2. 更換插畫與會長肖像
- **會長肖像**：覆蓋 `art/president.jpg` 即可更新「會長風采」版塊相片。
- **童詩插畫**：將新圖片轉存為 `.webp` 並覆蓋 `art/` 資料夾內對應的檔案（保持相同檔名即可自動生效）：
- 〈月下〉：`art/moon1.webp`、`art/moon2.webp`、`art/moon.webp`
- 〈慢慢的很好〉：`art/slow1.webp`、`art/slow2.webp`、`art/slow.webp`
- 〈下雨的高雄〉：`art/rain1.webp`、`art/storm.webp`、`art/rain2.webp`、`art/rain.webp`
- 〈父親的浪漫〉：`art/father1.webp`、`art/father2.webp`、`art/father3.webp`、`art/teapot.webp`、`art/father.webp`

## 重新部署方式

- **GitHub Pages**：在 GitHub 儲存庫直接編輯或上傳檔案並 Commit 後，GitHub Pages 會自動重新發佈（約 1–2 分鐘生效）。
- **Cloudflare Pages**：若在 Cloudflare Pages 將專案連接到此 GitHub 儲存庫（建置指令留空、輸出目錄填 `/`），每次更新 GitHub 後 Cloudflare Pages 亦會自動同步更新。

---

© 2026 香港少年兒童詩歌協會 ｜ 詩作版權屬青之所有
