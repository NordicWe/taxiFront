import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLang } from '../../context/LanguageContext';
import imgBackground from "../../assets/background.png";
import imgArlanda from "../../assets/price.png";
import imgCar2 from "figma:asset/f8ff77d6247b49d7a0f7da10724acf94c9cebace.png";
import imgCar5 from "figma:asset/ec3d4b031d3633d9bfc6399a2acf969b9caaae31.png";
import imgUser12 from "figma:asset/ff85d0c52f1a84effb22fc31361c68690977a8a9.png";
import imgTimeLeft2 from "figma:asset/25722d3a34844e7fa0546a18766dfd34c494c807.png";
import { addBooking } from '../../utils/bookings';
import { loadPrices } from '../../utils/prices';
import PlacesAutocomplete from '../../components/PlacesAutocomplete';
import SiteFooter from './SiteFooter';
import { ArrowRight, ArrowUpDown, Baby, BadgeCheck, CalendarDays, Check, Clock, Mail, PawPrint, Phone, ShieldCheck, User, Users } from 'lucide-react';
import SiteHeader from './SiteHeader';
import { headingClass, IconBadge, Reveal } from './PageParts';

interface CarSize { passengers: number; label: string }

const carSizes: CarSize[] = [
  { passengers: 4, label: '4 Seats' },
  { passengers: 6, label: '6 Seats' },
  { passengers: 6, label: '6 Seats Bus' },
];

// ── Date helpers ────────────────────────────────────────────────────────────
function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function fmtDate(d: Date): string {
  return d.toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' }); // "17 apr"
}

function buildDepartureTime(d: Date, time: string): string {
  const label = d.toLocaleDateString('sv-SE', { day: 'numeric', month: 'short', year: 'numeric' });
  return `${label} ${time}`; // "17 apr 2026 18:00"
}

// Тухайн сарын календарь тор — эхэнд хоосон нүд (Даваа гараг = 0)
function buildMonthGrid(month: Date): (Date | null)[] {
  const year = month.getFullYear(), m = month.getMonth();
  const startWeekday = (new Date(year, m, 1).getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, m, d));
  return cells;
}

function sameDay(a: Date | null, b: Date | null): boolean {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}


export default function HomePage() {
  const { tr, lang } = useLang();
  const t = lang === 'sv'
    ? { eyebrow: 'Taxi i Uppsala · 24/7', from: 'Från...', to: 'Till...', seats: 'platser', bus: 'buss' }
    : { eyebrow: 'Taxi in Uppsala · 24/7', from: 'From...', to: 'To...', seats: 'seats', bus: 'bus' };

  const [showCarSizeModal, setShowCarSizeModal] = useState(false);
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [selectedCarSize, setSelectedCarSize] = useState(0);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [passengers, setPassengers] = useState(4);
  const [hasChild, setHasChild] = useState(false);
  const [hasPet, setHasPet] = useState(false);
  const [departureTime, setDepartureTime] = useState('now');
  const [selectedDate, setSelectedDate] = useState<Date>(() => startOfToday());
  const [calMonth, setCalMonth] = useState<Date>(() => { const d = startOfToday(); d.setDate(1); return d; });
  const [selectedTime, setSelectedTime] = useState('18:00');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [nameError, setNameError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [phoneError, setPhoneError] = useState(false);
  const [bookingError, setBookingError] = useState('');

  const swapRoute = () => {
    setFrom(to);
    setTo(from);
  };

  const handleCarSizeSelect = (index: number) => {
    setSelectedCarSize(index);
    setPassengers(carSizes[index].passengers);
    setShowCarSizeModal(false);
  };

  const handleBookNow = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    setNameError(false);
    setEmailError(false);
    setPhoneError(false);
    setBookingError('');

    if (!trimmedName || !trimmedEmail || !trimmedPhone) {
      setNameError(!trimmedName);
      setEmailError(!trimmedEmail);
      setPhoneError(!trimmedPhone);
      setBookingError(tr.fillAllFields);
      return;
    }

    // Route (from / to) required — backend rejects empty values
    if (!from.trim() || !to.trim()) {
      setBookingError(tr.fillRoute);
      return;
    }

    // Email validation
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(trimmedEmail)) {
      setEmailError(true);
      setBookingError(tr.invalidEmail);
      return;
    }

    // Phone validation: only digits, spaces, +, -, parens. Min 6 digits.
    const phoneDigits = trimmedPhone.replace(/[^\d]/g, '');
    if (!/^[\d\s+()-]+$/.test(trimmedPhone) || phoneDigits.length < 6) {
      setPhoneError(true);
      setBookingError(tr.invalidPhone);
      return;
    }

    try {
      const prices = await loadPrices();
      await addBooking({
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        from,
        to,
        passengers,
        carSize: carSizes[selectedCarSize].label,
        hasChild,
        hasPet,
        departureTime: departureTime === 'now'
          ? new Date().toLocaleString('sv-SE', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
          : buildDepartureTime(selectedDate, selectedTime),
        price: passengers >= 5 ? prices.large : prices.standard,
      });
      setBookingSuccess(true);
      setBookingError('');
      setName('');
      setEmail('');
      setPhone('');
      setTimeout(() => setBookingSuccess(false), 8000);
    } catch {
      setBookingError(lang === 'en' ? 'Booking failed. Please try again.' : 'Bokning misslyckades. Försök igen.');
    }
  };

  const locale = lang === 'sv' ? 'sv-SE' : 'en-US';
  const today0 = startOfToday();
  const monthGrid = buildMonthGrid(calMonth);
  const weekdayLabels = Array.from({ length: 7 }, (_, i) =>
    new Date(2024, 0, 1 + i).toLocaleDateString(locale, { weekday: 'short' }), // 2024-01-01 = Даваа
  );
  const tomorrow0 = (() => { const d = startOfToday(); d.setDate(d.getDate() + 1); return d; })();
  const canGoPrevMonth = calMonth > new Date(today0.getFullYear(), today0.getMonth(), 1);

  return (
    <div className="bg-white relative min-h-screen font-['Rubik',sans-serif]">

      <SiteHeader />

      {/* ── Hero with the booking form ── */}
      <section className="relative lg:min-h-screen flex items-center">
        <img alt="" src={imgBackground} className="absolute inset-0 h-full w-full object-cover object-[38%_20%] lg:object-[center_20%]" />
        <div className="absolute inset-0 bg-gradient-to-b lg:bg-gradient-to-r from-black/75 via-black/45 to-black/30" />

        <div className="relative z-10 w-full max-w-[1200px] mx-auto px-4 sm:px-8 pt-[112px] sm:pt-[136px] pb-12 grid lg:grid-cols-[1fr_440px] gap-10 lg:gap-16 items-center">
          <div className="text-center lg:text-left text-white">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 backdrop-blur px-4 py-1.5 text-xs font-bold uppercase tracking-widest mb-5">
              <span className="w-2 h-2 rounded-full bg-[#efbf04] animate-pulse" />
              {t.eyebrow}
            </p>
            <h1 className="font-bold text-4xl sm:text-5xl xl:text-6xl leading-[1.1] tracking-tight drop-shadow-lg mb-5">
              {tr.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-[520px] mx-auto lg:mx-0 mb-7">{tr.dispatchOpen}</p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <a href="tel:0188005050" className="flex items-center gap-2.5 rounded-full bg-white text-black px-6 py-3 font-bold text-lg shadow-lg hover:bg-gray-100 transition-all active:scale-95">
                <Phone aria-hidden="true" className="w-5 h-5" />
                018 800 50 50
              </a>
            </div>
            <ul className="mt-8 hidden sm:flex flex-wrap justify-center lg:justify-start gap-x-6 gap-y-2">
              {[tr.feature1Title, tr.feature2Title, tr.feature3Title].map(label => (
                <li key={label} className="flex items-center gap-2 text-sm font-semibold">
                  <span className="w-5 h-5 rounded-full bg-[#efbf04] text-black flex items-center justify-center">
                    <Check aria-hidden="true" className="w-3.5 h-3.5" strokeWidth={3.5} />
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          </div>

          {/* Booking card */}
          <div id="boka" className="scroll-mt-4 w-full max-w-[460px] mx-auto bg-white rounded-[28px] p-5 sm:p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-gray-900 mb-4">{tr.bookingDetails}</h2>

            {/* Route */}
            <div className="relative rounded-2xl border-2 border-gray-100 focus-within:border-[#efbf04] transition-colors mb-3">
              <div className="h-[54px] flex items-center pl-4 pr-16 border-b border-gray-100">
                <PlacesAutocomplete value={from} onChange={setFrom} placeholder={t.from} dotColor="#efbf04" className="w-full" />
              </div>
              <div className="h-[54px] flex items-center pl-4 pr-16">
                <PlacesAutocomplete value={to} onChange={setTo} placeholder={t.to} dotColor="#111827" className="w-full" />
              </div>
              <button
                type="button"
                onClick={swapRoute}
                title={tr.swapRoute}
                aria-label={tr.swapRoute}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-gray-900 text-[#efbf04] flex items-center justify-center shadow-md hover:bg-black transition-all active:scale-90"
              >
                <ArrowUpDown aria-hidden="true" className="w-4 h-4" />
              </button>
            </div>

            {/* Time */}
            <div className="grid grid-cols-2 gap-1 bg-gray-100 rounded-xl p-1 mb-3">
              <button
                type="button"
                aria-pressed={departureTime === 'now'}
                onClick={() => setDepartureTime('now')}
                className={`h-10 rounded-lg flex items-center justify-center gap-2 text-sm font-bold transition-all ${departureTime === 'now' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
              >
                <Clock aria-hidden="true" className="w-4 h-4" />
                {tr.travelNow}
              </button>
              <button
                type="button"
                aria-pressed={departureTime !== 'now'}
                onClick={() => setShowTimeModal(true)}
                className={`h-10 rounded-lg flex items-center justify-center gap-2 text-sm font-bold transition-all ${departureTime !== 'now' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
              >
                <CalendarDays aria-hidden="true" className="w-4 h-4" />
                {departureTime === 'now' ? tr.selectTime : `${fmtDate(selectedDate)} ${selectedTime}`}
              </button>
            </div>

            {/* Name, email, phone */}
            <div className="space-y-2.5 mb-4">
              {[
                { icon: User, error: nameError, props: { type: 'text', name: 'name', autoComplete: 'name', maxLength: 80, placeholder: tr.fullName, value: name,
                  onChange: (e: React.ChangeEvent<HTMLInputElement>) => { setName(e.target.value); setNameError(false); } } },
                { icon: Mail, error: emailError, props: { type: 'email', name: 'email', autoComplete: 'email', maxLength: 120, placeholder: tr.email, value: email,
                  onChange: (e: React.ChangeEvent<HTMLInputElement>) => { setEmail(e.target.value); setEmailError(false); } } },
                { icon: Phone, error: phoneError, props: { type: 'tel', name: 'phone', autoComplete: 'tel', maxLength: 20, placeholder: tr.mobileNumber, value: phone,
                  onChange: (e: React.ChangeEvent<HTMLInputElement>) => { setPhone(e.target.value.replace(/[^\d\s+()-]/g, '')); setPhoneError(false); } } },
              ].map(({ icon: Icon, error, props }) => (
                <label key={props.name} className={`border-2 rounded-xl h-12 px-3.5 flex items-center gap-3 transition-colors ${error ? 'border-red-400 bg-red-50/40' : 'border-gray-100 focus-within:border-[#efbf04]'}`}>
                  <Icon aria-hidden="true" className={`w-4 h-4 flex-shrink-0 ${error ? 'text-red-400' : 'text-gray-400'}`} />
                  <input {...props} aria-label={props.placeholder} className="w-full font-medium text-sm text-gray-900 placeholder:text-gray-400 outline-none bg-transparent" />
                </label>
              ))}
            </div>

            {/* Options */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                { icon: Users, label: `${passengers} ${t.seats}${selectedCarSize === 2 ? ` · ${t.bus}` : ''}`, active: true, pressed: undefined, onClick: () => setShowCarSizeModal(true) },
                { icon: Baby, label: tr.childSeat, active: hasChild, pressed: hasChild, onClick: () => setHasChild(!hasChild) },
                { icon: PawPrint, label: tr.petFriendly, active: hasPet, pressed: hasPet, onClick: () => setHasPet(!hasPet) },
              ].map(({ icon: Icon, label, active, pressed, onClick }, i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={pressed}
                  onClick={onClick}
                  className={`h-[72px] rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 px-1 transition-all active:scale-95 ${active ? 'border-[#efbf04] bg-[#efbf04]/15 text-gray-900' : 'border-gray-100 text-gray-400 hover:border-gray-300'}`}
                >
                  <Icon aria-hidden="true" className="w-5 h-5" />
                  <span className="text-[11px] font-bold leading-tight text-center">{label}</span>
                </button>
              ))}
            </div>

            {/* Result, right above the button so it is seen */}
            <div aria-live="polite">
              {bookingSuccess && (
                <p className="mb-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-green-700 text-sm font-medium">✅ {tr.bookingSuccess}</p>
              )}
              {bookingError && (
                <p className="mb-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm font-medium">{bookingError}</p>
              )}
            </div>

            <button
              type="button"
              onClick={handleBookNow}
              className="group w-full h-14 rounded-2xl bg-[#efbf04] text-black font-bold text-base flex items-center justify-center gap-2 shadow-lg hover:bg-[#d9ab03] active:scale-[0.98] transition-all"
            >
              {tr.bookNow}
              <ArrowRight aria-hidden="true" className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </section>

      {/* ── Main Content ── */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-8 py-14 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <Reveal>
          <span aria-hidden="true" className="block w-14 h-1.5 rounded-full bg-[#efbf04] mb-5" />
          <h2 className={`${headingClass} mb-6`}>{tr.homeH1}</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-lg text-gray-900 font-medium">{tr.homeP1}</p>
            <p>{tr.homeP2}</p>
            <p>{tr.homeP3}</p>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="relative">
          <span aria-hidden="true" className="absolute -bottom-4 -right-2 sm:-right-4 w-2/3 h-2/3 rounded-[32px] bg-[#efbf04]" />
          <img alt="" loading="lazy" src={imgArlanda} className="relative w-full aspect-[4/3] object-cover object-top rounded-[28px] shadow-xl" />
        </Reveal>
      </section>

      {/* ── Features ── */}
      <section className="bg-[#faf7ee] py-14 lg:py-20">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { icon: ShieldCheck, title: tr.feature1Title, desc: tr.feature1Desc },
              { icon: BadgeCheck, title: tr.feature2Title, desc: tr.feature2Desc },
              { icon: Clock, title: tr.feature3Title, desc: tr.feature3Desc },
            ].map((card, i) => (
              <Reveal key={card.title} delay={i * 0.08} className="h-full bg-white rounded-3xl p-7 shadow-sm border border-[#efbf04]/20 hover:shadow-xl hover:-translate-y-1 transition-[box-shadow,translate] duration-300">
                <IconBadge icon={card.icon} />
                <h3 className="font-bold text-gray-900 text-xl mt-6 mb-2">{card.title}</h3>
                <p className="text-gray-600 leading-relaxed">{card.desc}</p>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-8 rounded-[28px] bg-[#111111] text-white px-6 py-10 sm:px-12 sm:py-12 text-center">
            <p className="font-bold text-xl sm:text-2xl lg:text-3xl leading-snug max-w-[780px] mx-auto">{tr.homeP4}</p>
            <span aria-hidden="true" className="block w-14 h-1.5 rounded-full bg-[#efbf04] mx-auto mt-6" />
          </Reveal>
        </div>
      </section>

      {/* ── Footer ── */}
      <SiteFooter />

      {/* ── Car Size Modal ── */}
      <AnimatePresence>
        {showCarSizeModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 z-40" onClick={() => setShowCarSizeModal(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[calc(100%-32px)] max-w-[426px]"
            >
              <div className="bg-white rounded-[20px] overflow-hidden shadow-2xl">
                <div className="bg-[#efbf04] h-[48px] flex items-center justify-center">
                  <p className="font-bold text-base text-white tracking-wide">{tr.selectVehicle}</p>
                </div>
                <div className="p-5 space-y-3">
                  {carSizes.map((car, index) => (
                    <button
                      key={index}
                      onClick={() => handleCarSizeSelect(index)}
                      className={`border rounded-[16px] h-[52px] w-full flex items-center px-6 gap-6 transition-all ${
                        index === selectedCarSize
                          ? 'bg-[#efbf04] border-[#efbf04]'
                          : 'border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                      }`}
                    >
                      <img alt="" className="h-8 w-8" src={index === 2 ? imgCar5 : imgCar2} />
                      <span className={`font-bold text-base flex-1 text-left ${index === selectedCarSize ? 'text-white' : 'text-gray-800'}`}>{car.label}</span>
                      <div className="flex items-center gap-1.5">
                        <span className={`font-bold text-lg ${index === selectedCarSize ? 'text-white' : 'text-gray-700'}`}>{car.passengers}</span>
                        <img alt="" className="h-5 w-5" src={imgUser12} />
                      </div>
                    </button>
                  ))}
                </div>
                <div className="px-5 pb-5 flex justify-end">
                  <button onClick={() => setShowCarSizeModal(false)} className="bg-[#efbf04] h-[40px] rounded-[16px] px-8 font-bold text-[15px] text-white hover:bg-[#d9ab03] transition-colors">
                    {tr.confirm}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Time Modal ── */}
      <AnimatePresence>
        {showTimeModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 z-40" onClick={() => setShowTimeModal(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[calc(100%-32px)] max-w-[420px]"
            >
              <div className="bg-white rounded-[24px] p-6 shadow-2xl">
                <p className="font-bold text-lg text-gray-900 text-center mb-5">{tr.selectDepartureTime}</p>

                {/* Хурдан сонголт: Өнөөдөр / Маргааш */}
                <div className="flex gap-2 mb-4">
                  <button
                    type="button"
                    onClick={() => { setSelectedDate(today0); setCalMonth(new Date(today0.getFullYear(), today0.getMonth(), 1)); }}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${sameDay(selectedDate, today0) ? 'bg-[#efbf04] text-black' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >{tr.today}</button>
                  <button
                    type="button"
                    onClick={() => { setSelectedDate(tomorrow0); setCalMonth(new Date(tomorrow0.getFullYear(), tomorrow0.getMonth(), 1)); }}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${sameDay(selectedDate, tomorrow0) ? 'bg-[#efbf04] text-black' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >{tr.tomorrow}</button>
                </div>

                {/* Календарь */}
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-3">
                    <button
                      type="button"
                      onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1))}
                      disabled={!canGoPrevMonth}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-lg text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                    >‹</button>
                    <span className="font-semibold text-sm text-gray-900 capitalize">
                      {calMonth.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1))}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-lg text-gray-600 hover:bg-gray-100"
                    >›</button>
                  </div>
                  <div className="grid grid-cols-7 gap-1 mb-1">
                    {weekdayLabels.map((w, i) => (
                      <div key={i} className="text-center text-[10px] font-semibold text-gray-400 uppercase py-1">{w}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {monthGrid.map((d, i) => {
                      if (!d) return <div key={i} />;
                      const past = d < today0;
                      const selected = sameDay(d, selectedDate);
                      const isToday = sameDay(d, today0);
                      return (
                        <button
                          key={i}
                          type="button"
                          disabled={past}
                          onClick={() => setSelectedDate(d)}
                          className={`h-9 rounded-lg text-sm font-medium transition-all ${
                            selected ? 'bg-[#efbf04] text-black font-bold'
                            : past ? 'text-gray-300 cursor-not-allowed'
                            : isToday ? 'text-[#efbf04] font-bold hover:bg-gray-100'
                            : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >{d.getDate()}</button>
                      );
                    })}
                  </div>
                </div>
                <div className="border-2 border-gray-100 rounded-2xl h-[64px] mb-5 px-5 flex items-center gap-4 focus-within:border-[#efbf04] transition-colors">
                  <img alt="" className="h-8 w-8 flex-shrink-0" src={imgTimeLeft2} />
                  <input
                    type="time"
                    value={selectedTime}
                    onChange={e => setSelectedTime(e.target.value)}
                    className="flex-1 font-bold text-4xl text-gray-800 outline-none bg-transparent"
                  />
                </div>
                <p className="text-xs text-gray-400 text-center mb-5">{tr.prebook}</p>
                <div className="flex gap-3">
                  <button
                    onClick={() => { setDepartureTime('now'); setShowTimeModal(false); }}
                    className="flex-1 border-2 border-gray-200 rounded-xl h-[44px] font-semibold text-sm text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all"
                  >
                    {tr.travelNow}
                  </button>
                  <button
                    onClick={() => { setDepartureTime('scheduled'); setShowTimeModal(false); }}
                    className="flex-1 bg-[#efbf04] rounded-xl h-[44px] font-bold text-sm text-white hover:bg-[#d9ab03] transition-all"
                  >
                    {tr.selectTime}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
