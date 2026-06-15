(function () {
  'use strict';

  // ── CSS injection ────────────────────────────────────────────────────────────
  function injectStyles() {
    if (document.getElementById('snap-schedule-style')) return;
    const s = document.createElement('style');
    s.id = 'snap-schedule-style';
    s.textContent = `
      .snap-schedule-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin-top: 0;
      }
      @media (max-width: 480px) {
        .snap-schedule-grid { grid-template-columns: 1fr; }
      }

      .snap-schedule-col {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .snap-schedule-col label {
        display: block;
        font-size: 0.875rem;
        font-weight: 500;
        line-height: 1;
        color: rgba(255, 255, 255, 0.90);
        font-family: var(--font-body, 'Inter', system-ui, sans-serif);
        margin: 0;
      }

      /* Match the Tailwind classes: h-11 border-white/20 bg-white/10 text-white placeholder:text-white/40 */
      .snap-schedule-input {
        width: 100%;
        min-width: 0;
        height: 44px; /* h-11 */
        padding: 0 14px;
        border-radius: 6px;
        border: 1px solid rgba(255, 255, 255, 0.20);
        background: rgba(255, 255, 255, 0.10);
        color: #ffffff;
        font-size: 0.9375rem;
        font-family: var(--font-body, 'Inter', system-ui, sans-serif);
        box-sizing: border-box;
        outline: none;
        transition: border-color 0.18s ease, box-shadow 0.18s ease;
        /* Fix native date/time dark text on Windows Chrome */
        color-scheme: dark;
      }

      .snap-schedule-input:focus {
        border-color: hsl(198, 90%, 48%);  /* primary cyan */
        box-shadow: 0 0 0 3px rgba(8, 145, 178, 0.28);
      }

      /* Placeholder text for date/time browsers */
      .snap-schedule-input::-webkit-datetime-edit {
        color: rgba(255, 255, 255, 0.90);
      }
      .snap-schedule-input::-webkit-datetime-edit-fields-wrapper {
        color: rgba(255, 255, 255, 0.90);
      }
      .snap-schedule-input:not([value])::-webkit-datetime-edit,
      .snap-schedule-input[value=""]::-webkit-datetime-edit {
        color: rgba(255, 255, 255, 0.40);
      }

      /* Calendar/clock icon color */
      .snap-schedule-input::-webkit-calendar-picker-indicator {
        filter: invert(1) opacity(0.5);
        cursor: pointer;
      }
      .snap-schedule-input::-webkit-calendar-picker-indicator:hover {
        filter: invert(1) opacity(0.9);
      }
    `;
    document.head.appendChild(s);
  }

  // ── Field injection ──────────────────────────────────────────────────────────
  function addFields(form) {
    if (form.querySelector('[name="schedule_date"]')) return;

    function makeField(labelText, inputAttrs) {
      const col = document.createElement('div');
      col.className = 'snap-schedule-col';

      const lab = document.createElement('label');
      lab.textContent = labelText;
      if (inputAttrs.id) lab.setAttribute('for', inputAttrs.id);

      const inp = document.createElement('input');
      inp.className = 'snap-schedule-input';
      Object.keys(inputAttrs).forEach(k => inp.setAttribute(k, inputAttrs[k]));

      col.appendChild(lab);
      col.appendChild(inp);
      return col;
    }

    const grid = document.createElement('div');
    grid.className = 'snap-schedule-grid';

    grid.appendChild(makeField('Visit date', {
      type: 'date',
      name: 'schedule_date',
      id: 'schedule_date',
      required: 'required',
    }));
    grid.appendChild(makeField('Preferred time', {
      type: 'time',
      name: 'schedule_time',
      id: 'schedule_time',
      required: 'required',
    }));

    const submit = form.querySelector('button[type="submit"], input[type="submit"]');
    if (submit) form.insertBefore(grid, submit);
    else form.appendChild(grid);
  }

  // ── Discovery ────────────────────────────────────────────────────────────────
  function findAndInsert() {
    const forms = document.querySelectorAll('form');
    for (const f of forms) {
      if (f.querySelector('input[name="restaurant"]')) {
        addFields(f);
        return;
      }
    }
  }

  // ── Boot ─────────────────────────────────────────────────────────────────────
  injectStyles();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', findAndInsert);
  } else {
    findAndInsert();
  }

  const obs = new MutationObserver(() => {
    const hasRestaurant = document.querySelector('form input[name="restaurant"]');
    const hasSchedule = document.querySelector('form input[name="schedule_date"]');
    if (hasRestaurant && !hasSchedule) findAndInsert();
  });
  obs.observe(document.body, { childList: true, subtree: true });
})();
