#!/usr/bin/env python3
"""从本地 量化入门实战/ 与 笔试面试/ 自动构建可部署到 GitHub Pages 的静态云端站点。

用法：
  python3 build_site.py                 # 全量构建（含 PDF，适合私有或自用仓库）
  python3 build_site.py --exclude-pdfs  # 排除 PDF 教材（适合公开仓库，保留全部题目/脚本/MD/Notebook）
"""
import argparse
import datetime
import json
import os
import shutil
import sys
from pathlib import Path

HUB = Path(__file__).resolve().parent
WORKSPACE = HUB.parent
STUDY_SRC = WORKSPACE / '量化入门实战'
PRACTICE_SRC = WORKSPACE / '笔试面试'

STUDY_OUT = HUB / 'study'
PRACTICE_OUT = HUB / 'practice'

STUDY_ALLOWED_EXTS = {
    '.pdf', '.md', '.ipynb', '.py', '.csv', '.html', '.htm',
    '.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif',
    '.txt', '.json', '.xlsx', '.xls', '.docx',
}
PRACTICE_ALLOWED_EXTS = {
    '.pdf', '.md', '.ipynb', '.py', '.csv', '.html', '.htm',
    '.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif',
    '.txt', '.json', '.xlsx', '.xls', '.docx',
}
SKIP_DIRS = {
    '__pycache__', 'node_modules', 'wheels', '.packages', '实验工作区',
    'anaconda_projects', '排版插图', '原版源码', '.git', '.devcontainer',
}
SCRIPTS = [
    '3-4周/账户实验.py',
    '5-6周/公开项目复现/复现.py',
    '7-8周/稳健性实验.py',
    'Github项目/A-组合优化/复现组合.py',
    'Github项目/B-配对交易/复现配对.py',
    'Github项目/C-截面因子入门/截面因子与RankIC实战.py',
    'Github项目/A-组合优化/进阶扩展_滚动再平衡与成本敏感性.py',
    'Github项目/B-配对交易/进阶扩展_滚动斜率与资金收益率审计.py',
    'Github项目/校验.py',
]


def load_json_list(path: Path):
    if not path.is_file():
        return []
    try:
        data = json.loads(path.read_text(encoding='utf-8'))
        return data if isinstance(data, list) else []
    except (OSError, json.JSONDecodeError):
        return []


def clean_dir(d: Path):
    if d.exists():
        shutil.rmtree(d)
    d.mkdir(parents=True, exist_ok=True)


def should_include_study_file(rel: Path, p: Path, exclude_pdfs: bool) -> bool:
    if any(part.startswith('.') or part in SKIP_DIRS for part in rel.parts):
        return False
    if rel.parts[0] == '学习网站':
        return False
    ext = p.suffix.lower()
    if exclude_pdfs and ext == '.pdf':
        return False
    if 'PyPortfolioOpt' in rel.parts:
        in_key = (
            p.name in ('README.md', 'CONTRIBUTING.md', 'LICENSE', 'LICENSE.txt')
            or ('tests' in rel.parts and 'resources' in rel.parts and ext == '.csv')
            or ('pypfopt' in rel.parts and ext == '.py')
            or ('cookbook' in rel.parts and (ext == '.ipynb' or ('data' in rel.parts and ext == '.csv')))
        )
        if not in_key:
            return False
    if ext not in STUDY_ALLOWED_EXTS:
        # Preserve extensionless MIT LICENSE files
        if p.name == 'LICENSE':
            return True
        return False
    if p.name in ('elegantbook.cls', 'ElegantBook-LICENSE.txt', 'test_lab.py'):
        return False
    return True


def should_include_practice_file(rel: Path, p: Path, exclude_pdfs: bool) -> bool:
    if any(part.startswith('.') or part in SKIP_DIRS for part in rel.parts):
        return False
    if rel.parts[0] == '练习网站':
        return False
    ext = p.suffix.lower()
    if exclude_pdfs and ext == '.pdf':
        return False
    if ext not in PRACTICE_ALLOWED_EXTS:
        return False
    return True


def copy_assets(src_assets: Path, dst_assets: Path, skip_names=()):
    dst_assets.mkdir(parents=True, exist_ok=True)
    for p in src_assets.iterdir():
        if p.is_file() and p.name not in skip_names and not p.name.startswith('.'):
            shutil.copy2(p, dst_assets / p.name)


def build_study(exclude_pdfs: bool):
    print('→ 构建 study/（量化学习中心）…')
    files_out = STUDY_OUT / 'files'
    data_out = STUDY_OUT / 'data'
    assets_out = STUDY_OUT / 'assets'
    clean_dir(files_out)
    data_out.mkdir(parents=True, exist_ok=True)
    # 仅同步 Ace 编辑器、图标和基础样式（保留云端改编后的 site.js 与 site.css 补丁）
    copy_assets(STUDY_SRC / '学习网站/assets', assets_out, skip_names=('site.js', 'site.css'))

    lib_items = []
    resources = []
    for p in sorted(STUDY_SRC.rglob('*')):
        if not p.is_file():
            continue
        rel = p.relative_to(STUDY_SRC)
        if not should_include_study_file(rel, p, exclude_pdfs):
            continue
        dest = files_out / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(p, dest)
        posix = rel.as_posix()
        st = p.stat()
        top = posix.split('/', 1)[0] if '/' in posix else '(根目录)'
        ext = p.suffix.lower().lstrip('.') or ('txt' if p.name == 'LICENSE' else '')
        resources.append(posix)
        lib_items.append({
            'path': posix,
            'name': p.name,
            'group': top,
            'ext': ext,
            'size': st.st_size,
            'mtime': datetime.datetime.fromtimestamp(st.st_mtime).strftime('%Y-%m-%d %H:%M'),
            'editable': posix.startswith(('新增资料/', '个人实验/')) and p.suffix.lower() in ('.md', '.txt', '.py'),
            'deletable': False,
            'runnable': p.suffix.lower() == '.py',
        })

    # 额外复制模拟平台 CSV 数据（如果未被包含）
    sim_data_src = STUDY_SRC / '3-4周/模拟平台/data'
    if sim_data_src.is_dir():
        sim_data_dst = STUDY_OUT / 'sim_data'
        clean_dir(sim_data_dst)
        for p in sorted(sim_data_src.glob('*.csv')):
            shutil.copyfile(p, sim_data_dst / p.name)

    course = json.loads((STUDY_SRC / '学习网站/course.json').read_text(encoding='utf-8'))
    custom_drills = load_json_list(STUDY_SRC / '新增资料/自定义微练.json')
    all_drills = list(course.get('drills', [])) + custom_drills
    books = course['files']
    pdfs = []
    for f in books:
        cand = next((k for k in resources if k.startswith(f + '/') and k.endswith('.pdf') and '阶段操作流程' not in k), '')
        pdfs.append(cand)
    outputs = sorted(k for k in resources if any('/' + d + '/' in k for d in ['实验结果', '研究结果', '结果']))

    payload = dict(course)
    payload.update(
        drills=all_drills,
        resources=resources,
        outputs=outputs,
        pdfs=pdfs,
        scripts=SCRIPTS,
        excludePdfs=exclude_pdfs,
        builtAt=datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        uploadCategories=['教材PDF', '笔记MD', '笔记本IPYNB', '脚本与数据', '其他资料'],
        practiceSiteUrl='../practice/',
        version='Pyodide (浏览器端 Python)',
        cloudMode=True,
    )
    (data_out / 'course.json').write_text(json.dumps(payload, ensure_ascii=False), encoding='utf-8')
    (data_out / 'library.json').write_text(
        json.dumps({'items': lib_items, 'total': len(lib_items), 'categories': payload['uploadCategories']}, ensure_ascii=False),
        encoding='utf-8',
    )
    print(f'   study/: {len(lib_items)} 份资料, {len(all_drills)} 道微练, {len(pdfs)} 册主 PDF')


def build_practice(exclude_pdfs: bool):
    print('→ 构建 practice/（笔面试练习室）…')
    files_out = PRACTICE_OUT / 'files'
    data_out = PRACTICE_OUT / 'data'
    assets_out = PRACTICE_OUT / 'assets'
    clean_dir(files_out)
    data_out.mkdir(parents=True, exist_ok=True)
    copy_assets(PRACTICE_SRC / '练习网站/assets', assets_out, skip_names=('app.js', 'app.css'))

    lib_items = []
    for p in sorted(PRACTICE_SRC.rglob('*')):
        if not p.is_file():
            continue
        rel = p.relative_to(PRACTICE_SRC)
        if not should_include_practice_file(rel, p, exclude_pdfs):
            continue
        dest = files_out / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(p, dest)
        posix = rel.as_posix()
        st = p.stat()
        top = posix.split('/', 1)[0] if '/' in posix else '(根目录)'
        lib_items.append({
            'path': posix,
            'name': p.name,
            'group': top,
            'ext': p.suffix.lower().lstrip('.'),
            'size': st.st_size,
            'mtime': datetime.datetime.fromtimestamp(st.st_mtime).strftime('%Y-%m-%d %H:%M'),
            'editable': False,
            'deletable': False,
        })

    guide_src = PRACTICE_SRC / '量化实习笔试与面试手册.pdf'
    guide_dst = PRACTICE_OUT / 'guide.pdf'
    if not exclude_pdfs and guide_src.is_file():
        shutil.copy2(guide_src, guide_dst)
    elif guide_dst.exists():
        guide_dst.unlink()

    base_bank = json.loads((PRACTICE_SRC / '练习网站/problems.json').read_text(encoding='utf-8'))
    custom_p = load_json_list(PRACTICE_SRC / '新增资料/自定义编程题.json')
    base_manual = json.loads((PRACTICE_SRC / '练习网站/manual48.json').read_text(encoding='utf-8'))
    gb_manual = load_json_list(PRACTICE_SRC / '练习网站/greenbook.json')
    qre_manual = load_json_list(PRACTICE_SRC / '练习网站/qre_interviews.json')
    custom_q = load_json_list(PRACTICE_SRC / '新增资料/自定义面试题.json')
    interviews = json.loads((PRACTICE_SRC / '练习网站/interviews.json').read_text(encoding='utf-8'))

    # 静态站包含全部 6 组测试用例，供浏览器端 Pyodide 即时判题（完全无需后端）
    start_payload = dict(
        problems=list(base_bank) + custom_p,
        manual48=list(base_manual) + list(gb_manual) + list(qre_manual) + custom_q,
        greenbookCount=len(gb_manual),
        qreCount=len(qre_manual),
        manualPages=64,
        hasPdf=(not exclude_pdfs and guide_src.is_file()),
        excludePdfs=exclude_pdfs,
        builtAt=datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        uploadCategories=['面经与真题PDF', '笔记与复盘MD', '脚本与数据', '其他资料'],
        studySiteUrl='../study/',
        cloudMode=True,
        version='Pyodide (浏览器端 Python)',
        **interviews,
    )
    (data_out / 'start.json').write_text(json.dumps(start_payload, ensure_ascii=False), encoding='utf-8')
    (data_out / 'library.json').write_text(
        json.dumps({'items': lib_items, 'total': len(lib_items), 'categories': start_payload['uploadCategories']}, ensure_ascii=False),
        encoding='utf-8',
    )
    print(f'   practice/: {len(lib_items)} 份资料, {len(start_payload["manual48"])} 道手册题, {len(start_payload["problems"])} 道编程题')


def build_resume_docs():
    # 将两份简历参考 MD 同步到云端与本地 resume/data/ 供简历工坊内嵌查阅
    targets = [HUB / 'resume/data']
    local_r_data = STUDY_SRC / '学习网站/resume/data'
    if local_r_data.parent.is_dir():
        targets.append(local_r_data)
    for r_data in targets:
        r_data.mkdir(parents=True, exist_ok=True)
        for src, dst_name in [
            (STUDY_SRC / '统计研二一页简历与投递启动包.md', 'starter-guide.md'),
            (STUDY_SRC / '新增资料/笔记MD/量化项目实现与简历STAR指南.md', 'star-guide.md'),
        ]:
            if src.is_file():
                shutil.copy2(src, r_data / dst_name)


def folder_size_mb(root: Path) -> float:
    total = sum(p.stat().st_size for p in root.rglob('*') if p.is_file() and '.git' not in p.parts)
    return total / (1024 * 1024)


def main():
    ap = argparse.ArgumentParser(description='构建日序量化云端静态学习站')
    ap.add_argument('--exclude-pdfs', action='store_true', help='排除 PDF 文件（用于公开仓库瘦身或版权考量）')
    args = ap.parse_args()

    if not STUDY_SRC.is_dir() or not PRACTICE_SRC.is_dir():
        sys.exit('未找到 量化入门实战/ 或 笔试面试/ 目录，请确认 云端量化学习站/ 位于 /Users/a/Desktop/量化/ 下。')

    build_study(args.exclude_pdfs)
    build_practice(args.exclude_pdfs)
    build_resume_docs()

    meta = {
        'builtAt': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'excludePdfs': args.exclude_pdfs,
    }
    (HUB / 'shared/build-meta.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'✓ 构建完成！总体积约 {folder_size_mb(HUB):.1f} MB（exclude_pdfs={args.exclude_pdfs}）')


if __name__ == '__main__':
    main()
