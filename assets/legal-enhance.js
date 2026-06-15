(function () {
  const documents = {
    privacy: {
      title: 'Privacy Policy',
      body: [
        'SnapServe collects information submitted through the landing page, including names, restaurant details, email addresses, phone numbers, and requested demo schedules.',
        'We use this information to respond to inquiries, schedule demos, provide customer support, and improve SnapServe services.',
        'We do not sell personal information. Information may be shared only with service providers or team members who need it to operate SnapServe.',
        'Demo requests are stored securely on the server and should be reviewed only by authorized administrators.',
        'To request correction or deletion of your information, contact us through the email addresses listed on this page.',
      ],
    },
    terms: {
      title: 'Terms of Service',
      body: [
        'By using the SnapServe website, demo request form, QR generator, barcode generator, or related tools, you agree to use them only for lawful restaurant and business purposes.',
        'Generated QR codes and barcodes are provided as convenience tools. You are responsible for checking that each generated code points to the correct destination or represents the correct value before printing or using it.',
        'Demo requests do not create a paid subscription or service contract. Any paid plan, setup, or support arrangement must be confirmed separately.',
        'SnapServe content, branding, and software features may not be copied, resold, or misused without permission.',
        'The website and tools are provided as-is. SnapServe is not liable for indirect losses caused by incorrect entries, browser issues, or misuse of generated codes.',
      ],
    },
  };

  function isLandingPage() {
    return !/(^\/snapserve\/dashboard|^\/snapserve\/login|\/admin|\/manage|\/app)/i.test(location.pathname);
  }

  function injectStyles() {
    if (document.getElementById('snap-legal-style')) return;

    const style = document.createElement('style');
    style.id = 'snap-legal-style';
    style.textContent = `
      .snap-legal-links {
        width: min(1120px, calc(100% - 32px));
        margin: 22px auto;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 12px;
      }
      .snap-legal-link {
        border: 1px solid rgba(14, 116, 144, 0.16);
        border-radius: 999px;
        background: #ffffff;
        color: #075985;
        font: inherit;
        font-weight: 800;
        padding: 10px 14px;
      }
      .snap-legal-modal[hidden] {
        display: none;
      }
      .snap-legal-modal {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: grid;
        place-items: center;
        background: rgba(15, 23, 42, 0.58);
        padding: 18px;
      }
      .snap-legal-modal__panel {
        width: min(680px, 100%);
        max-height: min(760px, 88vh);
        overflow: auto;
        border-radius: 8px;
        background: #ffffff;
        color: #0f172a;
        box-shadow: 0 28px 80px rgba(15, 23, 42, 0.28);
      }
      .snap-legal-modal__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        border-bottom: 1px solid rgba(15, 23, 42, 0.08);
        padding: 20px 22px;
      }
      .snap-legal-modal__title {
        margin: 0;
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 1.35rem;
        line-height: 1.2;
      }
      .snap-legal-modal__close {
        border: 0;
        border-radius: 8px;
        background: #e0f2fe;
        color: #075985;
        font-weight: 900;
        padding: 8px 11px;
      }
      .snap-legal-modal__body {
        display: grid;
        gap: 14px;
        padding: 22px;
      }
      .snap-legal-modal__body p {
        margin: 0;
        color: #475569;
        line-height: 1.7;
      }
      .snap-legal-modal__date {
        color: #64748b;
        font-size: 0.92rem;
        font-weight: 800;
      }
    `;
    document.head.appendChild(style);
  }

  function createLinks() {
    const wrap = document.createElement('div');
    wrap.className = 'snap-legal-links';
    wrap.setAttribute('data-snap-legal-links', 'true');
    wrap.innerHTML = `
      <button class="snap-legal-link" type="button" data-legal-open="privacy">Privacy Policy</button>
      <button class="snap-legal-link" type="button" data-legal-open="terms">Terms of Service</button>
    `;
    return wrap;
  }

  function createModal() {
    const modal = document.createElement('div');
    modal.className = 'snap-legal-modal';
    modal.setAttribute('data-snap-legal-modal', 'true');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.hidden = true;
    modal.innerHTML = `
      <div class="snap-legal-modal__panel" role="document">
        <div class="snap-legal-modal__header">
          <h2 class="snap-legal-modal__title" data-legal-title></h2>
          <button class="snap-legal-modal__close" type="button" data-legal-close aria-label="Close">Close</button>
        </div>
        <div class="snap-legal-modal__body" data-legal-body></div>
      </div>
    `;
    return modal;
  }

  function findInsertionPoint() {
    return document.querySelector('footer') ||
      document.querySelector('[data-snap-contact-emails]') ||
      document.getElementById('cta') ||
      document.querySelector('main') ||
      document.body;
  }

  function wireLegal() {
    const modal = document.querySelector('[data-snap-legal-modal]');
    const title = modal.querySelector('[data-legal-title]');
    const body = modal.querySelector('[data-legal-body]');
    const close = modal.querySelector('[data-legal-close]');

    function openLegal(type) {
      const documentData = documents[type];
      if (!documentData) return;

      title.textContent = documentData.title;
      body.innerHTML = `
        <p class="snap-legal-modal__date">Effective date: June 14, 2026</p>
        ${documentData.body.map((paragraph) => `<p>${paragraph}</p>`).join('')}
      `;
      modal.hidden = false;
      close.focus();
    }

    function closeLegal() {
      modal.hidden = true;
    }

    document.addEventListener('click', (event) => {
      const opener = event.target.closest('[data-legal-open]');
      if (opener) {
        openLegal(opener.dataset.legalOpen);
        return;
      }

      if (event.target === modal || event.target.closest('[data-legal-close]')) {
        closeLegal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) closeLegal();
    });
  }

  function insertLegal() {
    if (!isLandingPage() || document.querySelector('[data-snap-legal-links]')) return true;

    const target = findInsertionPoint();
    if (!target) return false;

    injectStyles();
    const links = createLinks();
    const modal = createModal();

    if (target === document.body) {
      document.body.appendChild(links);
    } else {
      target.insertAdjacentElement('afterend', links);
    }
    document.body.appendChild(modal);
    wireLegal();
    return true;
  }

  function start() {
    if (insertLegal()) return;

    const observer = new MutationObserver(() => {
      if (insertLegal()) observer.disconnect();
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
