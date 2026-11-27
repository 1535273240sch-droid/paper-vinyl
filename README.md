# 唱片折纸 · Paper Vinyl

一个把黑胶唱片变成立体纸剧场的 Agent Skill。唱针落下，街道从沟槽旁逐段展开。滑板手越过跳台，电车接过下一圈。唱臂抬起换轨，街景收回，海岸、帆船和折纸鲸在同一张唱片上升起。镜头始终看得到整台唱机。

[![《街角开舞》中的纸电车与折纸鲸。两幅画面均由仓库模板渲染。](docs/sidewalk-groove.jpg)](https://github.com/Rain-dust/paper-vinyl/releases/tag/v1.0.0)

[下载并播放 24 秒示例 MP4](https://github.com/Rain-dust/paper-vinyl/releases/download/v1.0.0/sidewalk-groove.mp4)

## 一句话交给 Agent

> 请从 https://github.com/Rain-dust/paper-vinyl 安装 `paper-vinyl` 技能到当前项目，先读 README，按你的 Agent 宿主选择安装目录，实际执行安装并验证能读取 SKILL.md 和 Blender 模板。如果 Git 无法拉取，按 README 的下载回退安装。最后告诉我怎么调用。

Agent 需要有终端、联网和写入目标目录的权限。安装技能只需要 Git 和技能安装方式。Blender、Python、FFmpeg 是渲染时的依赖。

### 单命令安装

在目标项目目录运行。需要 Git、Node.js 22.20+ 和 npm。

```sh
npx --yes skills add Rain-dust/paper-vinyl --skill paper-vinyl --agent codex --copy --yes
```

使用 Claude Code 时把 `codex` 换成 `claude-code`。其他宿主按其 Agent 标识填写。要跨项目使用，可加 `--global`。[安装器文档与 Agent 列表](https://github.com/vercel-labs/skills/blob/main/README.md)

也可以克隆仓库，把 [`skills/paper-vinyl/`](skills/paper-vinyl/) 整个目录复制到宿主的技能目录。Codex 项目级入口为 `.agents/skills/paper-vinyl/`，Claude Code 项目级入口为 `.claude/skills/paper-vinyl/`。验证目录里的 `SKILL.md`、`assets/sidewalk_groove.py` 和 `scripts/render.py` 都能打开，并在技能列表中查找 `paper-vinyl`。已打开的会话若还未显示，从该项目新开会话。

### 下载回退

如果 Git 连接失败，从 [Release 下载技能 ZIP](https://github.com/Rain-dust/paper-vinyl/releases/download/v1.0.0/paper-vinyl-skill.zip)，将其中的 `paper-vinyl/` 整个目录复制到 Agent 的技能目录。若环境只能访问 GitHub API，按仓库 `main` 的 [Contents API](https://api.github.com/repos/Rain-dust/paper-vinyl/contents/skills/paper-vinyl) 递归下载同一个目录，保留其结构后安装。

## 装好后直接出片

> 用 `$paper-vinyl` 跑一遍《街角开舞》模板，生成 24 秒 MP4。完整展示落针、街区第二圈、换轨、鲸跃和收景，使用模板的原创声轨。

> 用 `$paper-vinyl` 做一支相同机制的短片。外圈是夜市和骑车送花的人，内圈是清晨渔港和追着浪跑的海鸟。用一个低角度整机镜头，先审关键帧，再交付 24 秒 MP4 和可编辑 Blender 工程。

在 Codex 可用 `$paper-vinyl` 明确调用，其他 Agent 直接点名该技能。默认示例可直接渲染，换题材时按 [制作与导出](skills/paper-vinyl/references/production.md) 修改纸件、角色及动线。

## 本地渲染

需要 Python 3.10+、Blender 5.3（已验证）和有 libx264、AAC 的 FFmpeg。从仓库根目录运行。

```sh
python skills/paper-vinyl/scripts/render.py --mode proof --out ./proof
python skills/paper-vinyl/scripts/render.py --mode final --out ./film
```

`proof` 输出 9 张关键帧和可编辑工程，运行到这一步只需要 Blender 和 Python。`preview` 输出 864×576 全片。`final` 输出 1800×1200、24 fps 的带声 MP4。Windows 找不到软件时，给 `--blender` 和 `--ffmpeg` 传带引号的完整路径。

- [唱针、折叠顺序和镜头设计](skills/paper-vinyl/references/direction.md)
- [换场景、换配乐和运行逐帧回归检查](skills/paper-vinyl/references/production.md)
- [Agent 加载的技能入口](skills/paper-vinyl/SKILL.md)

公开示例使用本地合成的原创双轨和动作拟音。给成片换歌时，可用 `--tracks` 指向你有权用于作品的两个本地文件。

## English quick start

Ask your coding agent to install `paper-vinyl` from this repository into the current project, verify that it can read `SKILL.md` and the Blender template, then render the bundled 24-second demo. The install command above targets Codex. The [production guide](skills/paper-vinyl/references/production.md) identifies the scene, styling, audio and export controls.

代码和文档采用 MIT 许可。字体采用 SIL Open Font License 1.1，许可随文件附带。 [MIT](LICENSE) · [Barlow](skills/paper-vinyl/assets/fonts/Barlow-OFL.txt) · [DM Serif Text](skills/paper-vinyl/assets/fonts/DMSerifText-OFL.txt)

[Agent Skills specification](https://agentskills.io/specification)
