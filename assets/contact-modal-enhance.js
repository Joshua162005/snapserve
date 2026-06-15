/**
 * contact-modal-enhance.js
 * Standard contact modal for the navbar "Contact" link.
 * Replaces the old inline email-block approach.
 */
(function () {
  'use strict';

  const CONTACTS = [
    { name: 'Joshua Montenegro', email: 'joshuamontenegro162005@gmail.com', role: 'Co-founder' },
    { name: 'Dave Guibejar',     email: 'daveguibejar@gmail.com',           role: 'Co-founder' },
  ];

  const GENERAL_EMAIL = 'hello@snapserve.com';

  // ── Guards ──────────────────────────────────────────────────────────────────

  function isLandingPage() {
    return !/(\/snapserve\/dashboard|\/snapserve\/login|\/admin|\/manage|\/app)/i.test(location.pathname);
  }

  // ── Styles ──────────────────────────────────────────────────────────────────

  function injectStyles() {
    if (document.getElementById('snap-contact-modal-style')) return;
    const s = document.createElement('style');
    s.id = 'snap-contact-modal-style';
    s.textContent = `
      /* Overlay */
      #snap-contact-modal {
        display: none;
        position: fixed;
        inset: 0;
        z-index: 9998;
        background: rgba(15, 23, 42, 0.68);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      #snap-contact-modal[aria-hidden="false"] {
        display: flex;
        animation: scm-fade-in 0.2s ease-out both;
      }
      @keyframes scm-fade-in {
        from { opacity: 0; }
        to   { opacity: 1; }
      }
      @media (prefers-reduced-motion: reduce) {
        @keyframes scm-fade-in { from {} to {} }
        @keyframes scm-panel-in { from {} to {} }
      }

      /* Panel */
      #snap-contact-modal__panel {
        width: min(560px, 100%);
        border-radius: 16px;
        background: #ffffff;
        box-shadow: 0 32px 96px rgba(15, 23, 42, 0.28), 0 2px 8px rgba(0,0,0,0.06);
        overflow: hidden;
        animation: scm-panel-in 0.24s ease-out both;
        font-family: var(--font-body, 'Inter', system-ui, sans-serif);
      }
      @keyframes scm-panel-in {
        from { opacity: 0; transform: translateY(12px) scale(0.97); }
        to   { opacity: 1; transform: none; }
      }

      /* Header */
      #snap-contact-modal__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        padding: 24px 24px 20px;
        background: linear-gradient(135deg, #0c4a6e 0%, #0891b2 100%);
        color: #ffffff;
      }
      #snap-contact-modal__header-text h2 {
        margin: 0 0 4px;
        font-family: var(--font-display, 'Plus Jakarta Sans', system-ui, sans-serif);
        font-size: 1.25rem;
        font-weight: 700;
        color: #ffffff;
        line-height: 1.2;
      }
      #snap-contact-modal__header-text p {
        margin: 0;
        font-size: 0.875rem;
        color: rgba(255,255,255,0.75);
        line-height: 1.5;
      }
      #snap-contact-modal__close {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        border: 1px solid rgba(255,255,255,0.25);
        border-radius: 8px;
        background: rgba(255,255,255,0.12);
        color: #ffffff;
        cursor: pointer;
        transition: background 0.18s ease, border-color 0.18s ease;
        padding: 0;
        line-height: 1;
        font-size: 1rem;
      }
      #snap-contact-modal__close:hover {
        background: rgba(255,255,255,0.22);
        border-color: rgba(255,255,255,0.4);
      }
      #snap-contact-modal__close:focus-visible {
        outline: 2px solid rgba(255,255,255,0.7);
        outline-offset: 2px;
      }

      /* Body */
      #snap-contact-modal__body {
        padding: 24px;
        display: grid;
        gap: 20px;
      }

      /* General email row */
      .scm-general-row {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 14px 16px;
        border-radius: 10px;
        background: #f0f9ff;
        border: 1px solid #bae6fd;
        text-decoration: none;
        transition: background 0.18s ease, border-color 0.18s ease;
      }
      .scm-general-row:hover {
        background: #e0f2fe;
        border-color: #7dd3fc;
      }
      .scm-general-row__icon {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        background: #0891b2;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .scm-general-row__icon svg {
        width: 18px;
        height: 18px;
        color: #ffffff;
      }
      .scm-general-row__label {
        font-size: 0.75rem;
        font-weight: 600;
        color: #0891b2;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        display: block;
        margin-bottom: 2px;
      }
      .scm-general-row__value {
        font-size: 0.9375rem;
        font-weight: 500;
        color: #0c4a6e;
        display: block;
      }

      /* Divider */
      .scm-divider {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 0.75rem;
        font-weight: 600;
        color: #94a3b8;
        text-transform: uppercase;
        letter-spacing: 0.06em;
      }
      .scm-divider::before,
      .scm-divider::after {
        content: '';
        flex: 1;
        height: 1px;
        background: #e2e8f0;
      }

      /* Team contact cards */
      .scm-team-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      @media (max-width: 420px) {
        .scm-team-grid { grid-template-columns: 1fr; }
      }
      .scm-team-card {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 14px;
        border-radius: 10px;
        border: 1px solid #e2e8f0;
        background: #f8fafc;
        text-decoration: none;
        transition: border-color 0.18s ease, background 0.18s ease, transform 0.18s ease;
      }
      .scm-team-card:hover {
        border-color: #0891b2;
        background: #ffffff;
        transform: translateY(-1px);
        box-shadow: 0 4px 16px rgba(8, 145, 178, 0.1);
      }
      .scm-team-card__avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: linear-gradient(135deg, #0891b2, #0c4a6e);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        font-size: 0.8125rem;
        font-weight: 700;
        flex-shrink: 0;
        margin-bottom: 2px;
      }
      .scm-team-card__name {
        font-size: 0.875rem;
        font-weight: 600;
        color: #0f172a;
        line-height: 1.2;
      }
      .scm-team-card__role {
        font-size: 0.75rem;
        color: #64748b;
        font-weight: 500;
      }
      .scm-team-card__email {
        font-size: 0.75rem;
        color: #0891b2;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        margin-top: 2px;
      }

      /* Footer note */
      .scm-footer-note {
        text-align: center;
        font-size: 0.8125rem;
        color: #94a3b8;
        padding-top: 4px;
        border-top: 1px solid #f1f5f9;
        padding-bottom: 0;
      }
    `;
    document.head.appendChild(s);
  }

  // ── Modal DOM ────────────────────────────────────────────────────────────────

  function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  function buildModal() {
    if (document.getElementById('snap-contact-modal')) return;

    const teamCards = CONTACTS.map(c => `
      <a class="scm-team-card" href="mailto:${c.email}" aria-label="Email ${c.name}">
        <div class="scm-team-card__avatar">${getInitials(c.name)}</div>
        <span class="scm-team-card__name">${c.name}</span>
        <span class="scm-team-card__role">${c.role}</span>
        <span class="scm-team-card__email">${c.email}</span>
      </a>
    `).join('');

    const modal = document.createElement('div');
    modal.id = 'snap-contact-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('aria-label', 'Contact SnapServe');
    modal.innerHTML = `
      <div id="snap-contact-modal__panel" role="document">
        <div id="snap-contact-modal__header">
          <div id="snap-contact-modal__header-text">
            <h2>Get in touch</h2>
            <p>We typically respond within one business day.</p>
          </div>
          <button id="snap-contact-modal__close" type="button" aria-label="Close contact modal">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div id="snap-contact-modal__body">
          <a class="scm-general-row" href="mailto:${GENERAL_EMAIL}" aria-label="Send email to ${GENERAL_EMAIL}">
            <div class="scm-general-row__icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
            </div>
            <div>
              <span class="scm-general-row__label">General inquiries</span>
              <span class="scm-general-row__value">${GENERAL_EMAIL}</span>
            </div>
          </a>
          <div class="scm-divider">Team</div>
          <div class="scm-team-grid">
            ${teamCards}
          </div>
          <p class="scm-footer-note">You can also reach us via the demo request form below.</p>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeBtn = document.getElementById('snap-contact-modal__close');

    function open() {
      modal.setAttribute('aria-hidden', 'false');
      closeBtn.focus();
      document.body.style.overflow = 'hidden';
    }

    function close() {
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    closeBtn.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') close();
    });

    return { open, close };
  }

  // ── Navbar wiring ────────────────────────────────────────────────────────────

  function isContactTrigger(el) {
    const trigger = el.closest('a, button, [role="button"]');
    if (!trigger) return false;
    const text = (trigger.textContent || '').trim();
    const href = trigger.getAttribute('href') || '';
    return /^contact$/i.test(text) || /contact us/i.test(text) || href === '#contact';
  }

  function wireNavContact(modal) {
    document.addEventListener('click', (e) => {
      if (!isLandingPage()) return;

      // Intercept old contact-block triggers (belt-and-suspenders)
      if (isContactTrigger(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        modal.open();
        return;
      }

      // Intercept the compiled navbar "Contact" → #cta link
      const link = e.target.closest('a[href="#cta"]');
      if (link) {
        const text = (link.textContent || '').trim();
        if (/^contact$/i.test(text)) {
          e.preventDefault();
          e.stopPropagation();
          modal.open();
        }
      }
    }, true); // capture phase so we beat React's synthetic events
  }

  // ── Remove old inline block ──────────────────────────────────────────────────

  function removeOldContactBlock() {
    const block = document.querySelector('[data-snap-contact-emails]');
    if (block) block.remove();

    // Kill the old style too
    const oldStyle = document.getElementById('snap-contact-emails-style');
    if (oldStyle) oldStyle.remove();
  }

  // ── Boot ─────────────────────────────────────────────────────────────────────

  function start() {
    if (!isLandingPage()) return;

    injectStyles();
    buildModal(); // idempotent — no-ops if already built

    // Resolve controller from DOM so it works on re-runs too
    const modalEl = document.getElementById('snap-contact-modal');
    if (!modalEl) return;

    const closeBtn = document.getElementById('snap-contact-modal__close');

    const modal = {
      open() {
        modalEl.setAttribute('aria-hidden', 'false');
        if (closeBtn) closeBtn.focus();
        document.body.style.overflow = 'hidden';
      },
      close() {
        modalEl.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      },
    };

    wireNavContact(modal);
    removeOldContactBlock();

    // Remove old block if it appears later (React mount timing)
    const mo = new MutationObserver(() => removeOldContactBlock());
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => mo.disconnect(), 8000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
