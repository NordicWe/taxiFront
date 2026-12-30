import { Link } from 'react-router';
import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';
import Taxi3D from './Taxi3D';

const PHONE = '018 800 50 50';
const PHONE_LINK = 'tel:0188005050';
const EMAIL = 'bokning@nordicuppsalataxi.se';

const COPY = {
  sv: { need: 'Behöver du en taxi?', open: 'Vi kör dygnet runt, alla dagar.' },
  en: { need: 'Need a taxi?', open: 'We drive around the clock, every day.' },
} as const;

// Black and yellow checks, like on a taxi
const CHECKERS = {
  backgroundImage: 'conic-gradient(#000 25%, #efbf04 0 50%, #000 0 75%, #efbf04 0)',
  backgroundSize: '20px 20px',
};

const headingClass = 'font-bold text-sm uppercase tracking-widest text-[#efbf04] mb-5';

const toTop = () => window.scrollTo(0, 0);

export default function SiteFooter({ className = '' }: { className?: string }) {
  const { tr, lang } = useLang();
  const c = COPY[lang];

  const links = [
    { to: '/', label: tr.bookATaxi },
    { to: '/price', label: tr.price },
    { to: '/about', label: tr.aboutUs },
    { to: '/bli-akare', label: tr.becomeDriver },
  ];

  return (
    <footer className={`text-left ${className}`}>
      {/* Call to action */}
      <div className="bg-[#efbf04] text-black px-4 sm:px-8 lg:px-[138px] py-8 flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
        <div>
          <p className="font-black text-2xl sm:text-3xl leading-tight">{c.need}</p>
          <p className="text-sm font-medium mt-1">{c.open}</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a href={PHONE_LINK} className="flex items-center gap-2.5 bg-black text-white rounded-full px-6 py-3.5 font-bold text-lg shadow-lg hover:bg-gray-800 transition-all active:scale-95">
            <Phone aria-hidden="true" className="w-5 h-5 text-[#efbf04]" />
            {PHONE}
          </a>
          <Link to="/" onClick={toTop} className="flex items-center gap-2 bg-white text-black rounded-full px-6 py-3.5 font-bold shadow-lg hover:bg-gray-100 transition-all active:scale-95">
            {tr.bookATaxi}
            <ArrowRight aria-hidden="true" className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <Taxi3D variant="road" />
      <div aria-hidden="true" className="h-5" style={CHECKERS} />

      {/* Main */}
      <div className="bg-[#0f1115] text-white">
        <div className="px-4 sm:px-8 lg:px-[138px] py-12 lg:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.4fr] gap-10">
          <div className="sm:col-span-2 lg:col-span-1">
            <img alt="Nordic Uppsala Taxi" src="/email-logo.png" className="w-[200px] h-auto mb-5 brightness-0 invert" />
            <p className="text-sm text-white/60 leading-relaxed max-w-[300px]">{tr.footerDesc}</p>
          </div>

          <div>
            <h3 className={headingClass}>{tr.sitelinks}</h3>
            <ul className="space-y-3">
              {links.map(l => (
                <li key={l.to}>
                  <Link to={l.to} onClick={toTop} className="group inline-flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white transition-colors">
                    <ArrowRight aria-hidden="true" className="w-4 h-4 text-[#efbf04] transition-transform group-hover:translate-x-1" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className={headingClass}>{tr.contact}</h3>
            <ul className="space-y-4 text-sm">
              {[
                { icon: Phone, content: <a href={PHONE_LINK} className="font-bold hover:text-[#efbf04]">{PHONE}</a> },
                { icon: Mail, content: <a href={`mailto:${EMAIL}`} className="hover:text-[#efbf04] break-all">{EMAIL}</a> },
                { icon: MapPin, content: <span>Strandbodkilen 1, 753 24 Uppsala</span> },
                { icon: Clock, content: <span>{tr.bookingHours}<br /><span className="text-white/60">{tr.monSun} · 24/7</span></span> },
              ].map(({ icon: Icon, content }, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span className="w-9 h-9 flex-shrink-0 rounded-full bg-white/10 text-[#efbf04] flex items-center justify-center">
                    <Icon aria-hidden="true" className="w-4 h-4" />
                  </span>
                  <span className="min-w-0 leading-relaxed">{content}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Legal. Extra bottom padding on phones keeps the chat button off the links. */}
        <div className="border-t border-white/10 px-4 sm:px-8 lg:px-[138px] pt-5 pb-24 md:pb-5 md:pr-24 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-white/50">
          <p>© {new Date().getFullYear()} Nordic Uppsala Taxi</p>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            {[tr.travelTerms, tr.gdpr, tr.safety, tr.cookie].map(label => (
              <a key={label} href="#" className="hover:text-[#efbf04] transition-colors">{label}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
