# 一段话交给 Agent（复制即用）

## A. 让 Agent 自己安装

```
帮我安装 paper-vinyl 技能：在终端执行
curl -fsSL https://raw.githubusercontent.com/1535273240sch-droid/paper-vinyl/main/install.sh | bash
装完读取 ~/.claude/skills/paper-vinyl/SKILL.md（或 .agents/skills/paper-vinyl/SKILL.md），
以后所有音乐类委托按它的流程走：固定整机全景 + 一个能数出来的重复动作 + 交付 MP4 与可编辑 .blend。
```

## B. 装好之后的正式下单话术

```
用 $paper-vinyl 给这段音乐做一支唱片微缩景观：
- 音乐文件：<贴路径或拖进来>
- 情绪/场所：<例：深夜便利店雨夜 / 清晨雪岸>
- 必须踩拍的实物动作：<例：伞骨收合、压杆触底、桨叶入水>
- 交付：1920x1080 / 60fps 的 MP4 + 可重新打开的 .blend
先交首份完整带声片，再按我的意见修片。
```

## C. 只想改、不想重做

```
用 $paper-vinyl 修片：音乐、镜头、拍表都不动，只改 <场所元素 / 材质 / 灯位 / 动作行程>，
保持同一个接触点和回程，改完给我新版 MP4 与 .blend。
```

## D. 交付前自检（Agent 会跑）

```
按 references/production.md 核对：起止时间、画幅、帧率、解码、音轨偏移；
抽查关键事件帧的实际画面；把 .blend 在另一处重新打开确认声音、字体、贴图就位。
```