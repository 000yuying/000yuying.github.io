// 作品詳細頁的純資料邏輯：路由判斷、資料欄位檢查與架構圖座標計算。
// 這裡不碰 DOM，讓 Node 測試可以直接驗證；畫面端只把結果轉成元素並以 textContent 寫入文字。

const BOX_WIDTH = 180;
const BOX_HEIGHT = 84;
const GAP_X = 70;
const GAP_Y = 56;
const PADDING = 20;
const HTML_LIKE = /[<>]/;

export function resolveRoute(hash, projects) {
  const target = String(hash || '').replace(/^#/, '');
  if (!target.startsWith('project/')) return {view: 'home', target};
  const [id,section,...extra] = target.slice('project/'.length).split('#');
  if (extra.length || (section!==undefined && !['operation','implementation','verification'].includes(section))) return {view:'home',target:'projects',unknown:true};
  const project = projects.find(item => item.id === id);
  if (!project) return {view: 'home', target: 'projects', unknown: true};
  return {view: 'detail', project,...(section ? {section} : {})};
}

// 粗估文字寬度：英數約字級 0.6 倍，中文等全形字約 1 倍。只用來防止標籤超出方框。
export function estimateTextWidth(text, fontSize) {
  let width = 0;
  for (const char of String(text)) width += char.charCodeAt(0) < 0x2e80 ? fontSize * 0.6 : fontSize;
  return width;
}

function collectStrings(value, path, out) {
  if (typeof value === 'string') out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((item, index) => collectStrings(item, `${path}[${index}]`, out));
  else if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) collectStrings(item, `${path}.${key}`, out);
  return out;
}

const filled = value => typeof value === 'string' && value.trim().length > 0;
const isDate = value => /^\d{4}-\d{2}-\d{2}$/.test(String(value));

// 回傳錯誤訊息陣列；空陣列代表資料可直接渲染。
export function validateProject(project) {
  const errors = [];
  const need = (condition, message) => { if (!condition) errors.push(`${project?.id || '未知作品'}：${message}`); };
  need(filled(project?.id) && /^[a-z0-9-]+$/.test(project.id), 'id 只能使用小寫英數與連字號');
  for (const key of ['name', 'kind', 'summary', 'cardSummary']) need(filled(project?.[key]), `缺少 ${key}`);
  need(filled(project?.status?.label) && isDate(project?.status?.asOf) && filled(project?.status?.source), 'status 需要 label、asOf 與 source');
  need(Array.isArray(project?.features) && project.features.length >= 4, 'features 至少 4 項');
  need(Array.isArray(project?.screenshots) && project.screenshots.length === 3, 'screenshots 需為 3 張');
  if(project?.preview !== undefined) {
    need(/^assets\/projects\/[a-z0-9-]+\.mp4$/.test(project.preview?.src), 'preview.src 需為本機 MP4 素材');
    need(filled(project.preview?.alt), 'preview.alt 需說明影片操作');
  }
  need(Array.isArray(project?.highlights) && project.highlights.length >= 2, 'highlights 至少 2 項');
  for (const item of project?.highlights || []) need(['title', 'problem', 'approach', 'tradeoff'].every(key => filled(item[key])), `技術難點「${item.title || '未命名'}」需有問題、做法與取捨`);
  const detail = project?.detail || {};
  need(filled(detail.problem), '缺少使用情境 detail.problem');
  need(Array.isArray(detail.walkthrough) && detail.walkthrough.length >= 2 && detail.walkthrough.length <= 4, '操作流程需 2～4 步');
  for (const step of detail.walkthrough || []) need(filled(step.title) && filled(step.text), '操作步驟需有 title 與 text');
  if (detail.constraints !== undefined) need(Array.isArray(detail.constraints) && detail.constraints.length > 0 && detail.constraints.every(filled), 'constraints 需為非空文字陣列');
  if (detail.outcome !== undefined) need(filled(detail.outcome), 'outcome 需為文字');
  for (const step of detail.walkthrough || []) if (step.points !== undefined) need(Array.isArray(step.points) && step.points.length > 0 && step.points.every(filled), '操作步驟的 points 需為非空文字陣列');
  const architecture = detail.architecture || {};
  need(filled(architecture.summary), '缺少架構說明');
  need(Array.isArray(architecture.reasons) && architecture.reasons.length >= 2 && architecture.reasons.length <= 4, '選型理由需 2～4 點');
  const nodes = Array.isArray(architecture.nodes) ? architecture.nodes : [];
  need(nodes.length >= 2 && nodes.length <= 6, '架構節點需 2～6 個');
  const ids = new Set();
  const cells = new Set();
  for (const item of nodes) {
    need(filled(item.id) && !ids.has(item.id), `架構節點 id 重複或缺少：${item.id}`);
    ids.add(item.id);
    need(Number.isInteger(item.col) && item.col >= 0 && item.col <= 3 && Number.isInteger(item.row) && item.row >= 0 && item.row <= 1, `節點 ${item.id} 的 col 需為 0～3、row 需為 0～1`);
    need(!cells.has(`${item.col},${item.row}`), `節點 ${item.id} 與其他節點位置重疊`);
    cells.add(`${item.col},${item.row}`);
    need(filled(item.label) && estimateTextWidth(item.label, 14) <= BOX_WIDTH - 16, `節點 ${item.id} 標題過長`);
    need(filled(item.sub) && estimateTextWidth(item.sub, 12) <= BOX_WIDTH - 16, `節點 ${item.id} 副標過長`);
  }
  const edges = Array.isArray(architecture.edges) ? architecture.edges : [];
  need(edges.length >= 1, '架構至少需要 1 條連線');
  for (const edge of edges) {
    need(ids.has(edge.from) && ids.has(edge.to) && edge.from !== edge.to, `連線 ${edge.from} → ${edge.to} 指向不存在的節點`);
    need(filled(edge.label), `連線 ${edge.from} → ${edge.to} 缺少說明`);
    const from = nodes.find(item => item.id === edge.from);
    const to = nodes.find(item => item.id === edge.to);
    if (from && to) need(from.col === to.col || from.row === to.row, `連線 ${edge.from} → ${edge.to} 需在同一列或同一欄，避免線條穿過其他方框`);
  }
  const verification = detail.verification || {};
  need(Array.isArray(verification.items) && verification.items.length >= 1, '測試與驗證至少 1 項');
  for (const item of verification.items || []) need(filled(item.label) && filled(item.result) && filled(item.source) && isDate(item.asOf), `驗證項目「${item.label || '未命名'}」需有結果、來源與資料日期`);
  need(filled(verification.ci), '缺少 CI 範圍說明');
  need(filled(verification.basis), '缺少資料版本說明');
  for (const [path, value] of collectStrings(project, 'project', [])) need(!HTML_LIKE.test(value), `${path} 不得包含角括號或 HTML`);
  return errors;
}

function box(position) {
  const x = PADDING + position.col * (BOX_WIDTH + GAP_X);
  const y = PADDING + position.row * (BOX_HEIGHT + GAP_Y);
  return {x, y, cx: x + BOX_WIDTH / 2, cy: y + BOX_HEIGHT / 2};
}

function arrow(x, y, direction) {
  const wings = {right: [[-8, -6], [-8, 6]], left: [[8, -6], [8, 6]], down: [[-6, -8], [6, -8]], up: [[-6, 8], [6, 8]]}[direction];
  return wings.map(([dx, dy]) => `M${x} ${y}l${dx} ${dy}`).join(' ');
}

// 依節點欄列計算 SVG 圖形。orientation 為 tall 時欄列互換，供手機直向閱讀。
// 回傳的 attrs 只含座標與固定 class；所有資料文字只出現在 text 欄位。
export function layoutDiagram(architecture, orientation = 'wide') {
  const position = item => orientation === 'tall' ? {col: item.row, row: item.col} : {col: item.col, row: item.row};
  const boxes = new Map(architecture.nodes.map(item => [item.id, box(position(item))]));
  const cols = Math.max(...architecture.nodes.map(item => position(item).col)) + 1;
  const rows = Math.max(...architecture.nodes.map(item => position(item).row)) + 1;
  const width = PADDING * 2 + cols * BOX_WIDTH + (cols - 1) * GAP_X;
  const height = PADDING * 2 + rows * BOX_HEIGHT + (rows - 1) * GAP_Y;
  const shapes = [];
  architecture.edges.forEach((edge, index) => {
    const a = boxes.get(edge.from);
    const b = boxes.get(edge.to);
    let path;
    let mid;
    if (a.y === b.y) {
      const forward = b.x > a.x;
      const x1 = forward ? a.x + BOX_WIDTH : a.x;
      const x2 = forward ? b.x : b.x + BOX_WIDTH;
      path = `M${x1} ${a.cy}H${x2} ${arrow(x2, a.cy, forward ? 'right' : 'left')}`;
      mid = {x: (x1 + x2) / 2, y: a.cy};
    } else {
      const down = b.y > a.y;
      const y1 = down ? a.y + BOX_HEIGHT : a.y;
      const y2 = down ? b.y : b.y + BOX_HEIGHT;
      path = `M${a.cx} ${y1}V${y2} ${arrow(a.cx, y2, down ? 'down' : 'up')}`;
      mid = {x: a.cx, y: (y1 + y2) / 2};
    }
    shapes.push({tag: 'path', attrs: {d: path, class: 'diagram-edge'}});
    shapes.push({tag: 'circle', attrs: {cx: mid.x, cy: mid.y, r: 11, class: 'diagram-marker'}});
    shapes.push({tag: 'text', attrs: {x: mid.x, y: mid.y + 4, 'text-anchor': 'middle', class: 'diagram-marker-text'}, text: String(index + 1)});
  });
  for (const item of architecture.nodes) {
    const b = boxes.get(item.id);
    shapes.push({tag: 'rect', attrs: {x: b.x, y: b.y, width: BOX_WIDTH, height: BOX_HEIGHT, rx: 5}});
    shapes.push({tag: 'text', attrs: {x: b.cx, y: b.y + 36, 'text-anchor': 'middle', class: 'diagram-label'}, text: item.label});
    shapes.push({tag: 'text', attrs: {x: b.cx, y: b.y + 62, 'text-anchor': 'middle', class: 'diagram-sub'}, text: item.sub});
  }
  const name = id => architecture.nodes.find(item => item.id === id).label;
  const flows = architecture.edges.map(edge => `${name(edge.from)} → ${name(edge.to)}：${edge.label}`);
  return {width, height, shapes, flows, label: `${architecture.summary} ${flows.map((flow, index) => `${index + 1}. ${flow}`).join('；')}`};
}
