import { Link } from 'react-router';
import { useLang } from '../../context/LanguageContext';
import imgImage8 from "../../assets/header.png";
import SiteFooter from './SiteFooter';
import SiteHeader from './SiteHeader';

export default function AboutPage() {
  const { tr } = useLang();

  const sections = [
    {
      icon: '⭐',
      title: tr.qualityTitle,
      content: [
        { type: 'text' as const, value: tr.quality1 },
        { type: 'text' as const, value: tr.quality2 },
        {type: 'text' as const, value: tr.quality5},
        { type: 'list' as const, items: [tr.qualityItem1, tr.qualityItem2, tr.qualityItem3, tr.qualityItem4] },
        { type: 'text' as const, value: tr.quality3 },
      ],
    },
    {
      icon: '🚕',
      title: tr.serviceTitle,
      content: [
        { type: 'text' as const, value: tr.service1 },
        { type: 'text' as const, value: tr.service2 },
      ],
    },
    {
      icon: '🛡️',
      title: tr.safetyTitle,
      content: [
        { type: 'text' as const, value: tr.safety1 },
        { type: 'list' as const, items: [tr.safetyItem1, tr.safetyItem2, tr.safetyItem3] },
        { type: 'text' as const, value: tr.safety2 },
        { type: 'text' as const, value: tr.safety3 },
      ],
    },
    {
      icon: '🌿',
      title: tr.envTitle,
      content: [
        { type: 'text' as const, value: tr.env1 },
        { type: 'text' as const, value: tr.env2 },
      ],
    },
    {
      icon: '✅',
      title: tr.bkyTitle,
      content: [
        { type: 'text' as const, value: tr.bky1 },
        { type: 'text' as const, value: tr.bky2 },
        { type: 'text' as const, value: tr.bky3 },
        { type: 'list' as const, items: [tr.safetyItem1, tr.safetyItem2, tr.safetyItem3] },
      ],
    },
  ];

  return (
    <div className="bg-white relative min-h-screen font-['Rubik',sans-serif]">

      {/* ── Header ── */}
      <div className="relative h-[160px] sm:h-[200px] md:h-[220px]">
        <div className="absolute inset-0">
          <img alt="" className="absolute h-full w-full object-cover" src={imgImage8} />
          <div className="absolute inset-0 bg-black/55" />
        </div>

        <SiteHeader />
      </div>

      {/* ── Main Content ── */}
      <div className="px-4 sm:px-8 md:px-16 lg:px-[120px] xl:px-[160px] py-12 lg:py-16">
        <h1 className="font-bold text-[#efbf04] text-2xl sm:text-3xl lg:text-[40px] mb-5 leading-tight">
          {tr.aboutH1}
        </h1>
        <h2 className='mb-4'>
          {tr.aboutUnder}
        </h2>
        <p className="text-base text-gray-700 leading-relaxed mb-12 max-w-[760px]">{tr.aboutIntro}</p>

        <div className="space-y-10 max-w-[820px]">
          {sections.map(section => (
            <div key={section.title}>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{section.icon}</span>
                <h2 className="font-bold text-gray-900 text-xl sm:text-2xl">{section.title}</h2>
              </div>
              <div className="pl-0 sm:pl-11 space-y-3">
                {section.content.map((block, idx) => {
                  if (block.type === 'text') {
                    return <p key={idx} className="text-base text-gray-700 leading-relaxed">{block.value}</p>;
                  }
                  if (block.type === 'list') {
                    return (
                      <ul key={idx} className="space-y-2">
                        {block.items.map((item, j) => (
                          <li key={j} className="flex items-center gap-3 text-base text-gray-700">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#efbf04] flex-shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    );
                  }
                  return null;
                })}
              </div>
              <div className="mt-8 h-px bg-gray-100" />
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-12 bg-[#efbf04]/10 border border-[#efbf04]/20 rounded-2xl p-6 sm:p-8 max-w-[820px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <h3 className="font-bold text-gray-900 text-xl mb-1">{tr.ctaTitle}</h3>
            <p className="text-gray-600 text-base">{tr.ctaDesc}</p>
          </div>
          <Link to="/" className="bg-[#efbf04] hover:bg-[#d9ab03] text-black font-bold px-7 py-3 rounded-xl text-base transition-all active:scale-95 shadow-sm whitespace-nowrap">
            {tr.ctaBtn}
          </Link>
        </div>
      </div>

      {/* ── Footer ── */}
      <SiteFooter className="mt-4" />
    </div>
  );
}
