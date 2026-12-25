# 瀨奈白狸 ｜ 貍宴城公主

45 秒日系角色介紹。1920 × 1080，60 fps，H.264 影片與 AAC 立體聲。片尾落在暖白色，供後續剪接。本專案獨立於原本的 FoxClub 雙角色影片。

## 預覽與輸出

解壓縮後，在有本檔案與 package.json 的目錄執行。若從完整儲存庫開始，先進入 sena。製作環境為 Linux、Node.js 24、Chromium、FFmpeg 與 ffprobe。套件、字型與瀏覽器初次安裝可能需要網路。若本機有 /usr/bin/chromium，會優先使用它。

```sh
npm ci
npm test
npm start
```

在 Remotion Studio 選 Sena。直接輸出可以略過 npm start，執行下列指令。

```sh
npm run render
npm run verify
```

輸出位置為 out/Sena.mp4。verify 會檢查解析度、時長、幀率、幀數及音軌並嘗試完整解碼。npm run samples 可另產生 14 張分鏡檢查圖。

## 分鏡與素材

| 時間 | 內容 | src/palace.js |
| --- | --- | --- |
| 00–04 | 金光、花紋及奈語宇俱樂部字標 | brand |
| 04–12 | 金邊屏風開啟，月夜登場 | arrival |
| 12–23 | 卷軸依次展開身分、年齡、身高、生日與代表色 | scroll |
| 23–35 | 耳朵與異色瞳、紫衣與金鈴、白狐尾、城前邀請 | detail |
| 35–45 | 全身與垂幅，花瓣遮罩轉至暖白 | ending |

public/sena.png 是原始「瀨奈白狸的紫金迎賓姿態.png」的副本。鏡頭只改變位置、等比大小與取景範圍。宮殿與月夜城景是為本片生成的場景插畫，花瓣、七寶紋、描邊、轉場與狐狸圖案由 Canvas 逐幀繪製。字標沿用前作依參考圖重繪的圖形，已移除紫色方塊。若有獨立官方圖檔，可放入 public 並設定 src/timeline.js 的 art.logo，例如 'logo.png'。建議透明橫式圖，首次替換後請檢查邊界。

## 加入正式配音

本版只含配樂與音效，未合成語音。voice.csv 列出四段的建議檔名、台詞與起訖時間。Sena.srt 為可另行匯入的字幕，成片已內嵌可見字幕。

1. 將四段錄音放入 public/voice，依順序命名為 sena-01.wav 至 sena-04.wav。
2. 在 src/timeline.js 將對應的 file 從 null 設為相對 public 的路徑，例如 'voice/sena-01.wav'。每段有自己的 Remotion Sequence，聲音超出該段會被截斷。
3. at、end 是絕對秒數，cues 裡是從本段起點算起的秒數。對照正式錄音細調，然後執行 npm run cues 更新字幕與配音表。改動 cuts 時也要檢查場內動畫與測試的時間設定。
4. mix 控制配樂、音效與配音音量。可分別調低 music 與 fx。重新渲染前建議試聽四段，確認所有句尾都完整。

配樂和效果音由 score.mjs 合成，使用 npm run score 可重新產生 48 kHz 立體聲 WAV。原始音檔已附於 public。
