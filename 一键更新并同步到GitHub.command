#!/bin/zsh
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "=== 日序量化 · 一键更新并同步到 GitHub ==="
PYTHON_BIN="python3"
if [[ -x "/opt/anaconda3/bin/python3" ]]; then
  PYTHON_BIN="/opt/anaconda3/bin/python3"
elif [[ -x "/opt/homebrew/bin/python3" ]]; then
  PYTHON_BIN="/opt/homebrew/bin/python3"
fi

# 默认排除 PDF 以保护公开仓库隐私；若改用私有仓库可去掉 --exclude-pdfs
"$PYTHON_BIN" -B build_site.py --exclude-pdfs

if [[ ! -d ".git" ]]; then
  echo "提示：当前目录尚未初始化 Git 仓库。请先按 README.md 关联你的 GitHub 仓库后再运行本脚本。"
  exit 1
fi

git status -s
git add -A
if git diff --cached --quiet; then
  echo "✓ 内容没有新变化，无需推送。"
  exit 0
fi

STAMP="$(date '+%Y-%m-%d %H:%M')"
git commit -m "chore: sync local quant materials ($STAMP)"
git push origin main
echo "✓ 已推送到 GitHub！GitHub Actions 将在约 30–60 秒内自动更新你的 GitHub Pages 网址。"
