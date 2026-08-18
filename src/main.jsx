import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const EVENTS = [
  { id: 1, title: 'Parttyyy', type: 'PRIVATE PARTY', category: 'Dinner Event', host: '@bhanuhu', date: '02/09/26', time: '2:11 PM', place: "Hamza's Naadan Grill — Family Restaurants Kochi", city: 'Kochi', color: 'orange', emoji: '🍽️', image: '/events/dinner.jpg' },
  { id: 2, title: 'Party jam', type: 'PRIVATE PARTY', category: 'Music Jam', host: '@jatinraja', date: '03/09/26', time: '9:24 PM', place: 'Smooqah Prime Hookah Lounge, Seethys Tower, Seaport', city: 'Kochi', color: 'purple', emoji: '🎸', image: '/events/music.jpg' },
  { id: 3, title: 'Neon Rooftop', type: 'SOCIAL NIGHT', category: 'Rooftop Party', host: '@mika.vibe', date: '05/09/26', time: '8:30 PM', place: 'Skyline Rooftop, MG Road', city: 'Kochi', color: 'pink', emoji: '✨', image: '/events/rooftop.jpg' },
  { id: 4, title: 'Sunday Brunch', type: 'OPEN HANGOUT', category: 'Brunch', host: '@nishant', date: '06/09/26', time: '11:00 AM', place: 'Garden Social, Fort Kochi', city: 'Kochi', color: 'green', emoji: '🥂', image: '/events/brunch.jpg' },
  { id: 5, title: 'Late Night Laughs', type: 'OPEN EVENT', category: 'Comedy Night', host: '@riahere', date: '07/09/26', time: '7:45 PM', place: 'The Comedy Room, Panampilly Nagar', city: 'Kochi', color: 'blue', emoji: '😂', image: '/events/comedy.jpg' }
];

const defaultUser = { fullName: '', username: '', email: '', pronouns: '', dob: '', invite: '', completed: false };

function loadUser() {
  try { return JSON.parse(localStorage.getItem('vibe_user')) || defaultUser; } catch { return defaultUser; }
}
function loadJoined() {
  try { return JSON.parse(localStorage.getItem('vibe_joined')) || []; } catch { return []; }
}
function saveUser(user) { localStorage.setItem('vibe_user', JSON.stringify(user)); }
function saveJoined(ids) { localStorage.setItem('vibe_joined', JSON.stringify(ids)); }

function App() {
  const [user, setUser] = useState(loadUser);
  const [joined, setJoined] = useState(loadJoined);
  const [view, setView] = useState('home');
  const [showTerms, setShowTerms] = useState(!user.completed);
  const [showAccount, setShowAccount] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [toast, setToast] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const joinedEvents = useMemo(() => EVENTS.filter(e => joined.includes(e.id)), [joined]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const acceptTerms = () => setShowTerms(false);
  const handleJoin = (event) => {
    if (!user.completed) { setSelectedEvent(event); setShowAccount(true); return; }
    if (!joined.includes(event.id)) {
      const next = [...joined, event.id]; setJoined(next); saveJoined(next);
      setToast(`You're in! ${event.title} was added to My Events.`);
    } else setToast('You already joined this event.');
  };
  const finishSignup = (data) => {
    const next = { ...user, ...data, completed: true };
    setUser(next); saveUser(next); setShowTerms(false); setShowAccount(false); setView('home');
    setToast(`Welcome, ${next.username}! Your vibe is ready.`);
    if (selectedEvent && !joined.includes(selectedEvent.id)) {
      const ids = [...joined, selectedEvent.id]; setJoined(ids); saveJoined(ids);
      setToast(`${selectedEvent.title} joined — welcome, ${next.username}!`);
    }
    setSelectedEvent(null);
  };
  const logout = () => { setUser(defaultUser); saveUser(defaultUser); setJoined([]); saveJoined([]); setShowProfile(false); setView('home'); setShowTerms(true); };

  return <div className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={() => setView('home')} aria-label="Vibe home"><span>E</span><i>•</i></button>
      <nav className={mobileMenu ? 'nav open' : 'nav'}>
        <button className={view === 'home' ? 'active' : ''} onClick={() => {setView('home');setMobileMenu(false)}}>Discover</button>
        <button className={view === 'events' ? 'active' : ''} onClick={() => {setView('events');setMobileMenu(false)}}>My Events <b>{joined.length}</b></button>
        <button onClick={() => {setShowProfile(true);setMobileMenu(false)}}>Profile</button>
      </nav>
      <div className="header-actions">
        <span className="club-pill">VIP <strong>{user.completed ? 0 : '—'}</strong></span>
        <button className="icon-btn" onClick={() => setToast('No new notifications')} aria-label="Notifications">♧</button>
        <button className="icon-btn" onClick={() => setShowProfile(true)} aria-label="Profile">◌</button>
        <button className="hamburger" onClick={() => setMobileMenu(v => !v)}>☰</button>
      </div>
    </header>

    {view === 'home' && <Home user={user} joined={joined} onJoin={handleJoin} onViewEvents={() => setView('events')} />}
    {view === 'events' && <MyEvents events={joinedEvents} onJoin={handleJoin} onExplore={() => setView('home')} />}

    {showTerms && <TermsModal onAccept={acceptTerms} />}
    {showAccount && <AccountModal onClose={() => {setShowAccount(false);setSelectedEvent(null)}} onStart={() => {setShowAccount(false);setShowProfile(true);setView('signup')}} />}
    {view === 'signup' && <SignupWizard onComplete={finishSignup} onCancel={() => {setView('home');setShowProfile(false)}} initial={user} />}
    {showProfile && view !== 'signup' && <ProfileModal user={user} joined={joinedEvents} onClose={() => setShowProfile(false)} onSignup={() => {setShowProfile(false);setView('signup')}} onLogout={logout} />}
    {toast && <div className="toast">✓ <span>{toast}</span></div>}
  </div>;
}

function Home({ user, joined, onJoin, onViewEvents }) {
  return <main className="home-page">
    <section className="hero">
      <div className="hero-glow one"></div><div className="hero-glow two"></div>
      <div className="hero-copy">
        <p className="eyebrow">WELCOME TO THE VIBE</p>
        <h1>Find your people.<br/><em>Make the night</em> yours.</h1>
        <p className="hero-sub">Good energy, bold plans and zero awkward small talk. Discover parties, jams, dinners and spontaneous hangs near you.</p>
        <div className="hero-actions"><button className="primary" onClick={() => document.getElementById('events')?.scrollIntoView({behavior:'smooth'})}>Explore events <span>↗</span></button><button className="ghost" onClick={onViewEvents}>My events <span>→</span></button></div>
        <div className="hero-stats"><div><b>2.4k+</b><span>Vibes this month</span></div><div><b>180+</b><span>Events nearby</span></div><div><b>4.9/5</b><span>Good-time rating</span></div></div>
      </div>
      <div className="hero-art"><div className="orbit orbit-a"></div><div className="orbit orbit-b"></div><div className="hero-card main"><span>TONIGHT</span><strong>Good plans<br/>start here.</strong><small>🎉  48 people are vibing</small></div><div className="floating-card f1">✨ <b>+30 HVTs</b><small>Host a vibe</small></div><div className="floating-card f2">🎸 <b>Music Jam</b><small>9:24 PM · Kochi</small></div></div>
    </section>

    <section className="club-strip"><div><span className="coin">◈</span><div><b>{user.completed ? `Welcome, ${user.fullName || '@' + user.username}` : 'Your club is waiting'}</b><small>{user.completed ? `@${user.username} · Silver Club Member · 20 HVTs to Golden Club` : 'Create your free account and start earning HVTs'}</small></div></div><button onClick={() => document.getElementById('events')?.scrollIntoView({behavior:'smooth'})}>{user.completed ? 'Find a vibe' : 'Get started'} <span>→</span></button></section>

    <section id="events" className="events-section">
      <div className="section-head"><div><p className="eyebrow">DISCOVER YOUR NEXT</p><h2>Events that feel <em>like you.</em></h2></div><div className="scroll-hint">← drag / scroll →</div></div>
      <div className="event-track">{EVENTS.map(event => <EventCard key={event.id} event={event} joined={joined.includes(event.id)} onJoin={() => onJoin(event)} />)}</div>
    </section>

    <section className="feature-grid"><div className="feature-card tall"><span>01</span><h3>Join freely.<br/><em>Vibe honestly.</em></h3><p>No pressure, no weird gatekeeping. Show up as yourself and meet people who are into the same things.</p><div className="feature-blob">✦</div></div><div className="feature-card"><span>02</span><h3>Earn HVTs.</h3><p>Collect honorary vibe tokens for joining, hosting and being a good human.</p><strong>160 HVTs</strong></div><div className="feature-card dark"><span>03</span><h3>Your people,<br/>your city.</h3><p>See where the good energy is happening around Kochi and beyond.</p><button className="mini-btn">Explore map ↗</button></div></section>
    <footer><span>VIBE © 2026</span><span>Keep it fun. Keep it safe. Keep it respectful.</span><span>Terms · Privacy · Community</span></footer>
  </main>;
}

function EventCard({ event, joined, onJoin }) {
  return <article className="event-card">
    <div className="event-image" style={{backgroundImage:`linear-gradient(180deg,rgba(5,5,8,.02) 25%,rgba(5,5,8,.72) 100%), url(${event.image})`}}><div className="image-noise"></div><span className="event-badge">{event.emoji} {event.category}</span><button className="heart" aria-label="Save event">♡</button><div className="image-title"><small>{event.type}</small><h3>{event.title}</h3></div></div>
    <div className="event-body"><div className="host-row"><span>{event.host}</span><span className="gem">◇</span></div><div className="event-meta"><div><small>TIME</small><b>{event.time}</b></div><div><small>DATE</small><b>{event.date}</b></div></div><div className="location"><span>⌖</span><p>{event.place}<small>{event.city}</small></p></div><button className={joined ? 'join-btn joined' : 'join-btn'} onClick={onJoin}>{joined ? '✓ JOINED' : 'JOIN EVENT'} <span>→</span></button></div>
  </article>;
}

function MyEvents({ events, onExplore }) { return <main className="simple-page"><div className="page-heading"><p className="eyebrow">YOUR VIBE CALENDAR</p><h1>My <em>Events</em></h1><p>Everything you joined, all in one place.</p></div>{events.length ? <div className="my-events-grid">{events.map(e => <EventCard key={e.id} event={e} joined={true} onJoin={() => {}} />)}</div> : <div className="empty-state"><div>✦</div><h2>No plans yet.</h2><p>Find something that feels right and hit join.</p><button className="primary" onClick={onExplore}>Discover events →</button></div>}</main> }

function TermsModal({ onAccept }) { return <div className="fullscreen terms-screen"><div className="terms-bg-orb terms-orb-one"></div><div className="terms-bg-orb terms-orb-two"></div><div className="terms-top"><button className="terms-logo" onClick={onAccept} aria-label="Vibe">E<i>•</i></button><span className="terms-step">WELCOME · 01</span></div><div className="terms-layout"><div className="terms-intro"><p className="eyebrow">BEFORE WE GET STARTED</p><h1>Let’s keep the <em>vibe</em> good.</h1><p className="terms-lead">A few simple rules make every party, dinner and music night better for everyone.</p><div className="terms-pills"><span>✦ Be kind</span><span>✦ Stay safe</span><span>✦ Have fun</span></div></div><div className="terms-card"><div className="terms-card-head"><span className="terms-icon">✦</span><div><small>COMMUNITY GUIDELINES</small><strong>Fun first. Respect always.</strong></div></div><div className="terms-copy"><p>BY USING THIS APP, YOU AGREE TO KEEP THINGS <em>FUN, SAFE, AND RESPECTFUL</em> — AND TO OUR TERMS AND CONDITIONS.</p><p>POLITENESS IS A MUST. TREAT OTHERS HOW YOU’D WANT TO BE TREATED. EVERYONE HERE IS LOOKING FOR A GOOD TIME, SO BRING YOUR BEST VIBE AND EXPECT THE SAME FROM OTHERS.</p><p>LET’S PARTY RESPONSIBLY AND MAKE EVERY EXPERIENCE A <em>GREAT ONE.</em></p></div><div className="terms-check"><span>✓</span><p>I understand and agree to the Terms &amp; Conditions.</p></div></div></div><div className="terms-bottom"><span>By continuing, you accept our <b>Terms and Conditions</b> and agree to keep the community welcoming.</span><button className="primary wide" onClick={onAccept}>ACCEPT &amp; ENTER <span>→</span></button></div></div> }

function AccountModal({ onClose, onStart }) { return <div className="overlay"><div className="bottom-sheet"><button className="close" onClick={onClose}>×</button><div className="sheet-handle"></div><p className="eyebrow">A LITTLE ADMIN, A LOT OF FUN</p><h2>YOU NEED AN <em>ACCOUNT</em></h2><p>Create an account to join events, earn HVTs, and party with extroverts near you — all for free!</p><button className="primary wide" onClick={onStart}>GET STARTED</button><button className="outline wide" onClick={onClose}>MAYBE LATER</button></div></div> }

function SignupWizard({ onComplete, onCancel, initial }) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState(initial || defaultUser);
  const [otp, setOtp] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [resend, setResend] = useState(30);

  useEffect(() => {
    if (step !== 2 || resend <= 0) return;
    const timer = setInterval(() => setResend(v => Math.max(0, v - 1)), 1000);
    return () => clearInterval(timer);
  }, [step, resend]);

  const update = (key, value) => {
    setData(d => ({...d, [key]: value}));
    setErrors(e => ({...e, [key]: ''}));
  };

  const validate = () => {
    const e = {};
    if (step === 1) {
      if (!/^\S+@\S+\.\S+$/.test(data.email)) e.email = 'Enter a valid email address.';
    }
    if (step === 2) {
      if (!/^\d{6}$/.test(otp)) e.otp = 'Enter the 6-digit verification code.';
      else if (otp !== '123456') e.otp = 'That code is incorrect. Try 123456 for this demo.';
    }
    if (step === 3) {
      if (!data.fullName.trim()) e.fullName = 'Tell us your name.';
      else if (data.fullName.trim().length < 2) e.fullName = 'Use at least 2 characters.';
      if (!data.username.trim()) e.username = 'Choose a username.';
      else if (data.username.length < 3) e.username = 'Use at least 3 characters.';
      if (!data.pronouns.trim()) e.pronouns = 'Choose your pronouns or select “Prefer not to say”.';
    }
    if (step === 4) {
      if (!data.dob) e.dob = 'Date of birth is required.';
      else { const age = getAge(data.dob); if (age < 18) e.dob = 'You must be 18 or older to join.'; }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validate()) return;
    if (step === 1) {
      setLoading(true);
      setTimeout(() => { setLoading(false); setOtpSent(true); setOtp(''); setResend(30); setStep(2); }, 700);
      return;
    }
    if (step < 4) { setStep(s => s + 1); return; }
    setLoading(true);
    setTimeout(() => onComplete(data), 850);
  };

  const choosePronoun = (value) => update('pronouns', value);
  const resendOtp = () => {
    if (resend > 0) return;
    setResend(30);
    setToastFallback();
  };
  const setToastFallback = () => setErrors(e => ({...e, otp: 'A new demo code was sent. Use 123456.'}));

  const currentError = step === 1 ? errors.email : step === 2 ? errors.otp : step === 3 ? (errors.fullName || errors.username || errors.pronouns) : errors.dob;

  return <div className="fullscreen signup-screen">
    <div className="wizard-top">
      <button className="wizard-logo" onClick={onCancel}>E<i>•</i></button>
      <span>GETTING READY</span>
      <div className="progress"><i style={{width:`${step*25}%`}}></i></div>
    </div>

    <div className="wizard-content">
      <p className="step-count">STEP {step} OF 4</p>

      {step === 1 && <>
        <h1>Enter your <em>email</em></h1>
        <label>EMAIL</label>
        <input autoFocus value={data.email} onChange={e=>update('email',e.target.value)} placeholder="you@example.com" type="email" />
        <p className="helper">We'll send a one-time verification code to keep your account secure.</p>
      </>}

      {step === 2 && <>
        <h1>Verify your <em>email</em></h1>
        <p className="otp-address">Code sent to <strong>{data.email}</strong></p>
        <label>6-DIGIT CODE</label>
        <input autoFocus inputMode="numeric" maxLength="6" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,'').slice(0,6))} placeholder="123456" />
        <div className="demo-code"><span>DEMO MODE</span><b>Use 123456</b></div>
        <p className="helper">Didn't receive it? <button className="text-btn" onClick={resendOtp} disabled={resend > 0}>{resend > 0 ? `Resend in ${resend}s` : 'Resend code'}</button></p>
      </>}

      {step === 3 && <>
        <h1>Make your profile feel <em>like you.</em></h1>
        <label>YOUR NAME</label>
        <input autoFocus value={data.fullName} onChange={e=>update('fullName',e.target.value.slice(0,40))} placeholder="Anjani" maxLength="40" />
        <label className="optional compact-label">USERNAME</label>
        <input value={data.username} onChange={e=>update('username',e.target.value.replace(/\s/g,'').slice(0,24))} placeholder="anjuzzzzz" maxLength="24" />
        <label className="optional compact-label">PRONOUNS</label>
        <div className="pronoun-grid">
          {['she / her','he / him','they / them','she / they','he / they','Prefer not to say'].map(option => <button key={option} type="button" className={data.pronouns===option ? 'pronoun-chip selected' : 'pronoun-chip'} onClick={()=>choosePronoun(option)}>{option}</button>)}
        </div>
        <p className="helper">Your name appears on your profile and your joined events. You can choose the pronouns that feel right for you.</p>
      </>}

      {step === 4 && <>
        <h1>How many years have you been <em>partying?</em></h1>
        <label>DATE OF BIRTH</label>
        <input autoFocus type="date" value={data.dob} onChange={e=>update('dob',e.target.value)} />
        <label className="optional">INVITE CODE (OPTIONAL)</label>
        <input value={data.invite} onChange={e=>update('invite',e.target.value.toUpperCase())} placeholder="VIBE2026" />
        <p className="helper">Enter invite code and get up to +30 HVTs!</p>
      </>}

      {currentError && <div className="field-error">! {currentError}</div>}
    </div>

    <div className="wizard-bottom">
      <button className="primary wide" disabled={loading} onClick={next}>{loading ? (step === 1 ? 'SENDING…' : step === 4 ? 'CREATING…' : 'VERIFYING…') : step === 4 ? 'SIGN UP' : 'NEXT'} <span>→</span></button>
      <button className="outline wide" onClick={()=>step>1?setStep(s=>s-1):onCancel}>BACK</button>
    </div>
  </div>
}
function getAge(dob){const b=new Date(dob); const now=new Date(); let age=now.getFullYear()-b.getFullYear(); const m=now.getMonth()-b.getMonth(); if(m<0||(m===0&&now.getDate()<b.getDate()))age--; return age;}

function ProfileModal({user,joined,onClose,onSignup,onLogout}) { return <div className="overlay"><div className="profile-modal"><button className="close" onClick={onClose}>×</button><div className="profile-cover"><span>YOUR VIBE</span></div><div className="avatar">{user.username ? user.username[0].toUpperCase() : 'E'}</div><h2>{user.fullName || (user.username ? `@${user.username}` : 'Guest')}</h2><p>{user.username ? `@${user.username} · ${user.pronouns || 'Pronouns not set'}` : (user.email || 'Create your account to unlock your profile.')}</p>{user.completed?<><div className="profile-stat"><b>SILVER CLUB MEMBER</b><span>◈</span></div><div className="profile-actions"><div><strong>{joined.length}</strong><small>Events joined</small></div><div><strong>160</strong><small>HVTs</small></div><div><strong>4.9</strong><small>Vibe score</small></div></div><button className="outline wide" onClick={onLogout}>LOG OUT</button></>:<button className="primary wide" onClick={onSignup}>CREATE ACCOUNT</button>}</div></div> }

createRoot(document.getElementById('root')).render(<App />);
