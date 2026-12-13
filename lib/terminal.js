import {stages} from './ai-workflow.js';
// 白名單指令僅回傳瀏覽器操作，不執行系統程序或程式碼。
export function resolveCommand(input, projects) {
  const [command, ...args] = input.trim().split(/\s+/);
  const target = args.join(' ');
  if (!command) return {text: ''};
  if (command === 'help' && !target) return {text: 'help                 指令說明\nwhoami               關於我\nls                   列出作品\ncd about|why|projects|workflow|stack\ncd <作品代號>         開啟作品詳情，例如 cd flowerp\nstack [技術名稱]     哪些作品用了這項技術\nworkflow             閱讀開發流程\nclear                清除畫面'};
  if (command === 'whoami' && !target) return {text: 'Yuying · Software Engineer · Backend-focused\nPHP / Laravel / Go'};
  if (command === 'ls' && (!target || target === './projects' || target === 'projects')) return {text: projects.map(p => `${p.id.padEnd(13)} ${p.name} / ${p.kind}`).join('\n')};
  if (command === 'clear' && !target) return {clear: true};
  if (command === 'workflow' && !target) return {text: stages.map(stage=>`${stage.no}. ${stage.title}`).join('\n')+'\n可輸入 cd workflow 前往。',navigate: 'workflow'};
  if (command === 'stack') {
    const matches = target ? projects.filter(p => p.tech.some(t => t.toLowerCase() === target.toLowerCase())) : projects;
    return {text: matches.length ? matches.map(p => `${p.name}\n  └─ ${p.tech.join(' · ')}`).join('\n') : `找不到「${target}」的相關作品。請輸入 stack 查看全部技術。`};
  }
  if (command === 'cd') {
    const destination = target.replace(/^\.\//,'').replace(/^\//,'');
    if (['','~','..','about','why','projects','workflow','stack'].includes(destination)) return {text:`開啟 /${destination && !['~','..'].includes(destination) ? destination : 'about'}`,navigate: ['','~','..'].includes(destination) ? 'about' : destination};
    const id=destination.replace(/^projects?\//,'');
    const project=projects.find(p=>p.id===id);
    if (project) return {text:`開啟 ${project.name} 專案詳情。`,navigate:`project/${project.id}`};
    return {text:'找不到這個頁面。輸入 ls 查看作品，或 help 查看可用位置。'};
  }
  return {text:'不支援此指令或參數。輸入 help 查看可用指令。'};
}
