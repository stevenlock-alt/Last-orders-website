/* Availability calendar for the enquiry form.
   Booked dates and times live in availability.json (see README). */
window.cal = (() => {
  const FIRST = 10 * 60, LAST = 22 * 60, STEP = 30; // start times offered: 10am to 10pm
  const grid = document.getElementById('cal-grid'), label = document.getElementById('cal-month');
  const prev = document.getElementById('cal-prev'), next = document.getElementById('cal-next');
  const dateIn = document.getElementById('date'), timeSel = document.getElementById('time');
  const err = document.getElementById('cal-err');
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
  const nice = m => { const h = Math.floor(m / 60), mm = m % 60; return ((h + 11) % 12 + 1) + (mm ? ':' + pad(mm) : '') + (h < 12 ? 'am' : 'pm'); };
  const slots = []; for (let m = FIRST; m <= LAST; m += STEP) slots.push(m);
  const now = new Date(), today = iso(now);
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  let view = new Date(first), picked = null, busy = {};

  // busy[date] = list of [from, until) minute ranges; whole day when no times given
  const load = list => {
    busy = {};
    (list || []).forEach(b => {
      if (!b || !/^\d{4}-\d\d-\d\d$/.test(b.date)) return;
      const r = [b.from ? mins(b.from) : 0, b.until ? mins(b.until) : 24 * 60];
      (busy[b.date] = busy[b.date] || []).push(r);
    });
  };
  const taken = (d, m) => (busy[d] || []).some(([a, z]) => m >= a && m < z);
  const status = d => {
    if (d < today) return 'past';
    const n = slots.filter(m => taken(d, m)).length;
    return n === slots.length ? 'booked' : n ? 'part' : 'free';
  };

  const fillTimes = () => {
    timeSel.innerHTML = '';
    if (!picked) { timeSel.disabled = true; timeSel.add(new Option('Choose a date first', '')); return; }
    timeSel.disabled = false;
    timeSel.add(new Option('Choose a start time', ''));
    slots.forEach(m => {
      const o = new Option(nice(m) + (taken(picked, m) ? ' (booked)' : ''), nice(m));
      o.disabled = taken(picked, m);
      timeSel.add(o);
    });
  };

  const draw = () => {
    label.textContent = view.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    prev.disabled = view <= first;
    grid.innerHTML = '';
    const lead = (view.getDay() + 6) % 7, days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    for (let i = 0; i < lead; i++) grid.appendChild(document.createElement('span'));
    for (let day = 1; day <= days; day++) {
      const dt = new Date(view.getFullYear(), view.getMonth(), day), d = iso(dt), s = status(d);
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = day; b.className = 'd-' + s; b.dataset.date = d;
      const long = dt.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
      b.setAttribute('aria-label', long + (s === 'booked' ? ', booked' : s === 'part' ? ', partly booked' : ''));
      if (s === 'past' || s === 'booked') b.disabled = true;
      if (d === today) b.classList.add('today');
      if (d === picked) b.setAttribute('aria-pressed', 'true');
      b.addEventListener('click', () => {
        picked = d; err.textContent = '';
        dateIn.value = dt.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
        fillTimes(); draw();
        grid.querySelector('[data-date="' + d + '"]').focus();
      });
      grid.appendChild(b);
    }
  };

  prev.addEventListener('click', () => { view.setMonth(view.getMonth() - 1); draw(); });
  next.addEventListener('click', () => { view.setMonth(view.getMonth() + 1); draw(); });

  draw(); fillTimes();
  fetch('availability.json', { cache: 'no-cache' })
    .then(r => r.ok ? r.json() : null)
    .then(j => { if (j) { load(j.booked); draw(); fillTimes(); } })
    .catch(() => {});

  return {
    check() { if (picked) return true; err.textContent = 'Please choose your event date.'; return false; },
    reset() { picked = null; dateIn.value = ''; err.textContent = ''; view = new Date(first); fillTimes(); draw(); }
  };
})();
