// 列表與內頁共用同一份影片；放大時暫停背景，關閉後恢復原本的播放偏好。
let enlargement;
function videoDialog() {
  if (enlargement) return enlargement;
  const dialog = document.createElement('dialog'); dialog.id = 'video-dialog'; dialog.setAttribute('aria-labelledby', 'video-caption');
  const bar = document.createElement('div'); bar.className = 'window-bar';
  const caption = document.createElement('span'); caption.id = 'video-caption';
  const close = document.createElement('button'); close.type = 'button'; close.textContent = '關閉'; close.setAttribute('aria-label', '關閉影片');
  const video = document.createElement('video'); video.id = 'expanded-video'; video.controls = true; video.muted = true; video.playsInline = true; video.loop = true;
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => {
    const time = video.currentTime; video.pause(); video.removeAttribute('src'); video.load();
    enlargement.restore?.(time); enlargement.restore = null;
  });
  bar.append(caption, close); dialog.append(bar, video); document.body.append(dialog);
  enlargement = {dialog, video, caption, restore: null}; return enlargement;
}
export function createProjectPreviews({asset, imageButton}) {
  const entries = new Map();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function pause(entry) { entry.video.pause(); }
  async function play(entry) {
    if (!entry.video.src) entry.video.src = entry.video.dataset.src;
    try { await entry.video.play(); } catch { /* 自動播放被拒絕時保留封面與播放按鈕。 */ }
  }
  function update(entry) {
    if (!entry.visible || document.hidden || entry.expanded || motion.matches) pause(entry);
    else void play(entry);
  }
  const observer = new IntersectionObserver(changes => {
    for (const change of changes) {
      const entry = entries.get(change.target);
      if (entry) { entry.visible = change.isIntersecting && change.intersectionRatio >= 0.25; update(entry); }
    }
  }, {threshold: [0, 0.25]});
  document.addEventListener('visibilitychange', () => { for (const entry of entries.values()) update(entry); });
  motion.addEventListener('change', () => { for (const entry of entries.values()) update(entry); });
  return {
    clear() {
      for (const entry of entries.values()) { entry.visible = false; if (entry.expanded) enlargement.dialog.close(); observer.unobserve(entry.video); pause(entry); entry.video.removeAttribute('src'); entry.video.load(); }
      entries.clear();
    },
    render(project) {
      if (!project.preview) return imageButton(project.screenshots[0]);
      const frame = document.createElement('div'); frame.className = 'project-preview';
      const video = document.createElement('video');
      video.muted = true; video.defaultMuted = true; video.loop = true; video.playsInline = true; video.preload = 'none';
      video.poster = asset(project.screenshots[0].src); video.dataset.src = asset(project.preview.src);
      video.width = 960; video.height = 600; video.setAttribute('aria-label', project.preview.alt);
      const entry = {video, visible: false, expanded: false};
      const expand = document.createElement('button'); expand.type = 'button'; expand.className = 'preview-expand'; expand.textContent = '放大預覽'; expand.setAttribute('aria-label', `放大預覽：${project.name}`);
      function open() {
        const modal = videoDialog(); const time = video.currentTime;
        entry.expanded = true; pause(entry);
        modal.caption.textContent = project.preview.alt; modal.video.setAttribute('aria-label', project.preview.alt);
        modal.video.poster = video.poster; modal.video.src = video.dataset.src;
        modal.video.addEventListener('loadedmetadata', () => { modal.video.currentTime = time; }, {once: true});
        modal.restore = currentTime => { entry.expanded = false; if (video.readyState) video.currentTime = currentTime; update(entry); };
        modal.dialog.showModal(); void modal.video.play().catch(() => {});
      }
      expand.addEventListener('click', open); video.addEventListener('click', open);
      video.addEventListener('error', () => {
        observer.unobserve(video); entries.delete(video);
        frame.replaceChildren(imageButton(project.screenshots[0]));
      }, {once: true});
      entries.set(video, entry); frame.append(video, expand); observer.observe(video);
      return frame;
    }
  };
}
