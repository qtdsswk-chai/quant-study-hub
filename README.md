# 日序量化 · 云端量化学习与求职工作台

将本地两套量化学习网站（`量化入门实战` / `笔试面试`）整合为**跨设备可访问的纯静态 GitHub Pages 站点**，并新增 **简历模板库与在线 A4 编辑器** 与 **GitHub 私密 Gist / 仓库跨设备进度同步**。

## 模块总览

| 路径 | 功能 |
|---|---|
| `/` (`index.html`) | 统一门户总览、跨模块进度仪表盘、6 阶段实习路线 |
| `/study/` | 量化学习中心（56 天课程 / 34 天核心必修、15 道自动断言微练、13 本可逐格运行 Jupyter 笔记本、纯前端万科 A / GOOG 模拟交易台、项目 A/C/B 源码与结果表） |
| `/practice/` | 笔面试练习室（56 道手册与 A 股多因子题、48 道自动判题编程题 Q7–Q18、112 道扩展口述题、25 分钟模拟面试、间隔复习队列） |
| `/resume/` | **简历工坊**：12 个 GitHub / Overleaf 公开模板精选库 + 实时 A4 编辑器（极简量化 / 中文学术 / 紧凑双栏 3 套排版、项目 A/C/B STAR 一键插入、1 页溢出预警、导出 PDF / LaTeX / MD / JSON） |
| `/sync.html` | **GitHub 跨设备同步中心**：Secret Gist（推荐）或私有仓库双向合并同步，并兼容本地 `8796` / `8797` JSON 备份互通 |

## 在浏览器直接跑 Python

本站通过按需加载 **Pyodide 0.27.5 (WebAssembly)** 在浏览器端执行 Python 代码、中文报错诊断、变量透视与 48 道题自动评测（并支持按需加载 `numpy` / `pandas` / `matplotlib` / `scipy`）。
> 说明：涉及原生 C 扩展的重型回测脚本（`cvxpy` / `backtesting` / `statsmodels` / `校验.py` SHA-256 文件完整性校验）在本站提供只读源码与结果表浏览；完整实跑仍建议在本机双击 `量化入门实战/启动学习网站.command`（8796）。

## 本地更新并同步到 GitHub

1. 在本地照常把新资料放进 `量化入门实战/新增资料/` 或 `笔试面试/新增资料/`，或新增自定义题目；
2. 双击 `一键更新并同步到GitHub.command`（或运行 `python3 build_site.py`，公开仓库不想带 PDF 可加 `--exclude-pdfs`）；
3. 推送到 `main` 分支后，`.github/workflows/pages.yml` 会自动部署到 GitHub Pages。

## 开源许可与致谢

- 组合优化复现模块源自 MIT 许可项目 [PyPortfolioOpt](https://github.com/robertmartin8/PyPortfolioOpt)（Copyright © 2018 Robert Andrew Martin）。
- 配对交易审计模块源自 MIT 许可项目 `pairs-trading-research`（Copyright © 2026 Chaitanya Gupta）。
- 简历模板库仅收录并链接公开平台原项目（Jake's Resume、sb2nov/resume、billryan/resume、Deedy-Resume、Awesome-CV、RenderCV、Reactive Resume 等），版权归原作者所有。

## 隐私与安全说明

- 同步使用的 GitHub Personal Access Token **仅保存在用户自己的浏览器 `localStorage`**，只发送到 `https://api.github.com`。
- 若本站点仓库设为 Public（免费 GitHub Pages），请务必把学习进度、个人笔记与简历草稿同步到 **Secret Gist** 或单独的 **Private 仓库**，切勿提交到公开仓库。
