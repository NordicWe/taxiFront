import { Bus, CarTaxiFront, Globe, MapPin, Phone, Plane, ReceiptText, Smartphone, type LucideIcon } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';
import { usePrices, formatNumber } from '../../utils/prices';
import imgImage7 from "../../assets/price.png";
import SiteFooter from './SiteFooter';
import SiteHeader from './SiteHeader';
import { headingClass, IconBadge, Reveal } from './PageParts';

export default function PricePage() {
  const { tr } = useLang();
  const prices = usePrices();

  const fixed: { icon: LucideIcon; title: string; sub: string; price?: number; card: string; badge: string; muted: string }[] = [
    { icon: CarTaxiFront, title: tr.passengers14, sub: tr.passengers14Sub, price: prices?.standard,
      card: 'bg-[#efbf04] text-black', badge: 'bg-black text-[#efbf04]', muted: 'text-black/65' },
    { icon: Bus, title: tr.passengers58, sub: tr.passengers58Sub, price: prices?.large,
      card: 'bg-[#111111] text-white', badge: 'bg-[#efbf04] text-black', muted: 'text-white/60' },
  ];
  const booking = [
    { icon: CarTaxiFront, text: tr.bookOption1 },
    { icon: Globe, text: tr.bookOption2 },
    { icon: Smartphone, text: tr.bookOption3 },
  ];

  return (
    <div className="bg-white relative min-h-screen font-['Rubik',sans-serif]">

      {/* ── Hero ── */}
      <section className="relative min-h-[460px] md:min-h-[540px] flex items-end">
        <img alt="" className="absolute inset-0 h-full w-full object-cover object-top" src={imgImage7} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/60" />
        <SiteHeader />
        <div className="relative z-10 w-full max-w-[1100px] mx-auto px-4 sm:px-8 pt-[130px] pb-12 md:pb-16 text-white">
          <h1 className="font-bold text-5xl sm:text-6xl lg:text-7xl leading-none tracking-tight mb-5 drop-shadow-lg">{tr.price}</h1>
          <p className="text-base sm:text-lg text-white/90 max-w-[520px] leading-relaxed mb-6">{tr.dispatchOpen}</p>
          <a href="tel:0188005050" className="inline-flex items-center gap-2.5 rounded-full bg-white text-black px-6 py-3 font-bold text-lg shadow-lg hover:bg-gray-100 transition-all active:scale-95">
            <Phone aria-hidden="true" className="w-5 h-5" />
            018 800 50 50
          </a>
        </div>
      </section>

      {/* ── Fixed prices ── */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-8 py-14 lg:py-20">
        <Reveal className="max-w-[720px] mb-10">
          <h2 className={`${headingClass} mb-4`}>{tr.priceH1}</h2>
          <p className="text-gray-700 leading-relaxed">{tr.priceIntro}</p>
        </Reveal>

        <h3 className="font-bold text-gray-900 text-xl mb-2">{tr.fixedPrices}</h3>
        <p className="text-gray-600 mb-5">{tr.fixedPricesIntro}</p>
        <div className="grid md:grid-cols-2 gap-5 mb-5">
          {fixed.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.1} className={`rounded-[28px] p-6 sm:p-8 shadow-xl ${item.card}`}>
              <div className="flex items-center gap-4 mb-8">
                <IconBadge icon={item.icon} className={item.badge} />
                <div>
                  <p className="font-bold text-lg leading-tight">{item.title}</p>
                  <p className={`text-sm ${item.muted}`}>{item.sub}</p>
                </div>
              </div>
              <p className="font-black text-6xl sm:text-7xl tracking-tight leading-none">
                {formatNumber(item.price)} <span className={`text-lg font-bold ${item.muted}`}>SEK</span>
              </p>
            </Reveal>
          ))}
        </div>
        <p className="text-sm text-gray-500">{tr.allPricesFixed}</p>
      </section>

      {/* ── How to book ── */}
      <section className="bg-[#faf7ee] py-14 lg:py-20">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-8">
          <h2 className={`${headingClass} mb-3`}>{tr.howToBook}</h2>
          <p className="text-gray-700 mb-8">{tr.howToBookIntro}</p>
          <ol className="grid md:grid-cols-3 gap-4 mb-6">
            {booking.map((item, i) => (
              <li key={item.text}>
                <Reveal delay={i * 0.08} className="relative h-full bg-white rounded-3xl p-6 shadow-sm border border-[#efbf04]/20 hover:shadow-lg hover:-translate-y-1 transition-[box-shadow,translate] duration-300">
                  <span aria-hidden="true" className="absolute top-4 right-6 text-5xl font-black text-[#efbf04]/25">{i + 1}</span>
                  <IconBadge icon={item.icon} />
                  <p className="mt-5 font-bold text-gray-900 leading-snug">{item.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <div className="flex gap-4 items-center bg-white rounded-3xl p-5 sm:p-6 border border-[#efbf04]/20">
            <IconBadge icon={Plane} className="bg-gray-900 text-[#efbf04]" />
            <p className="text-gray-700 leading-relaxed">{tr.flightInfo}</p>
          </div>
        </div>
      </section>

      {/* ── Price list ── */}
      <section className="max-w-[860px] mx-auto px-4 sm:px-8 py-14 lg:py-20">
        <div className="rounded-[28px] overflow-hidden border border-gray-100 shadow-xl">
          <div className="bg-[#111111] text-center px-5 py-6">
            <p className="text-white/60 text-sm font-semibold mb-1">{tr.priceInfoTitle}</p>
            <h2 className="font-bold text-[#efbf04] text-2xl sm:text-3xl uppercase tracking-wide">{tr.uppsalaTaxiPrices}</h2>
          </div>
          <table className="w-full text-left">
            <thead className="bg-[#efbf04] text-black text-xs sm:text-sm uppercase tracking-wide">
              <tr>
                <th className="hidden sm:table-cell px-6 py-3 font-bold">{tr.fromCol}</th>
                <th className="px-4 sm:px-6 py-3 font-bold">{tr.toCol}</th>
                <th className="px-4 sm:px-6 py-3 font-bold text-right">{tr.priceCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {prices?.routes.map(row => (
                <tr key={row.to} className="hover:bg-[#faf7ee] transition-colors">
                  <td className="hidden sm:table-cell px-6 py-3.5 text-sm text-gray-500 font-medium">{tr.uppsalaLabel}</td>
                  <td className="px-4 sm:px-6 py-3.5 text-sm font-semibold text-gray-900">
                    <span className="flex items-center gap-2.5">
                      <MapPin aria-hidden="true" className="w-4 h-4 flex-shrink-0 text-[#d9ab03]" />
                      {row.to}
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-3.5 text-right whitespace-nowrap">
                    <span className="inline-block rounded-full bg-gray-100 px-3 py-1 text-sm font-bold text-gray-900">{formatNumber(row.price)} kr</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="flex items-center justify-center gap-3 px-5 py-4 border-t border-gray-100 bg-amber-50 font-bold text-gray-900 text-sm">
            <ReceiptText aria-hidden="true" className="w-5 h-5 text-[#d9ab03]" />
            {tr.taxiReceipt}
          </p>
        </div>

        <div className="mt-8 text-sm text-gray-600 leading-relaxed space-y-4">
          <p>{tr.priceBasis}</p>
          <div>
            <p className="text-gray-800 mb-2">{tr.faresMayApply}</p>
            <ul className="flex flex-wrap gap-2">
              {[tr.petFee, tr.fixedPricesMayApply].map(fee => (
                <li key={fee} className="rounded-full border border-gray-200 px-4 py-1.5 font-semibold text-gray-800">{fee}</li>
              ))}
            </ul>
          </div>
          <p>{tr.writtenInfo}</p>
        </div>
      </section>

      {/* ── Footer ── */}
      <SiteFooter />
    </div>
  );
}
