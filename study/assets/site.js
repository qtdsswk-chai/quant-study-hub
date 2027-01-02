'use strict';
const $=s=>document.querySelector(s), main=$('#main'), rail=$('#rail');
const paths={
 book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14',
 lab:'M9 3h6M10 3v6L4 18q-1.5 3 2 3h12q3.5 0 2-3l-6-9V3M7 14h10',
 folder:'M2 7V5q0-2 2-2h5l3 3h8q2 0 2 2v10q0 2-2 2H4q-2 0-2-2ZM2 10h20',
 notes:'M19 13v6q0 2-2 2H5q-2 0-2-2V6q0-2 2-2h7M9 15l1-4L19 2l3 3-9 9Z',
 right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',down:'m6 9 6 6 6-6',
 check:'m5 12 4 4L19 6',done:'M21 12a9 9 0 1 1-9-9q2 0 4 1m-8 7 4 4 9-10',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9.3 9a2.8 2.8 0 1 1 4.4 2.3Q12 12.4 12 14m0 3h.01',
 file:'M14 2H6a2 2 0 0 0-2 2v16q0 2 2 2h12q2 0 2-2V8Zm0 0v6h6M8 12h8M8 16h6',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3.5 2',
 code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',menu:'M3 5h18M3 12h18M3 19h18',
 play:'M6 4q0-1 1-.5l13 8q1 .5 0 1l-13 8q-1 .5-1-.5Z',copy:'M10 9h9q2 0 2 2v9q0 2-2 2h-9q-2-2-2-2v-9q0-2 2-2ZM15 6V4q0-2-2-2H5Q3 2 3 4v10q0 2 2 2',
 undo:'M3 10a9 9 0 1 1 2 8M3 4v6h6',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 terminal:'m4 5 6 6-6 6m9 1h7',clean:'M3 6h18M6 6l1 13q0 2 2 2h6q2 0 2-2l1-13M9 6V3h6v3M10 10v7m4-7v7',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',link:'M14 3h7v7m-1-6L10 14m0-9H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-5',
 bulb:'M9 18h6m-5 3h4M9 15c0-3-4-3-4-7a7 7 0 0 1 14 0c0 4-4 4-4 7Z',
 chart:'M3 3v18h18M6 15l5-6 4 3 6-8',layers:'m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 plus:'M12 4v16M4 12h16',arrow:'M4 12h16m-6-6 6 6-6 6',save:'m5 12 4 4L19 6',
 target:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-4a6 6 0 1 0 0-12 6 6 0 0 0 0 12zm0-4a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
 zap:'M13 2 3 14h7l-1 8 10-12h-7l1-8z',
 upload:'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
 refresh:'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M3 21v-5h5M21 3v5h-5',
 trash:'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6'
};
function ic(k,n=18){return `<svg class="ico" aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const fmt=s=>fmtMath(s);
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
      out+=`\\${cmd}{${num}}{${den}}`;
      i=g2[1];
      continue;
     }
    }
   }
   if(i+1<n){out+=tex.slice(i,i+2);i+=2;continue}
  }
  if(tex[i]==='^'||tex[i]==='_'){
   out+=tex[i];
   let j=i+1;
   while(j<n&&tex[j]===' '){out+=tex[j];j++}
   if(j<n&&tex[j]==='{'){
    const g=findBracedGroup(tex,j);
    if(g){out+=`{${enforceFracs(g[0],display,fracDepth,scriptDepth+1)}}`;i=g[1];continue}
   }
   i=j;
   continue;
  }
  out+=tex[i++];
 }
 return out;
}
function renderKatex(tex,display=false){
 const norm=enforceFracs(enforceLimits(tex.trim()),display);
 if(window.katex&&typeof window.katex.renderToString==='function'){
  try{return window.katex.renderToString(norm,{displayMode:display,throwOnError:false,strict:'ignore'})}catch{}
 }
 return `<span class="mathFallback">${esc(norm)}</span>`;
}
function fmtMath(s){
 const raw=String(s??'');
 const slots=[];
 const stash=html=>{const k=`\u0000T${slots.length}\u0000`;slots.push(html);return k};
 // 先提取代码块与 LaTeX 公式为占位符，避免 **...** 跨越 $...$ 或 `...` 时加粗失效！
 let work=raw.replace(/(`[^`]+`|«[^»]+»)/g,m=>stash(`<code>${esc(m.slice(1,-1))}</code>`));
 work=work.replace(/\$\$([\s\S]+?)\$\$/g,(_,tex)=>stash(renderKatex(tex,true)));
 work=work.replace(/(?<!\\)\$((?:\\\$|[^\$\n])+?)(?<!\\)\$/g,(_,tex)=>stash(renderKatex(tex,false)));
 work=work.replace(/\\\$/g,'$');
 work=esc(work);
 work=work.replace(/\*\*([\s\S]+?)\*\*/g,'<strong>$1</strong>');
 work=work.replace(/(?<!\*)\*(?!\s)([^*\n]+?)(?<!\s)\*(?!\*)/g,'<em>$1</em>');
 return work.replace(/\u0000T(\d+)\u0000/g,(_,i)=>slots[+i]??'');
}
function fmtRichMath(s){
 const raw=String(s??'');
 const lines=raw.split('\n');
 let html='',inList=false,inDisplay=false,dispBuf=[];
 const closeList=()=>{if(inList){html+='</ul>';inList=false}};
 for(let i=0;i<lines.length;i++){
  const line=lines[i];
  const t=line.trim();
  if(inDisplay){
   dispBuf.push(line);
   if(t.includes('$$')){closeList();html+=fmtMath(dispBuf.join('\n'));dispBuf=[];inDisplay=false}
   continue;
  }
  const ddCount=(line.match(/\$\$/g)||[]).length;
  if(ddCount===1){closeList();dispBuf=[line];inDisplay=true;continue}
  const bullet=line.match(/^\s*[-•]\s+(.*)$/);
  if(bullet){
   if(!inList){html+='<ul class="knowBulletList">';inList=true}
   html+=`<li>${fmtMath(bullet[1])}</li>`;
   continue;
  }
  closeList();
  if(!t){if(html&&!html.endsWith('<br>')&&!html.endsWith('</ul>'))html+='<br>';continue}
  if(html&&!html.endsWith('</ul>')&&!html.endsWith('<br>'))html+='<br>';
  html+=fmtMath(line);
 }
 if(inDisplay)html+=fmtMath(dispBuf.join('\n'));
 closeList();
 return html;
}
function renderFormulaBlock(it){
 const raw=String(it.formula||'').trim();
 if(!raw)return '';
 if(it.formulaKind==='code')return `<div class="knowFormula knowCode"><code>${esc(raw)}</code></div>`;
 const tex=(raw.startsWith('$$')&&raw.endsWith('$$'))?raw.slice(2,-2).trim():raw;
 return `<div class="knowFormula knowLatex">${renderKatex(tex,true)}</div>`;
}
function renderTexBox(tex){
 const raw=String(tex||'').trim();
 const inner=(raw.startsWith('$$')&&raw.endsWith('$$'))?raw.slice(2,-2).trim():raw;
 return `<div class="knowFormula knowLatex knowSubFormula">${renderKatex(inner,true)}</div>`;
}
window.addEventListener('katex-ready',()=>{if(view==='knowledge')renderKnowledge()});
const btn=(a,k,title,extra='')=>`<button class="iconBtn" data-act="${a}" title="${title}" aria-label="${title}" ${extra}>${ic(k,17)}</button>`;
const pad=n=>String(n).padStart(2,'0');
const fileURL=p=>'./files/'+p.split('/').map(encodeURIComponent).join('/');
const fileName=p=>p.split('/').pop();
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
  const outs=(c.outputs||[]).map(o=>{
   if(o.output_type==='stream')return Array.isArray(o.text)?o.text.join(''):String(o.text||'');
   if((o.output_type==='execute_result'||o.output_type==='display_data')&&o.data?.['text/plain'])return Array.isArray(o.data['text/plain'])?o.data['text/plain'].join(''):String(o.data['text/plain']);
   if(o.output_type==='error')return (o.ename||'Error')+': '+(o.evalue||'');
   return '';
  }).filter(Boolean);
  return {idx,type:c.cell_type||'code',source:src,output:outs.join('\n').slice(0,4000),count:c.execution_count};
 });
}
const customDrillsKey='rixu.custom.drills.v1';
function loadCustomDrills(){try{const a=JSON.parse(localStorage.getItem(customDrillsKey)||'[]');return Array.isArray(a)?a:[]}catch{return []}}
function saveCustomDrills(a){try{localStorage.setItem(customDrillsKey,JSON.stringify(a));window.QuantSync?.touchLocal()}catch{}}
const fmtSize=b=>b>=1048576?(b/1048576).toFixed(1)+' MB':b>=1024?Math.round(b/1024)+' KB':b+' B';
const weekNames=['Python 编程基础','行情数据与回测','模拟交易与撮合','账户核算与评估','公开策略复现','交易成本与基准','稳健性检验','研究报告与面试'];
const priorityInfo={core:['核心必修','pCore'],recommended:['建议完成','pRec'],optional:['选做延伸','pOpt']};
const tabs=[
 ['today','target','今日总览'],
 ['learn','book','课程学习'],
 ['drills','zap','戒AI微练'],
 ['knowledge','layers','知识点汇总'],
 ['lab','lab','项目实验室'],
 ['library','folder','资料库'],
 ['notes','notes','我的笔记']
];
const storageKey='rixu.course.v1';
const defaultStore=()=>({day:1,done:[],notes:{},drafts:{},docs:{},parts:{},runs:{},track:'sprint4',careerDone:[],apps:[],drillsDone:[],drillDrafts:{},drillMode:'skeleton',onlyCore:false,knowDone:[],knowNotes:{}});
let store=defaultStore();
try{const raw=JSON.parse(localStorage.getItem(storageKey)||'null');if(raw)store=Object.assign(defaultStore(),raw)}catch{}
let C,day,lesson,part,view,mode,cell,editor,currentKey,initial,weekOpen,toastTimer,review=false,busy=false,outputs={},refId=0,libraryTab=0,docsKey,runJob=-1;
let drillId='d1',drillEditor=null,drillKey=null,drillInitial='',drillOut={};
let libItems=[],libGroupFilter='ALL',libExtFilter='ALL',libQuery='',showSimInline=false,nbState=null;
let knowCat='ALL',knowItem='',knowQuery='';

function notify(s){const box=$('#toast');box.innerText=s;box.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.hidden=true,3000)}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(store));window.QuantSync?.touchLocal()}catch{notify('保存空间不足，请先在“我的笔记”或“云端同步”导出备份。')}}
function dialog(title,inner,wide=false){
 $('#dialogTitle').textContent=title;$('#dialogBody').innerHTML=inner;$('#modal').classList.toggle('wide',wide);
 $('#modal').classList.toggle('ultra',wide);
 if(!$('#modal').open)$('#modal').showModal();$('#dialogBody').scrollTop=0;
}
function download(name,s){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function table(cols,rows){return `<div class="tableWrap"><table><thead><tr>${cols.map(c=>`<th>${fmt(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${fmt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function aiPrompt(title,code,err=''){
 return `我是统计专业研二学生，正在戒掉直接复制 AI 代码的习惯。\n当前任务：《${title}》\n我的代码：\n${code||'（贴上你的代码）'}\n${err?'\n报错信息：\n'+err+'\n':''}\n请不要直接给我完整答案，只做三件事：\n1. 用一个 3 行小例子说明哪里出了问题；\n2. 给一条能检验对错的 assert 语句；\n3. 提示我下一步该检查哪一个变量、索引或公式。`;
}
function header(){
 $('#nav').innerHTML=tabs.map(([id,k,name])=>`<a class="${view===id?'active':''}" href="#${id}">${ic(k,16)}${name}</a>`).join('');
 $('#menu').innerHTML=ic('menu',21);$('#help').innerHTML=ic('help',20);
 const pr=$('#practiceLink');
 if(!pr){
  const a=document.createElement('a');
  a.id='practiceLink';a.className='topSiteLink';a.href=C?.practiceSiteUrl||'../practice/';
  a.title='切换到笔面试练习室（云端版）';
  a.innerHTML=ic('code',14)+'<span>笔面试题库</span>';
  $('.topRight').prepend(a);
 }
}
function sidebar(){
 const done=store.done.length;
 const coreDays=C.days.map((d,i)=>[d,i+1]).filter(([d])=>d.priority==='core');
 const coreDone=coreDays.filter(([,n])=>store.done.includes(n)).length;
 rail.innerHTML=`<div class="progress"><div class="flex"><strong>核心必修</strong><span><b>${coreDone}</b> / ${coreDays.length}</span></div><progress value="${coreDone}" max="${coreDays.length}"></progress><div class="progSub">全部进度 ${done}/56 · 微练 ${store.drillsDone.length}/${(C.drills||[]).length}</div><label class="coreToggle"><input type="checkbox" id="onlyCore" ${store.onlyCore?'checked':''}>只看核心必修（减负）</label></div>
 <div class="dirTitle flex"><b>课程目录</b>${btn('search','search','搜索课程')}</div>
 <div class="outline">${weekNames.map((name,w)=>{
 const wDays=C.days.slice(w*7,w*7+7).map((d,i)=>[d,w*7+i+1]).filter(([d])=>!store.onlyCore||d.priority==='core');
 if(!wDays.length)return '';
 const complete=wDays.filter(([,n])=>store.done.includes(n)).length;
 return `<details ${weekOpen===w?'open':''} data-week="${w}"><summary><span class="wk">第 ${w+1} 周</span><span>${name}</span>${complete===wDays.length?ic('done',15):ic('down',15)}</summary><div class="dayList">${wDays.map(([d,n])=>{
 const ok=store.done.includes(n),sel=n===day&&!review;
 const dot=d.priority==='core'?'<em class="pDot pCore" title="核心必修"></em>':d.priority==='optional'?'<em class="pDot pOpt" title="选做延伸"></em>':'';
 return `<a href="#day/${n}" title="第 ${n} 天 · ${esc(d.title)}（${priorityInfo[d.priority]?.[0]||''}）" ${sel?'aria-current="page"':''}><span class="dayNo">${pad(n)}</span><span class="dayTitleWrap">${dot}${esc(d.title)}</span>${ok?ic('done',15):`<i class="${sel?'here':''}"></i>`}</a>`
 }).join('')}</div></details>`}).join('')}</div><button class="plan" data-act="plan">${ic('file',17)}八周学习计划 ${ic('right',15)}</button>`;
 $('#onlyCore').onchange=e=>{store.onlyCore=e.target.checked;save();sidebar()};
 rail.querySelectorAll('details').forEach(el=>el.ontoggle=()=>{
 if(el.open){weekOpen=+el.dataset.week;rail.querySelectorAll('details[open]').forEach(other=>{if(other!==el)other.open=false})}
 });
}
function go(n){location.hash='day/'+n}
function navigate(){
 const [where,num,sub]=location.hash.slice(1).split('/');
 if(where==='day'||where==='github'||where==='review')view='learn';
 else if(tabs.some(t=>t[0]===where))view=where;
 else view='today';
 if(view==='knowledge'){knowCat=num||'ALL';knowItem=sub||''}
 review=where==='review';
 day=['day','github'].includes(where)&&Number.isInteger(+num)&&+num>=1&&+num<=56?+num:store.day;
 if(review)day=42;
 lesson=C.days[day-1];weekOpen=Math.floor((day-1)/7);
 if(!review){store.day=day;save()}
 part=review?Math.min(5,Math.max(0,+num||0)):store.parts[day]||0;
 if(where==='github')part=lesson.parts.length-1;
 mode='read';document.body.classList.remove('drawer','full');document.body.classList.toggle('other',view!=='learn');
 if(editor){editor.destroy();editor=null}
 if(drillEditor){drillEditor.destroy();drillEditor=null}
 header();sidebar();main.innerHTML='';
 if(view==='today')renderToday();
 if(view==='learn')renderLearn();
 if(view==='drills')renderDrills();
 if(view==='knowledge')renderKnowledge();
 if(view==='lab')lab();
 if(view==='library')library();
 if(view==='notes')notes();
 document.title=(review?'六步复核':view==='learn'?'第 '+day+' 天 · '+lesson.title:tabs.find(t=>t[0]===view)[2])+' | 日序量化';
 window.scrollTo(0,0);
 const selected=rail.querySelector('[aria-current=page]');if(selected&&selected.getBoundingClientRect().bottom>window.innerHeight)selected.scrollIntoView({block:'nearest'});
}

function renderToday(){
 const tracks=C.tracks||[];
 const nextCore=C.days.findIndex((d,i)=>d.priority==='core'&&!store.done.includes(i+1))+1||store.day;
 const nextDrill=(C.drills||[]).find(d=>!store.drillsDone.includes(d.id))||(C.drills||[])[0];
 const career=C.careerChecklist||[];
 const cDone=store.careerDone.length;
 const coreTotal=C.days.filter(d=>d.priority==='core').length;
 const coreDone=C.days.filter((d,i)=>d.priority==='core'&&store.done.includes(i+1)).length;
 main.innerHTML=`<div class="widePage">
 <div class="todayHero"><div><div class="eyelabel">云端一站式量化学习中心 · 跨设备可访问</div><h1>先拿面试，再深挖细节</h1><p>已全量整合 <b>11 份 PDF 教材 · 13 本 Jupyter 笔记本（浏览器逐格运行）· 纯前端交互模拟交易 · 9 大实验脚本 · 简历工坊与 GitHub 跨设备同步</b>。纯 Python/NumPy/Pandas 代码直接用浏览器 Pyodide 运行！</p></div>
 <div class="heroStats"><div><b>${coreDone}/${coreTotal}</b><span>核心必修天</span></div><div><b>${store.drillsDone.length}/${(C.drills||[]).length}</b><span>戒AI微练</span></div><div><b>${cDone}/${career.length}</b><span>求职里程碑</span></div></div></div>

 <h2>今日三件事（建议每天 90 分钟）</h2>
 <div class="triGrid">
  <div class="triCard pane"><span class="triNum">01</span><small>主线课程 · ${priorityInfo[C.days[nextCore-1].priority][0]}</small><h3>第 ${nextCore} 天：${esc(C.days[nextCore-1].title)}</h3><p>${esc(C.days[nextCore-1].careerTag)}</p><a class="primary" href="#day/${nextCore}">进入今日课程 ${ic('arrow',15)}</a></div>
  <div class="triCard pane"><span class="triNum">02</span><small>戒 AI 编程（20 分钟 · 自动断言）</small><h3>${esc(nextDrill?.title||'已完成全部微练')}</h3><p>含 A 股印花税减半、缓冲带降换手与信息比率 IR（共 ${(C.drills||[]).length} 题）。</p><a class="primary" href="#drills">去写微练 ${ic('zap',15)}</a></div>
  <div class="triCard pane"><span class="triNum">03</span><small>全量资料 &amp; 笔面试 / 简历联动</small><h3>PDF / Notebook / 简历工坊</h3><p>全部教材 PDF、13 本笔记本和 A 股多因子手册站内直达，同步联动笔面试与简历模板编辑器。</p><div class="links" style="margin:0"><a class="plain" href="#library">打开资料库</a><a class="plain" href="../practice/">笔面试题库 ${ic('link',13)}</a><a class="plain" href="../resume/">简历工坊</a></div></div>
 </div>

 <h2>精华补充资料与网站操作手册（站内一键直达）</h2>
 <div class="chipBar" style="margin-bottom:20px">
  <a class="chip" href="#knowledge">${ic('layers',14)}知识点汇总（${(C.knowledge||[]).length} 大方向 / ${(C.knowledge||[]).reduce((s,d)=>s+(d.items||[]).length,0)} 章）</a>
  <a class="chip" href="#knowledge/stat-prob/k-sp-2">1.2 贝叶斯共轭证明</a>
  <a class="chip" href="#knowledge/stat-prob/k-sp-3">1.3 大数定律量化应用</a>
  <a class="chip" href="#knowledge/stat-prob/k-sp-7">1.7 概率分布速查</a>
  <a class="chip" href="#knowledge/factor-backtest/k-fb-6">5.6 A股因子全景图</a>
  ${previewButton('新增资料/笔记MD/00-网站操作手册.md',false,'网站操作手册（总指南）')}
  ${previewButton('新增资料/笔记MD/A股量化与中证500多因子实战手册.md',false,'A股制度与中证500多因子手册')}
  ${previewButton('新增资料/笔记本IPYNB/EP五股对齐与RankIC反例.ipynb',false,'EP五股对齐反例 Notebook')}
  ${previewButton('新增资料/笔记MD/量化项目实现与简历STAR指南.md',false,'项目实现与STAR答辩指南')}
  ${previewButton('统计研二一页简历与投递启动包.md',false,'一页简历与投递启动包')}
  ${previewButton('Github项目/复现工作流SOP与新实验向导.md',false,'6步复现 SOP')}
 </div>

 <h2>6 阶段完整量化实习路线（从 0 基础到拿面试）</h2>
 <div class="fileGroup pane">${table(['阶段','时间','核心动作（都在 8796 / 8797 内完成）','验收标准'],[
  ['1 · 启动简历','第 1 天','打开《一页简历启动包》先用统计课程课题写出 v0.1','导出一页 PDF（不憋大招！）'],
  ['2 · 戒AI编程','第 1 周','勾「只看核心必修」过完 D1–D14，按五步法通关微练 d1–d15','关掉 AI 通过 Rank IC / 回撤 / OLS / A股费用'],
  ['3 · A股制度','第 2 周初','精读《A股与中证500手册》+ 跑 EP 反例 Notebook + 8797 刷 A1–A8','讲清 T+1、印花税减半、PIT 与错行反转'],
  ['4 · 主副项目','第 2–3 周','实验室跑通 A 进阶（条件数/滚动）+ C（Rank IC/负控制）+ B 审计','把 A+C 写入简历 v0.5 / v1.0，保留不利结果'],
  ['5 · 笔面试冲刺','第 3–4 周','8797 刷手册 56 题 + 编程 Q7–Q18 + 每周 2 次 25min 模拟面试','模拟面试总分 ≥ 5/8，清空到期复习队列'],
  ['6 · 投递复盘','第 3 周起','发出首批 5–10 份简历，面试后把真题加进 8797 自定义题库','用真实 JD 反馈驱动补漏'],
 ])}</div>

 <h2>选择适合你的节奏（随时可切换）</h2>
 <div class="trackGrid">${tracks.map(t=>`<button class="trackCard pane ${store.track===t.id?'sel':''}" data-act="track" data-id="${t.id}"><strong>${esc(t.name)}</strong><p>${esc(t.desc)}</p><ul>${t.weeks.map(w=>`<li>${esc(w)}</li>`).join('')}</ul></button>`).join('')}</div>

 <h2>三大项目在简历里的真实定位</h2>
 <div class="tableWrap pane"><table><thead><tr><th>项目</th><th>建议定位</th><th>为什么适合统计研二</th><th>入口</th></tr></thead><tbody>
  <tr><td><b>A · PyPortfolioOpt</b><br><small>协方差收缩 + 滚动再平衡</small></td><td><span class="pBadge pCore">简历主项目 #1</span></td><td>直接发挥多元统计优势（Ledoit-Wolf 收缩、条件数、HHI、换手成本）。</td><td><a href="#lab">项目实验室 →</a></td></tr>
  <tr><td><b>C · 20 股截面因子</b><br><small>MAD 去极值 + Rank IC + 分层</small></td><td><span class="pBadge pCore">国内实习王牌 #2</span></td><td>零账号离线跑通国内私募最常考的截面因子研究闭环与负控制反例。</td><td><a href="#lab">项目实验室 →</a></td></tr>
  <tr><td><b>B · pairs-trading-research</b><br><small>双腿成本 + 协整误区审计</small></td><td><span class="pBadge pRec">审计副项目</span></td><td>展示抓开源代码 bug 的能力（费用基数、未来斜率、小样本警告）。</td><td><a href="#lab">项目实验室 →</a></td></tr>
  <tr><td><b>GOOG / 万科 A 双均线</b><br><small>第 1–8 周主课案例</small></td><td><span class="pBadge pOpt">练手工具</span></td><td>学会时间对齐、撮合与账本核对即可，不作为简历核心亮点。</td><td><a href="#day/13">去练手 →</a></td></tr>
 </tbody></table></div>

 <div class="flex"><h2>求职启动清单（第 1 周就开始写简历！）</h2>${previewButton('统计研二一页简历与投递启动包.md',false,'打开一页简历启动包')}</div>
 <div class="fileGroup pane">${career.map(it=>{
  const ok=store.careerDone.includes(it.id);
  return `<label class="checkRow ${ok?'ok':''}"><input type="checkbox" data-career="${esc(it.id)}" ${ok?'checked':''}><span class="wkBadge">W${it.week}</span><div><b>${esc(it.title)}</b><small>${esc(it.note)}</small></div></label>`;
 }).join('')}</div>

 <div class="flex"><h2>简易投递追踪表（随学习备份保存）</h2><button class="plain" data-act="addApp">${ic('plus',15)}新增投递记录</button></div>
 <div class="fileGroup pane">${store.apps.length?table(['公司 / 岗位','投递日','简历版本','状态 / 复盘','操作'],store.apps.map((a,i)=>[a.firm,a.date,a.ver,a.status,`__DEL_${i}__`])).replace(/__DEL_(\d+)__/g,(_,i)=>`<button class="inlineLink" data-act="delApp" data-n="${i}">删除</button>`):'<p class="noDraft">还没有投递记录。第 3–4 周就可以先投 5–10 家量化研究助理 / 数据分析 / 风控实习！</p>'}</div>
 </div>`;
 main.querySelectorAll('[data-career]').forEach(el=>el.onchange=()=>{
  const id=el.dataset.career;
  if(el.checked){if(!store.careerDone.includes(id))store.careerDone.push(id)}else store.careerDone=store.careerDone.filter(x=>x!==id);
  save();sidebar();el.closest('.checkRow').classList.toggle('ok',el.checked);
 });
}

function renderLearn(){
 const goal=review?'逐笔复核公开策略':lesson.title;
 const pInfo=priorityInfo[lesson.priority]||['',''];
 main.innerHTML=`<div class="lessonHero"><div class="eyebrow"><b>${review?'补充课':'DAY '+pad(day)}</b> <span>第 ${weekOpen+1} 周</span><i>/</i>${weekNames[weekOpen]} ${!review&&pInfo[0]?`<span class="pBadge ${pInfo[1]}">${pInfo[0]}</span>`:''}</div>
 <h1>${esc(goal)}</h1><div class="meta">${ic('clock',16)} ${lesson.priority==='optional'?'15–30 分钟（速览）':'45–75 分钟'} <i></i> ${ic('layers',16)} ${review?'6 个步骤':lesson.parts.length+' 个小节'}<i></i><button id="pdfLink" class="inlineMetaBtn">${ic('file',16)} 站内阅读教材 PDF</button>${!review&&lesson.careerTag?`<i></i><span class="careerHint">${esc(lesson.careerTag)}</span>`:''}</div></div>
 <div class="split"><section class="reader pane">
 <div id="readNav"></div><div id="article"></div><div id="pageControls"></div>
 </section><section class="workbench"><div class="codePanel">
 <div class="editorHead"><span class="pyMark" aria-hidden="true"><i></i><i></i></span><strong>Python</strong><span class="divider"></span><select id="cellChoice" aria-label="选择代码示例"></select><span class="grow"></span>
 ${btn('copy','copy','复制代码')}${btn('reset','undo','还原当前示例')}${btn('expand','expand','切换专注模式')}</div>
 <div id="setupStrip" class="setupStrip"></div>
 <div id="editor" aria-label="Python 代码编辑器"></div>
 <div class="runBar"><span id="draftStatus"></span>${btn('download','download','下载代码和前置示例')}<span class="grow"></span><span class="shortcut">Shift + Enter</span><button class="runBtn" data-act="run">${ic('play',14)}运行代码</button></div></div>
 <div class="console pane"><div class="consoleHead">${ic('terminal',18)}<strong>运行结果</strong><span id="runtime"></span><span class="grow"></span>${btn('copyAi','bulb','复制苏格拉底式 AI 提问模板')}${btn('clear','clean','清空运行结果')}</div><div id="output" aria-live="polite"></div></div>
 <div class="localHint">${ic('help',15)}<button data-act="help">浏览器端 Pyodide Python · 报错自动弹出中文诊断 · 进度可同步至 GitHub</button></div>
 </section></div>
 <div id="dayControls"></div>`;
 editor=ace.edit('editor');editor.setTheme('ace/theme/tomorrow_night');editor.session.setMode('ace/mode/python');
 editor.textInput.getElement().id='pythonSource';editor.textInput.getElement().setAttribute('aria-label','编辑 Python 代码');
 editor.session.setUseWorker(false);editor.setOptions({fontSize:14,showPrintMargin:false,wrap:true,scrollPastEnd:.18,displayIndentGuides:true,showFoldWidgets:false,highlightActiveLine:true,highlightGutterLine:false,tabSize:4,useSoftTabs:true,behavioursEnabled:true});
 editor.renderer.setPadding(15);editor.renderer.setScrollMargin(15,18);editor.setOption('fontFamily','"SFMono-Regular", Menlo, Consolas, monospace');
 editor.commands.addCommand({name:'run',bindKey:{win:'Shift-Enter|Ctrl-Enter',mac:'Shift-Enter|Command-Enter'},exec:()=>runCode()});
 editor.session.on('change',()=>{
 if(!currentKey)return;
 const v=editor.getValue();if(v===initial)delete store.drafts[currentKey];else store.drafts[currentKey]=v;
 save();draftLabel();showResult();
 });
 $('#cellChoice').onchange=e=>choose(+e.target.value,true);
 renderRead();dayControls();
}
function updateSetupStrip(){
 const el=$('#setupStrip');if(!el)return;
 if(review){el.innerHTML=`<span>前置步骤：自动运行步骤 01–${pad(part)}。运行后下方列出已注入的变量。</span>`;return}
 if(cell===lesson.ghCell){el.innerHTML=`<span>独立环境：自动定位 <code>Github项目/</code> 读取固定结果（不依赖前几天变量）。</span>`;return}
 const stage=Math.floor((day-1)/14);
 const priorDays=day-stage*14-1;
 const lastVars=outputs[currentKey]?.setup_vars;
 const varText=lastVars&&lastVars.length?` · 已注入变量：${lastVars.slice(0,8).map(v=>esc(v.name)).join(', ')}${lastVars.length>8?'…':''}`:'';
 el.innerHTML=`<span>前置准备：自动运行本册前 ${priorDays} 天核心示例 + 本课前 ${cell<0?lesson.core:cell} 段${varText}</span>`;
}
function dayControls(){
 const done=store.done.includes(day);
 $('#dayControls').innerHTML=review?`<a class="plain" href="#lab">${ic('left')}返回项目</a><a class="primary" href="#day/42">回到第 42 天${ic('arrow')}</a>`:
 `<button class="plain" data-act="prevDay" ${day===1?'disabled':''}>${ic('left',16)}上一天</button>
 <button class="${done?'checked':'plain'}" data-act="done">${ic(done?'done':'check',17)}${done?'已完成 · 撤销':'标记本天完成'}</button>
 <button class="primary" data-act="nextDay">${day===56?'查看我的学习记录':'下一天'}${ic('right',16)}</button>`;
}
function priceChart(){
 const a=C.quotes, x=i=>12+(i-49)*11.8, y=v=>128-(v-155)*2.25;
 const ls=[1,10,20].map((n,j)=>{
 const pts=a.slice(49,82).map((r,i)=>x(49+i)+','+y(a.slice(50+i-n,50+i).reduce((s,r)=>s+r[1],0)/n)).join(' ');
 return `<polyline fill="none" stroke="${['#7792a0','#128872','#d28b35'][j]}" stroke-width="2" points="${pts}"/>`});
 return `<figure><svg viewBox="0 0 404 155">${ls.join('')}</svg><figcaption>GOOG　${a[49][0]} 至 ${a[81][0]}<br>灰色为收盘价，绿色为 10 日线，橙色为 20 日线。</figcaption></figure>`
}
function block(b){
 const [k,a,v]=b;
 if(k==='h')return `<h3>${fmt(a)}</h3>`;
 if(k==='p')return `<p>${fmt(a)}</p>`;
 if(k==='table')return table(a,v);
 if(k==='tip')return `<div class="tip"><b>${ic('bulb',17)}${fmt(a)}</b><p class="tipLines">${fmt(v)}</p></div>`;
 if(k==='code')return `<button class="example" data-act="example" data-n="${a}">${ic('code',17)}<b>示例 ${pad(a+1)}</b><span>${fmt(v==='动手运行'?'在编辑器中运行':v)}</span>${ic('arrow',16)}</button>`;
 if(k==='block')return `<p>${fmt(v)}</p><pre>${esc(a)}</pre>`;
 if(k==='chart')return priceChart();
 return '';
}
function renderRead(){
 const n=review?C.review.length:lesson.parts.length,p=review?C.review[part]:lesson.parts[part],pr=mode==='practice';
 const nav=review?[['read','book','六步复核']]:[['read','book','课程讲解'],['practice','code','动手练习'],['note','notes','随堂笔记']];
 $('#readNav').innerHTML=nav.map(([id,k,name])=>`<button data-act="tab" data-id="${id}" class="${mode===id?'active':''}">${ic(k,17)}${name}</button>`).join('');
 const a=$('#article');a.scrollTop=0;
 const pdf=review?'量化交易学习与项目复现手册.pdf':C.pdfs[Math.floor((day-1)/14)];
 const pg=review?C.reviewPage:pr?lesson.ansPage:p.page;
 $('#pdfLink').onclick=()=>openFile(pdf,false,pg);
 const select=`<div class="subhead"><label><span>${review?'步骤':'小节'} ${pad(part+1)} / ${pad(n)}</span>${ic('down',14)}<select id="partChoice" aria-label="跳到小节">${(review?C.review:lesson.parts).map((s,i)=>`<option value="${i}" ${i===part?'selected':''}>${pad(i+1)}　${esc(s.title)}</option>`).join('')}</select></label><div class="steps">${Array.from({length:n},(_,i)=>`<button aria-label="第 ${i+1} 小节" class="${i===part?'current':''}" data-act="part" data-n="${i}"></button>`).join('')}</div></div>`;
 if(mode==='read'){
 a.innerHTML=select+`<h2>${fmt(p.title)}</h2><p class="lead">${fmt(p.desc)}</p>`+
 (review?`<p>运行编辑器中的示例，记录你算出的数值，再进入下一步。前面的步骤会自动准备。</p>${part===5?'<pre>'+esc(C.reviewEnd)+'</pre>':''}`:p.blocks.map(block).join(''))+
 (!review&&part===n-1?`<div class="tip"><b>${ic('lab',16)} 提醒：项目复现请用完整闭环</b><p>切片 15 分钟只适合熟悉语法。做简历项目请去 <a href="#lab">项目实验室</a> 一键新建独立实验目录，按 6 步 SOP 跑完！</p></div>`:'');
 $('#partChoice').onchange=e=>setPart(+e.target.value);
 choose(review?part:p.blocks.find(b=>b[0]==='code')[1]);
 }else if(pr){
 a.innerHTML=`<div class="eyelabel">第 ${day} 天 · 独立练习（少依赖 AI）</div><h2>${fmt(lesson.task)}</h2><p>先写下预测结果，再用右侧代码验证。卡住时优先用<b>“填空脚手架”</b>或点控制台的<b>“复制 AI 提问模板”</b>。</p>
 <div class="links"><button class="plain" data-act="loadSkeleton">${ic('bulb',15)}载入填空脚手架（___）</button><a class="plain" href="#drills">${ic('zap',15)}去自动断言微练</a></div>
 <div class="tip"><b>${ic('bulb')}本周验收目标</b><p>${fmt(C.targets[Math.floor((day-1)/7)])}</p></div>
 <details class="answer"><summary>查看参考解法 ${ic('down',16)}</summary><pre>${esc(lesson.answer)}</pre><p>${fmt(lesson.explain)}</p><button class="plain" data-act="answer">${ic('play',14)}在单独的代码格试运行</button></details>
 <p class="small">参考解法使用独立草稿，保留你的作答。</p>`;
 choose(-1);
 }else{
 a.innerHTML=`<div class="eyelabel">第 ${day} 天 · 学习记录</div><h2>${esc(lesson.title)}</h2><p>记录你改了哪个参数、预期与实际有何不同、还有哪一行没有读懂。</p><textarea id="noteText" placeholder="我原本以为……&#10;运行后发现……&#10;下次不用 AI 我想亲手重写……">${esc(store.notes[day]||'')}</textarea><div class="small">笔记自动保存在当前浏览器，也可到「资料库 → 新建笔记」保存为本地 .md 文件。</div>
 <h3>本周交付</h3><p>${fmt(C.deliver[Math.floor((day-1)/7)])}</p>`;
 $('#noteText').oninput=e=>{store.notes[day]=e.target.value;save()};
 }
 $('#pageControls').innerHTML=mode==='read'?`<button class="textBtn" data-act="back" ${part===0?'disabled':''}>${ic('left',16)}上一节</button><button class="textBtn teal" data-act="forward">${part<n-1?'下一节':review?'完成复核':'开始练习'}${ic('right',16)}</button>`:`<button class="textBtn" data-act="tab" data-id="read">${ic('left',16)}返回讲解</button><button class="textBtn teal" data-act="${pr?'tab':'exportNote'}" data-id="note">${pr?'写一条笔记':'导出本页笔记'}${ic('right',16)}</button>`;
}
function setPart(n){
 if(review){location.hash='review/'+n;return}
 part=n;store.parts[day]=n;save();mode='read';renderRead();
 if(innerWidth<=1000)$('#readNav').scrollIntoView({block:'start'});
}
function choose(i,jump=false){
 if(review&&jump&&i!==part){setPart(i);return}
 cell=i;currentKey=null;
 const select=$('#cellChoice');
 if(!review&&i>=0&&jump){
 const newPart=lesson.parts.findIndex(p=>p.blocks.some(b=>b[0]==='code'&&b[1]===i));
 if(newPart!==part||mode!=='read'){part=newPart;mode='read';store.parts[day]=part;save();renderRead()}
 }
 const entries=review?C.review.map((_,i)=>[i,'步骤 '+pad(i+1)]):lesson.examples.map((_,i)=>[i,i===lesson.ghCell?'GitHub 练习':'示例 '+pad(i+1)]);
 if(!review)entries.push([-1,'我的练习']);
 if(!review&&i===-2)entries.push([-2,'参考解法']);
 if(!review&&jump&&i===-1&&mode!=='practice'){mode='practice';renderRead();return}
 select.innerHTML=entries.map(([k,t])=>`<option value="${k}" ${k===i?'selected':''}>${t}</option>`).join('');
 initial=review?C.review[i].src:i===-1?'# 在这里写下你的解法\n':i===-2?lesson.answer:lesson.examples[i];
 const key=(review?'review':day)+'.'+i;
 currentKey=null;editor.setValue(store.drafts[key]??initial,-1);editor.session.getUndoManager().reset();editor.clearSelection();
 currentKey=key;cell=i;editor.resize();draftLabel();showResult();updateSetupStrip();
 document.querySelectorAll('.example').forEach(x=>x.classList.toggle('selected',+x.dataset.n===i));
}
function draftLabel(){$('#draftStatus').innerHTML=ic('check',14)+(Object.hasOwn(store.drafts,currentKey)?'草稿已保存':'已载入')}
function resultHTML(o){
 return `${o.passed===true?`<div class="passBanner">${ic('done',17)} ${esc(o.check_msg)}</div>`:''}${o.passed===false?`<div class="failBanner">${ic('bulb',17)} ${esc(o.check_msg)}</div>`:''}${o.diagnosis?`<div class="diagCard"><b>${ic('bulb',15)} 中文报错/排查诊断</b><p>${fmt(o.diagnosis)}</p></div>`:''}${o.output?'<pre>'+esc(o.output)+'</pre>':''}${o.error?'<pre class="failure">'+esc(o.error)+'</pre>':''}${(o.images||[]).map((v,i)=>/^[A-Za-z0-9+/=]+$/.test(v)?`<a download="运行图表-${i+1}.png" href="data:image/png;base64,${v}"><img alt="运行生成的图表，点击下载" src="data:image/png;base64,${v}"></a>`:'').join('')}${!o.error&&!o.output&&!o.images?.length&&o.passed===null?'<p>已成功执行。用 print(变量名) 查看变量的值。</p>':''}${o.warning?'<details><summary>查看运行提示</summary><pre>'+esc(o.warning)+'</pre></details>':''}`;
}
function showResult(){
 const v=outputs[currentKey],o=$('#output');if(!o)return;
 $('#runtime').textContent='';o.scrollTop=0;
 if(v?.waiting){o.innerHTML='<div class="empty"><i class="spin"></i>正在运行本机 Python…</div>';return}
 if(!v){o.innerHTML=`<div class="empty">${ic('terminal',24)}<span>运行代码后，结果与中文报错诊断会显示在这里</span></div>`;return}
 $('#runtime').innerHTML=`<span class="${v.error?'bad':'ok'}">${v.error?'运行出错':'运行成功'}</span> · ${v.time} 秒`;
 o.innerHTML=(v.src!==editor.getValue()?'<div class="old">代码有修改，以下是上次运行的结果。</div>':'')+resultHTML(v);
 updateSetupStrip();
}
async function execute(body){
 if(!window.QuantPy)throw Error('浏览器端 Python 引擎尚未就绪，请刷新重试。');
 const onStatus=msg=>{
  const rt=$('#runtime');if(rt&&view==='learn')rt.textContent=msg;
  const dr=$('#dRuntime');if(dr&&view==='drills')dr.textContent=msg;
 };
 if(body.project!==undefined){
  const job=body.project, rel=C.scripts[job];
  if(!rel)return {error:'未知实验编号'};
  const resp=await fetch(fileURL(rel));
  if(!resp.ok)return {error:'无法读取脚本：'+rel};
  const src=await resp.text();
  if([1,2,3,4,6,7,8].includes(job)&&/pypfopt|cvxpy|backtesting|statsmodels|yfinance|校验清单/.test(src)){
   return {
    output:'提示：此脚本依赖本机原生库（cvxpy / statsmodels / backtesting / SHA-256 文件校验），在 GitHub Pages 纯浏览器端无法完整复算。\n你仍可在「查看基线源码 / 查看汇总表」直接阅读全部代码与已生成的 CSV 结果表，或在自己电脑双击 `量化入门实战/启动学习网站.command`（8796）一键实跑。\n\n以下为脚本前 30 行预览：\n' + src.split('\n').slice(0,30).join('\n'),
    error:'', warning:'已自动降级为只读说明模式（本机 8796 可完整实跑）。', images:[], passed:null, check_msg:''
   };
  }
  const preload=collectReferencedFiles(src,'');
  return window.QuantPy.runEval({src,setup:[],preloadFiles:preload,filesBase:'./files/',onStatus});
 }
 if(body.drill!==undefined){
  const d=(C.drills||[]).find(x=>x.id===body.drill);
  if(!d)return {error:'未知微练编号'};
  return window.QuantPy.runEval({src:body.src,setup:[],check_code:d.check,onStatus});
 }
 if(body.nbDir!==undefined){
  const preload=collectReferencedFiles(body.src,body.nbDir);
  return window.QuantPy.runEval({src:body.src,setup:[],preloadFiles:preload,filesBase:'./files/',cwd:body.nbDir,onStatus});
 }
 const dayNo=body.day, cellNo=body.cell, src=body.src||'';
 let setup=[], cwd='';
 if(dayNo===0){
  setup=(C.review||[]).slice(0,cellNo).map(a=>a.src);
  cwd='5-6周/公开项目复现';
 }else{
  const stage=Math.floor((dayNo-1)/14);
  const d=C.days[dayNo-1];
  cwd=C.files[stage];
  if(cellNo!==d.ghCell){
   for(const b of C.days.slice(stage*14,dayNo-1))setup.push(...b.examples.slice(0,b.core));
   setup.push(...d.examples.slice(0,cellNo<0?d.core:cellNo));
  }
 }
 const preload=collectReferencedFiles(setup.join('\n')+'\n'+src,cwd);
 return window.QuantPy.runEval({src,setup,preloadFiles:preload,filesBase:'./files/',cwd,onStatus});
}
function collectReferencedFiles(code,cwd){
 const res=[];
 const allRes=C.resources||[];
 const csvMatches=(code||'').match(/[A-Za-z0-9_\u4e00-\u9fff./\-]+\.csv/g)||[];
 for(const m of csvMatches){
  const base=m.split('/').pop();
  const exact=cwd?cwd+'/'+m.replace(/^\.\//,''):m;
  const hit=allRes.find(r=>r===exact||r.endsWith('/'+m.replace(/^\.\//,''))||r.endsWith('/'+base));
  if(hit)res.push(hit);
 }
 return [...new Set(res)].slice(0,12);
}
function runState(v){busy=v;document.querySelectorAll('.runBtn,[data-act="job"],[data-act="runDrill"]').forEach(b=>b.disabled=v)}
async function runCode(){
 if(busy)return notify('另一个任务正在运行。');
 const src=editor.getValue(),key=currentKey;
 if(!src.split('\n').some(l=>l.trim()&&!l.trim().startsWith('#')))return notify('先输入一行代码，例如 print(100 * 0.002)。');
 const start=performance.now();runState(true);outputs[key]={waiting:true};showResult();
 let r;try{r=await execute({day:review?0:day,cell:cell<0?-1:cell,src})}catch(e){r={error:e.message+' 请检查启动网站的终端窗口。'}}
 outputs[key]={...r,src,time:((performance.now()-start)/1000).toFixed(2)};runState(false);
 if(editor&&key===currentKey){showResult();if(innerWidth<=1000)$('#output').scrollIntoView({block:'nearest'})}
}

/* ===== 戒 AI 编程微练（支持新增自定义题目！） ===== */
function renderDrills(){
 const list=C.drills||[];
 if(!list.length){main.innerHTML='<div class="widePage"><p>暂无微练题库。</p></div>';return}
 const cur=list.find(x=>x.id===drillId)||list[0];drillId=cur.id;
 const dMode=store.drillMode||'skeleton';
 drillKey=cur.id+':'+dMode;
 drillInitial=dMode==='skeleton'?cur.skeleton:`def ${cur.solution.split('\n')[0].slice(4)}\n    # 闭卷独立实现\n    pass\n`;
 main.innerHTML=`<div class="widePage">
 <div class="pageTitle"><div><div class="eyelabel">专为 Python 弱 / 依赖 AI 同学设计 · 支持自建新题</div><h1>戒 AI 编程微练（${list.length} 题自动断言）</h1><p>先用「填空脚手架」找手感，再切回「闭卷盲写」独立通过！后续遇到不会写的函数，点右侧「新增自定义微练」永久保存到本地。</p></div><div class="links"><span class="pillCount">已完成 <b>${store.drillsDone.length}</b> / ${list.length}</span><button class="primary" data-act="openNewDrill">${ic('plus',15)}新增自定义微练</button></div></div>
 <div class="drillLayout">
  <div class="drillList pane">${list.map(d=>{
   const ok=store.drillsDone.includes(d.id);
   return `<button class="drillRow ${d.id===cur.id?'sel':''}" data-act="pickDrill" data-id="${esc(d.id)}">${ok?ic('done',16):'<span class="emptyDot"></span>'}<div><b>${esc(d.title)}</b><small>${esc(d.level)} · ${esc(d.tag)}</small></div></button>`;
  }).join('')}</div>
  <div class="drillMain">
   <section class="pane drillPrompt">
    <div class="flex wrap"><span class="pBadge pCore">${esc(cur.tag)}</span><span class="pBadge pRec">${esc(cur.level)}</span>${cur.custom?'<span class="pBadge pOpt">自定义</span>':''}<span class="grow"></span>
    <div class="seg"><button class="${dMode==='skeleton'?'on':''}" data-act="dmode" data-id="skeleton">填空脚手架</button><button class="${dMode==='blank'?'on':''}" data-act="dmode" data-id="blank">闭卷盲写</button></div></div>
    <h2>${esc(cur.title)}</h2><p>${esc(cur.prompt)}</p>
    <details class="hintBox"><summary>${ic('bulb',15)} 查看提示（先想 3 分钟再点）</summary><p>${esc(cur.hint)}</p></details>
    <details class="answer"><summary>查看参考解法 ${ic('down',15)}</summary><pre>${esc(cur.solution)}</pre></details>
   </section>
   <section class="codePanel drillCode">
    <div class="editorHead"><strong>Python · ${esc(cur.id)}</strong><span class="grow"></span>${btn('resetDrill','undo','还原当前模式初始代码')}${btn('copyDrillAi','bulb','复制 AI 提问模板（不剧透）')}</div>
    <div id="drillEditor"></div>
    <div class="runBar"><span class="shortcut">Shift + Enter 自动评测</span><span class="grow"></span><button class="runBtn" data-act="runDrill">${ic('play',14)}运行并自动断言验收</button></div>
   </section>
   <section class="pane console drillConsole"><div class="consoleHead">${ic('terminal',17)}<strong>验收结果</strong><span id="dRuntime"></span></div><div id="drillResult"></div></section>
  </div>
 </div></div>`;
 drillEditor=ace.edit('drillEditor');drillEditor.setTheme('ace/theme/tomorrow_night');drillEditor.session.setMode('ace/mode/python');
 drillEditor.session.setUseWorker(false);drillEditor.setOptions({fontSize:14,showPrintMargin:false,wrap:true,tabSize:4,useSoftTabs:true});
 drillEditor.setValue(store.drillDrafts[drillKey]??drillInitial,-1);drillEditor.clearSelection();
 drillEditor.commands.addCommand({name:'runDrill',bindKey:{win:'Shift-Enter|Ctrl-Enter',mac:'Shift-Enter|Command-Enter'},exec:()=>runDrill()});
 drillEditor.session.on('change',()=>{store.drillDrafts[drillKey]=drillEditor.getValue();save()});
 showDrillResult();
}
function showDrillResult(){
 const o=drillOut[drillId],box=$('#drillResult');if(!box)return;
 if(o?.waiting){box.innerHTML='<div class="empty"><i class="spin"></i>正在执行断言验收…</div>';return}
 if(!o){box.innerHTML='<div class="empty"><span>补全代码后点击「运行并自动断言验收」</span></div>';return}
 $('#dRuntime').innerHTML=`<span class="${o.passed?'ok':'bad'}">${o.passed?'断言通过':'未通过'}</span> · ${o.time} 秒`;
 box.innerHTML=resultHTML(o);
}
async function runDrill(){
 if(busy)return;
 const src=drillEditor.getValue(),id=drillId,start=performance.now();
 runState(true);drillOut[id]={waiting:true};showDrillResult();
 let r;try{r=await execute({drill:id,src})}catch(e){r={error:e.message}}
 drillOut[id]={...r,time:((performance.now()-start)/1000).toFixed(2)};
 if(r.passed===true&&!store.drillsDone.includes(id)){store.drillsDone.push(id);save();sidebar();notify('恭喜！微练断言全部通过')}
 runState(false);if(view==='drills'&&drillId===id)renderDrills();
}
function openNewDrill(){
 dialog('新增自定义自动断言微练',`<div class="formGrid">
  <label>题目标题<input id="ndTitle" placeholder="例如：计算对数收益率"></label>
  <label>标签<input id="ndTag" value="个人补充"></label>
  <label>题目说明<textarea id="ndPrompt" class="smArea" placeholder="定义函数 log_ret(p0, p1)：返回 math.log(p1/p0)"></textarea></label>
  <label>提示（可选）<input id="ndHint" placeholder="记得 import math"></label>
  <label>填空脚手架（可选，留空自动生成）<textarea id="ndSkel" class="smArea codeArea" placeholder="def log_ret(p0, p1):\n    import math\n    return ___"></textarea></label>
  <label>参考解法（保存时自动跑 assert 校验）<textarea id="ndSol" class="smArea codeArea" placeholder="def log_ret(p0, p1):\n    import math\n    return math.log(p1 / p0)"></textarea></label>
  <label>assert 验收代码<textarea id="ndCheck" class="smArea codeArea" placeholder="assert abs(log_ret(100, 100)) < 1e-9"></textarea></label>
  <div class="flex"><span id="ndMsg" class="small"></span><button class="primary" data-act="saveNewDrill">校验并永久保存到新增资料/</button></div>
 </div>`,true);
}
async function saveNewDrill(){
 const title=$('#ndTitle').value.trim(),prompt=$('#ndPrompt').value.trim(),sol=$('#ndSol').value.trim(),check=$('#ndCheck').value.trim();
 if(!title||!prompt||!sol||!check){$('#ndMsg').innerHTML='<span class="bad">标题、题目说明、参考解法、assert 均不能为空。</span>';return}
 $('#ndMsg').textContent='正在用浏览器 Python 校验参考解法…';
 const r=await window.QuantPy.runEval({src:sol,setup:[],check_code:check});
 if(r.error||r.passed!==true){$('#ndMsg').innerHTML=`<span class="bad">参考解法未通过 assert：${esc(r.error||r.check_msg)}</span>`;return}
 const existing=loadCustomDrills();
 const item={
  id:'cu'+Date.now().toString(36),title:'自定义 · '+title,level:'自建',tag:$('#ndTag').value.trim()||'个人补充',
  prompt,hint:$('#ndHint').value.trim()||'先写 3 行小样例手算验证。',
  skeleton:$('#ndSkel').value.trim()||(sol.split('\n')[0]+'\n    # TODO: 补全实现\n    pass\n'),
  solution:sol,check,custom:true
 };
 existing.push(item);saveCustomDrills(existing);
 C.drills.push(item);drillId=item.id;$('#modal').close();notify('已校验并保存（可在「云端同步」同步到 GitHub！）');renderDrills();
}

/* ===== 知识点汇总独立专题页（多方向总览 + 独立章节精读页） ===== */
function knowHref(raw){
 if(!raw)return '#knowledge';
 if(raw.startsWith('practice:')){
  const base=(C?.practiceSiteUrl||'../practice/').replace(/\/+$/,'/');
  return base+raw.slice(9);
 }
 return raw;
}
function renderKnowledge(){
 const domains=C.knowledge||[];
 if(!domains.length){main.innerHTML='<div class="widePage"><p>暂无知识图谱数据。</p></div>';return}
 const allFlat=domains.flatMap(d=>d.items.map(it=>({d,it})));
 const doneSet=new Set(store.knowDone||[]);
 const totalItems=allFlat.length;
 const totalRes=domains.reduce((s,d)=>s+(d.resources||[]).length,0);
 const doneCount=allFlat.filter(({it})=>doneSet.has(it.id)).length;
 const pLabel={core:['必考高频','pCore'],recommended:['项目核心','pRec'],optional:['加分进阶','pOpt']};

 const activeDomain=domains.find(d=>d.id===knowCat);
 if(!activeDomain){
  const q=knowQuery.trim().toLowerCase();
  const matches=q?allFlat.filter(({d,it})=>[d.title,it.num,it.title,it.formula,it.intuition,it.points,it.quantUse,it.trap,JSON.stringify(it.derivations||[]),JSON.stringify(it.quantApplications||[]),JSON.stringify(it.interview||[])].join(' ').toLowerCase().includes(q)):[];
  main.innerHTML=`<div class="widePage">
  <div class="todayHero knowHero"><div><div class="eyelabel">量化实习核心知识教材 · ${domains.length} 大独立专题页</div><h1>知识点汇总（统计 / 金融 / 衍生品 / 风控 / ML / DL / 工程）</h1><p>已将 <b>${domains.length} 大方向</b> 拆分为独立精读专题，共 <b>${totalItems} 个小章节</b>：每章均包含直觉讲解、详细 LaTeX 公式推导、金融/量化用途、手算算例、面试真题与常见陷阱（进度支持云端跨电脑同步）。</p></div>
  <div class="heroStats"><div><b>${doneCount}/${totalItems}</b><span>已掌握章节</span></div><div><b>${domains.length}</b><span>独立专题页</span></div><div><b>${totalRes}</b><span>公开学习源</span></div></div></div>

  <div class="knowTools pane">
   <input type="search" id="knowSearch" placeholder="跨 ${domains.length} 大方向搜索任意知识点、公式、场景或面试题（如：FWL、Ledoit、Dupire、VaR、Copula、GARCH、TWAP、Numba）" value="${esc(knowQuery)}">
   ${q?`<button class="plain smBtn" id="clearKnowQ">清除搜索</button>`:''}
  </div>

  ${q?`<div class="knowSearchRes pane"><h3>搜索匹配结果（${matches.length} 章）</h3>${matches.length?matches.map(({d,it})=>{const ok=doneSet.has(it.id);const pi=pLabel[it.priority]||['','pRec'];return `<a class="knowSearchRow" href="#knowledge/${esc(d.id)}/${esc(it.id)}"><span class="knowNum">${esc(it.num||'')}</span><div><b>${esc(it.title)}</b><small>${esc(d.title)} · ${fmtMath(it.points)}</small></div><span class="pBadge ${pi[1]}">${ok?'已掌握':pi[0]}</span></a>`}).join(''):'<p class="small" style="padding:12px 0">没有找到匹配章节，试试换个关键词。</p>'}</div>`:''}

  <div class="knowOverviewGrid">
   ${domains.map((d,di)=>{
    const dc=d.items.filter(it=>doneSet.has(it.id)).length;
    return `<article class="knowOvCard pane">
     <div class="flex"><span class="knowDomIdx">专题 ${String(di+1).padStart(2,'0')}</span><span class="pBadge pCore">${esc(d.badge)}</span></div>
     <h2>${esc(d.title)}</h2>
     <p class="small">${esc(d.summary)}</p>
     <div class="knowOvChapters">${d.items.map(it=>`<a href="#knowledge/${esc(d.id)}/${esc(it.id)}" class="knowOvChap ${doneSet.has(it.id)?'ok':''}"><span>${esc(it.num||'')}</span><b>${esc(it.title)}</b>${doneSet.has(it.id)?ic('done',13):''}</a>`).join('')}</div>
     <div class="knowOvFoot">
      <div class="flex" style="flex:1;gap:10px"><progress value="${dc}" max="${d.items.length}" style="margin:0"></progress><span class="small" style="white-space:nowrap">${dc}/${d.items.length}</span></div>
      <a class="primary smBtn" href="#knowledge/${esc(d.id)}">进入专题 ${ic('arrow',14)}</a>
     </div>
    </article>`;
   }).join('')}
  </div></div>`;
  $('#knowSearch').oninput=e=>{knowQuery=e.target.value;const pos=e.target.selectionStart;renderKnowledge();const inp=$('#knowSearch');if(inp){inp.focus();try{inp.setSelectionRange(pos,pos)}catch{}}};
  if($('#clearKnowQ'))$('#clearKnowQ').onclick=()=>{knowQuery='';renderKnowledge()};
  return;
 }

 const curItem=activeDomain.items.find(x=>x.id===knowItem)||activeDomain.items[0];
 const flatIdx=allFlat.findIndex(({it})=>it.id===curItem.id);
 const prevPair=flatIdx>0?allFlat[flatIdx-1]:null;
 const nextPair=flatIdx<allFlat.length-1?allFlat[flatIdx+1]:null;
 const ok=doneSet.has(curItem.id);
 const pi=pLabel[curItem.priority]||['','pRec'];
 const dDone=activeDomain.items.filter(it=>doneSet.has(it.id)).length;
 const note=(store.knowNotes||{})[curItem.id]||'';

 main.innerHTML=`<div class="widePage knowReaderWrap">
  <div class="knowTopBar">
   <a class="plain smBtn" href="#knowledge">${ic('left',14)}返回 ${domains.length} 大方向总览</a>
   <div class="knowDomPills">${domains.map((d,di)=>`<a class="chip ${d.id===activeDomain.id?'on':''}" href="#knowledge/${esc(d.id)}">${String(di+1).padStart(2,'0')} ${esc(d.title.split('（')[0].slice(0,8))}</a>`).join('')}</div>
  </div>

  <div class="knowReaderLayout">
   <aside class="knowChapRail pane">
    <div class="knowRailHead">
     <span class="pBadge pCore">${esc(activeDomain.badge)}</span>
     <h2>${esc(activeDomain.title)}</h2>
     <p class="small">${esc(activeDomain.summary)}</p>
     <div class="flex" style="margin-top:8px"><span class="small">本章进度</span><b class="small" style="color:var(--green)">${dDone} / ${activeDomain.items.length}</b></div>
     <progress value="${dDone}" max="${activeDomain.items.length}" style="margin:5px 0 0"></progress>
    </div>
    <nav class="knowChapList" aria-label="小章节目录">
     ${activeDomain.items.map(it=>{
      const done=doneSet.has(it.id),sel=it.id===curItem.id;
      const dot=it.priority==='core'?'<em class="pDot pCore"></em>':it.priority==='optional'?'<em class="pDot pOpt"></em>':'';
      return `<a href="#knowledge/${esc(activeDomain.id)}/${esc(it.id)}" class="knowChapLink ${sel?'sel':''}">
       <span class="knowNum">${esc(it.num||'')}</span>
       <span class="knowChapTitle">${dot}${esc(it.title)}</span>
       ${done?ic('done',15):''}
      </a>`;
     }).join('')}
    </nav>
    ${(activeDomain.resources||[]).length?`<div class="knowRailRes"><b>本专题公开资源</b>${activeDomain.resources.map(r=>{const inner=r.url.startsWith('#');return `<a href="${esc(r.url)}" ${inner?'':'target="_blank" rel="noopener noreferrer"'}>${esc(r.name)}${inner?' →':' ↗'}</a>`}).join('')}</div>`:''}
   </aside>

   <article class="knowArticle pane">
    <div class="knowArtHead">
     <div>
      <div class="flex wrap" style="gap:8px;margin-bottom:8px"><span class="knowChapBadge">第 ${esc(curItem.num||'')} 节</span><span class="pBadge ${pi[1]}">${pi[0]}</span><span class="small">${esc(activeDomain.title)}</span></div>
      <h1>${esc(curItem.title)}</h1>
     </div>
     <button class="${ok?'checked':'plain'}" data-act="toggleKnowDone" data-id="${esc(curItem.id)}">${ic(ok?'done':'check',16)}${ok?'已掌握 · 撤销':'标记本章已掌握'}</button>
    </div>

    ${curItem.formula?`<section class="knowSec"><div class="knowSecLabel">核心公式速记</div>${renderFormulaBlock(curItem)}${(curItem.mainProofs||[]).length?`<div class="knowInlineProof">${curItem.mainProofs.map(pf=>`<details class="knowProofBox" open><summary><strong>${fmtMath(pf.step)}</strong></summary><div class="knowProofBody">${renderTexBox(pf.tex)}<div class="knowProse">${fmtRichMath(pf.note)}</div></div></details>`).join('')}</div>`:''}</section>`:''}

    ${curItem.basics?`<section class="knowSec"><div class="knowBasicsBox"><strong>${ic('book',15)} 零基础概念补课（快速唤起记忆）</strong><div class="knowProse">${fmtRichMath(curItem.basics)}</div></div></section>`:''}

    ${curItem.intuition?`<section class="knowSec"><h3>一、直觉理解与背景</h3><div class="knowProse">${fmtRichMath(curItem.intuition)}</div></section>`:''}

    ${(curItem.derivations||[]).length?`<section class="knowSec"><h3>二、核心数学公式与推导要点（公式 → 推导）</h3><div class="knowDerivList">${curItem.derivations.map(dv=>`<div class="knowDerivCard"><strong>${fmtMath(dv.label)}</strong>${renderTexBox(dv.tex)}<div class="knowProse">${fmtRichMath(dv.note)}</div>${(dv.proofs||[]).length?`<div class="knowInlineProof">${dv.proofs.map(pf=>`<details class="knowProofBox" open><summary><strong>${fmtMath(pf.step)}</strong></summary><div class="knowProofBody">${renderTexBox(pf.tex)}<div class="knowProse">${fmtRichMath(pf.note)}</div></div></details>`).join('')}</div>`:''}</div>`).join('')}</div></section>`:''}

    <section class="knowSec"><h3>三、核心知识点梳理</h3><div class="knowProse">${fmtRichMath(curItem.points)}</div></section>

    <section class="knowSec"><h3>四、量化与金融实战用途</h3>
     ${(curItem.quantApplications||[]).length?`<div class="knowAppGrid">${curItem.quantApplications.map(qa=>`<div class="knowAppCard"><b>${esc(qa.scene)}</b><div class="knowProse">${fmtRichMath(qa.detail)}</div></div>`).join('')}</div>`:`<div class="knowProse">${fmtRichMath(curItem.quantUse)}</div>`}
    </section>

    ${curItem.example?`<section class="knowSec"><div class="knowExampleBox"><strong>${ic('bulb',15)} ${esc(curItem.example.title)}</strong><div class="knowProse">${fmtRichMath(curItem.example.body)}</div></div></section>`:''}

    ${(curItem.interview||[]).length?`<section class="knowSec"><h3>五、高频笔面试考法（先思考 60 秒再展开）</h3>${curItem.interview.map((iv,idx)=>`<details class="knowIvBox"><summary><b>面试题 ${idx+1}：</b>${fmtMath(iv.q)}</summary><div class="knowIvAns">${fmtRichMath(iv.a)}</div></details>`).join('')}</section>`:''}

    <section class="knowSec"><div class="knowTrapBanner"><strong>常见陷阱与防坑自检</strong><div class="knowProse">${fmtRichMath(curItem.trap)}</div></div></section>

    ${(curItem.links||[]).length?`<section class="knowSec"><div class="flex wrap" style="gap:8px"><span class="small" style="font-weight:600">联动站内练习：</span>${curItem.links.map(lk=>{const href=knowHref(lk.href);const ext=href.startsWith('http');return `<a class="chip" href="${esc(href)}" ${ext?'target="_blank" rel="noopener noreferrer"':''}>${esc(lk.label)}${ext?' ↗':' →'}</a>`}).join('')}</div></section>`:''}

    <section class="knowSec"><div class="knowNotePanel"><strong>本章个人补充笔记</strong><small class="small">（自动保存，支持跨电脑同步）</small><textarea id="knowNoteArea" placeholder="记下你自己的推导步骤、代码踩坑、面试被追问到的衍生问题…">${esc(note)}</textarea></div></section>

    <div class="knowPager">
     ${prevPair?`<a class="plain" href="#knowledge/${esc(prevPair.d.id)}/${esc(prevPair.it.id)}">${ic('left',15)}<span>上一章：${esc(prevPair.it.num)} ${esc(prevPair.it.title.slice(0,14))}</span></a>`:'<span></span>'}
     ${nextPair?`<a class="primary" href="#knowledge/${esc(nextPair.d.id)}/${esc(nextPair.it.id)}"><span>下一章：${esc(nextPair.it.num)} ${esc(nextPair.it.title.slice(0,14))}</span>${ic('right',15)}</a>`:`<a class="plain" href="#knowledge">已完成全部 ${domains.length} 大专题 · 返回总览</a>`}
    </div>
   </article>
  </div>
 </div>`;
 if($('#knowNoteArea'))$('#knowNoteArea').oninput=e=>{
  if(!store.knowNotes)store.knowNotes={};
  store.knowNotes[curItem.id]=e.target.value;save();
 };
}

function previewButton(path,work=false,title=''){
 if(!path)return '';
 const name=title||fileName(path);
 return `<button class="fileLink" data-act="file" data-name="${esc(path)}" data-work="${+work}">${ic('file',16)}${esc(name)}</button>`;
}
const templates=['统计研二一页简历与投递启动包.md','3-4周/模拟记录与复盘.md','5-6周/复现实验记录.md','7-8周/研究记录与报告模板.md','7-8周/实习简历与面试.md','Github项目/个人复现记录.md','Github项目/复现工作流SOP与新实验向导.md'];

/* ===== 项目实验室：全量 9 大脚本一键运行 + 内嵌模拟交易台 + 一键新建实验沙盒 ===== */
function lab(){
 const stages=[
 ['A','组合优化与协方差收缩','主项目 #1（强烈推荐！）','复现 PyPortfolioOpt 整股分配 + 20 股样本外对比；点击右侧按钮也可一键跑「进阶滚动再平衡与条件数诊断」。','后段比较.csv','576 行训练、320 行评价。重点讲清 Ledoit-Wolf 收缩如何压制噪声协方差。',3,1,6,'运行进阶滚动再平衡'],
 ['C','20 股截面因子与 Rank IC','国内私募实习王牌 #2！','完全离线（复用本地 20 股行情），走完 MAD 去极值 → Z-score → Rank IC / ICIR → 四分位分层扣费 → 前视/错配两个负控制反例！','因子汇总.csv','检验并比较正反两个控制实验，打通国内量化多因子实习闭环。',5,1,null,''],
 ['B','配对交易与双腿费用审计','审计副项目','复现三组配对与两个截止日；点击右侧按钮可一键跑「滚动 120 日斜率与双腿名义收益率审计」。','前估后验.csv','HDFC / ICICI 后段已平仓净额 37.21 卢比，含未平仓 −41.99 卢比。',4,29,7,'运行进阶滚动斜率审计'],
 ['01','账户核算与模拟交易','练手工具（万科 A）','练习逐日下单、拒单、滑点对照与独立现金对账。也可直接点击上方「展开内嵌模拟交易台」零跳转操作！','滑点与分段.csv','开发段 5 bp 期末资产 71,524.50 元。',0,15,null,''],
 ['02','公开双均线策略复现','练手工具（GOOG）','复核 Backtesting.py 0.6.5 双均线示例，定位 462.64% 与 589.35% 差异来源。交互曲线直接站内打开！','对照结果.csv','复核 93 笔已平仓和 1 笔期末持仓。',1,29,null,''],
 ['03','分段检验与研究报告','练手收尾（分块重采样）','学习假设预注册、圆形分块重采样与一页报告写法。同样的方法迁移到项目 A/C 上写简历！','分段对照.csv','检查 6 组分段与 4 档块长敏感性区间。',2,43,null,'']];

 main.innerHTML=`<div class="widePage"><div class="pageTitle"><div><div class="eyelabel">一站式脚本执行中心 · 无需再去访达双击 .command</div><h1>项目实验室</h1><p>全部 9 个运行/校验脚本 + 内嵌模拟交易台 + 隔离实验沙盒，都在这一页</p></div>
 <div class="links"><button class="plain" data-act="job" data-n="8" ${busy?'disabled':''}>${ic('done',15)}运行校验.py（SHA-256）</button><button class="primary" data-act="toggleSim">${ic('chart',15)}${showSimInline?'收起模拟交易台':'展开内嵌模拟交易台'}</button></div></div>

 ${showSimInline?`<section class="pane simWrap"><div class="flex" style="padding:10px 16px;border-bottom:1px solid var(--line)"><strong>内嵌模拟交易台（万科 A / GOOG · 纯浏览器离线撮合）</strong><a href="./simulator.html" target="_blank" rel="noopener">单独全屏打开 ${ic('link',13)}</a></div><iframe src="./simulator.html" class="simFrame" title="模拟交易台"></iframe></section>`:''}
 ${outputs['job8']?`<div class="pane resultBox" id="job8" style="margin-bottom:16px"><b>校验.py 运行结果</b>${resultHTML(outputs['job8'])}</div>`:''}

 <div class="links">${previewButton('Github项目/复现工作流SOP与新实验向导.md',false,'6 步复现 SOP')}${previewButton('Github项目/两项量化研究复现指南.pdf',false,'站内阅读 A/B 复现指南 PDF')}${previewButton('Github项目/来源与校验.md')}${previewButton('5-6周/公开项目复现/结果/交互曲线.html',true,'站内打开 GOOG 交互曲线')}</div>

 <section class="sandboxCard pane">
  <div><strong>${ic('plus',17)} 一键新建个人实验目录（永不污染原仓库！）</strong><p class="small">自动在 <code>量化入门实战/个人实验/</code> 生成带时间戳的独立目录，新建后可在「资料库 → 个人实验」直接编辑和运行！</p></div>
  <div class="sandboxForm"><select id="sbProj"><option value="A">项目 A · 组合优化</option><option value="C">项目 C · 截面因子</option><option value="B">项目 B · 配对交易</option></select><input id="sbName" type="text" placeholder="实验名，例如 lw_monthly_20bp"><button class="primary" data-act="mkSandbox">新建实验目录</button></div>
  <div id="sbOut" class="small"></div>
 </section>

 ${stages.map(([badge,name,roleTag,desc,check,todo,jobIdx,start,advJob,advLabel])=>{
 const folder=jobIdx>=3?C.extra[jobIdx-3]:C.files[jobIdx+1];
 const files=(C.outputs||[]).filter(p=>p.startsWith(folder+'/'));
 const summary=files.find(p=>fileName(p)===check);
 const stamp=store.runs[jobIdx];
 const isMain=['A','C'].includes(badge);
 const advPath=badge==='A'?'Github项目/A-组合优化/进阶扩展_滚动再平衡与成本敏感性.py':badge==='B'?'Github项目/B-配对交易/进阶扩展_滚动斜率与资金收益率审计.py':'';
 return `<section class="project pane ${isMain?'projMain':''}"><div class="projectTop"><span class="stageNum">${badge}</span><div><div class="eyelabel">${esc(roleTag)}</div><h2>${name}</h2></div><span class="grow"></span>
 ${advJob!==null?`<button class="plain" data-act="job" data-n="${advJob}" ${busy?'disabled':''}>${ic('zap',14)}${runJob===advJob?'运行中…':advLabel}</button>`:''}
 <button class="primary" data-act="job" data-n="${jobIdx}" ${busy?'disabled':''}>${ic('play',14)}${runJob===jobIdx?'正在运行…':'运行基线实验'}</button></div><p>${desc}</p>
 <div class="links">${badge!=='C'?`<a href="#${jobIdx>=3?'github':'day'}/${start}">${ic('book',16)}分步编程</a>`:''}${previewButton(C.scripts[jobIdx],false,'查看基线源码')}${advPath?previewButton(advPath,false,'查看进阶源码'):''}${jobIdx===1?'<a href="#review/0">六步复核</a>':''}${badge==='C'?previewButton('Github项目/C-截面因子入门/README.md',false,'项目 C 说明'):previewButton('Github项目/个人复现记录.md')}</div>
 <div class="resultBox" id="job${jobIdx}"><div class="flex wrap"><b>${stamp?'最近运行 · '+esc(stamp):'预置或待运行结果'}</b>${summary?previewButton(summary,true,'查看汇总表'):'<span class="small">点击上方“运行基线实验”生成结果</span>'}</div><p>${todo}</p>${files.length?`<details><summary>全部结果文件（${files.length}）</summary><div class="links">${files.map(p=>previewButton(p,true)).join('')}</div></details>`:''}
 ${outputs['job'+jobIdx]?'<details open><summary>本次基线运行日志</summary>'+resultHTML(outputs['job'+jobIdx])+'</details>':''}
 ${advJob!==null&&outputs['job'+advJob]?'<details open><summary>本次进阶扩展运行日志（结果已写入 个人实验/）</summary>'+resultHTML(outputs['job'+advJob])+'</details>':''}</div></section>`}).join('')}
 </div>`;
}
async function project(i){
 if(busy)return;
 runJob=i;runState(true);lab();
 let r;try{r=await execute({project:i})}catch(e){r={error:e.message}}
 if(!r.error){store.runs[i]=new Date().toLocaleString('zh-CN');save()}
 outputs['job'+i]=r;runJob=-1;runState(false);if(view==='lab'){lab();const el=$('#job'+i);if(el)el.scrollIntoView({block:'nearest'})}
 notify(r.error?'运行出错，请查看日志。':'运行完成，已刷新结果！');
}
async function makeSandbox(){
 $('#sbOut').innerHTML='<span class="ok">云端版说明：</span> 新建本地硬盘沙盒目录需在你的电脑上使用 <code>量化入门实战/启动学习网站.command</code>（8796）→ 项目实验室，或在终端运行 <code>python3 量化入门实战/Github项目/新建个人实验.py</code>。';
}

/* ===== 全量静态资料库（同步自本地 量化入门实战/，可在本地运行同步脚本一键更新到 GitHub） ===== */
async function refreshLib(){
 const resp=await fetch('./data/library.json');
 const d=await resp.json();
 libItems=d.items||[];
 C.resources=libItems.map(x=>x.path);
}
async function library(){
 main.innerHTML=`<div class="widePage"><div class="pageTitle"><div><div class="eyelabel">全量动态索引 · 实时覆盖 量化入门实战/ 所有文件</div><h1>资料库与上传中心</h1><p>所有 PDF、7 本 Jupyter 笔记本（网页逐格运行）、Markdown、脚本、CSV 和你后续新增的资料都在这里。</p></div>
 <div class="links"><button class="plain" data-act="refreshLib">${ic('refresh',15)}刷新扫描</button><button class="plain" data-act="openNewDoc">${ic('plus',15)}新建 MD 笔记</button><button class="plain" data-act="search">${ic('search',15)}搜 56 天课程</button></div></div>
 <div class="libTabs">${['全部资料（动态扫描）','命令与排错速查'].map((t,i)=>`<button class="${i===libraryTab?'active':''}" data-act="lib" data-n="${i}">${t}</button>`).join('')}</div><div id="libBody"></div></div>`;
 if(libraryTab===1){
  $('#libBody').innerHTML=`<div class="refRow"><select id="refChoice" aria-label="选择速查表">${C.refs.map((r,i)=>`<option value="${i}" ${refId===i?'selected':''}>${esc(r[0])}</option>`).join('')}</select><input type="search" id="refSearch" placeholder="在全部速查表中搜索，例如 rolling"></div><div id="refData"></div>`;
  $('#refChoice').onchange=e=>{refId=+e.target.value;$('#refSearch').value='';references('')};
  $('#refSearch').oninput=e=>references(e.target.value);references('');return;
 }
 $('#libBody').innerHTML=`
 <section class="uploadZone pane" id="uploadZone">
  <div class="flex wrap"><div><strong>${ic('upload',17)} 添加新资料到云端站点</strong><p class="small">GitHub Pages 是纯静态网站：新增 PDF/Notebook 请先放入本地 <code>量化入门实战/新增资料/</code>，再双击 <code>云端量化学习站/一键更新并同步到GitHub.command</code> 自动发布；快速 Markdown 笔记可直接点右上角「新建 MD 笔记」存入浏览器并同步到私密 Gist！</p></div>
  <div class="uploadControls"><a class="primary uploadBtn" href="../sync.html">${ic('upload',15)}前往云端同步中心</a></div></div>
  <div id="upStatus" class="small"></div>
 </section>
 <div id="nbShortcuts"></div>
 <div class="libFilters"><input type="search" id="fileSearch" placeholder="搜索文件名、路径、后缀（如 ipynb、pdf、RankIC）" value="${esc(libQuery)}"><select id="extFilter"><option value="ALL">全部格式</option><option value="pdf">PDF 教材</option><option value="ipynb">Jupyter 笔记本</option><option value="md">Markdown 文档</option><option value="py">Python 脚本</option><option value="csv">CSV 数据表</option><option value="html">交互 HTML</option><option value="png">图片</option></select></div>
 <div id="grpChips" class="chipBar"></div>
 <div id="fileList"><p class="small">正在实时扫描文件夹…</p></div>`;
 $('#fileSearch').oninput=e=>{libQuery=e.target.value;renderLibList()};
 $('#extFilter').value=libExtFilter;$('#extFilter').onchange=e=>{libExtFilter=e.target.value;renderLibList()};
 await refreshLib();
 renderLibList();
}
async function uploadFile(){notify('静态云端站点请在本地放入 量化入门实战/新增资料/ 后运行 一键更新并同步到GitHub.command')}
function renderLibList(){
 const nbs=libItems.filter(x=>x.ext==='ipynb');
 if($('#nbShortcuts'))$('#nbShortcuts').innerHTML=nbs.length?`<div class="shortcutRow"><b>${ic('code',15)} 全部 ${nbs.length} 本 Jupyter 笔记本（点开直接逐格运行）：</b>${nbs.map(x=>`<button class="chip" data-act="file" data-name="${esc(x.path)}" data-work="0">${esc(x.name)}</button>`).join('')}</div>`:'';
 const groups=['ALL',...new Set(libItems.map(x=>x.group))];
 if($('#grpChips'))$('#grpChips').innerHTML=groups.map(g=>`<button class="chip ${libGroupFilter===g?'on':''}" data-act="libGrp" data-id="${esc(g)}">${g==='ALL'?'全部 ('+libItems.length+')':esc(g)+' ('+libItems.filter(x=>x.group===g).length+')'}</button>`).join('');
 const q=libQuery.trim().toLowerCase();
 const filtered=libItems.filter(x=>{
  if(libGroupFilter!=='ALL'&&x.group!==libGroupFilter)return false;
  if(libExtFilter!=='ALL'&&x.ext!==libExtFilter&&!(libExtFilter==='png'&&['jpg','jpeg','webp','svg','gif'].includes(x.ext)))return false;
  if(q&&!(x.path+' '+x.ext).toLowerCase().includes(q))return false;
  return true;
 });
 const order=['新增资料','个人实验','(根目录)','1-2周','3-4周','5-6周','7-8周','Github项目'];
 const present=[...new Set(filtered.map(x=>x.group))].sort((a,b)=>(order.indexOf(a)+1||99)-(order.indexOf(b)+1||99));
 $('#fileList').innerHTML=`<p class="small">共匹配 ${filtered.length} / ${libItems.length} 份文件。点击任意 PDF / Notebook / MD / CSV / PY / HTML / 图片均可直接在站内打开！</p>`+
 present.map(g=>{
  const rows=filtered.filter(x=>x.group===g);
  return `<h3>${esc(g)}（${rows.length}）</h3><div class="fileGroup pane">${rows.map(x=>`<div class="fileRow"><span class="type">${esc(x.ext.toUpperCase()||'FILE')}</span><div>${previewButton(x.path,false,x.name)}<small>${esc(x.path)} · ${fmtSize(x.size)} · ${esc(x.mtime)}</small></div>
   ${x.runnable?`<button class="plain smBtn" data-act="runFile" data-name="${esc(x.path)}">${ic('play',13)}运行</button>`:''}
   ${x.deletable?`<button class="iconBtn" data-act="delUserFile" data-name="${esc(x.path)}" title="删除此新增文件">${ic('trash',15)}</button>`:''}
   <a aria-label="下载 ${esc(x.name)}" title="下载" class="download" download href="${fileURL(x.path)}">${ic('download',17)}</a></div>`).join('')}</div>`;
 }).join('')||'<p class="noDraft">没有匹配的文件。</p>';
}
function references(q){
 q=q.trim().toLowerCase();
 $('#refData').innerHTML=C.refs.map(([name,sub,cols,all,...tails],i)=>{
 if(!q&&refId!==i)return '';
 const r=all.filter(row=>!q||row.join(' ').toLowerCase().includes(q));if(!r.length)return '';
 return `<h2>${fmt(name)}</h2><p>${fmt(sub)}</p>${table(cols,r)}${q?'':tails.map(t=>'<p>'+fmt(t)+'</p>').join('')}`
 }).join('')||'<p>没有匹配的命令，请试试其他关键词。</p>';
}
function openNewDoc(){
 dialog('新建本地 Markdown 学习笔记',`<div class="formGrid">
  <label>文件名（自动保存到 新增资料/笔记MD/）<input id="ndocTitle" placeholder="例如：协方差收缩读书笔记"></label>
  <label>正文（支持 Markdown 表格、标题、代码块）<textarea id="ndocBody" class="bigArea"># 标题\n\n- 核心收获：\n- 易错点与反例：\n- 下次复盘问题：\n</textarea></label>
  <div class="flex"><span class="small">保存为真实 .md 文件，清浏览器缓存也不会丢！</span><button class="primary" data-act="saveNewDoc">保存到本地并收录</button></div>
 </div>`,true);
}
async function saveNewDoc(){
 const title=($('#ndocTitle').value.trim()||'学习笔记').replace(/[\\/:*?"<>|]/g,'_');
 const fname=title.endsWith('.md')?title:title+'.md';
 const content=$('#ndocBody').value;
 const key='云端笔记/'+fname;
 store.docs[key]=content;save();download(fname,content);
 $('#modal').close();notify('已保存到浏览器笔记（可同步 GitHub）并触发 .md 下载！');
}

/* ===== 统一内嵌阅读器：PDF / HTML / 图片 / IPYNB（浏览器 Pyodide 逐格运行！） / CSV / MD / PY ===== */
async function openFile(path,work=false,pdfPage=0){
 if(!path)return;
 const url=fileURL(path);
 const ext=path.split('.').pop().toLowerCase();
 docsKey=path;
 const head=`<div class="flex wrap viewerBar"><a class="textLink" target="_blank" rel="noopener" href="${url}${pdfPage?'#page='+pdfPage:''}">${ic('link',15)}新标签打开</a><a class="textLink" href="${url}" download>${ic('download',15)}下载</a></div>`;
 if(ext==='pdf'){
  if(C.excludePdfs){
   dialog(fileName(path),'<p class="small">当前公开部署已排除 PDF 文件（<code>--exclude-pdfs</code>）。请在本地 8796 网站阅读原 PDF，或改用含 PDF 的构建。</p>',false);return;
  }
  dialog(fileName(path),head+`<iframe class="docFrame" src="${url}${pdfPage?'#page='+pdfPage:''}" title="${esc(fileName(path))}"></iframe>`,true);
  return;
 }
 if(['html','htm'].includes(ext)){
  dialog(fileName(path),head+`<iframe class="docFrame" sandbox="allow-scripts allow-downloads" src="${url}" title="${esc(fileName(path))}"></iframe>`,true);
  return;
 }
 if(['png','jpg','jpeg','webp','svg','gif'].includes(ext)){
  dialog(fileName(path),head+`<div class="imgStage"><img src="${url}" alt="${esc(fileName(path))}"></div>`,true);
  return;
 }
 if(['whl','zip','xlsx','xls','docx'].includes(ext)){
  dialog(fileName(path),head+`<p class="small">该格式（.${esc(ext)}）请在上方点击「下载」后用本机应用打开。</p>`,false);
  return;
 }
 dialog(fileName(path),'<p>正在读取…</p>',true);
 const resp=await fetch(url);
 if(!resp.ok){$('#dialogBody').innerHTML=head+'<p class="bad">暂无法预览该文件（若为 PDF 可能已按公开模式排除）。</p>';return}
 if(docsKey!==path||!$('#modal').open)return;

 if(ext==='csv'){
  const allRows=parseCSVClient(await resp.text());
  let rows=allRows.slice(1);const cols=allRows[0]||[];let offset=0;
  $('#dialogBody').innerHTML=head+`<div class="flex wrap csvTools"><input type="search" id="rowQuery" placeholder="筛选日期或内容"><div class="flex"><button class="plain" id="csvBack">上一页</button><span id="csvCount"></span><button class="plain" id="csvNext">下一页</button></div></div><div id="csv"></div>`;
  function show(){$('#csv').innerHTML=table(cols,rows.slice(offset,offset+80));$('#csvCount').textContent=`${rows.length?offset+1:0}–${Math.min(offset+80,rows.length)} / ${rows.length}`;$('#csvBack').disabled=!offset;$('#csvNext').disabled=offset+80>=rows.length}
  $('#rowQuery').oninput=e=>{const q=e.target.value.toLowerCase();rows=allRows.slice(1).filter(row=>row.join(' ').toLowerCase().includes(q));offset=0;show()};
  $('#csvBack').onclick=()=>{offset-=80;show()};$('#csvNext').onclick=()=>{offset+=80;show()};show();
  return;
 }
 if(ext==='ipynb'){
  const raw=await resp.json();
  const dir=path.includes('/')?path.slice(0,path.lastIndexOf('/')):'';
  nbState={path,dir,cells:parseIpynbClient(raw)};
  renderNotebook(head);
  return;
 }
 const text=await resp.text();
 const localTplEditable=templates.includes(path);
 const runBtn=ext==='py'?`<button class="primary smBtn" data-act="runFile" data-name="${esc(path)}">${ic('play',14)}在浏览器试运行</button>`:'';
 const editBtn=localTplEditable?`<button class="primary smBtn" id="btnTplEdit">填写个人副本（浏览器可同步）</button>`:'';
 $('#dialogBody').innerHTML=`<div class="flex wrap viewerBar">${head}${runBtn}${editBtn}</div><div id="fileRunOut"></div>`+(ext==='md'?`<article class="markdown">${md(text)}</article>`:`<pre class="source">${esc(text)}</pre>`);
 if($('#btnTplEdit'))$('#btnTplEdit').onclick=()=>{
  $('#dialogBody').innerHTML=`<div class="flex wrap viewerBar"><span>自动保存在浏览器，可通过「云端同步」同步到 GitHub。</span><button class="primary" data-act="saveDoc">下载我的副本</button></div><textarea id="document">${esc(store.docs[path]??text)}</textarea>`;
  $('#document').oninput=e=>{store.docs[path]=e.target.value;save()};$('#document').focus();
 };
}
function renderNotebook(head){
 const cells=nbState.cells;
 $('#dialogBody').innerHTML=head+`<div class="band" style="margin:8px 0 14px">${ic('code',18)}<div><b>内嵌 Jupyter 笔记本阅读与运行器</b>（无需打开 JupyterLab！）· 当前工作目录：<code>${esc(nbState.dir)}</code> · 共 ${cells.length} 格。每格独立运行，需联动变量请合并到同一格执行。</div></div>`+
 cells.map((c,i)=>c.type==='markdown'?`<div class="nbMd markdown">${md(c.source)}</div>`:
 `<div class="nbCell pane"><div class="nbHead"><span>In [${c.count??i}]</span><button class="primary smBtn" data-act="runNbCell" data-n="${i}">${ic('play',13)}在网页运行此格</button></div>
 <textarea class="nbSrc" id="nbSrc${i}">${esc(c.source)}</textarea>
 <div id="nbOut${i}">${c.output?`<div class="nbSaved"><small>原笔记本保存输出：</small><pre>${esc(c.output)}</pre></div>`:''}</div></div>`).join('');
}
async function runNbCell(i){
 const src=$('#nbSrc'+i).value,outBox=$('#nbOut'+i);
 outBox.innerHTML='<div class="small" style="padding:8px">正在用浏览器 Python（Pyodide）运行…</div>';
 const r=await execute({nbDir:nbState.dir,src});
 outBox.innerHTML='<div style="padding:10px">'+resultHTML(r)+'</div>';
}
async function runUserScript(rel){
 const outBox=$('#fileRunOut');
 if(outBox)outBox.innerHTML='<div class="small">正在用浏览器 Python 运行 '+esc(rel)+'…</div>';
 const src=await (await fetch(fileURL(rel))).text();
 const dir=rel.includes('/')?rel.slice(0,rel.lastIndexOf('/')):'';
 const r=await window.QuantPy.runEval({src,setup:[],preloadFiles:collectReferencedFiles(src,dir),filesBase:'./files/',cwd:dir});
 if(outBox){outBox.innerHTML=`<div class="resultBox" style="margin-bottom:14px"><b>运行结果</b>${resultHTML(r)}</div>`}
 else dialog('运行结果：'+fileName(rel),`<div class="resultBox">${resultHTML(r)}</div>`,true);
 notify(r.error?'脚本出错，请查看日志':'脚本运行完成！');
}
function md(s){
 const lines=s.split('\n');let html='';let inCode=false;let codeBuf=[];let inDisplay=false;let dispBuf=[];
 for(let i=0;i<lines.length;i++){
  const raw=lines[i];
  if(!inDisplay&&raw.trim().startsWith('```')){
   if(inCode){html+=`<pre class="source">${esc(codeBuf.join('\n'))}</pre>`;codeBuf=[];inCode=false}
   else inCode=true;
   continue;
  }
  if(inCode){codeBuf.push(raw);continue}
  if(inDisplay){
   dispBuf.push(raw);
   if(raw.trim().includes('$$')){html+=`<div class="knowFormula knowLatex">${fmtMath(dispBuf.join('\n'))}</div>`;dispBuf=[];inDisplay=false}
   continue;
  }
  const t=raw.trim();if(!t)continue;
  if((t.match(/\$\$/g)||[]).length===1){dispBuf=[raw];inDisplay=true;continue}
  if(t.startsWith('$$')&&t.endsWith('$$')&&t.length>4){html+=`<div class="knowFormula knowLatex">${fmtMath(t)}</div>`;continue}
  if(t.startsWith('|')&&lines[i+1]?.trim().startsWith('|---')){
   const row=ln=>ln.trim().slice(1,-1).split('|').map(v=>v.trim());const cols=row(t),rows=[];i++;
   while(lines[i+1]?.trim().startsWith('|'))rows.push(row(lines[++i]));
   html+=table(cols,rows);continue;
  }
  if(t.startsWith('![')&&t.includes('分段净值.png')){html+='<img alt="三阶段净值" src="'+fileURL('7-8周/研究结果/分段净值.png')+'">';continue}
  const mdLink=s=>fmt(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,label,rel)=>{
   if(rel==='http://127.0.0.1:8765/')return '<a href="./simulator.html" target="_blank" rel="noopener">浏览器模拟交易台</a>';
   if(rel.startsWith('https://')||rel.startsWith('http://'))return `<a target="_blank" rel="noopener noreferrer" href="${rel}">${label}</a>`;
   try{
    const baseParts=(docsKey||'').split('/').slice(0,-1);
    const segs=decodeURIComponent(rel.split('#')[0]).split('/');
    for(const seg of segs){if(!seg||seg==='.')continue;if(seg==='..')baseParts.pop();else baseParts.push(seg)}
    const p=baseParts.join('/');
    return `<button class="inlineLink" data-act="file" data-name="${esc(p)}">${label}</button>`;
   }catch{return label}
  });
  if(t.startsWith('- ')||t.startsWith('• ')){
   const items=[];
   while(i<lines.length&&(lines[i].trim().startsWith('- ')||lines[i].trim().startsWith('• '))){items.push(`<li>${mdLink(lines[i].trim().slice(2))}</li>`);i++}
   i--;html+=`<ul class="knowBulletList">${items.join('')}</ul>`;continue;
  }
  const title=t.match(/^(#{1,4})\s+(.*)/),tag=title?'h'+Math.min(4,title[1].length+1):t.startsWith('> ')?'blockquote':'p';
  const body=title?title[2]:t.startsWith('> ')?t.slice(2):t;
  html+=`<${tag}>${mdLink(body)}</${tag}>`;
 }
 if(inCode)html+=`<pre class="source">${esc(codeBuf.join('\n'))}</pre>`;
 return html;
}
function notes(){
 const records=Object.entries(store.notes).filter(([,s])=>s.trim());
 main.innerHTML=`<div class="widePage"><div class="pageTitle"><div><div class="eyelabel">学习记录</div><h1>我的笔记</h1><p>已完成 ${store.done.length} / 56 天 · 微练 ${store.drillsDone.length} / ${(C.drills||[]).length} · 求职里程碑 ${store.careerDone.length} / ${(C.careerChecklist||[]).length} · 投递 ${store.apps.length} 家</p></div><div class="links"><button class="plain" data-act="openNewDoc">${ic('plus',15)}新建本地 .md 笔记</button><button class="plain" data-act="restore">恢复备份</button><button class="primary" data-act="backup">${ic('download',16)}导出全部备份</button><input type="file" hidden id="backupFile" accept=".json"></div></div>
 <div class="band">${ic('bulb',19)}所有随堂笔记、代码草稿、微练进度和自建题目均保存在浏览器，并可通过 <a href="../sync.html"><b>云端同步中心</b></a> 双向同步到你的私密 GitHub Gist（兼容本地 8796 <code>rixu-1 / rixu-2</code> 备份）。</div>
 <h2>项目记录与求职材料</h2><div class="fileGroup pane">${templates.map((p,i)=>`<div class="fileRow">${ic('notes')}<div>${previewButton(p)}<small>${Object.hasOwn(store.docs,p)?'已有个人副本 · 点开后继续填写':'点击打开模板，再选择填写个人副本'}</small></div>${Object.hasOwn(store.docs,p)?btn('docDownload','download','导出个人副本','data-n="'+i+'"'):''}</div>`).join('')}</div>
 <div class="flex"><h2>随堂笔记</h2><button class="textBtn teal" data-act="allNotes" ${records.length?'':'disabled'}>导出 Markdown</button></div>
 ${records.length?records.map(([n,s])=>`<article class="noteCard pane"><a href="#day/${n}">第 ${n} 天 · ${esc(C.days[n-1].title)} ${ic('right',14)}</a><p>${esc(s)}</p></article>`).join(''):`<p>在“课程学习”里选择“随堂笔记”，记录当天的发现。<a class="textLink" href="#day/${day}">继续学习 ${ic('arrow',15)}</a></p>`}
 <h2>代码草稿</h2><div class="fileGroup pane">${Object.entries(store.drafts).map(([k,v])=>{
 const [n,c]=k.split('.'),r=n==='review';
 return `<details class="draft"><summary>${r?'补充课':('第 '+n+' 天')} · ${c==='-1'?'我的练习':c==='-2'?'参考解法':'示例 '+pad(+c+1)}</summary><pre>${esc(v)}</pre><button data-act="resume" class="textBtn teal" data-key="${esc(k)}">继续编写 ${ic('arrow',14)}</button></details>`
 }).join('')||'<p class="noDraft">修改示例或写下练习后，草稿会出现在这里。</p>'}</div></div>`;
 $('#backupFile').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{
 if(f.size>6000000)throw Error();
 const b=JSON.parse(await f.text());
 if(!['rixu-1','rixu-2'].includes(b.format))throw Error();
 const restored=Object.assign(defaultStore(),b);
 if(!confirm('将用备份替换本浏览器的进度、微练、求职记录和草稿。确认前请先导出当前记录。'))return;
 localStorage.setItem(storageKey,JSON.stringify(restored));store=restored;day=store.day;notes();notify('备份已恢复（兼容旧版 rixu-1）');
 }catch{notify('备份格式不正确或浏览器空间不足，原记录已保留。')}
 };
}
function findCourse(){
 dialog('搜索课程',`<input id="courseQuery" type="search" placeholder="输入天数、概念或命令，例如 13、回撤、rolling"><div id="matches"></div>`);
 const q=$('#courseQuery');
 function show(){
 const term=q.value.toLowerCase().trim();
 $('#matches').innerHTML=C.days.map((d,i)=>{
 if(term&&(/^\d+$/.test(term)?+term!==i+1:!JSON.stringify([d.title,d.topic,d.examples,d.parts,d.task]).toLowerCase().includes(term)))return '';
 return `<button class="match" data-act="go" data-n="${i+1}"><span>DAY ${pad(i+1)}</span><b>${esc(d.title)}</b><em>${esc(priorityInfo[d.priority]?.[0]||'')}</em>${ic('right',16)}</button>`
 }).join('')||'<p>没有找到，请换一个关键词。</p>';
 }
 q.oninput=show;q.focus();show();
}
function help(){
 dialog('云端量化学习中心使用说明',`<article class="markdown"><h3>跨设备打开即学，纯 Python 浏览器直跑</h3><p>1. <b>浏览器端 Pyodide Python</b>：15 道微练、课程示例与 13 本 Jupyter 笔记本均可直接在网页运行（按需加载 <code>numpy / pandas / matplotlib / scipy</code>）。首次运行需下载引擎（约 5–15 秒，之后自动缓存）。</p><p>2. <b>全量资料索引</b>：全部教材 PDF（完整构建时含 11 份）、HTML 交互曲线、CSV 数据表、项目 A/C/B 源码均已整合站内。</p><p>3. <b>跨设备进度同步</b>：点顶部「云端同步」配置 GitHub <b>私密 Gist</b>（推荐），即可在多台电脑同步课程、微练、笔记、自建题与简历草稿。</p><p>4. <b>重型回测说明</b>：依赖 <code>cvxpy / backtesting / statsmodels</code> 的脚本与 <code>校验.py</code> 请在自己电脑双击 <code>量化入门实战/启动学习网站.command</code>（8796）运行。</p></article>`)
}
function planner(){
 dialog('八周学习计划（带优先级分级）',`<div class="planner"><div class="flex wrap"><strong>优先完成绿色「核心必修」34 天，急投可跳过灰色「选做」</strong><button class="inlineLink" data-act="file" data-name="八周学习计划与项目路线.pdf">站内打开八周 PDF</button></div>
 <div class="jump">${C.topics.map((_,i)=>`<button data-act="jump" data-n="${i}">第 ${i+1} 周</button>`).join('')}</div>
 ${C.topics.map((t,i)=>`<section id="week${i}"><h3><span class="wk">第 ${i+1} 周</span>${esc(t)}</h3><p>${fmt(C.targets[i])}</p>
 ${C.days.slice(7*i,7*i+7).map((d,j)=>{const n=i*7+j+1;const pi=priorityInfo[d.priority];return `<button class="match" data-act="go" data-n="${n}"><span>DAY ${pad(n)}</span><b>${esc(d.title)}</b><em><span class="pBadge ${pi[1]}">${pi[0]}</span></em>${ic(store.done.includes(n)?'done':'right',16)}</button>`}).join('')}
 <p class="deliver"><b>本周交付　</b>${fmt(C.deliver[i])}</p></section>`).join('')}</div>`,true);
}
let resumeCell=null;
document.addEventListener('click',async e=>{
 const a=e.target.closest('[data-act]');
 if(e.target.closest('#rail a'))document.body.classList.remove('drawer');
 if(!a)return;
 const {act,id,name}=a.dataset,n=+a.dataset.n;
 try{
 switch(act){
 case 'menu':document.body.classList.toggle('drawer');break;
 case 'search':findCourse();break;
 case 'plan':planner();break;
 case 'jump':$('#week'+n).scrollIntoView({block:'start'});break;
 case 'help':help();break;
 case 'close':$('#modal').close();break;
 case 'go':$('#modal').close();document.body.classList.remove('drawer');go(n);break;
 case 'track':store.track=id;save();renderToday();notify('已切换学习节奏');break;
 case 'toggleKnowDone':{
  if(!Array.isArray(store.knowDone))store.knowDone=[];
  if(store.knowDone.includes(id))store.knowDone=store.knowDone.filter(x=>x!==id);
  else store.knowDone.push(id);
  save();renderKnowledge();notify(store.knowDone.includes(id)?'已标记本章掌握！':'已取消掌握标记');break;
 }
 case 'toggleSim':showSimInline=!showSimInline;lab();break;
 case 'addApp':{
  const firm=prompt('公司与岗位（例如：九坤 · 量化研究实习）：');if(!firm)break;
  const ver=prompt('简历版本（例如：v0.1 / v1.0-因子版）：','v0.1')||'v0.1';
  const status=prompt('当前状态/备注：','已投递')||'已投递';
  store.apps.unshift({firm,date:new Date().toISOString().slice(0,10),ver,status});save();renderToday();break;
 }
 case 'delApp':if(confirm('删除这条投递记录？')){store.apps.splice(n,1);save();renderToday()}break;
 case 'tab':mode=id;renderRead();break;
 case 'part':setPart(n);break;
 case 'example':choose(n);editor.focus();if(innerWidth<=1000)$('.codePanel').scrollIntoView({block:'start'});break;
 case 'loadSkeleton':choose(-1);if(lesson.skeleton){editor.setValue(lesson.skeleton,-1);notify('已载入填空脚手架，把 ___ 补全后再运行')}break;
 case 'back':setPart(part-1);break;
 case 'forward':if(part+1<(review?6:lesson.parts.length))setPart(part+1);else if(review)location.hash='lab';else{mode='practice';renderRead()}break;
 case 'answer':choose(-2);if(innerWidth<=1000)$('.codePanel').scrollIntoView({block:'start'});break;
 case 'done':if(store.done.includes(day))store.done=store.done.filter(v=>v!==day);else store.done.push(day);save();sidebar();dayControls();notify(store.done.includes(day)?'已完成第 '+day+' 天':'已撤销完成标记');break;
 case 'prevDay':go(day-1);break;
 case 'nextDay':if(day===56)location.hash='notes';else go(day+1);break;
 case 'run':await runCode();break;
 case 'copy':await navigator.clipboard.writeText(editor.getValue());notify('代码已复制');break;
 case 'copyAi':await navigator.clipboard.writeText(aiPrompt(review?'六步复核':lesson.title,editor.getValue(),outputs[currentKey]?.error||''));notify('已复制苏格拉底式 AI 提问模板');break;
 case 'pickDrill':drillId=id;renderDrills();break;
 case 'dmode':store.drillMode=id;save();renderDrills();break;
 case 'resetDrill':if(confirm('还原当前模式的初始代码？')){drillEditor.setValue(drillInitial,-1);delete drillOut[drillId];showDrillResult()}break;
 case 'copyDrillAi':{const cur=(C.drills||[]).find(x=>x.id===drillId);await navigator.clipboard.writeText(aiPrompt(cur?.title||'',drillEditor?.getValue()||'',drillOut[drillId]?.error||''));notify('已复制防剧透 AI 提问模板');break}
 case 'runDrill':await runDrill();break;
 case 'openNewDrill':openNewDrill();break;
 case 'saveNewDrill':await saveNewDrill();break;
 case 'mkSandbox':await makeSandbox();break;
 case 'refreshLib':await refreshLib();renderLibList();notify('已重新扫描文件夹（'+libItems.length+' 份）');break;
 case 'libGrp':libGroupFilter=id;renderLibList();break;
 case 'openNewDoc':openNewDoc();break;
 case 'saveNewDoc':await saveNewDoc();break;
 case 'delUserFile':notify('静态云端站点暂不支持直接删硬盘文件，请到本地新增资料/ 删除后再同步。');break;
 case 'runNbCell':await runNbCell(n);break;
 case 'runFile':await runUserScript(name);break;
 case 'download':{
 const before=review?C.review.slice(0,cell).map(e=>e.src):[...C.days.slice(Math.floor((day-1)/14)*14,day-1).flatMap(d=>d.examples.slice(0,d.core)),...lesson.examples.slice(0,cell<0?lesson.core:cell)];
 if(!review&&cell===lesson.ghCell)before.length=0;
 const cwd=review?'5-6周/公开项目复现':C.files[Math.floor((day-1)/14)];
 const context=['# 使用本机 Python，在“学习网站/实验工作区/'+cwd+'”中运行。',...before,'# 以下是当前代码格',editor.getValue()];
 download('日序量化-'+currentKey+'.py',context.join('\n\n'));break;
 }
 case 'expand':document.body.classList.toggle('full');editor.resize();break;
 case 'reset':if(editor.getValue()===initial||confirm('还原当前代码格？编辑过的内容将被替换。')){editor.setValue(initial,-1);delete outputs[currentKey];showResult()}break;
 case 'clear':if(!outputs[currentKey]?.waiting){delete outputs[currentKey];showResult()}break;
 case 'job':await project(n);break;
 case 'file':await openFile(name,a.dataset.work==='1');break;
 case 'lib':libraryTab=n;library();break;
 case 'saveDoc':download('我的-'+fileName(docsKey),$('#document').value);break;
 case 'docDownload':download('我的-'+fileName(templates[n]),store.docs[templates[n]]);break;
 case 'backup':download('日序量化-学习备份.json',JSON.stringify({...store,format:'rixu-2'},null,2));break;
 case 'restore':$('#backupFile').click();break;
 case 'allNotes':download('日序量化-随堂笔记.md',Object.entries(store.notes).filter(([,s])=>s.trim()).map(([n,s])=>'## 第 '+n+' 天　'+C.days[n-1].title+'\n\n'+s).join('\n\n'));break;
 case 'exportNote':download('第'+day+'天-'+lesson.title+'.md',store.notes[day]||'');break;
 case 'resume':{const [n,c]=a.dataset.key.split('.');resumeCell=+c;location.hash=n==='review'?'review/'+c:'day/'+n;break}
 }
 }catch(err){notify('操作未完成。'+err.message)}
});
window.addEventListener('keydown',e=>{if(e.key==='Escape'){document.body.classList.remove('drawer','full');editor?.resize();drillEditor?.resize()}});
window.addEventListener('hashchange',()=>{
 $('#modal').close();navigate();
 if(resumeCell!==null&&editor){if(resumeCell===-2){mode='practice';renderRead()}choose(resumeCell,true);resumeCell=null}
});
fetch('./data/course.json').then(r=>r.json()).then(data=>{
 data.drills=[...(data.drills||[]),...loadCustomDrills()];
 C=data;navigate();
}).catch(e=>{
 main.innerText='云端课程数据载入失败。请确认通过 HTTP 服务或 GitHub Pages 打开（不要直接双击 file:// HTML）。'+e.message
});
