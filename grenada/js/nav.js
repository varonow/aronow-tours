import { getCurrentUser, signOut } from './supabase.js?v=1';

export const NAV_ITEMS = [
  { label: 'Home',         desc: 'Countdown and the week at a glance',   href: 'index.html',     icon: '\u{1F983}' },
  { label: 'Rooms',        desc: 'Who is staying where',                 href: 'rooms.html',     icon: '\u{1F6CF}\uFE0F' },
  { label: 'The estate',   desc: 'Three houses, pools, beach and boats', href: 'estate.html',    icon: '\u{1F334}' },
  { label: 'Itinerary',    desc: 'Day by day, Nov 21 to 28',             href: 'itinerary.html', icon: '\u{1F5D3}\uFE0F' },
  { label: 'Flights',      desc: 'Getting to Grenada and home',          href: 'flights.html',   icon: '\u2708\uFE0F' },
  { label: 'Weather',      desc: 'Live forecast for the bay',            href: 'weather.html',   icon: '\u2600\uFE0F' },
  { label: 'Contacts',     desc: 'Nikki, Charlie and Viviana',           href: 'contacts.html',  icon: '\u{1F4DE}' },
];

export function renderNav(activePage = '') {
  const user = getCurrentUser();
  const items = NAV_ITEMS.map(item => {
    const isActive = item.href === activePage ? 'active' : '';
    return `<a href="${item.href}" class="drawer-item ${isActive}">
      <span class="drawer-item-icon">${item.icon}</span>
      <div><div class="drawer-item-label">${item.label}</div>
      <div class="drawer-item-desc">${item.desc}</div></div></a>`;
  }).join('');

  const navHTML = `
    <nav class="nav"><div class="nav-inner">
      <button class="nav-hamburger" id="hamburger" onclick="toggleDrawer()" aria-label="Menu"><span></span><span></span><span></span></button>
      <a href="index.html" class="nav-logo">Gobble <i>in</i> Grenada</a>
      <div class="nav-user">${user || ''}</div>
    </div></nav>
    <div class="nav-overlay" id="navOverlay" onclick="closeDrawer()"></div>
    <div class="nav-drawer" id="navDrawer">
      <div class="drawer-header">
        <div class="drawer-user-name">${user || 'Welcome'}</div>
        <div class="drawer-user-sub">Gobble in Grenada</div></div>
      <nav class="drawer-nav">${items}</nav>
      <div class="drawer-footer">
        <a class="drawer-hub" href="../index.html">\u{1F9ED} &nbsp; All Aronow Tours trips</a>
        <button class="drawer-signout" onclick="handleSignOut()">\u{1F6AA} &nbsp; Sign out</button></div>
    </div>
    <div class="nav-spacer"></div>`;
  document.body.insertAdjacentHTML('afterbegin', navHTML);

  if ('serviceWorker' in navigator) {
    try { navigator.serviceWorker.register('service-worker.js'); } catch (e) {}
  }
}

window.toggleDrawer = function() {
  document.getElementById('navDrawer').classList.toggle('open');
  document.getElementById('navOverlay').classList.toggle('open');
  document.getElementById('hamburger').classList.toggle('open');
};
window.closeDrawer = function() {
  document.getElementById('navDrawer').classList.remove('open');
  document.getElementById('navOverlay').classList.remove('open');
  document.getElementById('hamburger').classList.remove('open');
};
window.handleSignOut = async function() { await signOut(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') window.closeDrawer(); });
document.addEventListener('click', e => { if (e.target.closest('.drawer-item')) window.closeDrawer(); });
