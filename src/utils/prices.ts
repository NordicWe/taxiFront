import { useEffect, useState } from 'react';
import { api } from './api';

export interface Prices {
  standard: number;   // fixed price Uppsala – Arlanda, 1–4 passengers
  large: number;      // fixed price Uppsala – Arlanda, 5–8 passengers
  childSeat: number;  // fee for a mounted child seat
  routes: { to: string; price: number }[];
}

// Shown only if the backend cannot be reached. Keep in sync with priceController.ts.
export const DEFAULT_PRICES: Prices = {
  standard: 595,
  large: 1095,
  childSeat: 150,
  routes: [
    { to: 'Arlanda flygplats (ARN)', price: 595 },
    { to: 'Bromma flygplats (BMA)', price: 965 },
    { to: 'Skavsta flygplats (NYO)', price: 2280 },
    { to: 'Västerås flygplats (VST)', price: 1045 },
    { to: 'Cityterminalen Centralstation', price: 1005 },
    { to: 'Arlanda Express Tåget', price: 990 },
    { to: 'Älvsjö Mässan', price: 1095 },
    { to: 'Kista Mässan', price: 875 },
    { to: 'Globen', price: 1120 },
    { to: 'Enköping', price: 700 },
    { to: 'Uppsala (inom stad)', price: 110 },
    { to: 'Viking Line', price: 1035 },
    { to: 'Silja Line', price: 1005 },
    { to: 'Birka Cruises', price: 1035 },
  ],
};

export const loadPrices = (): Promise<Prices> => api.getPrices().catch(() => DEFAULT_PRICES);

// null while loading, so an outdated price never flashes on screen
export function usePrices(): Prices | null {
  const [prices, setPrices] = useState<Prices | null>(null);

  useEffect(() => {
    let active = true;
    loadPrices().then(p => { if (active) setPrices(p); });
    return () => { active = false; };
  }, []);

  return prices;
}

export const formatNumber = (n: number | undefined) => (n === undefined ? '…' : n.toLocaleString('sv-SE'));
