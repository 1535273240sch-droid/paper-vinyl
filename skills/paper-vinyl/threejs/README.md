# Paper Vinyl · Three.js 版

在浏览器里播放《日光榨橙机》。六秒原声从本仓库发行包的 `paper-vinyl/assets/day-press/original.wav` 无损转为 FLAC。播放时唱针在 0.50 秒落下，压杆跟随七次低音压在橙子上，2.98 秒的空拍保持抬起。模型、灯光和动作均由 Three.js 实时绘制。

## 青花瓷原创曲《瓷上潮生》

[60 秒完整带声片](../../../docs/porcelain-60.mp4) · [40 秒剪辑版](../../../docs/porcelain-40.mp4)

在播放器点「试听《瓷上潮生》」，或打开本地服务的 `/?scene=porcelain`。用「40 秒版」切换短剪，直接地址为 `/?scene=porcelain&cut=40`。两版均以纯黑为底，唱盘托住青花瓷瓶与瓷杯，木槌随配乐的瓷音敲杯。屏幕下方逐句显示原创歌词。换成本地音轨后，敲击跟随新的录音。

完整版的前奏占五秒，十一句唱词讲一只画着游鱼的杯子从拉坯到盛茶。短版在第 25 秒接入完整版第 45 秒的乐句，保留结尾。两个剪辑都有独立的音轨和同步字幕。可从本目录重新导出：

```sh
npm run film -- --scene porcelain --cut 60 --out ./porcelain-60.mp4
npm run film -- --scene porcelain --cut 40 --out ./porcelain-40.mp4
```

[词、旋律和拍表](songs/porcelain/score.json) · [编曲与合成人声源码](songs/porcelain/compose.py) · [瓷器建模与纹样](src/porcelain.js)。人声用 [Piper 华研普通话模型](https://huggingface.co/rhasspy/piper-voices/tree/main/zh/zh_CN/huayan/medium)合成连贯的普通话乐句，再用 WORLD 按乐谱调整音高与时值。播放器直接读取随附的混音。中文字幕使用 Noto Serif CJK SC 的字形子集，[字体许可](songs/porcelain/FONT-LICENSE.txt)。

## 山河长卷：逐层生长与左侧滚词

复现《精忠报国》60 秒版时，先解压剪辑包，得到成片音轨 `cut.flac` 和配套的歌词、拍点文件 `timeline.json`。[下载剪辑包](../../../docs/jingzhong-baoguo-edit.zip) · [观看成片](../../../docs/jingzhong-baoguo-60.mp4)

打开 `/?scene=frontier`，或点「制作山河长卷」。依次导入剪好的音频和它的 JSON 时间轴，即可试听，也可以拖动波形检查某一拍。唱针落下后，山体从盘心向外升起，城墙砖层沿山脊接续，鼓架、关楼和旗面分期展开。鼓槌跟随时间轴中的实际起音。唱片旁的歌词最多两行：新句从上方进入，上一句向下退场，间奏恢复留黑。

从技能的 `threejs` 目录渲染自己的带词成片：

```sh
npm run film -- --scene frontier --audio ./cut.flac --cues ./timeline.json --out ./mountain-pass.mp4
```

时间均从剪辑的第零秒开始计算。`lines` 按开唱时间升序排列，`end` 记录收音，以便长间奏和结尾清空歌词。以下是格式示例。

```json
{
  "title": "山河长卷",
  "artist": "本地录音",
  "land": 0.6,
  "attacks": [1.0, 1.65, 2.3],
  "replies": [],
  "lines": [
    {"start": 1.0, "end": 3.0, "text": "山起"},
    {"start": 3.2, "end": 6.0, "text": "城开"}
  ]
}
```

## 试听

需要 Node.js 22.12+（或 Node.js 20.19+ 的 20.x 版本）、npm 和支持 WebGL 2 的浏览器。在本目录运行以下命令，打开终端显示的网址。

```sh
npm ci
npm run dev
```

播放或暂停、拖动波形、切换整机与特写。点「导入音频」可在同一台唱机上播放自己的文件。浏览器在本地解码音轨，估算低音起音并驱动压杆；「换回示例」会恢复原声和原作拍表。长音或没有明显攻击音的录音可能只检出少量拍点。

`npm run build` 将页面和所需资源打包进 `dist/`，可以部署到静态服务器或子路径。浏览器试听只需要网页和音频资源。

## 导出带声 MP4

安装 Chromium 或 Google Chrome，以及带 libx264 和 AAC 的 FFmpeg。从本目录运行：

```sh
npm run film -- --out ./day-press.mp4
```

默认输出 1280×720、24 fps、六秒。导出器逐帧在固定全景绘制 Three.js 场景，再由 FFmpeg 合入原声；离线渲染速度不会改变片长或拍位。它会为输出创建新文件。需要改尺寸或帧率时，传入 `--width 1920 --height 1080 --fps 30`。浏览器不在常见路径时，传入 `--chromium "/path/to/chrome"`。也可以运行 `npx playwright-core install chromium` 安装与锁定版本配套的浏览器。

新音频可以直接驱动这个场景。有准确的拍表时一并传入：

```sh
npm run film -- --audio ./my-track.wav --out ./my-track.mp4
npm run film -- --audio ./my-track.wav --cues ./cues.json --out ./my-cut.mp4
```

`cues.json` 的时间单位为秒，数组按时间升序排列。`land` 为落针，`attacks` 为压杆触底，`replies` 为叶尖回弹。

```json
{ "land": 0.5, "attacks": [1.12, 1.74, 2.36, 3.60, 4.22, 4.84, 5.46], "replies": [0.81, 1.43, 2.05, 2.67, 3.91, 4.53, 5.15] }
```

## 修改工程

- [src/world.js](src/world.js) 包含唱机、榨橙机、材料、灯光和机位。网页和 MP4 共用这里的 `draw(time, score)`。
- [src/score.js](src/score.js) 包含示例拍表、压合与回程曲线、本地音频的低音起音检测。
- [src/sleeve.js](src/sleeve.js) 绘制唱片封套。字体与许可在[技能素材目录](../assets/fonts/)。
- `npm test` 验证七个接触点、空拍和立体声音频的起音检测。
