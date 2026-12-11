// Public PSRay set, and the separate PSN communication ID for the PS5 release.
const setId = 42972;
const grades = ['platinum','gold','silver','bronze'];
const communicationId = 'NPWR21085_00';
const unavailable = 'PSRay has no public GTA VI progress for this ID. Check the spelling and trophy privacy, then update your profile on PSRay and try again.';
const mismatch = 'PSRay returned an unexpected trophy set or player. No progress was changed.';
const definedCounts = new Set([14, 15, 16, 17, 18, 24, 29, 30, 31, 34, 39, 42, 47, 51, 52, 53, 54]);
const onlineId = /^[A-Za-z][A-Za-z0-9_-]{2,15}$/;
const countInRange = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max;
const requireMatch = value => { if (!value) throw new Error(mismatch); };

function localDay(value) {
  if (typeof value !== 'string' || !value) return 'unknown';
  const d = new Date(value);
  if (Number.isNaN(+d) || +d > Date.now()) return 'unknown';
  return new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0,10);
}

function parseProfile(payload, requested, catalog) {
  const data = payload?.data;
  requireMatch(data?.trophy_set?.id === setId && data.trophy_set.np_communication_id === communicationId);
  const player = data.viewer_progress;
  if (player === null) throw new Error(unavailable);
  requireMatch(typeof requested==='string' && onlineId.test(requested) &&
    typeof player?.psnid === 'string' && onlineId.test(player.psnid) &&
    player.psnid.toLowerCase() === requested.toLowerCase());
  requireMatch(Array.isArray(player.earned_trophies) && Array.isArray(data.groups));
  const group = data.groups.find(g => g?.psn_group_id === 'default');
  requireMatch(Array.isArray(group?.trophies) && group.trophies.length===catalog.length);

  // The API keys earned_trophies and trophy_progress by PSRay's internal ID,
  // which is different from the PSN ordinal used in local backups.
  const remote = new Map();
  for (const item of group.trophies) {
    const id = item?.psn_trophy_id;
    requireMatch(Number.isInteger(id) && catalog[id]);
    requireMatch(item.np_communication_id === communicationId && Number.isSafeInteger(item.id));
    requireMatch(item.type === grades[catalog[id].grade]);
    remote.set(item.id, id);
  }
  requireMatch(remote.size === catalog.length && new Set(remote.values()).size === catalog.length);
  const earned = new Set(player.earned_trophies);
  requireMatch(earned.size === player.earned_trophies.length);
  const totals = [0,0,0,0];
  for (const id of earned) {
    requireMatch(remote.has(id));
    totals[catalog[remote.get(id)].grade]++;
  }
  requireMatch(grades.every((g,i) => player['earned_' + g] === totals[i]));

  const dates = {}, counts = {};
  let gamePercent = 0;
  for (const [remoteId, id] of remote) {
    if (id === 0) continue; // Platinum is always derived from the 54 other trophies.
    if (earned.has(remoteId)) {
      dates[id] = localDay(player.earned_trophies_at?.[remoteId]);
      continue;
    }
    const progress = player.trophy_progress?.[remoteId]?.progress;
    if (id === 13 && countInRange(progress,100)) gamePercent = progress;
    const t = catalog[id];
    if (definedCounts.has(id) && t.key && countInRange(progress, t.goal) && progress > 0) counts[t.key] = progress;
  }
  return { id: player.psnid, dates, counts, gamePercent, checked: Date.now() };
}

async function fetchProfile(id, catalog, signal) {
  if (typeof id !== 'string' || !onlineId.test(id)) throw new Error('Enter a PSN online ID. Use 3–16 letters, numbers, hyphens or underscores, starting with a letter.');
  const url = new URL('https://api.psray.net/trophies/' + setId);
  url.searchParams.set('lang','en');
  url.searchParams.set('psnid',id);
  let res;
  try {
    res = await fetch(url, {signal, credentials:'omit', cache:'no-store', referrerPolicy:'no-referrer', redirect:'error'});
  } catch {
    throw new Error('Couldn’t reach PSRay. Check your connection and try again. Your progress is safe.');
  }
  if (res.status === 429) throw new Error('PSRay is busy. Wait a few minutes before checking again.');
  if (!res.ok) throw new Error('PSRay is unavailable right now. Your previous progress is unchanged.');
  let body;
  try { body = await res.json(); } catch { throw new Error(mismatch); }
  return parseProfile(body, id, catalog);
}

// A cached or partial response must never erase an unlock on the same profile.
function combine(previous, incoming) {
  if (!previous || previous.id.toLowerCase() !== incoming.id.toLowerCase()) return incoming;
  const dates = {...previous.dates}, counts = {...previous.counts};
  for (const [id, date] of Object.entries(incoming.dates)) {
    if (!dates[id] || date !== 'unknown') dates[id] = date;
  }
  for (const [key, value] of Object.entries(incoming.counts)) counts[key] = Math.max(counts[key] || 0, value);
  return {...incoming, dates, counts, gamePercent:Math.max(previous.gamePercent, incoming.gamePercent)};
}

export { onlineId, parseProfile, fetchProfile, combine };
