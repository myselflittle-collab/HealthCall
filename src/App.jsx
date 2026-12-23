import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Calendar, CalendarDays, Check, ChevronDown, Clock, IndianRupee, Lock, MapPin, Phone, Search, ShieldCheck, Stethoscope, Video, Bell, CalendarPlus, ListChecks } from 'lucide-react'
import { art, DAYS, DOCTORS, FAQ, SPECIALTIES } from './data.js'
import { scrollToEl } from './motion.js'
import { initScenes } from './fx/scenes.js'
import CareThread from './fx/CareThread.jsx'
import CareWindow from './fx/CareWindow.jsx'
import InkPointer from './fx/InkPointer.jsx'
import Footer from './fx/Footer.jsx'

function Logo() {
  return (
    <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 35C9 27 4 21 4 14.5 4 9 8 5 13 5c3 0 5.6 1.6 7 4 1.4-2.4 4-4 7-4 5 0 9 4 9 9.5C36 21 31 27 20 35z" fill="none" stroke="#0E8C83" strokeWidth="3" strokeLinejoin="round" />
      <path d="M20 13v12M14 19h12" stroke="#0F2A33" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

// The Care Thread: one flowing teal line used in a few chosen places
function Thread({ className, d = 'M0 120 C 180 20, 320 220, 520 110 S 860 10, 1100 120' }) {
  return <svg className={'thread ' + (className || '')} viewBox="0 0 1100 240" preserveAspectRatio="none" aria-hidden="true"><path d={d} /></svg>
}

export default function App() {
  const [tab, setTab] = useState('doctor')
  const [query, setQuery] = useState('')
  const [suggest, setSuggest] = useState(false)
  const [spec, setSpec] = useState('all')
  const [mode, setMode] = useState('Clinic')
  const [docId, setDocId] = useState('ananya')
  const [picked, setPicked] = useState(false)   // has the visitor chosen a doctor themselves?
  const [day, setDay] = useState(0)
  const [slot, setSlot] = useState(null)
  const [step, setStep] = useState(1)
  const [conflict, setConflict] = useState(false)
  const [loading, setLoading] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const [announce, setAnnounce] = useState('')
  const panelRef = useRef(null)
  const rootRef = useRef(null)
  const windowP = useRef(0)
  useEffect(() => initScenes(rootRef.current, { windowP }), [])

  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 10)
    f(); window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])

  const doc = DOCTORS.find((d) => d.id === docId)
  const shownDocs = spec === 'all' ? DOCTORS : DOCTORS.filter((d) => d.specId === spec)
  const d0 = DAYS[day]
  const matches = query.trim().length ? [
    ...SPECIALTIES.filter((s) => s.name.toLowerCase().includes(query.toLowerCase())).map((s) => ({ type: 'Specialty', label: s.name, id: s.id })),
    ...DOCTORS.filter((d) => d.name.toLowerCase().includes(query.toLowerCase())).map((d) => ({ type: 'Doctor', label: d.name, id: d.id })),
  ].slice(0, 6) : []

  const goDoctors = () => scrollToEl(document.getElementById('doctors'), -96)
  const chooseDoctor = (id, focus = true) => {
    setPicked(true)
    setDocId(id); setSlot(null); setStep(1); setConflict(false)
    const d = DOCTORS.find((x) => x.id === id)
    if (!d.modes.includes(mode)) setMode(d.modes[0])
    setLoading(true); setTimeout(() => setLoading(false), 420)
    if (focus) setTimeout(() => panelRef.current?.querySelector('h3')?.focus(), 300)
  }
  const pickSlot = (s) => { setSlot(s); setConflict(false); setAnnounce(`${d0.full}, ${s} selected`) }
  const toReview = () => {
    // demo: the clinic's "taken" slot was booked by someone else a moment ago
    if (slot === doc.taken && !conflict) { setConflict(true); setSlot(null); setAnnounce('That time was just booked. Please choose another time.'); return }
    setStep(2); setAnnounce('Review your appointment')
  }
  const confirm = () => { setStep(3); setAnnounce('Your appointment is confirmed') }
  const pickFromSearch = (m) => {
    setSuggest(false); setQuery(m.label)
    if (m.type === 'Specialty') setSpec(m.id); else { setSpec('all'); chooseDoctor(m.id, false) }
    goDoctors()
  }

  return (
    <div className="page" ref={rootRef}>
      <CareThread />
      <InkPointer />
      <a className="skip" href="#doctors">Skip to doctors</a>
      <p className="sr" aria-live="polite">{announce}</p>

      <header className={'top' + (scrolled ? ' scrolled' : '')}>
        <div className="wrap top-in">
          <a href="#" className="brand"><Logo /><span>HealthCall</span></a>
          <nav className="nav" aria-label="Main"><a href="#doctors">Find doctors</a><a href="#specialties">Specialties</a><a href="#video">Video consult</a><a href="#faq">Help</a></nav>
          <div className="top-r">
            <span className="demo-pill">Portfolio demo · No real bookings</span>
            <a href="#" className="btn ghost sm">Log in</a>
            <a href="#doctors" className="btn sm">Book appointment</a>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="hero" data-thread="left" data-thread-offset="120">
        <div className="hero-art" aria-hidden="true" data-ink><img src={art('hero')} alt="" /></div>
                <div className="wrap hero-in">
          <p className="eyebrow r1">Healthcare, made more human</p>
          <h1 className="r2"><span className="ln"><span>The care you need,</span></span><span className="ln em"><span>closer than you think.</span></span></h1>
          <p className="lead r3">Find the right doctor, choose a time that works for you, and book a clinic visit or video consultation. All in one place.</p>
          <ul className="assure r3"><li><Check size={18} /> Clear consultation fees</li><li><Check size={18} /> Appointments on your terms</li></ul>
        </div>
        <div className="wrap search-wrap r4">
          <div className="search">
            <div className="tabs" role="tablist" aria-label="Search type">
              <button role="tab" aria-selected={tab === 'doctor'} className={tab === 'doctor' ? 'on' : ''} onClick={() => setTab('doctor')}><Search size={17} /> Find a doctor</button>
              <button role="tab" aria-selected={tab === 'video'} className={tab === 'video' ? 'on' : ''} onClick={() => { setTab('video'); setMode('Video') }}><Video size={17} /> Video consultation</button>
            </div>
            <form className="fields" onSubmit={(e) => { e.preventDefault(); goDoctors() }}>
              <label className="field grow">
                <span>Doctor or specialty</span>
                <div className="inp"><Stethoscope size={19} />
                  <input value={query} onChange={(e) => { setQuery(e.target.value); setSuggest(true) }} onFocus={() => setSuggest(true)} onBlur={() => setTimeout(() => setSuggest(false), 150)} placeholder="Search by name or specialty" aria-autocomplete="list" aria-expanded={suggest && matches.length > 0} />
                </div>
                {suggest && matches.length > 0 && (
                  <ul className="suggest" role="listbox">
                    {matches.map((m) => <li key={m.type + m.id} role="option" aria-selected="false"><button type="button" onMouseDown={() => pickFromSearch(m)}><small>{m.type}</small>{m.label}</button></li>)}
                  </ul>
                )}
              </label>
              <label className="field"><span>Location</span><div className="inp"><MapPin size={19} /><input defaultValue="Bhubaneswar" /></div></label>
              <label className="field"><span>When</span><div className="inp"><Calendar size={19} /><select defaultValue="any"><option value="any">Any day</option><option>Today</option><option>Tomorrow</option></select></div></label>
              <button className="btn big" type="submit">Search doctors <ArrowRight size={18} className="arr" /></button>
            </form>
            <div className="popular"><span>Popular searches</span>{['General physician', 'Dermatology', 'Paediatrics', 'Dentistry'].map((p) => <button key={p} onClick={() => pickFromSearch({ type: 'Specialty', label: p, id: SPECIALTIES.find((s) => s.name === p).id })}>{p}</button>)}</div>
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section className="wrap trust" data-thread="left" data-thread-offset="-10">
        {[[ShieldCheck, 'Doctor verification', 'Registration and credentials on doctor profiles.'], [Clock, 'Live availability', 'See appointment times before you book.'], [IndianRupee, 'Transparent fees', 'See your consultation cost upfront.'], [Lock, 'Privacy comes first', 'Control how your information is shared.']].map(([I, t, s]) => (
          <div key={t} className="trust-item"><I size={28} strokeWidth={1.75} /><div><b>{t}</b><span>{s}</span></div></div>
        ))}
      </section>

      {/* SPECIALTIES */}
      <section id="specialties" className="wrap specs-sec" data-thread="right" data-thread-offset="24">
        <div className="sec-head"><h2>What kind of care are you looking for?</h2><p>Explore specialties and find the right doctor for your needs.</p></div>
        <div className="specs">
          {SPECIALTIES.map((s, i) => (
            <button key={s.id} className={'spec' + (spec === s.id ? ' on' : '')} style={{ background: s.bg }} onClick={() => { setSpec(s.id); goDoctors() }}>
              <span className="spec-t"><b>{s.name}</b><small>{s.sub}</small><ArrowRight size={20} className="arr" /></span>
              {spec === s.id && <span className="spec-check" aria-hidden="true"><Check size={14} /></span>}
              <img src={s.img} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </section>

      {/* DOCTORS + BOOKING */}
      <section id="doctors" className="docs-sec" data-thread="left" data-thread-offset="20">
        <div className="wrap">
          <div className="docs-head">
            <div><h2>Meet your next doctor.</h2><p>Find available appointments in Bhubaneswar. <span className="tag">Fictional doctors · demo availability</span></p></div>
            <div className="filters">
              <div className="seg" role="group" aria-label="Consultation type">
                {['Clinic', 'Video'].map((m) => <button key={m} className={mode === m ? 'on' : ''} aria-pressed={mode === m} onClick={() => setMode(m)}>{m === 'Clinic' ? 'Clinic visit' : 'Video'}</button>)}
              </div>
              <label className="sel"><span className="sr">Specialty</span>
                <select value={spec} onChange={(e) => setSpec(e.target.value)}><option value="all">All specialties</option>{SPECIALTIES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
                <ChevronDown size={16} />
              </label>
            </div>
          </div>

          {shownDocs.length === 0 ? (
            <div className="empty">
              <img src={art('step-find')} alt="" />
              <div><h3>No demo doctors for this specialty yet.</h3><p>In a real service you would see every available doctor here. Try another specialty.</p><button className="btn ghost" onClick={() => setSpec('all')}>Show all doctors</button></div>
            </div>
          ) : (
            <div className="docs">
              {shownDocs.map((d, i) => {
                const can = d.modes.includes(mode)
                return (
                  <article key={d.id} className={'doc' + (d.id === docId ? (picked ? ' on' : ' suggested') : '')}>
                    {d.id === docId && !picked && <span className="sugg">Suggested match</span>}
                    <img className="portrait" src={d.img} alt={`Illustrated portrait of ${d.name}`} loading="lazy" />
                    <div className="doc-b">
                      <h3>{d.name}</h3>
                      <p className="doc-s">{d.spec} · {d.exp} years experience</p>
                      <p className="doc-q">{d.qual}</p>
                      <p className="doc-m"><MapPin size={15} /> {d.area}, Bhubaneswar · {d.modes.join(' & ')}</p>
                      <div className="fee">₹{d.fee}<small> consultation</small></div>
                    </div>
                    <p className="avail"><b>Next available:</b> Today · {d.slots[0]} · {d.modes[0] === 'Video' ? 'Video consult' : 'Clinic visit'}</p>
                    <div className="mini-slots"><small>More slots · demo</small><div>{d.slots.slice(0, 3).map((s) => <span key={s}>{s}</span>)}</div></div>
                    <button className={'btn ' + (d.id === docId && picked ? '' : 'ghost') + ' wide'} onClick={() => chooseDoctor(d.id)} aria-pressed={d.id === docId && picked}>
                      {d.id === docId && picked ? <><Check size={17} /> Selected</> : can ? 'Choose this doctor' : `Choose this doctor (${d.modes.join(' only')})`}
                    </button>
                  </article>
                )
              })}
            </div>
          )}

          {/* booking workspace */}
          <div className={'booking' + (picked ? ' picked' : ' unpicked')} ref={panelRef}>
            <div className="bk-empty" aria-hidden={picked}><CalendarDays size={48} strokeWidth={1.4} /><b>Choose a doctor to see available appointments.</b><span>Pick “Choose this doctor” on any card above — times, fees and the booking steps appear here.</span></div>
            <aside className="summary">
              <img src={doc.img} alt="" />
              <h3 tabIndex={-1}>Book your appointment</h3>
              <p className="sum-doc"><b>{doc.name}</b><br />{doc.spec} · {doc.area}</p>
              <dl>
                <div><dt>Visit</dt><dd>{mode === 'Video' ? 'Video consultation' : 'Clinic visit'}</dd></div>
                <div><dt>Date</dt><dd>{d0.full}</dd></div>
                <div><dt>Time</dt><dd>{slot || <em>Choose a time</em>}</dd></div>
                <div className="tot"><dt>Consultation fee</dt><dd>₹{doc.fee}</dd></div>
              </dl>
              <p className="proto">Interactive prototype · no real booking</p>
            </aside>
            <div className="steps-pane">
              <ol className="stepper" aria-label="Booking steps">
                {['Choose time', 'Review', 'Confirmed'].map((t, i) => <li key={t} className={step === i + 1 ? 'cur' : step > i + 1 ? 'done' : ''}><span>{step > i + 1 ? <Check size={14} /> : i + 1}</span>{t}</li>)}
              </ol>

              {step === 1 && (
                <div className="pane" key={'p1' + docId}>
                  <div className="seg big" role="group" aria-label="Consultation type">
                    {['Clinic', 'Video'].map((m) => <button key={m} disabled={!doc.modes.includes(m)} className={mode === m ? 'on' : ''} aria-pressed={mode === m} onClick={() => setMode(m)}>{m === 'Clinic' ? <><MapPin size={16} /> Clinic visit</> : <><Video size={16} /> Video consult</>}</button>)}
                  </div>
                  <p className="lbl">Choose a date · December 2026</p>
                  <div className="days">
                    {DAYS.map((x, i) => <button key={x.key} disabled={x.closed} className={'day' + (i === day ? ' on' : '')} aria-pressed={i === day} onClick={() => { setDay(i); setSlot(null) }} aria-label={x.full + (x.closed ? ', clinic closed' : '')}><small>{x.w}</small>{x.d}{x.closed && <em>Closed</em>}</button>)}
                  </div>
                  <p className="lbl">Available times</p>
                  {loading ? (
                    <div className="slots"><span className="skel" /><span className="skel" /><span className="skel" /><span className="skel" /></div>
                  ) : (
                    <div className="slots">
                      {doc.slots.map((s) => {
                        const gone = conflict && s === doc.taken
                        return <button key={s} disabled={gone} className={'slot' + (slot === s ? ' on' : '')} aria-pressed={slot === s} onClick={() => pickSlot(s)}>{slot === s && <Check size={15} />}{s}{gone && <em> · just booked</em>}</button>
                      })}
                    </div>
                  )}
                  {conflict && <p className="warn" role="alert">That time was booked by someone else a moment ago. Everything else is saved — please pick another time.</p>}
                  <div className="pane-foot"><span>{slot ? `${d0.w} ${d0.d} Dec · ${slot}` : 'Choose an available time to continue.'}</span><button className="btn" disabled={!slot} onClick={toReview}>Continue to review <ArrowRight size={17} className="arr" /></button></div>
                </div>
              )}

              {step === 2 && (
                <div className="pane" key="p2">
                  <h4>Check the details</h4>
                  <div className="review">
                    <div><small>Patient (sample)</small><b>Ritika Patnaik</b><span>+91 98•••• 4210</span></div>
                    <div><small>Appointment</small><b>{d0.full} · {slot}</b><span>{mode === 'Video' ? 'Video consultation' : `Clinic visit · ${doc.area}`}</span></div>
                    <div><small>Total payable at visit</small><b>₹{doc.fee}</b><span>Free cancellation up to 4 hours before</span></div>
                  </div>
                  <div className="pane-foot"><button className="btn ghost" onClick={() => setStep(1)}>Back</button><button className="btn" onClick={confirm}>Confirm booking <ArrowRight size={17} className="arr" /></button></div>
                </div>
              )}

              {step === 3 && (
                <div className="pane done-pane" key="p3">
                  <svg className="tick" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" /><path d="M8 70 C 30 40, 40 90, 50 78 L 84 44" /></svg>
                  <h4>You’re all set!</h4>
                  <p>Your appointment with <b>{doc.name}</b> is confirmed for <b>{d0.full} · {slot} IST</b>, {mode === 'Video' ? 'video consultation' : 'clinic visit'}, ₹{doc.fee}.</p>
                  <p className="ref">Booking reference HC-24{doc.id.slice(0, 2).toUpperCase()}-1130 · illustrative</p>
                  <div className="pane-foot"><button className="btn ghost" onClick={() => { setStep(1); setSlot(null) }}>Book another</button><a className="btn" href="#manage">View appointment details</a></div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* VIDEO */}
      <section id="video" className="video">
        <div className="wrap video-in">
          <div className="video-copy">
            <h2>Care that comes<br />to you.</h2>
            <p>Speak to a doctor from the comfort of your home. Choose an available appointment and join your consultation online.</p>
            <ul>{['Choose a convenient time.', 'Join from a phone or computer.', 'Access visit information in one place.'].map((t) => <li key={t}><Check size={18} />{t}</li>)}</ul>
            <button className="btn light" onClick={() => { setMode('Video'); setSpec('all'); goDoctors() }}>Find a video consultation <ArrowRight size={17} className="arr" /></button>
          </div>
          <div className="video-art" data-thread="frame" data-ink><CareWindow src={art('video')} alt="A woman on her sofa speaking with a doctor on a laptop video call" progress={windowP} /></div>
        </div>
      </section>

      {/* HOW */}
      <section id="how" className="wrap how" data-thread="right" data-thread-offset="30">
        <h2>From “I need a doctor”<br /><em>to “I’m booked.”</em></h2>
        <div className="how-row">
          <Thread className="how-thread" d="M40 120 C 220 10, 330 230, 550 120 S 880 10, 1060 120" />
          {[['step-find', 'Find your doctor', 'Search by specialty, city or doctor name.'], ['step-choose', 'Choose your time', 'Compare available appointments and fees.'], ['step-booked', 'You’re booked', 'Get your confirmation and appointment details.']].map(([img, t, s], i) => (
            <div key={t} className="how-step"><img src={art(img)} alt="" loading="lazy" /><h3>{t}</h3><p>{s}</p></div>
          ))}
        </div>
      </section>

      {/* PACKAGES */}
      <section id="packages" className="wrap pkgs" data-thread="left" data-thread-offset="24">
        <div className="sec-head"><h2>Make time for your health.</h2><p>Consultation packages designed around everyday healthcare needs.</p></div>
        <div className="pkg-row">
          {[['pkg-wellness', 'Everyday wellness', 'A general health consultation and a discussion of your health concerns.', 499, '#F5DED2'], ['pkg-continuity', 'Care continuity', 'An initial consultation and one scheduled follow-up.', 899, '#E3F3F1']].map(([img, t, s, p, bg], i) => (
            <article key={t} className="pkg" style={{ background: bg }}>
              <div><h3>{t}</h3><p>{s}</p><div className="pkg-p">₹{p}<small>Illustrative package price</small></div><a href="#faq" className="link">View inclusions <ArrowRight size={16} className="arr" /></a></div>
              <img src={art(img)} alt="" loading="lazy" />
            </article>
          ))}
        </div>
      </section>

      {/* STORIES */}
      <section className="wrap stories" data-thread="right" data-thread-offset="24">
        <div className="sec-head"><h2>Little moments of reassurance.</h2><p className="tag">Illustrative patient stories · portfolio demo</p></div>
        <div className="story-grid">
          <figure className="story big">
            <img src={art('face-swati')} alt="" loading="lazy" />
            <div><blockquote>“I could see the appointment time and the cost before booking. It made everything feel a little less stressful.”</blockquote><figcaption>Priya M. · Illustrative patient, Bhubaneswar</figcaption></div>
          </figure>
          <div className="story-col">
            <figure className="story"><img src={art('face-amit')} alt="" loading="lazy" /><div><blockquote>“Booking an appointment for my father was simple.”</blockquote><figcaption>Amit S. · Illustrative</figcaption></div></figure>
            <figure className="story"><img src={art('face-pallavi')} alt="" loading="lazy" /><div><blockquote>“I could choose a time without making several phone calls.”</blockquote><figcaption>Pallavi M. · Illustrative</figcaption></div></figure>
          </div>
        </div>
      </section>

      {/* REMINDERS */}
      <section id="manage" className="remind" data-thread="left" data-thread-offset="20">
        <div className="wrap remind-in">
          <div>
            <h2>One less thing to remember.</h2>
            <p>Stay on top of your appointments with helpful reminders and easy access to your booking details.</p>
            <ul className="feat">{[[Bell, 'Appointment reminders'], [ListChecks, 'Manage bookings'], [CalendarPlus, 'Add visits to your calendar']].map(([I, t]) => <li key={t}><I size={20} />{t}</li>)}</ul>
            <a href="#doctors" className="btn">Manage appointments <ArrowRight size={17} className="arr" /></a>
          </div>
          <div className="phone-art">
            <div className="phone-wrap">
            <img src={art('phone-hand')} alt="" loading="lazy" />
            <div className="pscreen" aria-label="Phone preview of your upcoming appointment">
              <div className="ps-brand"><Logo /><span>HealthCall</span></div>
              <small>Upcoming appointment</small>
              <div className="ps-card" key={doc.id + (slot || '') + mode}>
                <img src={doc.img} alt="" />
                <b>{doc.name}</b>
                <span>{d0.w} {d0.d} Dec · {slot || '11:30 AM'}</span>
                <span>{mode === 'Video' ? 'Video consultation' : 'Clinic visit · ' + doc.area}</span>
                <em><Check size={12} /> Reminder enabled</em>
              </div>
              <span className="ps-btn">View appointment</span>
            </div>
            </div>
            <div className="notif"><Bell size={18} /><div><small>Your appointment · Tomorrow</small><b>{doc.name}</b><span>{slot || '11:30 AM'} · {mode === 'Video' ? 'Video' : 'Clinic'}</span><em><Check size={13} /> Reminder enabled</em></div></div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="wrap faq" data-thread="right" data-thread-offset="24">
        <div><h2>A few things you might want to know.</h2><p>Still unsure? Our help centre has more answers.</p></div>
        <div className="acc">
          {FAQ.map(([q, a], i) => (
            <div key={q} className={'acc-i' + (openFaq === i ? ' open' : '')}>
              <h3><button aria-expanded={openFaq === i} aria-controls={'faq' + i} id={'faqb' + i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>{q}<ChevronDown size={20} /></button></h3>
              <div className="acc-p" id={'faq' + i} role="region" aria-labelledby={'faqb' + i}><div><p>{a}</p></div></div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA + FOOTER */}
      <section className="cta" data-thread="right" data-thread-offset="10">
        <img src={art('cta-temple')} alt="" loading="lazy" data-ink />
        <div className="cta-copy"><h2>Your next step towards better care.</h2><p>Find the right doctor and book a time that works for you.</p><a href="#doctors" className="btn">Find a doctor <ArrowRight size={17} className="arr" /></a></div>
      </section>
      <Footer Logo={Logo} />
    </div>
  )
}
