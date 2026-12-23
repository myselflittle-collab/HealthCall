import { useState } from 'react'

const SPECIALTIES = [
  { name: 'General physician', d: 'M12 5v14M5 12h14' },
  { name: 'Dermatology', d: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z' },
  { name: 'Paediatrics', d: 'M12 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8 22v-8l-2-3 6-2 6 2-2 3v8' },
  { name: 'Cardiology', d: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z' },
  { name: 'Gynaecology', d: 'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 14v7M9 18h6' },
  { name: 'Orthopaedics', d: 'M7 3l10 18M17 3L7 21' },
  { name: 'Dentistry', d: 'M7 3c-3 0-4 3-3 6l2 11c1 2 3 2 3 0l1-5h4l1 5c0 2 2 2 3 0l2-11c1-3 0-6-3-6-2 0-3 1-5 1S9 3 7 3z' },
  { name: 'Mental health', d: 'M9 21h6M12 17v4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z' },
]
const DOCTORS = [
  { id: 'ar', init: 'AR', name: 'Dr. Ananya Rao', spec: 'Dermatologist', exp: 12, next: '11:30 AM', mode: 'Clinic & video', fee: 500, tint: '#E3F3F1' },
  { id: 'vs', init: 'VS', name: 'Dr. Vikram Sahu', spec: 'General physician', exp: 9, next: '12:15 PM', mode: 'Clinic', fee: 400, tint: '#E8EEF9' },
  { id: 'md', init: 'MD', name: 'Dr. Meera Das', spec: 'Paediatrician', exp: 15, next: '4:00 PM', mode: 'Video', fee: 600, tint: '#FCEDE6' },
]
const DAYS = [['Wed', 24], ['Thu', 25], ['Fri', 26], ['Sat', 27], ['Mon', 29]]
const SLOTS = ['10:00 AM', '10:30 AM', '11:30 AM', '12:15 PM', '4:00 PM', '5:30 PM']

function Icon({ d, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
}

export default function App() {
  const [spec, setSpec] = useState('Dermatology')
  const [docId, setDocId] = useState('ar')
  const [day, setDay] = useState(0)
  const [slot, setSlot] = useState('11:30 AM')
  const [done, setDone] = useState(false)
  const doc = DOCTORS.find((d) => d.id === docId)
  const pick = (fn) => (v) => { fn(v); setDone(false) }

  return (
    <div className="page">
      <header className="wrap top">
        <a href="#" className="brand">
          <span className="mark"><Icon d="M12 5v14M5 12h14" size={18} /></span>HealthCall
        </a>
        <nav className="nav"><a href="#doctors">Find doctors</a><a href="#specialties">Specialties</a><a href="#video">Video consult</a><a href="#footer">For clinics</a></nav>
        <div className="top-r"><a href="#" className="login">Log in</a><a href="#doctors" className="btn dark">Book appointment</a></div>
      </header>

      <section className="wrap hero">
        <p className="eyebrow">Doctor appointments, made simple</p>
        <h1>See the right doctor, today.</h1>
        <p className="lead">Search verified doctors by specialty, check real-time slots and book in under a minute, in the clinic or on a video call.</p>
        <form className="search" onSubmit={(e) => { e.preventDefault(); document.getElementById('doctors').scrollIntoView() }}>
          <label><span>Specialty</span>
            <select value={spec} onChange={(e) => setSpec(e.target.value)}>{SPECIALTIES.map((s) => <option key={s.name}>{s.name}</option>)}</select>
          </label>
          <label><span>Location</span><input defaultValue="Bhubaneswar" /></label>
          <label><span>Date</span><input defaultValue="Today" /></label>
          <button className="btn teal" type="submit">Search doctors</button>
        </form>
      </section>

      <section id="specialties" className="wrap block">
        <h2>Browse by specialty</h2>
        <div className="specs">
          {SPECIALTIES.map((s) => (
            <button key={s.name} className={'spec' + (s.name === spec ? ' on' : '')} onClick={() => setSpec(s.name)}>
              <span className="spec-i"><Icon d={s.d} /></span>{s.name}
            </button>
          ))}
        </div>
      </section>

      <section id="doctors" className="band">
        <div className="wrap">
          <div className="band-head"><h2>Available today</h2><span>Pick a doctor, then a time</span></div>
          <div className="docs">
            {DOCTORS.map((d) => (
              <div key={d.id} className={'doc' + (d.id === docId ? ' on' : '')}>
                <div className="doc-top">
                  <span className="avatar" style={{ background: d.tint }}>{d.init}</span>
                  <div><b>{d.name}</b><small>{d.spec} · {d.exp} yrs</small></div>
                </div>
                <p>Next slot {d.next} · {d.mode}</p>
                <button className={'btn ' + (d.id === docId ? 'dark' : 'line')} onClick={() => { pick(setDocId)(d.id); setSlot(d.next) }}>
                  {d.id === docId ? 'Selected' : 'Choose time'}
                </button>
              </div>
            ))}
          </div>

          <div className="booking">
            <div className="booking-l">
              <p className="eyebrow">Booking</p>
              <h3>{doc.name}</h3>
              <p>{done ? 'Booked! A confirmation SMS is on its way. (demo)' : "Choose a day and an open slot. You'll get a confirmation by SMS."}</p>
            </div>
            <div className="booking-r">
              <div className="days">
                {DAYS.map(([w, n], i) => (
                  <button key={n} className={'day' + (i === day ? ' on' : '')} onClick={() => pick(setDay)(i)}><small>{w.toUpperCase()}</small>{n}</button>
                ))}
              </div>
              <div className="slots">
                {SLOTS.map((s) => <button key={s} className={'slot' + (s === slot ? ' on' : '')} onClick={() => pick(setSlot)(s)}>{s}</button>)}
              </div>
              <div className="sum">
                <span>{DAYS[day][0]} {DAYS[day][1]} Dec · {slot} · Consultation ₹{doc.fee}</span>
                <button className="btn teal" onClick={() => setDone(true)}>{done ? 'Booked ✓' : 'Confirm booking'}</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="video" className="wrap video">
        <div className="video-l">
          <h2>Can't visit? Consult on video.</h2>
          <p>Talk to a doctor from home in a private, secure call. Prescriptions and notes arrive in your HealthCall account right after.</p>
          <ul>{['No waiting room', 'Digital prescription', 'Follow-up chat for 3 days'].map((t) => <li key={t}><Icon d="M20 6L9 17l-5-5" size={18} />{t}</li>)}</ul>
        </div>
        <div className="call">
          <div className="call-top"><span>Video consult · {doc.name}</span><span>12:04</span></div>
          <div className="call-face"><svg width="90" height="90" viewBox="0 0 90 90" aria-hidden="true"><circle cx="45" cy="45" r="44" fill="#1B4A52" /><circle cx="45" cy="36" r="14" fill="#5FC4B8" /><path d="M18 76c4-16 16-22 27-22s23 6 27 22" fill="#5FC4B8" /></svg></div>
          <div className="call-btns"><span /><span className="red" /><span /></div>
        </div>
      </section>

      <footer id="footer" className="wrap foot">
        <b>HealthCall</b>
        <span>Emergency? Call 108 · Not for medical emergencies</span>
        <span>A concept by Purnananda Mishra · fictional service</span>
      </footer>
    </div>
  )
}
