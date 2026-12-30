import { useState } from 'react';
import { Link } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { useLang } from '../../context/LanguageContext';
import imgBackground from "../../assets/background.png";
import imgBlackCopy34X1 from "figma:asset/5ebefb298d45f77f13c9f3c3d21fc45a4fcd64f7.png";
import imgCalendar2 from "figma:asset/71c8f9b1d75289bccd801730d48cdb10aa1d3ea0.png";
import imgUser2 from "figma:asset/8aa237a7f5aede14c1e28d9f958d1bdd0d9c5cd9.png";
import imgToddler2 from "figma:asset/813fe78407af17963e4b54add032c87b1900d292.png";
import imgPawprint2 from "figma:asset/560e216b22c0a68f1591edc5029f1d965aba8ba3.png";
import imgSweden1 from "figma:asset/854638555389ddcac54d066581f19318be52d6b1.png";
import imgImage3 from "figma:asset/6ea8d1ffeee99583f9dd6f44c9d99046f60eb971.png";
import imgImage4 from "figma:asset/e38317241a37517e2bff1d220908366e55f1d508.png";
import imgPhoneCall1 from "figma:asset/1a67329c0c4e11529c60e156b41c100da977b790.png";
import imgGps11 from "figma:asset/6b04569393a3d13d496db99adbdb9b8f07dd8d75.png";
import imgEmail1 from "figma:asset/983082677ce2adf17214594f1b83e51d932a2242.png";
import imgBlackCopy24X1 from "figma:asset/3c567e19fb5378f6ac3879e4a5d32c0222721849.png";
import imgCar2 from "figma:asset/f8ff77d6247b49d7a0f7da10724acf94c9cebace.png";
import imgCar5 from "figma:asset/ec3d4b031d3633d9bfc6399a2acf969b9caaae31.png";
import imgUser12 from "figma:asset/ff85d0c52f1a84effb22fc31361c68690977a8a9.png";
import imgTimeLeft2 from "figma:asset/25722d3a34844e7fa0546a18766dfd34c494c807.png";
import { addBooking } from '../../utils/bookings';
import { loadPrices } from '../../utils/prices';
import PlacesAutocomplete from '../../components/PlacesAutocomplete';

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
  const { tr, lang, toggleLang } = useLang();

  const [showCarSizeModal, setShowCarSizeModal] = useState(false);
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

      {/* ── Hero & Header ── */}
      <div className="relative overflow-visible">

        {/* Background */}
        <div className="absolute inset-0 z-0">
          <img alt="Background" className="h-full w-full object-cover object-top" src={imgBackground} />
          <div className="absolute inset-0 bg-black/45" />
        </div>

        {/* ── Header ── */}
        <div className="relative z-20 px-4 sm:px-8 lg:px-[60px] py-4 flex items-center justify-between">
          <Link to="/">
            <img alt="Logo" className="h-[70px] w-[70px] sm:h-[90px] sm:w-[90px] lg:h-[110px] lg:w-[110px] object-contain brightness-0 invert" src={imgBlackCopy34X1} />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-10">
            <Link to="/about" className="font-bold text-sm text-white hover:text-[#efbf04] transition-colors tracking-wide">
              {tr.aboutUs}
            </Link>
            <Link to="/price" className="font-bold text-sm text-white hover:text-[#efbf04] transition-colors tracking-wide">
              {tr.price}
            </Link>
            <Link to="/bli-akare" className="font-bold text-sm text-white hover:text-[#efbf04] transition-colors tracking-wide">
              {tr.becomeDriver}
            </Link>
            <button className="bg-[#efbf04] h-[38px] rounded-full px-6 lg:px-7 font-bold text-sm text-white hover:bg-[#d9ab03] transition-all shadow-lg active:scale-95 tracking-wide">
              {tr.bookATaxi.toUpperCase()}
            </button>
            {/* Language Toggle */}
            <button
              onClick={toggleLang}
              className="relative h-8 w-8 rounded-full overflow-hidden border-2 border-white/30 hover:border-[#efbf04] transition-all group"
              title={lang === 'en' ? 'Switch to Swedish' : 'Byt till engelska'}
            >
              <img alt={lang === 'en' ? 'EN' : 'SV'} className="h-full w-full object-cover" src={imgSweden1} />
              <div className={`absolute inset-0 flex items-center justify-center text-[9px] font-black transition-all ${lang === 'en' ? 'bg-transparent' : 'bg-blue-700/80 text-white'}`}>
                {lang === 'sv' ? 'SV' : ''}
              </div>
            </button>
          </nav>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-white p-2 rounded-xl hover:bg-white/10 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="relative z-30 md:hidden bg-black/80 backdrop-blur-md px-4 pb-4 space-y-2"
            >
              {[
                { to: '/about', label: tr.aboutUs },
                { to: '/price', label: tr.price },
                { to: '/bli-akare', label: tr.becomeDriver },
              ].map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 font-semibold text-white text-base border-b border-white/10 hover:text-[#efbf04] transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex items-center justify-between pt-2">
                <button className="flex-1 mr-3 bg-[#efbf04] h-[44px] rounded-xl font-bold text-base text-white hover:bg-[#d9ab03] transition-all">
                  {tr.bookATaxi.toUpperCase()}
                </button>
                <button
                  onClick={toggleLang}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold text-sm px-4 h-[44px] rounded-xl transition-all border border-white/20"
                >
                  <img alt="" className="h-5 w-5 rounded-full object-cover" src={imgSweden1} />
                  {lang === 'en' ? 'EN' : 'SV'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Hero Text ── */}
        <div className="relative z-10 mt-6 md:mt-10 text-center px-4 pb-10">
          <h1 className="font-light text-3xl sm:text-4xl lg:text-[42px] text-white mb-8 md:mb-12 drop-shadow-md tracking-tight leading-tight">
            {tr.heroTitle}
          </h1>

          {/* ── Route Selector ── */}
          <div className="flex items-center justify-center max-w-[520px] mx-auto bg-white rounded-2xl shadow-xl overflow-visible">
            <div className="flex flex-col flex-1 divide-y divide-gray-100">
              {/* From */}
              <div className="h-[52px] flex items-center px-4">
                <PlacesAutocomplete
                  value={from}
                  onChange={setFrom}
                  placeholder="from..."
                  dotColor="#efbf04"
                  className="w-full"
                />
              </div>
              {/* To */}
              <div className="h-[52px] flex items-center px-4">
                <PlacesAutocomplete
                  value={to}
                  onChange={setTo}
                  placeholder="To..."
                  dotColor="#9ca3af"
                  className="w-full"
                />
              </div>
            </div>

            {/* Swap Button */}
            <div className="flex flex-col items-center gap-2 px-2">
              <button
                onClick={swapRoute}
                className="w-9 h-9 rounded-full bg-[#efbf04] hover:bg-[#d9ab03] flex items-center justify-center transition-all active:scale-90 shadow-md"
                title={tr.swapRoute}
              >
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </button>
            </div>

            {/* Time */}
            <button
              onClick={() => setShowTimeModal(true)}
              className="flex flex-col items-center justify-center gap-1 h-full px-4 border-l border-gray-100 hover:bg-gray-50 transition-colors flex-shrink-0 min-w-[80px]"
            >
              <img alt="Calendar" className="h-4 w-4 opacity-40" src={imgCalendar2} />
              <span className="text-[10px] font-semibold text-gray-600 text-center leading-tight">
                {departureTime === 'now'
                  ? tr.travelNow
                  : <>{fmtDate(selectedDate)}<br />{selectedTime}</>}
              </span>
            </button>
          </div>
        </div>

      </div>

      {/* ── Booking Card (hero-оос доор, тусдаа section) ── */}
      <div className="bg-gray-50 py-8 px-4 flex justify-center">
        <div className="bg-white rounded-[24px] w-full max-w-[460px] p-5 sm:p-6 shadow-xl border border-gray-100">

          <AnimatePresence>
            {bookingSuccess && (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-green-700 text-sm font-medium flex items-center gap-2"
              >
                <span>✅</span> {tr.bookingSuccess}
              </motion.div>
            )}
            {bookingError && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm font-medium flex items-start gap-2"
              >
                <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4a2 2 0 00-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z" />
                </svg>
                <span className="flex-1">{bookingError}</span>
                <button
                  onClick={() => setBookingError('')}
                  className="text-red-400 hover:text-red-600 transition-colors flex-shrink-0"
                  aria-label="Close"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <h2 className="text-lg font-bold text-gray-900 mb-4">{tr.bookingDetails}</h2>

          {/* Name, Email & Phone */}
          <div className="space-y-2.5 mb-5">
            {/* Name */}
            <div className={`border rounded-xl h-[44px] px-3.5 flex items-center gap-2.5 transition-all bg-gray-50/50 ${
              nameError
                ? 'border-red-400 ring-1 ring-red-200'
                : 'border-gray-200 focus-within:border-[#efbf04] focus-within:ring-1 focus-within:ring-[#efbf04]/30'
            }`}>
              <svg className={`w-4 h-4 flex-shrink-0 ${nameError ? 'text-red-400' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <input
                type="text"
                name="name"
                autoComplete="name"
                placeholder={tr.fullName}
                value={name}
                onChange={e => { setName(e.target.value); if (nameError) setNameError(false); }}
                maxLength={80}
                className="w-full font-medium text-sm text-gray-800 placeholder:text-gray-400 outline-none bg-transparent"
              />
            </div>

            {/* Email */}
            <div className={`border rounded-xl h-[44px] px-3.5 flex items-center gap-2.5 transition-all bg-gray-50/50 ${
              emailError
                ? 'border-red-400 ring-1 ring-red-200'
                : 'border-gray-200 focus-within:border-[#efbf04] focus-within:ring-1 focus-within:ring-[#efbf04]/30'
            }`}>
              <svg className={`w-4 h-4 flex-shrink-0 ${emailError ? 'text-red-400' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <input
                type="email"
                name="email"
                autoComplete="email"
                inputMode="email"
                placeholder={tr.email}
                value={email}
                onChange={e => { setEmail(e.target.value); if (emailError) setEmailError(false); }}
                maxLength={120}
                className="w-full font-medium text-sm text-gray-800 placeholder:text-gray-400 outline-none bg-transparent"
              />
            </div>

            {/* Phone */}
            <div className={`border rounded-xl h-[44px] px-3.5 flex items-center gap-2.5 transition-all bg-gray-50/50 ${
              phoneError
                ? 'border-red-400 ring-1 ring-red-200'
                : 'border-gray-200 focus-within:border-[#efbf04] focus-within:ring-1 focus-within:ring-[#efbf04]/30'
            }`}>
              <svg className={`w-4 h-4 flex-shrink-0 ${phoneError ? 'text-red-400' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                inputMode="tel"
                placeholder={tr.mobileNumber}
                value={phone}
                onChange={e => {
                  const cleaned = e.target.value.replace(/[^\d\s+()-]/g, '');
                  setPhone(cleaned);
                  if (phoneError) setPhoneError(false);
                }}
                maxLength={20}
                className="w-full font-medium text-sm text-gray-800 placeholder:text-gray-400 outline-none bg-transparent"
              />
            </div>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-3 gap-2 mb-5">
            {/* Vehicle */}
            <button
              onClick={() => setShowCarSizeModal(true)}
              className="bg-[#efbf04] h-[68px] rounded-xl flex flex-col items-center justify-center hover:brightness-105 active:scale-95 transition-all text-white shadow-sm"
            >
              <div className="flex items-center gap-1 mb-1">
                <span className="text-lg font-bold leading-none">{passengers}</span>
                <img alt="" className="h-3.5 w-3.5 brightness-0 invert" src={imgUser2} />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wide opacity-90">{carSizes[selectedCarSize].label}</span>
            </button>

            {/* Child Seat */}
            <button
              onClick={() => setHasChild(!hasChild)}
              className={`rounded-xl h-[68px] flex flex-col items-center justify-center gap-1.5 border-2 transition-all active:scale-95 ${
                hasChild ? 'bg-[#efbf04] border-[#efbf04] text-white' : 'bg-white border-gray-100 text-gray-400 hover:border-gray-200'
              }`}
            >
              <img alt="Child" className={`h-5 w-5 ${hasChild ? 'brightness-0 invert' : ''}`} src={imgToddler2} />
              <span className="text-[9px] font-bold uppercase tracking-wide">{tr.childSeat}</span>
            </button>

            {/* Pet */}
            <button
              onClick={() => setHasPet(!hasPet)}
              className={`rounded-xl h-[68px] flex flex-col items-center justify-center gap-1.5 border-2 transition-all active:scale-95 ${
                hasPet ? 'bg-[#efbf04] border-[#efbf04] text-white' : 'bg-white border-gray-100 text-gray-400 hover:border-gray-200'
              }`}
            >
              <img alt="Pet" className={`h-5 w-5 ${hasPet ? 'brightness-0 invert' : ''}`} src={imgPawprint2} />
              <span className="text-[9px] font-bold uppercase tracking-wide">{tr.petFriendly}</span>
            </button>
          </div>

          {/* Book Now */}
          <button
            onClick={handleBookNow}
            className="w-full bg-black text-white h-[48px] rounded-xl font-bold text-[15px] hover:bg-gray-800 active:scale-95 transition-all shadow-lg"
          >
            {tr.bookNow}
          </button>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="pt-10 pb-16 lg:pb-[100px] px-4 sm:px-8 md:px-16 lg:px-[100px] xl:px-[140px]">
        <h1 className="font-bold text-[#efbf04] text-2xl sm:text-3xl lg:text-[40px] mb-5 leading-tight">
          {tr.homeH1}
        </h1>

        <div className="space-y-5 max-w-[820px] text-gray-700 text-base leading-relaxed">
          <p>{tr.homeP1}</p>
          <p>{tr.homeP2}</p>
          <p>{tr.homeP3}</p>
          <p className="text-gray-600 text-sm border-l-4 border-[#efbf04] pl-4 py-2 bg-[#efbf04]/5 rounded-r-xl">
            <strong>{tr.homeP4}</strong>
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12 max-w-[820px]">
          {[
            { icon: '🛡️', title: tr.feature1Title, desc: tr.feature1Desc },
            { icon: '💰', title: tr.feature2Title, desc: tr.feature2Desc },
            { icon: '⏰', title: tr.feature3Title, desc: tr.feature3Desc },
          ].map(card => (
            <div key={card.title} className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
              <div className="text-3xl mb-3">{card.icon}</div>
              <h3 className="font-bold text-gray-900 text-base mb-1.5">{card.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Footer ── */}
      <footer className="border-t-[5px] border-black bg-[#efbf04]">
        <div className="h-0 border-t-[3px] border-black border-dashed" />
        <div className="px-4 sm:px-8 lg:px-[138px] py-12 lg:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
            <div className="sm:col-span-2 lg:col-span-1">
              <img alt="Nordic Uppsala Taxi" className="h-[130px] w-[130px] lg:h-[170px] lg:w-[170px] mb-5" src={imgBlackCopy24X1} />
              <p className="text-sm text-black leading-relaxed max-w-[240px]">{tr.footerDesc}</p>
            </div>
            <div>
              <h3 className="font-bold text-base text-black mb-5 uppercase tracking-wide">{tr.sitelinks}</h3>
              <div className="space-y-3">
                {[
                  { to: '/about', label: tr.aboutUs },
                  { to: '/price', label: tr.price },
                  { to: '/', label: tr.bookATaxi },
                  { to: '/bli-akare', label: tr.becomeDriver },
                ].map(l => (
                  <Link key={l.to} to={l.to} className="block text-sm text-black hover:underline font-medium">{l.label}</Link>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-bold text-base text-black mb-5 uppercase tracking-wide">{tr.contact}</h3>
              <div className="space-y-3">
                <p className="text-sm font-semibold text-black">{tr.bookingHours}<br /><span className="font-normal text-black/70">{tr.monSun}</span></p>
                <div className="flex items-center gap-2.5">
                  <img alt="" className="h-5 w-5 flex-shrink-0" src={imgPhoneCall1} />
                  <span className="text-sm font-semibold text-black">018 800 50 50</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <img alt="" className="h-5 w-5 flex-shrink-0 mt-0.5" src={imgGps11} />
                  <span className="text-sm text-black leading-relaxed">Strandbodkilen 1, 753 24 Uppsala<br />00:00 – 24/7</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <img alt="" className="h-5 w-5 flex-shrink-0" src={imgEmail1} />
                  <span className="text-sm text-black">bokning@nordicuppsalataxi.se</span>
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-bold text-base text-black mb-5 uppercase tracking-wide">{tr.downloadApp}</h3>
              <p className="text-xs text-black/60 mb-4">{tr.swedish}</p>
              <img alt="App Store" className="h-[60px] w-[120px] mb-3 object-contain" src={imgImage3} />
              <img alt="Google Play" className="h-[35px] w-[115px] rounded-[5px] object-contain" src={imgImage4} />
            </div>
          </div>
        </div>
        <div className="border-t border-black py-4 px-4 sm:px-8 lg:px-[138px]">
          <div className="flex flex-wrap gap-3 justify-end text-sm">
            {[tr.travelTerms, tr.gdpr, tr.safety, tr.cookie].map((label, i, arr) => (
              <span key={label} className="flex items-center gap-3">
                <a href="#" className="text-black hover:underline font-medium">{label}</a>
                {i < arr.length - 1 && <span className="text-black/40">|</span>}
              </span>
            ))}
          </div>
        </div>
      </footer>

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
