/* Today — the day's plan at the top of the app. It reads itinerary.html, so there is one copy of the plan. */
const FIRST = new Date(2026, 11, 21), DAYS = 14;

/* Before 3am still counts as the night before, so a late night out keeps its plan on screen. */
export function dayIndex(now = new Date()) {
  const n = new Date(now.getTime() - 3 * 36e5);
  return Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - FIRST) / 864e5);
}
export const tripIsOn = i => i >= 0 && i < DAYS;

function mins(t) {
  const m = /^(\d+):(\d+)([ap])$/.exec(t.trim());
  return m ? (m[1] % 12) * 60 + +m[2] + (m[3] === 'p' ? 720 : 0) : null;
}

/* Marks the current event and the next one in a day's list. */
export function markNow(root, now = new Date()) {
  root.querySelectorAll('.now-tag').forEach(x => x.remove());
  const evs = [...root.querySelectorAll('.event')];
  evs.forEach(e => e.classList.remove('is-now', 'is-next', 'is-done'));
  const h = now.getHours(), at = (h < 3 ? h + 24 : h) * 60 + now.getMinutes();
  const ts = evs.map(e => mins(e.querySelector('.event-time').textContent));
  let cur = -1;
  ts.forEach((t, i) => { if (t !== null && t <= at) cur = i; });
  evs.forEach((e, i) => {
    if (i < cur && ts[i] !== ts[cur]) e.classList.add('is-done');
    const now_ = cur >= 0 && ts[i] === ts[cur], next = i > cur && ts[i] === ts[cur + 1];
    if (!now_ && !next) return;
    e.classList.add(now_ ? 'is-now' : 'is-next');
    e.querySelector('.event-title').insertAdjacentHTML('beforeend', `<span class="now-tag">${now_ ? 'Now' : 'Next'}</span>`);
  });
}

export async function renderToday(box) {
  const today = dayIndex();
  if (!tripIsOn(today)) return false;
  const res = await fetch('itinerary.html');
  if (!res.ok) return false;
  const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
  let shown = today;
  function draw() {
    const sec = doc.getElementById('d' + shown);
    const get = c => (sec.querySelector(c) || {}).innerHTML || '';
    const rel = shown === today ? 'Today' : shown === today + 1 ? 'Tomorrow' : shown === today - 1 ? 'Yesterday' : '';
    box.innerHTML = `
      <div class="td-bar">
        <button class="td-arrow" data-go="-1" aria-label="Previous day" ${shown ? '' : 'disabled'}>‹</button>
        <div class="td-head"><div class="td-rel">${rel || get('.day-label')}</div><div class="td-date">${get('.day-date').replace(/, \d{4}$/, '')}</div></div>
        <button class="td-arrow" data-go="1" aria-label="Next day" ${shown < DAYS - 1 ? '' : 'disabled'}>›</button>
      </div>
      <h1 class="td-title">${get('.day-title')}</h1>
      <div class="events">${get('.events')}</div>
      <div class="td-foot">${shown === today ? '' : '<button class="td-link" data-go="0">Back to today</button>'}<a class="td-link" href="itinerary.html#d${shown}">All days</a></div>`;
    if (shown === today) markNow(box);
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    const g = +b.dataset.go;
    shown = g ? shown + g : today;
    draw();
  });
  draw();
  box.hidden = false;
  setInterval(() => { if (shown === today && dayIndex() === today) markNow(box); }, 60000);
  /* A home-screen app can stay open overnight: start fresh when the day has changed. */
  document.addEventListener('visibilitychange', () => { if (!document.hidden && dayIndex() !== today) location.reload(); });
  return true;
}
