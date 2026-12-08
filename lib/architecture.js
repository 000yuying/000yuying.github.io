// 僅支援本專案四張概念圖使用的 Mermaid flowchart 語法；不是完整 Mermaid 引擎。
export function parseFlowchart(source) {
  const nodes=new Map(),edges=[],groups=[];
  let direction,group=null;
  const token='([A-Za-z_][A-Za-z_0-9]*)(?:\\[([^\\]]+)\\]|\\{([^}]+)\\})?';
  const edgePattern=new RegExp(`^${token}\\s*-->\\s*(?:\\|([^|]+)\\|\\s*)?${token}$`);
  const add=(id,label,decision)=>{
    const database=Boolean(label?.startsWith('(')&&label?.endsWith(')'));
    const display=database?label.slice(1,-1):label??decision??id;
    if(!nodes.has(id)) nodes.set(id,{id,label:display,decision:Boolean(decision),database,group});
    else {
      if(label||decision) Object.assign(nodes.get(id),{label:display,decision:Boolean(decision),database});
      if(group&&!nodes.get(id).group)nodes.get(id).group=group;
    }
  };
  for(const original of source.split(/\r?\n/)) {
    const line=original.trim();
    if(!line||line.startsWith('%%'))continue;
    if(!direction) {
      const match=/^flowchart (TD|TB|LR)$/.exec(line);
      if(!match)throw new Error('架構圖需使用支援的 Mermaid flowchart 方向。');
      direction=match[1];continue;
    }
    const cluster=/^subgraph ([A-Za-z_]\w*)\[([^\]]+)\]$/.exec(line);
    if(cluster) {
      if(group)throw new Error('目前不支援巢狀群組。');
      if(groups.some(g=>g.id===cluster[1]))throw new Error('架構群組識別碼重複。');
      group=cluster[1];groups.push({id:group,label:cluster[2]});continue;
    }
    if(line==='end') {if(!group)throw new Error('群組結尾沒有對應起點。');group=null;continue;}
    const edge=edgePattern.exec(line);
    if(edge) {
      add(edge[1],edge[2],edge[3]);add(edge[5],edge[6],edge[7]);
      edges.push({from:edge[1],to:edge[5],label:edge[4]??''});continue;
    }
    throw new Error('架構圖包含未支援語法，請先更新解析與測試；不略過未知內容。');
  }
  if(!direction||group||!nodes.size)throw new Error('架構圖不完整。');
  return {direction,nodes:[...nodes.values()],edges,groups};
}
export function layoutFlowchart(graph) {
  const positions=new Map(),boxes=[];
  let top=20;
  const groups=[{id:null,label:''},...graph.groups];
  for(const group of groups) {
    const members=graph.nodes.filter(node=>node.group===group.id);
    if(!members.length)continue;
    const start=top+(group.id?45:0);
    members.forEach((node,index)=>positions.set(node.id,{x:55+(index%3)*300,y:start+Math.floor(index/3)*120,width:250,height:64}));
    const height=Math.ceil(members.length/3)*120;
    if(group.id)boxes.push({x:20,y:top,width:920,height:height+30,label:group.label});
    top=start+height+45;
  }
  return {positions,boxes,width:960,height:top};
}
