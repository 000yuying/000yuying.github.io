import {siteConfig} from './site-config.js';
import {resolveCommand} from './lib/terminal.js';
import {workflow} from './lib/workflow.js';
const $ = selector => document.querySelector(selector);
const root = document.documentElement;
$('#back-to-top').addEventListener('click',event=>{event.preventDefault();window.scrollTo({top:0,behavior:'auto'});$('#main').focus({preventScroll:true});});
const themes = [...$('#theme').options].map(option=>option.value);
try {const saved=localStorage.getItem('terminal-theme');if(themes.includes(saved))root.dataset.terminalTheme=saved;} catch { /* 儲存受限時維持預設主題。 */ }
$('#theme').value=root.dataset.terminalTheme;
$('#theme').addEventListener('change',event=>{
  root.dataset.terminalTheme=event.target.value;
  try {localStorage.setItem('terminal-theme',event.target.value);} catch { /* 本頁仍能切換。 */ }
});
function node(tag, className, text) {const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;}
const asset=path=>`${siteConfig.basePath}${path}`;
function traffic() {const el=node('span','traffic');el.setAttribute('aria-hidden','true');el.append(node('i'),node('i'),node('i'));return el;}
function tags(project) {const ul=node('ul','tags');ul.setAttribute('aria-label','使用技術');ul.append(...project.tech.map(tech=>node('li','',tech)));return ul;}
function imageButton(shot,className='shot-button') {
  const button=node('button',className);button.type='button';button.setAttribute('aria-label',`放大：${shot.alt}`);
  const img=node('img');img.src=asset(shot.src);img.alt=shot.alt;img.loading='lazy';img.width=1440;img.height=900;button.append(img);
  button.addEventListener('click',()=>{$('#expanded-image').src=img.src;$('#expanded-image').alt=shot.alt;$('#image-caption').textContent=shot.alt;$('#image-dialog').showModal();});
  return button;
}
$('#close-image').addEventListener('click',()=>$('#image-dialog').close());
$('#image-dialog').addEventListener('click',event=>{if(event.target === $('#image-dialog')){const box=event.target.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)event.target.close();}});
const shortDescriptions={
  shiftflow:'將員工可用時段、人力需求與工時限制轉為條件，產生可行的週班表。',
  flowerp:'以實際點收結果入帳，處理重送與同時操作，讓庫存維持正確且可追溯。',
  pocketpos:'交易優先保存於本機；網路中斷時仍能結帳，並支援備份與還原。',
  minimarket:'從商品瀏覽到訪客下單，由後端計價與鎖定庫存，處理重送與超賣。',
  office:'彙整多個專案的任務、分支與驗收證據，讓 AI 協作有清楚的管理邊界。',
  seclab:'用結構化課程、互動圖解與課後測驗，逐步理解資安基礎。',
};
let projects=[];
let filter='all';
let technology='';
function renderProjects() {
  const selected=projects.filter(p=>(filter==='all'||(filter==='tools' ? ['office','seclab'].includes(p.id) : !['office','seclab'].includes(p.id)))&&(!technology||p.tech.includes(technology)));
  const cards=selected.map(project=>{
    const card=node('article','project-card');card.id=`card-${project.id}`;
    const bar=node('div','project-titlebar');const file=node('span','project-file');file.append(traffic(),node('span','',`projects / ${project.id}`));bar.append(file,node('span','project-status','IN DEVELOPMENT'));
    const cover=node('div','project-cover');cover.append(imageButton(project.screenshots[0]));
    const body=node('div','project-body');const heading=node('div','project-name-row');heading.append(node('h3','',project.name),node('span','project-kind',project.kind));
    body.append(heading,node('p','project-summary',shortDescriptions[project.id]),tags(project));
    const bottom=node('div','project-bottom');
    if(project.id==='flowerp'){const link=node('a','','閱讀專案');link.href='#project/flowerp';bottom.append(link);}
    else {
      const details=node('details','project-summary-toggle');details.append(node('summary','','功能與設計'));const ul=node('ul');ul.append(...project.features.map(feature=>node('li','',feature)));details.append(ul);body.append(details);
    }
    body.append(bottom);card.append(bar,cover,body);return card;
  });
  $('#project-list').replaceChildren(...cards);
  if(!cards.length)$('#project-list').append(node('p','empty-state','此分類沒有符合的作品。'));
}
for(const button of document.querySelectorAll('[data-filter]'))button.addEventListener('click',()=>{
  filter=button.dataset.filter;technology='';for(const sibling of document.querySelectorAll('[data-filter]'))sibling.setAttribute('aria-pressed',String(sibling===button));renderProjects();
});
function renderStack() {
  const groups=[['backend',['PHP','Go','Python','Rust','Kotlin']],['frontend',['Vue','React','TypeScript']],['data',['PostgreSQL','SQLite','IndexedDB']],['tools',['Postman','Docker','OpenAPI']]];
  for(const [group,technologies] of groups) {
    const details=node('details');details.open=group==='backend';details.append(node('summary','',`./${group}`));
    for(const tech of technologies){const matches=projects.filter(p=>p.tech.includes(tech));if(!matches.length)continue;const line=node('p');const link=node('a','',`├─ ${tech}`);link.href='#projects';link.addEventListener('click',()=>{technology=tech;filter='all';for(const button of document.querySelectorAll('[data-filter]'))button.setAttribute('aria-pressed',String(button.dataset.filter==='all'));renderProjects();});line.append(link,node('span','',`\n   ${matches.map(p=>p.name).join(' / ')}`));details.append(line);}
    $('#stack-tree').append(details);
  }
}
function selectWorkflow(index) {
  const step=workflow[index];$('#workflow-description').replaceChildren(node('h3','',step.title),node('p','',step.description));
  for(const [i,button] of [...$('#workflow-steps').children].entries())button.setAttribute('aria-pressed',String(i===index));
}
for(const [index,step] of workflow.entries()) {const button=node('button');button.type='button';button.append(node('small','',`$ ${step.command}`),node('span','',step.name));button.addEventListener('click',()=>selectWorkflow(index));$('#workflow-steps').append(button);}
selectWorkflow(0);
function detailSection(label,title) {const section=node('section','detail-section');section.append(node('p','section-kicker',label),node('h2','',title));return section;}
function renderDetail() {
  const project=projects.find(p=>p.id==='flowerp');
  const detail=$('#detail-view');const back=node('a','breadcrumb-link','cd ../projects');back.href='#projects';detail.append(back);
  const head=node('header','detail-head');const title=node('h1','','FlowERP');title.id='detail-title';head.append(node('p','section-kicker','PROJECT / FLOWERP'),title,node('p','role','進銷存系統 / 從點收，到正確入帳'));
  const meta=node('div','detail-meta');meta.append(node('span','pill','IN_DEVELOPMENT'),tags(project));head.append(meta,node('p','',project.summary));detail.append(head);
  const window=node('div','window');const bar=node('div','window-bar');bar.append(traffic(),node('span','','flowerp / inventory-overview'),node('span','','點擊放大'));window.append(bar,imageButton(project.screenshots[0],'detail-main-shot'));detail.append(window);
  const split=node('div','detail-split');const problem=detailSection('THE PROBLEM','到貨不一定等於帳面數量');problem.append(node('p','','到貨短少、品項異常，或網路不穩造成重複送出，都可能讓帳面庫存與實際庫存不一致。系統需要記住「實際收到什麼」，並確保每筆入庫只計算一次。'));
  const features=detailSection('WHAT IT DOES','讓點收結果成為可靠紀錄');const ul=node('ul');ul.append(...project.features.map(feature=>node('li','',feature)));features.append(ul);split.append(problem,features);detail.append(split);
  const operation=detailSection('WALKTHROUGH','從到貨，到庫存更新');operation.classList.add('operation');operation.append(node('p','','選擇步驟，閱讀操作畫面與資料處理方式。此處為操作導覽，不會連線或寫入產品資料。'));
  const controls=node('div','operation-controls');const output=node('div','operation-output');output.setAttribute('aria-live','polite');
  const steps=[['01 查找單據','輸入或掃描入庫單號，帶出品項與預計數量，先確認這次要點收的內容。'],['02 核對實收','依實際收到的數量、儲位與品況填寫。若與預計不同，保留差異，讓後續查詢有依據。'],['03 確認入帳','後端以唯一請求識別碼避免重複入帳，並在資料庫交易內更新庫存及入庫紀錄。']];
  steps.forEach(([name,text],index)=>{const button=node('button','',name);button.type='button';button.setAttribute('aria-pressed',String(index===0));button.addEventListener('click',()=>{output.textContent=text;for(const sibling of controls.children)sibling.setAttribute('aria-pressed',String(sibling===button));});controls.append(button);});output.textContent=steps[0][1];operation.append(controls,output);detail.append(operation);
  const gallery=node('div','detail-gallery');for(const shot of project.screenshots.slice(1)){const figure=node('figure');figure.append(imageButton(shot),node('figcaption','',shot.alt));gallery.append(figure);}detail.append(gallery);
  const architecture=detailSection('ARCHITECTURE','資料正確性，放在後端處理');architecture.append(node('p','','Vue 負責點收與呈現；Go API 處理登入、入庫規則與請求去重；PostgreSQL 以交易協調入庫紀錄與庫存更新。'));
  // 固定且經審查的 SVG，不插入資料來源中的 HTML。
  const diagram=document.createElementNS('http://www.w3.org/2000/svg','svg');diagram.setAttribute('viewBox','0 0 800 230');diagram.setAttribute('class','diagram');diagram.setAttribute('role','img');diagram.setAttribute('aria-label','Vue 操作介面經 Go API 將入庫與庫存更新寫入 PostgreSQL，交易成功後回傳結果。');
  const svgNode=(name,attributes,text)=>{const element=document.createElementNS(diagram.namespaceURI,name);for(const [key,value] of Object.entries(attributes))element.setAttribute(key,value);if(text)element.textContent=text;return element;};
  for(const [x,label,sub] of [[25,'Vue + TypeScript','點收 / 庫存介面'],[290,'Go API','規則 / 去重 / 權限'],[555,'PostgreSQL','交易 / 入庫 / 庫存']]){diagram.append(svgNode('rect',{x,y:55,width:220,height:105,rx:5}),svgNode('text',{x:x+110,y:98,'text-anchor':'middle'},label),svgNode('text',{x:x+110,y:129,'text-anchor':'middle'},sub));}
  diagram.append(svgNode('path',{d:'M245 105h45m-8-6 8 6-8 6 M510 105h45m-8-6 8 6-8 6'}),svgNode('text',{x:400,y:203,'text-anchor':'middle'},'HTTP request / database transaction'));architecture.append(diagram);detail.append(architecture);
  const engineering=detailSection('ENGINEERING NOTES','從失敗情境，推回系統設計');const report=node('dl','window report');for(const highlight of project.highlights)report.append(node('dt','',`$ ${highlight.title}`),node('dd','',highlight.detail));report.append(node('dt','','$ delivery.status'),node('dd','','核心入庫流程已有本機驗證紀錄；人工驗收、效能量測與備份還原仍待完成，尚未正式部署。'));engineering.append(report);detail.append(engineering);
}
function route() {
  const target=location.hash.slice(1);const detail=target==='project/flowerp';
  $('#home-view').hidden=detail;$('#detail-view').hidden=!detail;$('#breadcrumb').textContent=detail?'projects / flowerp':'portfolio';document.title=detail?"FlowERP | Yuying's Side Projects":"Yuying's Side Projects";
  for(const link of document.querySelectorAll('[data-section]')){const active=link.dataset.section===(detail?'projects':target||'about');link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}
  if(detail){window.scrollTo({top:0,behavior:'instant'});$('#main').focus({preventScroll:true});}
  else if(target)document.getElementById(target)?.scrollIntoView();
}
window.addEventListener('hashchange',route);
const history=[];let historyIndex=0;
$('#terminal-form').addEventListener('submit',event=>{
  event.preventDefault();const input=$('#terminal-input');const command=input.value.trim();if(!command)return;const output=$('#terminal-output');const result=resolveCommand(command,projects);
  history.push(command);historyIndex=history.length;
  if(result.clear)output.replaceChildren();else{output.append(node('p','accent',`visitor ~ $ ${command}`),node('p','',result.text));while(output.children.length>80)output.firstElementChild.remove();}
  input.value='';output.scrollTop=output.scrollHeight;
  if(result.navigate){location.hash=result.navigate;if(result.project){filter='all';technology='';renderProjects();requestAnimationFrame(()=>document.getElementById(`card-${result.project}`)?.scrollIntoView());}}
});
$('#terminal-input').addEventListener('keydown',event=>{if(event.key==='ArrowUp'||event.key==='ArrowDown'){event.preventDefault();historyIndex=Math.max(0,Math.min(history.length,historyIndex+(event.key==='ArrowUp'?-1:1)));event.target.value=history[historyIndex]||'';}});
try {
  const response=await fetch(asset('data/projects.json'));if(!response.ok)throw new Error('作品載入失敗');const manifest=await response.json();projects=manifest.projects.filter(project=>project.visibility!=='hidden');
  $('#project-total').textContent=String(projects.length).padStart(2,'0');
  $('#workspace-summary').textContent=manifest.updatedAt ? `最後更新：${manifest.updatedAt}` : '最後更新：尚未記錄';
  renderProjects();renderStack();renderDetail();route();
} catch {$('#project-error').hidden=false;}
