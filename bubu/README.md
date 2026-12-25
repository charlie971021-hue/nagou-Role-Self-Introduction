# 梨茉查布布 ｜ 元氣登場

45 秒，1920 × 1080，60 FPS。Bubu 是獨立 Remotion 專案。MP4 使用 H.264 影像及 AAC 立體聲，含字幕、原創音樂與效果音，無人聲。

## 重製

在解壓縮後含有 package.json 的目錄操作。從完整儲存庫開始時請先進入 bubu。製作環境為 Linux、Node.js 24、Chromium、FFmpeg 和 ffprobe。字型與動畫所需素材均在本地載入。安裝套件或下載瀏覽器時可能需要網路。

```sh
npm ci
npm test
npm start
```

在 Remotion Studio 選擇 Bubu。若只想輸出影片，可省略 npm start，接著執行以下指令。

```sh
npm run render
npm run verify
```

輸出為 out/Bubu.mp4。verify 使用 ffprobe 檢查規格，並以 FFmpeg 完整解碼。npm run samples 會在 out 產生 14 張檢查圖。npm test 會檢查字幕順序、音檔、字型和逐幀繪圖參數。

## 美術與節奏

public/bubu.png 是「活潑花飾少女的勝利手勢.png」的原檔副本。每個鏡頭都依照原圖長寬比等比縮放，透過遮罩改變取景。片頭沿用前作依品牌圖重繪、已去除紫色長方形的奈語宇俱樂部字標。若需換用正式透明圖，可在 src/timeline.js 將 art.logo 改成放在 public 下的檔名，建議使用橫式構圖。

| 時間 | 動畫 | src/pop.js |
| --- | --- | --- |
| 00–04 | 星環、彩色圓點與品牌字標 | opening |
| 04–12 | 漫畫對話框打招呼、全名彈出 | hello |
| 12–23 | 元氣充電與手帳資料卡 | profileScene |
| 23–35 | 斜切分鏡、笑容、放大鏡與發現 | manga |
| 35–45 | 全身亮相、應援棒與星形轉場 | finish |

中文字以 Noto Sans TC 900 呈現，品牌字標使用 400，英文貼紙使用 Fredoka 700。score.mjs 合成 150 BPM 音樂及獨立音效，執行 npm run score 可重製兩個 48 kHz WAV。

## 正式配音

本版依預計語速安排四段時間，細分為十三句字幕。voice.csv 包含各段起訖、台詞和預定錄音檔名。成片已有可見字幕，Bubu.srt 可供剪輯與錄音參考。

1. 將四段正式錄音依序放進 public/voice，使用 bubu-01.wav 至 bubu-04.wav。
2. 在 src/timeline.js 的 lines 將各段 file 從 null 設為相應路徑，例如 'voice/bubu-01.wav'。每段各有自己的 Remotion Sequence，超出設定長度會被截斷，請保留尾音。
3. 按錄音調整 at 與 end 的絕對秒數，以及 cues 中相對該段起點的秒數。npm run cues 重新產出字幕和錄音表。
4. 在 pop.js 校對 energy、manga 與 finish 的動作秒數。音樂與效果音可用 mix.music 和 mix.fx 獨立調整。音檔的音高及語速不會被改動。
5. 若變更總長，請同步修改 cuts、音樂長度和固定規格測試。重新測試、渲染並確認句尾未被切掉。
