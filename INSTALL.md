# 安装 paper-vinyl（买家一页版）

把「唱片微缩世界」装到你的 Agent 里，然后用一句话让它出片。

## 一、最快路径（一条命令）

```bash
curl -fsSL https://raw.githubusercontent.com/1535273240sch-droid/paper-vinyl/main/install.sh | bash
```

脚本会自动找到你机器上的 Agent 技能目录，把完整技能（SKILL.md + 脚本 + 素材 + 参考图 + 字体 + 许可证）放进去，然后自检 `python3 / blender / ffmpeg`。

常用变体：

```bash
bash install.sh --all          # 同时装到 ~/.claude ~/.codex ~/.agents
bash install.sh --target DIR   # 指定技能根目录
bash install.sh --project      # 额外装进当前项目 .agents/skills
```

## 二、不用命令行

1. 下载发行包：`https://github.com/1535273240sch-droid/paper-vinyl/releases/latest`（或本仓库 `dist/paper-vinyl-skill-v3.1.0.zip`）。
2. 解压，得到一个 `paper-vinyl/` 文件夹。
3. 整个文件夹拖进下面任一位置（保持内部目录结构不变）：

| Agent | 放这里 |
| --- | --- |
| Claude Code（个人） | `~/.claude/skills/paper-vinyl/` |
| Codex（个人） | `~/.codex/skills/paper-vinyl/` |
| 通用 / 项目级 | `<项目>/.agents/skills/paper-vinyl/` |

4. 开新会话，说：`用 $paper-vinyl 给这段音乐做一支唱片微缩景观`。

## 三、交给 Agent 自己装

把下面这段原样粘给你的 Agent，它会自己下载并装好：

```
帮我安装 paper-vinyl 技能：在终端执行
curl -fsSL https://raw.githubusercontent.com/1535273240sch-droid/paper-vinyl/main/install.sh | bash
装完读取 ~/.claude/skills/paper-vinyl/SKILL.md（或 .agents/skills/paper-vinyl/SKILL.md），
之后按它的流程工作：固定整机全景、一个可数出来的重复动作、交付 MP4 + 可编辑 .blend。
```

## 四、依赖

| 组件 | 用途 | 备注 |
| --- | --- | --- |
| Python 3.10+ | 全部脚本入口 | `scripts/render.py` 等 |
| Blender 5.3 | 建模与渲染 | 不在 PATH 时用 `--blender /path/to/blender` |
| FFmpeg（含 libx264/AAC） | 成片封装、带声排练 | 可用 `--ffmpeg` 指定 |

`proof` 模式只需要 Blender + Python；出带声 MP4 才需要 FFmpeg。

## 五、装完先验证

```bash
cd ~/.claude/skills/paper-vinyl
python3 scripts/render.py --preset sidewalk --mode proof --out ./proof     # 街角开舞
python3 scripts/render.py --preset control-room --mode final --out ./film  # 控制室（带声成片）
```

`./proof` 里出现 `paper-vinyl.blend` 与关键帧图、`./film/paper-vinyl.mp4` 能正常播放，环境就是通的。

## 六、正式交付一句话

> 用 `$paper-vinyl` 给这段音乐做一支唱片微缩景观，让一个物理动作反复踩拍，直接交付 MP4 和可编辑工程。

技能会带你先定拍点、定场所、定显露顺序，在最终机位排练最难的一句，最后按 `references/production.md` 出片。

## 七、目录里都有什么

```
paper-vinyl/
├── SKILL.md                 技能入口与工作流（metadata.version 3.1.0）
├── agents/openai.yaml       显示名与默认提示词
├── scripts/                 14 个检查/渲染脚本（render、rehearse、score、compare…）
├── assets/                  底稿、材质、时间线、字体、示例世界（含 .blend 与原创试音）
├── references/              20+ 篇实作文档与实帧对照图
└── LICENSE                  MIT（字体为 SIL OFL，见 assets/fonts/*-OFL.txt）
```

## 八、常见问题

- **装完 Agent 不认技能**：确认路径是 `.../skills/paper-vinyl/SKILL.md`，中间不能少一层；然后开新会话。
- **渲染报找不到 blender**：`--blender` 传绝对路径，例如 macOS `/Applications/Blender.app/Contents/MacOS/Blender`。
- **成片没声音**：检查 FFmpeg 是否带 AAC；`ffmpeg -encoders | grep aac`。
- **中文/衬线字体缺字**：字体随包提供在 `assets/fonts/`，不要删。