# Paper Vinyl · Three.js 版

在浏览器里播放《日光榨橙机》。六秒原声从本仓库发行包的 `paper-vinyl/assets/day-press/original.wav` 无损转为 FLAC。播放时唱针在 0.50 秒落下，压杆跟随七次低音压在橙子上，2.98 秒的空拍保持抬起。模型、灯光和动作均由 Three.js 实时绘制。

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
