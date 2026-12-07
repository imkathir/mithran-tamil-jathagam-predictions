import { useLang, pick, type Lang } from '../i18n';
import { RASI, NAKSHATRA, GRAHA_INFO, type Dossier } from '../engine';
import { grahaVivaram, type GvData, type GvRow } from '../grahavivaram';

const TA = {
  title: 'கிரக நிலை, சாரம், ஆதிபத்தியம் & பரிவர்த்தனை விவரங்கள்',
  boxTitle: 'பரிவர்த்தனை யோகங்கள் (Parivartana Yogas)',
  rasiLabel: 'ராசி பரிவர்த்தனை (Rasi Parivartana)',
  nakLabel: 'நட்சத்திர (சார) பரிவர்த்தனை (Nakshatra Parivartana)',
  noRasi: 'ராசி பரிவர்த்தனை இல்லை',
  noNak: 'நட்சத்திர (சார) பரிவர்த்தனை இல்லை',
  planet: 'கோள் (Planet)',
  rasiCol: 'நின்ற ராசி & ராசி அதிபதி (Rasi & Rasi Lord)',
  nakCol: 'நட்சத்திரம், பாதம் & நட்சத்திர அதிபதி (Nakshatra, Pada & Star Lord)',
  saramCol: 'வாங்கிய சாரம் & சாரநாதன் நிலை (Saram & Star Lord Position)',
  ownerCol: 'வகிக்கும் ஆதிபத்தியம் (House Lordships from Lagna)',
  lagna: 'லக்னம்',
  lord: 'அதிபதி',
  pada: 'ம் பாதம்',
  saram: 'சாரம்',
  saramPlace: 'நின்ற இடம்',
  lagnaLord: 'லக்னாதிபதி',
  shadow: 'நிழல் கிரகம் (நின்ற வீட்டின் பலன்)',
};
const EN = {
  title: 'Planetary Positions, Star Lord, House Lordship & Parivartana Analysis',
  boxTitle: 'Parivartana Yogas (Planetary Exchange)',
  rasiLabel: 'Rasi Parivartana (House Exchange)',
  nakLabel: 'Nakshatra / Saram Parivartana (Star Exchange)',
  noRasi: 'No Rasi Parivartana',
  noNak: 'No Nakshatra (Saram) Parivartana',
  planet: 'Planet',
  rasiCol: 'Rasi & Rasi Lord',
  nakCol: 'Nakshatra, Pada & Star Lord',
  saramCol: 'Saram Taken & Star Lord Position',
  ownerCol: 'House Lordships from Lagna',
  lagna: 'Lagna',
  lord: 'Lord',
  pada: ' Pada ',
  saram: ' star',
  saramPlace: 'placed in',
  lagnaLord: 'Lagna lord',
  shadow: 'Shadow planet (results of house occupied)',
};
const S = (lang: Lang) => (lang === 'ta' ? TA : EN);

function nameOf(id: string, lang: Lang): string {
  return lang === 'ta' ? GRAHA_INFO[id].ta : GRAHA_INFO[id].en;
}

function degText(r: GvRow): string {
  return `${r.deg.toFixed(2)}°${r.retro && !r.isLagna && r.key !== 'Rahu' && r.key !== 'Ketu' ? ' ℞' : ''}`;
}

function rasiCell(r: GvRow, lang: Lang): string {
  return `${pick(RASI[r.rasi], lang)} (${S(lang).lord}: ${nameOf(r.rasiLord, lang)})`;
}

function nakCell(r: GvRow, lang: Lang): string {
  return lang === 'ta'
    ? `${NAKSHATRA[r.nakIdx].ta} - ${r.pada}${TA.pada} (${TA.lord}: ${nameOf(r.nakLord, lang)})`
    : `${NAKSHATRA[r.nakIdx].en} - Pada ${r.pada} (${EN.lord}: ${nameOf(r.nakLord, lang)})`;
}

function saramCell(r: GvRow, rows: GvRow[], lang: Lang): string {
  const lordRow = rows.find((x) => x.key === r.nakLord)!;
  return lang === 'ta'
    ? `${nameOf(r.nakLord, lang)} ${TA.saram} (${nameOf(r.nakLord, lang)} ${TA.saramPlace}: ${RASI[lordRow.rasi].ta} - ${NAKSHATRA[lordRow.nakIdx].ta})`
    : `${nameOf(r.nakLord, lang)}${EN.saram} (${nameOf(r.nakLord, lang)} ${EN.saramPlace}: ${pick(RASI[lordRow.rasi], lang)} - ${NAKSHATRA[lordRow.nakIdx].en})`;
}

function ownerCell(r: GvRow, lang: Lang): string {
  if (r.isLagna) return `${S(lang).lagnaLord}: ${nameOf(r.rasiLord, lang)}`;
  if (r.key === 'Rahu' || r.key === 'Ketu') return S(lang).shadow;
  return lang === 'ta'
    ? `${r.lordHouses.join(', ')}-ம் அதிபதி`
    : `Lord of ${r.lordHouses.join(', ')}`;
}

function rasiPairText(p: { a: string; b: string }, rows: GvRow[], lang: Lang): string {
  const ra = rows.find((x) => x.key === p.a)!, rb = rows.find((x) => x.key === p.b)!;
  return lang === 'ta'
    ? `${nameOf(p.a, lang)} (${RASI[ra.rasi].ta}) ↔ ${nameOf(p.b, lang)} (${RASI[rb.rasi].ta})`
    : `${nameOf(p.a, lang)} (${pick(RASI[ra.rasi], lang)}) ↔ ${nameOf(p.b, lang)} (${pick(RASI[rb.rasi], lang)})`;
}

function nakPairText(p: { a: string; b: string }, rows: GvRow[], lang: Lang): string {
  const ra = rows.find((x) => x.key === p.a)!, rb = rows.find((x) => x.key === p.b)!;
  return lang === 'ta'
    ? `${nameOf(p.a, lang)} (${NAKSHATRA[ra.nakIdx].ta} - ${nameOf(p.b, lang)} சாரம்) ↔ ${nameOf(p.b, lang)} (${NAKSHATRA[rb.nakIdx].ta} - ${nameOf(p.a, lang)} சாரம்)`
    : `${nameOf(p.a, lang)} (${NAKSHATRA[ra.nakIdx].en} - ${nameOf(p.b, lang)} star) ↔ ${nameOf(p.b, lang)} (${NAKSHATRA[rb.nakIdx].en} - ${nameOf(p.a, lang)} star)`;
}

export default function GrahaVivaram({ d }: { d: Dossier }) {
  const lang = useLang();
  const s = S(lang);
  const gv: GvData = grahaVivaram(d);
  return (
    <section className="gv-wrap" aria-label={s.title}>
      <div className="gv-title">{s.title}</div>

      <div className="gv-box">
        <div className="gv-box-title">{s.boxTitle}</div>
        <div className="gv-box-row">
          <span className="gv-box-label">{s.rasiLabel}</span>
          <span className="gv-box-val">
            {gv.rasiPairs.length
              ? gv.rasiPairs.map((p) => rasiPairText(p, gv.rows, lang)).join(' · ')
              : s.noRasi}
          </span>
        </div>
        <div className="gv-box-row">
          <span className="gv-box-label">{s.nakLabel}</span>
          <span className="gv-box-val">
            {gv.nakPairs.length
              ? gv.nakPairs.map((p) => nakPairText(p, gv.rows, lang)).join(' · ')
              : s.noNak}
          </span>
        </div>
      </div>

      <div className="gv-scroll">
        <table className="gv-table">
          <thead>
            <tr>
              <th>{s.planet}</th>
              <th>{s.rasiCol}</th>
              <th>{s.nakCol}</th>
              <th>{s.saramCol}</th>
              <th>{s.ownerCol}</th>
            </tr>
          </thead>
          <tbody>
            {gv.rows.map((r) => (
              <tr key={r.key} className={r.isLagna ? 'gv-lagna-row' : undefined}>
                <td className="gv-planet">
                  <b>{r.isLagna ? s.lagna : nameOf(r.key, lang)}</b>
                  <span className="gv-deg">{degText(r)}</span>
                </td>
                <td>{rasiCell(r, lang)}</td>
                <td>{nakCell(r, lang)}</td>
                <td>{saramCell(r, gv.rows, lang)}</td>
                <td>{ownerCell(r, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
