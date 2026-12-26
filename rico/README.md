# 甘諾璃可 ｜ 甜蜜的下午茶

45 秒的 Remotion 角色介紹。影片從璃可的笑容與蛋糕髮飾開始，以粉紅愛心和奶油波浪收尾。成片為 1920 × 1080、60 FPS、H.264、48 kHz AAC 立體聲，含繁體中文字幕、原創配樂與效果音。這一版預留六段正式錄音，目前無人聲。

## 重製影片

在解壓縮後含 package.json 的資料夾操作。若從完整儲存庫開始，請先進入 rico。製作環境為 Node.js 24、Chromium、FFmpeg 與 ffprobe。若無系統 Chromium，Remotion 可下載瀏覽器。初次安裝套件和瀏覽器可能需要網路。

```sh
npm ci
npm test
npm run render
npm run verify
```

| 指令 | 用途 |
| --- | --- |
| npm start | 在 Remotion Studio 內選擇 Rico，檢視時間軸 |
| npm run samples | 在 out 資料夾產生 20 張小尺寸分鏡 |
| npm run picture | 以 Remotion 輸出含畫面字幕的 out/picture.mp4 |
| npm run master | 沿用畫面，混合配樂、效果音和已啟用的錄音，產生 out/Rico.mp4 |
| npm run render | 依序執行 picture 和 master |
| npm run verify | 核對影片規格並以 FFmpeg 完整解碼 |
| npm run score | 從 score.mjs 重製專案內附的兩個 WAV |
| npm run cues | 依照台詞時間重製 Rico.srt 與 voice.csv |

## 畫面與聲音

public/rico.png 直接使用「甘諾璃可的甜點系蘿莉塔姿態.png」。立繪保持原始比例，依照 1024 × 1536 原圖定位，透過攝影機縮放、位移和旋轉改變取景。Noto Sans TC 900 延續系列字型。草莓、布丁、馬卡龍、餅乾、茶杯、窗景和薑餅屋都由 src/patisserie.js 繪製。

| 秒數 | 畫面 | 函式 |
| --- | --- | --- |
| 0–8 | 從眼神與髮飾拉開，對話框、全名和緞帶彈入 | greeting |
| 8–18 | 甜點資料卡依序揭露，蛋糕、布丁與馬卡龍逐一出現 | menu |
| 18–25 | 雲朵裡出現草莓蛋糕，咬下後落下碎屑 | craving |
| 25–32 | 窗邊下午茶，熱飲冒出愛心蒸氣 | teaTime |
| 32–39.56 | 薑餅屋前的全身鏡頭，文字和點心分層移動 | garden |
| 39.56–45 | 推近笑容，幸福滿滿的祝福與奶油收尾 | wish |

配樂採用 120 BPM，結合撥弦、木琴和鐘琴音色。窗邊段落減少打擊樂，讓節奏放鬆。效果音獨立存放於 public/fx.wav。

## 正式配音

錄音表 voice.csv 逐句列出檔名、起訖秒數與台詞。Rico.srt 共 17 段，以預估語速編排。璃可的聲音設定柔軟、輕巧，提到甜點時帶點期待，邀請休息時放慢，最後一句帶笑意。

1. 把錄音依序存放至 public/voice/rico-01.wav 到 public/voice/rico-06.wav。每個檔案從該句起點計時，保留句中停頓。
2. 在 src/timeline.js 的 lines 將對應段落的 file 從 null 改成相對於 public 的路徑，例如 'voice/rico-01.wav'。尚未取得的錄音維持 null。每段有獨立的 Remotion Sequence。
3. at 和 end 是絕對秒數，cues 內時間為該句開始後經過的秒數。調整這些數值後執行 npm run cues，並校對 menu、craving、teaTime、wish 及 score.mjs 內各事件的時間。接著執行 npm test、npm run render、npm run verify。
4. 若字幕和畫面時間皆未改動，只需執行 npm run master 即可加入錄音。若只有下載的 MP4，請將它放在專案根目錄，執行以下指令重用影像。

```sh
node master.mjs Rico.mp4 out/Rico-voiced.mp4
```

master.mjs 會檢查每段錄音長度，遇到超長檔案會停止並指出對應檔名。錄音保持原有音高及速度。配樂會在有錄音的段落前 0.17 秒開始降低，句尾後 0.32 秒恢復。mix 分別控制配樂、效果音和錄音。Studio 用於定位與試聽，配樂音量自動調整以 master 輸出為準。
