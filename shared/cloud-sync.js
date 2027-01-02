/* 日序量化 · 跨设备 GitHub 同步引擎（支持 Secret Gist / Private 仓库 + 本地 8796/8797 JSON 互通）
 * 安全原则：Token 仅保存在当前浏览器 localStorage，绝不写入代码库，也只发送到 https://api.github.com。
 */
(function (global) {
  'use strict';

  const SYNC_CFG_KEY = 'rixu.cloud.syncCfg.v1';
  const KEYS = {
    course: 'rixu.course.v1',
    practice: 'rixu-quant-interview-v1',
    resume: 'rixu.resume.v1',
    customDrills: 'rixu.custom.drills.v1',
    customManual: 'rixu.custom.manual.v1',
    customProblems: 'rixu.custom.problems.v1',
    meta: 'rixu.cloud.meta.v1',
  };

  function safeParse(raw, fallback) {
    try { return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
  }

  function loadCfg() {
    const def = {
      mode: 'gist', // 'gist' (强烈推荐：私密 Gist，不污染公开网页仓库) | 'repo'
      token: '',
      gistId: '',
      repo: 'qtdsswk-chai/quant-study-progress',
      path: 'progress/state.json',
      branch: 'main',
      autoSync: false,
      lastSyncAt: '',
      lastDirection: '',
    };
    return Object.assign(def, safeParse(localStorage.getItem(SYNC_CFG_KEY), {}));
  }

  function saveCfg(cfg) {
    localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(cfg));
  }

  function getMeta() {
    return safeParse(localStorage.getItem(KEYS.meta), { updatedAt: 0 });
  }

  function touchLocal() {
    const meta = { updatedAt: Date.now() };
    localStorage.setItem(KEYS.meta, JSON.stringify(meta));
    return meta.updatedAt;
  }

  function collectSnapshot() {
    return {
      format: 'rixu-hub-v1',
      updatedAt: getMeta().updatedAt || Date.now(),
      deviceNote: (navigator.platform || 'browser') + ' · ' + new Date().toLocaleString('zh-CN'),
      course: safeParse(localStorage.getItem(KEYS.course), null),
      practice: safeParse(localStorage.getItem(KEYS.practice), null),
      resume: safeParse(localStorage.getItem(KEYS.resume), null),
      customDrills: safeParse(localStorage.getItem(KEYS.customDrills), []),
      customManual: safeParse(localStorage.getItem(KEYS.customManual), []),
      customProblems: safeParse(localStorage.getItem(KEYS.customProblems), []),
    };
  }

  function unionArr(a, b) {
    const res = [...(Array.isArray(a) ? a : [])];
    for (const x of (Array.isArray(b) ? b : [])) {
      if (!res.includes(x)) res.push(x);
    }
    return res;
  }

  function mergeById(a, b) {
    const map = new Map();
    for (const item of [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])]) {
      if (item && item.id !== undefined) map.set(String(item.id), item);
    }
    return [...map.values()];
  }

  function mergeSnapshots(local, remote) {
    if (!remote || remote.format !== 'rixu-hub-v1') return local;
    const remoteNewer = (remote.updatedAt || 0) >= (local.updatedAt || 0);
    const out = {
      format: 'rixu-hub-v1',
      updatedAt: Math.max(local.updatedAt || 0, remote.updatedAt || 0, Date.now()),
      deviceNote: local.deviceNote,
    };

    // Merge course store (union done/drillsDone/careerDone; latest wins for scalar conflicts)
    if (local.course || remote.course) {
      const a = local.course || {}, b = remote.course || {};
      const base = remoteNewer ? Object.assign({}, a, b) : Object.assign({}, b, a);
      base.done = unionArr(a.done, b.done);
      base.careerDone = unionArr(a.careerDone, b.careerDone);
      base.drillsDone = unionArr(a.drillsDone, b.drillsDone);
      base.knowDone = unionArr(a.knowDone, b.knowDone);
      base.labDone = unionArr(a.labDone, b.labDone);
      base.notes = remoteNewer ? Object.assign({}, a.notes, b.notes) : Object.assign({}, b.notes, a.notes);
      base.knowNotes = remoteNewer ? Object.assign({}, a.knowNotes, b.knowNotes) : Object.assign({}, b.knowNotes, a.knowNotes);
      base.labReports = remoteNewer ? Object.assign({}, a.labReports, b.labReports) : Object.assign({}, b.labReports, a.labReports);
      const mergedLog = {};
      for (const src of [a.dailyLog, b.dailyLog]) {
        if (src && typeof src === 'object') {
          for (const [k, v] of Object.entries(src)) mergedLog[k] = Math.max(mergedLog[k] || 0, Number(v) || 0);
        }
      }
      base.dailyLog = mergedLog;
      base.drafts = remoteNewer ? Object.assign({}, a.drafts, b.drafts) : Object.assign({}, b.drafts, a.drafts);
      base.drillDrafts = remoteNewer ? Object.assign({}, a.drillDrafts, b.drillDrafts) : Object.assign({}, b.drillDrafts, a.drillDrafts);
      base.docs = remoteNewer ? Object.assign({}, a.docs, b.docs) : Object.assign({}, b.docs, a.docs);
      out.course = base;
    } else out.course = null;

    // Merge practice store
    if (local.practice || remote.practice) {
      const a = local.practice || {}, b = remote.practice || {};
      const base = remoteNewer ? Object.assign({}, a, b) : Object.assign({}, b, a);
      for (const field of ['draft', 'note', 'star', 'done', 'wrong', 'sec', 'score', 'due']) {
        base[field] = remoteNewer ? Object.assign({}, a[field], b[field]) : Object.assign({}, b[field], a[field]);
      }
      // Keep done true if either device completed it (unless explicitly newer wrong overrides)
      if (a.done && b.done) {
        for (const k of Object.keys(a.done)) if (a.done[k] && !base.wrong[k]) base.done[k] = true;
      }
      out.practice = base;
    } else out.practice = null;

    // Merge resume (keep newer active draft, union saved versions by id)
    if (local.resume || remote.resume) {
      const a = local.resume || {}, b = remote.resume || {};
      out.resume = remoteNewer ? Object.assign({}, a, b) : Object.assign({}, b, a);
      if (a.versions || b.versions) {
        const vm = new Map();
        for (const v of [...(a.versions || []), ...(b.versions || [])]) {
          if (v && v.id) {
            const prev = vm.get(v.id);
            if (!prev || (v.updatedAt || 0) >= (prev.updatedAt || 0)) vm.set(v.id, v);
          }
        }
        out.resume.versions = [...vm.values()];
      }
    } else out.resume = null;

    out.customDrills = mergeById(local.customDrills, remote.customDrills);
    out.customManual = mergeById(local.customManual, remote.customManual);
    out.customProblems = mergeById(local.customProblems, remote.customProblems);
    return out;
  }

  function applySnapshot(snap) {
    if (!snap || snap.format !== 'rixu-hub-v1') throw new Error('备份格式不是 rixu-hub-v1。');
    if (snap.course) localStorage.setItem(KEYS.course, JSON.stringify(snap.course));
    if (snap.practice) localStorage.setItem(KEYS.practice, JSON.stringify(snap.practice));
    if (snap.resume) localStorage.setItem(KEYS.resume, JSON.stringify(snap.resume));
    if (Array.isArray(snap.customDrills)) localStorage.setItem(KEYS.customDrills, JSON.stringify(snap.customDrills));
    if (Array.isArray(snap.customManual)) localStorage.setItem(KEYS.customManual, JSON.stringify(snap.customManual));
    if (Array.isArray(snap.customProblems)) localStorage.setItem(KEYS.customProblems, JSON.stringify(snap.customProblems));
    localStorage.setItem(KEYS.meta, JSON.stringify({ updatedAt: snap.updatedAt || Date.now() }));
  }

  function utf8ToB64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64ToUtf8(b64) {
    const bin = atob(b64.replace(/\s+/g, ''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  async function ghFetch(url, cfg, opts) {
    if (!cfg.token) throw new Error('请先填写 GitHub Personal Access Token。');
    const headers = Object.assign({
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + cfg.token.trim(),
      'X-GitHub-Api-Version': '2022-11-28',
    }, (opts && opts.headers) || {});
    const resp = await fetch(url, Object.assign({}, opts, { headers }));
    if (!resp.ok) {
      let msg = '';
      try { const j = await resp.json(); msg = j.message || ''; } catch {}
      throw new Error(`GitHub API ${resp.status}: ${msg || resp.statusText}`);
    }
    return resp.status === 204 ? null : resp.json();
  }

  async function createPrivateGist(cfg) {
    const snap = collectSnapshot();
    const res = await ghFetch('https://api.github.com/gists', cfg, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        description: '日序量化 · 跨设备私密学习进度同步（含简历草稿，请保持 Secret）',
        public: false,
        files: {
          'quant-hub-state.json': { content: JSON.stringify(snap, null, 2) },
        },
      }),
    });
    cfg.mode = 'gist';
    cfg.gistId = res.id;
    cfg.lastSyncAt = new Date().toLocaleString('zh-CN');
    cfg.lastDirection = '已创建私密 Gist 并上传';
    saveCfg(cfg);
    return res;
  }

  async function pullRemote(cfg) {
    if (cfg.mode === 'gist') {
      if (!cfg.gistId) throw new Error('请先填写 Gist ID，或点击「一键创建私密 Gist」。');
      const g = await ghFetch('https://api.github.com/gists/' + encodeURIComponent(cfg.gistId.trim()), cfg);
      const file = g.files && (g.files['quant-hub-state.json'] || Object.values(g.files)[0]);
      if (!file) throw new Error('Gist 中未找到 JSON 状态文件。');
      const txt = file.truncated ? await (await fetch(file.raw_url)).text() : file.content;
      return { snap: JSON.parse(txt), sha: null };
    }
    const repo = cfg.repo.trim().replace(/^https:\/\/github\.com\//, '').replace(/\.git$/, '');
    const path = (cfg.path || 'progress/state.json').replace(/^\/+/, '');
    const url = `https://api.github.com/repos/${repo}/contents/${path}?ref=${encodeURIComponent(cfg.branch || 'main')}`;
    try {
      const f = await ghFetch(url, cfg);
      return { snap: JSON.parse(b64ToUtf8(f.content)), sha: f.sha };
    } catch (e) {
      if (String(e.message).includes('404')) return { snap: null, sha: null };
      throw e;
    }
  }

  async function pushRemote(cfg, snap, sha) {
    const content = JSON.stringify(snap, null, 2);
    if (cfg.mode === 'gist') {
      if (!cfg.gistId) return createPrivateGist(cfg);
      return ghFetch('https://api.github.com/gists/' + encodeURIComponent(cfg.gistId.trim()), cfg, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ files: { 'quant-hub-state.json': { content } } }),
      });
    }
    const repo = cfg.repo.trim().replace(/^https:\/\/github\.com\//, '').replace(/\.git$/, '');
    const path = (cfg.path || 'progress/state.json').replace(/^\/+/, '');
    const url = `https://api.github.com/repos/${repo}/contents/${path}`;
    const body = {
      message: 'chore: sync quant study progress (' + new Date().toISOString().slice(0, 16) + ')',
      content: utf8ToB64(content),
      branch: cfg.branch || 'main',
    };
    if (sha) body.sha = sha;
    return ghFetch(url, cfg, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  async function syncNow(action) {
    const cfg = loadCfg();
    const local = collectSnapshot();
    const { snap: remote, sha } = await pullRemote(cfg);
    let result;
    if (action === 'pull') {
      if (!remote) throw new Error('云端尚无进度记录，请先执行一次「合并并上传」。');
      result = mergeSnapshots(local, remote);
      applySnapshot(result);
      cfg.lastDirection = '已从 GitHub 拉取合并';
    } else {
      result = remote ? mergeSnapshots(local, remote) : local;
      applySnapshot(result);
      await pushRemote(cfg, result, sha);
      cfg.lastDirection = '已双向合并并上传到 GitHub';
    }
    cfg.lastSyncAt = new Date().toLocaleString('zh-CN');
    saveCfg(cfg);
    return { snap: result, cfg };
  }

  function exportUnified() {
    const snap = collectSnapshot();
    downloadText('quant-hub-backup-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(snap, null, 2));
  }

  function exportLocalStudy() {
    const c = safeParse(localStorage.getItem(KEYS.course), {});
    downloadText('日序量化-学习备份.json', JSON.stringify(Object.assign({}, c, { format: 'rixu-2' }), null, 2));
  }

  function exportLocalPractice() {
    const p = safeParse(localStorage.getItem(KEYS.practice), {});
    downloadText('日序笔面试备份-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify({ version: 2, state: p }, null, 2));
  }

  function importAnyJson(text) {
    const obj = JSON.parse(text);
    if (obj.format === 'rixu-hub-v1') {
      const merged = mergeSnapshots(collectSnapshot(), obj);
      applySnapshot(merged);
      return '已合并全站备份（学习 + 笔面试 + 简历 + 自建题）！';
    }
    if (obj.format === 'rixu-1' || obj.format === 'rixu-2') {
      localStorage.setItem(KEYS.course, JSON.stringify(obj));
      touchLocal();
      return '已导入本地 8796 学习备份（' + obj.format + '）！';
    }
    if ((obj.version === 1 || obj.version === 2) && obj.state) {
      localStorage.setItem(KEYS.practice, JSON.stringify(obj.state));
      touchLocal();
      return '已导入本地 8797 笔面试备份（v' + obj.version + '）！';
    }
    throw new Error('未识别的备份 JSON 格式。支持全站 rixu-hub-v1、学习 rixu-1/2、笔面试 v1/2。');
  }

  function downloadText(name, content) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function getStats() {
    const c = safeParse(localStorage.getItem(KEYS.course), {});
    const p = safeParse(localStorage.getItem(KEYS.practice), {});
    const r = safeParse(localStorage.getItem(KEYS.resume), {});
    const today = new Date().toISOString().slice(0, 10);
    const dueCount = Object.values(p.due || {}).filter(d => d && d <= today).length;
    return {
      studyDone: (c.done || []).length,
      drillsDone: (c.drillsDone || []).length,
      careerDone: (c.careerDone || []).length,
      appsCount: (c.apps || []).length,
      practiceDone: Object.values(p.done || {}).filter(Boolean).length,
      practiceCodeDone: Object.entries(p.done || {}).filter(([k, v]) => v && k.startsWith('code-')).length,
      practiceManualDone: Object.entries(p.done || {}).filter(([k, v]) => v && k.startsWith('manual-')).length,
      dueCount,
      resumeVersions: (r.versions || []).length,
      resumeUpdated: r.updatedAt ? new Date(r.updatedAt).toLocaleDateString('zh-CN') : '',
      lastSyncAt: loadCfg().lastSyncAt,
    };
  }

  global.QuantSync = {
    KEYS, loadCfg, saveCfg, touchLocal,
    collectSnapshot, mergeSnapshots, applySnapshot,
    createPrivateGist, syncNow,
    exportUnified, exportLocalStudy, exportLocalPractice, importAnyJson,
    getStats, downloadText,
  };
})(window);
