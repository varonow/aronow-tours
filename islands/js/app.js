/* Anguilla & St Barths — shared page start-up: sign-in check, menu, trip details. */
import { db, requireAuth, getCurrentUser } from './supabase.js?v=1';
import { renderNav } from './nav.js?v=1';
export { db };

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const TBC = '<span class="tbc">To be confirmed</span>';
export const orTBC = v => (v && String(v).trim()) ? esc(v) : TBC;

export const PLACES = {
  anguilla: { label: 'Anguilla', icon: '\u{1F3DD}️' },
  stbarths: { label: 'St Barths', icon: '⛵' },
  both:     { label: 'Anguilla · St Barths', icon: '✈️' },
};

export const DAYS = ['2027-01-31','2027-02-01','2027-02-02','2027-02-03','2027-02-04','2027-02-05','2027-02-06','2027-02-07'];

const dt = iso => new Date(iso + 'T12:00:00');
export const longDate  = iso => dt(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
export const shortDate = iso => dt(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
export const dayNum    = iso => dt(iso).getDate();
export const dow       = iso => dt(iso).toLocaleDateString('en-US', { weekday: 'short' });

// Today's date on the islands (Atlantic time, no daylight saving).
export const islandToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Anguilla' }).format(new Date());

export async function start(page) {
  const user = await requireAuth();
  if (!user) return null;
  renderNav(page);
  const { data } = await db.from('isl_content').select('data').eq('id', 'trip').maybeSingle();
  document.body.classList.add('ready');
  return { user, name: getCurrentUser() || '', email: (user.email || '').toLowerCase(), trip: (data && data.data) || {} };
}

export const FOOTER = `<footer><div class="f-name">Anguilla <i>&amp;</i> St Barths</div>Jan 31 &ndash; Feb 7, 2027<br><a onclick="handleSignOut()" style="cursor:pointer;display:inline-block;margin-top:10px">Sign out</a></footer>`;
