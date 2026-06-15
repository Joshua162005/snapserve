(function () {
  const contacts = [
    'joshuamontenegro162005@gmail.com',
    'daveguibejar@gmail.com',
  ];

  function isLandingPage() {
    return !/(^\/snapserve\/dashboard|^\/snapserve\/login|\/admin|\/manage|\/app)/i.test(location.pathname);
  }

  function injectStyles() {
    if (document.getElementById('snap-contact-emails-style')) return;

    const style = document.createElement('style');
    style.id = 'snap-contact-emails-style';
    style.textContent = `
      .snap-contact-emails {
        width: min(1120px, calc(100% - 32px));
        margin: 18px auto 0;
        border: 1px solid rgba(14, 116, 144, 0.14);
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.9);
        padding: 18px;
      }
      .snap-contact-emails[hidden] {
        display: none;
      }
      .snap-contact-emails__label {
        margin: 0 0 10px;
        color: #0f172a;
        font-weight: 800;
      }
      .snap-contact-emails__links {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }
      .snap-contact-emails__link {
        display: inline-flex;
        align-items: center;
        border-radius: 999px;
        background: #e0f2fe;
        color: #075985;
        font-weight: 800;
        padding: 9px 12px;
        text-decoration: none;
        overflow-wrap: anywhere;
      }
      .snap-contact-emails__link:hover {
        background: #bae6fd;
      }
    `;
    document.head.appendChild(style);
  }

  function createBlock() {
    const block = document.createElement('div');
    block.id = 'contact';
    block.className = 'snap-contact-emails';
    block.setAttribute('data-snap-contact-emails', 'true');
    block.hidden = true;
    block.innerHTML = `
      <p class="snap-contact-emails__label">Contact us</p>
      <div class="snap-contact-emails__links">
        ${contacts.map((email) => `
          <a class="snap-contact-emails__link" href="mailto:${email}">${email}</a>
        `).join('')}
      </div>
    `;
    return block;
  }

  function showContact() {
    const block = document.querySelector('[data-snap-contact-emails]');
    if (!block) return false;

    block.hidden = false;
    block.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return true;
  }

  function isContactTrigger(element) {
    const trigger = element.closest('a, button, [role="button"]');
    if (!trigger) return false;

    const text = (trigger.textContent || '').trim();
    const href = trigger.getAttribute('href') || '';
    return /^contact$/i.test(text) ||
      /contact us/i.test(text) ||
      href === '#contact' ||
      href.endsWith('/#contact');
  }

  function findContactArea() {
    const explicit = document.getElementById('contact') || document.getElementById('cta');
    if (explicit) return explicit;

    const sections = Array.from(document.querySelectorAll('section, footer'));
    return sections.find((section) => /contact|demo|get started|request/i.test(section.textContent || '')) ||
      document.querySelector('footer') ||
      document.querySelector('main');
  }

  function insertEmails() {
    if (!isLandingPage() || document.querySelector('[data-snap-contact-emails]')) return true;

    const target = findContactArea();
    if (!target) return false;

    injectStyles();
    target.insertAdjacentElement(target.tagName.toLowerCase() === 'main' ? 'beforeend' : 'beforeend', createBlock());
    return true;
  }

  function wireContactTriggers() {
    document.addEventListener('click', (event) => {
      if (!isLandingPage() || !isContactTrigger(event.target)) return;

      if (showContact()) {
        event.preventDefault();
      }
    });

    if (location.hash === '#contact') {
      window.setTimeout(showContact, 100);
    }
  }

  function start() {
    wireContactTriggers();

    if (insertEmails()) return;

    const observer = new MutationObserver(() => {
      if (insertEmails()) observer.disconnect();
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
