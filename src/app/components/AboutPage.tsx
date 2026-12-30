import { Link } from 'react-router';
import { ArrowRight, Baby, CarTaxiFront, Check, Flame, Headset, HeartPulse, IdCard, Leaf, Lock, Map as MapIcon, MessageSquare, Radar, ShieldCheck, Video } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';
import imgImage8 from "../../assets/header.png";
import imgCity from "../../assets/background.png";
import SiteFooter from './SiteFooter';
import SiteHeader from './SiteHeader';
import Taxi3D from './Taxi3D';
import { headingClass, IconBadge, Reveal } from './PageParts';

export default function AboutPage() {
  const { tr } = useLang();

  const training = [
    { icon: MapIcon, text: tr.qualityItem1 },
    { icon: HeartPulse, text: tr.qualityItem2 },
    { icon: Flame, text: tr.qualityItem3 },
    { icon: Headset, text: tr.qualityItem4 },
  ];
  const equipment = [
    { icon: Lock, text: tr.safetyItem1 },
    { icon: Video, text: tr.safetyItem2 },
    { icon: IdCard, text: tr.safetyItem3 },
  ];

  return (
    <div className="bg-white relative min-h-screen font-['Rubik',sans-serif]">

      {/* ── Hero ── */}
      <section className="relative min-h-[460px] md:min-h-[540px] flex items-end">
        <img alt="" className="absolute inset-0 h-full w-full object-cover object-[center_55%]" src={imgImage8} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/60" />
        <SiteHeader />
        <div className="relative z-10 w-full max-w-[1100px] mx-auto px-4 sm:px-8 pt-[130px] pb-12 md:pb-16 text-white">
          <p className="text-[#efbf04] text-sm sm:text-base font-bold uppercase tracking-widest mb-3">{tr.aboutUnder}</p>
          <h1 className="font-bold text-5xl sm:text-6xl lg:text-7xl leading-none tracking-tight mb-7 drop-shadow-lg">{tr.aboutH1}</h1>
          <ul className="flex flex-wrap gap-2 sm:gap-3">
            {[tr.feature1Title, tr.feature2Title, tr.feature3Title].map(label => (
              <li key={label} className="flex items-center gap-2 rounded-full bg-white/10 border border-white/25 backdrop-blur px-4 py-2 text-sm font-semibold">
                <Check aria-hidden="true" className="w-4 h-4 text-[#efbf04]" strokeWidth={3.5} />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Intro ── */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-8 py-14 lg:py-20 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <Reveal>
          <p className="text-xl sm:text-2xl font-medium text-gray-900 leading-relaxed border-l-4 border-[#efbf04] pl-5 mb-8">{tr.aboutIntro}</p>
          <p className="text-sm text-gray-500 mb-3"><strong className="text-gray-900">{tr.ctaTitle}</strong> {tr.ctaDesc}</p>
          <Link to="/" onClick={() => window.scrollTo(0, 0)} className="group inline-flex items-center gap-2 rounded-2xl bg-[#efbf04] px-7 py-3.5 font-bold text-black shadow-md hover:bg-[#d9ab03] active:scale-95 transition-all">
            {tr.ctaBtn.replace(/\s*→$/, '')}
            <ArrowRight aria-hidden="true" className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
        <Reveal delay={0.1}>
          <Taxi3D variant="showroom" className="rounded-[28px] shadow-xl" />
        </Reveal>
      </section>

      {/* ── Quality ── */}
      <section className="bg-[#faf7ee] py-14 lg:py-20">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-8">
          <Reveal className="max-w-[720px] mb-8">
            <h2 className={`${headingClass} mb-5`}>{tr.qualityTitle}</h2>
            <p className="text-gray-700 leading-relaxed mb-3">{tr.quality1}</p>
            {tr.quality2 && <p className="text-gray-700 leading-relaxed">{tr.quality2}</p>}
            <p className="font-bold text-gray-900 mt-6">{tr.quality5}</p>
          </Reveal>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {training.map((item, i) => (
              <li key={item.text}>
                <Reveal delay={i * 0.08} className="h-full bg-white rounded-3xl p-6 shadow-sm border border-[#efbf04]/20 hover:shadow-lg hover:-translate-y-1 transition-[box-shadow,translate] duration-300">
                  <IconBadge icon={item.icon} />
                  <p className="mt-5 font-bold text-gray-900 leading-snug">{item.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
          <p className="text-gray-700 leading-relaxed max-w-[720px]">{tr.quality3}</p>
        </div>
      </section>

      {/* ── Service ── */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-8 py-14 lg:py-20">
        <h2 className={`${headingClass} mb-8`}>{tr.serviceTitle}</h2>
        <div className="grid md:grid-cols-2 gap-5">
          {[{ icon: MessageSquare, text: tr.service1 }, { icon: Radar, text: tr.service2 }].map((item, i) => (
            <Reveal key={item.text} delay={i * 0.1} className="rounded-3xl border-2 border-gray-100 p-6 sm:p-8 hover:border-[#efbf04] transition-colors">
              <IconBadge icon={item.icon} className="bg-gray-900 text-[#efbf04]" />
              <p className="mt-5 text-gray-700 leading-relaxed">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Safety ── */}
      <section className="bg-[#111111] text-white py-14 lg:py-20">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-8">
          <Reveal className="max-w-[720px] mb-8">
            <span className="inline-flex mb-5"><IconBadge icon={ShieldCheck} /></span>
            <h2 className="font-bold text-2xl sm:text-3xl lg:text-4xl leading-tight mb-4">{tr.safetyTitle}</h2>
            <p className="text-gray-300 leading-relaxed">{tr.safety1}</p>
          </Reveal>
          <ul className="grid md:grid-cols-3 gap-4 mb-10">
            {equipment.map((item, i) => (
              <li key={item.text}>
                <Reveal delay={i * 0.08} className="h-full rounded-3xl bg-white/5 border border-white/10 p-6 flex md:flex-col items-center md:items-start gap-5 hover:border-[#efbf04]/60 transition-colors">
                  <IconBadge icon={item.icon} />
                  <p className="font-bold text-lg leading-snug">{item.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
          <div className="grid md:grid-cols-2 gap-6">
            {[{ icon: Baby, text: tr.safety2 }, { icon: CarTaxiFront, text: tr.safety3 }].map(item => (
              <div key={item.text} className="flex gap-4">
                <item.icon aria-hidden="true" className="w-6 h-6 flex-shrink-0 text-[#efbf04]" />
                <p className="text-gray-300 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Environment ── */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-8 py-14 lg:py-20 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <Reveal className="relative">
          <img alt="" loading="lazy" src={imgCity} className="w-full aspect-[4/3] object-cover rounded-[28px] shadow-xl" />
          <span className="absolute -bottom-5 right-5 w-16 h-16 rounded-full bg-[#1f7a4d] text-white border-4 border-white flex items-center justify-center shadow-lg">
            <Leaf aria-hidden="true" className="w-7 h-7" />
          </span>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className={`${headingClass} mb-5`}>{tr.envTitle}</h2>
          <p className="text-gray-700 leading-relaxed mb-5">{tr.env1}</p>
          <p className="text-[#14563a] leading-relaxed font-medium bg-[#1f7a4d]/10 rounded-2xl p-5">{tr.env2}</p>
        </Reveal>
      </section>

      {/* ── BKY ── */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-8 pb-16 lg:pb-24">
        <Reveal className="rounded-[32px] bg-[#faf7ee] border border-[#efbf04]/30 p-6 sm:p-10 grid lg:grid-cols-2 gap-8 lg:gap-12">
          <div>
            <h2 className={`${headingClass} mb-5`}>{tr.bkyTitle}</h2>
            <p className="text-gray-700 leading-relaxed mb-3">{tr.bky1}</p>
            <p className="text-gray-700 leading-relaxed">{tr.bky2}</p>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <p className="font-bold text-gray-900 mb-4">{tr.bky3}</p>
            <ul className="space-y-3">
              {equipment.map(item => (
                <li key={item.text} className="flex items-center gap-3 text-gray-700">
                  <span className="w-6 h-6 rounded-full bg-[#efbf04] flex items-center justify-center flex-shrink-0">
                    <Check aria-hidden="true" className="w-4 h-4 text-black" strokeWidth={3.5} />
                  </span>
                  {item.text}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* ── Footer ── */}
      <SiteFooter />
    </div>
  );
}
