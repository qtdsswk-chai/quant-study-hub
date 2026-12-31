"""一键在 量化入门实战/个人实验/ 创建隔离实验沙盒，自动写入假设预注册模板与独立脚本，绝不污染原仓库。"""
import argparse
import datetime
import json
import os
import platform
import re
import sys
from pathlib import Path

GH_ROOT = Path(__file__).resolve().parent
BASE_ROOT = GH_ROOT.parent
SANDBOX_ROOT = BASE_ROOT / '个人实验'

TEMPLATES = {
    'A': {
        'label': 'A-组合优化 (PyPortfolioOpt)',
        'commit': 'a6638d2e06dae6f444fd022cfd4b3c528902a85b',
        'code': '''"""个人独立实验脚本（项目 A：组合优化与协方差收缩）。只读原仓库，结果只输出到当前目录。"""
from pathlib import Path
import sys
import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
GH = HERE.parent.parent / "Github项目"
sys.path[:0] = [str(GH / "A-组合优化")]
import 复现组合 as base  # 只读导入原基线函数

# === TODO 1: 在这里修改你预先登记的实验参数（一次只改一个变量！） ===
CUT_DATE = "2017-07-01"   # 原基线是 2017-01-01
OUT_DIR = HERE / "输出"
OUT_DIR.mkdir(exist_ok=True)


def main():
    p = base.prices()
    train, w, nav, summary = base.holdout(p, cut=CUT_DATE)
    print(f"切分日 {CUT_DATE} | 训练行数={len(train)} | 后段行数={len(nav)}")
    print(summary.round(5).to_string())

    # === TODO 2: 自己写一个反例或泄漏检查断言 ===
    p_shock = p.copy()
    p_shock.iloc[-1, 0] *= 1.10
    _, w_shock, _, _ = base.holdout(p_shock, cut=CUT_DATE)
    assert np.allclose(w, w_shock), "发现未来价格泄漏！"
    print("未来价格扰动测试通过：训练权重纹丝不动。")

    summary.to_csv(OUT_DIR / "后段比较.csv", encoding="utf-8-sig")
    nav.to_csv(OUT_DIR / "后段净值.csv", encoding="utf-8-sig")
    print("已保存至:", OUT_DIR)


if __name__ == "__main__":
    main()
''',
    },
    'B': {
        'label': 'B-配对交易 (pairs-trading-research)',
        'commit': '632daaea68f1c7f209ab8c62b0e11362b020a8b6',
        'code': '''"""个人独立实验脚本（项目 B：配对交易与双腿费用审计）。只读原仓库，结果只输出到当前目录。"""
from pathlib import Path
import sys
import pandas as pd

HERE = Path(__file__).resolve().parent
GH = HERE.parent.parent / "Github项目"
sys.path[:0] = [str(GH / "B-配对交易")]
import 复现配对 as base  # 只读导入原基线函数

# === TODO 1: 一次只改一个参数 ===
PAIR = "HDFC_ICICI"
CUT_DATE = "2025-04-01"
RATE_PER_LEG = 0.002   # 对照原基线 0.001（10 bp -> 20 bp）
OUT_DIR = HERE / "输出"
OUT_DIR.mkdir(exist_ok=True)


def main():
    info_base, d_base, t_base = base.split_test(PAIR, cut=CUT_DATE, rate=0.001)
    info_new, d_new, t_new = base.split_test(PAIR, cut=CUT_DATE, rate=RATE_PER_LEG)
    assert t_base.entry_date.equals(t_new.entry_date), "仅改费率时成交日期不应变化！"
    print("基准 10bp:", {k: round(v, 4) if isinstance(v, float) else v for k, v in info_base.items()})
    print("对照新费率:", {k: round(v, 4) if isinstance(v, float) else v for k, v in info_new.items()})
    print("含浮盈亏变化（卢比）:", round(info_new["双腿含浮盈亏"] - info_base["双腿含浮盈亏"], 4))
    pd.DataFrame([info_base, info_new]).to_csv(OUT_DIR / "费率对照.csv", index=False, encoding="utf-8-sig")
    print("已保存至:", OUT_DIR)


if __name__ == "__main__":
    main()
''',
    },
    'C': {
        'label': 'C-截面因子入门（离线 20 股 Rank IC）',
        'commit': 'a6638d2e06dae6f444fd022cfd4b3c528902a85b (reuses stock_prices.csv read-only)',
        'code': '''"""个人独立实验脚本（项目 C：截面因子与 Rank IC 离线实战）。"""
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
GH = HERE.parent.parent / "Github项目"
sys.path[:0] = [str(GH / "C-截面因子入门")]
import 截面因子与RankIC实战 as factor_lab

OUT_DIR = HERE / "输出"
OUT_DIR.mkdir(exist_ok=True)

# === TODO: 修改持仓周期(如 5/10/20)或成本(如 0.001/0.002)，先在 假设预注册.md 写下预测 ===
if __name__ == "__main__":
    factor_lab.main(out=OUT_DIR, horizon=20, cost_rate=0.0015)
''',
    },
}


def create_sandbox(project, name, out_root=SANDBOX_ROOT):
    project = project.upper()
    if project not in TEMPLATES:
        raise ValueError(f'未知项目: {project}（仅支持 A / B / C）')
    safe_name = re.sub(r'[^\w\u4e00-\u9fff\-]+', '_', name.strip()).strip('_')[:40] or 'exp'
    stamp = datetime.date.today().strftime('%Y%m%d')
    dest = out_root / f'{stamp}_{project}_{safe_name}'
    idx = 2
    while dest.exists():
        dest = out_root / f'{stamp}_{project}_{safe_name}_{idx}'
        idx += 1
    dest.mkdir(parents=True, exist_ok=True)
    meta = TEMPLATES[project]

    hyp = f'''# 假设预注册与实验日志｜{dest.name}

- **创建时间**：{datetime.datetime.now().strftime('%Y-%m-%d %H:%M')}
- **对应项目**：{meta['label']}
- **上游锁定提交**：`{meta['commit']}`
- **Python 环境**：`{sys.version.split()[0]}` ({platform.machine()})
- **样本状态**：历史已知样本（复现与消融，不可宣称为严格样本外实盘）

## 1. 运行前填写（先预测，再点运行！）
- **本次只改哪一个变量**：____
- **我的事前预测（含方向和量级）**：____
- **可推翻条件（什么结果说明我的预测错了？）**：____
- **主评价指标与单位**：____
- **同口径对照基准**：____

## 2. 运行后记录
- **实际结果（附精确数字与日期）**：____
- **与预测是否一致？若不一致，原因定位**：____
- **我亲手写过/核对过的断言或代码行**：____
- **AI 辅助部分（诚实记录）**：____
- **局限性与下一步**：____
'''
    (dest / '假设预注册.md').write_text(hyp, encoding='utf-8')
    (dest / '实验脚本.py').write_text(meta['code'], encoding='utf-8')
    launcher = '''#!/bin/zsh
cd "$(dirname "$0")" || exit 1
PY=/opt/anaconda3/bin/python3
if [[ ! -x "$PY" ]]; then PY="$(command -v python3)"; fi
"$PY" -B 实验脚本.py
'''
    lp = dest / '运行与校验.command'
    lp.write_text(launcher, encoding='utf-8')
    os.chmod(lp, 0o755)
    (dest / 'meta.json').write_text(
        json.dumps(
            {
                'project': project,
                'name': safe_name,
                'created': datetime.datetime.now().isoformat(timespec='seconds'),
                'upstream_commit': meta['commit'],
                'python': sys.version.split()[0],
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding='utf-8',
    )
    return dest


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description='一键新建隔离量化实验沙盒')
    ap.add_argument('--project', choices=['A', 'B', 'C'], help='选择项目 A/B/C')
    ap.add_argument('--name', default='', help='实验短名')
    ap.add_argument('--root', type=Path, default=SANDBOX_ROOT, help='沙盒父目录（默认 量化入门实战/个人实验）')
    args = ap.parse_args()
    proj = args.project
    name = args.name
    if not proj:
        proj = input('请选择项目 [A=组合优化 / B=配对交易 / C=截面因子] (默认 A): ').strip().upper() or 'A'
    if not name:
        name = input('输入实验短名（如 lw_monthly_20bp）: ').strip() or 'exp'
    path = create_sandbox(proj, name, args.root)
    print(f'已创建个人实验目录：{path}')
    print('下一步：先填 假设预注册.md，再双击 运行与校验.command！')
