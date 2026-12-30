import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  Accessibility, Briefcase, Bus, CalendarCheck, Car, CarTaxiFront, Check, Clock, GraduationCap,
  HeartHandshake, HeartPulse, Info, Mail, MapPin, Phone, Plane, Route, User,
} from 'lucide-react';
import { useLang } from '../../context/LanguageContext';
import { api } from '../../utils/api';
import heroImage from '../../assets/background.png';

const PHONE = '018 800 50 50';
const EMAIL = 'bokning@nordicuppsalataxi.se';
const LOGO = '/email-logo.png'; // trimmed logo, also used in the emails
const MAX_CV_BYTES = 3 * 1024 * 1024; // keep in sync with the backend

const COPY = {
  sv: {
    back: '← Till startsidan',
    tag: 'Åkare och förare · Uppsala med omnejd',
    title: 'Bli en del av Nordic Uppsala Taxi',
    lead: 'Anslut ditt företag och dina fordon, eller sök jobb som taxiförare hos en lokal beställningscentral som är öppen dygnet runt.',
    scroll: 'Läs mer',
    aboutTitle: 'Om uppdraget',
    aboutText: 'Vi söker åkare och förare som vill bygga något långsiktigt tillsammans med oss. Vi förmedlar körningar och står för ett starkt lokalt varumärke. Hos oss kan du bland annat köra:',
    jobs: ['Flygtaxi Uppsala – Arlanda', 'Företagskunder', 'Privatkunder', 'Förbokade resor', 'Färdtjänst', 'Sjukresor', 'Skolskjuts', 'Riksfärdtjänst', 'Arbetsresor och studieresor', 'Specialfordon och rullstolstransporter', 'Övriga taxiuppdrag'],
    schedule: 'Körningarna planeras efter efterfrågan. Räkna med mest dagtid, men även kvällar, nätter och helger förekommer.',
    carsTitle: 'Fordon',
    carsText: 'Vår flotta går på el och biogas, och nya bilar ska göra detsamma. Exempel på modeller som passar:',
    cars: ['Tesla Model Y', 'Volkswagen ID.4', 'Volkswagen ID.7', 'Škoda Enyaq', 'Toyota bZ4X', 'Volvo EX40'],
    carsNote: 'Har du en annan bil? Skriv det i ansökan så återkommer vi.',
    whoTitle: 'Vem söker vi?',
    who: ['Du har, eller vill skaffa, taxitrafiktillstånd', 'Dina förare har giltig taxiförarlegitimation', 'Du tar ansvar och bemöter varje resenär professionellt', 'Du tänker långsiktigt med ditt företagande'],
    statsTitle: 'Nordic Uppsala Taxi i siffror',
    stats: [['52', 'bilar'], ['37', 'elbilar'], ['15', 'biogasbilar'], ['24/7', 'öppet']],
    stepsTitle: 'Så går det till',
    steps: ['Skicka in din ansökan', 'Vi ringer dig', 'Vi träffas', 'Introduktion och utbildning', 'Välkommen i trafik!'],
    placesTitle: 'Här kör vi',
    places: ['Uppsala', 'Arlanda', 'Knivsta'],
    contactTitle: 'Frågor?',
    contactText: 'Ring eller mejla oss så berättar vi mer.',
    formTitle: 'Intresseanmälan',
    formText: 'Välj det som passar dig.',
    roles: { akare: ['Bli ansluten åkare', 'Jag har eget företag och egna fordon.'], forare: ['Bli taxiförare', 'Jag söker anställning som förare.'] },
    name: 'Namn *',
    email: 'E-post *',
    phone: 'Telefon *',
    city: 'Bostadsort',
    company: 'Företagsnamn',
    orgNumber: 'Organisationsnummer',
    permit: 'Jag har taxitrafiktillstånd',
    vehicleCount: 'Antal fordon',
    vehicle: 'Bilmodell och årsmodell',
    fuel: 'Drivmedel',
    fuels: ['El', 'Biogas', 'Hybrid', 'Bensin', 'Diesel', 'Annat'],
    choose: 'Välj...',
    license: 'Jag har taxiförarlegitimation',
    regionCert: 'Jag har regionens förarcertifiering',
    cpr: 'Jag har HLR-utbildning',
    experience: 'Erfarenhet inom taxi',
    hours: 'Önskade arbetstider',
    startDate: 'Möjligt startdatum',
    message: 'Meddelande',
    cv: 'Bifoga CV (PDF eller Word, max 3 MB)',
    cvInvalid: 'CV:t måste vara en PDF- eller Word-fil på högst 3 MB.',
    send: 'Skicka ansökan',
    sending: 'Skickar...',
    sent: 'Tack! Vi har tagit emot din ansökan och hör av oss.',
    confirmed: 'Tack! Vi har tagit emot din ansökan och skickat en bekräftelse till din e-post.',
    missing: 'Fyll i namn, en giltig e-post och telefonnummer.',
    failed: `Det gick inte att skicka. Försök igen eller mejla oss på ${EMAIL}.`,
  },
  en: {
    back: '← Back to home',
    tag: 'Taxi owners and drivers · Uppsala and surroundings',
    title: 'Join Nordic Uppsala Taxi',
    lead: 'Connect your company and vehicles, or apply for a job as a taxi driver with a local dispatch center that is open around the clock.',
    scroll: 'Read more',
    aboutTitle: 'About the role',
    aboutText: 'We are looking for taxi owners and drivers who want to build something long-term with us. We provide the bookings and a strong local brand. With us you can drive, among others:',
    jobs: ['Airport trips Uppsala – Arlanda', 'Business customers', 'Private customers', 'Pre-booked rides', 'Mobility service (färdtjänst)', 'Patient transport', 'School transport', 'National mobility service (riksfärdtjänst)', 'Work and study trips', 'Special vehicles and wheelchair transport', 'Other taxi jobs'],
    schedule: 'Trips are planned according to demand. Expect mostly daytime work, with some evenings, nights and weekends.',
    carsTitle: 'Vehicles',
    carsText: 'Our fleet runs on electricity and biogas, and new cars should too. Examples of suitable models:',
    cars: ['Tesla Model Y', 'Volkswagen ID.4', 'Volkswagen ID.7', 'Škoda Enyaq', 'Toyota bZ4X', 'Volvo EX40'],
    carsNote: 'Driving something else? Mention it in your application and we will get back to you.',
    whoTitle: 'Who are we looking for?',
    who: ['You hold, or plan to get, a taxi traffic licence', 'Your drivers have a valid taxi driver licence', 'You take responsibility and treat every passenger professionally', 'You think long-term about your business'],
    statsTitle: 'Nordic Uppsala Taxi in numbers',
    stats: [['52', 'cars'], ['37', 'electric'], ['15', 'biogas'], ['24/7', 'open']],
    stepsTitle: 'How it works',
    steps: ['Send your application', 'We call you', 'We meet', 'Introduction and training', 'Welcome on the road!'],
    placesTitle: 'Where we drive',
    places: ['Uppsala', 'Arlanda', 'Knivsta'],
    contactTitle: 'Questions?',
    contactText: 'Call or email us and we will tell you more.',
    formTitle: 'Application',
    formText: 'Choose what suits you.',
    roles: { akare: ['Connect as a taxi owner', 'I have my own company and vehicles.'], forare: ['Become a taxi driver', 'I am looking for a job as a driver.'] },
    name: 'Name *',
    email: 'Email *',
    phone: 'Phone *',
    city: 'Home town',
    company: 'Company name',
    orgNumber: 'Company registration number',
    permit: 'I have a taxi traffic licence',
    vehicleCount: 'Number of vehicles',
    vehicle: 'Car model and year',
    fuel: 'Fuel',
    fuels: ['Electric', 'Biogas', 'Hybrid', 'Petrol', 'Diesel', 'Other'],
    choose: 'Choose...',
    license: 'I have a taxi driver licence',
    regionCert: 'I have the regional driver certification',
    cpr: 'I have CPR training',
    experience: 'Taxi experience',
    hours: 'Preferred working hours',
    startDate: 'Possible start date',
    message: 'Message',
    cv: 'Attach CV (PDF or Word, max 3 MB)',
    cvInvalid: 'The CV must be a PDF or Word file of at most 3 MB.',
    send: 'Send application',
    sending: 'Sending...',
    sent: 'Thank you! We have received your application and will be in touch.',
    confirmed: 'Thank you! We have received your application and emailed you a confirmation.',
    missing: 'Fill in your name, a valid email and a phone number.',
    failed: `Could not send. Try again or email us at ${EMAIL}.`,
  },
} as const;

const EMPTY = {
  name: '', email: '', phone: '', city: '', experience: '', hours: '', startDate: '', message: '',
  company: '', orgNumber: '', permit: false, vehicleCount: '', vehicle: '', fuel: '',
  license: false, regionCert: false, cpr: false,
  faxNumber: '',
};

type Role = 'akare' | 'forare';
type TextField = { [K in keyof typeof EMPTY]: (typeof EMPTY)[K] extends string ? K : never }[keyof typeof EMPTY];
type CheckField = 'permit' | 'license' | 'regionCert' | 'cpr';

const ROLES: Role[] = ['akare', 'forare'];

// Same order as the `jobs` lists above
const JOB_ICONS = [Plane, Briefcase, User, CalendarCheck, HeartHandshake, HeartPulse, Bus, Route, GraduationCap, Accessibility, CarTaxiFront];

const readBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const inputClass = 'w-full border border-gray-200 bg-white rounded-xl px-3.5 py-3 text-sm outline-none focus:border-[#efbf04] focus:ring-1 focus:ring-[#efbf04]/30 transition-all';

const headingClass = 'font-bold text-2xl sm:text-3xl text-gray-900 mb-3';

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

export default function DriverPage() {
  const { lang, toggleLang } = useLang();
  const c = COPY[lang];
  const [role, setRole] = useState<Role | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [cv, setCv] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0); // a new key empties the file input
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'confirmed' | 'missing' | 'cvInvalid' | 'failed'>('idle');

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const touched = () => setState(s => (s === 'sending' ? s : 'idle'));

  const chooseRole = (next: Role) => {
    if (next === role) return;
    setRole(next);
    setCv(null);
    touched();
  };

  const set = (field: TextField) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [field]: e.target.value });
    touched();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) return;
    if (!form.name.trim() || !form.phone.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setState('missing');
      return;
    }
    const file = role === 'forare' ? cv : null;
    if (file && (file.size > MAX_CV_BYTES || !/\.(pdf|docx?)$/i.test(file.name))) {
      setState('cvInvalid');
      return;
    }
    setState('sending');
    try {
      const attachment = file ? { name: file.name, content: await readBase64(file) } : undefined;
      const { confirmationSent } = await api.sendApplication({ ...form, role, cv: attachment });
      setForm(EMPTY);
      setCv(null);
      setFileKey(k => k + 1);
      setState(confirmationSent ? 'confirmed' : 'sent');
    } catch {
      setState('failed');
    }
  };

  const field = (name: TextField & keyof typeof c, type = 'text', maxLength?: number, autoComplete = 'off') => (
    <label key={name} className="block">
      <span className="block text-sm font-medium text-gray-700 mb-1">{c[name] as string}</span>
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        maxLength={maxLength}
        min={type === 'number' ? 0 : undefined}
        value={form[name]}
        onChange={set(name)}
        className={inputClass}
      />
    </label>
  );

  const check = (name: CheckField) => (
    <label key={name} className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-3.5 py-3 text-sm cursor-pointer">
      <input
        type="checkbox"
        name={name}
        checked={form[name]}
        onChange={e => { setForm({ ...form, [name]: e.target.checked }); touched(); }}
        className="h-5 w-5 flex-shrink-0 accent-[#efbf04]"
      />
      <span>{c[name]}</span>
    </label>
  );

  return (
    <div className="bg-white min-h-screen font-['Rubik',sans-serif] text-gray-700">

      {/* Hero */}
      <header className="relative min-h-screen flex flex-col">
        <img alt="" src={heroImage} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/60" />

        <div className="relative flex items-center justify-between px-4 sm:px-8 py-4">
          <Link to="/" className="text-sm font-bold text-white hover:text-[#efbf04]">{c.back}</Link>
          <Link to="/">
            <img alt="Nordic Uppsala Taxi" src={LOGO} className="w-[130px] sm:w-[230px] h-auto brightness-0 invert" />
          </Link>
          <button onClick={toggleLang} className="text-sm font-bold text-white border border-white/30 rounded-full px-3 py-1.5 hover:border-[#efbf04]">
            {lang === 'sv' ? 'EN' : 'SV'}
          </button>
        </div>

        <div className="relative flex-1 flex flex-col items-center justify-center text-center px-4 pb-20">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-white/90 mb-5">{c.tag}</p>
          <h1 className="font-bold text-4xl sm:text-5xl lg:text-6xl text-white leading-tight max-w-[760px] mb-6">{c.title}</h1>
          <p className="text-lg sm:text-xl text-white/90 leading-relaxed max-w-[640px] mb-9">{c.lead}</p>
          <div className="grid gap-3 sm:grid-cols-2 w-full max-w-[640px]">
            {ROLES.map(r => (
              <button
                key={r}
                onClick={() => { chooseRole(r); scrollToId('apply'); }}
                className="bg-[#efbf04] hover:bg-[#d9ab03] text-black rounded-2xl px-6 py-4 shadow-lg transition-all active:scale-95"
              >
                <span className="block font-bold text-lg">{c.roles[r][0]}</span>
                <span className="block text-sm">{c.roles[r][1]}</span>
              </button>
            ))}
          </div>
        </div>

        <button onClick={() => scrollToId('about-role')} aria-label={c.scroll} className="absolute bottom-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full border-2 border-white text-white text-xl hover:bg-white/10">
          ↓
        </button>
      </header>

      {/* Description */}
      <main>
        <section id="about-role" className="max-w-[960px] mx-auto px-4 sm:px-8 py-16">
          <div className="max-w-[640px] mx-auto text-center mb-9">
            <h2 className={headingClass}>{c.aboutTitle}</h2>
            <p className="leading-relaxed">{c.aboutText}</p>
          </div>
          <ul className="flex flex-wrap justify-center gap-3">
            {c.jobs.map((job, i) => {
              const Icon = JOB_ICONS[i] ?? CarTaxiFront;
              return (
                <li key={job} className="w-[calc(50%-6px)] sm:w-[calc(33.333%-8px)] lg:w-[calc(25%-9px)] flex flex-col items-center text-center gap-3 bg-white border border-gray-200 rounded-2xl px-3 py-5 shadow-sm">
                  <span className="w-12 h-12 rounded-full bg-[#efbf04]/15 text-gray-900 flex items-center justify-center">
                    <Icon aria-hidden="true" className="w-6 h-6" />
                  </span>
                  <span className="text-sm font-semibold text-gray-900 leading-snug break-words hyphens-auto">{job}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 max-w-[640px] mx-auto flex items-start gap-3 bg-[#efbf04]/10 rounded-2xl px-5 py-4 text-sm leading-relaxed text-gray-800">
            <Clock aria-hidden="true" className="w-5 h-5 flex-shrink-0 mt-0.5" />
            {c.schedule}
          </p>
        </section>

        <section className="bg-gray-50 py-16 px-4 sm:px-8">
          <div className="max-w-[896px] mx-auto">
            <div className="max-w-[640px] mx-auto text-center mb-9">
              <h2 className={headingClass}>{c.carsTitle}</h2>
              <p className="leading-relaxed">{c.carsText}</p>
            </div>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {c.cars.map(car => (
                <li key={car} className="flex flex-col sm:flex-row items-center justify-center sm:justify-start text-center sm:text-left gap-2 sm:gap-3 bg-white border border-gray-200 rounded-2xl px-3 py-4 shadow-sm">
                  <span className="w-10 h-10 flex-shrink-0 rounded-xl bg-gray-900 text-[#efbf04] flex items-center justify-center">
                    <Car aria-hidden="true" className="w-5 h-5" />
                  </span>
                  <span className="text-sm font-bold text-gray-900">{car}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 flex items-start justify-center gap-2 text-sm text-gray-500">
              <Info aria-hidden="true" className="w-4 h-4 flex-shrink-0 mt-0.5" />
              {c.carsNote}
            </p>
          </div>
        </section>

        <section className="max-w-[896px] mx-auto px-4 sm:px-8 py-16">
          <h2 className={`${headingClass} text-center mb-9`}>{c.whoTitle}</h2>
          <ul className="grid sm:grid-cols-2 gap-3">
            {c.who.map(w => (
              <li key={w} className="flex items-center gap-4 border border-gray-200 rounded-2xl p-5 shadow-sm">
                <span className="w-9 h-9 flex-shrink-0 rounded-full bg-[#efbf04] text-black flex items-center justify-center">
                  <Check aria-hidden="true" className="w-5 h-5" strokeWidth={3} />
                </span>
                <span className="font-medium text-gray-900 leading-snug">{w}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      {/* Numbers */}
      <section className="bg-gray-900 text-white py-14 px-4 text-center">
        <h2 className="font-bold text-2xl mb-8">{c.statsTitle}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-[760px] mx-auto">
          {c.stats.map(([value, label]) => (
            <div key={label}>
              <p className="text-4xl font-black text-[#efbf04]">{value}</p>
              <p className="text-sm text-white/70 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Process: a timeline, vertical on phones and horizontal on wider screens */}
      <section className="max-w-[960px] mx-auto px-4 sm:px-8 py-16">
        <h2 className={`${headingClass} text-center mb-10`}>{c.stepsTitle}</h2>
        <ol className="flex flex-col sm:flex-row">
          {c.steps.map((step, i) => (
            <li key={step} className="group relative flex sm:flex-1 sm:flex-col items-center gap-4 sm:gap-3 pb-6 last:pb-0 sm:pb-0 sm:text-center sm:px-2">
              <span aria-hidden="true" className="absolute bg-[#efbf04]/50 left-[21px] top-11 bottom-0 w-0.5 sm:left-[calc(50%+26px)] sm:top-[21px] sm:bottom-auto sm:h-0.5 sm:w-[calc(100%-52px)] group-last:hidden" />
              <span className="w-11 h-11 flex-shrink-0 rounded-full bg-[#efbf04] text-black font-bold flex items-center justify-center shadow-sm">{i + 1}</span>
              <span className="font-semibold text-gray-900 leading-snug">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Locations & contact */}
      <section className="max-w-[896px] mx-auto px-4 sm:px-8 pb-16 grid sm:grid-cols-2 gap-4">
        <div className="border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          <h2 className="font-bold text-xl text-gray-900 mb-4">{c.placesTitle}</h2>
          <div className="flex flex-wrap gap-2">
            {c.places.map(p => (
              <span key={p} className="flex items-center gap-1.5 bg-[#efbf04]/15 rounded-full px-4 py-2 text-sm font-semibold text-gray-900">
                <MapPin aria-hidden="true" className="w-4 h-4" />
                {p}
              </span>
            ))}
          </div>
        </div>
        <div className="bg-gray-900 text-white rounded-3xl p-6 sm:p-8">
          <h2 className="font-bold text-xl mb-2">{c.contactTitle}</h2>
          <p className="text-sm text-white/70 mb-5">{c.contactText}</p>
          <a href="tel:0188005050" className="flex items-center gap-3 font-bold text-lg hover:text-[#efbf04]">
            <Phone aria-hidden="true" className="w-5 h-5 text-[#efbf04]" />
            {PHONE}
          </a>
          <a href={`mailto:${EMAIL}`} className="flex items-center gap-3 mt-3 text-sm hover:text-[#efbf04] break-all">
            <Mail aria-hidden="true" className="w-5 h-5 flex-shrink-0 text-[#efbf04]" />
            {EMAIL}
          </a>
        </div>
      </section>

      {/* Application form */}
      <section id="apply" className="bg-gray-50 py-14 px-4">
        <form onSubmit={handleSubmit} noValidate className="max-w-[560px] mx-auto space-y-3">
          <h2 className="font-bold text-2xl sm:text-3xl text-gray-900 text-center">{c.formTitle}</h2>
          <p className="text-center text-sm text-gray-500 pb-1">{c.formText}</p>

          <div className="grid gap-3 sm:grid-cols-2 pb-3">
            {ROLES.map(r => (
              <button
                key={r}
                type="button"
                aria-pressed={role === r}
                onClick={() => chooseRole(r)}
                className={`text-left rounded-2xl border-2 px-4 py-3 transition-all ${role === r ? 'border-[#efbf04] bg-[#efbf04]/15' : 'border-gray-200 bg-white hover:border-[#efbf04]'}`}
              >
                <span className="block font-bold text-gray-900">{c.roles[r][0]}</span>
                <span className="block text-sm text-gray-600">{c.roles[r][1]}</span>
              </button>
            ))}
          </div>

          {role && (
            <>
              {field('name', 'text', 80, 'name')}
              {field('email', 'email', 120, 'email')}
              {field('phone', 'tel', 20, 'tel')}
              {field('city', 'text', 80, 'address-level2')}

              {role === 'akare' ? (
                <>
                  {field('company', 'text', 120, 'organization')}
                  {field('orgNumber', 'text', 20)}
                  {check('permit')}
                  {field('vehicleCount', 'number')}
                  {field('vehicle', 'text', 120)}
                  <label className="block">
                    <span className="block text-sm font-medium text-gray-700 mb-1">{c.fuel}</span>
                    <select name="fuel" value={form.fuel} onChange={set('fuel')} className={inputClass}>
                      <option value="">{c.choose}</option>
                      {c.fuels.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </label>
                </>
              ) : (
                <>
                  {check('license')}
                  {check('regionCert')}
                  {check('cpr')}
                </>
              )}

              {field('experience', 'text', 200)}
              {field('hours', 'text', 200)}
              {field('startDate', 'date')}

              {role === 'forare' && (
                <label className="block">
                  <span className="block text-sm font-medium text-gray-700 mb-1">{c.cv}</span>
                  <input
                    key={fileKey}
                    type="file"
                    name="cv"
                    accept=".pdf,.doc,.docx"
                    onChange={e => { setCv(e.target.files?.[0] ?? null); touched(); }}
                    className={`${inputClass} file:mr-3 file:rounded-full file:border-0 file:bg-black file:text-white file:px-4 file:py-1.5 file:text-sm file:font-bold`}
                  />
                </label>
              )}

              <label className="block">
                <span className="block text-sm font-medium text-gray-700 mb-1">{c.message}</span>
                <textarea name="message" rows={4} maxLength={2000} value={form.message} onChange={set('message')} className={inputClass} />
              </label>

              {/* Spam trap: off screen, so only bots fill it in */}
              <input
                name="faxNumber"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={form.faxNumber}
                onChange={set('faxNumber')}
                className="absolute -left-[9999px] h-0 w-0"
              />

              {state !== 'idle' && state !== 'sending' && (
                <p role="status" className={`rounded-xl px-4 py-3 text-sm font-medium border ${state === 'sent' || state === 'confirmed' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                  {c[state]}
                </p>
              )}

              <button type="submit" disabled={state === 'sending'} className="w-full bg-black text-white h-[48px] rounded-xl font-bold hover:bg-gray-800 disabled:opacity-60 transition-all">
                {state === 'sending' ? c.sending : c.send}
              </button>
            </>
          )}
        </form>
      </section>

      <footer className="border-t-[5px] border-black bg-[#efbf04] text-black text-sm text-center py-8 px-4">
        <p className="font-bold">Nordic Uppsala Taxi</p>
        <p>Strandbodkilen 1, 753 24 Uppsala · {PHONE}</p>
      </footer>
    </div>
  );
}
