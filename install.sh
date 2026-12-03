#!/usr/bin/env bash
# Paper Vinyl · 唱片微缩世界 — 一键安装器
# 用法:
#   curl -fsSL https://raw.githubusercontent.com/1535273240sch-droid/paper-vinyl/main/install.sh | bash
#   bash install.sh                 # 装到检测到的 Agent 技能目录
#   bash install.sh --all           # 同时装到 ~/.claude ~/.codex ~/.agents
#   bash install.sh --target DIR    # 指定技能根目录（该目录下生成 paper-vinyl/）
#   bash install.sh --project       # 额外装到当前项目 .agents/skills
set -euo pipefail

REPO="${PAPER_VINYL_REPO:-1535273240sch-droid/paper-vinyl}"
BRANCH="${PAPER_VINYL_BRANCH:-main}"
SKILL="paper-vinyl"
VERSION_EXPECT="3.1.0"

ALL=0
PROJECT=0
TARGETS=()

while [ $# -gt 0 ]; do
  case "$1" in
    --all) ALL=1 ;;
    --project) PROJECT=1 ;;
    --target) shift; TARGETS+=("$1") ;;
    --target=*) TARGETS+=("${1#*=}") ;;
    -h|--help) sed -n '2,9p' "$0"; exit 0 ;;
    *) echo "未知参数: $1" >&2; exit 2 ;;
  esac
  shift
done

say() { printf '%s\n' "$*"; }
die() { printf '✖ %s\n' "$*" >&2; exit 1; }

# ---------- 目标目录 ----------
if [ ${#TARGETS[@]} -eq 0 ]; then
  [ "$ALL" = 1 ] && TARGETS+=("$HOME/.claude/skills" "$HOME/.codex/skills" "$HOME/.agents/skills")
  if [ ${#TARGETS[@]} -eq 0 ]; then
    for d in "$HOME/.claude/skills" "$HOME/.codex/skills" "$HOME/.agents/skills"; do
      [ -d "$(dirname "$d")" ] && TARGETS+=("$d")
    done
  fi
  if [ ${#TARGETS[@]} -eq 0 ]; then
    say "未发现已有的 Agent 技能目录，默认装到 ~/.claude/skills"
    TARGETS+=("$HOME/.claude/skills")
  fi
  [ "$PROJECT" = 1 ] && TARGETS+=("$PWD/.agents/skills")
fi

# ---------- 下载 ----------
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

fetch() { # url dest
  if command -v curl >/dev/null 2>&1; then curl -fsSL --retry 3 "$1" -o "$2"
  elif command -v wget >/dev/null 2>&1; then wget -qO "$2" "$1"
  elif command -v python3 >/dev/null 2>&1; then
    python3 - "$1" "$2" <<'PY'
import sys, urllib.request
req = urllib.request.Request(sys.argv[1], headers={"User-Agent": "paper-vinyl-installer"})
with urllib.request.urlopen(req, timeout=120) as r, open(sys.argv[2], "wb") as f:
    f.write(r.read())
PY
  else die "需要 curl、wget 或 python3"; fi
}

say "→ 下载 paper-vinyl ($REPO@$BRANCH)"
if fetch "https://codeload.github.com/$REPO/zip/refs/heads/$BRANCH" "$TMP/src.zip"; then
  if command -v unzip >/dev/null 2>&1; then
    unzip -q "$TMP/src.zip" -d "$TMP/x"
  else
    python3 - "$TMP/src.zip" "$TMP/x" <<'PY'
import sys, zipfile
zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])
PY
  fi
  SRC="$TMP/x/$(basename "$REPO")-$BRANCH/skills/$SKILL"
else
  say "  zip 下载失败，改用 git"
  command -v git >/dev/null 2>&1 || die "需要 git 或可用的 zip 下载"
  git clone --depth 1 --branch "$BRANCH" "https://github.com/$REPO.git" "$TMP/g"
  SRC="$TMP/g/skills/$SKILL"
fi
[ -f "$SRC/SKILL.md" ] || die "下载内容里找不到 skills/$SKILL/SKILL.md"

VER="$(sed -n 's/^  version: *"\{0,1\}\([0-9.]*\)"\{0,1\}.*/\1/p' "$SRC/SKILL.md" | head -1)"
say "  版本: ${VER:-unknown}${VER:+ (期望 $VERSION_EXPECT)}"

# ---------- 安装 ----------
for root in "${TARGETS[@]}"; do
  mkdir -p "$root"
  dest="$root/$SKILL"
  if [ -f "$dest/SKILL.md" ]; then
    if [ -f "$dest/scripts/render.py" ] && [ -d "$dest/assets" ]; then
      say "↻ 覆盖已存在的 $dest"
    else
      say "! $dest 已存在但不是完整技能，先备份"
      mv "$dest" "$dest.bak.$(date +%Y%m%d%H%M%S)"
    fi
  fi
  rm -rf "$dest"
  mkdir -p "$dest"
  cp -a "$SRC/." "$dest/"
  rm -rf "$dest/__pycache__" "$dest/scripts/__pycache__" "$dest/assets/__pycache__"
  chmod +x "$dest"/scripts/*.py 2>/dev/null || true
  say "✔ 已安装 → $dest"
done

# ---------- 依赖自检 ----------
say ""
say "依赖自检:"
chk() { if command -v "$1" >/dev/null 2>&1; then say "  ✔ $1 $(command -v "$1")"; else say "  ○ 未找到 $1 — $2"; fi; }
chk python3 "需要 3.10+，脚本入口"
chk blender "用于 Blender 路线（5.3 已验证），或用 --blender 指定路径"
chk node    "用于 Three.js 路线（建议 22.12+）"
chk ffmpeg  "成片封装/带声导出必需"
python3 - <<'PY' 2>/dev/null || true
import sys
print("  ✔ python", sys.version.split()[0], "(需 >= 3.10)" if sys.version_info < (3,10) else "")
PY

# ---------- 下一步 ----------
FIRST="${TARGETS[0]}/$SKILL"
say ""
say "完成。在 Agent 里这样用:"
say "  用 \$paper-vinyl 给这段音乐做一支唱片微缩景观，让一个物理动作反复踩拍，直接交付 MP4 和可编辑工程。"
say ""
say "技能目录: $FIRST"
say "先渲染自带样片验证环境:"
say "  cd \"$FIRST\" && python3 scripts/render.py --preset sidewalk --mode proof --out ./proof"