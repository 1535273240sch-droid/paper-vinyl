# 制作与导出

## 新曲目用空盘底稿

空盘底稿提供整机、唱针、可选扇区地纸和一个低角度镜头。由单独的 Python 模块创建题材专属的地面、主体、道具、路径和动作。先按 [从音乐长出场景](music-led-worlds.md) 定方向，再用 `--world` 传入这个模块。已有两部示例继续用下方预设。

```sh
python scripts/render.py --world ./my_world.py --config ./look.json --mode proof --out ./new-proof
blender --factory-startup -b ./new-proof/paper-vinyl.blend --python-exit-code 1 -P scripts/rehearse_phrase.py -- --mix ./aligned-mix.wav --start 9.8 --end 12.6 --out ./review/phrase.mp4
python scripts/render.py --world ./my_world.py --config ./look.json --soundtrack ./aligned-mix.wav --mode final --out ./new-film
```

上例的 9.8–12.6 秒换成自己片子里最容易挤在一起的一句。第一步定构图和盘面相位，第二步带声连看动作能否赶上下一拍。若需要调整，在世界模块改动作后，用新的输出目录重建工程并复看。[试排方法与 AJR 同拍对照](beat-rehearsal.md)

配置可选。`timeline.duration` 和 `land` 按成片秒数填写，`bpm` 决定底稿的旋转尺度，具体击点取自录音。`proof_times` 可放入落针、主要击点、展开最满和最后一帧的时间。`title`、`artist_credit`、`plinth_mark`、`materials` 和 `backdrop` 可调基础外观。造型与立体布景见[背景与唱机设计](set-and-hardware.md)。`--soundtrack` 从成片零秒播放已经对齐的混音。

世界模块导出 `build(stage)`，创建对象后返回一个 `update(frame, seconds, beat, spin)` 函数。`beat` 以落针为 0，`spin` 是当前盘面弧度。`stage` 提供 `rotor`、`cover`、`paper`、`deck`、`MeshParts`、`materials`、`place`、`visible`、`move`、`rotate`、`scale`、`fold` 和 `path`。所有场景对象在 `rotor` 下统一旋转，`place` 默认将空物件放在盘面坐标。需要扇区地纸时调用一次 `add_floor(面纸材质, 边缘材质)`。用 `support_ready(x, y)` 读取地纸在对应盘面坐标铺稳的拍位。场景若有额外旋转的局部坐标系，先转换到盘面坐标。

为片段里选中的真实事件留出专属动作。要换曲速，先确定入场和片尾的实际时间，再设置节拍、落针和结尾方式，最后检查音乐相位和可见性。

### 单曲持续展开与换壳

新世界默认在播放中结束。下例用 48 fps、固定整机机位，在第一个半秒内落针。相机目标点与正交宽度均为场景单位，换场所后应按最高、最宽的动作重新取景。

```json
{
  "timeline": {"duration": 16, "land": 0.4, "bpm": 96, "fps": 48, "ending": "hold"},
  "camera_locked": true,
  "camera": [1.6, -13.5, 6.3],
  "camera_target": [-1.0, 0.0, 1.25],
  "camera_width": 9.5
}
```

- `hold` 让地纸只展开一次，针尖持续贴槽，转盘转至最后一帧。世界模块用 `stage.unfold(beat, start, rise)` 驱动铰链或形态键，参数单位都是拍，`beat` 使用传入的累计值。需要地纸承托时，从 `stage.support_ready(x, y)` 返回的盘面拍位开始。把拨弦、冲击、余韵另绑到成片秒数。此模式的 `stage.lift` 等于片长，工程不会生成抬针标记。
- 确需收折时，用 `"ending": "lift"` 和具体 `"lift"` 秒数，并安排上层、墙脚、地面依次收回。已有配置单写 `lift` 即沿用抬针结尾。两个演示预设有各自的时间轴。
- 世界模块除了原有的 `build(stage)`，可单独实现 `build_case(stage)` 或 `build_arm(stage)`。实现哪个，底稿就隐藏哪一组现成造型，然后调用该函数。底座组包含壳体、脚、面板和控制件。唱臂组包含轴套、臂管、配重和停靠架。把新件放入 `stage.deck`，底座托住唱盘下缘及轴座，转动臂体和配重以 `stage.arm` 为父级。其局部原点是转轴，局部 +X 指向唱头，`stage.arm_length` 给出到针尖的平面距离。固定轴套建在 `stage.pivot.location` 的水平位置。原唱头、悬臂和 `stage.tip` 仍随铰链工作；盘面高度是 `stage.disc_z`，`stage.needle_xy` 是落针的世界坐标。用播放、抬起和最大展开的实际姿态检查间隙。
- `stage.cover` 是封套的本地坐标系，封面朝局部 −Y。`stage.ground` 可更换材质，或在世界模块里隐藏并建自己的承托面。`stage.camera` 可用来挂远景板；镜头方向与取景宽度由配置驱动。生成远景图只是可选手段，实体布景、绘制背景与程序化材质一样可以完成这层空间。

## 双轨模板《街角开舞》

使用 Python 3.10+、Blender 5.3 和 FFmpeg（含 libx264、AAC）。模板在 Blender 5.3 验证。默认 EEVEE 需要合适的图形驱动。如果图形初始化失败，可尝试 `--engine cycles`，它使用 Cycles 默认设备，通常是 CPU。

在技能目录运行以下命令，输出目录应为空或尚未创建。也可以用脚本的完整路径，从其他工作目录运行。

```sh
python scripts/render.py --mode proof --out ./proof
python scripts/render.py --mode final --out ./film
```

- `proof` 生成 9 张关键帧 PNG 和可编辑的 `paper-vinyl.blend`，只需要 Python 和 Blender。
- `preview` 生成 864×576、24 fps 的完整 24 秒 MP4。
- `final` 生成 1800×1200、24 fps 的 MP4，附工程、WAV 和帧序列。主文件是输出目录中的 `paper-vinyl.mp4`。
- 用 `--blender`、`--ffmpeg` 指定可执行程序路径。macOS 会尝试 Blender 的标准 Applications 目录。
- 两次落针在 1.250 s 和 12.548 s。模板转一圈需要 4.928 s，每轨占两圈。

## 单轨模板《控制室》

从技能目录运行。

```sh
python scripts/render.py --preset control-room --mode proof --out ./control-proof
python scripts/render.py --preset control-room --mode final --out ./control-film
```

单轨模板为 24.5 秒、24 fps。Proof 输出 12 张关键帧和可编辑工程，preview 为 48% 尺寸，final 为 1608×1072。默认配乐在本地合成，低鼓、反拍和纸景共用 [节拍表](../assets/control_room_cues.py)。主文件为 `paper-vinyl.mp4`。

换封套和材质时，复制 [control_room.json](../assets/control_room.json)，改 `title`、`artist_credit`、`materials` 或 `sans_font`，再用 `--config` 指向副本。改造源场景时，将 `control_room.py`、`control_room_cues.py` 和 `fonts/` 一起复制到项目，用 `--scene` 指向副本。

换入有权使用的本地音频时，将完整混音从成片 0 秒导出，再用 `--soundtrack ./mix.wav`。在配置中添加 `onsets.kick` 和 `onsets.reply`，各含 32 个以成片 0 秒为起点的秒数。此预设以 1.107 秒为第一个拍位、以 `60/89` 秒为每拍的基准。曲速相差较大时，重排旋转、落针和收折，然后重新对照音轨。

```sh
blender -b ./control-proof/paper-vinyl.blend --python-exit-code 1 -P scripts/check_control_room.py
```

单轨检查扫描全片，核对唱臂与设备、音符、火花的相交，以及附件与底座的可见性依赖。模板命名变动时同步改检查脚本。详见 [盘面节拍与交互](beat-driven-scenes.md)。

## 改造双轨场景

把 `assets/scene.json` 和 `assets/sidewalk_groove.py` 连同 `assets/fonts/` 一起复制到项目目录，再用 `--config` 和 `--scene` 指向副本。建议先渲染默认 proof 建立基准，再按用户的题材修改。

- JSON 包含封套的 `title`、两组背景色 `street_backdrop`、`shore_backdrop`，以及按 Blender 材质名覆盖的 `materials`。颜色用不带井号的六位十六进制串。封套默认使用随模板附带的开放字体。非拉丁标题可用 `sans_font`、`serif_font` 选用支持所需字形的本地字体，路径可相对 JSON。
- `a_layout` 和 `b_layout` 定义每段建筑工厂、半径、切向偏移和旋转。`city_ground`、`coast_ground` 定义连续基面。用 `MeshParts` 的 `prism`、`xz`、`box` 建有厚度的闭合纸件。
- `detail_fold` 和 `detail_keys` 指定先收的层。替换屋顶或棚布后更新铰链和分层选择。`resolve_records` 驱动地纸和物件顺序。新增移动角色接到 `mount`，让落脚或接水的支撑纳入 `plan_support`，再在 `resolve_exits` 定义退场。
- 换主角或动线时，更新姿态函数的路径、朝向和响应时间，按实际纸件尺寸复查周围场景。改时长或换轨位置时一起改 Blender 时间、配乐与拟音 cue、导出帧数和回归检查范围。默认模板的 24 秒和机械相位已配好。

### 配乐

默认在本地合成两段原创配乐和拟音。可替换为有使用权限的本地音频。每轨给 9.856 秒的可用素材。下例从两个文件各自的第 2 秒和第 4.5 秒取样，按落针时刻入场。

```sh
python scripts/render.py --out ./my-film --tracks ./a.wav ./b.wav --track-starts 2 4.5
```

### 成片音轨对齐

用 [check_audio_sync.py](../scripts/check_audio_sync.py) 对照有权使用的本地源文件和导出的 MP4。选开头、中段和后段几个辨识度高的瞬态。输入使用源文件的实际媒体时间，并按截取和放置的位置填写两个起点。

```sh
python scripts/check_audio_sync.py --source ./track.m4a --film ./paper-vinyl.mp4 --media-in 18 --film-in 1.2 --anchors 19 24.5 31 --limit-ms 20
```

工具用局部波形估算成片时间。`audio_offset_ms` 为正表示音频比预期晚。`correlation` 用于识别可靠匹配。匹配不可靠时换一个更明确的瞬态。怀疑偏移超出默认范围时可用 `--search-ms` 调整范围。

对每个锚点，从画面中读出预定事件的帧号，例如槌头接触鼓皮的帧，传入 `--visual-frames` 和实际 `--fps`。`visual_minus_audio_ms` 为正表示画面事件晚于声音。帧 1 是被检查视频的第一帧。需要检查同时发生的事件时，加 `--visual-limit-ms` 指定允许的绝对偏差。动作超限会返回 `visual_outside_limit` 并以非零状态退出。设计为延后的接力可直接读取时间差，并按该乐句的预期判断。[一记鼓槌的实测例子](beat-rehearsal.md)

保留媒体时间戳再做对照。原曲首个解码帧可能晚于媒体 0 秒。从裸样本读出的标记若以首个样本为零，先换算成媒体秒数。检查报告可帮助发现混音、AAC 入场和截头造成的固定偏移。结合 [起动、峰值与接力](beat-driven-scenes.md#把拍点落实到成片帧) 审看片段。

## 复核

回归检查会扫完示例的 576 帧，定位屋顶还开着墙就开始折、地纸先于墙收回，以及角色仍落脚地纸就误收的情况。改了对象名、扇区或时间线时同步修改检查。最终还要审看画面。

```sh
blender -b ./proof/paper-vinyl.blend --python-exit-code 1 -P scripts/check_sequence.py
```
