/* Gobble in Grenada — thin layer over the shared Aronow Tours auth.
   Same pattern as asia/marshall/scotland: hub-wide sign-in + trip gating. */
export * from '../../js/supabase.js';
import { requireTripAccess, myProfile, signOut as hubSignOut } from '../../js/supabase.js';

const TRIP = 'grenada';

function currentNext() {
  const p = location.pathname;
  const i = p.indexOf('/grenada/');
  const rest = i >= 0 ? p.slice(i + '/grenada/'.length) : '';
  return 'grenada/' + rest;
}

export async function requireAuth() {
  const access = await requireTripAccess(TRIP, currentNext());
  if (!access) return null;
  try {
    const prof = await myProfile();
    localStorage.setItem('grenada_user', access.name || (prof && prof.name) || 'Guest');
  } catch (e) {}
  return access.user;
}

export function getCurrentUser() { try { return localStorage.getItem('grenada_user'); } catch (e) { return null; } }

export async function signOut() {
  try { localStorage.removeItem('grenada_user'); } catch (e) {}
  await hubSignOut();
}
