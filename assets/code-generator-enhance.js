(function () {
  const QR_VERSION = 3;
  const QR_SIZE = 29;
  const QR_DATA_CODEWORDS = 55;
  const QR_ECC_CODEWORDS = 15;
  const CODE128_PATTERNS = [
    '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
    '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
    '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
    '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
    '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
    '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
    '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
    '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
    '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
    '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
    '114131','311141','411131','211412','211214','211232','2331112'
  ];

  function isLandingPage() {
    return !/(^\/snapserve\/dashboard|^\/snapserve\/login|\/admin|\/manage|\/app)/i.test(location.pathname);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[char]));
  }

  function bytesFromText(text) {
    return Array.from(new TextEncoder().encode(text));
  }

  function gfMul(a, b) {
    let result = 0;
    while (b > 0) {
      if (b & 1) result ^= a;
      a <<= 1;
      if (a & 0x100) a ^= 0x11d;
      b >>= 1;
    }
    return result;
  }

  function rsGeneratorPoly(degree) {
    let result = [1];
    let root = 1;
    for (let i = 0; i < degree; i += 1) {
      const next = new Array(result.length + 1).fill(0);
      result.forEach((coef, index) => {
        next[index] ^= gfMul(coef, root);
        next[index + 1] ^= coef;
      });
      result = next;
      root = gfMul(root, 2);
    }
    return result.slice(1);
  }

  function rsRemainder(data, degree) {
    const generator = rsGeneratorPoly(degree);
    const result = new Array(degree).fill(0);
    data.forEach((byte) => {
      const factor = byte ^ result.shift();
      result.push(0);
      generator.forEach((coef, index) => {
        result[index] ^= gfMul(coef, factor);
      });
    });
    return result;
  }

  function appendBits(bits, value, length) {
    for (let i = length - 1; i >= 0; i -= 1) {
      bits.push((value >>> i) & 1);
    }
  }

  function makeDataCodewords(text) {
    const bytes = bytesFromText(text);
    if (bytes.length > 53) {
      throw new Error('QR text is too long. Use 53 bytes or fewer.');
    }

    const bits = [];
    appendBits(bits, 0x4, 4);
    appendBits(bits, bytes.length, 8);
    bytes.forEach((byte) => appendBits(bits, byte, 8));

    const maxBits = QR_DATA_CODEWORDS * 8;
    appendBits(bits, 0, Math.min(4, maxBits - bits.length));
    while (bits.length % 8) bits.push(0);

    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    }
    for (let pad = 0xec; data.length < QR_DATA_CODEWORDS; pad ^= 0xec ^ 0x11) {
      data.push(pad);
    }
    return data;
  }

  function makeMatrix() {
    return {
      modules: Array.from({ length: QR_SIZE }, () => new Array(QR_SIZE).fill(false)),
      reserved: Array.from({ length: QR_SIZE }, () => new Array(QR_SIZE).fill(false)),
    };
  }

  function setModule(matrix, x, y, dark, reserved = true) {
    if (x < 0 || y < 0 || x >= QR_SIZE || y >= QR_SIZE) return;
    matrix.modules[y][x] = Boolean(dark);
    if (reserved) matrix.reserved[y][x] = true;
  }

  function addFinder(matrix, x, y) {
    for (let dy = -1; dy <= 7; dy += 1) {
      for (let dx = -1; dx <= 7; dx += 1) {
        const xx = x + dx;
        const yy = y + dy;
        const dark = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6 &&
          (dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
        setModule(matrix, xx, yy, dark);
      }
    }
  }

  function addAlignment(matrix, cx, cy) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        setModule(matrix, cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }
  }

  function addFunctionPatterns(matrix) {
    addFinder(matrix, 0, 0);
    addFinder(matrix, QR_SIZE - 7, 0);
    addFinder(matrix, 0, QR_SIZE - 7);
    addAlignment(matrix, 22, 22);

    for (let i = 0; i < QR_SIZE; i += 1) {
      if (!matrix.reserved[6][i]) setModule(matrix, i, 6, i % 2 === 0);
      if (!matrix.reserved[i][6]) setModule(matrix, 6, i, i % 2 === 0);
    }

    setModule(matrix, 8, QR_SIZE - 8, true);
    for (let i = 0; i < 9; i += 1) {
      if (i !== 6) {
        setModule(matrix, 8, i, false);
        setModule(matrix, i, 8, false);
      }
    }
    for (let i = 0; i < 8; i += 1) {
      setModule(matrix, QR_SIZE - 1 - i, 8, false);
      setModule(matrix, 8, QR_SIZE - 1 - i, false);
    }
  }

  function addData(matrix, codewords) {
    const bits = [];
    codewords.forEach((byte) => appendBits(bits, byte, 8));
    let bitIndex = 0;
    let upward = true;

    for (let right = QR_SIZE - 1; right >= 1; right -= 2) {
      if (right === 6) right -= 1;
      for (let vert = 0; vert < QR_SIZE; vert += 1) {
        const y = upward ? QR_SIZE - 1 - vert : vert;
        for (let j = 0; j < 2; j += 1) {
          const x = right - j;
          if (matrix.reserved[y][x]) continue;
          const mask = (x + y) % 2 === 0;
          setModule(matrix, x, y, Boolean(bits[bitIndex] || 0) !== mask, false);
          bitIndex += 1;
        }
      }
      upward = !upward;
    }
  }

  function formatBits() {
    let data = (1 << 3) | 0; // ECC L, mask 0
    let value = data << 10;
    const generator = 0x537;
    for (let i = 14; i >= 10; i -= 1) {
      if ((value >>> i) & 1) value ^= generator << (i - 10);
    }
    return ((data << 10) | value) ^ 0x5412;
  }

  function addFormatBits(matrix) {
    const bits = formatBits();
    const first = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    const second = [[QR_SIZE-1,8],[QR_SIZE-2,8],[QR_SIZE-3,8],[QR_SIZE-4,8],[QR_SIZE-5,8],[QR_SIZE-6,8],[QR_SIZE-7,8],[8,QR_SIZE-8],[8,QR_SIZE-7],[8,QR_SIZE-6],[8,QR_SIZE-5],[8,QR_SIZE-4],[8,QR_SIZE-3],[8,QR_SIZE-2],[8,QR_SIZE-1]];
    first.forEach(([x, y], index) => setModule(matrix, x, y, ((bits >>> index) & 1) !== 0));
    second.forEach(([x, y], index) => setModule(matrix, x, y, ((bits >>> index) & 1) !== 0));
  }

  function makeQrSvg(text) {
    const data = makeDataCodewords(text);
    const codewords = data.concat(rsRemainder(data, QR_ECC_CODEWORDS));
    const matrix = makeMatrix();
    addFunctionPatterns(matrix);
    addData(matrix, codewords);
    addFormatBits(matrix);

    const quiet = 4;
    const total = QR_SIZE + quiet * 2;
    const cells = [];
    for (let y = 0; y < QR_SIZE; y += 1) {
      for (let x = 0; x < QR_SIZE; x += 1) {
        if (matrix.modules[y][x]) {
          cells.push(`<rect x="${x + quiet}" y="${y + quiet}" width="1" height="1"/>`);
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" role="img" aria-label="Generated QR code"><rect width="${total}" height="${total}" fill="#fff"/><g fill="#0f172a">${cells.join('')}</g></svg>`;
  }

  function makeBarcodeSvg(value) {
    const chars = String(value);
    if (!chars || !/^[\x20-\x7e]+$/.test(chars)) {
      throw new Error('Barcode text must use printable ASCII characters.');
    }

    const codes = [104];
    for (const char of chars) codes.push(char.charCodeAt(0) - 32);
    let checksum = 104;
    for (let i = 1; i < codes.length; i += 1) checksum += codes[i] * i;
    codes.push(checksum % 103, 106);

    let x = 14;
    const height = 90;
    const bars = [];
    codes.forEach((code) => {
      const pattern = CODE128_PATTERNS[code];
      for (let i = 0; i < pattern.length; i += 1) {
        const width = Number(pattern[i]) * 2;
        if (i % 2 === 0) bars.push(`<rect x="${x}" y="16" width="${width}" height="${height}"/>`);
        x += width;
      }
    });

    const totalWidth = x + 14;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} 132" role="img" aria-label="Generated barcode"><rect width="${totalWidth}" height="132" fill="#fff"/><g fill="#0f172a">${bars.join('')}</g><text x="${totalWidth / 2}" y="122" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" fill="#334155">${escapeHtml(chars)}</text></svg>`;
  }

  function downloadSvg(svg, filename) {
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function injectStyles() {
    if (document.getElementById('snap-code-generator-style')) return;
    const style = document.createElement('style');
    style.id = 'snap-code-generator-style';
    style.textContent = `
      .snap-codegen {
        background: #ffffff;
        padding: clamp(72px, 8vw, 112px) 0;
      }
      .snap-codegen__inner {
        width: min(1120px, calc(100% - 32px));
        margin: 0 auto;
        display: grid;
        gap: 28px;
      }
      .snap-codegen__header {
        max-width: 720px;
      }
      .snap-codegen__eyebrow {
        margin: 0 0 10px;
        color: #0284c7;
        font-size: 0.78rem;
        font-weight: 800;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      .snap-codegen__title {
        margin: 0;
        color: #0f172a;
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: clamp(2rem, 4vw, 3.3rem);
        line-height: 1.08;
        letter-spacing: 0;
      }
      .snap-codegen__copy {
        margin: 16px 0 0;
        color: #475569;
        font-size: clamp(1rem, 1.7vw, 1.16rem);
        line-height: 1.7;
      }
      .snap-codegen__workspace {
        display: block;
      }
      .snap-codegen__panel {
        border: 1px solid rgba(14, 116, 144, 0.12);
        border-radius: 8px;
        background: #f8fafc;
        padding: clamp(20px, 3vw, 30px);
      }
      .snap-codegen__controls {
        display: grid;
        gap: 14px;
      }
      .snap-codegen__tabs {
        display: inline-grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px;
        border: 1px solid rgba(15, 23, 42, 0.1);
        border-radius: 8px;
        background: #fff;
        padding: 4px;
        width: min(100%, 320px);
      }
      .snap-codegen__tab {
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: #334155;
        font-weight: 800;
        padding: 10px 12px;
      }
      .snap-codegen__tab[aria-selected="true"] {
        background: #0284c7;
        color: #fff;
      }
      .snap-codegen__label {
        color: #0f172a;
        font-weight: 800;
      }
      .snap-codegen__input {
        width: 100%;
        border: 1px solid rgba(15, 23, 42, 0.13);
        border-radius: 8px;
        background: #fff;
        color: #0f172a;
        font: inherit;
        padding: 13px 14px;
      }
      .snap-codegen__hint,
      .snap-codegen__error {
        margin: 0;
        font-size: 0.9rem;
        line-height: 1.5;
      }
      .snap-codegen__hint {
        color: #64748b;
      }
      .snap-codegen__error {
        color: #b91c1c;
        min-height: 1.35em;
      }
      .snap-codegen__actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }
      .snap-codegen__button {
        border: 0;
        border-radius: 8px;
        background: #0284c7;
        color: #fff;
        font-weight: 800;
        padding: 12px 16px;
      }
      .snap-codegen__button--secondary {
        background: #e0f2fe;
        color: #075985;
      }
      .snap-codegen__preview {
        display: none;
        place-items: center;
        min-height: 240px;
        border: 1px dashed rgba(15, 23, 42, 0.14);
        border-radius: 8px;
        background: #fff;
        padding: 18px;
        overflow: auto;
      }
      .snap-codegen__preview:empty::before {
        content: "Your generated code will appear here.";
        color: #94a3b8;
        font-weight: 700;
        text-align: center;
      }
      .snap-codegen__preview.is-visible {
        display: grid;
      }
      .snap-codegen__preview svg {
        display: block;
        width: min(100%, 240px);
        max-height: 260px;
      }
      .snap-codegen__preview[data-mode="barcode"] svg {
        width: min(100%, 460px);
      }
      .snap-codegen__status {
        margin: 0;
        min-height: 1.35em;
        color: #0369a1;
        font-size: 0.9rem;
        font-weight: 800;
      }
    `;
    document.head.appendChild(style);
  }

  function createSection() {
    const section = document.createElement('section');
    section.id = 'qr-barcode-generator';
    section.className = 'snap-codegen';
    section.innerHTML = `
      <div class="snap-codegen__inner">
        <header class="snap-codegen__header">
          <p class="snap-codegen__eyebrow">Code generator</p>
          <h2 class="snap-codegen__title">Create QR codes and barcodes for your restaurant</h2>
          <p class="snap-codegen__copy">Generate table QR codes, menu links, pickup labels, and item barcodes directly from the landing page.</p>
        </header>
        <div class="snap-codegen__workspace">
          <div class="snap-codegen__panel">
            <div class="snap-codegen__controls">
              <div class="snap-codegen__tabs" role="tablist" aria-label="Code type">
                <button class="snap-codegen__tab" type="button" role="tab" aria-selected="true" data-code-mode="qr">QR Code</button>
                <button class="snap-codegen__tab" type="button" role="tab" aria-selected="false" data-code-mode="barcode">Barcode</button>
              </div>
              <label class="snap-codegen__label" for="snap-codegen-input">Text or URL</label>
              <input class="snap-codegen__input" id="snap-codegen-input" type="text" value="https://snapserve.local/menu/table-01" maxlength="80">
              <p class="snap-codegen__hint" data-code-hint>QR codes support up to 53 bytes. Use short menu links or table codes.</p>
              <p class="snap-codegen__error" data-code-error aria-live="polite"></p>
              <div class="snap-codegen__preview" data-code-preview data-mode="qr"></div>
              <p class="snap-codegen__status" data-code-status aria-live="polite"></p>
              <div class="snap-codegen__actions">
                <button class="snap-codegen__button" type="button" data-code-generate>Generate</button>
                <button class="snap-codegen__button snap-codegen__button--secondary" type="button" data-code-download>Download SVG</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    return section;
  }

  function wireSection(section) {
    const input = section.querySelector('#snap-codegen-input');
    const preview = section.querySelector('[data-code-preview]');
    const error = section.querySelector('[data-code-error]');
    const hint = section.querySelector('[data-code-hint]');
    const status = section.querySelector('[data-code-status]');
    const tabs = Array.from(section.querySelectorAll('[data-code-mode]'));
    let mode = 'qr';
    let currentSvg = '';

    function clearGenerated() {
      currentSvg = '';
      preview.innerHTML = '';
      preview.classList.remove('is-visible');
      status.textContent = '';
      error.textContent = '';
    }

    function render() {
      try {
        const value = input.value.trim();
        if (!value) throw new Error('Enter text or a URL first.');
        currentSvg = mode === 'qr' ? makeQrSvg(value) : makeBarcodeSvg(value);
        preview.dataset.mode = mode;
        preview.innerHTML = currentSvg;
        preview.classList.add('is-visible');
        error.textContent = '';
        status.textContent = `${mode === 'qr' ? 'QR code' : 'Barcode'} generated.`;
      } catch (err) {
        currentSvg = '';
        preview.innerHTML = '';
        preview.classList.remove('is-visible');
        status.textContent = '';
        error.textContent = err instanceof Error ? err.message : 'Could not generate code.';
      }
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        mode = tab.dataset.codeMode;
        tabs.forEach((item) => item.setAttribute('aria-selected', String(item === tab)));
        hint.textContent = mode === 'qr'
          ? 'QR codes support up to 53 bytes. Use short menu links or table codes.'
          : 'Code 128 barcodes support printable ASCII text, numbers, and symbols.';
        input.maxLength = mode === 'qr' ? 80 : 48;
        clearGenerated();
      });
    });

    section.querySelector('[data-code-generate]').addEventListener('click', () => {
      render();
      preview.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    section.querySelector('[data-code-download]').addEventListener('click', () => {
      if (!currentSvg) render();
      if (currentSvg) downloadSvg(currentSvg, mode === 'qr' ? 'snapserve-qr-code.svg' : 'snapserve-barcode.svg');
    });
    input.addEventListener('input', clearGenerated);
    clearGenerated();
  }

  function findInsertionPoint() {
    return document.getElementById('how-it-works') ||
      document.getElementById('features') ||
      document.getElementById('pricing') ||
      document.querySelector('main') ||
      document.getElementById('root')?.firstElementChild;
  }

  function insertSection() {
    if (!isLandingPage() || document.getElementById('qr-barcode-generator')) return true;
    const target = findInsertionPoint();
    if (!target) return false;

    injectStyles();
    const section = createSection();
    if (target.id === 'pricing') {
      target.insertAdjacentElement('beforebegin', section);
    } else if (target.tagName && target.tagName.toLowerCase() === 'main') {
      target.appendChild(section);
    } else {
      target.insertAdjacentElement('afterend', section);
    }
    wireSection(section);
    return true;
  }

  function start() {
    if (insertSection()) return;
    const observer = new MutationObserver(() => {
      if (insertSection()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    window.setTimeout(() => observer.disconnect(), 8000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
