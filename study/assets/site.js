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
const defaultStore=()=>({day:1,done:[],notes:{},drafts:{},docs:{},parts:{},runs:{},track:'sprint4',careerDone:[],apps:[],drillsDone:[],drillDrafts:{},drillMode:'skeleton',onlyCore:false,knowDone:[],knowNotes:{},labDone:[],labReports:{},dailyLog:{}});
let todayBarMode='modules';
const hzDayKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function logStudy(delta=1){
 const k=hzDayKey();
 if(!store.dailyLog||typeof store.dailyLog!=='object')store.dailyLog={};
 store.dailyLog[k]=Math.max(0,(Number(store.dailyLog[k])||0)+delta);
}
function hzSmooth(pts){
 if(!pts.length)return '';
 let d=`M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
 for(let i=0;i<pts.length-1;i++){
  const p0=pts[i],p1=pts[i+1],cx=(p0[0]+p1[0])/2;
  d+=` C ${cx.toFixed(1)} ${p0[1].toFixed(1)}, ${cx.toFixed(1)} ${p1[1].toFixed(1)}, ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
 }
 return d;
}
function hzSplineSvg(actual,target){
 const W=460,H=184,L=24,R=20,T=26,B=28,cw=W-L-R,ch=H-T-B;
 const map=arr=>arr.map((v,i)=>[L+(cw*i)/(arr.length-1),T+ch*(1-Math.max(0,Math.min(100,v))/100)]);
 const a=map(actual),t=map(target),ap=hzSmooth(a),tp=hzSmooth(t);
 const area=`${ap} L ${a[a.length-1][0].toFixed(1)} ${(T+ch).toFixed(1)} L ${a[0][0].toFixed(1)} ${(T+ch).toFixed(1)} Z`;
 const hi=Math.max(0,actual.reduce((b,v,i)=>v>0?i:b,0)),[hx,hy]=a[hi];
 const px=Math.max(L+2,Math.min(W-R-54,hx-27)),py=Math.max(4,hy-30);
 return `<svg class="hzSvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="8周累计学习曲线">
  <defs><linearGradient id="hzSpArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4318ff" stop-opacity=".16"/><stop offset="100%" stop-color="#4318ff" stop-opacity=".01"/></linearGradient></defs>
  ${[0,50,100].map(g=>`<line x1="${L}" y1="${(T+ch*(1-g/100)).toFixed(1)}" x2="${W-R}" y2="${(T+ch*(1-g/100)).toFixed(1)}" stroke="#edf2fa"/>`).join('')}
  <path d="${area}" fill="url(#hzSpArea)"/>
  <path d="${tp}" fill="none" stroke="#39b8ff" stroke-width="2.5" stroke-dasharray="5 4" stroke-linecap="round"/>
  <path d="${ap}" fill="none" stroke="#4318ff" stroke-width="3.2" stroke-linecap="round"/>
  <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6" fill="#fff" stroke="#4318ff" stroke-width="3"/>
  <rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="54" height="22" rx="7" fill="#4318ff"/>
  <text x="${(px+27).toFixed(1)}" y="${(py+14.5).toFixed(1)}" text-anchor="middle" font-size="11" fill="#fff" font-weight="700">${Math.round(actual[hi])}%</text>
  ${actual.map((_,i)=>`<text x="${a[i][0].toFixed(1)}" y="${H-7}" text-anchor="middle" font-size="11" fill="#8e9bbf" font-weight="600">W${i+1}</text>`).join('')}
 </svg>`;
}
function hzStackedWeeksSvg(){
 const W=440,H=184,L=14,R=14,T=14,B=28,ch=H-T-B,bw=20,step=(W-L-R)/8;
 const doneSet=new Set(store.done||[]),defs=[],cols=[];
 for(let w=0;w<8;w++){
  let dCnt=0,cRem=0;
  for(let j=0;j<7;j++){const n=w*7+j+1;if(doneSet.has(n))dCnt++;else if(C.days[n-1]?.priority==='core')cRem++}
  const x=L+step*w+(step-bw)/2,hD=(dCnt/7)*ch,hC=(cRem/7)*ch,yD=T+ch-hD,yC=yD-hC;
  defs.push(`<clipPath id="hzWk${w}"><rect x="${x.toFixed(1)}" y="${T}" width="${bw}" height="${ch}" rx="7"/></clipPath>`);
  cols.push(`<g><title>第 ${w+1} 周：已完成 ${dCnt}/7 天 · 核心待学 ${cRem} 天</title>
   <rect x="${x.toFixed(1)}" y="${T}" width="${bw}" height="${ch}" rx="7" fill="#eff4fb"/>
   <g clip-path="url(#hzWk${w})">${hC>0?`<rect x="${x.toFixed(1)}" y="${yC.toFixed(1)}" width="${bw}" height="${(hC+1).toFixed(1)}" fill="#6ad2ff"/>`:''}${hD>0?`<rect x="${x.toFixed(1)}" y="${yD.toFixed(1)}" width="${bw}" height="${(hD+1).toFixed(1)}" fill="#4318ff"/>`:''}</g>
   <text x="${(x+bw/2).toFixed(1)}" y="${T+ch+18}" text-anchor="middle" font-size="11" fill="#8e9bbf" font-weight="600">W${w+1}</text>
  </g>`);
 }
 return `<svg class="hzSvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="8周进度堆叠柱状图"><defs>${defs.join('')}</defs>${cols.join('')}</svg>`;
}
function hzBarsSvg(items,maxVal){
 const W=390,H=172,L=10,R=10,T=22,B=26,ch=H-T-B,step=(W-L-R)/Math.max(1,items.length);
 const bw=Math.min(26,Math.floor(step*0.56)),sMax=Math.max(1,maxVal);
 return `<svg class="hzSvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="柱状进度统计">
  <defs><linearGradient id="hzBGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4318ff"/><stop offset="100%" stop-color="#a78bfa"/></linearGradient></defs>
  ${items.map((it,i)=>{
   const x=L+step*i+(step-bw)/2,h=it.val>0?Math.max(8,(it.val/sMax)*ch):4,y=T+ch-h;
   return `<g><title>${esc(it.tip||`${it.label}：${it.val}`)}</title>
    <rect x="${x.toFixed(1)}" y="${T}" width="${bw}" height="${ch}" rx="7" fill="#f4f7fe"/>
    <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="7" fill="${it.val>0?(it.fill||'url(#hzBGrad)'):'#dbe4f5'}"/>
    <text x="${(x+bw/2).toFixed(1)}" y="${Math.max(12,y-5).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="#1b2559" font-weight="700">${esc(it.display??it.val)}</text>
    <text x="${(x+bw/2).toFixed(1)}" y="${T+ch+17}" text-anchor="middle" font-size="11" fill="#8e9bbf" font-weight="600">${esc(it.label)}</text>
   </g>`;
  }).join('')}
 </svg>`;
}
function hzPieSvg(done,doing,todo){
 const tot=Math.max(1,done+doing+todo),cx=72,cy=72,r=58;
 const parts=[{v:done,c:'#4318ff',l:'已完成'},{v:doing,c:'#6ad2ff',l:'草稿/进行中'},{v:todo,c:'#eff4fb',l:'未开始'}].filter(p=>p.v>0);
 if(parts.length===1)return `<svg width="144" height="144" viewBox="0 0 144 144" role="img" aria-label="完成占比饼图"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${parts[0].c}" stroke="#fff" stroke-width="2"><title>${parts[0].l}：${parts[0].v}</title></circle></svg>`;
 let ang=-Math.PI/2;
 return `<svg width="144" height="144" viewBox="0 0 144 144" role="img" aria-label="完成占比饼图">${parts.map(p=>{
  const f=p.v/tot,end=ang+f*Math.PI*2;
  const x1=cx+r*Math.cos(ang),y1=cy+r*Math.sin(ang),x2=cx+r*Math.cos(end),y2=cy+r*Math.sin(end);
  ang=end;
  return `<path d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${f>0.5?1:0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${p.c}" stroke="#fff" stroke-width="2"><title>${p.l}：${p.v} (${Math.round(f*100)}%)</title></path>`;
 }).join('')}</svg>`;
}
function renderTodayViz(){
 const knowTot=(C.knowledge||[]).reduce((s,d)=>s+(d.items||[]).length,0)||76;
 const labTot=Object.values(LAB_STEPS).reduce((s,a)=>s+a.length,0)||19;
 const drillTot=(C.drills||[]).length||15;
 const careerTot=(C.careerChecklist||[]).length||1;
 const mods=[
  {label:'主课',name:'主线课程',done:store.done.length,total:56,fill:'#4318ff'},
  {label:'微练',name:'戒AI微练',done:store.drillsDone.length,total:drillTot,fill:'#7c3aed'},
  {label:'知识',name:'知识点汇总',done:(store.knowDone||[]).length,total:knowTot,fill:'#0284c7'},
  {label:'实验',name:'项目实验室',done:(store.labDone||[]).length,total:labTot,fill:'#059669'},
  {label:'求职',name:'求职清单',done:store.careerDone.length,total:careerTot,fill:'#f59e0b'},
 ];
 const totDone=mods.reduce((s,m)=>s+m.done,0),totAll=mods.reduce((s,m)=>s+m.total,0);
 const draftCnt=Object.keys(store.drafts||{}).length+Object.keys(store.drillDrafts||{}).length;
 const doingCnt=Math.min(totAll-totDone,draftCnt);
 const todoCnt=Math.max(0,totAll-totDone-doingCnt);
 const donePct=Math.round((totDone/Math.max(1,totAll))*100);
 const remPct=Math.max(0,100-donePct);
 const actualCum=[];let run=0;
 for(let w=0;w<8;w++){for(let j=1;j<=7;j++)if(store.done.includes(w*7+j))run++;actualCum.push(Math.round(run/56*100))}
 const targetCum=store.track==='sprint4'?[25,50,75,100,100,100,100,100]:store.track==='balanced6'?[17,33,50,67,83,100,100,100]:[12,25,38,50,63,75,88,100];
 let barSection='';
 if(todayBarMode==='daily'){
  const log=store.dailyLog||{},days=[];
  for(let k=6;k>=0;k--){const dt=new Date();dt.setDate(dt.getDate()-k);const key=dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0');days.push({label:(dt.getMonth()+1)+'/'+dt.getDate(),val:Number(log[key]||0),tip:`${key}：完成 ${log[key]||0} 项`})}
  const sum7=days.reduce((s,d)=>s+d.val,0);
  barSection=`<div class="hzBig"><b>${sum7} 项</b><span class="small">近 7 天真实打卡总数</span></div>${hzBarsSvg(days,Math.max(4,...days.map(d=>d.val)))}`;
 }else{
  const mb=mods.map(m=>{const pct=Math.round(m.done/Math.max(1,m.total)*100);return {label:m.label,val:pct,display:pct+'%',fill:m.fill,tip:`${m.name}：${m.done}/${m.total} (${pct}%)`}});
  barSection=`<div class="hzBig"><b>${totDone} / ${totAll}</b><span class="small">全模块累计完成数</span></div>${hzBarsSvg(mb,100)}`;
 }
 return `<section class="hzVizTop">
  <div class="hzVizCard pane">
   <div class="hzVizHead"><div><h3>累计学习进度曲线（实测 vs 节奏目标）</h3><p class="small">按当前节奏（${store.track==='sprint4'?'4 周冲刺':store.track==='balanced6'?'6 周稳扎':'8 周全栈'}）自动绘制参考线</p></div><span class="hzVizIco">↗</span></div>
   <div class="hzBig"><b>${store.done.length} / 56 天</b><span class="hzPillOk">${totPctLabel(donePct)}</span></div>
   ${hzSplineSvg(actualCum,targetCum)}
   <div class="hzLegend"><span><i style="background:#4318ff"></i>实际累计完成率</span><span><i style="background:#39b8ff"></i>目标节奏线</span></div>
  </div>
  <div class="hzVizCard pane">
   <div class="hzVizHead"><div><h3>8 周课程进度堆叠柱状图</h3><p class="small">悬停任意柱条查看当周已完成与核心待学天数</p></div><span class="hzVizIco">▤</span></div>
   ${hzStackedWeeksSvg()}
   <div class="hzLegend"><span><i style="background:#4318ff"></i>已完成</span><span><i style="background:#6ad2ff"></i>核心待学</span><span><i style="background:#dce5f5"></i>其余待学</span></div>
  </div>
 </section>
 <section class="hzVizBot">
  <div class="hzVizCard pane">
   <div class="hzVizHead"><div><h3>${todayBarMode==='daily'?'近 7 天学习打卡柱状图':'各模块完成率柱状图'}</h3><p class="small">每次勾选完成任务自动记入今日打卡</p></div><div class="seg"><button type="button" class="${todayBarMode==='modules'?'on':''}" data-hzbm="modules">模块</button><button type="button" class="${todayBarMode==='daily'?'on':''}" data-hzbm="daily">近7天</button></div></div>
   ${barSection}
  </div>
  <div class="hzVizCard pane">
   <div class="hzVizHead"><div><h3>学习任务完成占比</h3><p class="small">跨主课 / 微练 / 知识点 / 实验室 / 求职清单</p></div><span class="hzVizIco">◔</span></div>
   <div class="hzPieWrap">${hzPieSvg(totDone,doingCnt,todoCnt)}<div class="hzPieFoot"><div><small><span style="color:#4318ff">●</span> 已完成</small><b>${donePct}%</b></div><div><small><span style="color:#6ad2ff">●</span> 未完成</small><b>${remPct}%</b></div></div></div>
  </div>
 </section>`;
}
function totPctLabel(pct){return pct>0?`总进度 ${pct}%`:'开启今日第 1 次打卡'}
function renderKnowBarChart(domains,doneSet){
 const hues=['#4318ff','#0284c7','#059669','#d97706','#e11d48','#7c3aed','#0d9488','#ea580c','#2563eb','#db2777'];
 return `<section class="hzVizCard pane" style="margin-bottom:16px">
  <div class="hzVizHead"><div><h3>${domains.length} 大专题掌握度一览</h3><p class="small">点击任意专题条直达精读 · 与下方彩色卡片实时联动</p></div><span class="hzVizIco">◫</span></div>
  <div class="hzDomBars">${domains.map((d,i)=>{
   const dc=d.items.filter(it=>doneSet.has(it.id)).length,tot=d.items.length,pct=Math.round(dc/Math.max(1,tot)*100),c=hues[i%hues.length];
   return `<a class="hzDomBarRow" href="#knowledge/${esc(d.id)}"><span class="hzDomBarLbl"><i style="background:${c}"></i>${String(i+1).padStart(2,'0')} ${esc(d.title.split('（')[0])}</span><div class="hzDomBarTrack"><b style="width:${pct}%;background:${c}"></b></div><span class="hzDomBarVal" style="color:${c}">${dc}/${tot} (${pct}%)</span></a>`;
  }).join('')}</div>
 </section>`;
}
let store=defaultStore();
try{const raw=JSON.parse(localStorage.getItem(storageKey)||'null');if(raw)store=Object.assign(defaultStore(),raw)}catch{}
let C,day,lesson,part,view,mode,cell,editor,currentKey,initial,weekOpen,toastTimer,review=false,busy=false,outputs={},refId=0,libraryTab=0,docsKey,runJob=-1;
let drillId='d1',drillEditor=null,drillKey=null,drillInitial='',drillOut={};
let libItems=[],libGroupFilter='ALL',libExtFilter='ALL',libQuery='',showSimInline=false,nbState=null;
let knowCat='ALL',knowItem='',knowQuery='';
let labTab='run',labProj='A',labRepProj='A';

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

 ${renderTodayViz()}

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
  if(el.checked){if(!store.careerDone.includes(id)){store.careerDone.push(id);logStudy(1)}}else{store.careerDone=store.careerDone.filter(x=>x!==id);logStudy(-1)}
  save();sidebar();el.closest('.checkRow').classList.toggle('ok',el.checked);
 });
 main.querySelectorAll('[data-hzbm]').forEach(b=>b.onclick=()=>{todayBarMode=b.dataset.hzbm;renderToday()});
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
 if(r.passed===true&&!store.drillsDone.includes(id)){store.drillsDone.push(id);logStudy(1);save();sidebar();notify('恭喜！微练断言全部通过')}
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

  ${renderKnowBarChart(domains,doneSet)}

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

/* ===== 项目实验室：复现工作台 + Step 0–6 复现清单 + 真实结果解读 + 报告撰写工坊 ===== */
const LAB_STEPS={
 A:[
  {id:'A0',tag:'Step 0 · 锁定环境',title:'先跑 SHA-256 校验，再建独立实验沙盒',time:'5 分钟',desc:'不要直接改动 <code>Github项目/A-组合优化/PyPortfolioOpt/</code> 或覆盖 <code>结果/</code> 目录！先点「运行校验.py」确认上游提交 <code>a6638d2</code>（1.6.0）未被污染，再新建个人实验目录。',cmd:'cd "$HOME/Desktop/量化/量化入门实战/Github项目"\n/opt/anaconda3/bin/python3 -B 校验.py\n/opt/anaconda3/bin/python3 -B 新建个人实验.py --project A --name lw_roll_test',file:'Github项目/校验.py'},
  {id:'A1',tag:'Step 1 · 预注册假设',title:'运行前写死问题、指标、对照与失败条件',time:'10 分钟',desc:'防止看图编故事（HARKing）。示例：假设「252 天滚动窗口下，Ledoit-Wolf 收缩最小方差比样本最小方差条件数更低、有效持股数更多、样本外波动更小」；基准为同日买入等权 <code>1/N</code>；若扣费后 LW 夏普与回撤劣于等权，则如实报告样本不支持优化器胜出。',cmd:'',file:'Github项目/个人复现记录.md'},
  {id:'A2',tag:'Step 2 · 读懂输入与基线',title:'精读 复现组合.py 四个函数与数据缺失检查',time:'30 分钟',desc:'重点读 <code>prices()</code>（断言日期递增唯一、价格非负）、<code>original()</code>（README 最大夏普 + 贪心整股分配）、<code>fit()</code>（等权 / 样本最小方差 / LW 收缩 / 最大夏普）和 <code>holdout()</code>（共同日期 <code>896</code> 行按 <code>2017-01-01</code> 切分 <code>576/320</code>）。注意：<code>FB</code> 最早只有 <code>2012-05-18</code>、<code>BABA</code> 为 <code>2014-09-19</code>（存在 6,230 个空值）。',cmd:'/opt/anaconda3/bin/python3 -B A-组合优化/复现组合.py',file:'Github项目/A-组合优化/复现组合.py'},
  {id:'A3',tag:'Step 3 · 关闭黑箱手算',title:'用纸笔或 5 行 Python 复核余款 17.46 与 AMZN=0 股',time:'25 分钟',desc:'打开 <code>原例配置.csv</code>：核对 <code>MA</code>（权重 32.87% × 19 股 × 172.36 = 3,274.84 美元）、总买入 <code>9,982.54</code> 美元 + 余款 <code>17.46</code> 美元 = <code>10,000.00</code> 美元。解释为何 <code>AMZN</code> 理论权重 <code>3.53%</code>（约 352.5 美元）却买了 <code>0</code> 股——单股股价 <code>1,427.05</code> 美元超过整股预算！',cmd:'',file:'Github项目/A-组合优化/结果/原例配置.csv'},
  {id:'A4',tag:'Step 4 · 未来泄漏审计',title:'扰动末日价格 ×1.1，断言训练权重纹丝不动',time:'20 分钟',desc:'在 Python 中复制 <code>p</code>，将最后一天某只股票价格乘以 <code>1.1</code>，再跑 <code>holdout()</code> 断言训练权重 <code>w</code> 完全相等（<code>校验.py</code> 第 30–31 行已写此测试）。同时指出 20 股池仍含事后选股幸存者偏差（如保留 <code>SHLD</code>/<code>GE</code> 等但整体偏向生存下来的美股大盘）。',cmd:'',file:'Github项目/A-组合优化/结果/资产检查.csv'},
  {id:'A5',tag:'Step 5 · 单变量消融实验',title:'改变切分日与运行进阶滚动再平衡脚本',time:'45 分钟',desc:'一次只改一个变量：① 改 <code>--cut 2017-07-01</code> 看训练/评价是否变成 <code>701 / 195</code> 行；② 运行 <code>进阶扩展_滚动再平衡与成本敏感性.py</code>，对比静态切分 vs 滚动再平衡、<code>0/10/20 bp</code> 扣费以及协方差条件数与收缩强度 <code>δ</code>。',cmd:'/opt/anaconda3/bin/python3 -B A-组合优化/复现组合.py --cut 2017-07-01 --out 个人实验/A_七月\n/opt/anaconda3/bin/python3 -B A-组合优化/进阶扩展_滚动再平衡与成本敏感性.py',file:'Github项目/A-组合优化/进阶扩展_滚动再平衡与成本敏感性.py'},
  {id:'A6',tag:'Step 6 · 报告与简历落盘',title:'在「报告撰写工坊」完成一页报告与 STAR 子弹点',time:'30 分钟',desc:'切到上方「报告撰写工坊 → 项目 A」，填入你亲手跑出的滚动再平衡、条件数与换手数据，保留「两个最小方差均跑输等权」的不利结果，导出 <code>.md</code> 报告并提炼 2–3 条可复算简历子弹点。',cmd:'',file:'Github项目/A-组合优化/结果/后段比较.csv'}
 ],
 B:[
  {id:'B0',tag:'Step 0 · 锁定环境',title:'校验 B 仓库提交 632daae 与 13 项上游测试状态',time:'5 分钟',desc:'确认 <code>pairs-trading-research</code>（6 只印度股票，<code>2024-04-01</code> 至 <code>2026-03-30</code>，各 495 条收盘记录）未污染。记住：跑通上游测试 ≠ 没有金融与统计漏洞！',cmd:'cd "$HOME/Desktop/量化/量化入门实战/Github项目"\n/opt/anaconda3/bin/python3 -B 校验.py',file:'Github项目/来源与校验.md'},
  {id:'B1',tag:'Step 1 · 预注册审计目标',title:'先写出你要核查的 3 个统计/工程假设',time:'10 分钟',desc:'明确审计主线：① 原版手续费基数是否正确？② 静态对冲斜率 <code>β</code> 是否含未来价格信息？③ 含未平仓浮盈亏、且只有个位数成交时，结论是否稳健？',cmd:'',file:'Github项目/个人复现记录.md'},
  {id:'B2',tag:'Step 2 · 读懂源码定位 Bug',title:'打开原版 backtest.py / pipeline.py 与 复现配对.py',time:'35 分钟',desc:'对照 <code>复现配对.py</code> 的 <code>audit()</code> 与 <code>split_test()</code>，重点看原版费用为何写成 <code>rate * (|entry_spread| + |exit_spread|)</code>（漏了多空两条腿实际名义金额 <code>y + |β|x</code>），以及 <code>pipeline.py</code> 为何用整个测试区间去拟合静态 <code>β</code>。',cmd:'/opt/anaconda3/bin/python3 -B B-配对交易/复现配对.py',file:'Github项目/B-配对交易/复现配对.py'},
  {id:'B3',tag:'Step 3 · 手算第一笔交易',title:'复核 HDFC_ICICI 首笔价差费用 0.0854 vs 双腿 3.5331 卢比',time:'25 分钟',desc:'打开 <code>原版逐笔核算.csv</code> 第 1 行（<code>2024-11-11</code> 开仓、<code>2024-11-13</code> 平仓）：毛损益 <code>31.29</code> 卢比，价差计费仅 <code>0.0854</code>（净 <code>31.20</code>），真实双腿成交额 <code>1793.37 + 1739.71</code>，按每腿 10 bp 收 <code>3.5331</code> 卢比（差 41 倍！净 <code>27.76</code>）。',cmd:'',file:'Github项目/B-配对交易/结果/原版逐笔核算.csv'},
  {id:'B4',tag:'Step 4 · 样本外与未平仓审计',title:'核查全样本 ADF vs 前段协整 p 值与期末浮亏',time:'30 分钟',desc:'对照 <code>原版与费用对照.csv</code> 与 <code>前估后验.csv</code>：注意 <code>HDFC_ICICI</code> 前段 <code>248</code> 日协整 <code>p=0.00546</code>（<code>β=0.6319</code>），后段 4 笔已平仓赚 <code>+37.21</code> 卢比，但加上期末 1 笔未平仓浮亏后反转为 <strong>−41.99 卢比</strong>！且 <code>AXIS_KOTAK</code> 前段斜率甚至为负 <code>−1.3843</code>。',cmd:'',file:'Github项目/B-配对交易/结果/前估后验.csv'},
  {id:'B5',tag:'Step 5 · 费率翻倍与滚动 β 扩展',title:'跑 --rate 0.002 与进阶滚动 120 日斜率审计',time:'45 分钟',desc:'① 将费率翻倍至 20 bp，确认 4 笔平仓日期完全不变，且 <code>HDFC_ICICI</code> 含浮盈亏从 <code>−41.99</code> 降至 <code>−58.82</code> 卢比；② 运行 <code>进阶扩展_滚动斜率与资金收益率审计.py</code>，将绝对卢比损益归一为可跨配对比较的「双腿名义收益率」。',cmd:'/opt/anaconda3/bin/python3 -B B-配对交易/复现配对.py --rate 0.002 --out 个人实验/B_20bp\n/opt/anaconda3/bin/python3 -B B-配对交易/进阶扩展_滚动斜率与资金收益率审计.py',file:'Github项目/B-配对交易/进阶扩展_滚动斜率与资金收益率审计.py'},
  {id:'B6',tag:'Step 6 · 报告与 90 秒答辩',title:'把“抓出开源代码 3 大硬伤”写成审计报告',time:'30 分钟',desc:'面试官非常喜欢听到你发现真实开源仓库的缺陷！在「报告撰写工坊 → 项目 B」记录双腿费用偏差倍数（54x / 57.5x）、前视泄漏与小样本功效警告。',cmd:'',file:'Github项目/B-配对交易/结果/后段盯市.png'}
 ],
 C:[
  {id:'C0',tag:'Step 0 · 明确边界',title:'确认项目 C 复用本地 20 股且标明小截面局限',time:'5 分钟',desc:'项目 C 100% 离线只读复用 A 的 20 只美股收盘价，补足国内私募最常考的「截面因子闭环」。写报告时务必注明：20 股固定池仅用于验证工程与统计流程，不可外推至 A 股 5000 股实盘。',cmd:'',file:'Github项目/C-截面因子入门/README.md'},
  {id:'C1',tag:'Step 1 · 运行因子闭环',title:'跑通 MOM_60 / LOW_VOL_20 / REV_5 / COMP_EQ',time:'15 分钟',desc:'点击「复现工作台 → C → 运行基线实验」，或在终端执行脚本，生成截面预处理（MAD 去极值 + Z-score）、逐日 Rank IC / ICIR、四分位分层扣费收益与换手率表。',cmd:'/opt/anaconda3/bin/python3 -B C-截面因子入门/截面因子与RankIC实战.py',file:'Github项目/C-截面因子入门/截面因子与RankIC实战.py'},
  {id:'C2',tag:'Step 2 · 截面单日手算核验',title:'随机挑 1 天复算 MAD 去极值 → Z-score → Spearman IC',time:'25 分钟',desc:'取某交易日 20 只股票的 <code>MOM_60</code> 与下一期收益，核对边界 <code>median ± 3 × 1.4826 × MAD</code>、标准化均值 0/标准差 1，并与 <code>scipy.stats.spearmanr</code> 对比误差 &lt; 1e-10。',cmd:'',file:'Github项目/C-截面因子入门/README.md'},
  {id:'C3',tag:'Step 3 · 负控制反例验证',title:'检查前视泄漏（IC 暴涨）与代码错配（IC 归零）',time:'20 分钟',desc:'重点查看输出中的两个负控制：① 把未来收益错移 1 天（偷看当天涨跌）看 Rank IC 如何异常飙升；② 随机打乱股票代码对齐顺序看 IC 如何崩塌归零。再解释为何多日重叠收益窗口会导致普通 t-stat 虚高（需要 Newey-West HAC 修正）。',cmd:'',file:'Github项目/C-截面因子入门/截面因子与RankIC实战.py'},
  {id:'C4',tag:'Step 4 · 落盘因子报告',title:'整理四分位扣费前后净值与换手分析报告',time:'25 分钟',desc:'在「报告撰写工坊 → 项目 C」填入实际 Rank IC、ICIR、多空扣费净收益与负控制对比数字，并说明若迁移到 A 股中证 500 需补齐哪些步骤（PIT 财报、行业/市值中性化、T+1 与涨跌停过滤）。',cmd:'',file:'Github项目/C-截面因子入门/README.md'}
 ]
};

const LAB_REPORT_TEMPLATES={
 A:`# 项目 A 研究报告：PyPortfolioOpt 协方差收缩与样本外组合优化

- **作者 / 日期**：[姓名] ｜ 2027-01-[XX]
- **上游仓库与提交**：\`PyPortfolio/PyPortfolioOpt\` v1.6.0（commit \`a6638d2\`，MIT）
- **复现环境**：Python 3.14.6 / numpy 2.4.6 / pandas 3.0.3 / cvxpy 1.8.2（离线 wheel 已做 SHA-256 校验）
- **代码来源边界**：上游提供 \`EfficientFrontier\` / \`CovarianceShrinkage\` / \`DiscreteAllocation\`；课程脚本 \`复现组合.py\` 完成切分与基线核算；本人完成 [填写：手算核验 / 滚动再平衡 / 成本敏感性 / 断言测试]。

## 1. 摘要与核心结论（先写结论！）
本报告复现了 PyPortfolioOpt README 基线并在 20 只美股共同交易日（\`896\` 行，按 \`2017-01-01\` 切分训练 \`576\` 行 / 评价 \`320\` 行）上对比了四种权重方案。结果显示：
- **核心发现**：Ledoit-Wolf 收缩最小方差将初始最大权重从 \`41.16%\` 压低至 \`32.40%\`（有效持股数 \`4.27 → 5.69\`），样本外年化波动由 \`11.93%\` 降至 \`11.61%\`，累计收益从 \`5.28%\` 升至 \`6.73%\`。
- **不利结果（诚实保留！）**：在 \`2017-01-03 ~ 2018-04-11\` 上涨区间内，两种最小方差组合均显著跑输等权 \`1/N\`（\`+16.28%\`，最大回撤 \`−10.47%\`）；虽然最大夏普录得 \`+35.07%\`，但有效持股数仅 \`3.34\`（重仓 \`AMZN 41.54%\`），属单段牛市极值，不可外推。

## 2. 数据口径与预注册假设
- **数据来源**：\`tests/resources/stock_prices.csv\`（\`1989-12-29 ~ 2018-04-11\`，\`7,126 × 20\`；共同无缺失日 \`896\` 行：\`2014-09-19 ~ 2018-04-11\`）。
- **缺失与幸存者偏差**：\`BABA\` 缺 \`6,230\` 行、\`FB\` 缺 \`5,643\` 行；股票池为事后固定的 20 只美股（存在幸存者偏差与小截面问题）。
- **运行前预注册假设**：H1 收缩最小方差样本外波动率低于样本最小方差；H2 条件数与换手率低于样本协方差。失败条件：若扣 10 bp 成本后收缩无优势，明确报告不支持。

## 3. 基线复现与独立手算核验
- **README 基线（\$10,000 整股预算）**：模型内年化收益 \`29.9%\`、波动 \`21.8%\`、夏普 \`1.38\`；买入总金额 \`9,982.54\` 美元，剩余现金 **\`17.46\` 美元**。
- **手算发现**：\`MA\` 分配 19 股（\`3,274.84\` 美元）；\`AMZN\` 理论权重 \`3.53%\` 却仅买 **\`0\` 股**（单股价 \`1,427.05\` 美元超出预算）。
- **前视泄漏断言**：将末日价格扰动 \`×1.1\` 后重新拟合，训练期权重 \`w\` 与基线 \`np.allclose\` 完全一致。

## 4. 样本外基线结果表（固定股数，未扣成本）
| 组合 | 累计收益 | 年化波动 | 最深回撤 | 初始最大权重 | 有效持股数 |
| --- | --- | --- | --- | --- | --- |
| 等权 1/N | 16.28% | 14.11% | -10.47% | 5.00% | 20.00 |
| 样本最小方差 | 5.28% | 11.93% | -12.48% | 41.16% | 4.27 |
| 收缩最小方差 (LW) | 6.73% | 11.61% | -12.90% | 32.40% | 5.69 |
| 最大夏普 | 35.07% | 17.08% | -11.87% | 41.54% | 3.34 |

## 5. 单变量扩展实验（填写你的运行输出！）
- 运行脚本：\`A-组合优化/进阶扩展_滚动再平衡与成本敏感性.py\`
- 静态切分 vs 滚动再平衡（\`cut=2017-07-01\` 为 \`701 / 195\` 行）：[填入你得到的累计收益 / 年化波动 / 最大回撤 / 条件数 / 收缩强度 δ]
- 成本敏感性（0 / 10 / 20 bp）：[填入换手率与扣费后净收益变化]

## 6. 局限性与下一步改进
- 未包含退市股与动态指数成分股；固定股数导致权重漂移；单段样本时间太短，夏普置信区间宽（Lo 2002 下 1.27 年需极高夏普才能 \`t > 2\`）。
- 下一步：迁移至 A 股沪深 300 成分股历史快照，加入行业/换手约束、Ledoit-Wolf vs HRP 对比与分块 Bootstrap 显著性区间。

## 7. 简历 STAR 子弹点 & 90 秒口述稿
- **简历版**：基于 \`PyPortfolioOpt\`（v1.6.0）复现 20 股组合优化并完成 \`576/320\` 日样本外审计与末日扰动防泄漏验证；Ledoit-Wolf 收缩将最大权重从 \`41.16%\` 降至 \`32.40%\`、有效持股 \`4.27→5.69\`、波动 \`11.93%→11.61%\`（收益 \`+6.73%\`），但如实披露两种最小方差均跑输等权 \`+16.28%\`，并补充滚动再平衡与 0/10/20 bp 成本敏感性分析。
- **90 秒口述重点**：先讲统计动机（样本协方差条件数放大估计误差）→ 再讲 LW 收缩改善集中度 → 主动讲不利结果与幸存者偏差。
`,
 B:`# 项目 B 统计审计报告：pairs-trading-research 配对交易复现与漏洞剖析

- **作者 / 日期**：[姓名] ｜ 2027-01-[XX]
- **上游仓库与提交**：\`Chaitanya2540/pairs-trading-research\`（commit \`632daae\`，MIT）
- **数据样本**：6 只印度股票（\`HDFC/ICICI\`、\`INFY/TCS\`、\`AXIS/KOTAK\`），\`2024-04-01 ~ 2026-03-30\`（各 495 条收盘价）
- **代码来源边界**：上游提供 \`run_pipeline\`（13 项测试全过）；本人审计并重构费用模型、前估后验切分与滚动斜率脚本。

## 1. 摘要与核心审计结论
尽管上游 13 项单元测试全部通过，独立复算与样本外审计仍定位出 **3 个严重影响结论可信度的缺陷**：
1. **手续费低估最高达 57.5 倍**：原代码按 \`|spread|\` 计费（\`0.41\` 卢比），漏算多空双腿真实名义成交额（\`22.03\` 卢比），导致净损益虚高。
2. **静态斜率前视泄漏**：\`pipeline.py\` 使用检验窗口全部价格拟合对冲比率 \`β\`（如 \`0.7171\`），且原 notebook 用全 495 天 \`β=0.7097\` 再截断做 ADF。
3. **极小样本与未平仓浮亏反转**：严格前段拟合（\`248\` 日）后，后段 \`247\` 日每对仅 **4 笔平仓**；\`HDFC_ICICI\` 已平仓净赚 \`+37.21\` 卢比，纳入期末未平仓浮亏后立即反转为 **\`−41.99\` 卢比**。

## 2. 上游基线 vs 双腿真实费用对照表（每腿 10 bp，单位：卢比）
| 配对 | 截至日 | 样本数 | 静态 β | 已平仓 | 原版价差费 | 双腿真实费 | 低估倍数 | 原版净损益 | 双腿净损益 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| HDFC_ICICI | 2026-01-30 | 456 | 0.7171 | 6 | 0.41 | 22.03 | 54.0x | 93.19 | 71.57 |
| HDFC_ICICI | 2026-03-30 | 495 | 0.7097 | 7 | 0.45 | 25.64 | 57.5x | 86.89 | 61.70 |
| INFY_TCS | 2026-01-30 | 456 | 0.2811 | 4 | 5.05 | 20.84 | 4.1x | -307.67 | -323.46 |
| AXIS_KOTAK | 2026-01-30 | 456 | 0.6471 | 4 | 7.00 | 11.22 | 1.6x | -92.36 | -96.58 |

## 3. 首笔交易手工复算证据
- 交易：\`HDFC_ICICI\`（\`2024-11-11 ~ 2024-11-13\`，\`short_spread\`，2 天）。
- 毛损益：\`31.29\` 卢比；原版价差费用：\`0.0854\` 卢比（净 \`31.20\`）；真实双腿成交额 \`1793.37 + 1739.71 = 3533.08\` 卢比，按 0.1% 收费 = **\`3.5331\` 卢比**（真实净 \`27.76\`，单笔费用被低估 41 倍）。

## 4. 严格隔离前估后验结果（训练 248 日 → 后段 247 日，每腿 10 bp）
| 配对 | 训练 β | 训练协整 p | 已平仓 | 双腿已平仓净额 | 期末仓位 | 含未平仓浮盈亏 |
| --- | --- | --- | --- | --- | --- | --- |
| HDFC_ICICI | 0.6319 | 0.00546 | 4 | +37.21 | 1（未平） | -41.99 |
| INFY_TCS | 0.4997 | 0.72532 | 4 | +49.22 | 0 | +49.22 |
| AXIS_KOTAK | -1.3843 | 0.49221 | 4 | -148.25 | 1（未平） | -253.52 |

> **统计警示**：\`AXIS_KOTAK\` 出现**负斜率**（说明两腿同向而非对冲），且 \`INFY_TCS\` 训练协整 \`p=0.725\` 未通过却在后段小样本赚钱——这正说明 4 笔成交根本无法做可信 \`t\` 检验，也证明**“两个截止日”不是两个独立样本**。

## 5. 单变量扩展实验（填写你的运行输出！）
- 费率翻倍对照（\`--rate 0.002\`）：确认 4 笔平仓日期不变；\`HDFC_ICICI\` 含浮盈亏从 \`−41.99\` 变为 \`−58.82\` 卢比。
- 滚动 120 日斜率 & 双腿名义收益率归一：[填入运行 \`进阶扩展_滚动斜率与资金收益率审计.py\` 的结果表与发现]

## 6. 局限性与改进方向
- 未建模融券费率、冲击成本、股息与停牌；价格为单一印度仓库静态快照。
- 下一步：改用 Engle-Granger / Kalman 滤波动态对冲比率，增加止损与协整破位强平规则，并扩展到更多行业内高流动配对以提升成交样本量。

## 7. 简历 STAR 子弹点 & 90 秒口述稿
- **简历版**：独立复现并审计开源配对交易项目 \`pairs-trading-research\`（6 股 495 日），定位并量化 3 项硬伤：① 费用按 \`|spread|\` 而非双腿名义金额计费导致 \`HDFC_ICICI\` 费用低估 **54.0x–57.5x**（净利 \`93.19→71.57\` 卢比）；② 静态 \`β\` 存在全样本前视泄漏；③ 隔离前段后仅 4 笔平仓且含未平仓浮亏致 \`+37.21\` 卢比反转为 \`−41.99\` 卢比，并进一步完成 20 bp 压力测试与双腿名义收益率归一化。
`,
 C:`# 项目 C 研究报告：20 股离线截面因子与 Rank IC 闭环验证

- **作者 / 日期**：[姓名] ｜ 2027-01-[XX]
- **数据来源**：只读复用 \`A-组合优化/PyPortfolioOpt/tests/resources/stock_prices.csv\`（20 只美股，\`896\` 个共同交易日）
- **定位声明**：零账号离线验证国内量化私募高频考察的**截面因子研究与负控制测试流程**；明确不可夸大为 A 股全市场实盘 Alpha。

## 1. 摘要与核心结论
本实验构建 3 个经典量价因子（\`MOM_60\`、\`LOW_VOL_20\`、\`REV_5\`）及等权合成因子 \`COMP_EQ\`，完成 MAD 去极值、截面 Z-score 标准化、严格 \`t→t+1\` 收益对齐、四分位分层回测与两项负控制反例：
- **主结论**：[填入实测最佳/最差因子的 Rank IC、ICIR、扣费后多空收益与换手率]
- **负控制结论**：前视错移 1 天导致 IC [填入失真暴涨数值]；股票代码打乱错配导致 IC [填入趋近于 0 的数值]。

## 2. 因子定义与防前视对齐
- \`MOM_60\`：过去 60 日累计收益率（仅使用 \`t\` 日及以前收盘价）。
- \`LOW_VOL_20\`：过去 20 日日收益标准差取负（低波动溢价假设）。
- \`REV_5\`：过去 5 日收益率取负（短期反转假设）。
- 预处理：每日截面上执行 \`MAD = median(|x - median(x)|)\`，截断至 \`median ± 3×1.4826×MAD\`，再做截面 Z-score。
- 目标收益：严格匹配 \`t+1\` 至 \`t+1+horizon\` 未来收益（若 \`horizon > 1\` 需标注重叠窗口造成普通 \`t-stat\` 虚高，应采用 Newey-West HAC 修正）。

## 3. 因子汇总与负控制对照表（运行后粘贴真实 CSV 输出！）
| 因子 / 对照 | Rank IC 均值 | IC 标准差 | ICIR | IC>0 胜率 | 分层多空（扣费前/后） | 换手率 |
| --- | --- | --- | --- | --- | --- | --- |
| MOM_60 | [填] | [填] | [填] | [填] | [填] | [填] |
| LOW_VOL_20 | [填] | [填] | [填] | [填] | [填] | [填] |
| REV_5 | [填] | [填] | [填] | [填] | [填] | [填] |
| COMP_EQ | [填] | [填] | [填] | [填] | [填] | [填] |
| 负控制1：前视泄漏 | [填] | [填] | [填] | [填] | — | — |
| 负控制2：代码错配 | [填] | [填] | [填] | [填] | — | — |

## 4. 独立手算核验
- 随机抽取 1 个交易日（如 [YYYY-MM-DD]），手算 20 股中位数、MAD 截断上下界、Z-score 与 Spearman 秩相关，与脚本输出核对误差 \`< 1e-10\`。

## 5. 局限性与迁移到 A 股实盘清单
- **当前局限**：截面仅 20 股（横截面 noise 大、四分位每组仅 5 股）、固定事后池含幸存者偏差、未做行业/市值中性化。
- **迁移 A 股必须补齐**：① PIT 双时间戳财报（\`ann_date\`）；② 行业哑变量 + 对数市值中性化回归残差；③ A 股 T+1、涨跌停、停牌与卖方 \`0.05%\` 印花税；④ 缓冲带降换手（Buffer Rule）。

## 6. 简历 STAR 子弹点
- **简历版**：搭建离线截面因子检验闭环（MAD 去极值、Z-score、严格无前视收益对齐、Rank IC/ICIR、四分位分层扣费与换手评估），对比动量/低波/反转三因子并设计前视错移与代码打乱两类负控制实验定位泄漏特征，明确小截面噪声及向 A 股迁移所需的 PIT 与中性化改造方案。
`
};

function renderLabRun(stages,isCloud){
 const noteBanner=isCloud
  ?`<div class="labAnswerBox pane"><div><strong>两个 GitHub 项目都已在「项目实验室」完整收录！</strong><p class="small"><code>A · PyPortfolioOpt</code>（commit <code>a6638d2</code>）与 <code>B · pairs-trading-research</code>（commit <code>632daae</code>）的源码、基线 CSV 结果表、净值/盯市图表与复现脚本已全部整合；云端版可直接阅读数据、勾选复现清单并撰写/同步报告，<b>运行 <code>cvxpy / statsmodels</code> 重型回测脚本与 <code>校验.py</code> 请在本地双击 <code>启动学习网站.command</code>（8796）执行</b>。</p></div><div class="links" style="margin:0"><button class="plain smBtn" data-act="labTab" data-id="guide">看 Step 0–6 复现路线 →</button><button class="plain smBtn" data-act="labTab" data-id="results">看真实结果怎么总结 →</button><button class="primary smBtn" data-act="labTab" data-id="report">写项目研究报告 →</button></div></div>`
  :`<div class="labAnswerBox pane"><div><strong>两个 GitHub 项目都已在「项目实验室」完整收录，可直接一键运行！</strong><p class="small"><code>A · PyPortfolioOpt</code>（commit <code>a6638d2</code>）与 <code>B · pairs-trading-research</code>（commit <code>632daae</code>）已与 <code>C · 20 股截面因子</code> 及 3 个练手脚本全部整合在本页。按 <b>运行基线 → 勾 Step 0–6 复现清单 → 读结果解读 → 在报告工坊写出报告</b> 推进即可。</p></div><div class="links" style="margin:0"><button class="plain smBtn" data-act="labTab" data-id="guide">Step 0–6 复现路线 →</button><button class="plain smBtn" data-act="labTab" data-id="results">真实结果怎么总结 →</button><button class="primary smBtn" data-act="labTab" data-id="report">写项目研究报告 →</button></div></div>`;
 const kpiMap={
  A:[['7,126×20','价格矩阵 / 896 共同日'],['576 / 320','训练 / 评价行数'],['$17.46','README 整股余款'],['6.73% vs 16.28%','LW 收缩 vs 等权']],
  B:[['6 股 × 495 日','印度市场原始收盘'],['54.0x / 57.5x','HDFC 费用低估倍数'],['4 笔','前估后验平仓数'],['+37.21 → −41.99','HDFC 含浮亏反转']],
  C:[['20 股 × 896 日','复用 A 收盘价'],['3 + 1','动量/低波/反转/合成'],['2 个负控制','前视泄漏 + 代码错配'],['100% 离线','零账号跑通闭环']]
 };
 const imgMap={
  A:'Github项目/A-组合优化/结果/后段净值.png',
  B:'Github项目/B-配对交易/结果/后段盯市.png'
 };
 const simBanner=isCloud
  ?'内嵌模拟交易台（万科 A / GOOG · 纯浏览器离线撮合）'
  :'内嵌模拟交易台（万科 A · 无需另开标签页）';
 const simHref=isCloud?'./simulator.html':'/simulator';
 const sandboxDesc=isCloud
  ?'云端版可在此查看隔离实验说明；实际新建本地硬盘沙盒请在电脑 8796 学习网站或终端执行 <code>新建个人实验.py</code>。'
  :'自动在 <code>量化入门实战/个人实验/</code> 生成带时间戳的独立目录，新建后可在「资料库 → 个人实验」直接编辑和运行！';
 return `${noteBanner}
 ${showSimInline?`<section class="pane simWrap"><div class="flex" style="padding:10px 16px;border-bottom:1px solid var(--line)"><strong>${simBanner}</strong><a href="${simHref}" target="_blank" rel="noopener">单独全屏打开 ${ic('link',13)}</a></div><iframe src="${simHref}" class="simFrame" title="模拟交易台"></iframe></section>`:''}
 ${outputs['job8']?`<div class="pane resultBox" id="job8" style="margin-bottom:16px"><b>校验.py 运行结果</b>${resultHTML(outputs['job8'])}</div>`:''}
 <div class="links" style="margin-bottom:14px">${previewButton('Github项目/复现工作流SOP与新实验向导.md',false,'6 步复现 SOP')}${!C?.excludePdfs?previewButton('Github项目/两项量化研究复现指南.pdf',false,'站内阅读 A/B 复现指南 PDF'):''}${previewButton('Github项目/来源与校验.md',false,'来源与校验说明')}${previewButton('Github项目/两项研究逐日练习.ipynb',false,'两项研究逐日练习 Notebook')}${previewButton('5-6周/公开项目复现/结果/交互曲线.html',true,'站内打开 GOOG 交互曲线')}</div>
 <section class="sandboxCard pane">
  <div><strong>${ic('plus',17)} 一键新建个人实验目录（永不污染原仓库！）</strong><p class="small">${sandboxDesc}</p></div>
  <div class="sandboxForm"><select id="sbProj"><option value="A">项目 A · 组合优化</option><option value="C">项目 C · 截面因子</option><option value="B">项目 B · 配对交易</option></select><input id="sbName" type="text" placeholder="实验名，例如 lw_monthly_20bp"><button class="primary" data-act="mkSandbox">新建实验目录</button></div>
  <div id="sbOut" class="small"></div>
 </section>
 ${stages.map(([badge,name,roleTag,desc,check,todo,jobIdx,start,advJob,advLabel])=>{
  const folder=jobIdx>=3?C.extra[jobIdx-3]:C.files[jobIdx+1];
  const files=(C.outputs||[]).filter(p=>p.startsWith(folder+'/'));
  const summary=files.find(p=>fileName(p)===check);
  const stamp=store.runs[jobIdx];
  const isMain=['A','C','B'].includes(badge);
  const advPath=badge==='A'?'Github项目/A-组合优化/进阶扩展_滚动再平衡与成本敏感性.py':badge==='B'?'Github项目/B-配对交易/进阶扩展_滚动斜率与资金收益率审计.py':'';
  const kpis=kpiMap[badge];
  const chartPath=imgMap[badge];
  return `<section class="project pane ${isMain?'projMain':''}"><div class="projectTop"><span class="stageNum">${badge}</span><div><div class="eyelabel">${esc(roleTag)}</div><h2>${name}</h2></div><span class="grow"></span>
   ${advJob!==null?`<button class="plain" data-act="job" data-n="${advJob}" ${busy?'disabled':''}>${ic('zap',14)}${runJob===advJob?'运行中…':advLabel}</button>`:''}
   <button class="primary" data-act="job" data-n="${jobIdx}" ${busy?'disabled':''}>${ic('play',14)}${runJob===jobIdx?'正在运行…':'运行基线实验'}</button></div><p>${desc}</p>
   ${kpis?`<div class="labKpiRow">${kpis.map(([v,lbl])=>`<div class="labKpi"><b>${esc(v)}</b><span>${esc(lbl)}</span></div>`).join('')}</div>`:''}
   <div class="links">${badge!=='C'?`<a href="#${jobIdx>=3?'github':'day'}/${start}">${ic('book',16)}分步编程</a>`:''}${previewButton(C.scripts[jobIdx],false,'查看基线源码')}${advPath?previewButton(advPath,false,'查看进阶源码'):''}${chartPath?previewButton(chartPath,true,'查看结果图表 PNG'):''}${jobIdx===1?'<a href="#review/0">六步复核</a>':''}${badge==='C'?previewButton('Github项目/C-截面因子入门/README.md',false,'项目 C 说明'):previewButton('Github项目/个人复现记录.md',false,'复现记录模板')}${['A','B','C'].includes(badge)?`<button class="fileLink" data-act="labJumpRep" data-id="${badge}">${ic('notes',15)}撰写 ${badge} 项目报告 →</button>`:''}</div>
   <div class="resultBox" id="job${jobIdx}"><div class="flex wrap"><b>${stamp?'最近运行 · '+esc(stamp):'预置或待运行结果'}</b>${summary?previewButton(summary,true,'查看汇总表'):'<span class="small">点击上方“运行基线实验”生成结果</span>'}</div><p>${todo}</p>${files.length?`<details><summary>全部结果文件（${files.length}）</summary><div class="links">${files.map(p=>previewButton(p,true)).join('')}</div></details>`:''}
   ${outputs['job'+jobIdx]?'<details open><summary>本次基线运行日志</summary>'+resultHTML(outputs['job'+jobIdx])+'</details>':''}
   ${advJob!==null&&outputs['job'+advJob]?'<details open><summary>本次进阶扩展运行日志（结果已写入 个人实验/）</summary>'+resultHTML(outputs['job'+advJob])+'</details>':''}</div></section>`;
 }).join('')}`;
}

function renderLabGuide(){
 const doneSet=new Set(store.labDone||[]);
 const allSteps=[...LAB_STEPS.A,...LAB_STEPS.B,...LAB_STEPS.C];
 const doneCnt=allSteps.filter(s=>doneSet.has(s.id)).length;
 const meta={
  A:['项目 A · PyPortfolioOpt 组合优化（简历主项目 #1）','优先攻克！直接发挥统计研二的协方差估计、收缩与条件数优势。'],
  B:['项目 B · pairs-trading-research 配对交易审计（统计审计副项目）','面试加分王！用独立手算抓出开源仓库 54x 费用低估、前视泄漏与小样本反转。'],
  C:['项目 C · 20 股截面因子与 Rank IC（国内私募王牌 #2）','零账号离线跑通截面因子标准化、IC/ICIR、分层扣费与双负控制测试。']
 };
 const steps=LAB_STEPS[labProj]||LAB_STEPS.A;
 const pDone=steps.filter(s=>doneSet.has(s.id)).length;
 return `<div class="labIntro pane">
  <div><strong>Python 薄弱怎么真正复现，而不是只会点「运行」？</strong><p class="small">严格按 <b>Step 0 → Step 6</b> 打卡：每步只读 1 个函数或手算 1 笔账；改参数前先在纸上写死预期结果，再运行验证。每勾完一项进度自动保存并支持跨设备同步。</p></div>
  <div class="labProgBadge"><b>${doneCnt} / ${allSteps.length}</b><span>总复现步骤</span></div>
 </div>
 <div class="labProjSwitch">
  ${['A','B','C'].map(k=>{
   const c=LAB_STEPS[k].filter(s=>doneSet.has(s.id)).length;
   return `<button class="labPBtn ${labProj===k?'on':''}" data-act="labProj" data-id="${k}"><b>项目 ${k}</b><span>${c}/${LAB_STEPS[k].length} 已完成</span></button>`;
  }).join('')}
 </div>
 <section class="pane labStepPanel">
  <div class="flex wrap" style="margin-bottom:14px"><div><h2>${meta[labProj][0]}</h2><p class="small">${meta[labProj][1]}</p></div><span class="pBadge pCore">${pDone} / ${steps.length} 步完成</span></div>
  <progress value="${pDone}" max="${steps.length}" style="margin:0 0 18px"></progress>
  <div class="labStepList">
   ${steps.map(s=>{
    const ok=doneSet.has(s.id);
    return `<article class="labStepCard ${ok?'done':''}">
     <button class="labCheck" data-act="toggleLabDone" data-id="${s.id}" aria-label="标记完成">${ok?ic('done',15):''}</button>
     <div class="labStepBody">
      <div class="flex wrap" style="gap:8px;justify-content:flex-start"><span class="pBadge ${ok?'pCore':'pRec'}">${esc(s.tag)}</span><span class="small">建议用时 ${esc(s.time)}</span></div>
      <h3>${esc(s.title)}</h3>
      <p>${s.desc}</p>
      ${s.cmd?`<pre class="labCmd"><code>${esc(s.cmd)}</code></pre>`:''}
      <div class="links" style="margin-top:8px">${s.file?previewButton(s.file,s.file.includes('/结果/'),'站内打开对应文件'):''}<button class="fileLink" data-act="labJumpRep" data-id="${labProj}">${ic('notes',14)}去写项目 ${labProj} 报告</button></div>
     </div>
    </article>`;
   }).join('')}
  </div>
 </section>`;
}

function renderLabResults(){
 return `<div class="labIntro pane">
  <div><strong>结果总结万能公式：「口径与样本 → 对照发现 → 不利结果与检验 → 局限与下一步」</strong><p class="small">下面表格里的每一项数字均取自当前仓库 <code>结果/</code> 目录的真实 CSV 输出。<b>面试官最讨厌只贴一张漂亮净值图却不敢讲局限</b>，把不利结果主动说清反而能证明你是真懂统计的研究者。</p></div>
 </div>

 <section class="pane labResSec">
  <div class="flex wrap"><h2>项目 A 真实输出解读（<code>后段比较.csv</code> &amp; <code>原例配置.csv</code>）</h2>${previewButton('Github项目/A-组合优化/结果/后段净值.png',true,'查看后段净值图 PNG')}</div>
  <p class="small">样本：20 只美股共同无缺失 <code>896</code> 行（<code>2014-09-19 ~ 2018-04-11</code>），按 <code>2017-01-01</code> 切分训练 <code>576</code> 行 / 评价 <code>320</code> 行，首日收盘建仓后固定股数、未扣成本。</p>
  ${table(['组合','累计收益','年化波动','最深回撤','初始最大权重','初始有效持股数','怎么解读'],[
   ['等权 1/N','16.28%','14.11%','−10.47%','5.00%','20.00','强基线！20 股牛市中分散度最高、回撤最浅'],
   ['样本最小方差','5.28%','11.93%','−12.48%','41.16% (T)','4.27','波动确有下降，但高度集中于 AT&T 导致集中风险'],
   ['收缩最小方差 (LW)','6.73%','11.61%','−12.90%','32.40% (T)','5.69','比样本版降波、降集中、多赚 +1.45%，但仍跑输等权'],
   ['最大夏普','35.07%','17.08%','−11.87%','41.54% (AMZN)','3.34','单段牛市极值，波动最高、持股最集中，严禁吹嘘！']
  ])}
  <div class="labKeyPoints">
   <div><b>必讲亮点 1（整股现实约束）</b><p class="small">README <code>$10,000</code> 基线模型夏普 <code>1.38</code>（年化 <code>29.9%</code>/波动 <code>21.8%</code>），但整股分配后余款 <code>$17.46</code>，且 <code>AMZN</code> 理论权重 <code>3.53%</code> 却买 <code>0</code> 股（股价 <code>$1,427.05</code>）——说明理论权重不能等同可成交权重。</p></div>
   <div><b>必讲亮点 2（诚实解释跑输）</b><p class="small">为何 LW 收缩最小方差跑输等权？因为优化器目标函数是<b>最小化方差而非最大化牛市收益</b>，且估计窗口仅 576 日、未设行业上限、后段未再平衡且含固定股票池幸存者偏差。</p></div>
  </div>
 </section>

 <section class="pane labResSec">
  <div class="flex wrap"><h2>项目 B 真实输出解读（<code>原版与费用对照.csv</code> &amp; <code>前估后验.csv</code>）</h2>${previewButton('Github项目/B-配对交易/结果/后段盯市.png',true,'查看后段盯市图 PNG')}</div>
  <p class="small">单位：卢比 / 一单位价差（每腿费率 <code>10 bp = 0.001</code>）。注意：对比「原版价差计费」与「真实双腿计费」，以及「全样本静态 β」与「隔离前段 <code>248</code> 日 β」。</p>
  ${table(['配对与区间','斜率 β','已平仓','原版价差费','双腿真实费','低估倍数','原版净损益','双腿净损益','审计结论'],[
   ['HDFC_ICICI @ 2026-01-30','0.7171','6','0.41','22.03','54.0x','93.19','71.57','按 |价差| 计费严重漏算双腿名义金额'],
   ['HDFC_ICICI @ 2026-03-30','0.7097','7','0.45','25.64','57.5x','86.89','61.70','与 1 月份高度重叠，非两个独立样本'],
   ['INFY_TCS @ 2026-01-30','0.2811','4','5.05','20.84','4.1x','−307.67','−323.46','非协整强行交易导致巨亏'],
   ['AXIS_KOTAK @ 2026-01-30','0.6471','4','7.00','11.22','1.6x','−92.36','−96.58','价差 ADF p=0.444 不平稳']
  ])}
  <h3>严格隔离前估后验（训练 248 日 → 后段 247 日，每腿 10 bp）</h3>
  ${table(['配对','训练 β','训练协整 p','已平仓','双腿已平仓净额','期末仓位','含未平仓浮盈亏','怎么解读'],[
   ['HDFC_ICICI','0.6319','0.00546','4','+37.21','1（未平）','−41.99','仅算平仓像盈利，加上期末浮亏立刻转负！'],
   ['INFY_TCS','0.4997','0.72532','4','+49.22','0','+49.22','协整不显著却赚 49 卢比 = 小样本运气反例'],
   ['AXIS_KOTAK','−1.3843','0.49221','4','−148.25','1（未平）','−253.52','训练出现负斜率，失去均值回归对冲逻辑']
  ])}
 </section>

 <section class="pane labResSec">
  <h2>简历 / 面试表述红黑榜（直接套用！）</h2>
  <div class="labContrastGrid">
   <div class="labBad">
    <strong>❌ 千万别这样写（面试一追问就穿帮）</strong>
    <ul>
     <li>“独立开发组合优化与配对交易量化策略，年化夏普 1.38，收益率 35%。”（把上游 README 样本内数当实盘业绩，刻意隐藏等权与回撤）</li>
     <li>“HDFC/ICICI 配对交易胜率 83.3%，夏普 1.00，实盘可行。”（6 笔成交 + 54 倍漏算费用 + 全样本 β 前视泄漏！）</li>
     <li>“跑通 20 股动量多因子策略，Rank IC 显著盈利。”（隐瞒小截面噪声、未做中性化与负控制）</li>
    </ul>
   </div>
   <div class="labGood">
    <strong>✅ 统计研二高分写法（口径清晰 + 有证据 + 诚实边界）</strong>
    <ul>
     <li>“复现 <code>PyPortfolioOpt</code>（v1.6.0）并做 <code>576/320</code> 日样本外审计与末日扰动防泄漏断言；LW 收缩将最大权重 <code>41.16%→32.40%</code>、波动 <code>11.93%→11.61%</code>，但如实披露均跑输等权 <code>+16.28%</code>。”</li>
     <li>“审计开源配对仓库 <code>pairs-trading-research</code>，定位 3 大缺陷：双腿费用漏算 <strong>54.0x–57.5x</strong>（净利 <code>93.19→71.57</code>）、静态 β 前视泄漏、隔离后 4 笔平仓 <code>+37.21</code> 含浮亏反转至 <code>−41.99</code> 卢比。”</li>
     <li>“离线搭通 20 股截面因子闭环（MAD/Z-score/Rank IC/分层扣费），附前视错移与代码错配双负控制验证；明确小截面局限与向 A 股 PIT 迁移清单。”</li>
    </ul>
   </div>
  </div>
 </section>`;
}

function renderLabReport(){
 if(!store.labReports)store.labReports={};
 const txt=store.labReports[labRepProj]??LAB_REPORT_TEMPLATES[labRepProj];
 const titles={A:'项目 A · 组合优化与协方差收缩研究报告',B:'项目 B · 配对交易复现与统计审计报告',C:'项目 C · 截面因子与 Rank IC 报告'};
 const fname={A:'项目A_PyPortfolioOpt研究报告.md',B:'项目B_配对交易统计审计报告.md',C:'项目C_截面因子RankIC报告.md'};
 return `<div class="labIntro pane">
  <div><strong>标准量化研究报告 7 段结构（直接套模板，写完导出 <code>.md</code> 放进个人 GitHub / 作品集）</strong><p class="small">① 摘要先给结论 → ② 数据口径与预注册假设 → ③ 基线复现与手算核验 → ④ 缺陷定位与负面结果 → ⑤ 单变量消融扩展 → ⑥ 统计局限与下一步 → ⑦ 简历 STAR 子弹点与 90 秒口述稿。输入内容自动保存，并支持云端跨设备同步！</p></div>
 </div>
 <div class="labProjSwitch">
  ${['A','B','C'].map(k=>{
   const custom=Object.hasOwn(store.labReports,k);
   return `<button class="labPBtn ${labRepProj===k?'on':''}" data-act="labRepProj" data-id="${k}"><b>${k} 报告模板</b><span>${custom?'已编辑草稿':'默认模板'}</span></button>`;
  }).join('')}
 </div>
 <section class="pane labReportBox">
  <div class="flex wrap" style="margin-bottom:12px">
   <div><h2 style="font-size:18px">${titles[labRepProj]}</h2><span class="small">输出文件名：<code>${fname[labRepProj]}</code>（自动保存在浏览器）</span></div>
   <div class="links" style="margin:0">
    <button class="plain smBtn" data-act="resetLabReport">恢复默认模板</button>
    <button class="plain smBtn" data-act="copyLabReport">${ic('copy',14)}复制 Markdown</button>
    <button class="primary smBtn" data-act="dlLabReport">${ic('download',14)}下载 .md 报告</button>
   </div>
  </div>
  <div class="labSplitEdit">
   <div class="labEditCol"><div class="labColHead">Markdown 编辑区（直接填入你的实验输出）</div><textarea id="labRepArea" spellcheck="false">${esc(txt)}</textarea></div>
   <div class="labPrevCol"><div class="labColHead">实时排版预览</div><article class="markdown labPrevBody" id="labRepPrev">${md(txt)}</article></div>
  </div>
 </section>`;
}

function lab(){
 const isCloud=!!C?.cloudMode;
 const stages=[
 ['A','组合优化与协方差收缩','主项目 #1（强烈推荐！）','复现 PyPortfolioOpt 整股分配 + 20 股样本外对比；点击右侧按钮也可一键跑「进阶滚动再平衡与条件数诊断」。','后段比较.csv','576 行训练、320 行评价。重点讲清 Ledoit-Wolf 收缩如何压制噪声协方差。',3,1,6,'运行进阶滚动再平衡'],
 ['C','20 股截面因子与 Rank IC','国内私募实习王牌 #2！','完全离线（复用本地 20 股行情），走完 MAD 去极值 → Z-score → Rank IC / ICIR → 四分位分层扣费 → 前视/错配两个负控制反例！','因子汇总.csv','检验并比较正反两个控制实验，打通国内量化多因子实习闭环。',5,1,null,''],
 ['B','配对交易与双腿费用审计','审计副项目','复现三组配对与两个截止日；点击右侧按钮可一键跑「滚动 120 日斜率与双腿名义收益率审计」。','前估后验.csv','HDFC / ICICI 后段已平仓净额 37.21 卢比，含未平仓 −41.99 卢比。',4,29,7,'运行进阶滚动斜率审计'],
 ['01','账户核算与模拟交易','练手工具（万科 A）','练习逐日下单、拒单、滑点对照与独立现金对账。也可直接点击上方「展开内嵌模拟交易台」零跳转操作！','滑点与分段.csv','开发段 5 bp 期末资产 71,524.50 元。',0,15,null,''],
 ['02','公开双均线策略复现','练手工具（GOOG）','复核 Backtesting.py 0.6.5 双均线示例，定位 462.64% 与 589.35% 差异来源。交互曲线直接站内打开！','对照结果.csv','复核 93 笔已平仓和 1 笔期末持仓。',1,29,null,''],
 ['03','分段检验与研究报告','练手收尾（分块重采样）','学习假设预注册、圆形分块重采样与一页报告写法。同样的方法迁移到项目 A/C 上写简历！','分段对照.csv','检查 6 组分段与 4 档块长敏感性区间。',2,43,null,'']];

 const tabDefs=[
  ['run','play','复现工作台（运行与数据）'],
  ['guide','done','复现路线（Step 0–6 清单）'],
  ['results','chart','结果怎么总结（真实指标解读）'],
  ['report','notes','报告撰写工坊（模板与导出）']
 ];
 const doneCnt=(store.labDone||[]).length;
 main.innerHTML=`<div class="widePage"><div class="pageTitle"><div><div class="eyelabel">两项 GitHub 研究 + 截面因子 C + 复现闭环报告</div><h1>项目实验室</h1><p>含 9 个运行/校验脚本、Step 0–6 复现清单（已完成 ${doneCnt}/19）、真实 CSV 结果解读与报告在线导出</p></div>
 <div class="links"><button class="plain" data-act="job" data-n="8" ${busy?'disabled':''}>${ic('done',15)}运行校验.py（SHA-256）</button><button class="primary" data-act="toggleSim">${ic('chart',15)}${showSimInline?'收起模拟交易台':'展开内嵌模拟交易台'}</button></div></div>
 <div class="labTabs">${tabDefs.map(([k,ico,lbl])=>`<button class="${labTab===k?'active':''}" data-act="labTab" data-id="${k}">${ic(ico,15)}${lbl}</button>`).join('')}</div>
 <div id="labPane">${labTab==='run'?renderLabRun(stages,isCloud):labTab==='guide'?renderLabGuide():labTab==='results'?renderLabResults():renderLabReport()}</div>
 </div>`;

 if(labTab==='report'&&$('#labRepArea')){
  $('#labRepArea').oninput=e=>{
   if(!store.labReports)store.labReports={};
   store.labReports[labRepProj]=e.target.value;save();
   if($('#labRepPrev'))$('#labRepPrev').innerHTML=md(e.target.value);
  };
 }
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
  if(t.startsWith('|')&&/^\|[\s:\-|]+\|$/.test(lines[i+1]?.trim()||'')&&lines[i+1].includes('---')){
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
  if(store.knowDone.includes(id)){store.knowDone=store.knowDone.filter(x=>x!==id);logStudy(-1)}
  else{store.knowDone.push(id);logStudy(1)}
  save();renderKnowledge();notify(store.knowDone.includes(id)?'已标记本章掌握！':'已取消掌握标记');break;
 }
 case 'toggleSim':showSimInline=!showSimInline;lab();break;
 case 'labTab':labTab=id;lab();break;
 case 'labProj':labProj=id;lab();break;
 case 'labRepProj':labRepProj=id;lab();break;
 case 'labJumpRep':labTab='report';labRepProj=id;lab();window.scrollTo(0,0);break;
 case 'toggleLabDone':{
  if(!Array.isArray(store.labDone))store.labDone=[];
  if(store.labDone.includes(id)){store.labDone=store.labDone.filter(x=>x!==id);logStudy(-1)}
  else{store.labDone.push(id);logStudy(1)}
  save();lab();notify(store.labDone.includes(id)?'已打卡此复现步骤！':'已取消打卡');break;
 }
 case 'dlLabReport':{
  const fname={A:'项目A_PyPortfolioOpt研究报告.md',B:'项目B_配对交易统计审计报告.md',C:'项目C_截面因子RankIC报告.md'}[labRepProj];
  const txt=(store.labReports&&store.labReports[labRepProj])??LAB_REPORT_TEMPLATES[labRepProj];
  download(fname,txt);notify('已下载报告 '+fname);break;
 }
 case 'copyLabReport':{
  const txt=(store.labReports&&store.labReports[labRepProj])??LAB_REPORT_TEMPLATES[labRepProj];
  await navigator.clipboard.writeText(txt);notify('已复制报告 Markdown 到剪贴板');break;
 }
 case 'resetLabReport':{
  if(confirm('恢复为默认报告模板？当前编辑内容将被替换。')){
   if(!store.labReports)store.labReports={};
   delete store.labReports[labRepProj];save();lab();notify('已恢复默认模板');
  }
  break;
 }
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
 case 'done':if(store.done.includes(day)){store.done=store.done.filter(v=>v!==day);logStudy(-1)}else{store.done.push(day);logStudy(1)}save();sidebar();dayControls();notify(store.done.includes(day)?'已完成第 '+day+' 天':'已撤销完成标记');break;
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
