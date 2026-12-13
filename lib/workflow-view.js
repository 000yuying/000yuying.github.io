import {aiWorkflowIntro,lanes,stages,statusLabels,loopBack,caseStudy,guardrails} from './ai-workflow.js';
const make=(tag,className,text)=>{const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;};
const badge=(status,label=statusLabels[status])=>make('span',`workflow-status status-${status}`,label);
const actor=id=>make('span',`workflow-actor actor-${id}`,lanes.find(lane=>lane.id===id).label);
const narrow=matchMedia('(max-width: 700px)');
// 案例步驟依 stage 分組，保留原本的步驟編號，讓訪客仍看得出先後順序。
export function caseStepsByStage(){
  const groups=new Map(stages.map(stage=>[stage.id,[]]));
  caseStudy.steps.forEach(step=>groups.get(step.stage).push(step));
  return groups;
}
// 單列七階段流程；文字一律經 textContent 寫入，按鈕保留原生鍵盤行為。
export function renderWorkflow(){
  document.querySelector('#workflow-intro').textContent=aiWorkflowIntro;
  const host=document.querySelector('#workflow-lifecycle');
  const byStage=caseStepsByStage();
  let mode='flow',selected=0;

  const toggle=make('div','diagram-toggle');toggle.setAttribute('role','group');toggle.setAttribute('aria-label','流程圖顯示內容');
  const modes=[['flow','流程說明'],['case',caseStudy.toggle]].map(([id,label])=>{const button=make('button','',label);button.type='button';button.dataset.mode=id;button.addEventListener('click',()=>setMode(id));toggle.append(button);return button;});
  const caseLead=make('p','workflow-case-lead',caseStudy.lead);

  const track=make('ol','workflow-track');track.setAttribute('aria-label','AI 協作流程七個階段');
  const panel=make('div','workflow-panel diagram-panel');panel.id='workflow-panel';panel.setAttribute('aria-live','polite');panel.setAttribute('aria-atomic','true');
  const buttons=stages.map(stage=>{
    const item=make('li','workflow-step');const button=make('button','workflow-stage');button.type='button';button.setAttribute('aria-controls',panel.id);
    button.addEventListener('click',()=>show(stages.indexOf(stage)));item.append(button);track.append(item);return button;
  });
  const loop=make('div','workflow-loop');
  loop.append(make('span','workflow-loop-label',loopBack.label));
  const target=stages.find(stage=>stage.id===loopBack.to);
  loop.append(make('span','workflow-loop-target',`回到 ${target.no}. ${target.title}`));

  const fillStage=(button,stage)=>{
    const parts=[make('span','workflow-stage-no',String(stage.no).padStart(2,'0')),make('strong','workflow-stage-title',stage.title)];
    if(mode==='flow'){
      const roles=make('span','workflow-stage-roles');roles.append(...stage.lanes.map(actor));
      parts.push(roles,badge(stage.status));
    }else{
      const steps=byStage.get(stage.id);
      const list=make('span','workflow-stage-case');
      if(!steps.length)list.append(make('span','workflow-case-none','—'));
      for(const step of steps){const line=make('span','workflow-case-line');line.append(actor(step.actor),make('span','workflow-case-short',step.short));list.append(line);}
      parts.push(list);
    }
    button.replaceChildren(...parts);
    button.classList.toggle('is-empty',mode==='case'&&!byStage.get(stage.id).length);
  };
  const show=index=>{
    selected=index;const stage=stages[index];
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    const head=make('div','diagram-panel-head');head.append(make('h4','',`${stage.no}. ${stage.title}`));
    if(mode==='flow'){
      head.append(badge(stage.status));
      const roles=make('p','workflow-panel-roles');roles.append(make('span','',`參與：`),...stage.lanes.map(actor));
      const dl=make('dl');for(const [label,key] of [['實際做法','how'],['解決的問題','problem'],['專案舉例','evidence']])if(stage[key])dl.append(make('dt','',label),make('dd','',stage[key]));
      panel.replaceChildren(head,roles,dl);
    }else{
      const steps=byStage.get(stage.id);
      const parts=[head];
      if(!steps.length)parts.push(make('p','workflow-panel-empty',caseStudy.empty));
      else{const list=make('ol','workflow-panel-steps');for(const step of steps){const li=make('li');const meta=make('p','workflow-panel-step-meta');meta.append(actor(step.actor));li.append(meta,make('p','',step.text));list.append(li);}parts.push(list);}
      panel.replaceChildren(...parts);
    }
    if(narrow.matches)buttons[index].after(panel);else loop.after(panel);
  };
  const setMode=next=>{
    mode=next;host.dataset.mode=next;caseLead.hidden=next!=='case';
    modes.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mode===next)));
    stages.forEach((stage,index)=>fillStage(buttons[index],stage));show(selected);
  };
  const flow=make('div','workflow-flow');flow.append(track,loop);
  host.replaceChildren(toggle,caseLead,flow,panel);
  setMode('flow');narrow.addEventListener('change',()=>show(selected));

  document.querySelector('#workflow-legend').append(...Object.keys(statusLabels).map(badge));
  const body=document.querySelector('#workflow-guardrails tbody');guardrails.forEach(rule=>{const tr=make('tr');for(const [label,key] of [['規則','rule'],['何時檢查','when'],['怎麼執行','how'],['把關方式','status']]){const td=make('td');td.dataset.label=label;td.append(key==='status'?badge(rule.status,rule.method):document.createTextNode(rule[key]));tr.append(td);}body.append(tr);});
}
