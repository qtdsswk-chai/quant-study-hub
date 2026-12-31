'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RESUME_KEY = 'rixu.resume.v1';

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2800);
}

const STAR_PRESETS = {
  projA: {
    name: '组合风险估计与协方差收缩研究（PyPortfolioOpt 复现与扩展）',
    role: '独立复现与统计扩展',
    date: '2026.12 – 2027.01',
    bullets: [
      '基于 PyPortfolioOpt 1.6.0 与 20 只股票共同日期样本（896 个交易日），独立核对整股分配（剩余现金 $17.46）及未来价格扰动无泄漏断言。',
      '将单次切分升级为 252 日滚动窗口、每 63 日再平衡回测；对比样本协方差与 Ledoit-Wolf 收缩矩阵的条件数（[填入实测均值]），收缩强度 δ=[填入实测]，在 0/10/20 bp 成本下评估净收益、波动率、最大回撤与有效持股数（1/HHI）。',
      '研究局限：样本为固定事后股票池（含幸存者偏差），结论仅限方法验证与敏感性分析，不代表实盘收益承诺。'
    ].join('\n'),
  },
  projC: {
    name: '截面多因子研究流程与 Rank IC 检验（离线 20 股原型）',
    role: '核心实现',
    date: '2027.01',
    bullets: [
      '仅用本地历史日线离线构建动量（60 日）、低波动（-20 日波动率）、短期反转（-5 日）及等权复合因子，逐日执行 MAD 去极值（3×1.4826×MAD）与 Z-score 标准化。',
      '严格对齐 t 日收盘信号与 [t+1, t+1+H] 未来收益，计算 Rank IC / ICIR / 胜率及四分位分层扣费净值；注明重叠窗口导致的朴素 t 值偏高问题。',
      '设计“股票代码随机错配”与“前视偏差偷看当期收益”两个负控制反例，验证框架可识别失效（IC→0）与泄漏（IC 失真）。'
    ].join('\n'),
  },
  projB: {
    name: '配对交易开源项目方法与交易成本审计（pairs-trading-research）',
    role: '审计与扩展（副项目）',
    date: '2027.01',
    bullets: [
      '审计 3 组印度股票配对（495 日），定位原代码 3 项方法缺陷：① 误按 |价差| 而非双腿名义金额 |y|+|β|x 计费；② 静态斜率使用全样本未来信息；③ 后段仅 4 笔平仓导致统计功效不足。',
      '新增严格滞后 120 日滚动 OLS 斜率对比与 0–30 bp 双腿费率敏感性，将绝对卢比损益归一为双腿开仓名义本金收益率。'
    ].join('\n'),
  },
  statCourse: {
    name: '[替换为你的真实统计课程课题 / 助研论文名称]',
    role: '负责人 / 核心成员',
    date: '2026.09 – 2026.12',
    bullets: [
      '数据与预处理：整理 [来源 / 样本量 N / 特征维度 p]，处理缺失值、异常值与多重共线性问题。',
      '建模与验证：采用 [回归 / GLM / 时间序列 / Bootstrap] 并与 [基线模型] 对比，通过交叉验证与残差诊断检验假设。',
      '量化结果与局限：[填入具体指标提升幅度及适用条件]。'
    ].join('\n'),
  },
};

function defaultResumeData() {
  return {
    name: '你的姓名',
    target: '量化研究实习生 / 量化数据分析实习生',
    phone: '138-XXXX-XXXX',
    email: 'yourname@university.edu.cn',
    city: '上海 / 可线上或到岗',
    github: 'github.com/qtdsswk-chai',
    availability: '2027年X月起，每周 4–5 天，持续 3–6 个月｜预计 2028年6月毕业',
    education: [
      {
        school: '[你的研究生院校]',
        degree: '统计学 硕士（研二在读）',
        date: '2025.09 – 2028.06',
        detail: '主修：数理统计、回归分析、时间序列分析、多元统计分析、概率论、随机过程（仅保留能现场推导的 4–5 门）',
      },
      {
        school: '[你的本科院校]',
        degree: '[本科专业] 学士',
        date: '2021.09 – 2025.06',
        detail: 'GPA / 排名 / 奖学金（若无突出项可直接删除此行）',
      },
    ],
    projects: [
      STAR_PRESETS.statCourse,
      STAR_PRESETS.projA,
      STAR_PRESETS.projC,
    ],
    skills: [
      { cat: '统计与数学', val: '概率论、数理统计、线性回归与诊断（共线性/异方差/自相关/正则化）、假设检验与 Bootstrap、时间序列基础。' },
      { cat: '编程与工具', val: 'Python（能独立手写收益率、滚动窗口、Rank IC、回撤与 OLS；pandas / numpy 完成数据清洗与核验）、LaTeX / Git（按实际掌握增删）。' },
    ],
    extras: '英语：CET-6（XXX 分）｜竞赛/论文/证书：仅填写真实可核验项，无则留空隐藏本模块。',
    template: 'jake', // jake | academic | compact
    fontFamily: 'default',
    fontSize: 9.5,
    lineHeight: 1.38,
    padding: 12,
    accent: '#0f766e',
  };
}

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(RESUME_KEY) || 'null');
    if (raw && raw.active) return raw;
  } catch {}
  const initData = defaultResumeData();
  return {
    activeId: 'v01',
    updatedAt: Date.now(),
    active: initData,
    versions: [
      { id: 'v01', label: 'v0.1 统计背景+主项目模板', updatedAt: Date.now(), data: structuredClone(initData) },
    ],
  };
}

let state = loadState();
let templates = [];
let tplFilter = 'all';
let activeTab = 'editor';

function saveState() {
  state.updatedAt = Date.now();
  const idx = (state.versions || []).findIndex(v => v.id === state.activeId);
  if (idx >= 0) {
    state.versions[idx].data = structuredClone(state.active);
    state.versions[idx].updatedAt = state.updatedAt;
  }
  try {
    localStorage.setItem(RESUME_KEY, JSON.stringify(state));
    window.QuantSync?.touchLocal();
  } catch {
    toast('本地保存空间不足，请先导出 JSON 备份。');
  }
}

function renderBold(txt) {
  return esc(txt).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function bulletsList(str) {
  const lines = String(str || '').split('\n').map(s => s.trim().replace(/^[-•*]\s*/, '')).filter(Boolean);
  if (!lines.length) return '';
  return '<ul>' + lines.map(l => `<li>${renderBold(l)}</li>`).join('') + '</ul>';
}

function lintResume(d) {
  const allText = [
    d.name, d.target, d.extras,
    ...d.education.map(e => `${e.school} ${e.degree} ${e.detail}`),
    ...d.projects.map(p => `${p.name} ${p.bullets}`),
    ...d.skills.map(s => `${s.cat} ${s.val}`),
  ].join('\n');
  const placeholders = (allText.match(/\[[^\]]+\]|XXX|填入实测/g) || []).length;
  const nums = (allText.match(/\d+(?:\.\d+)?(?:\s*(?:%|bp|日|天|笔|股|倍|个月|页))?/gi) || []).length;
  const quantTerms = ['IC', 'Rank IC', 'ICIR', 'Ledoit', '条件数', 'HHI', '回撤', '滑点', '幸存者', '前视', 'OLS', 'Bootstrap', 't 值', '换手'].filter(t => allText.toLowerCase().includes(t.toLowerCase()));
  const riskyWords = ['精通', '实盘暴利', '稳赚', '绝对收益保证', '完全掌握'].filter(w => allText.includes(w));
  return { placeholders, nums, quantTerms, riskyWords };
}

function buildPaperHTML(d) {
  const contactLine = [d.phone, d.email, d.city, d.github].filter(Boolean).map(esc).join(' · ');
  const eduHtml = d.education.map(e => `
    <div class="r-entry">
      <div class="r-entry-top"><strong>${esc(e.school)}　${esc(e.degree)}</strong><span class="r-muted">${esc(e.date)}</span></div>
      ${e.detail ? `<div class="r-muted" style="font-size:0.93em">${renderBold(e.detail)}</div>` : ''}
    </div>`).join('');
  const projHtml = d.projects.map(p => `
    <div class="r-entry">
      <div class="r-entry-top"><strong>${esc(p.name)}${p.role ? `　<span class="r-muted" style="font-weight:500">| ${esc(p.role)}</span>` : ''}</strong><span class="r-muted">${esc(p.date)}</span></div>
      ${bulletsList(p.bullets)}
    </div>`).join('');
  const skillHtml = d.skills.map(s => `<div><strong>${esc(s.cat)}：</strong>${renderBold(s.val)}</div>`).join('');
  const extrasHtml = d.extras && d.extras.trim() ? `<div class="r-sec"><div class="r-sec-title">英语 / 竞赛 / 其他</div><div style="margin-top:3px">${renderBold(d.extras)}</div></div>` : '';

  if (d.template === 'compact') {
    return `
      <div class="r-head">
        <div><div class="r-name">${esc(d.name)}</div><div class="r-target">${esc(d.target)}</div></div>
        <div class="r-muted" style="font-size:0.86em;text-align:right">${esc(d.availability)}</div>
      </div>
      <div class="r-grid">
        <div class="r-left">
          <div class="r-sec" style="margin-top:0"><div class="r-sec-title">联系方式</div><div class="r-contact">${[d.phone, d.email, d.city, d.github].filter(Boolean).map(esc).join('<br>')}</div></div>
          <div class="r-sec"><div class="r-sec-title">教育背景</div>${d.education.map(e => `<div class="r-entry"><strong>${esc(e.school)}</strong><div style="font-size:0.92em">${esc(e.degree)}</div><div class="r-muted" style="font-size:0.86em">${esc(e.date)}</div>${e.detail ? `<div class="r-muted" style="font-size:0.86em;margin-top:2px">${renderBold(e.detail)}</div>` : ''}</div>`).join('')}</div>
          <div class="r-sec"><div class="r-sec-title">技能清单</div><div style="font-size:0.91em;margin-top:3px;display:flex;flex-direction:column;gap:4px">${skillHtml}</div></div>
          ${extrasHtml}
        </div>
        <div class="r-right">
          <div class="r-sec" style="margin-top:0"><div class="r-sec-title">研究与量化复现项目</div>${projHtml}</div>
        </div>
      </div>`;
  }

  return `
    <div class="r-head">
      <div>
        <div class="r-name">${esc(d.name)}</div>
        <div class="r-target">${esc(d.target)}</div>
        ${d.template === 'academic' && d.availability ? `<div class="r-muted" style="font-size:0.86em;margin-top:2px">${esc(d.availability)}</div>` : ''}
      </div>
      <div class="r-contact">
        ${d.template === 'academic' ? [d.phone, d.email, d.city, d.github].filter(Boolean).map(esc).join('<br>') : `${contactLine}${d.availability ? `<br>${esc(d.availability)}` : ''}`}
      </div>
    </div>
    <div class="r-sec"><div class="r-sec-title">教育背景</div>${eduHtml}</div>
    <div class="r-sec"><div class="r-sec-title">量化研究与开源复现项目</div>${projHtml}</div>
    <div class="r-sec"><div class="r-sec-title">专业技能（可脱稿现场验证）</div><div style="margin-top:3px;display:flex;flex-direction:column;gap:2px">${skillHtml}</div></div>
    ${extrasHtml}`;
}

function updatePreviewOnly() {
  const d = state.active;
  const paper = $('#a4Paper');
  if (!paper) return;
  const fontCls = d.fontFamily === 'sans' ? 'sans' : d.fontFamily === 'serif' ? 'serif' : '';
  paper.className = `tpl-${d.template} ${fontCls}`;
  paper.style.setProperty('--r-font', d.fontSize + 'pt');
  paper.style.setProperty('--r-lh', d.lineHeight);
  paper.style.setProperty('--r-pad', d.padding + 'mm');
  paper.style.setProperty('--r-accent', d.accent || '#0f766e');
  paper.innerHTML = buildPaperHTML(d);

  // A4 溢出检测（297mm 约 1122.5px @ 96dpi，留 6px 容差）
  const overflow = paper.scrollHeight > 1128;
  paper.classList.toggle('overflow', overflow);
  const lint = lintResume(d);
  $('#lintBar').innerHTML = `
    <span class="${overflow ? 'lint-bad' : 'lint-ok'}">${overflow ? '⚠ 已超出 1 页 A4！请精简文字或减小字号/边距' : '✓ 刚好控制在 1 页 A4 内'}</span>
    <span class="${lint.placeholders ? 'lint-warn' : 'lint-ok'}">${lint.placeholders ? `待替换占位符 ${lint.placeholders} 处` : '无未填占位符'}</span>
    <span>量化数字：<b>${lint.nums}</b> 个</span>
    <span>硬核关键词：<b>${lint.quantTerms.length}</b> 项</span>
    ${lint.riskyWords.length ? `<span class="lint-bad">警惕过度表述：${esc(lint.riskyWords.join('、'))}</span>` : '<span class="lint-ok">✓ 表述诚实克制</span>'}
  `;
}

function renderEditor() {
  const d = state.active;
  $('#tab-editor').innerHTML = `
    <div class="card toolbar no-print">
      <div class="row">
        <label class="small" style="font-weight:700">版本：
          <select id="verSel" style="padding:5px 8px;border:1px solid var(--line);border-radius:8px">
            ${(state.versions || []).map(v => `<option value="${esc(v.id)}" ${v.id === state.activeId ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}
          </select>
        </label>
        <button class="btn sm" id="newVer">+ 新建版本</button>
        <button class="btn sm" id="dupVer">复制</button>
        <button class="btn sm" id="delVer">删除</button>
      </div>
      <div class="row">
        <label class="small" style="font-weight:700">模板：
          <select id="tplSel" style="padding:5px 8px;border:1px solid var(--line);border-radius:8px">
            <option value="jake" ${d.template === 'jake' ? 'selected' : ''}>极简量化风（Jake 单栏）</option>
            <option value="academic" ${d.template === 'academic' ? 'selected' : ''}>中文学术风（billryan）</option>
            <option value="compact" ${d.template === 'compact' ? 'selected' : ''}>紧凑双栏风（Deedy 灵感）</option>
          </select>
        </label>
        <button class="btn primary sm" id="btnPrintPdf">打印 / 另存 1 页 PDF</button>
        <button class="btn sm" id="btnExpTex">导出 LaTeX (.tex)</button>
        <button class="btn sm" id="btnExpMd">导出 MD</button>
        <button class="btn sm" id="btnExpJson">导出 JSON</button>
      </div>
    </div>

    <div class="editor-wrap">
      <aside class="card ed-panel no-print">
        <div class="ed-group">
          <h4>排版微调（实时预览）</h4>
          <div class="ed-row2">
            <div class="ed-field"><label>字号 <b id="lblFs">${d.fontSize}</b>pt</label><input id="rngFs" type="range" min="8.2" max="11.2" step="0.1" value="${d.fontSize}"></div>
            <div class="ed-field"><label>行距 <b id="lblLh">${d.lineHeight}</b></label><input id="rngLh" type="range" min="1.2" max="1.65" step="0.02" value="${d.lineHeight}"></div>
          </div>
          <div class="ed-row2">
            <div class="ed-field"><label>页边距 <b id="lblPad">${d.padding}</b>mm</label><input id="rngPad" type="range" min="7" max="18" step="0.5" value="${d.padding}"></div>
            <div class="ed-field"><label>字体风格</label>
              <select id="fontSel">
                <option value="default" ${d.fontFamily === 'default' ? 'selected' : ''}>模板默认</option>
                <option value="sans" ${d.fontFamily === 'sans' ? 'selected' : ''}>现代无衬线</option>
                <option value="serif" ${d.fontFamily === 'serif' ? 'selected' : ''}>学术衬线</option>
              </select>
            </div>
          </div>
          <div class="ed-field"><label>强调色（仅中文学术/双栏模板生效，投递外资建议选深黑 #111827）</label><input id="clrAccent" type="color" value="${esc(d.accent || '#0f766e')}" style="height:32px;padding:2px"></div>
        </div>

        <div class="ed-group">
          <h4>基本信息</h4>
          <div class="ed-row2">
            <div class="ed-field"><label>姓名</label><input data-b="name" value="${esc(d.name)}"></div>
            <div class="ed-field"><label>手机</label><input data-b="phone" value="${esc(d.phone)}"></div>
          </div>
          <div class="ed-field"><label>求职意向</label><input data-b="target" value="${esc(d.target)}"></div>
          <div class="ed-row2">
            <div class="ed-field"><label>邮箱</label><input data-b="email" value="${esc(d.email)}"></div>
            <div class="ed-field"><label>城市 / 到岗地</label><input data-b="city" value="${esc(d.city)}"></div>
          </div>
          <div class="ed-field"><label>GitHub / 作品链接（可选）</label><input data-b="github" value="${esc(d.github)}"></div>
          <div class="ed-field"><label>可到岗时间与毕业年份</label><input data-b="availability" value="${esc(d.availability)}"></div>
        </div>

        <div class="ed-group">
          <h4>教育背景 <button class="mini-btn" id="addEdu">+ 添加</button></h4>
          ${d.education.map((e, i) => `
            <div class="ed-item">
              <div class="ed-item-head"><span>教育 #${i + 1}</span><div class="mini-btns"><button class="mini-btn del" data-deledu="${i}">删除</button></div></div>
              <div class="ed-row2">
                <div class="ed-field"><label>学校</label><input data-edu="${i}.school" value="${esc(e.school)}"></div>
                <div class="ed-field"><label>时间</label><input data-edu="${i}.date" value="${esc(e.date)}"></div>
              </div>
              <div class="ed-field"><label>学位 / 专业</label><input data-edu="${i}.degree" value="${esc(e.degree)}"></div>
              <div class="ed-field"><label>主修课程 / 成绩说明</label><textarea data-edu="${i}.detail" style="min-height:48px">${esc(e.detail)}</textarea></div>
            </div>`).join('')}
        </div>

        <div class="ed-group">
          <h4>量化项目与科研经历</h4>
          <div class="row" style="margin-bottom:8px;gap:5px">
            <button class="mini-btn" data-preset="projA">+ 插入项目 A</button>
            <button class="mini-btn" data-preset="projC">+ 插入项目 C</button>
            <button class="mini-btn" data-preset="projB">+ 插入项目 B</button>
            <button class="mini-btn" data-preset="statCourse">+ 统计课题模板</button>
          </div>
          ${d.projects.map((p, i) => `
            <div class="ed-item">
              <div class="ed-item-head"><span>项目 #${i + 1}</span><div class="mini-btns">
                ${i > 0 ? `<button class="mini-btn" data-mvproj="${i}:-1">↑</button>` : ''}
                ${i < d.projects.length - 1 ? `<button class="mini-btn" data-mvproj="${i}:1">↓</button>` : ''}
                <button class="mini-btn del" data-delproj="${i}">删除</button>
              </div></div>
              <div class="ed-field"><label>项目名称</label><input data-proj="${i}.name" value="${esc(p.name)}"></div>
              <div class="ed-row2">
                <div class="ed-field"><label>角色</label><input data-proj="${i}.role" value="${esc(p.role)}"></div>
                <div class="ed-field"><label>时间</label><input data-proj="${i}.date" value="${esc(p.date)}"></div>
              </div>
              <div class="ed-field"><label>STAR 要点（每行一条，支持 **加粗**）</label><textarea data-proj="${i}.bullets">${esc(p.bullets)}</textarea></div>
            </div>`).join('')}
        </div>

        <div class="ed-group">
          <h4>专业技能 <button class="mini-btn" id="addSkill">+ 添加分类</button></h4>
          ${d.skills.map((s, i) => `
            <div class="ed-item">
              <div class="ed-row2">
                <div class="ed-field"><label>分类</label><input data-skill="${i}.cat" value="${esc(s.cat)}"></div>
                <div style="display:flex;align-items:flex-end;justify-content:flex-end;padding-bottom:8px"><button class="mini-btn del" data-delskill="${i}">删除</button></div>
              </div>
              <div class="ed-field"><label>内容（只写脱稿能讲的）</label><textarea data-skill="${i}.val" style="min-height:48px">${esc(s.val)}</textarea></div>
            </div>`).join('')}
        </div>

        <div class="ed-group">
          <h4>英语 / 竞赛 / 证书（留空自动隐藏）</h4>
          <div class="ed-field"><textarea data-b="extras" style="min-height:54px">${esc(d.extras)}</textarea></div>
        </div>
        <div class="row">
          <label class="btn sm" style="cursor:pointer">导入简历 JSON<input type="file" id="impJson" accept=".json" hidden></label>
          <button class="btn danger sm" id="resetDemo">重置示例草稿</button>
        </div>
      </aside>

      <div class="preview-stage">
        <div class="lint-bar no-print" id="lintBar"></div>
        <div id="a4Paper"></div>
        <div class="small no-print">提示：点击「打印 / 另存 1 页 PDF」后，在系统打印弹窗中将目标选为<b>“另存为 PDF”</b>、纸张 <b>A4</b>、边距 <b>无</b>、关闭<b>“页眉和页脚”</b>，即可导出文字可选中、ATS 友好的高清一页 PDF！</div>
      </div>
    </div>
  `;
  bindEditorEvents();
  updatePreviewOnly();
}

function bindEditorEvents() {
  const d = state.active;
  $('#tab-editor').querySelectorAll('[data-b]').forEach(el => {
    el.oninput = () => { d[el.dataset.b] = el.value; saveState(); updatePreviewOnly(); };
  });
  $('#tab-editor').querySelectorAll('[data-edu]').forEach(el => {
    const [i, k] = el.dataset.edu.split('.');
    el.oninput = () => { d.education[+i][k] = el.value; saveState(); updatePreviewOnly(); };
  });
  $('#tab-editor').querySelectorAll('[data-proj]').forEach(el => {
    const [i, k] = el.dataset.proj.split('.');
    el.oninput = () => { d.projects[+i][k] = el.value; saveState(); updatePreviewOnly(); };
  });
  $('#tab-editor').querySelectorAll('[data-skill]').forEach(el => {
    const [i, k] = el.dataset.skill.split('.');
    el.oninput = () => { d.skills[+i][k] = el.value; saveState(); updatePreviewOnly(); };
  });

  $('#tplSel').onchange = e => { d.template = e.target.value; saveState(); updatePreviewOnly(); };
  $('#fontSel').onchange = e => { d.fontFamily = e.target.value; saveState(); updatePreviewOnly(); };
  $('#clrAccent').oninput = e => { d.accent = e.target.value; saveState(); updatePreviewOnly(); };
  $('#rngFs').oninput = e => { d.fontSize = +e.target.value; $('#lblFs').textContent = d.fontSize; saveState(); updatePreviewOnly(); };
  $('#rngLh').oninput = e => { d.lineHeight = +e.target.value; $('#lblLh').textContent = d.lineHeight; saveState(); updatePreviewOnly(); };
  $('#rngPad').oninput = e => { d.padding = +e.target.value; $('#lblPad').textContent = d.padding; saveState(); updatePreviewOnly(); };

  $('#addEdu').onclick = () => { d.education.push({ school: '[学校名]', degree: '[学位/专业]', date: '202X.09 – 202X.06', detail: '' }); saveState(); renderEditor(); };
  $('#addSkill').onclick = () => { d.skills.push({ cat: '工具/语言', val: '' }); saveState(); renderEditor(); };
  $('#tab-editor').querySelectorAll('[data-deledu]').forEach(b => b.onclick = () => { d.education.splice(+b.dataset.deledu, 1); saveState(); renderEditor(); });
  $('#tab-editor').querySelectorAll('[data-delproj]').forEach(b => b.onclick = () => { d.projects.splice(+b.dataset.delproj, 1); saveState(); renderEditor(); });
  $('#tab-editor').querySelectorAll('[data-delskill]').forEach(b => b.onclick = () => { d.skills.splice(+b.dataset.delskill, 1); saveState(); renderEditor(); });
  $('#tab-editor').querySelectorAll('[data-mvproj]').forEach(b => b.onclick = () => {
    const [i, dir] = b.dataset.mvproj.split(':').map(Number);
    const j = i + dir;
    if (j >= 0 && j < d.projects.length) { [d.projects[i], d.projects[j]] = [d.projects[j], d.projects[i]]; saveState(); renderEditor(); }
  });
  $('#tab-editor').querySelectorAll('[data-preset]').forEach(b => b.onclick = () => {
    d.projects.push(structuredClone(STAR_PRESETS[b.dataset.preset]));
    saveState(); renderEditor(); toast('已插入预设 STAR 条目（请替换 [方括号] 为真实实测值！）');
  });

  $('#verSel').onchange = e => {
    const v = state.versions.find(x => x.id === e.target.value);
    if (v) { state.activeId = v.id; state.active = structuredClone(v.data); saveState(); renderEditor(); }
  };
  $('#newVer').onclick = () => {
    const label = prompt('输入新版本名称（例如：v1.0-九坤因子岗）：');
    if (!label) return;
    const id = 'v' + Date.now().toString(36);
    state.versions.push({ id, label: label.trim(), updatedAt: Date.now(), data: structuredClone(d) });
    state.activeId = id; saveState(); renderEditor(); toast('已创建新版本：' + label);
  };
  $('#dupVer').onclick = () => {
    const cur = state.versions.find(x => x.id === state.activeId);
    const label = (cur?.label || '版本') + ' 副本';
    const id = 'v' + Date.now().toString(36);
    state.versions.push({ id, label, updatedAt: Date.now(), data: structuredClone(d) });
    state.activeId = id; saveState(); renderEditor(); toast('已复制版本');
  };
  $('#delVer').onclick = () => {
    if (state.versions.length <= 1) { toast('至少保留一个版本'); return; }
    if (!confirm('删除当前简历版本？')) return;
    state.versions = state.versions.filter(x => x.id !== state.activeId);
    state.activeId = state.versions[0].id;
    state.active = structuredClone(state.versions[0].data);
    saveState(); renderEditor();
  };

  $('#btnPrintPdf').onclick = () => window.print();
  $('#btnExpTex').onclick = () => exportLatex(d);
  $('#btnExpMd').onclick = () => exportMarkdown(d);
  $('#btnExpJson').onclick = () => window.QuantSync.downloadText(`简历-${d.name || 'quant'}.json`, JSON.stringify(d, null, 2));
  $('#impJson').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const obj = JSON.parse(await f.text());
      if (!obj.name || !Array.isArray(obj.projects)) throw new Error('格式不匹配');
      state.active = Object.assign(defaultResumeData(), obj);
      saveState(); renderEditor(); toast('已导入简历 JSON！');
    } catch { toast('无法导入该 JSON，请检查是否为本站导出的简历文件。'); }
  };
  $('#resetDemo').onclick = () => {
    if (!confirm('将当前版本重置为默认统计研二示范草稿？')) return;
    state.active = defaultResumeData(); saveState(); renderEditor(); toast('已重置示例草稿');
  };
}

function texEsc(s) {
  return String(s ?? '')
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([&%$#_{}])/g, '\\$1')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}')
    .replace(/\*\*([^*]+)\*\*/g, '\\textbf{$1}');
}

function exportLatex(d) {
  const tex = `% 使用 XeLaTeX 编译（推荐在 Overleaf 打开，Settings -> Compiler -> XeLaTeX）
% 风格参考：Jake's Resume / billryan/resume 单栏 ATS 友好排版
\\documentclass[10pt,a4paper]{article}
\\usepackage[UTF8,fontset=fandol]{ctex}
\\usepackage[margin=${d.padding}mm]{geometry}
\\usepackage{enumitem,hyperref}
\\pagestyle{empty}
\\setlength{\\parindent}{0pt}
\\newcommand{\\ressec}[1]{\\vspace{6pt}{\\large\\bfseries #1}\\vspace{2pt}\\hrule\\vspace{4pt}}
\\begin{document}
\\begin{center}
  {\\LARGE\\bfseries ${texEsc(d.name)}} \\\\[2pt]
  ${texEsc(d.target)} \\\\[2pt]
  \\small ${texEsc([d.phone, d.email, d.city, d.github].filter(Boolean).join(' $\\cdot$ '))} \\\\
  \\small ${texEsc(d.availability)}
\\end{center}

\\ressec{教育背景}
${d.education.map(e => `\\textbf{${texEsc(e.school)} -- ${texEsc(e.degree)}} \\hfill ${texEsc(e.date)} \\\\\n${e.detail ? `\\small ${texEsc(e.detail)} \\\\[3pt]` : ''}`).join('\n')}

\\ressec{量化研究与开源复现项目}
${d.projects.map(p => `\\textbf{${texEsc(p.name)}}${p.role ? ` | ${texEsc(p.role)}` : ''} \\hfill ${texEsc(p.date)}\n\\begin{itemize}[leftmargin=1.4em,itemsep=1pt,topsep=2pt]\n${p.bullets.split('\n').map(l => l.trim().replace(/^[-•*]\s*/, '')).filter(Boolean).map(l => `  \\item ${texEsc(l)}`).join('\n')}\n\\end{itemize}`).join('\n\n')}

\\ressec{专业技能}
\\begin{itemize}[leftmargin=1.4em,itemsep=1pt,topsep=2pt]
${d.skills.map(s => `  \\item \\textbf{${texEsc(s.cat)}:} ${texEsc(s.val)}`).join('\n')}
\\end{itemize}
${d.extras.trim() ? `\n\\ressec{英语 / 竞赛 / 其他}\n${texEsc(d.extras)}\n` : ''}
\\end{document}
`;
  window.QuantSync.downloadText(`${d.name || 'quant'}-resume-xelatex.tex`, tex);
  toast('已导出 XeLaTeX 源码！可上传 Overleaf 一键编译。');
}

function exportMarkdown(d) {
  const md = [
    `# ${d.name} ｜ ${d.target}`,
    '',
    [d.phone, d.email, d.city, d.github].filter(Boolean).join(' · '),
    d.availability,
    '',
    '## 教育背景',
    ...d.education.map(e => `- **${e.school}｜${e.degree}**（${e.date}）\n  ${e.detail || ''}`),
    '',
    '## 量化研究与开源复现项目',
    ...d.projects.flatMap(p => [`### ${p.name}${p.role ? ' ｜ ' + p.role : ''}（${p.date}）`, ...p.bullets.split('\n').map(l => l.trim()).filter(Boolean).map(l => l.startsWith('-') ? l : '- ' + l), '']),
    '## 专业技能',
    ...d.skills.map(s => `- **${s.cat}**：${s.val}`),
    d.extras.trim() ? `\n## 英语 / 竞赛 / 其他\n${d.extras}` : '',
  ].join('\n');
  window.QuantSync.downloadText(`${d.name || 'quant'}-resume.md`, md);
  toast('已导出 Markdown 简历！');
}

function renderGallery() {
  const cats = [
    ['all', '全部（' + templates.length + '）'],
    ['quant', '量化 / 金融首选'],
    ['chinese', '中文友好'],
    ['latex', 'LaTeX / Overleaf'],
    ['code', 'YAML / JSON / MD'],
    ['visual', '可视化工具'],
  ];
  const shown = templates.filter(t => tplFilter === 'all' || t.category.includes(tplFilter));
  $('#tab-gallery').innerHTML = `
    <div class="card" style="margin-bottom:16px;padding:15px 18px;background:#f2faf8">
      <b>量化简历排版共识（统计研二必读）：</b>量化研究/自营交易更偏好<b>黑白极简、高密度、一页纸、单栏纯文本可解析</b>排版（如 <code>Jake's Resume</code> / <code>billryan/resume</code>）。花哨图标、进度条与大块彩色背景反而容易减分！
    </div>
    <div class="tpl-filters">${cats.map(([k, l]) => `<button class="tpl-chip ${tplFilter === k ? 'on' : ''}" data-cat="${k}">${l}</button>`).join('')}</div>
    <div class="grid-3">
      ${shown.map(t => `
        <article class="card tpl-card">
          <div class="between">
            <span class="badge">${esc(t.platform)}</span>
            <span class="badge ${t.ats.includes('极佳') ? '' : t.ats.includes('一般') ? 'amber' : 'gray'}">ATS：${esc(t.ats)}</span>
          </div>
          <h3>${esc(t.name)}</h3>
          <p>${esc(t.bestFor)}</p>
          <div class="tpl-meta">
            <div><b>语言：</b>${esc(t.lang)}</div>
            <div><b>优点：</b>${esc(t.pros)}</div>
            <div><b>注意：</b>${esc(t.cons)}</div>
          </div>
          <div class="tpl-actions">
            <a class="btn primary sm" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">访问模板源站 ↗</a>
            ${t.secondaryUrl ? `<a class="btn sm" href="${esc(t.secondaryUrl)}" target="_blank" rel="noopener noreferrer">${esc(t.secondaryLabel || '备用链接')} ↗</a>` : ''}
            <button class="btn sm" data-try="${esc(t.editorPreset)}">套用相似排版写简历</button>
          </div>
        </article>`).join('')}
    </div>`;
  $('#tab-gallery').querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { tplFilter = b.dataset.cat; renderGallery(); });
  $('#tab-gallery').querySelectorAll('[data-try]').forEach(b => b.onclick = () => {
    state.active.template = b.dataset.try;
    saveState();
    switchTab('editor');
    toast('已切换到对应排版，开始撰写吧！');
  });
}

function simpleMd(text) {
  return String(text || '')
    .replace(/```[\s\S]*?```/g, m => `<pre>${esc(m.replace(/^```[^\n]*\n?/, '').replace(/```$/, ''))}</pre>`)
    .split(/\n{2,}/)
    .map(block => {
      if (block.startsWith('<pre>')) return block;
      if (block.startsWith('### ')) return `<h3>${esc(block.slice(4))}</h3>`;
      if (block.startsWith('## ')) return `<h2>${esc(block.slice(3))}</h2>`;
      if (block.startsWith('# ')) return `<h1>${esc(block.slice(2))}</h1>`;
      if (block.startsWith('> ')) return `<blockquote style="border-left:3px solid var(--teal);margin:8px 0;padding:4px 12px;color:var(--muted)">${renderBold(block.slice(2))}</blockquote>`;
      if (block.includes('\n|---')) {
        const rows = block.split('\n').filter(r => r.startsWith('|') && !r.includes('|---'));
        const htmlRows = rows.map((r, i) => `<tr>${r.slice(1, -1).split('|').map(c => i === 0 ? `<th>${renderBold(c.trim())}</th>` : `<td>${renderBold(c.trim())}</td>`).join('')}</tr>`).join('');
        return `<table>${htmlRows}</table>`;
      }
      return `<p>${renderBold(block).replace(/\n/g, '<br>')}</p>`;
    }).join('');
}

async function renderGuide() {
  $('#tab-guide').innerHTML = `
    <div class="grid-2">
      <div class="card">
        <h2 style="margin-top:0">投递前 5 条红线自检</h2>
        <ul style="padding-left:18px;font-size:14px;line-height:1.9">
          <li><b>每个数字都能报出处：</b>样本区间、资产数、费率、基准与代码位置。</li>
          <li><b>绝不写虚假熟练度：</b>没关掉 AI 手写过就不写“精通 Python”；没实盘就不写“实盘策略”。</li>
          <li><b>区分开源 / AI / 本人贡献：</b>面试官极度尊重诚实且懂验证口径的候选人。</li>
          <li><b>文件命名规范：</b><code>姓名-学校-统计研二-量化研究实习-到岗月份.pdf</code>（1 页 PDF）。</li>
          <li><b>把 GOOG 双均线降级为练手：</b>主卖点是统计功底 + 项目 A（收缩与条件数）+ 项目 C（截面因子与负控制）！</li>
        </ul>
      </div>
      <div class="card">
        <h2 style="margin-top:0">为什么第 1 周就该先写 v0.1？</h2>
        <p class="muted">找第一段量化实习最容易犯的错误是“等学完 8 周、做完 3 个项目再开始写简历”。正确节奏是：<b>第 1 周先用真实统计课程课题发出 v0.1</b>，第 2 周加入项目 A 升级 v0.5，第 3–4 周加入项目 C/B 并直接投递首批 5–10 家！</p>
        <a class="btn primary sm" href="../study/#today">返回学习总览维护投递追踪表 →</a>
      </div>
    </div>
    <div class="card guide-md" style="margin-top:18px" id="guideDoc1"><p class="muted">正在读取《统计研二一页简历与投递启动包》…</p></div>
    <div class="card guide-md" style="margin-top:18px" id="guideDoc2"><p class="muted">正在读取《量化项目实现与简历STAR指南》…</p></div>
  `;
  for (const [id, file] of [['guideDoc1', './data/starter-guide.md'], ['guideDoc2', './data/star-guide.md']]) {
    try {
      const r = await fetch(file);
      if (r.ok) $('#' + id).innerHTML = simpleMd(await r.text());
    } catch {}
  }
}

function switchTab(tab) {
  activeTab = tab;
  $$('.rm-tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  ['editor', 'gallery', 'guide'].forEach(k => { $('#tab-' + k).hidden = k !== tab; });
  if (tab === 'editor') renderEditor();
  if (tab === 'gallery') renderGallery();
  if (tab === 'guide') renderGuide();
}

document.addEventListener('DOMContentLoaded', async () => {
  $$('.rm-tabs button').forEach(b => b.onclick = () => switchTab(b.dataset.tab));
  $('#exportPdfTop').onclick = () => {
    if (activeTab !== 'editor') switchTab('editor');
    setTimeout(() => window.print(), 120);
  };
  const cfg = window.QuantSync?.loadCfg();
  if (cfg?.lastSyncAt) $('#syncPill').textContent = '已同步 ' + cfg.lastSyncAt.slice(5, 16);
  else { $('#syncPill').textContent = '未配置同步'; $('#syncPill').classList.add('warn'); }
  try {
    templates = await (await fetch('./templates.json')).json();
  } catch { templates = []; }
  switchTab('editor');
});
