/* Gobble in Grenada — shared page start-up: sign-in check, menu, "who am I", trip details. */
import { db, requireAuth } from './supabase.js?v=1';
import { renderNav } from './nav.js?v=1';
export { db };

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const TBC = '<span class="tbc">To be confirmed</span>';

export const DAYS = ['2027-11-21','2027-11-22','2027-11-23','2027-11-24','2027-11-25','2027-11-26','2027-11-27','2027-11-28'];
export const THANKSGIVING = '2027-11-25';

const dt = iso => new Date(iso + 'T12:00:00');
export const longDate  = iso => dt(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
export const shortDate = iso => dt(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
export const dayNum    = iso => dt(iso).getDate();
export const dow       = iso => dt(iso).toLocaleDateString('en-US', { weekday: 'short' });

// Today's date in Grenada (Atlantic time, no daylight saving).
export const islandToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Grenada' }).format(new Date());

// The 16 rooms on the estate, in walking order. Names and houses only; the details sit behind sign-in.
export const ROOMS = [
  { code: '1',  name: 'Dais Suite',            house: 'main', photo: 'The Dais Suite' },
  { code: '2',  name: 'Rose Suite',            house: 'main', photo: 'The Rose Suite' },
  { code: '3',  name: 'Jacuzzi Suite',         house: 'main', photo: 'The Jacuzzi Suite' },
  { code: '4',  name: 'Reef View Suite',       house: 'main', photo: 'The Reef View Suite' },
  { code: '5',  name: 'Odeon Suite',           house: 'main', photo: 'The view from the top-floor terraces' },
  { code: '6',  name: 'Black Suite',           house: 'main', photo: 'One of the top-floor suites' },
  { code: '7',  name: 'Blue Suite',            house: 'main', photo: 'The Blue Suite' },
  { code: '8',  name: 'Courtyard Suite',       house: 'main', photo: 'The Courtyard Suite from outside' },
  { code: '9',  name: 'Folly Tower',           house: 'main', photo: 'The Folly Tower, standing in the main pool' },
  { code: '10', name: 'Lower Pool Suite',      house: 'beach', photo: 'The Lower Pool Suite' },
  { code: '11', name: 'Lower Garden Suite',    house: 'beach', photo: 'A Beach House garden-side suite' },
  { code: '12', name: 'Upper Pool Suite',      house: 'beach', photo: 'A Beach House pool-side suite' },
  { code: '13', name: 'Upper Garden Suite',    house: 'beach', photo: 'A Beach House suite' },
  { code: '14', name: 'Bay View Master Suite', house: 'bay', photo: 'The Bay View Master Suite' },
  { code: '15', name: 'Bay View Middle Suite', house: 'bay', photo: 'The Bay View Middle Suite' },
  { code: '16', name: 'Bay View Right Suite',  house: 'bay', photo: 'The Bay View Right Suite' },
];
export const HOUSES = {
  main:  { label: 'The Main House',  icon: '\u{1F3DB}️' },
  beach: { label: 'The Beach House', icon: '\u{1F3D6}️' },
  bay:   { label: 'Bay View Villa',  icon: '⛵' },
};
export const roomName = code => (ROOMS.find(r => r.code === code) || {}).name || ('Room ' + code);

export function names(list) {
  const a = list.filter(Boolean);
  if (a.length <= 1) return a.join('');
  return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
}

export async function start(page) {
  const user = await requireAuth();
  if (!user) return null;
  renderNav(page);
  const [who, ppl, content] = await Promise.all([
    db.rpc('grn_whoami'),
    db.from('grn_people').select('*').order('sort'),
    db.from('grn_content').select('data').eq('id', 'trip').maybeSingle(),
  ]);
  const people = ppl.data || [];
  const byId = Object.fromEntries(people.map(p => [p.id, p]));
  const w = who.data || {};
  const me = byId[w.id] || null;
  const kids = me ? people.filter(p => (p.parents || []).includes(me.id)) : [];
  document.body.classList.add('ready');
  return { user, me, kids, people, byId, isAdmin: !!w.is_admin, trip: (content.data && content.data.data) || {} };
}

export const FOOTER = `<footer><div class="f-name">Gobble <i>in</i> Grenada</div>Thanksgiving &middot; November 21&ndash;28, 2027<br><a onclick="handleSignOut()" style="cursor:pointer;display:inline-block;margin-top:10px">Sign out</a></footer>`;
