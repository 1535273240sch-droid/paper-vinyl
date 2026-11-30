# 唱片折纸 · Paper Vinyl

一个把黑胶唱片变成立体纸剧场的 Agent Skill。唱针落下，街道从沟槽旁逐段展开。滑板手越过跳台，电车接过下一圈。唱臂抬起换轨，街景收回，海岸、帆船和折纸鲸在同一张唱片上升起。镜头始终看得到整台唱机。

[![《街角开舞》中的纸电车与折纸鲸。两幅画面均由仓库模板渲染。](docs/sidewalk-groove.jpg)](https://github.com/Rain-dust/paper-vinyl/releases/tag/v1.0.0)

[下载并播放 24 秒示例 MP4](https://github.com/Rain-dust/paper-vinyl/releases/download/v1.0.0/sidewalk-groove.mp4)

《街角开舞》演示双轨换景。《控制室》演示一首歌如何驱动一个完整的盘面。混音台、磁带机、监听灯和喷花跟随不同的节拍，成片采用同一个低机位整机镜头。

![《控制室》预设实渲，盘面上的混音台、磁带机、监听灯和强拍喷花。](docs/control-room.jpg)

## 一句话交给 Agent

> 请从 https://github.com/Rain-dust/paper-vinyl 安装 `paper-vinyl` 技能到当前项目，先读 README，按你的 Agent 宿主选择安装目录，实际执行安装并验证能读取 SKILL.md 和 Blender 模板。如果 Git 无法拉取，按 README 的下载回退安装。最后告诉我怎么调用。

Agent 需要有终端、联网和写入目标目录的权限。安装技能只需要 Git 和技能安装方式。Blender、Python、FFmpeg 是渲染时的依赖。

### 单命令安装

在目标项目目录运行。需要 Git、Node.js 22.20+ 和 npm。

```sh
npx --yes skills add Rain-dust/paper-vinyl --skill paper-vinyl --agent codex --copy --yes
```

使用 Claude Code 时把 `codex` 换成 `claude-code`。其他宿主按其 Agent 标识填写。要跨项目使用，可加 `--global`。[安装器文档与 Agent 列表](https://github.com/vercel-labs/skills/blob/main/README.md)

也可以克隆仓库，把 [`skills/paper-vinyl/`](skills/paper-vinyl/) 整个目录复制到宿主的技能目录。Codex 项目级入口为 `.agents/skills/paper-vinyl/`，Claude Code 项目级入口为 `.claude/skills/paper-vinyl/`。验证目录里的 `SKILL.md`、两个 Blender 场景模板和 `scripts/render.py` 都能打开，并在技能列表中查找 `paper-vinyl`。已打开的会话若还未显示，从该项目新开会话。

### 下载回退

如果 Git 连接失败，从 [GitHub 下载 main 分支 ZIP](https://github.com/Rain-dust/paper-vinyl/archive/refs/heads/main.zip)，将其中 `skills/paper-vinyl/` 整个目录复制到 Agent 的技能目录。若环境只能访问 GitHub API，按仓库 `main` 的 [Contents API](https://api.github.com/repos/Rain-dust/paper-vinyl/contents/skills/paper-vinyl) 递归下载同一个目录，保留其结构后安装。

## 给一首新曲目做新的世界

> 用 `$paper-vinyl` 为我给的歌设计一个新的唱片世界。先按实际音色、节奏和乐句变化挑一个场所，再设计盘面、背景、底座和唱臂，让开场、应答和重拍回归各有自己的动作。最后交付整机镜头 MP4。

[新曲目的场景推导](skills/paper-vinyl/references/music-led-worlds.md)和[空盘底稿用法](skills/paper-vinyl/references/production.md)均随技能安装。

《潮生贝厅》的[整机实帧与首版制作方法](skills/paper-vinyl/references/first-cut.md)演示如何从一记拨弦反推主体、底座、唱臂和布景，再从成片检查拍后的接力。新曲目可独立更换机身和臂体，场景随首次过针逐步展开，并在后续乐句中持续演奏。

想看一段音乐怎样牵动整座场景，可以对照《Psycho · 盲区站》的四张成片帧，跟着低音的进入、抽空和回归，读出列车为什么出洞、停车，又为什么放行。[逐拍制作拆解](skills/paper-vinyl/references/phrase-choreography.md)

《Walk Away · 双星天文台》里，彗星沿弧线持续飞行，一记低鼓却能沿台阶和唱机刻度传到观众眼前。六张成片帧展示普通拍、低鼓留空和重入的区别，以及同一拍在四分之一秒内怎样走过整台唱机。[光脉版动作与灯光拆解](skills/paper-vinyl/references/flow-and-pulse.md)

AJR《屋顶铜管秀》的两版用了同一段录音。把画面并排播放，能看到给鼓槌留出回弹时间之后，重拍怎样从触鼓一路传到号沿。制作新曲时，Agent 会先用实际混音和最终机位试排最密的一句，再渲染全片。[两版动态对照与带声试排](skills/paper-vinyl/references/beat-rehearsal.md)

《空洞之心》把一记鼓拆成了三个可见时刻。纸拱先蓄力，在鼓头响起的那一帧压到底，随后回弹，金环沿唱片传开。两版同拍对照展示了怎样在整机镜头里看清这一击。[找鼓点起音、排主体动作与回弹](skills/paper-vinyl/references/attack-and-rebound.md)

## 装好后直接出片

《Se Me Nota》把空中的主角从直升机交给拖旗水上飞机，再在重鼓回来时交还。《Throwaway》则让蝴蝶飞过空拍，只取几处鼓点，让花瓣上的露珠碰到黑胶。这两例可以一起看，判断一段音乐该增加动线，还是该给主角腾出空间。[飞行、拖旗与流光](skills/paper-vinyl/references/flight-and-trails.md) · [从跑灯改成落露](skills/paper-vinyl/references/dewfall.md)

> 用 `$paper-vinyl` 跑一遍《街角开舞》模板，生成 24 秒 MP4。完整展示落针、街区第二圈、换轨、鲸跃和收景，使用模板的原创声轨。

> 用 `$paper-vinyl` 做一支相同机制的短片。外圈是夜市和骑车送花的人，内圈是清晨渔港和追着浪跑的海鸟。用一个低角度整机镜头，先审关键帧，再交付 24 秒 MP4 和可编辑 Blender 工程。

> 用 `$paper-vinyl` 渲染《控制室》预设，交付 24.5 秒 MP4。用模板的原创配乐，让混音台、监听灯、纸音符和重拍喷花各自踩点。

在 Codex 可用 `$paper-vinyl` 明确调用，其他 Agent 直接点名该技能。默认示例可直接渲染，换题材时按 [制作与导出](skills/paper-vinyl/references/production.md) 修改纸件、角色及动线。

## 本地渲染

需要 Python 3.10+、Blender 5.3（已验证）和有 libx264、AAC 的 FFmpeg。从仓库根目录运行。

```sh
python skills/paper-vinyl/scripts/render.py --mode proof --out ./proof
python skills/paper-vinyl/scripts/render.py --mode final --out ./film
python skills/paper-vinyl/scripts/render.py --preset control-room --mode final --out ./control-film
```

`proof` 输出 9 张关键帧和可编辑工程，运行到这一步只需要 Blender 和 Python。`preview` 输出 864×576 全片。`final` 输出 1800×1200、24 fps 的带声 MP4。Windows 找不到软件时，给 `--blender` 和 `--ffmpeg` 传带引号的完整路径。

《控制室》的 proof 有 12 张关键帧。Final 为 24.5 秒、1608×1072、24 fps。

- [开场抓点与整机审片](skills/paper-vinyl/references/direction.md#片头的第一下和紧接着的一下)
- [不同录音的视觉风格与动作设计](skills/paper-vinyl/references/music-led-worlds.md#从录音决定视觉风格)
- [背景、底座、唱臂与针尖的设计](skills/paper-vinyl/references/set-and-hardware.md)
- [让主景在重拍处转向镜头](skills/paper-vinyl/references/direction.md#主景什么时候朝向镜头)
- [成片音轨对齐与动作帧复核](skills/paper-vinyl/references/production.md#成片音轨对齐)
- [盘面分区、节拍映射、音符与地面喷花](skills/paper-vinyl/references/beat-driven-scenes.md)
- [唱针、折叠顺序和镜头设计](skills/paper-vinyl/references/direction.md)
- [换场景、换配乐和运行逐帧回归检查](skills/paper-vinyl/references/production.md)
- [Agent 加载的技能入口](skills/paper-vinyl/SKILL.md)

两个示例都使用本地合成的原创配乐和动作拟音。换用有权使用的本地音乐时，双轨用 `--tracks`，单轨用 `--soundtrack` 提供与成片时间轴对齐的混音。

## English quick start

Ask your coding agent to install `paper-vinyl` from this repository into the current project, verify that it can read `SKILL.md` and the Blender template, then render Sidewalk Groove (24 seconds) or run the Control Room preset (24.5 seconds) for beat-driven paper effects. The install command above targets Codex. The [production guide](skills/paper-vinyl/references/production.md) identifies the scene, styling, audio and export controls.

代码和文档采用 MIT 许可。字体采用 SIL Open Font License 1.1，许可随文件附带。 [MIT](LICENSE) · [Barlow](skills/paper-vinyl/assets/fonts/Barlow-OFL.txt) · [DM Serif Text](skills/paper-vinyl/assets/fonts/DMSerifText-OFL.txt)

[Agent Skills specification](https://agentskills.io/specification)
