# 哭羅曉薇 ｜ 黑翼下的相遇

這支 45 秒的 Remotion 角色介紹片從曉薇的眼神開始，以黑羽和紫光收尾。規格為 1920 × 1080、60 FPS、H.264、48 kHz AAC 立體聲。成片有繁體中文字幕、原創配樂與效果音。六段中文對白尚待正式錄音，時間依預估語速安排。

## 重製影片

在含有 package.json 的目錄中操作。製作環境使用 Node.js 24、Chromium、FFmpeg 與 ffprobe。若未安裝系統 Chromium，Remotion 可下載瀏覽器。安裝相依套件可能需要網路。

```sh
npm ci
npm test
npm run render
npm run verify
```

- npm start 開啟 Remotion Studio，選擇 Kuro。
- npm run samples 可輸出 18 張小尺寸畫面到 out 資料夾。
- npm run render 依序執行 picture 與 master，輸出 out/picture.mp4 與含聲音的 out/Kuro.mp4。
- npm run verify 核對成片影像與聲音規格，並完整解碼。
- npm run score 可用程式重製 public/music.wav 及 public/fx.wav。專案已附兩個檔案。

## 分鏡

| 時間 | 畫面 | src/nocturne.js |
| --- | --- | --- |
| 00–08 秒 | 洋紅色光圈揭開眼神，鏡頭拉遠，金色花飾與全名依序浮現 | arrival |
| 08–18 秒 | 鐘盤加速，人物資料依序出現，鏡頭拉開展示羽翼 | ledger |
| 18–32 秒 | 斜切遮罩與羽毛轉場依序帶出黑翼、哥德洋裝、洋紅色眼睛 | details |
| 32–45 秒 | 全身與姓名亮相，鏡頭推近微笑，黑羽和紫光漸暗 | encounter |

public/kuro.png 是「哥德式紫翼雙馬尾少女.png」的原始透明檔案。鏡頭以原畫像素為定位基準，等比縮放。紫霧、鐘盤、窗花與羽毛皆由程式繪製。系列中文字和字幕沿用 Noto Sans TC 900。

## 加入正式配音

錄音表 voice.csv 含六段出入點和逐段台詞。Kuro.srt 有 14 段字幕，時間對齊 60 FPS。希望聲線清冷細緻、從容，從「不過」之後漸漸流露溫柔，在最後一句保留停頓。

1. 將逐句錄音存放於 public/voice，以 kuro-01.wav 到 kuro-06.wav 命名。每個檔案從該段的起點起算，保留句內停頓。
2. 編輯 src/timeline.js 的 lines。把已備妥的檔案填入該段 file，例如 'voice/kuro-01.wav'。空缺的段落保留 null，六段可分別啟用。at 和 end 為絕對秒數，cues 的數值為相對該段起點的秒數。
3. 若只加入聲音且畫面與字幕時間不變，可用 npm run master 重混現有的 out/picture.mp4。若已有下載的成片，可改用下列命令重用畫面。輸入與輸出請用不同檔名。

```sh
node master.mjs path/to/Kuro.mp4 out/Kuro-voiced.mp4
```

4. 若改了時間，執行 npm run cues 重新產生字幕和錄音表，再核對鏡頭與 score.mjs 中的鐘聲、羽毛音效時間。執行 npm test、npm run render 與 npm run verify。若更改總長，音樂、效果音和測試也需同步調整。

master.mjs 會比對每段錄音實際長度與時間軸，遇到超長檔案會停止並提示。配音保持原音高與語速，配樂在人聲前 0.17 秒開始降低，句尾後 0.32 秒恢復。mix 設定可分別調整配樂、效果音與人聲。Studio 供定位和試聽使用，最終的配樂音量自動調整以 master 輸出為準。
