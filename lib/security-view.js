import {deployment,deploymentNodes,deploymentRows,defaultDeploymentNode} from './security.js';
const make=(tag,className,text)=>{const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;};
const narrow=matchMedia('(max-width: 700px)');
// 三列部署流程：節點是按鈕、連線是文字，點節點在說明面板顯示細節；與 AI 協作圖相同的互動方式。
export function renderSecurity(){
  document.querySelector('#security-title').textContent=deployment.title;
  document.querySelector('#security-summary').textContent=deployment.summary;
  const host=document.querySelector('#security-diagram');
  const panel=make('div','deploy-panel diagram-panel');panel.id='deploy-panel';panel.setAttribute('aria-live','polite');panel.setAttribute('aria-atomic','true');
  const buttons=[];let selected=defaultDeploymentNode,lastButton=null;
  const nodeButton=(id,className='deploy-node')=>{
    const data=deploymentNodes[id];const button=make('button',className);button.type='button';button.dataset.node=id;button.setAttribute('aria-controls',panel.id);
    button.append(make('strong','',data.label));
    for(const sub of data.sub||[])button.append(make('span','deploy-node-sub',sub));
    button.addEventListener('click',()=>show(id,button));buttons.push(button);return button;
  };
  const rows=deploymentRows.map(row=>{
    const section=make('div',`deploy-row deploy-row-${row.id}`);section.setAttribute('role','group');section.setAttribute('aria-label',row.label);
    section.append(make('p','deploy-row-label',row.label));
    const flow=make('ol','deploy-flow');
    row.nodes.forEach((id,index)=>{
      const item=make('li','deploy-step');item.append(nodeButton(id));flow.append(item);
      if(index<row.edges.length){const edge=make('li','deploy-edge');if(!row.edges[index])edge.setAttribute('aria-hidden','true');if(row.edges[index]){const label=make('span','deploy-edge-label');label.append(...row.edges[index].split('，').map((part,i,all)=>make('span','',i<all.length-1?`${part}，`:part)));edge.append(label);}edge.append(make('span','deploy-edge-line'));flow.append(edge);}
    });
    section.append(flow);
    if(row.note){const note=make('div','deploy-note');const button=nodeButton(row.note.node,'deploy-note-button');button.replaceChildren(make('span','',row.note.text));note.append(button);section.append(note);}
    return section;
  });
  const show=(id,source)=>{
    selected=id;lastButton=source||buttons.find(button=>button.dataset.node===id);
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.node===id));
    const data=deploymentNodes[id];
    const head=make('div','diagram-panel-head');head.append(make('h4','',data.label));
    const parts=[head];if(data.sub?.length)parts.push(make('p','deploy-panel-sub',data.sub.join('、')));
    const dl=make('dl');for(const detail of data.details)dl.append(make('dt','',detail.label),make('dd','',detail.text));parts.push(dl);
    panel.replaceChildren(...parts);
    if(narrow.matches)lastButton.after(panel);else host.append(panel);
  };
  host.replaceChildren(...rows,panel);
  show(selected);narrow.addEventListener('change',()=>show(selected,lastButton));
}
