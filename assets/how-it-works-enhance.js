(function () {
  const steps = [
    {
      number: '1',
      subtitle: 'Quick setup',
      title: 'Register & Get QR',
      description: 'Add your restaurant details, menu language, and preferences. Access your dashboard instantly to track performance.',
      features: ['Dashboard access', 'Analytics', 'User management'],
    },
    {
      number: '2',
      subtitle: 'Build your menu',
      title: 'Add Categories & Items',
      description: 'Use templates or build from scratch. Add items, prices, descriptions, and images, or let us design it for you.',
      features: ['Easy editor', 'Templates', 'Bulk import'],
    },
    {
      number: '3',
      subtitle: 'Seamless operations',
      title: 'Start Receiving Orders',
      description: 'Accept dine-in, delivery, and takeaway orders. Track everything in real time with Kitchen View and Waiter View.',
      features: ['Kitchen view', 'Waiter view', 'Live updates'],
    },
  ];

  function isLandingPage() {
    return !/(^\/snapserve\/dashboard|^\/snapserve\/login|\/admin|\/manage|\/app)/i.test(location.pathname);
  }

  function hasHowItWorks() {
    if (document.getElementById('how-it-works')) return true;

    return Array.from(document.querySelectorAll('h1, h2, h3')).some((heading) =>
      (heading.textContent || '').trim() === 'Go live in three simple steps'
    );
  }

  function injectStyles() {
    if (document.getElementById('snap-how-it-works-style')) return;

    const style = document.createElement('style');
    style.id = 'snap-how-it-works-style';
    style.textContent = `
      .snap-how {
        background: linear-gradient(180deg, #f8fafc 0%, #eef7fb 100%);
        padding: clamp(72px, 8vw, 112px) 0;
      }
      .snap-how__inner {
        width: min(1120px, calc(100% - 32px));
        margin: 0 auto;
      }
      .snap-how__header {
        max-width: 720px;
        margin: 0 auto 44px;
        text-align: center;
      }
      .snap-how__eyebrow {
        margin: 0 0 10px;
        color: #0284c7;
        font-size: 0.78rem;
        font-weight: 800;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      .snap-how__title {
        margin: 0;
        color: #0f172a;
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: clamp(2rem, 4vw, 3.4rem);
        line-height: 1.08;
        letter-spacing: 0;
      }
      .snap-how__intro {
        margin: 16px auto 0;
        color: #475569;
        font-size: clamp(1rem, 1.7vw, 1.18rem);
        line-height: 1.7;
      }
      .snap-how__steps {
        display: grid;
        gap: 18px;
      }
      .snap-how__step {
        display: grid;
        grid-template-columns: 64px minmax(0, 1fr);
        gap: 22px;
        align-items: start;
        border: 1px solid rgba(14, 116, 144, 0.12);
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.86);
        box-shadow: 0 18px 42px rgba(15, 23, 42, 0.07);
        padding: clamp(22px, 3vw, 32px);
      }
      .snap-how__number {
        display: grid;
        place-items: center;
        width: 56px;
        height: 56px;
        border-radius: 8px;
        background: linear-gradient(135deg, #0284c7, #06b6d4);
        color: #fff;
        font-weight: 800;
        box-shadow: 0 14px 26px rgba(2, 132, 199, 0.24);
      }
      .snap-how__subtitle {
        margin: 0;
        color: #0284c7;
        font-size: 0.76rem;
        font-weight: 800;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      .snap-how__step-title {
        margin: 8px 0 0;
        color: #0f172a;
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: clamp(1.35rem, 2.4vw, 1.9rem);
        line-height: 1.2;
        letter-spacing: 0;
      }
      .snap-how__description {
        margin: 12px 0 0;
        color: #475569;
        line-height: 1.7;
      }
      .snap-how__features {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 18px;
      }
      .snap-how__chip {
        border-radius: 999px;
        background: rgba(2, 132, 199, 0.1);
        color: #0369a1;
        font-size: 0.9rem;
        font-weight: 700;
        padding: 7px 11px;
      }
      @media (min-width: 900px) {
        .snap-how__steps {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        .snap-how__step {
          grid-template-columns: 1fr;
        }
      }
      @media (max-width: 560px) {
        .snap-how__step {
          grid-template-columns: 1fr;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createSection() {
    const section = document.createElement('section');
    section.id = 'how-it-works';
    section.className = 'snap-how';
    section.innerHTML = `
      <div class="snap-how__inner">
        <header class="snap-how__header">
          <p class="snap-how__eyebrow">How it works</p>
          <h2 class="snap-how__title">Go live in three simple steps</h2>
          <p class="snap-how__intro">From signup to your first order &mdash; SnapServe is designed for speed and clarity.</p>
        </header>
        <div class="snap-how__steps">
          ${steps.map((step) => `
            <article class="snap-how__step">
              <div class="snap-how__number" aria-hidden="true">${step.number}</div>
              <div>
                <p class="snap-how__subtitle">${step.subtitle}</p>
                <h3 class="snap-how__step-title">${step.title}</h3>
                <p class="snap-how__description">${step.description}</p>
                <div class="snap-how__features">
                  ${step.features.map((feature) => `<span class="snap-how__chip">${feature}</span>`).join('')}
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    `;
    return section;
  }

  function findInsertionPoint() {
    return document.getElementById('features') ||
      document.getElementById('pricing') ||
      document.getElementById('cta') ||
      document.querySelector('main > section:nth-of-type(2)') ||
      document.querySelector('main') ||
      document.getElementById('root')?.firstElementChild;
  }

  function insertSection() {
    if (!isLandingPage() || hasHowItWorks()) return true;

    const target = findInsertionPoint();
    if (!target) return false;

    injectStyles();
    const section = createSection();

    if (target.id === 'features') {
      target.insertAdjacentElement('afterend', section);
    } else if (target.id === 'pricing' || target.id === 'cta') {
      target.insertAdjacentElement('beforebegin', section);
    } else if (target.tagName && target.tagName.toLowerCase() === 'main') {
      target.appendChild(section);
    } else {
      target.appendChild(section);
    }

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
