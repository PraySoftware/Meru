import './meru-preview.js';

// 保持仓库在不同列表、详情和侧栏中的色标一致。
for (const avatar of document.querySelectorAll('.meru-avatar')) {
  const name = avatar.getAttribute('data-project');
  let tone = name.codePointAt(0);
  for (const ch of name) tone = (tone * 31 + ch.codePointAt(0)) % 7;
  avatar.setAttribute('data-tone', String(tone));
}

const search = document.querySelector('.meru-search input');
if (search) {
  document.addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.altKey || event.metaKey || event.ctrlKey || event.defaultPrevented) return;
    if (event.target.closest('input, textarea, select, [contenteditable], [role="textbox"]') || !search.getClientRects().length) return;
    event.preventDefault();
    search.focus();
  });
}

const sidebar = document.querySelector('#meru-nav');
if (sidebar) {
  const trigger = document.querySelector('.meru-toggle');
  const compact = window.matchMedia('(max-width: 980px)');
  const body = document.body;
  const active = sidebar.querySelector('a.active');
  active?.setAttribute('aria-current', 'page');

  function showSidebar(visible) {
    body.classList.toggle('meru-collapsed', !visible);
    body.classList.toggle('meru-open', compact.matches && visible);
    trigger.setAttribute('aria-expanded', String(visible));
    if (visible) {
      active?.scrollIntoView({block: 'nearest'});
      if (compact.matches) (active ?? sidebar.querySelector('a')).focus();
    }
  }

  function resetSidebar() {
    showSidebar(!compact.matches && localStorage.getItem('meru.sidebar') !== 'collapsed');
  }

  resetSidebar();
  compact.addEventListener('change', resetSidebar);
  for (const button of document.querySelectorAll('[data-meru-toggle]')) {
    button.addEventListener('click', () => {
      const visible = body.classList.contains('meru-collapsed');
      showSidebar(visible);
      if (!visible) trigger.focus();
      if (!compact.matches) localStorage.setItem('meru.sidebar', visible ? 'open' : 'collapsed');
    });
  }
  document.addEventListener('keydown', (event) => {
    if (!compact.matches || body.classList.contains('meru-collapsed')) return;
    if (event.key === 'Escape') {
      showSidebar(false);
      trigger.focus();
    } else if (event.key === 'Tab') {
      const controls = [...sidebar.querySelectorAll('a, button, summary')].filter((el) => el.getClientRects().length);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

// 目录树会热替换表格，事件委托让新目录也能即时筛选。
function filterDirectory(input) {
  const table = input.closest('#repo-files-table');
  const query = input.value.trim().toLowerCase();
  let matches = 0;
  for (const row of table.querySelectorAll('.repo-file-item')) {
    const name = row.querySelector('.repo-file-cell.name').textContent;
    row.hidden = !name.toLowerCase().includes(query);
    if (!row.hidden) matches++;
  }
  table.querySelector('.meru-no-files').hidden = matches > 0;
}

document.addEventListener('input', (event) => {
  if (event.target.id === 'meru-filter') filterDirectory(event.target);
});
document.addEventListener('keydown', (event) => {
  if (event.target.id === 'meru-filter' && event.key === 'Escape') {
    event.target.value = '';
    filterDirectory(event.target);
  }
});

const review = document.querySelector('.meru-file-nav');
if (review) {
  const toolbar = review.closest('.diff-detail-box');
  const prev = review.querySelector('[data-review-prev]');
  const next = review.querySelector('[data-review-next]');
  const label = review.querySelector('output');
  const boxes = document.querySelector('#diff-file-boxes');
  let files;
  let index;
  let observer;
  let jumpY;

  function setPosition(position) {
    index = position;
    const current = files.length ? index + 1 : 0;
    label.value = `${current} / ${files.length}`;
    prev.disabled = index === 0;
    next.disabled = current === files.length;
  }

  function syncPosition() {
    // 末尾的多个短文件可能共享同一滚动位置，此时保留用户选中的文件。
    if (jumpY === window.scrollY) return;
    jumpY = undefined;
    const top = toolbar.getBoundingClientRect().bottom + 12;
    const first = files.findIndex((file) => file.getBoundingClientRect().bottom > top);
    setPosition(first === -1 ? Math.max(files.length - 1, 0) : first);
  }

  function collectFiles() {
    const offset = toolbar.offsetHeight + document.querySelector('#navbar').offsetHeight + 12;
    const margin = 1 + offset - window.innerHeight;
    observer?.disconnect();
    observer = new IntersectionObserver(syncPosition, {rootMargin: `-${offset}px 0px ${margin}px 0px`});
    files = [...boxes.querySelectorAll('.diff-file-box')].filter((el) => el.getClientRects().length);
    for (const file of files) observer.observe(file);
    jumpY = undefined;
    syncPosition();
  }

  function selectFile(delta) {
    const file = files[index + delta];
    file.tabIndex = -1;
    file.focus({preventScroll: true});
    file.scrollIntoView({block: 'start', behavior: 'instant'});
    jumpY = window.scrollY;
    setPosition(index + delta);
  }

  prev.addEventListener('click', () => selectFile(-1));
  next.addEventListener('click', () => selectFile(1));
  const sizes = new ResizeObserver(collectFiles);
  sizes.observe(toolbar);
  sizes.observe(boxes);
  sizes.observe(document.documentElement);
  new MutationObserver(collectFiles).observe(boxes, {childList: true});
  collectFiles();
}

const diffToolbar = document.querySelector('.diff-detail-box');
if (diffToolbar) {
  const sizeToolbar = () => {
    document.documentElement.style.setProperty('--meru-diff-height', `${diffToolbar.offsetHeight}px`);
  };
  sizeToolbar();
  new ResizeObserver(sizeToolbar).observe(diffToolbar);
}

const historyBar = document.querySelector('.meru-history');
if (historyBar) {
  const runs = document.querySelector('.meru-workflows .run-list');
  const links = historyBar.querySelector('.meru-run-history');
  const total = historyBar.querySelector('.meru-total');
  function refreshHistory() {
    const items = runs.querySelectorAll(':scope > [data-status]');
    historyBar.hidden = !items.length;
    const fragment = document.createDocumentFragment();
    let passed = 0;
    for (const row of items) {
      const title = row.querySelector('.item-title a');
      const state = row.querySelector('.meru-status');
      const link = document.createElement('a');
      link.href = title.href;
      link.title = `${title.textContent.trim()} · ${state.textContent.trim()}`;
      link.setAttribute('aria-label', link.title);
      link.append(state.querySelector('svg').cloneNode(true));
      fragment.append(link);
      if (row.getAttribute('data-status') === 'success') passed++;
    }
    links.replaceChildren(fragment);
    total.textContent = `${total.getAttribute('data-success')} ${passed} / ${items.length}`;
  }
  new MutationObserver(refreshHistory).observe(runs, {childList: true, subtree: true, attributes: true, attributeFilter: ['data-status']});
  refreshHistory();
}
