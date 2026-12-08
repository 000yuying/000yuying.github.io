// 白名單指令僅回傳瀏覽器操作，不執行系統程序或程式碼。
export function resolveCommand(input, projects) {
  const [command, ...args] = input.trim().split(/\s+/);
  const target = args.join(' ');
  if (!command) return {text: ''};
  if (command === 'help' && !target) return {text: 'help                 指令說明\nwhoami               關於我\nls                   列出作品\ncd about|why|projects|workflow|stack\ncd flowerp           開啟 FlowERP 詳情\nstack [技術名稱]     技術與作品關聯\nworkflow             閱讀開發流程\nclear                清除畫面'};
  if (command === 'whoami' && !target) return {text: 'Yuying · Software Engineer · Backend-focused\nPHP / Laravel / Go'};
  if (command === 'ls' && (!target || target === './projects' || target === 'projects')) return {text: projects.map(p => `${p.id.padEnd(13)} ${p.name} / ${p.kind}`).join('\n')};
  if (command === 'clear' && !target) return {clear: true};
  if (command === 'workflow' && !target) return {text: '需求與驗收 → 架構設計 → 實作 → 測試 → 人工審查與交付',navigate: 'workflow'};
  if (command === 'stack') {
    const matches = target ? projects.filter(p => p.tech.some(t => t.toLowerCase() === target.toLowerCase())) : projects;
    return {text: matches.length ? matches.map(p => `${p.name}\n  └─ ${p.tech.join(' · ')}`).join('\n') : `找不到「${target}」的作品關聯。請輸入 stack 查看全部技術。`};
  }
  if (command === 'cd') {
    const destination = target.replace(/^\.\//,'').replace(/^\//,'');
    if (['','~','..','about','why','projects','workflow','stack'].includes(destination)) return {text:`開啟 /${destination && !['~','..'].includes(destination) ? destination : 'about'}`,navigate: ['','~','..'].includes(destination) ? 'about' : destination};
    if (['flowerp','projects/flowerp','project/flowerp'].includes(destination)) return {text:'開啟 FlowERP 專案詳情。',navigate:'project/flowerp'};
    const project=projects.find(p=>p.id===destination);
    if (project) return {text:`開啟 ${project.name}。`,navigate:'projects',project:destination};
    return {text:'找不到此瀏覽位置。輸入 ls 查看作品，或 help 查看可用位置。'};
  }
  return {text:'不支援此指令或參數。輸入 help 查看可用指令。'};
}
