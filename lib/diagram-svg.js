import {layoutFlowchart} from './architecture.js';
const ns='http://www.w3.org/2000/svg';
function element(name,attributes={},content) {
  const node=document.createElementNS(ns,name);
  for(const [key,value] of Object.entries(attributes))node.setAttribute(key,String(value));
  if(content!==undefined)node.textContent=content;
  return node;
}
export function diagramSvg(diagram) {
  const graph=diagram.graph,{positions,boxes,width,height}=layoutFlowchart(graph);
  const svg=element('svg',{viewBox:`0 0 ${width} ${height}`,role:'img','aria-label':`${diagram.title}概念圖；箭頭為規劃流程，詳見文字及原始碼`});
  for(const box of boxes) {
    svg.append(element('rect',{x:box.x,y:box.y,width:box.width,height:box.height,rx:8,fill:'#f7faf8',stroke:'#9abbab','stroke-dasharray':'6 4'}));
    svg.append(element('text',{x:box.x+16,y:box.y+28,fill:'#326653','font-size':18},box.label));
  }
  for(const edge of graph.edges) {
    const a=positions.get(edge.from),b=positions.get(edge.to);
    const ax=a.x+a.width/2,ay=a.y+a.height/2,bx=b.x+b.width/2,by=b.y+b.height/2;
    const dx=bx-ax,dy=by-ay,length=Math.hypot(dx,dy);
    if(!length)throw new Error('目前不支援自連線圖形。');
    const ux=dx/length,uy=dy/length;
    const distance=Math.min(a.width/2/Math.max(Math.abs(ux),0.001),a.height/2/Math.max(Math.abs(uy),0.001));
    const x1=ax+ux*distance,y1=ay+uy*distance,x2=bx-ux*distance,y2=by-uy*distance;
    svg.append(element('path',{d:`M${x1},${y1} L${x2},${y2} M${x2-ux*10+uy*5},${y2-uy*10-ux*5} L${x2},${y2} L${x2-ux*10-uy*5},${y2-uy*10+ux*5}`,fill:'none',stroke:'#608a73','stroke-width':2}));
    if(edge.label) {
      const x=(x1+x2)/2,y=(y1+y2)/2-8;
      svg.append(element('rect',{x:x-24,y:y-19,width:48,height:27,rx:4,fill:'#fff'}));
      svg.append(element('text',{x,y,'text-anchor':'middle',fill:'#214c35','font-size':17},edge.label));
    }
  }
  for(const node of graph.nodes) {
    const box=positions.get(node.id);
    if(node.database) {
      svg.append(element('rect',{...box,fill:'#edf4ef',stroke:'#91b69e'}));
      svg.append(element('ellipse',{cx:box.x+box.width/2,cy:box.y,rx:box.width/2,ry:10,fill:'#edf4ef',stroke:'#91b69e'}));
      svg.append(element('path',{d:`M${box.x},${box.y+box.height} a${box.width/2},10 0 0,0 ${box.width},0`,fill:'#edf4ef',stroke:'#91b69e'}));
    } else if(node.decision) {
      const {x,y,width:w,height:h}=box;
      svg.append(element('polygon',{points:`${x+w/2},${y-8} ${x+w},${y+h/2} ${x+w/2},${y+h+8} ${x},${y+h/2}`,fill:'#edf4ef',stroke:'#91b69e'}));
    } else svg.append(element('rect',{...box,rx:6,fill:'#edf4ef',stroke:'#91b69e'}));
    const text=element('text',{x:box.x+box.width/2,y:box.y+box.height/2+6,'text-anchor':'middle',fill:'#214c35','font-size':17},node.label);
    svg.append(text);
  }
  return svg;
}
