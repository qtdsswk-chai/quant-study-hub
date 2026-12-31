/* 日序量化 · 浏览器端 WebAssembly Python 执行引擎（Pyodide 0.27.5）
 * 功能：在 GitHub Pages 纯静态环境下，实现与本机 runner.py / judge.py 100% 一致的：
 * - 中文报错诊断 (diagnose_error)
 * - 变量透明化 (setup_vars)
 * - 自动断言验收 (check_code)
 * - 笔面试 48 题自动判题 (same/matches/print-vs-return 诊断)
 * - 按需自动加载 numpy / pandas / matplotlib / scipy！
 */
(function (global) {
  'use strict';

  const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';
  let pyPromise = null;
  let pyInstance = null;
  let statusCb = null;

  function setStatus(msg) {
    if (typeof statusCb === 'function') statusCb(msg);
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[data-pyodide="${src}"]`)) { resolve(); return; }
      const s = document.createElement('script');
      s.src = src;
      s.dataset.pyodide = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error('无法连接 Pyodide CDN（请检查网络，或改用本机 8796/8797 运行）。'));
      document.head.appendChild(s);
    });
  }

  const HELPER_PY = `
import ast, base64, contextlib, copy, io, json, linecache, math, re, sys, traceback

class _Buf(io.StringIO):
    def write(self, s):
        if self.tell() < 64000:
            super().write(s[:64000 - self.tell()])
        return len(s)

def _diagnose(err_text, src=''):
    if not err_text:
        if '___' in src:
            return '代码中仍留有填空占位符 \`___\`，请先补全后再运行。'
        return ''
    if "name '___' is not defined" in err_text or '___' in err_text:
        return '还有填空占位符 \`___\` 没替换！对照提示把每处 \`___\` 改成正确表达式。'
    if 'IndentationError' in err_text:
        return '缩进错误：检查 \`def\`、\`if\`、\`for\`、\`while\` 下一行空格数（统一 4 个空格，别混用 Tab）。'
    if 'SyntaxError' in err_text:
        if "expected ':'" in err_text:
            return '语法错误：某行末尾漏掉了英文冒号 \`:\`。'
        if 'was never closed' in err_text or 'EOL while scanning' in err_text:
            return '语法错误：括号 \`()\`/\`[]\`/\`{}\` 或引号未闭合，请向上排查 1–2 行。'
        return '语法错误：先看箭头 \`^\` 所指行及上一行，检查英文/中文标点（如 \`，\` \`：\` \`（\`）。'
    if 'NameError' in err_text:
        m = re.search(r"name '([^']+)' is not defined", err_text)
        name = m.group(1) if m else '变量'
        if name in ('pd', 'np', 'plt', 'math', 'Path', 'heapq', 'Counter', 'defaultdict', 'deque', 'bisect'):
            return f'未导入 \`{name}\`：请在顶部补上 \`import\` 语句。'
        return f'变量 \`{name}\` 未定义：检查拼写/大小写，或点开上方前置环境说明确认是否注入。'
    if 'Can only compare identically-labeled' in err_text or 'operands could not be broadcast' in err_text:
        return '索引/形状未对齐：pandas 按索引对齐、NumPy 按形状广播，先打印两边 \`.index\` / \`.shape\`。'
    if 'KeyError' in err_text:
        return '找不到列名或索引键：用 \`d.get(k)\` 或 \`print(df.columns.tolist())\` 确认真实键名。'
    if 'IndexError' in err_text:
        return '下标越界：检查序列是否为空，或索引是否超过 \`len(obj) - 1\`。'
    if 'ZeroDivisionError' in err_text:
        return '除零错误：分母为 0（如空列表、方差为 0 或权重和为 0），先加保护分支。'
    if 'TypeError' in err_text:
        if 'NoneType' in err_text:
            return '空值参与运算：某变量为 \`None\`（常见于缺失值或函数忘记写 \`return\`）。'
        return '类型不匹配：检查是否混用了字符串、整数、列表、None 等不支持的运算。'
    if 'AttributeError' in err_text:
        return '方法/属性不存在：用 \`print(type(变量名))\` 确认对象真实类型。'
    if 'ValueError' in err_text:
        return '取值错误：可能是日期/数字转换失败、解包个数不匹配，或对空容器求 max/min。'
    if 'ModuleNotFoundError' in err_text:
        m = re.search(r"No module named '([^']+)'", err_text)
        pkg = m.group(1) if m else '模块'
        return f'浏览器端暂未预装模块 \`{pkg}\`（常见如 cvxpy / backtesting / yfinance）。纯 Python、numpy、pandas、matplotlib、scipy 可直接运行；重型回测请在本机 8796 启动运行！'
    if 'AssertionError' in err_text:
        return '自检断言未通过！核对报错行的预期值与实际值。'
    if 'RecursionError' in err_text:
        return '递归过深：检查终止条件（base case）。'
    return '先看报错最后一行定位错误类型，再用最小 3 行样例打印中间变量。'

def _summarize(scope):
    items = []
    for k, v in scope.items():
        if k.startswith('_'):
            continue
        t = type(v).__name__
        if t == 'module':
            items.append({'name': k, 'kind': '模块'})
        elif callable(v):
            items.append({'name': k, 'kind': '函数/类'})
        elif hasattr(v, 'shape'):
            items.append({'name': k, 'kind': f'{t} {tuple(int(x) for x in v.shape)}'})
        elif isinstance(v, (list, dict, tuple, set)):
            items.append({'name': k, 'kind': f'{t}({len(v)})'})
        else:
            items.append({'name': k, 'kind': t})
    return items[:40]

def _rixu_eval(payload_json):
    d = json.loads(payload_json)
    src = d.get('src', '')
    setup = d.get('setup', [])
    check_code = d.get('check_code', '')
    scope = {'__name__': '__main__'}
    out, err, images = _Buf(), _Buf(), []
    failure, passed, check_msg, setup_vars = '', None, '', []
    try:
        with contextlib.redirect_stdout(_Buf()), contextlib.redirect_stderr(_Buf()):
            for n, code in enumerate(setup):
                exec(compile(code, f'<教材准备 {n+1}>', 'exec'), scope)
            if 'matplotlib.pyplot' in sys.modules:
                sys.modules['matplotlib.pyplot'].close('all')
        setup_vars = _summarize(scope)
        name = '<浏览器编辑器>'
        linecache.cache[name] = (len(src), None, src.splitlines(True), name)
        tree = ast.parse(src, name)
        if tree.body and isinstance(tree.body[-1], ast.Expr):
            last = tree.body[-1]
            last.value = ast.copy_location(
                ast.Call(ast.Name('_show_value', ast.Load()), [last.value], []), last
            )
            ast.fix_missing_locations(tree)
            scope['_show_value'] = lambda x: print(x) if x is not None else None
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            exec(compile(tree, name, 'exec'), scope)
            plt = sys.modules.get('matplotlib.pyplot')
            if plt:
                for num in plt.get_fignums()[:4]:
                    b = io.BytesIO()
                    plt.figure(num).savefig(b, format='png', dpi=110, bbox_inches='tight')
                    images.append(base64.b64encode(b.getvalue()).decode())
        if check_code:
            try:
                exec(compile(check_code, '<自动断言验收>', 'exec'), scope)
                passed = True
                check_msg = '自动断言全部通过！可以尝试口述思路，或切回闭卷盲写再做一遍。'
            except AssertionError as ae:
                passed = False
                check_msg = f'自动验收未通过：{ae or "输出结果或返回值与预期不符，请检查边界与精度。"}'
            except BaseException as ce:
                passed = False
                check_msg = f'自动验收报错：{type(ce).__name__}: {ce}'
    except BaseException as exc:
        failure = ''.join(traceback.format_exception(exc, limit=-6))[-5000:]
    return json.dumps({
        'output': out.getvalue(),
        'warning': err.getvalue()[-3000:].strip(),
        'error': failure,
        'diagnosis': _diagnose(failure, src),
        'images': images,
        'setup_vars': setup_vars,
        'passed': passed,
        'check_msg': check_msg,
    }, ensure_ascii=False)

def _same(x, y):
    if isinstance(y, list):
        return isinstance(x, (list, tuple)) and len(x) == len(y) and all(_same(a, b) for a, b in zip(x, y))
    if isinstance(y, float):
        return not isinstance(x, bool) and isinstance(x, (float, int)) and math.isfinite(x) and math.isclose(x, y, abs_tol=1e-6, rel_tol=1e-6)
    if y is None:
        return x is None
    return type(x) is type(y) and x == y

def _matches(no, x, y):
    if hasattr(x, 'tolist'):
        x = x.tolist()
    try:
        if no in ('1', '347', '49'):
            if not isinstance(x, (list, tuple)):
                return False
            if no == '49':
                if not all(isinstance(g, (list, tuple)) for g in x):
                    return False
                x, y = map(lambda a: [sorted(g) for g in a], (x, y))
            x, y = sorted(x), sorted(y)
        return _same(x, y)
    except (TypeError, ValueError):
        return False

def _rixu_judge(payload_json):
    d = json.loads(payload_json)
    src, no, tests = d['src'], str(d['no']), d['tests']
    log = _Buf()
    result = {'rows': [], 'error': '', 'diagnosis': ''}
    name = '<你的代码>'
    linecache.cache[name] = (len(src), None, src.splitlines(True), name)
    scope = {'__name__': '__main__'}
    try:
        with contextlib.redirect_stdout(log), contextlib.redirect_stderr(log):
            exec(compile(src, name, 'exec'), scope)
            fn = scope.get('solve')
            if not callable(fn):
                raise ValueError('请保留 def solve(...) 函数，并用 return 返回结果。')
            for case in tests:
                value = fn(*copy.deepcopy(case['args']))
                result['rows'].append(dict(ok=_matches(no, value, case['answer']), actual=repr(value)[:900], **case))
    except BaseException as exc:
        result['error'] = ''.join(traceback.format_exception(exc, limit=-5))[-2200:]
    result['log'] = log.getvalue()
    result['diagnosis'] = _diagnose(result['error'], src)
    if not result['error'] and not result['diagnosis']:
        rows = result['rows']
        if rows and all(r['actual'] == 'None' and r['answer'] is not None for r in rows):
            result['diagnosis'] = '所有用例都返回了 \`None\`！注意：\`print(...)\` 只能打印，评测读取的是 \`return\` 返回值。'
        elif rows and any(not r['ok'] for r in rows):
            fb = next(r for r in rows if not r['ok'])
            if fb['actual'].startswith('[') and isinstance(fb['answer'], list) and len(fb['actual'].split(',')) != len(fb['answer']):
                result['diagnosis'] = '至少有一个用例的返回长度与预期不一致：检查是否漏了边界/首尾元素或空位 \`None\`。'
            elif isinstance(fb['answer'], float) and fb['actual'] != 'None':
                result['diagnosis'] = '数值有偏差：核对自由度（\`n\` vs \`n-1\`）、正负号方向、是否提前四舍五入、以及费用基数。'
    return json.dumps(result, ensure_ascii=False)
`;

  async function ensurePyodide(onStatus) {
    statusCb = onStatus || statusCb;
    if (pyInstance) return pyInstance;
    if (!pyPromise) {
      pyPromise = (async () => {
        setStatus('首次运行正在下载浏览器端 Python 引擎（Pyodide，约需 5–15 秒，之后自动缓存）…');
        await loadScript(PYODIDE_CDN + 'pyodide.js');
        const py = await global.loadPyodide({ indexURL: PYODIDE_CDN });
        await py.runPythonAsync(HELPER_PY);
        pyInstance = py;
        setStatus('Python 引擎已就绪！');
        return py;
      })().catch(e => {
        pyPromise = null;
        throw e;
      });
    }
    return pyPromise;
  }

  async function ensurePackagesForCode(py, codeText, onStatus) {
    const pkgs = [];
    if (/\b(numpy|np)\b/.test(codeText)) pkgs.push('numpy');
    if (/\b(pandas|pd)\b/.test(codeText)) pkgs.push('pandas');
    if (/\b(matplotlib|plt)\b/.test(codeText)) pkgs.push('matplotlib');
    if (/\bscipy\b/.test(codeText)) pkgs.push('scipy');
    if (/\bsklearn\b/.test(codeText)) pkgs.push('scikit-learn');
    if (!pkgs.length) return;
    if (onStatus) onStatus('正在按需加载科学计算包：' + pkgs.join(', ') + '…');
    await py.loadPackage(pkgs);
    if (pkgs.includes('matplotlib')) {
      await py.runPythonAsync("import matplotlib; matplotlib.use('Agg')");
    }
  }

  async function ensureFiles(py, baseUrl, filePaths) {
    const unique = [...new Set(filePaths || [])].filter(Boolean);
    for (const rel of unique) {
      if (rel.startsWith('/') || rel.includes('..')) continue;
      const target = '/' + rel;
      try {
        py.FS.stat(target);
        continue;
      } catch {}
      try {
        const resp = await fetch(baseUrl + rel.split('/').map(encodeURIComponent).join('/'));
        if (!resp.ok) continue;
        const buf = new Uint8Array(await resp.arrayBuffer());
        const parts = target.split('/').slice(1, -1);
        let cur = '';
        for (const p of parts) {
          cur += '/' + p;
          try { py.FS.mkdir(cur); } catch {}
        }
        py.FS.writeFile(target, buf);
      } catch {}
    }
  }

  async function runEval({ src, setup = [], check_code = '', preloadFiles = [], filesBase = './files/', cwd = '', onStatus }) {
    const py = await ensurePyodide(onStatus);
    const combined = (setup || []).join('\n') + '\n' + src + '\n' + check_code;
    await ensurePackagesForCode(py, combined, onStatus);
    if (preloadFiles && preloadFiles.length) {
      if (onStatus) onStatus('正在挂载课程数据文件到虚拟文件系统…');
      await ensureFiles(py, filesBase, preloadFiles);
    }
    try {
      py.FS.chdir(cwd ? '/' + cwd.replace(/^\/+|\/+$/g, '') : '/');
    } catch {
      try { py.FS.chdir('/'); } catch {}
    }
    py.globals.set('_rixu_payload', JSON.stringify({ src, setup, check_code }));
    const raw = await py.runPythonAsync('_rixu_eval(_rixu_payload)');
    return JSON.parse(raw);
  }

  async function runJudge({ src, no, tests, onStatus }) {
    const py = await ensurePyodide(onStatus);
    await ensurePackagesForCode(py, src, onStatus);
    py.globals.set('_rixu_judge_payload', JSON.stringify({ src, no, tests }));
    const raw = await py.runPythonAsync('_rixu_judge(_rixu_judge_payload)');
    return JSON.parse(raw);
  }

  global.QuantPy = {
    isLoaded: () => !!pyInstance,
    ensurePyodide,
    runEval,
    runJudge,
  };
})(window);
