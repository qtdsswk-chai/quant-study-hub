'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const paths={
 code:'M7 7l-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16',
 mic:'M9 5a3 3 0 016 0v7a3 3 0 01-6 0zM5 10v2a7 7 0 0014 0v-2M12 19v3m-4 0h8',
 book:'M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1z M12 5v15',
 list:'M9 6h12M9 12h12M9 18h12M3 5l1.4 1.4L6.6 4M3 11l1.4 1.4L6.6 10M3 17l1.4 1.4L6.6 16',
 search:'M18 10.5a7.5 7.5 0 11-15 0 7.5 7.5 0 1115 0zm-2 5.5 5 5',
 star:'M12 3l2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9z',
 next:'M9 6l6 6-6 6',prev:'M15 6l-6 6 6 6',down:'M6 9l6 6 6-6',
 link:'M7 17L18 6M8 6h10v10',reset:'M3 11a9 9 0 118 10M3 4v7h7',
 play:'M6 4l13 8-13 8z',send:'M3 12h17m-7-7 7 7-7 7',
 hint:'M9 18c0-4-4-4-4-9a7 7 0 1114 0c0 5-4 5-4 9z M10 21h4',
 tick:'M4 12l5 5L20 6',copy:'M8 8h12v13H8zM15 5V3H4v13h1',
 clk:'M20 13a8 8 0 11-16 0 8 8 0 1116 0zM12 9v4l3 2M10 2h4',
 close:'M5 5l14 14M5 19 19 5',menu:'M3 6h18M3 12h18M3 18h18',
 help:'M21 12a9 9 0 11-18 0 9 9 0 1118 0zM9 9a3 3 0 116 0c0 2-3 2-3 5M12 17h.01',
 term:'M4 6l6 6-6 6M12 18h7',save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 redo:'M21 11a9 9 0 10-8 10M21 4v7h-7',
 dice:'M4 4h16v16H4zM8 8h.1M16 8h.1M12 12h.1M8 16h.1M16 16h.1',
 target:'M12 22a10 10 0 100-20 10 10 0 000 20zm0-4a6 6 0 100-12 6 6 0 000 12zm0-4a2 2 0 100-4 2 2 0 000 4z',
 bulb:'M9 18h6m-5 3h4M9 15c0-3-4-3-4-7a7 7 0 0114 0c0 4-4 4-4 7Z',
 compass:'M12 22a10 10 0 100-20 10 10 0 000 20zm4-14-2 6-6 2 2-6 6-2z',
 folder:'M2 7V5q0-2 2-2h5l3 3h8q2 0 2 2v10q0 2-2 2H4q-2 0-2-2ZM2 10h20',
 upload:'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12',
 refresh:'M21 12a9 9 0 01-9 9 9.75 9.75 0 01-6.74-2.74L3 16M3 12a9 9 0 019-9 9.75 9.75 0 016.74 2.74L21 8M3 21v-5h5M21 3v5h-5',
 plus:'M12 4v16M4 12h16',
 trash:'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6'
};
const ic=(name,size=18,fill=false)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="${fill?'currentColor':'none'}"><path d="${paths[name]}"/></svg>`;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>x===null?'None':typeof x==='boolean'?(x?'True':'False'):Array.isArray(x)?'['+x.map(fmt).join(', ')+']':typeof x==='number'?String(+x.toPrecision(10)):JSON.stringify(x);
const fmtRich=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>');
function enforceLimits(tex){
  let s=String(tex||'');
  s=s.replace(/\\arg\s*\\(max|min)(?![a-zA-Z])(?!\s*\\limits)(?=\s*[_^])/g,'\\operatorname*{arg\\,$1}\\limits');
  s=s.replace(/\\operatorname\{\s*plim\s*\}(?!\s*\\limits)(?=\s*[_^])/g,'\\operatorname*{plim}\\limits');
  s=s.replace(/\\(lim|sum|prod|max|min|sup|inf|limsup|liminf|bigcup|bigcap|bigoplus|bigotimes)(?![a-zA-Z])(?!\s*\\(?:no)?limits)(?=\s*[_^])/g,'\\$1\\limits');
  return s;
}
function findBracedGroup(s,idx){
  if(idx>=s.length||s[idx]!=='{')return null;
  let depth=0;
  for(let i=idx;i<s.length;i++){
    if(s[i]==='\\'&&(s[i+1]==='{'||s[i+1]==='}')){i++;continue}
    if(s[i]==='{')depth++;
    else if(s[i]==='}'){depth--;if(depth===0)return [s.slice(idx+1,i),i+1]}
  }
  return null;
}
function findTexArg(s,idx){
  const n=s.length;
  while(idx<n&&s[idx]===' ')idx++;
  if(idx>=n)return null;
  if(s[idx]==='{')return findBracedGroup(s,idx);
  if(s[idx]==='\\'){
    const m=s.slice(idx).match(/^\\[a-zA-Z]+/);
    if(m)return [m[0],idx+m[0].length];
    return idx+1<n?[s.slice(idx,idx+2),idx+2]:null;
  }
  return [s[idx],idx+1];
}
function enforceFracs(tex,display=false,fracDepth=0,scriptDepth=0){
  let out='',i=0,n=tex.length;
  while(i<n){
    if(tex[i]==='\\'){
      const m=tex.slice(i).match(/^\\(d?t?frac)(?![a-zA-Z])/);
      if(m){
        const orig=m[1];
        const g1=findTexArg(tex,i+m[0].length);
        if(g1){
          const g2=findTexArg(tex,g1[1]);
          if(g2){
            const num=enforceFracs(g1[0],display,fracDepth+1,scriptDepth);
            const den=enforceFracs(g2[0],display,fracDepth+1,scriptDepth);
            const cmd=scriptDepth>0?'frac':(display||fracDepth===0)?'dfrac':orig==='tfrac'?'tfrac':'frac';
            out+=`\\${cmd}{${num}}{${den}}`;i=g2[1];continue;
          }
        }
      }
      if(i+1<n){out+=tex.slice(i,i+2);i+=2;continue}
    }
    if(tex[i]==='^'||tex[i]==='_'){
      out+=tex[i];let j=i+1;while(j<n&&tex[j]===' '){out+=tex[j];j++}
      if(j<n&&tex[j]==='{'){
        const g=findBracedGroup(tex,j);
        if(g){out+=`{${enforceFracs(g[0],display,fracDepth,scriptDepth+1)}}`;i=g[1];continue}
      }
      i=j;continue;
    }
    out+=tex[i++];
  }
  return out;
}
function renderKatex(tex,display=false){
  const norm=enforceFracs(enforceLimits(String(tex||'').trim()),display);
  if(window.katex&&typeof window.katex.renderToString==='function'){
    try{return window.katex.renderToString(norm,{displayMode:display,throwOnError:false,strict:'ignore'})}catch{}
  }
  return `<span class="mathFallback">${esc(norm)}</span>`;
}
function fmtMath(s){
  const raw=String(s??'');
  const slots=[];
  const stash=html=>{const k=`\u0000T${slots.length}\u0000`;slots.push(html);return k};
  let work=raw.replace(/(`[^`]+`)/g,m=>stash(`<code>${esc(m.slice(1,-1))}</code>`));
  work=work.replace(/\$\$([\s\S]+?)\$\$/g,(_,tex)=>stash(`<div class="mathBlock">${renderKatex(tex,true)}</div>`));
  work=work.replace(/(?<!\\)\$((?:\\\$|[^\$\n])+?)(?<!\\)\$/g,(_,tex)=>stash(renderKatex(tex,false)));
  work=work.replace(/\\\$/g,'$');
  work=esc(work);
  work=work.replace(/\*\*([\s\S]+?)\*\*/g,'<strong>$1</strong>');
  work=work.replace(/(?<!\*)\*(?!\s)([^*\n]+?)(?<!\s)\*(?!\*)/g,'<em>$1</em>');
  return work.replace(/\u0000T(\d+)\u0000/g,(_,i)=>slots[+i]??'');
}
const plainTitle=s=>String(s??'').replace(/\\\$/g,'$').replace(/\$/g,'').replace(/\\sqrt\{([^}]+)\}/g,'√$1').replace(/\\,/g,' ');
function fmtRichMath(s){
  const raw=String(s??'');
  const lines=raw.split('\n');
  let html='',listDepth=0,inDisplay=false,dispBuf=[],inCode=false,codeBuf=[];
  const closeLists=(target=0)=>{while(listDepth>target){html+='</ul>';listDepth--}};
  const blockEnd=/(<\/ul>|<\/div>|<\/pre>|<\/h4>|<br>)$/;
  for(let i=0;i<lines.length;i++){
    const line=lines[i];const t=line.trim();
    if(!inDisplay&&t.startsWith('```')){
      closeLists(0);
      if(inCode){html+=`<pre class="ansCode">${esc(codeBuf.join('\n'))}</pre>`;codeBuf=[];inCode=false}
      else inCode=true;
      continue;
    }
    if(inCode){codeBuf.push(line);continue}
    if(inDisplay){
      dispBuf.push(line);
      if(t.includes('$$')){closeLists(0);html+=fmtMath(dispBuf.join('\n'));dispBuf=[];inDisplay=false}
      continue;
    }
    if((line.match(/\$\$/g)||[]).length===1){closeLists(0);dispBuf=[line];inDisplay=true;continue}
    if(t.startsWith('$$')&&t.endsWith('$$')&&t.length>4){closeLists(0);html+=fmtMath(t);continue}
    const hMatch=t.match(/^(#{1,4})\s+(.*)$/);
    if(hMatch){closeLists(0);html+=`<h4 class="ansH">${fmtMath(hMatch[2])}</h4>`;continue}
    if(t.startsWith('|')&&lines[i+1]?.trim().match(/^\|[\s:|-]+\|$/)){
      closeLists(0);
      const splitRow=ln=>ln.trim().replace(/^\||\|$/g,'').split('|').map(v=>v.trim());
      const cols=splitRow(t);i++;const bodyRows=[];
      while(i+1<lines.length&&lines[i+1].trim().startsWith('|'))bodyRows.push(splitRow(lines[++i]));
      html+=`<div class="ansTblWrap"><table class="ansTbl"><thead><tr>${cols.map(c=>`<th>${fmtMath(c)}</th>`).join('')}</tr></thead><tbody>${bodyRows.map(r=>`<tr>${r.map(c=>`<td>${fmtMath(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      continue;
    }
    const bullet=line.match(/^(\s*)(?:[-•]|\*(?!\*))\s+(.*)$/);
    if(bullet){
      const depth=bullet[1].length>=2?2:1;
      if(depth>listDepth){while(listDepth<depth){html+=listDepth===0?'<ul class="knowBulletList">':'<ul class="knowBulletList knowSubList">';listDepth++}}
      else if(depth<listDepth)closeLists(depth);
      html+=`<li>${fmtMath(bullet[2])}</li>`;continue;
    }
    closeLists(0);
    if(!t){if(html&&!blockEnd.test(html))html+='<br>';continue}
    if(html&&!blockEnd.test(html))html+='<br>';
    html+=fmtMath(line);
  }
  if(inCode)html+=`<pre class="ansCode">${esc(codeBuf.join('\n'))}</pre>`;
  if(inDisplay)html+=fmtMath(dispBuf.join('\n'));
  closeLists(0);
  return html;
}
window.addEventListener('katex-ready',()=>{
  if(['manual','talk','code','review','mock'].includes(mode)&&data){
    if(mode==='manual')manualView();
    else if(mode==='talk')talkView();
    else if(mode==='code')problemText();
    else if(mode==='review')reviewView();
    else if(mode==='mock')mockView();
    groupList();
  }
});
const fileURL=p=>'./files/'+p.split('/').map(encodeURIComponent).join('/');
const customQKey='rixu.custom.manual.v1', customPKey='rixu.custom.problems.v1';
function loadArr(k){try{const a=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(a)?a:[]}catch{return []}}
function saveArr(k,a){try{localStorage.setItem(k,JSON.stringify(a));window.QuantSync?.touchLocal()}catch{}}
function parseCSVClient(txt){
  const rows=[];let row=[],cur='',q=false;
  for(let i=0;i<txt.length;i++){
    const ch=txt[i];
    if(q){if(ch==='"'&&txt[i+1]==='"'){cur+='"';i++}else if(ch==='"')q=false;else cur+=ch}
    else{if(ch==='"')q=true;else if(ch===','){row.push(cur);cur=''}else if(ch==='\n'){row.push(cur);rows.push(row);row=[];cur=''}else if(ch!=='\r')cur+=ch}
  }
  if(cur||row.length){row.push(cur);rows.push(row)}
  return rows;
}
function parseIpynbClient(raw){
  return (raw.cells||[]).map((c,idx)=>{
    const src=Array.isArray(c.source)?c.source.join(''):String(c.source||'');
    const outs=(c.outputs||[]).map(o=>o.output_type==='stream'?(Array.isArray(o.text)?o.text.join(''):String(o.text||'')):((o.output_type==='execute_result'||o.output_type==='display_data')&&o.data?.['text/plain']?(Array.isArray(o.data['text/plain'])?o.data['text/plain'].join(''):String(o.data['text/plain'])):o.output_type==='error'?(o.ename+': '+o.evalue):'')).filter(Boolean);
    return {idx,type:c.cell_type||'code',source:src,output:outs.join('\n').slice(0,4000)};
  });
}
const fmtSize=b=>b>=1048576?(b/1048576).toFixed(1)+' MB':b>=1024?Math.round(b/1024)+' KB':b+' B';
const pad=n=>String(n).padStart(2,'0');
const todayISO=()=>new Date().toISOString().slice(0,10);
const addDaysISO=d=>{const t=new Date();t.setDate(t.getDate()+d);return t.toISOString().slice(0,10)};
const storage='rixu-quant-interview-v1';
const empty=()=>({last:{code:37,manual:1,talk:1},draft:{},note:{},star:{},done:{},wrong:{},sec:{},score:{},due:{},mock:null});
let st=empty(),data,mode='',p,key,tab=0,filter='all',companyFilter='ALL',query='',opens=new Set(),editor,running=false,caseId=0,res=null,review='due',started=0,toastTimer;
let codeMode='blank',hintShown=0,mockLeft=1500,mockTimer=null,libItems=[],libQuery='',pdfPageNow=1;

function toast(m){const el=$('#toast');el.textContent=m;el.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('on'),2800)}
function save(){try{localStorage.setItem(storage,JSON.stringify(st));window.QuantSync?.touchLocal()}catch{toast('浏览器无法保存，请立即导出备份。')}}
const items=m=>m==='code'?data.problems:m==='manual'?data.manual48:data.questions;
const manualOrder=ch=>({1:1,2:2,3:3,4:4,10:5,11:6,12:7,13:8,14:9,5:10,6:11,7:12,8:13,9:14,15:15,16:16,17:17,18:18,19:19,20:20,21:21,22:22,23:23}[ch]??(30+Number(ch||0)));
const ordered=m=>{
  if(m==='talk')return [...items(m)].sort((a,b)=>a.page-b.page);
  if(m==='manual')return [...items(m)].sort((a,b)=>{
    const dc=manualOrder(a.chapter)-manualOrder(b.chapter);
    if(dc)return dc;
    const dg=(a.greenbook?1:0)-(b.greenbook?1:0);
    if(dg)return dg;
    const dq=(a.qre?1:0)-(b.qre?1:0);
    if(dq)return dq;
    return a.id-b.id;
  });
  return items(m);
};
const groupOf=(m,x)=>{
  if(m!=='manual')return x.group;
  if(x.custom&&x.chapter===9&&String(x.num||'').startsWith('A'))return x.chapterName||'新增资料 · A股与多因子核心考点';
  if(x.custom)return '新增资料 · 自定义面经';
  return x.chapterName||(x.section+' · 第 '+x.chapter+' 章');
};
const groupNames=m=>[...new Set(ordered(m).map(x=>groupOf(m,x)))];
const idFor=(m,n)=>m+'-'+n;
const active=(m,n)=>'#'+m+'/'+n;
const manualByNum=num=>data.manual48.find(x=>x.num===num);
function btn(action,content,cls='',title=''){return `<button class="${cls}" data-act="${action}" ${title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':''}>${content}</button>`}
const pill=x=>`<span class="pill ${x==='中等'||x==='统计面试'?'amber':x==='困难'?'red':''}">${esc(x)}</span>`;
const external=(url,s)=>`<a class="ext" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(s)} ${ic('link',15)}</a>`;
const dots=(a,m)=>{let k=idFor(m,a.id);return `<span class="dot ${st.done[k]?'ok':st.wrong[k]?'bad':''}">${st.done[k]?ic('tick',12):st.wrong[k]?'!':''}</span>`};
const isDue=k=>!!st.due[k]&&st.due[k]<=todayISO();

function aiPromptFor(kind,title,detail=''){
  if(kind==='code') return `我是统计专业研二学生，正在戒掉直接复制 AI 代码的习惯。\n题目：《${title}》\n我的当前代码/卡点：${detail||'（粘贴你的代码或报错）'}\n\n请只做三件事，绝对不要直接给我完整答案：\n1. 用一个 3-4 个元素的最小手算反例指出我思路可能出错的位置；\n2. 给一条会失败的 assert 边界测试；\n3. 只提示我下一步应该查哪一个变量或语法。`;
  return `我是统计专业研二学生，正在准备量化研究第一段实习面试。\n问题：《${title}》\n我的口述草稿：${detail||'（写下你的 2 句话回答）'}\n\n请你作为量化研究员面试官：\n1. 先评价我哪里说对了，哪里缺关键假设（独立性/样本量/时间顺序）；\n2. 按“答不出/会概念/能推导”给 0-2 分；\n3. 再提一个最容易把我问倒的追问，先别给答案。`;
}
async function copyText(s,msg='已复制到剪贴板'){
  try{await navigator.clipboard.writeText(s);toast(msg)}catch{toast('复制失败，请手动选中复制')}
}
function head(){
  $('#menu').innerHTML=ic('menu',21);
  $('#nav').innerHTML=[
    ['manual','book','题库 '+data.manual48.length],
    ['code','code','编程 '+data.problems.length],
    ['talk','mic','扩展 112'],
    ['docs','folder','资料中心'],
    ['mock','target','模拟面试'],
    ['review','list','复习清单']
  ].map(([m,i,l])=>`<a class="${m===mode?'sel':''}" href="${m==='review'?'#review':m==='mock'?'#mock':m==='docs'?'#docs':active(m,st.last[m]||1)}">${ic(i,15)}${l}</a>`).join('');
  $('#tool').innerHTML=`<a href="../study/" class="guide studyLink" title="切换到量化学习中心">${ic('compass',15)}<span>学习课堂</span></a><a href="../resume/" class="guide studyLink" title="简历模板与在线编辑器"><span>简历工坊</span></a><a href="../sync.html" class="guide studyLink" title="跨设备 GitHub 同步"><span>同步</span></a>${btn('openPdf:'+pdfPageNow,ic('book',15)+'<span>手册 64 页</span>','guide','站内打开 64 页手册')}`+btn('help',ic('help',20),'icon','使用说明与备份');
}
function allCompanies(){return [...new Set(data.manual48.flatMap(x=>x.companies))].sort((a,b)=>a.localeCompare(b,'zh'))}
function rail(){
  const total=items(mode).length,done=items(mode).filter(a=>st.done[idFor(mode,a.id)]).length;
  const label=mode==='code'?'编程题库（含新增）':mode==='manual'?'笔面试题库（含绿皮书/研工）':'扩展口述题库';
  const gbCnt=mode==='manual'?data.manual48.filter(x=>x.greenbook).length:0;
  const qreCnt=mode==='manual'?data.manual48.filter(x=>x.qre).length:0;
  const gbStrip=mode==='manual'&&(gbCnt||qreCnt)?`<div class="gbStat">已收录 <b>${gbCnt} 绿皮书原题</b>${qreCnt?` · <b>${qreCnt} 研工面试精选</b>`:''}</div>`:'';
  const filterOpts=mode==='manual'?[['all','全部'],['gb','绿皮书原题'],['qre','研工精选'],['todo','待掌握'],['due','到期'],['star','收藏']]:[['all','全部'],['todo',mode==='code'?'未通过':'待掌握'],['due','到期'],['star','收藏']];
  const companySelect=mode==='manual'?`<select id="companyFilter" class="companySel" aria-label="按公司/来源筛选"><option value="ALL">全部机构/来源（${allCompanies().length} 项）</option>${allCompanies().map(c=>`<option value="${esc(c)}" ${companyFilter===c?'selected':''}>${esc(c)}</option>`).join('')}</select>`:'';
  const addBtn=mode==='manual'?btn('openAddQ',ic('plus',14)+'新增面经 / 面试题','sub fullBtn'):mode==='code'?btn('openAddP',ic('plus',14)+'新增编程题（自动验证）','sub fullBtn'):'';
  $('#rail').innerHTML=`<div class="rh"><div class="progress-title"><strong>${label}</strong><span><b>${done}</b> / ${total}</span></div><div class="bar"><i style="width:${100*done/total}%"></i></div>${gbStrip}${addBtn}<label class="find">${ic('search',17)}<input id="find" type="search" placeholder="${mode==='code'?'搜题号、知识点或 Q10':'搜题干、绿皮书、研工或考点'}" aria-label="搜索题目" value="${esc(query)}"></label>${companySelect}<div class="filters">${filterOpts.map(([k,x])=>btn('filter:'+k,x,k===filter?'selected':'')).join('')}</div></div><div id="groups"></div>`;
  $('#find').oninput=e=>{query=e.target.value;groupList()};
  if($('#companyFilter'))$('#companyFilter').onchange=e=>{companyFilter=e.target.value;groupList()};
  groupList();
}
function groupList(){
  const list=ordered(mode),gs=groupNames(mode),q=query.toLowerCase().trim();
  $('#groups').innerHTML=gs.map((g,i)=>{
    const all=list.filter(x=>groupOf(mode,x)===g);
    const group=all.filter(x=>{
      const k=idFor(mode,x.id);
      if(mode==='manual'&&companyFilter!=='ALL'&&!x.companies.includes(companyFilter))return false;
      const hitFilter=filter==='all'||(filter==='gb'&&x.greenbook)||(filter==='qre'&&x.qre)||(filter==='todo'&&!st.done[k])||(filter==='due'&&isDue(k))||(filter==='star'&&st.star[k]);
      const hay=mode==='manual'?[x.num,x.title,x.section,x.chapterName,x.gbChapter||'',x.qreChapter||'',x.sourceBadge||'',x.topic,x.prompt,x.companies.join(' '),x.source].join(' '):[x.title,g,x.topic,x.tag,x.no,x.no?'LC'+x.no:'',pad(x.id),x.kind,x.level].join(' ');
      return hitFilter&&hay.toLowerCase().includes(q);
    });
    if(!group.length)return '';
    const open=opens.has(i)||!!q||filter!=='all'||(mode==='manual'&&companyFilter!=='ALL');
    return `<section class="group"><button class="ghead" data-act="group:${i}" aria-expanded="${open}"><span>${pad(i+1)}</span><b>${esc(g)}</b><small>${all.filter(a=>st.done[idFor(mode,a.id)]).length}/${all.length}</small>${ic(open?'down':'next',16)}</button>`+(open?group.map(a=>`<a title="${esc(plainTitle(a.title))}" class="qrow ${a.id===p.id?'current':''}" href="${active(mode,a.id)}">${dots(a,mode)}<span>${fmtMath(a.title)}</span>${a.greenbook?'<em class="gbMini" title="绿皮书原题">绿</em>':a.qre?'<em class="qreMini" title="研工面试精选">研</em>':''}${st.star[idFor(mode,a.id)]?ic('star',14,true):`<small>${mode==='code'?(a.link?'#'+a.no:a.no):mode==='manual'?a.num:pad(a.id)}</small>`}</a>`).join(''):'')+'</section>';
  }).join('')||`<p class="none">没有匹配项。试试换关键词或重置筛选。</p>`;
}
function problemTop(){
  const seq=ordered(mode), i=seq.indexOf(p)+1;
  return `<div class="crumb"><span>${esc(groupOf(mode,p))}</span>${ic('next',14)}<b>${pad(i)} / ${items(mode).length}</b><div class="actions"><span id="stars">${starBtn()}</span>${i>1?`<a class="icon" title="上一题" aria-label="上一题" href="${active(mode,seq[i-2].id)}">${ic('prev')}</a>`:''}${i<items(mode).length?`<a class="icon" title="下一题" aria-label="下一题" href="${active(mode,seq[i].id)}">${ic('next')}</a>`:''}</div></div>`;
}
const starBtn=()=>btn('star',ic('star',19,st.star[key]),'icon '+(st.star[key]?'gold':''),st.star[key]?'取消收藏':'收藏本题');
function noteArea(){return `<div class="notes"><div class="split"><strong>我的笔记</strong><small>保存在此浏览器</small></div><textarea id="notes" aria-label="我的笔记" placeholder="${mode==='code'?'哪里卡住了？记录思路、边界和下次不用 AI 重写的步骤。':'先写下自己的回答提纲，再补充推导、假设或追问。'}">${esc(st.note[key]||'')}</textarea></div>`}
function setupNotes(){if($('#notes'))$('#notes').oninput=e=>{st.note[key]=e.target.value;save()}}
function illustration(){
  return `<figure class="numbers"><div class="fighead"><span>nums</span><span>target = 9</span></div><div class="cells">${[4,7,11,2].map((v,i)=>`<div class="${i%2?'picked':''}"><b>${v}</b><small>${i}</small></div>`).join('')}</div><div class="math"><span>7 + 2 = 9</span><span>返回下标 [1, 3]</span></div></figure>`
}
function args(c){return p.params.split(', ').map((s,i)=>s+' = '+fmt(c.args[i])).join('\n')}
function displayCase(c,i){return `<div class="example"><b>示例 ${i+1}</b><pre>${esc(args(c))}</pre><span>返回</span><code>${esc(fmt(c.answer))}</code></div>`}
function manualRefsHTML(refs){
  if(!refs||!refs.length)return '';
  return `<div class="refChips"><span>对应新版 64 页手册：</span>${refs.map(num=>{
    const m=manualByNum(num);
    return m?`<a class="chip" href="#manual/${m.id}">手册 ${esc(num)} · ${esc(m.title)}</a>`:'';
  }).join('')}</div>`;
}
function problemText(){
  $('#tabs').innerHTML=['题目说明','解题思路','我的笔记'].map((t,i)=>btn('tab:'+i,t,tab===i?'sel':'')).join('');
  let content;
  if(tab===0){
    const hints=(p.hints&&p.hints.length)?p.hints:[p.hint];
    content=`<p class="prompt">${esc(p.prompt)}</p>${manualRefsHTML(p.manualRef)}${p.id===1?illustration():''}${p.tests.map(displayCase).join('')}
    <div class="progressiveHints"><div class="split"><strong>${ic('bulb',16)} 渐进提示（卡住时逐层打开，少直接问 AI）</strong><span class="muted">${hintShown} / ${hints.length}</span></div>
    ${hints.slice(0,hintShown).map((h,idx)=>`<div class="hintItem"><b>提示 ${idx+1}</b><span>${esc(h)}</span></div>`).join('')}
    <div class="hintBtns">${hintShown<hints.length?btn('nextHint','查看提示 '+(hintShown+1),'sub'):''}${btn('copyAi','复制苏格拉底式 AI 提问模板','sub')}</div></div>
    <p class="muted">保留 solve 的参数顺序，用 return 返回结果。${p.custom?'本题为你在网站中自建的练习题（已通过 judge 校验）。':p.link?'本站采用独立题述与样例，以本页约定为准。':p.id>=37?'本题为统计研二量化高频新增题，仅用 Python 标准库即可通过。':'本题为量化场景自编练习。'}</p>`;
  } else if(tab===1){
    const pdfNote=p.custom?'<span class="muted">自建题，永久保存在 新增资料/自定义编程题.json。</span>':p.id>=37?'<span class="muted">新增线上交互题（Q7–Q18），未收进 64 页 PDF。</span>':`<span class="muted">旧版题库原页码 #${esc(p.legacyPage||p.page)}（当前 PDF 已替换为 64 页新版手册）。</span>`;
    content=`<h3>从这里想起</h3><p>${esc(p.hint)}</p><h3>解法与依据</h3><p>${esc(p.why)}</p><h3>手算第一个示例</h3><p>${esc(p.trace)}</p><p class="cost">${esc(p.complexity)}</p><h3>追问与易错点</h3><p>${esc(p.caution)}</p><details class="solution"><summary>查看 Python 参考代码 ${ic('down',16)}</summary><pre>${esc(p.solution)}</pre>${btn('copy',ic('copy',16)+'复制代码','sub')}</details>${pdfNote}`;
  } else content=noteArea();
  $('#description').innerHTML=content;$('#description').scrollTop=0;setupNotes();
}
function clockBlock(){return `<div class="timer">${btn('clock',ic('clk',16)+'<span id="clockText">00:00</span>','','开始或暂停计时')}${btn('clockReset',ic('reset',14),'icon','重新计时')}</div>`}
function codeView(){
  const draftKey=codeMode==='scaffold'?key+':sc':key;
  const baseCode=codeMode==='scaffold'?(p.scaffold||p.starter):p.starter;
  $('#work').innerHTML=`<article class="card lesson">${problemTop()}<div class="title"><h1>${esc(p.title)}</h1><div class="labels">${pill(p.level)}<span class="label">${esc(p.tag)}</span>${p.link?external(p.link,'LeetCode '+p.no):`<span class="ext">${p.custom?'自建题 ':'量化实操 '}${esc(p.no)}</span>`}</div></div><div class="tabs" id="tabs"></div><div id="description"></div></article>
  <div class="dev"><section class="card edit"><div class="editTop"><div class="filename">${ic('code',18)}<b>solution.py</b></div><div class="seg" role="group">${btn('cmode:blank','空白挑战',codeMode==='blank'?'on':'')}${btn('cmode:scaffold','填空脚手架',codeMode==='scaffold'?'on':'')}</div><span class="spacer"></span>${clockBlock()}${btn('resetCode',ic('redo',17),'icon','还原当前模式初始代码')}</div><div id="editor"></div><div class="runBarInfo"><span>${codeMode==='scaffold'?'填空模式：把 ___ 替换成正确表达式，适合戒除 AI 依赖。':'空白挑战：尽量关闭 AI，10 分钟内独立完成并跑通全部用例。'}</span></div><div class="runbar"><span id="saveText">${ic('tick',15)} 本地草稿</span><span class="spacer"></span>${btn('try',ic('play',14)+'运行示例','runBtn')}${btn('all','提交评测'+ic('send',16),'submitBtn')}</div></section>
  <section class="card console"><div id="conHead"></div><div id="tests"></div><div id="results" aria-live="polite"></div></section></div>`;
  problemText();editor=ace.edit('editor');
  editor.setTheme('ace/theme/tomorrow_night');editor.session.setMode('ace/mode/python');
  editor.setOptions({showPrintMargin:false,fontSize:'14px',fontFamily:'Menlo,Monaco,monospace',highlightActiveLine:true,showFoldWidgets:false,tabSize:4,useSoftTabs:true,useWorker:false,wrap:true,displayIndentGuides:true});
  editor.renderer.setPadding(14);editor.renderer.setScrollMargin(14,14);
  editor.setValue(st.draft[draftKey]??baseCode,-1);
  editor.session.on('change',()=>{st.draft[draftKey]=editor.getValue();save();$('#saveText').innerHTML=ic('tick',15)+' 草稿已保存';if(res&&!running){res=null;caseId=0;consoleView()}});
  editor.commands.addCommand({name:'runSamples',bindKey:{win:'Ctrl-Enter',mac:'Command-Enter'},exec:()=>run('try')});
  consoleView();
}
function consoleView(){
  const rows=res?.rows||[],count=rows.filter(r=>r.ok).length,ok=res&&!res.error&&count===res.total;
  $('#conHead').innerHTML=`<div>${ic('term',17)}<b>${res?'评测结果':'测试用例'}</b></div><span class="${res?(ok?'green':'orange'):''}">${running?'本机运行中…':res?(res.error?'执行出错':count+' / '+res.total+' 通过'+(res.total===2?' · 示例':'')):'示例预览 · 提交后评测全部'}</span>`;
  const tests=res?rows:p.tests;
  $('#tests').innerHTML=tests.map((r,i)=>btn('case:'+i,(res?(r.ok?'✓ ':'× '):'')+'用例 '+(i+1),(caseId===i?'on ':'')+(res?(r.ok?'green':'orange'):''))).join('');
  let c=tests[caseId],out='';
  if(res?.diagnosis)out+=`<div class="diagCard"><b>${ic('bulb',15)} 中文报错/排查诊断</b><p>${fmtRich(res.diagnosis)}</p></div>`;
  if(res?.error)out+=`<pre class="err">${esc(res.error)}</pre>`;
  if(c)out+=`<div class="io"><div><small>输入</small><pre>${esc(args(c))}</pre></div><div><small>预期返回</small><pre>${esc(fmt(c.answer))}</pre></div>${res?`<div><small>你的返回</small><pre class="${c.ok?'green':'orange'}">${esc(c.actual)}</pre></div>`:''}</div>`;
  if(res?.log)out+=`<small>打印输出</small><pre class="log">${esc(res.log)}</pre>`;
  if(res&&!res.error)out+=`<div class="hintline">${ok?(res.total>2?'全部通过！试着口述复杂度、一个边界条件，以及该题在量化研究中的作用。':'示例通过。提交评测后再检查全部隐藏边界用例。'):'请比较返回值和预期。print 只显示内容，评分读取 return。'}</div>`;
  $('#results').innerHTML=out;$('#results').scrollTop=0;
}
async function run(type){
  if(running||mode!=='code')return;
  const current=key,src=editor.getValue(),eid=editor;
  running=true;res=null;caseId=0;consoleView();$$('.runbar button').forEach(x=>x.disabled=true);
  try{
    if(!window.QuantPy)throw Error('浏览器 Python 引擎未加载，请刷新重试。');
    const tests=type==='try'?p.tests.slice(0,2):p.tests;
    const o=await window.QuantPy.runJudge({
      src,no:p.no,tests,
      onStatus:msg=>{const h=$('#conHead span');if(h)h.textContent=msg}
    });
    if(current!==key||editor!==eid||src!==editor.getValue()){toast('代码或题目已切换，请重新运行当前版本。');return}
    const rows=o.rows||[];
    res={...o,total:type==='try'?2:rows.length||tests.length};
    caseId=Math.max(0,rows.findIndex(x=>!x.ok));
    if(type==='all'){
      if(!o.error&&rows.length>=2&&rows.every(x=>x.ok)){st.done[key]=true;delete st.wrong[key];st.score[key]=2;st.due[key]=addDaysISO(7);stopClock();toast('全部用例通过 · 已排期 7 天后复检（可前往「同步」上传 GitHub）')}
      else{st.wrong[key]=true;delete st.done[key];st.score[key]=0;st.due[key]=addDaysISO(1)}
      save();rail();
    }
  }catch(e){if(current===key&&editor===eid)res={error:e.message||'运行出错，请检查网络或刷新重试。',total:0}}
  finally{running=false;if(mode==='code'){consoleView();$$('.runbar button').forEach(x=>x.disabled=false)}}
}
function scoreBar(){
  const sc=st.score[key];
  return `<div class="scoreBar"><span>自评掌握度（自动安排间隔复习）：</span>${[[0,'0 分 · 答不出（明天复习）'],[1,'1 分 · 会概念（3天后）'],[2,'2 分 · 能推导/复算（7天后）']].map(([v,lbl])=>btn('score:'+v,lbl,sc===v?'primary':'sub')).join('')}</div>`;
}
function manualView(){
  const srcHtml=p.sourceUrl?external(p.sourceUrl,p.source):`<span>${esc(p.source)}</span>`;
  const stepHtml=(p.steps||[]).map((s,i)=>`<li><b>步骤 ${i+1}：</b>${fmtMath(s)}</li>`).join('');
  const isGB=!!p.greenbook,isQRE=!!p.qre;
  const pdfBtn=isGB
    ?`<span class="gbMeta">绿皮书原题 · ${esc(p.gbChapter||'')} · 原书 P${esc(p.printedPage)} / PDF 第 ${esc(p.pdfPage)} 页</span>`
    :isQRE
    ?`<span class="qreMeta">研工面试精选 · ${esc(p.companies.filter(c=>c!=='研工面试精选').join(' / '))} · ${esc(p.qreChapter||'')}</span>`
    :(p.pdfPage?btn('openPdf:'+p.pdfPage,ic('book',16)+'站内打开手册第 '+p.pdfPage+' 页（含完整公式）','primary'):'<span class="muted">自建面经题，永久保存在 新增资料/自定义面试题.json。</span>');
  const badges=`${pill(p.section)}${isGB?'<span class="gbBadge">绿皮书原题</span>':''}${isQRE?'<span class="qreBadge">研工面试精选</span>':''}${p.companies.filter(c=>!(isGB&&c==='绿皮书原题')&&!(isQRE&&c==='研工面试精选')).map(c=>`<span class="label firm">${esc(c)}</span>`).join('')}${isGB&&p.gbChapter?`<span class="label">${esc(p.gbChapter)}</span>`:''}${isQRE&&p.qreChapter?`<span class="label">${esc(p.qreChapter)}</span>`:''}${p.custom?'<span class="label">自建</span>':''}`;
  const sideRef=isGB
    ?`<div class="dueBadge"><b>绿皮书原题</b> · ${esc(p.gbChapter||'')}（原书 P${esc(p.printedPage)} / PDF 第 ${esc(p.pdfPage)} 页）</div>`
    :isQRE
    ?`<div class="dueBadge"><b>研工面试精选</b> · ${esc(p.qreChapter||'')}（已核校重写推导）</div>`
    :(p.pdfPage?btn('openPdf:'+p.pdfPage,ic('book')+' 站内直达 PDF 第 '+p.pdfPage+' 页','sub fullBtn'):'');
  $('#work').innerHTML=`<article class="card interview">${problemTop()}<div class="talkbody">
  <div class="split"><div class="labels">${badges}</div>${clockBlock()}</div>
  <h1>${esc(p.num)}　${fmtMath(p.title)}</h1>
  <div class="promptBox"><strong>题目</strong><div class="mathProse">${fmtRichMath(p.prompt)}</div></div>
  <div class="topicLine"><b>核心考点：</b>${fmtMath(p.topic)}</div>
  <div class="speak">${ic('mic',20)}<span>先独立推导或口述 60–90 秒，再逐层查看解题骨架与${(isGB||isQRE)?'完整解答':'手册原页'}。</span></div>
  <details class="hint"><summary>${ic('bulb',16)} 先看解题步骤提纲（不直接剧透答案） ${ic('down',16)}</summary><ol class="stepList">${stepHtml}</ol></details>
  ${btn('show','展开'+esc(p.answerKind)+(!isGB&&!isQRE&&p.pdfPage?'与原页入口':'')+' '+ic('down',16),'primary')}
  <div id="answer" hidden>
    <div class="manualAns"><strong>${esc(p.answerKind)}</strong><div class="mathProse">${fmtRichMath(p.answer)}</div></div>
    <div class="linksRow">${pdfBtn}${btn('copyAi','复制 AI 模拟追问模板','sub')}</div>
    <div class="source"><b>出处与说明</b>${srcHtml}${p.pdfPage&&!isGB?`<small>印刷页码：第 ${p.printedPage} 页 / PDF 第 ${p.pdfPage} 页。</small>`:''}</div>
  </div>
  ${scoreBar()}
  </div>
  <div class="talkfoot">${btn('wrong','还需复习',st.wrong[key]?'primary':'sub')}${btn('done',ic('tick',16)+'已掌握',st.done[key]?'primary':'sub')}<span class="grow"></span>${btn('random','随机抽一题','sub')}</div></article>
  <section class="card scratch"><div class="sectionTitle">推导与口述草稿 <span>${esc(p.num)}</span></div><p><b>${esc(p.companies.join(' / '))}</b><br>写下你的样本空间、关键假设、极端情况或公式。</p>${noteArea()}<div class="dueBadge">${st.due[key]?'下次建议复习日：'+esc(st.due[key]):'尚未自评，答完点下方 0/1/2 分自动排期。'}</div>${sideRef}</section>`;
  setupNotes();
}
function renderTalkBody(q){
  let h=`<h3>先说结论</h3><div class="mathProse">${fmtRichMath(q.answer)}</div>`;
  if(q.detail)h+=`<h3>展开说明</h3><div class="mathProse">${fmtRichMath(q.detail)}</div>`;
  if(q.formula)h+=`<div class="equation" tabindex="0" aria-label="推导公式">${renderKatex(q.formula,true)}</div>`;
  if(q.code)h+=`<pre class="samplecode"><code>${esc(q.code)}</code></pre>`;
  if(q.example)h+=`<h3>具体示例</h3><div class="walk mathProse">${fmtRichMath(q.example)}</div>`;
  if(q.follow||q.again){
    h+=`<div class="follow">`;
    if(q.follow)h+=`<b>追问　${fmtMath(q.follow)}</b><div class="mathProse">${fmtRichMath(q.more||'')}</div>`;
    if(q.again)h+=`<b>再问一步　${fmtMath(q.again)}</b><div class="mathProse">${fmtRichMath(q.extra||'')}</div>`;
    h+=`</div>`;
  }
  if(q.caution)h+=`<p class="check"><strong>检查要点　</strong>${fmtMath(q.caution)}</p>`;
  return h;
}
function talkView(){
  const src=p.refs.map(k=>data.sources[k]).map(v=>v.url?external(v.url,v.title):`<span>${esc(v.title)}</span>`).join('');
  $('#work').innerHTML=`<article class="card interview">${problemTop()}<div class="talkbody"><div class="split">${pill(p.kind)}${clockBlock()}</div><h1>${fmtMath(p.title)}</h1>
  <div class="speak">${ic('mic',21)}<span>先用 60 秒口述结论与依据，再试着给一个例子。</span></div>
  ${btn('show','查看回答与追问 '+ic('down',16),'primary')}<div id="answer" hidden>${renderTalkBody(p)}<div class="linksRow">${btn('copyAi','复制 AI 模拟追问模板','sub')}</div><div class="source"><b>出处与延伸阅读</b>${src}<small>注：本题属于 112 道扩展口述题库（已统一采用 KaTeX LaTeX 排版）。</small></div></div>
  ${scoreBar()}
  </div>
  <div class="talkfoot">${btn('wrong','还需复习',st.wrong[key]?'primary':'sub')}${btn('done',ic('tick',16)+'已掌握',st.done[key]?'primary':'sub')}<span class="spacer"></span>${btn('random',ic('dice',17)+'随机抽题','sub')}</div></article>
  <section class="card scratch"><div class="sectionTitle">口述练习 <span>Q${pad(p.id)}</span></div><p><b>${esc(p.topic)}</b><br>结论是什么？用了哪些假设？怎样用数据验证？</p>${noteArea()}<span class="muted">新版手册真题与绿皮书原题请点顶部「题库」。</span></section>`;
  setupNotes();
}

/* ===== 资料中心：静态同步 笔试面试/ + 内嵌 64 页 PDF 阅读器 + 云端自建题库 ===== */
async function refreshLib(){
  const r=await fetch('./data/library.json');
  const d=await r.json();
  libItems=d.items||[];
}
async function docsView(){
  const pdfSlot=data.hasPdf
    ?`<div class="split docsHead"><strong>${ic('book',16)} 内嵌 64 页手册阅读器</strong><div class="linksRow" style="margin:0"><a class="ext" href="./guide.pdf#page=${pdfPageNow}" target="_blank">新标签打开 ${ic('link',13)}</a><a class="ext" href="./guide.pdf" download>下载</a></div></div><iframe id="manualFrame" src="./guide.pdf#page=${pdfPageNow}" title="量化实习笔试与面试手册"></iframe>`
    :`<div class="split docsHead"><strong>${ic('book',16)} 手册 PDF 未随公开构建上传</strong></div><div style="padding:20px" class="muted">当前站点采用 <code>--exclude-pdfs</code> 公开模式构建，不包含 PDF 教材。全部 ${data.manual48.length} 道笔面试题（含 ${data.greenbookCount||0} 道绿皮书原题与 56 道手册/A股题）的题干与解答均已在「题库」标签完整保留；如需内嵌 PDF，请在本地 8797 或含 PDF 的私有构建中打开。</div>`;
  $('#rail').innerHTML=`<div class="reviewSide"><b>资料中心快捷操作</b>
    ${btn('openAddQ',ic('plus',15)+'新增面试题 / 面经','primary fullBtn')}
    ${btn('openAddP',ic('plus',15)+'新增编程题（校验）','sub fullBtn')}
    ${btn('openNewDoc',ic('plus',15)+'新建面经复盘 MD','sub fullBtn')}
    <a class="sub fullBtn" style="text-align:center;display:block;margin-top:6px;text-decoration:none" href="../sync.html">云端同步自建题库</a>
    <hr><b>手册 48 题页码直达</b>
    <div class="pdfJumpList">${data.manual48.slice(0,48).map(m=>`<button class="pdfJumpItem" data-act="jumpPdf:${m.pdfPage||1}"><span>${esc(m.num)}</span>${esc(m.title)}</button>`).join('')}</div>
  </div>`;
  $('#work').innerHTML=`<div class="docsLayout">
    <section class="card docsPdfPane">${pdfSlot}</section>
    <section class="card docsLibPane">
      <div class="split"><h2>全部资料（同步自本地 笔试面试/）</h2>${btn('refreshLib',ic('refresh',14)+'刷新','sub')}</div>
      <div class="uploadZone">
        <strong>${ic('upload',16)} 如何把新 PDF / 面经永久加到云端？</strong>
        <p class="muted">① 新增面试题/编程题可直接点左侧按钮，立即保存浏览器并在「同步」中推送到 GitHub Gist；<br>② 新增 PDF 文件请放入本地 <code>笔试面试/新增资料/</code>，双击 <code>云端量化学习站/一键更新并同步到GitHub.command</code> 自动发布！</p>
      </div>
      <input type="search" id="libSearch" class="companySel" placeholder="搜索文件名或格式（如 pdf、md、json）" value="${esc(libQuery)}">
      <div id="libList" class="libList"></div>
    </section>
  </div>`;
  $('#libSearch').oninput=e=>{libQuery=e.target.value;renderDocsLib()};
  await refreshLib();
  renderDocsLib();
}
function renderDocsLib(){
  const q=libQuery.trim().toLowerCase();
  const rows=libItems.filter(x=>!q||(x.path+' '+x.ext).toLowerCase().includes(q));
  $('#libList').innerHTML=rows.map(x=>`<div class="libRow">
    <span class="typeTag">${esc(x.ext.toUpperCase()||'FILE')}</span>
    <div class="libMeta"><button class="libName" data-act="viewFile:${encodeURIComponent(x.path)}">${esc(x.name)}</button><small>${esc(x.path)} · ${fmtSize(x.size)}</small></div>
    ${x.deletable?btn('delFile:'+encodeURIComponent(x.path),ic('trash',14),'icon','删除新增文件'):''}
    <a class="icon" href="${fileURL(x.path)}" download title="下载">${ic('save',15)}</a>
  </div>`).join('')||'<p class="muted">没有匹配文件。</p>';
}
async function uploadFile(){toast('静态云端站点请在本地放入 笔试面试/新增资料/ 后运行同步脚本。')}
async function openFileModal(path){
  const url=fileURL(path);
  const ext=path.split('.').pop().toLowerCase();
  const head=`<div class="split"><h2>${esc(path.split('/').pop())}</h2>${btn('close',ic('close'),'icon','关闭')}</div><div class="linksRow"><a class="ext" href="${url}" target="_blank">新标签打开 ${ic('link',13)}</a><a class="ext" href="${url}" download>下载文件</a></div>`;
  if(ext==='pdf'){
    $('#modal').className='wideModal';$('#modal').innerHTML=head+`<iframe class="modalFrame" src="${url}"></iframe>`;$('#modal').showModal();return;
  }
  if(['png','jpg','jpeg','webp','svg','gif'].includes(ext)){
    $('#modal').className='wideModal';$('#modal').innerHTML=head+`<div style="text-align:center"><img style="max-width:100%;max-height:70dvh" src="${url}"></div>`;$('#modal').showModal();return;
  }
  if(['html','htm'].includes(ext)){
    $('#modal').className='wideModal';$('#modal').innerHTML=head+`<iframe class="modalFrame" sandbox="allow-scripts allow-downloads" src="${url}"></iframe>`;$('#modal').showModal();return;
  }
  const resp=await fetch(url);
  if(!resp.ok){toast('请点击下载打开此格式');return}
  $('#modal').className='wideModal';
  if(ext==='csv'){
    const rows=parseCSVClient(await resp.text());
    const cols=rows[0]||[];
    $('#modal').innerHTML=head+`<div class="csvWrap"><table><thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1,120).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  } else if(ext==='ipynb'){
    const cells=parseIpynbClient(await resp.json());
    $('#modal').innerHTML=head+cells.map(c=>`<div class="nbBox"><small>${esc(c.type)}</small><pre>${esc(c.source)}</pre>${c.output?`<pre class="log">${esc(c.output)}</pre>`:''}</div>`).join('');
  } else {
    const text=await resp.text();
    $('#modal').innerHTML=head+`<pre class="codeDump">${esc(text)}</pre>`;
  }
  $('#modal').showModal();
}
function openPdfModal(pg){
  if(!data.hasPdf){toast('当前公开模式未包含 PDF，请在本地 8797 打开原 PDF。');return}
  pdfPageNow=pg||1;
  $('#modal').className='wideModal';
  $('#modal').innerHTML=`<div class="split"><h2>量化实习笔试与面试手册（64 页 · 第 ${pdfPageNow} 页）</h2>${btn('close',ic('close'),'icon','关闭')}</div><div class="linksRow"><a class="ext" href="./guide.pdf#page=${pdfPageNow}" target="_blank">新标签全屏打开 ${ic('link',13)}</a><a class="ext" href="./guide.pdf" download>下载 PDF</a></div><iframe class="modalFrame" src="./guide.pdf#page=${pdfPageNow}"></iframe>`;
  $('#modal').showModal();
}
function openNewDocModal(){
  $('#modal').className='';
  $('#modal').innerHTML=`<div class="split"><h2>新建面经复盘 / 笔记（保存至本地硬盘）</h2>${btn('close',ic('close'),'icon','关闭')}</div>
  <div class="formCol"><label>文件名<input id="ndTitle" placeholder="例如：2026-12-九坤一面复盘"></label>
  <label>正文（Markdown）<textarea id="ndBody" class="medEdit"># 机构与岗位\n\n- 被问到的问题：\n- 我答错/卡壳的地方：\n- 补漏行动：\n</textarea></label>
  <div class="actions">${btn('createDoc','保存为本地 .md 文件','primary')}</div></div>`;
  $('#modal').showModal();
}
function openAddQModal(){
  $('#modal').className='';
  $('#modal').innerHTML=`<div class="split"><h2>新增面试题 / 面经（立即加入「手册」与复习队列）</h2>${btn('close',ic('close'),'icon','关闭')}</div>
  <div class="formCol">
  <label>题目标题<input id="aqTitle" placeholder="例如：解释 Newey-West 标准误"></label>
  <div class="twoCol"><label>类型<select id="aqSec"><option value="统计面试">统计面试</option><option value="数学笔试">数学笔试</option></select></label><label>公司（逗号分隔）<input id="aqCo" placeholder="九坤投资, 灵均投资"></label></div>
  <label>考点标签<input id="aqTopic" placeholder="自相关、异方差、标准误修正"></label>
  <label>题干<textarea id="aqPrompt" class="smEdit" placeholder="完整描述问题和已知条件…"></textarea></label>
  <label>解题步骤提纲（每行一步，可选）<textarea id="aqSteps" class="smEdit" placeholder="先指出 OLS 无偏但方差估计有偏\n再写 HAC 核加权形式"></textarea></label>
  <label>参考回答<textarea id="aqAns" class="smEdit" placeholder="用 2–4 句话写出核心结论与假设…"></textarea></label>
  <div class="actions">${btn('submitAddQ','永久保存到 新增资料/自定义面试题.json','primary')}</div></div>`;
  $('#modal').showModal();
}
function openAddPModal(){
  $('#modal').className='wideModal';
  $('#modal').innerHTML=`<div class="split"><h2>新增自定义编程题（保存前自动实跑校验参考代码！）</h2>${btn('close',ic('close'),'icon','关闭')}</div>
  <div class="formCol">
  <div class="twoCol"><label>标题<input id="apTitle" placeholder="例如：计算对数收益序列"></label><label>函数参数名<input id="apParams" placeholder="prices"></label></div>
  <div class="twoCol"><label>标签<input id="apTag" value="自建量化题"></label><label>难度<select id="apLvl"><option>简单</option><option selected>中等</option><option>困难</option></select></label></div>
  <label>题目描述<textarea id="apPrompt" class="smEdit" placeholder="给定正价格列表 prices，返回相邻对数收益 ln(p_t/p_{t-1}) 列表。"></textarea></label>
  <label>提示（可选）<input id="apHint" placeholder="import math，注意从下标 1 开始"></label>
  <label>参考代码（须定义 solve）<textarea id="apSol" class="medEdit codeFont">def solve(prices):\n    import math\n    return [math.log(prices[i] / prices[i-1]) for i in range(1, len(prices))]</textarea></label>
  <label>测试用例 JSON（至少 2 组）<textarea id="apTests" class="smEdit codeFont">[{"args": [[100, 100]], "answer": [0.0]}, {"args": [[1, 2.718281828]], "answer": [1.0]}]</textarea></label>
  <div id="apErr" class="orange"></div>
  <div class="actions">${btn('submitAddP','实跑校验并永久保存','primary')}</div></div>`;
  $('#modal').showModal();
}

function pickOne(arr){return arr[Math.floor(Math.random()*arr.length)]}
function drawMock(){
  const quantCodes=data.problems.filter(x=>x.id>=31);
  const math48=data.manual48.filter(x=>x.section==='数学笔试');
  const stat48=data.manual48.filter(x=>x.section==='统计面试');
  const projQs=data.questions.filter(x=>x.group==='项目深挖');
  st.mock={
    createdAt:new Date().toLocaleString('zh-CN'),
    picks:[
      {role:'手撕量化代码（8 分钟）',m:'code',id:pickOne(quantCodes).id,score:null},
      {role:'数学/概率笔试（6 分钟）',m:'manual',id:pickOne(math48).id,score:null},
      {role:'统计推断/回归（6 分钟）',m:'manual',id:pickOne(stat48).id,score:null},
      {role:'项目深挖与防坑（5 分钟）',m:'talk',id:pickOne(projQs).id,score:null},
    ]
  };
  mockLeft=1500;stopMockTimer();save();mockView();
}
function stopMockTimer(){if(mockTimer){clearInterval(mockTimer);mockTimer=null}}
function mockView(){
  if(!st.mock)drawMock();
  $('#rail').innerHTML=`<div class="reviewSide"><b>模拟面试组卷</b><p class="muted" style="padding:0 12px">按真实量化研究实习初面节奏组合：1 道量化代码 + 1 道概率 + 1 道统计 + 1 道项目深挖。</p><hr>${btn('newMock',ic('dice',16)+'重新抽一套试卷','primary')}${btn('mockToggle',mockTimer?'暂停 25 分钟倒计时':'开始 25 分钟倒计时','sub')}${btn('mockReset','重置倒计时','sub')}</div>`;
  const totalScore=st.mock.picks.reduce((s,x)=>s+(x.score??0),0);
  const scored=st.mock.picks.filter(x=>x.score!==null).length;
  const rows=st.mock.picks.map((pk,idx)=>{
    const item=items(pk.m).find(x=>x.id===pk.id)||items(pk.m)[0];
    return `<div class="mockCard"><div class="split"><div><small>${esc(pk.role)}</small><h3>${fmtMath(item.title)} ${item.greenbook?'<span class="gbBadge">绿皮书原题</span>':item.qre?'<span class="qreBadge">研工面试精选</span>':''}</h3><span class="muted">${pk.m==='manual'?esc(item.num+' · '+item.companies.join(' / ')):pk.m==='code'?esc(item.no+' · '+item.tag):'项目模拟题'}</span></div><a class="primary" href="${active(pk.m,item.id)}">去作答 →</a></div>
    <div class="mockScore"><span>本题自评：</span>${[[0,'0 分（卡壳）'],[1,'1 分（会讲概念）'],[2,'2 分（能手算/手写）']].map(([v,lbl])=>btn('mscore:'+idx+'-'+v,lbl,pk.score===v?'primary':'sub')).join('')}</div></div>`;
  }).join('');
  const verdict=scored<4?'完成全部 4 题并自评后，这里会给出投递准备度建议。':totalScore>=7?'准备度高！建议立即投递目标私募量化研究实习。':totalScore>=4?'基础过关，针对 0/1 分题再刷 1 轮，同时边投递边复盘。':'先回到「填空脚手架」与「手册」补弱项，明天再抽一套重测。';
  $('#work').innerHTML=`<article class="card revision"><div class="split"><div><h1>25 分钟模拟面试</h1><p class="muted">生成时间：${esc(st.mock.createdAt)} · 全程关闭 AI 独立作答</p></div><div class="mockClock" id="mockClock">${pad(Math.floor(mockLeft/60))}:${pad(mockLeft%60)}</div></div>
  <div class="mockSummary"><b>当前总分：${totalScore} / 8</b><span>${esc(verdict)}</span></div>${rows}</article>`;
}
function buildReviewCharts(){
  const secs=[
    {k:'manual',label:'笔面试题库',items:items('manual'),color:'#4318ff'},
    {k:'code',label:'量化编程',items:items('code'),color:'#059669'},
    {k:'talk',label:'扩展口述',items:items('talk'),color:'#0284c7'},
  ];
  let totAll=0,totDone=0,totWrong=0;
  const stats=secs.map(s=>{
    const d=s.items.filter(a=>st.done[idFor(s.k,a.id)]).length;
    const w=s.items.filter(a=>!st.done[idFor(s.k,a.id)]&&st.wrong[idFor(s.k,a.id)]).length;
    totAll+=s.items.length;totDone+=d;totWrong+=w;
    return {...s,done:d,wrong:w,total:s.items.length,pct:Math.round(d/Math.max(1,s.items.length)*100)};
  });
  const todo=Math.max(0,totAll-totDone-totWrong);
  const donePct=Math.round(totDone/Math.max(1,totAll)*100);
  const W=360,H=146,L=14,R=14,T=20,B=24,ch=H-T-B,step=(W-L-R)/3,bw=32;
  const barsSvg=`<svg class="hzSvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="题库三大板块完成率柱状图">${stats.map((s,i)=>{
    const x=L+step*i+(step-bw)/2,h=s.pct>0?Math.max(8,(s.pct/100)*ch):5,y=T+ch-h;
    return `<g><title>${s.label}：${s.done}/${s.total} (${s.pct}%)</title>
      <rect x="${x.toFixed(1)}" y="${T}" width="${bw}" height="${ch}" rx="8" fill="#f4f7fe"/>
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="8" fill="${s.pct>0?s.color:'#dbe4f5'}"/>
      <text x="${(x+bw/2).toFixed(1)}" y="${Math.max(12,y-5).toFixed(1)}" text-anchor="middle" font-size="11" fill="#1b2559" font-weight="700">${s.done}/${s.total}</text>
      <text x="${(x+bw/2).toFixed(1)}" y="${T+ch+16}" text-anchor="middle" font-size="11" fill="#64748b" font-weight="600">${s.label}</text>
    </g>`;
  }).join('')}</svg>`;
  const cx=64,cy=64,r=50,tot=Math.max(1,totAll);
  const parts=[{v:totDone,c:'#4318ff',l:'已掌握'},{v:totWrong,c:'#f59e0b',l:'待复习'},{v:todo,c:'#eff4fb',l:'未开始'}].filter(p=>p.v>0);
  let ang=-Math.PI/2;
  const pieSvg=`<svg width="128" height="128" viewBox="0 0 128 128" role="img" aria-label="题库状态占比饼图">${parts.length===1?`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${parts[0].c}" stroke="#fff" stroke-width="2"><title>${parts[0].l}：${parts[0].v}</title></circle>`:parts.map(p=>{const f=p.v/tot,end=ang+f*Math.PI*2,x1=cx+r*Math.cos(ang),y1=cy+r*Math.sin(ang),x2=cx+r*Math.cos(end),y2=cy+r*Math.sin(end);ang=end;return `<path d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${f>0.5?1:0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${p.c}" stroke="#fff" stroke-width="2"><title>${p.l}：${p.v} (${Math.round(f*100)}%)</title></path>`}).join('')}</svg>`;
  return `<div class="hzRevGrid">
    <div class="hzRevCard"><b>三大板块掌握柱状图</b><small>实时统计手册/绿皮书/研工 · 编程 · 口述进度</small>${barsSvg}</div>
    <div class="hzRevCard hzRevPie"><b>题库完成 / 待复习 / 未开始</b><div class="hzRevPieRow">${pieSvg}<div class="hzRevStats"><div><i style="background:#4318ff"></i>已掌握 <b>${totDone}</b>（${donePct}%）</div><div><i style="background:#f59e0b"></i>待复习 <b>${totWrong}</b></div><div><i style="background:#dce5f5"></i>未开始 <b>${todo}</b></div></div></div></div>
  </div>`;
}
function reviewView(){
  const dueCount=[...items('code'),...items('manual'),...items('talk')].filter(a=>isDue(idFor(a.num?'manual':a.params?'code':'talk',a.id))).length;
  $('#rail').innerHTML=`<div class="reviewSide"><b>练习记录与间隔复习</b>${[
    ['due','今日到期复习',dueCount],
    ['wrong','待复习',Object.values(st.wrong).filter(Boolean).length],
    ['star','我的收藏',Object.values(st.star).filter(Boolean).length],
    ['note','学习笔记',Object.values(st.note).filter(s=>s&&s.trim()).length],
    ['done','已通过与掌握',Object.values(st.done).filter(Boolean).length]
  ].map(([k,v,cnt])=>btn('review:'+k,v+'<span>'+cnt+'</span>',review===k?'chosen':'')).join('')}<hr>${btn('backup',ic('save',16)+'导出学习备份')}${btn('import',ic('reset',16)+'恢复学习备份')}</div>`;
  const title={due:'今日到期复习（间隔重复）',wrong:'待复习',star:'我的收藏',note:'学习笔记',done:'已通过与掌握'}[review];
  const rows=['manual','code','talk'].map(m=>items(m).filter(a=>{
    const k=idFor(m,a.id);
    if(review==='due')return isDue(k);
    if(review==='note')return !!(st.note[k]&&st.note[k].trim());
    return !!st[review][k];
  }).map(a=>{
    const k=idFor(m,a.id);
    const label=m==='manual'?(a.greenbook?'绿皮书 '+a.num:a.qre?'研工 '+a.num:'手册 '+a.num):m==='code'?'编程 '+a.no:'问答 '+pad(a.id);
    const scoreTag=st.score[k]!==undefined?` · ${st.score[k]}分`:'';
    return `<a class="reviewrow" href="${active(m,a.id)}">${dots(a,m)}<div><small>${esc(label)}　/　${esc(groupOf(m,a))}${scoreTag}${st.due[k]?' · 下次 '+esc(st.due[k]):''}</small><b>${fmtMath(a.title)} ${a.greenbook?'<span class="gbMini">绿皮书原题</span>':a.qre?'<span class="qreMini">研工精选</span>':''}</b>${st.note[k]?'<p>'+esc(st.note[k])+'</p>':''}</div>${ic('next')}</a>`;
  }).join('')).join('');
  $('#work').innerHTML=`<article class="card revision"><div class="split"><h1>${title}</h1>${btn('help',ic('help',17)+'使用与备份','sub')}</div><p>0 分排期明天复习，1 分排期 3 天后，2 分/全部用例通过排期 7 天后。</p>${buildReviewCharts()}${rows||`<div class="empty">${ic('list',36)}<b>这里暂时没有记录</b><span>先从「手册」抽一道真题，或去「编程」做 Q7–Q18 量化实操题。</span><div class="linksRow"><a class="primary" href="#manual/1">刷手册真题 ${ic('send',16)}</a><a class="sub" href="#code/37">练量化编程 Q7</a></div></div>`}</article>`;
}
function seconds(){return (st.sec[key]||0)+(started?Math.floor((Date.now()-started)/1000):0)}
function tick(){const el=$('#clockText');if(!el)return;let s=seconds();el.textContent=pad(Math.floor(s/60))+':'+pad(s%60);el.closest('button').classList.toggle('running',!!started)}
function stopClock(){if(started){st.sec[key]=seconds();started=0;save();tick()}}
function route(){
  stopClock();stopMockTimer();if(editor){editor.destroy();editor=null}
  const [m,i]=location.hash.slice(1).split('/');
  const next=['talk','manual','review','mock','code','docs'].includes(m)?m:'manual';
  if(next!==mode){query='';filter='all';opens.clear();hintShown=0}
  mode=next;tab=0;caseId=0;res=null;hintShown=0;
  document.body.className=mode==='manual'?'talk manual':mode;
  if(mode==='review'){key='';head();reviewView();return}
  if(mode==='mock'){key='';head();mockView();return}
  if(mode==='docs'){key='';head();docsView();return}
  p=items(mode).find(x=>x.id===Number(i))||items(mode).find(x=>x.id===(st.last[mode]||1))||items(mode)[0];
  key=idFor(mode,p.id);st.last[mode]=p.id;save();head();
  opens.add(groupNames(mode).indexOf(groupOf(mode,p)));rail();
  if(mode==='code')codeView();else if(mode==='manual')manualView();else talkView();
  tick();
  const row=$('.qrow.current');if(row)row.scrollIntoView({block:'nearest'});window.scrollTo(0,0);
}
function backup(){
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:2,state:st},null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='日序笔面试备份-'+todayISO()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
function help(){
  $('#modal').className='';
  $('#modal').innerHTML=`<div class="split"><h2>云端笔面试练习室</h2>${btn('close',ic('close'),'icon','关闭')}</div>
  <h3>浏览器直接判题 + 跨设备同步</h3><p>纯 Python 题库（含新增 <b>Q7–Q18 量化高频题</b>）由浏览器端 <b>Pyodide WebAssembly</b> 实时运行 6 组测试用例并给出中文报错诊断（<code>pandas</code> Q1/Q4 会按需加载 pandas）。</p>
  <p>自建面试题/编程题、打卡与复习排期可通过顶部 <a href="../sync.html"><b>「同步」</b></a> 同步到你的 GitHub <b>私密 Gist</b>，与本机 <code>8797</code> JSON 备份完全互通。</p>
  <div class="actions">${btn('backup','导出备份','primary')}${btn('import','恢复备份','sub')}${data.hasPdf?btn('openPdf:1','站内打开 64 页手册','sub'):''}</div>`;
  $('#modal').showModal();
}
$('#upload').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    if(f.size>8000000)throw Error();
    const parsed=JSON.parse(await f.text());
    const s=parsed.state;
    if(![1,2].includes(parsed.version)||!s)throw Error();
    const merged=Object.assign(empty(),s);
    merged.last=Object.assign({code:37,manual:1,talk:1},s.last||{});
    if(confirm('用这份备份替换当前进度、笔记和草稿？（兼容旧版 v1）')){stopClock();localStorage.setItem(storage,JSON.stringify(merged));st=merged;$('#modal').close();route();toast('已恢复学习记录')}
  }catch{alert('无法恢复。请检查备份格式。')}
};
document.addEventListener('click',async e=>{
  const a=e.target.closest('[data-act]');if(e.target.closest('.qrow'))document.body.classList.remove('show-menu');if(!a)return;
  const raw=a.dataset.act,colon=raw.indexOf(':'),op=colon<0?raw:raw.slice(0,colon),v=colon<0?'':raw.slice(colon+1),i=Number(v);
  switch(op){
  case 'menu':document.body.classList.toggle('show-menu');break;
  case 'group':if(query||filter!=='all'||(mode==='manual'&&companyFilter!=='ALL')){query='';filter='all';companyFilter='ALL';opens=new Set([i]);rail()}else{opens.has(i)?opens.delete(i):opens.add(i);groupList()}break;
  case 'filter':filter=v;rail();break;
  case 'star':st.star[key]=!st.star[key];save();$('#stars').innerHTML=starBtn();groupList();break;
  case 'tab':tab=i;problemText();break;
  case 'cmode':codeMode=v;codeView();break;
  case 'nextHint':hintShown++;problemText();break;
  case 'copyAi':copyText(aiPromptFor(mode==='code'?'code':'talk',p.title,mode==='code'?(editor?.getValue()||''):(st.note[key]||'')),'已复制防剧透 AI 提问模板');break;
  case 'case':caseId=i;consoleView();break;
  case 'try':case 'all':run(op);break;
  case 'clock':if(started)stopClock();else{started=Date.now();tick()}break;
  case 'clockReset':started=0;st.sec[key]=0;save();tick();break;
  case 'resetCode':if(confirm('恢复当前模式的初始代码？')){const base=codeMode==='scaffold'?(p.scaffold||p.starter):p.starter;editor.setValue(base,-1)}break;
  case 'copy':copyText(p.solution,'已复制参考代码');break;
  case 'show':stopClock();$('#answer').hidden=false;a.hidden=true;break;
  case 'openPdf':openPdfModal(i||1);break;
  case 'jumpPdf':pdfPageNow=i||1;if($('#manualFrame'))$('#manualFrame').src='./guide.pdf#page='+pdfPageNow;break;
  case 'refreshLib':await refreshLib();renderDocsLib();toast('已重新扫描（'+libItems.length+' 份）');break;
  case 'viewFile':await openFileModal(decodeURIComponent(v));break;
  case 'saveDisk':toast('云端只读原文件，请在本地 8797 编辑后同步。');break;
  case 'delFile':toast('云端只读原文件，请在本地删除后同步。');break;
  case 'openNewDoc':openNewDocModal();break;
  case 'createDoc':{
    const t=($('#ndTitle').value.trim()||'面经复盘').replace(/[\\/:*?"<>|]/g,'_');
    const fname=t.endsWith('.md')?t:t+'.md';
    window.QuantSync?.downloadText(fname,$('#ndBody').value);
    $('#modal').close();toast('已下载 '+fname+'（放入本地新增资料/后运行同步脚本即可收录）');break;
  }
  case 'openAddQ':openAddQModal();break;
  case 'submitAddQ':{
    const title=$('#aqTitle').value.trim(),prompt=$('#aqPrompt').value.trim(),answer=$('#aqAns').value.trim();
    if(!title||!prompt||!answer){toast('标题、题干和参考回答不能为空');break}
    const existing=loadArr(customQKey);
    const newId=Math.max(...data.manual48.map(m=>m.id),48)+1;
    const item={
      id:newId,num:'U'+(existing.length+1),label:'custom_'+newId,
      section:$('#aqSec').value==='数学笔试'?'数学笔试':'统计面试',
      chapter:9,chapterName:'云端自建面经',title,
      companies:$('#aqCo').value.split(/[,，/、;；]+/).map(s=>s.trim()).filter(Boolean).length?$('#aqCo').value.split(/[,，/、;；]+/).map(s=>s.trim()).filter(Boolean):['自建面经'],
      source:'云端自建补充',sourceUrl:'',topic:$('#aqTopic').value.trim()||'自定义考点',
      prompt,answerKind:'参考回答',answer,
      steps:$('#aqSteps').value.split('\n').map(s=>s.trim()).filter(Boolean).length?$('#aqSteps').value.split('\n').map(s=>s.trim()).filter(Boolean):['明确假设与定义','写出推导或反例','给出结论'],
      printedPage:0,pdfPage:0,custom:true
    };
    existing.push(item);saveArr(customQKey,existing);data.manual48.push(item);
    $('#modal').close();toast('已新增 '+item.num+'（可在「同步」推送到 GitHub）');location.hash='#manual/'+item.id;break;
  }
  case 'openAddP':openAddPModal();break;
  case 'submitAddP':{
    const title=$('#apTitle').value.trim(),params=$('#apParams').value.trim(),prompt=$('#apPrompt').value.trim(),sol=$('#apSol').value.trim();
    let tests;
    try{tests=JSON.parse($('#apTests').value);if(!Array.isArray(tests)||tests.length<2)throw Error('至少需要 2 组测试用例')}catch(err){$('#apErr').textContent='测试用例 JSON 格式错误：'+err.message;break}
    $('#apErr').textContent='正在用浏览器 Python 校验参考代码…';
    const check=await window.QuantPy.runJudge({src:sol,no:'CUSTOM',tests});
    if(check.error||!check.rows?.every(r=>r.ok)){$('#apErr').textContent='参考代码未通过全部用例：'+(check.error||check.diagnosis||'结果不匹配');break}
    const existing=loadArr(customPKey);
    const newId=Math.max(...data.problems.map(x=>x.id),48)+1;
    const item={
      id:newId,no:'U'+(existing.length+1),title,tag:$('#apTag').value.trim()||'自建题目',group:'新增自定义题',
      level:$('#apLvl').value,params,link:'',prompt,hint:$('#apHint').value.trim()||'先写最小样例手算。',
      hints:[$('#apHint').value.trim()||'先写最小样例手算。','检查空值与边界输入。'],
      why:'自定义补充题目',complexity:'按需分析',caution:'注意 return 与边界值。',trace:'手算第一组样例。',
      scaffold:'def solve('+params+'):\n    # TODO\n    return ___\n',
      starter:'def solve('+params+'):\n    # 用 return 返回结果\n    pass\n',
      solution:sol,tests,manualRef:[],page:0,legacyPage:0,custom:true
    };
    existing.push(item);saveArr(customPKey,existing);data.problems.push(item);
    $('#modal').close();toast('校验通过并已新增 '+item.no+'！');location.hash='#code/'+item.id;break;
  }
  case 'score':{
    st.score[key]=i;st.due[key]=addDaysISO(i===0?1:i===1?3:7);
    if(i===2){st.done[key]=true;delete st.wrong[key]}else{st.wrong[key]=true;delete st.done[key]}
    save();rail();toast(i===0?'已记 0 分，排期明天复习':i===1?'已记 1 分，排期 3 天后复习':'已记 2 分，排期 7 天后复检');
    if(mode==='manual')manualView();else talkView();break;
  }
  case 'done':case 'wrong':
    stopClock();st[op][key]=!st[op][key];delete st[op==='done'?'wrong':'done'][key];
    if(st[op][key]){st.due[key]=addDaysISO(op==='done'?7:1);st.score[key]=op==='done'?2:0}
    save();rail();for(let k of ['done','wrong'])$('[data-act="'+k+'"]').className=st[k][key]?'primary':'sub';
    toast(st[op][key]?(op==='done'?'已标记为掌握（7天后复检）':'已加入待复习（明天再看）'):'已取消标记');break;
  case 'random':{const arr=items(mode).filter(x=>x.id!==p.id);location.hash=active(mode,pickOne(arr).id);break}
  case 'review':review=v;reviewView();document.body.classList.remove('show-menu');break;
  case 'newMock':drawMock();break;
  case 'mockToggle':
    if(mockTimer){stopMockTimer();mockView()}
    else{mockTimer=setInterval(()=>{if(mockLeft>0){mockLeft--;const el=$('#mockClock');if(el)el.textContent=pad(Math.floor(mockLeft/60))+':'+pad(mockLeft%60)}else{stopMockTimer();toast('25 分钟已到！请给自己打 0/1/2 分并复盘。')}},1000);mockView()}
    break;
  case 'mockReset':stopMockTimer();mockLeft=1500;mockView();break;
  case 'mscore':{const [idx,sc]=v.split('-').map(Number);st.mock.picks[idx].score=sc;save();mockView();break}
  case 'help':help();break;
  case 'close':$('#modal').close();break;
  case 'backup':backup();break;
  case 'import':$('#upload').click();break;
  }
});
window.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('show-menu')});
window.addEventListener('pagehide',stopClock);setInterval(tick,500);
fetch('./data/start.json').then(r=>r.json()).then(d=>{
  d.manual48=[...(d.manual48||[]),...loadArr(customQKey)];
  d.problems=[...(d.problems||[]),...loadArr(customPKey)];
  data=d;
  for(const x of data.problems){
    const c=x.tests[0];
    x.starter='def solve('+x.params+'):\n    # 用 return 返回结果\n    pass\n\n\n# 示例调用\n# solve('+c.args.map(fmt).join(', ')+')\n# 预期返回 '+fmt(c.answer)+'\n';
  }
  try{
    const raw=JSON.parse(localStorage.getItem(storage)||'null');
    if(raw){st=Object.assign(empty(),raw);st.last=Object.assign({code:37,manual:1,talk:1},raw.last||{})}
  }catch{toast('未能读取本地记录')}
  window.addEventListener('hashchange',route);route();
}).catch(e=>{$('#work').innerHTML='<div class="loading">未能载入云端题库，请确认通过 HTTP / GitHub Pages 打开。</div>';console.error(e)});
