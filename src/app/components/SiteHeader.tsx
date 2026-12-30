import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Menu, X } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';

// The one header for all public pages: same logo, same size, same place.
// It lies on top of each page's hero image.
export default function SiteHeader() {
  const { tr, lang, toggleLang } = useLang();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  const links = [
    { to: '/about', label: tr.aboutUs },
    { to: '/price', label: tr.price },
    { to: '/bli-akare', label: tr.becomeDriver },
  ];

  const goTo = () => {
    setOpen(false);
    window.scrollTo(0, 0);
  };

  // "Boka taxi" goes to the booking form on the start page
  const book = (e: React.MouseEvent) => {
    setOpen(false);
    if (pathname !== '/') return window.scrollTo(0, 0);
    e.preventDefault();
    document.getElementById('boka')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const language = (
    <button
      onClick={toggleLang}
      title={lang === 'en' ? 'Byt till svenska' : 'Switch to English'}
      className="h-10 min-w-[48px] rounded-full border border-white/40 px-3 text-sm font-bold text-white hover:border-[#efbf04] hover:text-[#efbf04] transition-colors"
    >
      {lang === 'en' ? 'SV' : 'EN'}
    </button>
  );

  const bookButton = (
    <Link to="/" onClick={book} className="h-10 inline-flex items-center justify-center rounded-full bg-[#efbf04] px-6 text-sm font-bold uppercase tracking-wide text-black hover:bg-[#d9ab03] shadow-lg transition-all active:scale-95">
      {tr.bookATaxi}
    </Link>
  );

  return (
    <header className="absolute top-0 inset-x-0 z-30 px-4 sm:px-8 lg:px-[60px] text-left">
      <div className="h-[92px] sm:h-[112px] flex items-center justify-between gap-4">
        <Link to="/" onClick={goTo} className="flex-shrink-0">
          <img alt="Nordic Uppsala Taxi" src="/email-logo.png" width={170} height={76} className="w-[130px] sm:w-[170px] h-auto brightness-0 invert" />
        </Link>

        <nav className="hidden md:flex items-center gap-6 lg:gap-9">
          {links.map(l => (
            <Link
              key={l.to}
              to={l.to}
              onClick={goTo}
              aria-current={pathname === l.to ? 'page' : undefined}
              className={`text-sm font-bold tracking-wide border-b-2 py-1 transition-colors ${pathname === l.to ? 'text-[#efbf04] border-[#efbf04]' : 'text-white border-transparent hover:text-[#efbf04]'}`}
            >
              {l.label}
            </Link>
          ))}
          {bookButton}
          {language}
        </nav>

        <div className="flex md:hidden items-center gap-2">
          {language}
          <button onClick={() => setOpen(!open)} aria-label="Meny" aria-expanded={open} className="h-10 w-10 flex items-center justify-center rounded-full text-white hover:bg-white/10">
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="md:hidden rounded-2xl bg-black/90 backdrop-blur-md p-4 flex flex-col gap-1 shadow-2xl">
          {links.map(l => (
            <Link key={l.to} to={l.to} onClick={goTo} className={`py-3 border-b border-white/10 font-semibold ${pathname === l.to ? 'text-[#efbf04]' : 'text-white'}`}>
              {l.label}
            </Link>
          ))}
          <div className="pt-3 flex flex-col">{bookButton}</div>
        </nav>
      )}
    </header>
  );
}
