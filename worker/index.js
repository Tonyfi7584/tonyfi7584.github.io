// The site's only code that runs on Cloudflare. Everything else is a plain file.
//
//   /api/cameras   Highway cameras outside Nova Scotia, one short list for Yubao.
//
// The phone downloads the whole list about once a week and picks the nearest itself, so nobody's location comes
// here. BC and Quebec are open data and need no key. The provinces in KEYED need a free developer key each. Add it
// in Cloudflare (Workers, smallvalleysoftware, Settings, Variables and Secrets) as a secret named as below and that
// province appears by itself. Never put a key in this file.
const KEYED = {
  ON: ['511on.ca', 'KEY_ON'],
  AB: ['511.alberta.ca', 'KEY_AB'],
  SK: ['hotline.gov.sk.ca', 'KEY_SK'],
  MB: ['www.manitoba511.ca', 'KEY_MB'],
  NB: ['511.gnb.ca', 'KEY_NB'],
  NL: ['511nl.ca', 'KEY_NL'],
};
const UA = 'SmallValleySoftware/1.0 (smallvalleysoftware.com)';
const DAY = 86400;
const LOOKING = { N: 'north', NE: 'northeast', E: 'east', SE: 'southeast', S: 'south', SW: 'southwest', W: 'west', NW: 'northwest' };

const tidy = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const upper = s => s.charAt(0).toUpperCase() + s.slice(1);
const inCanada = c => c.lat > 41 && c.lat < 84 && c.lon > -142 && c.lon < -52;

async function json(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

/** DriveBC. Cameras with a credit belong to someone else, so the province's open licence may not cover them. */
export function fromBC(list) {
  return list.filter(c => c.is_on && c.should_appear && !tidy(c.credit) && c.location?.coordinates).map(c => {
    const look = LOOKING[c.orientation];
    const road = tidy(c.highway_display);
    return {
      id: `BC:${c.id}`,
      name: tidy(c.name_override || c.name).replace(/ - (N|NE|E|SE|S|SW|W|NW)$/, ''),
      where: [/^\d/.test(road) ? `Hwy ${road}` : road, look && `looking ${look}`].filter(Boolean).join(', ') || 'BC',
      lat: c.location.coordinates[1], lon: c.location.coordinates[0],
      kind: 'image', url: `https://www.drivebc.ca/images/${c.id}.jpg`,
    };
  });
}

/** Quebec 511. Each camera is a small page of theirs that plays a five-second clip. */
export function fromQC(geo) {
  return geo.features.map(f => {
    const p = f.properties;
    const text = tidy(p.DescriptionLocalisationEn || p.DescriptionLocalisationFr);
    const [, road, spot] = text.match(/^(.+?) (?:at|near|à la hauteur de|à la hauteur du) (.+)$/) || [];
    let [lon, lat] = f.geometry.coordinates;
    if (lon > 0) [lon, lat] = [lat, lon];
    return {
      id: `QC:${p.IDEcamera}`, name: upper(spot || text), where: road || tidy(p.NomRegionDiffusion) || 'Quebec', lat, lon,
      kind: 'page', url: tidy(p.URL_FLUX_DONNEE).replace(/^http:/, 'https:'),
    };
  }).filter(c => c.url.startsWith('https://www.quebec511.info/'));
}

/** The 511 service most other provinces use. Older ones list a camera per view, newer ones a list of views. */
export function from511(prov, host, list) {
  return list.flatMap(c => (c.Views || [c]).filter(v => v.Url && v.Status !== 'Disabled').slice(0, 1).map(v => ({
    id: `${prov}:${c.Id}`,
    name: tidy(c.Name || c.Location || v.Description || c.Description),
    where: tidy(c.RoadwayName || c.Roadway) || prov,
    lat: +c.Latitude, lon: +c.Longitude,
    kind: 'image', url: new URL(v.Url, `https://${host}`).href.replace(/^http:/, 'https:'),
  })));
}

const QC = 'https://ws.mapserver.transports.gouv.qc.ca/swtq?service=wfs&version=2.0.0&request=getfeature'
  + '&typename=ms:infos_cameras&srsname=EPSG:4326&outputformat=geojson';

export async function build(env) {
  const jobs = {
    BC: async () => fromBC(await json('https://www.drivebc.ca/api/webcams/?format=json')),
    QC: async () => fromQC(await json(QC)),
  };
  for (const [prov, [host, name]] of Object.entries(KEYED)) {
    if (env[name]) jobs[prov] = async () =>
      from511(prov, host, await json(`https://${host}/api/v2/get/cameras?format=json&key=${encodeURIComponent(env[name])}`));
  }
  const cams = [], provinces = [], missing = [];
  await Promise.all(Object.entries(jobs).map(async ([prov, job]) => {
    try {
      const got = (await job()).filter(c => c.name && inCanada(c));
      if (!got.length) throw new Error('empty list');
      cams.push(...got); provinces.push(prov);
    } catch (e) {
      missing.push(prov); console.log(`${prov}: ${e.message}`.replace(/key=[^&\s]+/g, 'key=...')); // never log a key
    }
  }));
  return { provinces: provinces.sort(), missing: missing.sort(), cameras: cams };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/cameras') return env.ASSETS.fetch(request);
    if (request.method !== 'GET') return new Response('GET only', { status: 405 });
    // One cached copy, whatever is after the "?", so nobody can make the provinces' servers do extra work.
    const key = new Request(`${url.origin}/api/cameras`);
    const hit = await caches.default.match(key);
    if (hit) return hit;
    const list = await build(env);
    const ok = list.cameras.length > 0;
    const r = Response.json(list, {
      status: ok ? 200 : 503,
      headers: { 'Cache-Control': `public, max-age=${list.missing.length ? 600 : DAY}` },
    });
    if (ok) ctx.waitUntil(caches.default.put(key, r.clone()));
    return r;
  },
};
