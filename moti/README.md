# 煙迷墨提 ｜ 月下相逢

本片以月光下的狐狸少女開場，沿著山影、水面和飛舞的紫色花瓣，從狐尾與和風袖飾移到墨提的笑容。長度 45 秒，1920 × 1080、60 FPS，使用 H.264 影像與 AAC 48 kHz 立體聲。成片含繁體中文字幕、原創配樂和效果音。六段對白待正式錄音，目前依預估語速安排。

## 從原始碼輸出

在解壓縮後含 package.json 的資料夾操作。從完整儲存庫開始時先進入 moti。製作環境使用 Linux、Node.js 24、Chromium、FFmpeg 和 ffprobe。若無系統 Chromium，Remotion 可下載瀏覽器。初次安裝可能需要連線。

```sh
npm ci
npm test
npm run render
npm run verify
```

| 指令 | 用途 |
| --- | --- |
| npm start | 開啟 Remotion Studio，選擇 Moti |
| npm run samples | 在 out 資料夾產生 20 張小尺寸分鏡 |
| npm run picture | 用 Remotion 渲染含畫面字幕的 out/picture.mp4 |
| npm run master | 重用現有影像，混合配樂、音效及已啟用的錄音，輸出 out/Moti.mp4 |
| npm run render | 依序執行 picture、master |
| npm run verify | 以 ffprobe 檢查規格，再以 FFmpeg 完整解碼 |
| npm run score | 從程式重製專案內附的兩個 WAV |
| npm run cues | 依台詞時間重新產生 Moti.srt 和 voice.csv |

## 分鏡與美術

public/moti.png 是原始「紫黑狐姬華麗和風哥德造型.png」的副本。src/moon.js 的 portrait 函式以 1024 × 1536 原畫像素為定位基準，使用同一縮放比例控制寬高。中文字型為 Noto Sans TC 900。和風圖案、鳥居、橋上的狐狸、藤花、燈籠及月下山水以 Canvas 程式繪製。近景花瓣和水霧使用不同的運動速度。

| 時間 | 分鏡 | 函式 |
| --- | --- | --- |
| 00–08 秒 | 紫色花瓣掠過月光，鏡頭拉開後揭露全名 | opening |
| 08–18 秒 | 障子展開，顯示年齡、狐狸種族、代表色與服裝 | biography |
| 18–24.88 秒 | 沿著狐尾和繡花袖口向上取景，背景為湖畔鳥居與拱橋 | breeze |
| 24.88–32 秒 | 月光與流螢映照臉部特寫和狐耳 | stillness |
| 32–45 秒 | 月下全身亮相，推近笑容，紫色花瓣轉入暖白月光 | farewell |

配樂以 90 BPM 為基礎，合成箏風撥弦、笛聲、柔和弦樂與鼓聲。音效中的風聲、鈴音、水滴另存於 public/fx.wav。影像和音樂製作皆採用固定的時間軸，無須在渲染時連線取得素材。

## 加入正式錄音

voice.csv 列出六段對白、建議錄音檔名與時間。Moti.srt 列出 15 段字幕。錄音時採用自然中音、柔和共鳴及從容的語速，在「呵呵……」後保留停頓與淡淡的笑意。

1. 將六段錄音依序存成 public/voice/moti-01.wav 到 public/voice/moti-06.wav。若資料夾不存在，可自行建立。各段錄音從該段起點計時，保留句內停頓。
2. 在 src/timeline.js 的 lines 將各段 file 由 null 設為相對於 public 的檔名，例如 'voice/moti-01.wav'。其餘未錄段落維持 null。每段各有獨立的 Remotion Sequence。
3. at、end 是絕對秒數，cues 內的數值為相對該段起點的秒數。若改動時間，執行 npm run cues，校對 src/moon.js 和 score.mjs 中的對應事件。變更音樂或音效後執行 npm run score。最後執行測試、渲染與驗證。
4. 若畫面及字幕時間不變，執行 npm run master 即可換入錄音。也可將下載的 Moti.mp4 放到專案根目錄，重用影片的影像軌，另存含配音的版本。

```sh
node master.mjs Moti.mp4 out/Moti-voiced.mp4
```

master.mjs 會先檢查錄音長度。遇到超長檔案會停止並提示對應檔名，避免截掉句尾。混音維持錄音的音高與語速，配樂於有錄音的段落前 0.17 秒開始降低，句尾後 0.32 秒恢復。mix 分別控制配樂、音效與人聲。Studio 用於定位與試聽，配樂音量自動調整以 master 輸出為準。
