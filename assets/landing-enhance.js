/**
 * landing-enhance.js
 * Handles: icon color fix, toast visibility, footer legal modals, pricing active state
 */
(function () {
  'use strict';

  // ─── SHARED UTILITIES ───────────────────────────────────────────────────────

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function waitFor(selector, cb, timeout) {
    const el = document.querySelector(selector);
    if (el) { cb(); return; }
    const mo = new MutationObserver(() => {
      const found = document.querySelector(selector);
      if (found) { mo.disconnect(); cb(); }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    if (timeout) setTimeout(() => mo.disconnect(), timeout);
  }

  function injectStyles(id, css) {
    if (document.getElementById(id)) return;
    const s = document.createElement('style');
    s.id = id;
    s.textContent = css;
    document.head.appendChild(s);
  }

  // ─── 1. ICON COLOR FIX ──────────────────────────────────────────────────────
  // Make form SVG icons in the dark CTA section fully white (not 40% opacity).
  // Also fix native date/time input icons to white via color-scheme.

  function applyIconFix() {
    injectStyles('snap-icon-fix', `
      /* Form input SVG icons — bump opacity to full white */
      #cta .relative > svg,
      #cta [class*="absolute"] > svg,
      #cta svg[class*="text-white\\/40"] {
        color: #ffffff !important;
        opacity: 1 !important;
      }

      /* Native date / time picker icons — inherit white color scheme */
      #cta input[type="date"],
      #cta input[type="time"] {
        color-scheme: dark;
      }

      /* Ensure all SVG icons inside the dark form panel are white */
      section#cta .relative svg,
      section#cta div[class*="absolute"] svg {
        color: #ffffff !important;
      }
    `);
  }

  // ─── 2. TOAST VISIBILITY FIX ────────────────────────────────────────────────
  // Sonner toasts render with [data-sonner-toast] attribute.
  // The description text has low contrast on dark backgrounds.

  function applyToastFix() {
    injectStyles('snap-toast-fix', `
      /* Sonner toast — ensure visible text on all themes */
      [data-sonner-toaster] [data-sonner-toast] {
        --normal-bg: #1e293b !important;
        --normal-border: rgba(255,255,255,0.12) !important;
        --normal-text: #f1f5f9 !important;
        background: var(--normal-bg) !important;
        border-color: var(--normal-border) !important;
        color: var(--normal-text) !important;
        box-shadow: 0 8px 32px rgba(0,0,0,0.35) !important;
      }

      /* Toast title */
      [data-sonner-toaster] [data-sonner-toast] [data-title] {
        color: #f8fafc !important;
        font-weight: 600 !important;
      }

      /* Toast description */
      [data-sonner-toaster] [data-sonner-toast] [data-description] {
        color: #cbd5e1 !important;
        opacity: 1 !important;
      }

      /* Success icon */
      [data-sonner-toaster] [data-sonner-toast][data-type="success"] [data-icon] svg {
        color: #00c48c !important;
      }

      /* Error icon */
      [data-sonner-toaster] [data-sonner-toast][data-type="error"] [data-icon] svg {
        color: #ff4757 !important;
      }
    `);
  }

  // ─── 3. FOOTER LEGAL LINK MODALS ────────────────────────────────────────────
  // Wire footer legal links (Privacy Policy, Terms of Service, Cookie Policy)
  // to open their respective modals instead of navigating to "#".

  const legalContent = {
    privacy: {
      title: 'Privacy Policy',
      paragraphs: [
        'SnapServe collects information submitted through the landing page, including names, restaurant details, email addresses, phone numbers, and requested demo schedules.',
        'We use this information to respond to inquiries, schedule demos, provide customer support, and improve SnapServe services.',
        'We do not sell personal information. Information may be shared only with service providers or team members who need it to operate SnapServe.',
        'Demo requests are stored securely on the server and should be reviewed only by authorized administrators.',
        'To request correction or deletion of your information, contact us through the email addresses listed on this page.',
      ],
    },
    terms: {
      title: 'Terms of Service',
      paragraphs: [
        'By using the SnapServe website, demo request form, QR generator, barcode generator, or related tools, you agree to use them only for lawful restaurant and business purposes.',
        'Generated QR codes and barcodes are provided as convenience tools. You are responsible for checking that each generated code points to the correct destination or represents the correct value before printing or using it.',
        'Demo requests do not create a paid subscription or service contract. Any paid plan, setup, or support arrangement must be confirmed separately.',
        'SnapServe content, branding, and software features may not be copied, resold, or misused without permission.',
        'The website and tools are provided as-is. SnapServe is not liable for indirect losses caused by incorrect entries, browser issues, or misuse of generated codes.',
      ],
    },
    cookies: {
      title: 'Cookie Policy',
      paragraphs: [
        'SnapServe uses essential cookies to ensure our website functions correctly. These include session cookies and security tokens.',
        'We do not use third-party advertising cookies. Any analytics cookies used are anonymized and cannot identify individual users.',
        'You can disable cookies in your browser settings at any time. Disabling essential cookies may affect website functionality.',
        'By continuing to use SnapServe, you acknowledge our use of essential cookies as described in this policy.',
        'For questions about our cookie practices, contact us through the email addresses listed on this page.',
      ],
    },
  };

  function buildLegalModal() {
    if (document.getElementById('snap-legal-modal-v2')) return;

    injectStyles('snap-legal-modal-v2-style', `
      #snap-legal-modal-v2 {
        display: none;
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: rgba(15, 23, 42, 0.72);
        padding: 16px;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(4px);
      }
      #snap-legal-modal-v2[aria-hidden="false"] {
        display: flex;
      }
      #snap-legal-modal-v2__panel {
        width: min(680px, 100%);
        max-height: min(760px, 88vh);
        overflow: auto;
        border-radius: 12px;
        background: #ffffff;
        color: #0f172a;
        box-shadow: 0 32px 80px rgba(15, 23, 42, 0.32);
        animation: snap-modal-in 0.22s ease-out both;
      }
      @keyframes snap-modal-in {
        from { opacity: 0; transform: translateY(10px) scale(0.98); }
        to { opacity: 1; transform: none; }
      }
      @media (prefers-reduced-motion: reduce) {
        @keyframes snap-modal-in { from {} to {} }
      }
      #snap-legal-modal-v2__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        border-bottom: 1px solid rgba(15, 23, 42, 0.08);
        padding: 20px 24px;
        position: sticky;
        top: 0;
        background: #ffffff;
        z-index: 1;
      }
      #snap-legal-modal-v2__title {
        margin: 0;
        font-family: var(--font-display, 'Plus Jakarta Sans', system-ui, sans-serif);
        font-size: 1.25rem;
        font-weight: 700;
        line-height: 1.2;
        color: #0f172a;
      }
      #snap-legal-modal-v2__close {
        border: 0;
        border-radius: 8px;
        background: #e0f2fe;
        color: #075985;
        font-weight: 700;
        font-size: 0.875rem;
        padding: 8px 14px;
        cursor: pointer;
        transition: background 0.18s ease;
        flex-shrink: 0;
      }
      #snap-legal-modal-v2__close:hover {
        background: #bae6fd;
      }
      #snap-legal-modal-v2__body {
        display: grid;
        gap: 14px;
        padding: 24px;
      }
      #snap-legal-modal-v2__body p {
        margin: 0;
        color: #475569;
        line-height: 1.72;
        font-size: 0.9375rem;
      }
      #snap-legal-modal-v2__body .snap-legal-date {
        color: #64748b;
        font-size: 0.875rem;
        font-weight: 600;
      }
    `);

    const modal = document.createElement('div');
    modal.id = 'snap-legal-modal-v2';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = `
      <div id="snap-legal-modal-v2__panel" role="document">
        <div id="snap-legal-modal-v2__header">
          <h2 id="snap-legal-modal-v2__title"></h2>
          <button id="snap-legal-modal-v2__close" type="button" aria-label="Close">Close</button>
        </div>
        <div id="snap-legal-modal-v2__body"></div>
      </div>
    `;
    document.body.appendChild(modal);

    const titleEl = document.getElementById('snap-legal-modal-v2__title');
    const bodyEl = document.getElementById('snap-legal-modal-v2__body');
    const closeBtn = document.getElementById('snap-legal-modal-v2__close');

    function openModal(key) {
      const data = legalContent[key];
      if (!data) return;
      titleEl.textContent = data.title;
      modal.setAttribute('aria-label', data.title);
      bodyEl.innerHTML = `
        <p class="snap-legal-date">Effective date: June 14, 2026</p>
        ${data.paragraphs.map(p => `<p>${p}</p>`).join('')}
      `;
      modal.setAttribute('aria-hidden', 'false');
      closeBtn.focus();
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') {
        closeModal();
      }
    });

    // Wire all footer legal links
    function wireLegalLinks() {
      const links = document.querySelectorAll('footer a');
      links.forEach(link => {
        const text = link.textContent.trim().toLowerCase();
        let key = null;
        if (text === 'privacy policy') key = 'privacy';
        else if (text === 'terms of service') key = 'terms';
        else if (text.includes('cookie')) key = 'cookies';

        if (key && (link.getAttribute('href') === '#' || !link.getAttribute('href') || link.getAttribute('href') === '')) {
          link.setAttribute('href', '#');
          link.setAttribute('data-legal-v2', key);
          link.removeEventListener('click', link._legalHandler);
          link._legalHandler = (e) => {
            e.preventDefault();
            openModal(key);
          };
          link.addEventListener('click', link._legalHandler);
        }
      });
    }

    // Wire on ready and watch for React rendering
    wireLegalLinks();
    const mo = new MutationObserver(wireLegalLinks);
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => mo.disconnect(), 10000);
  }

  // ─── 4. PRICING ACTIVE STATE ─────────────────────────────────────────────────
  // Middle card is default active (prominent border + slight scale).
  // Clicking any card deactivates all others and activates the clicked one.
  // Inactive cards: no border color (transparent border), thin separator only.
  // Active card: thin cyan/primary border with subtle 3D shadow.

  function applyPricingActive() {
    injectStyles('snap-pricing-active', `
      /* Reset all pricing cards to borderless base */
      #pricing .grid > * {
        cursor: pointer;
        transition:
          border-color 0.25s ease,
          box-shadow 0.25s ease,
          transform 0.25s ease,
          background 0.25s ease !important;
        border: 1px solid rgba(15, 23, 42, 0.08) !important;
        box-shadow: none !important;
      }

      /* Active state — thin primary border + 3D lift */
      #pricing .grid > *.snap-price-active {
        border-color: #0891b2 !important;
        border-width: 2px !important;
        box-shadow:
          0 0 0 1px rgba(8, 145, 178, 0.15),
          0 8px 32px rgba(8, 145, 178, 0.16),
          0 2px 8px rgba(0, 0, 0, 0.08) !important;
        transform: translateY(-3px) !important;
        background: linear-gradient(to bottom, #ffffff, rgba(8, 145, 178, 0.03)) !important;
        z-index: 1;
        position: relative;
      }

      /* Remove the old highlighted translate applied by React */
      #pricing .grid > *.snap-price-active[class*="-translate-y"] {
        transform: translateY(-3px) !important;
      }

      /* Hover on inactive cards — ghost border only */
      #pricing .grid > *:not(.snap-price-active):hover {
        border-color: rgba(8, 145, 178, 0.28) !important;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06) !important;
      }
    `);

    function initPricingCards() {
      const grid = document.querySelector('#pricing .grid');
      if (!grid) return;

      const cards = Array.from(grid.children);
      if (cards.length < 2) return;

      // Guard: don't re-init
      if (grid.dataset.snapPricingInit) return;
      grid.dataset.snapPricingInit = '1';

      function setActive(activeCard) {
        cards.forEach(c => c.classList.remove('snap-price-active'));
        activeCard.classList.add('snap-price-active');
      }

      // Middle card (index 1) is default active
      const defaultActive = cards[Math.floor(cards.length / 2)];
      setActive(defaultActive);

      cards.forEach(card => {
        card.addEventListener('click', () => setActive(card));
      });
    }

    // Wait for pricing section to render, retry until found
    waitFor('#pricing .grid', initPricingCards, 10000);

    // Belt-and-suspenders: retry at 500ms and 2s after DOMContentLoaded
    setTimeout(initPricingCards, 500);
    setTimeout(initPricingCards, 2000);
  }

  // ─── BOOT ────────────────────────────────────────────────────────────────────

  ready(() => {
    applyIconFix();
    applyToastFix();
    buildLegalModal();
    applyPricingActive();
  });
})();
