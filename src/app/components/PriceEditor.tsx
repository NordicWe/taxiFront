import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import type { Prices } from '../../utils/prices';

const T = {
  en: {
    title: 'Prices',
    sub: 'Changes appear on the website as soon as you save. All amounts are in SEK.',
    fixed: 'Fixed prices Uppsala – Arlanda',
    standard: '1–4 passengers',
    large: '5–8 passengers',
    childSeat: 'Child seat fee',
    routes: 'Price table (from Uppsala)',
    destination: 'Destination',
    price: 'Price',
    add: '+ Add destination',
    remove: 'Remove',
    save: 'Save prices',
    saving: 'Saving...',
    saved: 'Prices saved',
    unsaved: 'You have unsaved changes',
    upToDate: 'No changes',
    loading: 'Loading...',
    loadFailed: 'Could not load the prices. Reload the page and try again.',
    invalid: 'Fill in every destination and price (whole numbers, 0–100000).',
    saveFailed: 'Could not save. If you have been logged in for a long time, sign out and in again.',
  },
  sv: {
    title: 'Priser',
    sub: 'Ändringar syns på hemsidan så fort du sparar. Alla belopp är i SEK.',
    fixed: 'Fasta priser Uppsala – Arlanda',
    standard: '1–4 passagerare',
    large: '5–8 passagerare',
    childSeat: 'Avgift för bilbarnstol',
    routes: 'Pristabell (från Uppsala)',
    destination: 'Destination',
    price: 'Pris',
    add: '+ Lägg till destination',
    remove: 'Ta bort',
    save: 'Spara priser',
    saving: 'Sparar...',
    saved: 'Priserna har sparats',
    unsaved: 'Du har ändringar som inte sparats',
    upToDate: 'Inga ändringar',
    loading: 'Laddar...',
    loadFailed: 'Det gick inte att hämta priserna. Ladda om sidan och försök igen.',
    invalid: 'Fyll i alla destinationer och priser (heltal, 0–100000).',
    saveFailed: 'Det gick inte att spara. Om du varit inloggad länge, logga ut och in igen.',
  },
} as const;

// Inputs are kept as strings so a field can be cleared while typing
type Draft = {
  standard: string;
  large: string;
  childSeat: string;
  routes: { key: number; to: string; price: string }[];
};

let nextKey = 0;

const toDraft = (p: Prices): Draft => ({
  standard: String(p.standard),
  large: String(p.large),
  childSeat: String(p.childSeat),
  routes: p.routes.map(r => ({ key: nextKey++, to: r.to, price: String(r.price) })),
});

const parseAmount = (s: string): number | null => {
  const n = Number(s);
  return s.trim() !== '' && Number.isInteger(n) && n >= 0 && n <= 100000 ? n : null;
};

// One accent colour per fixed price
const FIXED_FIELDS = [
  { field: 'standard', icon: '🚕', card: 'bg-amber-50 border-amber-300', label: 'text-amber-700' },
  { field: 'large', icon: '🚐', card: 'bg-sky-50 border-sky-300', label: 'text-sky-700' },
  { field: 'childSeat', icon: '🧒', card: 'bg-emerald-50 border-emerald-300', label: 'text-emerald-700' },
] as const;

const inputClass = 'w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#efbf04] focus:ring-1 focus:ring-[#efbf04]/30 transition-all';

export default function PriceEditor({ lang }: { lang: 'en' | 'sv' }) {
  const tr = T[lang];
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; key: 'saved' | 'invalid' | 'saveFailed' } | null>(null);

  // No default fallback here: saving defaults over the real prices must not happen
  useEffect(() => {
    api.getPrices().then(p => setDraft(toDraft(p))).catch(() => setLoadFailed(true));
  }, []);

  if (loadFailed) return <p className="text-sm text-red-600">{tr.loadFailed}</p>;
  if (!draft) return <p className="text-sm text-gray-400">{tr.loading}</p>;

  const change = (next: Partial<Draft>) => {
    setDraft({ ...draft, ...next });
    setDirty(true);
    setMessage(null);
  };

  const changeRoute = (key: number, next: { to?: string; price?: string }) =>
    change({ routes: draft.routes.map(r => (r.key === key ? { ...r, ...next } : r)) });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const standard = parseAmount(draft.standard);
    const large = parseAmount(draft.large);
    const childSeat = parseAmount(draft.childSeat);
    const routes = draft.routes.map(r => ({ to: r.to.trim(), price: parseAmount(r.price) }));

    if (standard === null || large === null || childSeat === null || routes.some(r => !r.to || r.price === null)) {
      setMessage({ ok: false, key: 'invalid' });
      return;
    }

    setSaving(true);
    try {
      const saved = await api.updatePrices({ standard, large, childSeat, routes: routes as Prices['routes'] });
      setDraft(toDraft(saved));
      setDirty(false);
      setMessage({ ok: true, key: 'saved' });
    } catch {
      setMessage({ ok: false, key: 'saveFailed' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} noValidate className="max-w-[760px] space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-[#efbf04] to-amber-500 px-6 py-5 shadow-sm">
        <h2 className="text-xl font-bold text-black">💰 {tr.title}</h2>
        <p className="text-sm text-black/70 mt-1">{tr.sub}</p>
      </div>

      <div>
        <p className="text-sm font-bold text-gray-900 mb-3">{tr.fixed}</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {FIXED_FIELDS.map(({ field, icon, card, label }) => (
            <label key={field} className={`block rounded-2xl border-2 p-4 ${card}`}>
              <span className={`block text-xs font-bold uppercase tracking-wide mb-2 ${label}`}>{icon} {tr[field]}</span>
              <span className="flex items-center gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={draft[field]}
                  onChange={e => change({ [field]: e.target.value })}
                  className={`${inputClass} bg-white text-xl font-black text-gray-900`}
                />
                <span className={`text-xs font-bold ${label}`}>SEK</span>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <p className="bg-gray-900 text-[#efbf04] text-sm font-bold uppercase tracking-wide px-5 py-3.5">📍 {tr.routes}</p>
        <div className="p-3 sm:p-4">
          {draft.routes.map(row => (
            <div key={row.key} className="flex gap-2 rounded-xl p-1.5 odd:bg-amber-50/70">
              <input
                type="text"
                maxLength={80}
                aria-label={tr.destination}
                placeholder={tr.destination}
                value={row.to}
                onChange={e => changeRoute(row.key, { to: e.target.value })}
                className={`${inputClass} bg-white`}
              />
              <input
                type="number"
                inputMode="numeric"
                min={0}
                aria-label={`${tr.price} ${row.to}`}
                placeholder={tr.price}
                value={row.price}
                onChange={e => changeRoute(row.key, { price: e.target.value })}
                className={`${inputClass} bg-white !w-28 flex-shrink-0 text-right font-bold text-gray-900`}
              />
              <button
                type="button"
                title={tr.remove}
                aria-label={`${tr.remove} ${row.to}`}
                onClick={() => change({ routes: draft.routes.filter(r => r.key !== row.key) })}
                className="w-10 flex-shrink-0 rounded-xl text-red-400 hover:text-white hover:bg-red-500 transition-all"
              >
                ✕
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => change({ routes: [...draft.routes, { key: nextKey++, to: '', price: '' }] })}
            className="mt-3 w-full border-2 border-dashed border-amber-300 rounded-xl py-2.5 text-sm font-bold text-amber-700 hover:bg-amber-50 transition-all"
          >
            {tr.add}
          </button>
        </div>
      </div>

      {/* Stays at the bottom of the screen so Save is always reachable */}
      <div className="sticky bottom-3 z-10 flex items-center justify-between gap-3 rounded-2xl bg-gray-900 px-5 py-3 shadow-2xl">
        <p
          role="status"
          className={`text-sm font-semibold ${
            message ? (message.ok ? 'text-green-400' : 'text-red-400') : dirty ? 'text-amber-300' : 'text-gray-400'
          }`}
        >
          {message ? tr[message.key] : dirty ? tr.unsaved : tr.upToDate}
        </p>
        <button
          type="submit"
          disabled={saving}
          className="flex-shrink-0 bg-[#efbf04] hover:bg-amber-400 disabled:opacity-60 text-black font-bold px-6 py-3 rounded-xl transition-all active:scale-95"
        >
          💾 {saving ? tr.saving : tr.save}
        </button>
      </div>
    </form>
  );
}
