const imageExtensions = new Set('asd png jpg jpeg gif apng webp bmp ico avif heif heic jxl tiff tif btf tga qoi hdr exr pbm pgm ppm pam pnm svg svgz ora kra krz xcf psd psb clip afphoto afdesign afpub af'.split(' '));
const viewerURL = new URL('../nanorp/embed.html', import.meta.url);

class MeruPreview extends HTMLElement {
  connectedCallback() {
    const name = this.getAttribute('data-path').split('/').pop();
    const ext = name.split('.').pop().toLowerCase();
    if (!name.includes('.') || !imageExtensions.has(ext)) return;

    this.renderToolbar(name, ext);
  }

  renderToolbar(name, ext) {
    this.innerHTML = `
      <div class="meru-preview-bar">
        <strong>NanoRP</strong>
        <span class="ui label"></span>
        <span role="status"></span>
        <button type="button" class="ui small basic button">打开预览</button>
      </div>`;
    this.querySelector('.label').textContent = ext.toUpperCase();
    const toggle = this.querySelector('button');
    const status = this.querySelector('[role="status"]');
    toggle.addEventListener('click', async () => {
      if (this.controller) {
        this.closePreview();
        toggle.textContent = '打开预览';
        status.textContent = '';
        return;
      }
      toggle.textContent = '原始视图';
      status.textContent = '正在加载图片…';
      this.controller = new AbortController();
      const {signal} = this.controller;
      try {
        await this.openPreview(name, signal);
        if (!signal.aborted) status.textContent = '';
      } catch (error) {
        if (signal.aborted) return;
        this.closePreview();
        status.textContent = `预览失败 · ${error.message}`;
        toggle.textContent = '重试预览';
      }
    });
    if (Number(this.getAttribute('data-size')) > 32 * 1024 ** 2) {
      status.textContent = '大文件，按需加载';
    } else if (!new URLSearchParams(location.search).has('display')) {
      toggle.click();
    }
  }

  async openPreview(name, signal) {
    const response = await fetch(this.getAttribute('data-src'), {mode: 'same-origin', redirect: 'error', signal});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    signal.throwIfAborted();
    const frame = document.createElement('iframe');
    frame.title = `NanoRP · ${name}`;
    frame.src = viewerURL.href;
    await new Promise((resolve, reject) => {
      frame.addEventListener('load', resolve, {once: true});
      signal.addEventListener('abort', () => reject(new DOMException('预览已关闭', 'AbortError')), {once: true});
      this.append(frame);
    });
    signal.throwIfAborted();
    const doc = frame.contentDocument;
    const input = doc?.getElementById('file');
    if (!input?.onchange) throw new Error('无法加载 NanoRP 查看器');
    doc.querySelector('#format').textContent = this.querySelector('.label').textContent;
    doc.querySelector('#original').addEventListener('click', () => {
      const toggle = this.querySelector('button');
      toggle.click();
      toggle.focus();
    });
    if (document.fullscreenEnabled) {
      const expand = doc.querySelector('#fullscreen');
      expand.hidden = false;
      expand.addEventListener('click', async () => {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await frame.requestFullscreen();
      });
      frame.addEventListener('fullscreenchange', () => {
        expand.title = document.fullscreenElement ? '退出全屏' : '全屏';
        expand.setAttribute('aria-label', expand.title);
      });
    }
    for (const type of ['drop', 'dragover']) {
      doc.addEventListener(type, (event) => {
        event.preventDefault();
        event.stopPropagation();
      });
    }
    // NanoRP 在查看器窗口内检查文件类型，必须使用该窗口的 File 构造器。
    const transfer = new frame.contentWindow.DataTransfer();
    transfer.items.add(new frame.contentWindow.File([blob], name, {type: blob.type}));
    input.files = transfer.files;
    input.dispatchEvent(new Event('change'));
    this.setAttribute('open', '');
  }

  closePreview() {
    this.controller?.abort();
    this.controller = null;
    this.querySelector('iframe')?.remove();
    this.removeAttribute('open');
  }

  disconnectedCallback() {
    this.closePreview();
  }
}

customElements.define('meru-preview', MeruPreview);
