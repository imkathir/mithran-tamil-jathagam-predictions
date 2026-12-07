// கிரக நிலை, சாரம், ஆதிபத்தியம் & பரிவர்த்தனை — pure computation from chart state.
// Star lords follow the standard 27-Nakshatra Vimshottari mapping (Ashwini–Ketu … Revathi–Mercury).
import type { Dossier, GrahaEval } from './engine';
import { RASI_LORDS, NAK_LORDS, OWN, nakshatraOf } from './engine';

export interface GvRow {
  key: string;              // 'Lagna' | planet id
  isLagna: boolean;
  deg: number;              // degree within rasi
  retro: boolean;
  rasi: number;             // rasi index occupied
  rasiLord: string;         // lord of that rasi (planet id)
  nakIdx: number; pada: number;
  nakLord: string;          // star lord (planet id)
  lordHouses: number[];     // houses owned from Lagna ((rasi - lagna + 12) % 12) + 1 — empty for Rahu/Ketu
}

export interface GvPair { a: string; b: string }   // planet ids, in GRAHA_ORDER order

export interface GvData {
  rows: GvRow[];
  rasiPairs: GvPair[];      // Rasi (house-lord) exchange pairs
  nakPairs: GvPair[];       // Nakshatra (saram) exchange pairs
}

type SlimGraha = Pick<GrahaEval, 'id' | 'rasi' | 'deg' | 'nakIdx' | 'pada' | 'retro'>;
type SlimDossier = Pick<Dossier, 'lagnaRasi' | 'lagnaLon' | 'grahas'>;

const ORDER = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

export function grahaVivaram(d: SlimDossier): GvData {
  const byId: Record<string, SlimGraha> = {};
  d.grahas.forEach((g) => { byId[g.id] = g; });

  // house lordships from Lagna for each planet
  const housesOf = (planet: string): number[] =>
    (OWN[planet] ?? [])
      .map((r) => ((r - d.lagnaRasi + 12) % 12) + 1)
      .sort((x, y) => x - y);

  // Lagna row
  const lagnaNak = nakshatraOf(d.lagnaLon);
  const rows: GvRow[] = [{
    key: 'Lagna', isLagna: true,
    deg: d.lagnaLon % 30, retro: false,
    rasi: d.lagnaRasi, rasiLord: RASI_LORDS[d.lagnaRasi],
    nakIdx: lagnaNak.idx, pada: lagnaNak.pada,
    nakLord: NAK_LORDS[lagnaNak.idx % 9],
    lordHouses: [],
  }];
  // Planet rows in classical order
  for (const id of ORDER) {
    const g = byId[id];
    rows.push({
      key: id, isLagna: false,
      deg: g.deg, retro: g.retro,
      rasi: g.rasi, rasiLord: RASI_LORDS[g.rasi],
      nakIdx: g.nakIdx, pada: g.pada,
      nakLord: NAK_LORDS[g.nakIdx % 9],
      lordHouses: housesOf(id),
    });
  }

  // Parivartana pairs over the 9 planets (Lagna excluded)
  const idx: Record<string, number> = {};
  ORDER.forEach((id, i) => { idx[id] = i; });
  const rasiPairs: GvPair[] = [];
  const nakPairs: GvPair[] = [];
  for (let i = 0; i < ORDER.length; i++) {
    for (let j = i + 1; j < ORDER.length; j++) {
      const a = byId[ORDER[i]], b = byId[ORDER[j]];
      if (RASI_LORDS[a.rasi] === b.id && RASI_LORDS[b.rasi] === a.id) rasiPairs.push({ a: a.id, b: b.id });
      if (NAK_LORDS[a.nakIdx % 9] === b.id && NAK_LORDS[b.nakIdx % 9] === a.id) nakPairs.push({ a: a.id, b: b.id });
    }
  }
  return { rows, rasiPairs, nakPairs };
}
