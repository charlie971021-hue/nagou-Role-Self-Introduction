# 月夢茫龍 ｜ 星空的另一端

45 秒的 Remotion 角色介紹短片，從翻開的童話書進入星空，最後迎向晨光。輸出規格為 1920 × 1080、60 FPS、H.264、48 kHz AAC 立體聲。這版包含繁體中文字幕、原創配樂及音效。六段正式錄音尚待加入，字幕按預估語速安排。

## 重製短片

請在含 package.json 的專案資料夾操作。使用完整儲存庫時，先進入 yuemeng。製作環境使用 Linux、Node.js 24、Chromium、FFmpeg 和 ffprobe。若無系統 Chromium，Remotion 可下載瀏覽器。初次安裝可能需要連線。

```sh
npm ci
npm test
npm run render
npm run verify
```

| 指令 | 工作內容 |
| --- | --- |
| npm start | 開啟 Remotion Studio，選擇 Yuemeng |
| npm run samples | 在 out 產生 20 張小尺寸檢查圖 |
| npm run picture | 用 Remotion 渲染含字幕的 out/picture.mp4 |
| npm run master | 混合配樂、音效與已啟用的錄音，輸出 out/Yuemeng.mp4 |
| npm run render | 依序執行 picture 和 master |
| npm run verify | 用 ffprobe 檢查規格，再以 FFmpeg 完整解碼 |
| npm run score | 用 score.mjs 重製已附的兩個 WAV |
| npm run cues | 按時間軸重新產生 Yuemeng.srt 和 voice.csv |

## 畫面與聲音

public/yuemeng.png 是「藍髮兔耳少女的優雅裙襬禮.png」的原始透明立繪。src/storybook.js 的 portrait 函式以 1024 × 1536 原畫像素定位，僅用單一縮放倍率、旋轉及平移。翻動的書頁與角色分開繪製，保留兔耳、髮型、手環與洋裝的比例。系列中文字型使用 Noto Sans TC 900。

| 時間 | 畫面 | 函式 |
| --- | --- | --- |
| 00–08 秒 | 星月、翻頁與角色全名，書本向鏡頭展開 | introduction |
| 08–18 秒 | 左頁逐一出現星形資料標籤與三個喜好圖案，右頁為角色插畫 | pages |
| 18–25.1 秒 | 四葉草從手環升起，星光引向雲端城堡 | dreams |
| 25.1–32 秒 | 星星依序連成小兔子的輪廓 | beyond |
| 32–45 秒 | 全身登場，星夜變成清晨，伴隨出發的邀請推近笑容 | ending |

配樂以每分鐘 80 拍的三拍子寫成，使用程式合成豎琴、鐘琴、弦樂與笛聲。翻頁及星光音效在 public/fx.wav，配樂在 public/music.wav。程式使用固定的隨機種子，可重現相同的編曲。

## 正式錄音

voice.csv 提供六句台詞、預定錄音檔名及起訖時間。Yuemeng.srt 含 15 段定時字幕。演繹時可在「有時候」與「說不定」之後稍作停頓，談到童話與星空時帶出好奇，最後一句溫柔收尾。

1. 將錄音依序存放在 public/voice，檔名為 yuemeng-01.wav 至 yuemeng-06.wav。若資料夾不存在，可自行建立。每段錄音從該句起點計時，保留句中停頓。
2. 在 src/timeline.js 的 lines 將對應段落的 file 由 null 改成相對於 public 的路徑，例如 'voice/yuemeng-01.wav'。尚未錄好的段落保持 null。每段均有獨立的 Remotion Sequence。
3. at、end 為絕對秒數，cues 數值為相對於該句起點的秒數。修改時間後，執行 npm run cues，並校對 src/storybook.js 中的書籤、四葉草、星座及轉場時間。調整 score.mjs 後執行 npm run score。最後執行 npm test、npm run render 和 npm run verify。
4. 若字幕和鏡頭時間不變，可以執行 npm run master 加入錄音。若手邊只有成片，可將下載的 Yuemeng.mp4 放到專案根目錄，使用下列命令重用影像並另存有聲版本。

```sh
node master.mjs Yuemeng.mp4 out/Yuemeng-voiced.mp4
```

master.mjs 檢查錄音長度，遇到超長檔案會停止並提示檔名，避免截掉句尾。音高與語速維持原狀，配樂在有錄音的段落前 0.17 秒開始降低，句尾後 0.32 秒恢復。mix 可分別調整配樂、音效及人聲。Studio 用於定位與試聽，配樂音量自動調整以 master 輸出為準。
