# 制作与导出

## 模板入口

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

## 改造现有场景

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

## 复核

回归检查会扫完示例的 576 帧，定位屋顶还开着墙就开始折、地纸先于墙收回，以及角色仍落脚地纸就误收的情况。改了对象名、扇区或时间线时同步修改检查。最终还要审看画面。

```sh
blender -b ./proof/paper-vinyl.blend --python-exit-code 1 -P scripts/check_sequence.py
```
