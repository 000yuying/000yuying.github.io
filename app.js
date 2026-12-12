import {siteConfig} from './site-config.js';
import {resolveCommand} from './lib/terminal.js';
import {workflow} from './lib/workflow.js';
import {deployment,securityLayers,deploymentOverview,deploymentFlowLead} from './lib/security.js';
import {resolveRoute,layoutDiagram} from './lib/project-detail.js';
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
let projects=[];
let collaboration=null;
let filter='all';
let technology='';
function renderProjects() {
  const selected=projects.filter(p=>(filter==='all'||(filter==='tools' ? ['office','seclab'].includes(p.id) : !['office','seclab'].includes(p.id)))&&(!technology||p.tech.includes(technology)));
  const cards=selected.map(project=>{
    const card=node('article','project-card');card.id=`card-${project.id}`;
    const bar=node('div','project-titlebar');const file=node('span','project-file');file.append(traffic(),node('span','',`projects / ${project.id}`));bar.append(file,node('span','project-status',project.status.label));
    const cover=node('div','project-cover');cover.append(imageButton(project.screenshots[0]));
    const body=node('div','project-body');const heading=node('div','project-name-row');heading.append(node('h3','',project.name),node('span','project-kind',project.kind));
    body.append(heading,node('p','project-summary',project.cardSummary),tags(project));
    const bottom=node('div','project-bottom');const link=node('a','','閱讀專案');link.href=`#project/${project.id}`;link.setAttribute('aria-label',`閱讀專案：${project.name}`);bottom.append(link,node('span','',`資料日期 ${project.status.asOf}`));
    body.append(bottom);card.append(bar,cover,body);return card;
  });
  $('#project-list').replaceChildren(...cards);
  if(!cards.length)$('#project-list').append(node('p','empty-state','此分類沒有符合的作品。'));
}
for(const button of document.querySelectorAll('[data-filter]'))button.addEventListener('click',()=>{
  filter=button.dataset.filter;technology='';for(const sibling of document.querySelectorAll('[data-filter]'))sibling.setAttribute('aria-pressed',String(sibling===button));renderProjects();
});
function renderStack() {
  const groups=[['backend',['PHP','Go','Python','Rust','Kotlin']],['frontend',['Vue','React','TypeScript']],['data',['PostgreSQL','SQLite','IndexedDB']],['tools',['Postman','OpenAPI']]];
  for(const [group,technologies] of groups) {
    const details=node('details');details.open=group==='backend';details.append(node('summary','',`./${group}`));
    for(const tech of technologies){const matches=projects.filter(p=>p.tech.includes(tech));if(!matches.length)continue;const line=node('p');const link=node('a','',`├─ ${tech}`);link.href='#projects';link.addEventListener('click',()=>{technology=tech;filter='all';for(const button of document.querySelectorAll('[data-filter]'))button.setAttribute('aria-pressed',String(button.dataset.filter==='all'));renderProjects();});line.append(link,node('span','',`\n   ${matches.map(p=>p.name).join(' / ')}`));details.append(line);}
    $('#stack-tree').append(details);
  }
}
function renderSecurity(){
  $('#security-title').textContent=deployment.title;$('#security-summary').textContent=deployment.summary;$('#security-flow-lead').textContent=deploymentFlowLead;$('#security-overview').replaceChildren(...deploymentOverview.map(item=>{const li=node('li');li.append(node('strong','',item.label),node('span','',item.text));return li;}));
  const wide=layoutDiagram(deployment,'wide');const tall=layoutDiagram(deployment,'tall');
  const flows=node('ol','diagram-flows');flows.append(...deployment.edges.map(edge=>node('li','',edge.label)));
  $('#security-diagram').replaceChildren(diagramSvg(wide,deployment,'diagram-wide'),diagramSvg(tall,deployment,'diagram-tall'),flows);
  $('#security-layers').replaceChildren(...securityLayers.map(layer=>{const item=node('li');item.append(node('h3','',layer.title),node('p','',layer.text));if(layer.why)item.append(node('p','security-why',layer.why));return item;}));
}
$('#workflow-cards').replaceChildren(...workflow.map((step,index)=>{const item=node('li',`workflow-card is-${step.owner}`);const head=node('div','workflow-card-head');head.append(node('span','workflow-card-no',String(index+1)),node('h4','',step.title));item.append(head,node('span','workflow-role',step.role),node('p','',step.text));return item;}));
renderSecurity();
function detailSection(label,title) {const section=node('section','detail-section');section.append(node('p','section-kicker',label),node('h2','',title));return section;}
function list(items,className) {const ul=node('ul',className);ul.append(...items.map(item=>node('li','',item)));return ul;}
// SVG 只用 setAttribute 設定座標與固定 class；資料文字一律經 textContent 寫入。
function diagramSvg(layout,architecture,className) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox',`0 0 ${layout.width} ${layout.height}`);svg.setAttribute('class',`diagram ${className}`);svg.setAttribute('role','img');svg.setAttribute('aria-label',layout.label);
  svg.style.maxWidth=`${layout.width}px`;
  for(const shape of layout.shapes){const element=document.createElementNS(svg.namespaceURI,shape.tag);for(const [key,value] of Object.entries(shape.attrs))element.setAttribute(key,String(value));if(shape.text!==undefined)element.textContent=shape.text;svg.append(element);}
  return svg;
}
function renderDetail(project) {
  const detail=$('#detail-view');const info=project.detail;detail.replaceChildren();
  const back=node('a','breadcrumb-link','cd ../projects');back.href='#projects';detail.append(back);
  const head=node('header','detail-head');const title=node('h1','',project.name);title.id='detail-title';head.append(node('p','section-kicker',`PROJECT / ${project.id.toUpperCase()}`),title,node('p','role',project.kind));
  const meta=node('div','detail-meta');const pill=node('span','pill',project.status.label);pill.title=`資料日期 ${project.status.asOf}`;meta.append(pill,tags(project));head.append(meta,node('p','',project.summary));if(project.demo){const demo=node('div','detail-demo');const go=node('a','demo-link',`${project.demo.label} ↗`);go.href=project.demo.url;go.target='_blank';go.rel='noopener noreferrer';demo.append(go,node('span','',project.demo.note));head.append(demo);}detail.append(head);
  const frame=node('div','window');const bar=node('div','window-bar');bar.append(traffic(),node('span','',`${project.id} / overview`),node('span','','點擊放大'));frame.append(bar,imageButton(project.screenshots[0],'detail-main-shot'));detail.append(frame);
  const split=node('div','detail-split');const problem=detailSection('THE PROBLEM','使用情境');problem.append(node('p','',info.problem));if(info.constraints?.length)problem.append(node('h3','','排班限制條件'),list(info.constraints));
  const features=detailSection('WHAT IT DOES','主要功能');features.append(list(project.features));split.append(problem,features);detail.append(split);
  const operation=detailSection('WALKTHROUGH','操作流程');operation.classList.add('operation');operation.append(node('p','',info.outcome||'選擇步驟，查看各階段的操作與處理方式。'));
  const controls=node('div','operation-controls');controls.setAttribute('role','group');controls.setAttribute('aria-label','操作流程步驟');const output=node('div','operation-output');output.setAttribute('aria-live','polite');
  const showStep=step=>{const parts=[node('p','',step.text)];if(step.points?.length)parts.push(list(step.points));output.replaceChildren(...parts);};
  info.walkthrough.forEach((step,index)=>{const button=node('button','',step.title);button.type='button';button.setAttribute('aria-pressed',String(index===0));button.addEventListener('click',()=>{showStep(step);for(const sibling of controls.children)sibling.setAttribute('aria-pressed',String(sibling===button));});controls.append(button);});
  showStep(info.walkthrough[0]);operation.append(controls,output);detail.append(operation);
  const gallery=node('div','detail-gallery');for(const shot of project.screenshots.slice(1)){const figure=node('figure');figure.append(imageButton(shot),node('figcaption','',shot.alt));gallery.append(figure);}detail.append(gallery);
  const architecture=detailSection('ARCHITECTURE','系統架構');architecture.append(node('p','',info.architecture.summary));
  const wide=layoutDiagram(info.architecture,'wide');const tall=layoutDiagram(info.architecture,'tall');
  const figure=node('figure','diagram-frame');figure.append(diagramSvg(wide,info.architecture,'diagram-wide'),diagramSvg(tall,info.architecture,'diagram-tall'));
  const flows=node('ol','diagram-flows');flows.append(...wide.flows.map(flow=>node('li','',flow)));figure.append(flows);architecture.append(figure);
  architecture.append(node('h3','','為什麼選這些技術'),list(info.architecture.reasons));detail.append(architecture);
  const engineering=detailSection('ENGINEERING NOTES','技術難點與解法');
  for(const highlight of project.highlights){const report=node('div','window report');const notes=node('dl');for(const [label,key] of [['問題','problem'],['做法','approach'],['取捨','tradeoff']])notes.append(node('dt','',label),node('dd','',highlight[key]));report.append(node('h3','report-title',`$ ${highlight.title}`),notes);engineering.append(report);}
  detail.append(engineering);
  if(project.operations?.length){const ops=detailSection('DEPLOYMENT & OPS','部署、安全與維運');for(const item of project.operations){const report=node('div','window report');const notes=node('dl');for(const [label,key] of [['問題','problem'],['做法','approach'],['取捨','tradeoff']])notes.append(node('dt','',label),node('dd','',item[key]));report.append(node('h3','report-title',`$ ${item.title}`),notes);ops.append(report);}detail.append(ops);}
  const verification=detailSection('VERIFICATION','測試與驗證');verification.append(node('p','',info.verification.basis));
  const checks=node('ul','evidence-list');for(const item of info.verification.items){const li=node('li');li.append(node('strong','',item.label),node('span','',item.result),node('small','',`來源：${item.source}・資料日期 ${item.asOf}`));checks.append(li);}
  verification.append(checks,node('p','evidence-ci',`CI 範圍：${info.verification.ci}`));detail.append(verification);
  const lessons=collaboration?collaboration.examples.filter(example=>example.project===project.id):[];
  if(lessons.length){const pitfalls=detailSection('LESSONS LEARNED','踩坑紀錄');pitfalls.append(node('p','','開發與驗收過程中實際遇到的問題，以及怎麼發現、怎麼修正。'),list(lessons.map(example=>example.text),'ai-examples'));detail.append(pitfalls);}
}
function route() {
  const resolved=resolveRoute(location.hash,projects);
  if(resolved.unknown)window.history.replaceState(null,'','#projects');
  const detail=resolved.view==='detail';const target=detail?'':resolved.target;
  if(detail)renderDetail(resolved.project);
  $('#home-view').hidden=detail;$('#detail-view').hidden=!detail;$('#breadcrumb').textContent=detail?`projects / ${resolved.project.id}`:'portfolio';document.title=detail?`${resolved.project.name} | Yuying's Side Projects`:"Yuying's Side Projects";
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
  if(result.navigate)location.hash=result.navigate;
});
$('#terminal-input').addEventListener('keydown',event=>{if(event.key==='ArrowUp'||event.key==='ArrowDown'){event.preventDefault();historyIndex=Math.max(0,Math.min(history.length,historyIndex+(event.key==='ArrowUp'?-1:1)));event.target.value=history[historyIndex]||'';}});
try {
  const response=await fetch(asset('data/projects.json'));if(!response.ok)throw new Error('作品載入失敗');const manifest=await response.json();projects=manifest.projects.filter(project=>project.visibility!=='hidden');collaboration=manifest.collaboration||null;
  $('#project-total').textContent=String(projects.length).padStart(2,'0');
  $('#workspace-summary').textContent=manifest.updatedAt ? `最後更新：${manifest.updatedAt}` : '最後更新：尚未記錄';
  renderProjects();renderStack();route();
} catch {$('#project-error').hidden=false;}
