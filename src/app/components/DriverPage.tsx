import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useLang } from '../../context/LanguageContext';
import { api } from '../../utils/api';
import heroImage from '../../assets/background.png';
import logo from 'figma:asset/5ebefb298d45f77f13c9f3c3d21fc45a4fcd64f7.png';

const PHONE = '018 800 50 50';
const EMAIL = 'bokning@nordicuppsalataxi.se';

const COPY = {
  sv: {
    back: '← Till startsidan',
    tag: 'Åkare · Uppsala med omnejd',
    title: 'Bli åkare hos Nordic Uppsala Taxi',
    lead: 'Driver du taxiföretag, eller vill du starta ett? Anslut din bil till oss och kör med en lokal beställningscentral som är öppen dygnet runt.',
    apply: 'Skicka ansökan',
    scroll: 'Läs mer',
    aboutTitle: 'Om uppdraget',
    aboutText: 'Vi söker åkare som vill bygga något långsiktigt tillsammans med oss. Du äger och driver ditt företag, vi förmedlar körningar och står för ett starkt lokalt varumärke. Som ansluten bil kan du bland annat köra:',
    jobs: ['Flygtaxi Uppsala – Arlanda', 'Företagskunder', 'Privatkunder', 'Förbokade resor', 'Övriga taxiuppdrag'],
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
    places: ['Uppsala', 'Arlanda', 'Knivsta', 'Enköping'],
    contactTitle: 'Frågor om att bli åkare?',
    contactText: 'Ring eller mejla oss så berättar vi mer.',
    formTitle: 'Intresseanmälan',
    formText: 'Berätta kort om dig själv, ditt företag och vilken bil du har eller planerar att köra.',
    name: 'Namn *',
    email: 'E-post *',
    phone: 'Telefon *',
    company: 'Företag',
    vehicle: 'Fordon',
    message: 'Meddelande',
    send: 'Skicka ansökan',
    sending: 'Skickar...',
    sent: 'Tack! Vi har tagit emot din ansökan och hör av oss.',
    confirmed: 'Tack! Vi har tagit emot din ansökan och skickat en bekräftelse till din e-post.',
    missing: 'Fyll i namn, en giltig e-post och telefonnummer.',
    failed: `Det gick inte att skicka. Försök igen eller mejla oss på ${EMAIL}.`,
  },
  en: {
    back: '← Back to home',
    tag: 'Taxi owners · Uppsala and surroundings',
    title: 'Drive with Nordic Uppsala Taxi',
    lead: 'Do you run a taxi company, or want to start one? Connect your car to us and drive with a local dispatch center that is open around the clock.',
    apply: 'Apply now',
    scroll: 'Read more',
    aboutTitle: 'About the role',
    aboutText: 'We are looking for taxi owners who want to build something long-term with us. You own and run your company; we provide the bookings and a strong local brand. A connected car can take, among others:',
    jobs: ['Airport trips Uppsala – Arlanda', 'Business customers', 'Private customers', 'Pre-booked rides', 'Other taxi jobs'],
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
    places: ['Uppsala', 'Arlanda', 'Knivsta', 'Enköping'],
    contactTitle: 'Questions about joining?',
    contactText: 'Call or email us and we will tell you more.',
    formTitle: 'Application',
    formText: 'Tell us briefly about yourself, your company and the car you have or plan to drive.',
    name: 'Name *',
    email: 'Email *',
    phone: 'Phone *',
    company: 'Company',
    vehicle: 'Vehicle',
    message: 'Message',
    send: 'Send application',
    sending: 'Sending...',
    sent: 'Thank you! We have received your application and will be in touch.',
    confirmed: 'Thank you! We have received your application and emailed you a confirmation.',
    missing: 'Fill in your name, a valid email and a phone number.',
    failed: `Could not send. Try again or email us at ${EMAIL}.`,
  },
} as const;

const EMPTY = { name: '', email: '', phone: '', company: '', vehicle: '', message: '', faxNumber: '' };

const inputClass = 'w-full border border-gray-200 bg-white rounded-xl px-3.5 py-3 text-sm outline-none focus:border-[#efbf04] focus:ring-1 focus:ring-[#efbf04]/30 transition-all';

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

export default function DriverPage() {
  const { lang, toggleLang } = useLang();
  const c = COPY[lang];
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'confirmed' | 'missing' | 'failed'>('idle');

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const set = (field: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [field]: e.target.value });
    if (state !== 'sending') setState('idle');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setState('missing');
      return;
    }
    setState('sending');
    try {
      const { confirmationSent } = await api.sendApplication(form);
      setForm(EMPTY);
      setState(confirmationSent ? 'confirmed' : 'sent');
    } catch {
      setState('failed');
    }
  };

  const applyButton = (
    <button onClick={() => scrollToId('apply')} className="bg-[#efbf04] hover:bg-[#d9ab03] text-black font-bold rounded-full px-9 py-3.5 shadow-lg transition-all active:scale-95">
      {c.apply}
    </button>
  );

  return (
    <div className="bg-white min-h-screen font-['Rubik',sans-serif] text-gray-700">

      {/* Hero */}
      <header className="relative min-h-screen flex flex-col">
        <img alt="" src={heroImage} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/60" />

        <div className="relative flex items-center justify-between px-4 sm:px-8 py-4">
          <Link to="/" className="text-sm font-bold text-white hover:text-[#efbf04]">{c.back}</Link>
          <Link to="/" className="hidden sm:block">
            <img alt="Nordic Uppsala Taxi" src={logo} className="h-[80px] w-[80px] object-contain brightness-0 invert" />
          </Link>
          <button onClick={toggleLang} className="text-sm font-bold text-white border border-white/30 rounded-full px-3 py-1.5 hover:border-[#efbf04]">
            {lang === 'sv' ? 'EN' : 'SV'}
          </button>
        </div>

        <div className="relative flex-1 flex flex-col items-center justify-center text-center px-4 pb-20">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-white/90 mb-5">{c.tag}</p>
          <h1 className="font-bold text-4xl sm:text-5xl lg:text-6xl text-white leading-tight max-w-[760px] mb-6">{c.title}</h1>
          <p className="text-lg sm:text-xl text-white/90 leading-relaxed max-w-[640px] mb-9">{c.lead}</p>
          {applyButton}
        </div>

        <button onClick={() => scrollToId('about-role')} aria-label={c.scroll} className="absolute bottom-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full border-2 border-white text-white text-xl hover:bg-white/10">
          ↓
        </button>
      </header>

      {/* Description */}
      <main className="max-w-[760px] mx-auto px-4 sm:px-8 py-14 space-y-12">
        <section id="about-role">
          <h2 className="font-bold text-2xl sm:text-3xl text-gray-900 mb-4">{c.aboutTitle}</h2>
          <p className="leading-relaxed mb-4">{c.aboutText}</p>
          <ul className="list-disc ml-5 space-y-1.5 mb-4">{c.jobs.map(j => <li key={j}>{j}</li>)}</ul>
          <p className="leading-relaxed">{c.schedule}</p>
        </section>

        <section>
          <h2 className="font-bold text-xl text-gray-900 mb-3">{c.carsTitle}</h2>
          <p className="leading-relaxed mb-4">{c.carsText}</p>
          <ul className="list-disc ml-5 space-y-1.5 mb-4">{c.cars.map(car => <li key={car}>{car}</li>)}</ul>
          <p className="text-sm text-gray-500">{c.carsNote}</p>
        </section>

        <section>
          <h2 className="font-bold text-xl text-gray-900 mb-3">{c.whoTitle}</h2>
          <ul className="list-disc ml-5 space-y-1.5">{c.who.map(w => <li key={w}>{w}</li>)}</ul>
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

      {/* Process */}
      <section className="max-w-[760px] mx-auto px-4 sm:px-8 py-14">
        <h2 className="font-bold text-2xl sm:text-3xl text-gray-900 mb-6 text-center">{c.stepsTitle}</h2>
        <ol className="space-y-3">
          {c.steps.map((step, i) => (
            <li key={step} className="flex items-center gap-4 bg-gray-50 border border-gray-100 rounded-2xl p-4">
              <span className="w-9 h-9 flex-shrink-0 rounded-full bg-[#efbf04] text-black font-bold flex items-center justify-center">{i + 1}</span>
              <span className="font-semibold text-gray-900">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Locations & contact */}
      <section className="max-w-[760px] mx-auto px-4 sm:px-8 pb-14 grid sm:grid-cols-2 gap-10">
        <div>
          <h2 className="font-bold text-xl text-gray-900 mb-3">{c.placesTitle}</h2>
          <div className="flex flex-wrap gap-2">
            {c.places.map(p => <span key={p} className="border border-gray-200 rounded-full px-4 py-1.5 text-sm font-medium">{p}</span>)}
          </div>
        </div>
        <div>
          <h2 className="font-bold text-xl text-gray-900 mb-3">{c.contactTitle}</h2>
          <p className="mb-2">{c.contactText}</p>
          <p><a href="tel:0188005050" className="font-bold text-gray-900 hover:underline">{PHONE}</a></p>
          <p><a href={`mailto:${EMAIL}`} className="text-gray-900 hover:underline break-all">{EMAIL}</a></p>
        </div>
      </section>

      {/* Application form */}
      <section id="apply" className="bg-gray-50 py-14 px-4">
        <form onSubmit={handleSubmit} noValidate className="max-w-[520px] mx-auto space-y-3">
          <h2 className="font-bold text-2xl sm:text-3xl text-gray-900 text-center">{c.formTitle}</h2>
          <p className="text-center text-sm text-gray-500 pb-3">{c.formText}</p>

          {([
            ['name', 'text', 'name', 80],
            ['email', 'email', 'email', 120],
            ['phone', 'tel', 'tel', 20],
            ['company', 'text', 'organization', 120],
            ['vehicle', 'text', 'off', 120],
          ] as const).map(([field, type, autoComplete, maxLength]) => (
            <input
              key={field}
              name={field}
              type={type}
              autoComplete={autoComplete}
              maxLength={maxLength}
              aria-label={c[field]}
              placeholder={c[field]}
              value={form[field]}
              onChange={set(field)}
              className={inputClass}
            />
          ))}
          <textarea
            name="message"
            rows={4}
            maxLength={2000}
            aria-label={c.message}
            placeholder={c.message}
            value={form.message}
            onChange={set('message')}
            className={inputClass}
          />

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
        </form>
      </section>

      <footer className="border-t-[5px] border-black bg-[#efbf04] text-black text-sm text-center py-8 px-4">
        <p className="font-bold">Nordic Uppsala Taxi</p>
        <p>Strandbodkilen 1, 753 24 Uppsala · {PHONE}</p>
      </footer>
    </div>
  );
}
