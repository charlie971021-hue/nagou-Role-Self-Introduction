# 奈語宇俱樂部 ｜ 角色介紹

[八色星光・全員集結｜整合版與配音說明](ensemble/README.md) · [下載完整網頁版 MP4](https://github.com/charlie971021-hue/nagou-Role-Self-Introduction/raw/refs/heads/main/downloads/EightLights-Web.mp4)

## 妮依奈珍羽 × 奈維狸 單片版

45 秒，1920 × 1080，60 FPS。此專案只包含角色介紹。片尾以光帶收至接近白色的畫面，可接日常篇。

## 重製影片

在專案根目錄執行。已於 Linux 使用 Node.js 24、系統 Chromium 與 FFmpeg 驗證。建議先安裝 Node.js 和 Chromium。找不到 /usr/bin/chromium 時 Remotion 會使用自己的瀏覽器設定。

```sh
npm ci
npm test
npm start
```

在 Remotion Studio 選擇 FoxClub。需要直接輸出時可略過啟動 Studio，執行以下指令。

```sh
npm run render
npm run verify
```

成片位於 out/FoxClub.mp4。verify 需 FFmpeg 和 ffprobe，會檢查影片與音訊格式、長度、幀數並完整解碼。npm run samples 會在 out 產出 14 張檢查圖。依賴版本由 package-lock.json 固定。字型為 Noto Sans TC 和 Fredoka，透過 Fontsource 套件在本地載入。

## 素材與品牌

角色採用儲存庫原始立繪。Logo 依對話圖片以 Canvas 重繪，請在正式發佈前核對。

將正式去背 PNG 放進 public，在 src/timeline.js 的 art 對應檔名。角色圖以 2:3 直式透明畫布、角色置中、耳尖和腳底各約 1% 留白為基準。每張圖在動畫中維持原始長寬比。若原圖留白不同，可在 src/paint.js 調整 portrait 的位置和高度。正式 Logo 可將 art.logo 從 null 設為 'logo.png'，建議使用約 2:1 的透明畫布，字標會在兩個段落同步替換。

## 配音與字幕

- voice.csv 列出五段完整台詞、建議檔名、秒數與預定的進出點。本版只混入配樂和音效，字幕使用預估時間。
- 錄好後將五個獨立 WAV 放入 public/voice，在 src/timeline.js 將各段 file 從 null 改成相應路徑，例如 "voice/yu-01.wav"。每段在 Remotion 對應獨立的 Sequence，超出時間的聲音會切掉。
- at 和 end 為絕對秒數，cues 為相對該段起點的秒數和字幕文字。調整後執行 npm run subtitles 更新 FoxClub.srt 與 voice.csv。成片已有字幕，剪輯時避免重複疊加。
- mix 控制奈羽、奈維狸、音樂及音效四組音量，設為 0 可靜音。原創配樂和效果音分別在 public/music.wav、public/fx.wav，以 npm run score 重新合成。MP4 使用混音後的立體聲。
- 如需修改段落長度，先調整 cuts，再於 paint.js 重新校對對應段落內的動畫秒數和字幕。test.mjs 與 verify.mjs 內的片長測試依本次規格固定。

| 秒數 | 函數 | 動畫 |
|---|---|---|
| 0–4 | intro | 字標、環軌與足跡 |
| 4–12 | debut | 奈羽進場、逐字揭曉、暱稱 |
| 12–23 | bio | 資料、遊戲手把、書本與指南針 |
| 23–34 | second | 奈維狸、圓形遮罩變身 |
| 34–41 | duo | 雙人鏡頭與出發台詞 |
| 41–45 | ending | 流星光帶、白場 |

主要繪圖邏輯在 src/paint.js，圖層依播放時間決定，支援直接跳幀。錄音完成後建議先看變身、最後一句台詞和片尾銜接，再輸出全片。
