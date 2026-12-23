import { useState } from 'react'
import { ArrowRight, ArrowUp, Check, Phone } from 'lucide-react'
import { FaFacebookF, FaInstagram, FaXTwitter, FaYoutube, FaLinkedinIn } from 'react-icons/fa6'
import PigmentCanvas from './PigmentCanvas.jsx'
import { scrollToEl } from '../motion.js'

const SOCIAL = [[FaFacebookF, 'Facebook', 'https://www.facebook.com/'], [FaInstagram, 'Instagram', 'https://www.instagram.com/'], [FaXTwitter, 'X', 'https://x.com/'], [FaYoutube, 'YouTube', 'https://www.youtube.com/'], [FaLinkedinIn, 'LinkedIn', 'https://www.linkedin.com/']]
const COLS = [
  ['Quick links', [['Find doctors', '#doctors'], ['Specialties', '#specialties'], ['Video consultations', '#video'], ['How it works', '#how'], ['Care packages', '#packages']]],
  ['Specialties', [['General medicine', '#specialties'], ['Dermatology', '#specialties'], ['Paediatrics', '#specialties'], ['Cardiology', '#specialties'], ['Gynaecology', '#specialties'], ['Orthopaedics', '#specialties']]],
  ['Support', [['Help centre', '#faq'], ['Manage appointments', '#manage'], ['Contact', '#contact'], ['Privacy policy', '#'], ['Terms of use', '#']]],
]

export default function Footer({ Logo }) {
  const [email, setEmail] = useState('')
  const [st, setSt] = useState('idle')
  const motionOff = (() => { try { return localStorage.getItem('hc-motion') === 'off' } catch { return false } })()
  const submit = (e) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setSt('bad'); return }
    setSt('sending'); setTimeout(() => setSt('done'), 800)
  }
  const toggleMotion = () => { try { localStorage.setItem('hc-motion', motionOff ? 'on' : 'off') } catch {} location.reload() }
  return (
    <footer className="foot" id="contact">
      <PigmentCanvas />
      <div className="wrap fgrid">
        <div className="fbrand" data-fcol>
          <span className="brand light"><Logo /><span>HealthCall</span></span>
          <p>Making healthcare easier to access, one appointment at a time. Find the right doctor and manage your care with confidence.</p>
          <div className="social">{SOCIAL.map(([I, l, h]) => <a key={l} href={h} target="_blank" rel="noopener noreferrer" aria-label={`${l} (opens in a new tab)`}><I size={17} /></a>)}</div>
        </div>
        {COLS.map(([h, ls]) => (
          <nav key={h} className="fcol" data-fcol aria-label={h}><h4>{h}</h4><ul>{ls.map(([l, href]) => <li key={l}><a className="flink" href={href}><ArrowRight size={13} className="fa" /><span>{l}</span></a></li>)}</ul></nav>
        ))}
        <div className="fcol" data-fcol>
          <h4>Contact</h4>
          <address>
            <span>HealthCall Care Desk</span><span>Unit 4, Patia IT Park</span><span>Bhubaneswar, Odisha 751024</span>
            <a className="flink" href="tel:+916742000112"><span>+91 674 200 0112</span></a>
            <a className="flink" href="mailto:care@healthcall.example"><span>care@healthcall.example</span></a>
          </address>
          <small className="fake">Fictional service · sample details</small>
        </div>
      </div>
      <div className="wrap frow2">
        <div className="sos" role="note" data-fcol>
          <Phone size={22} />
          <div><b>Medical emergency?</b><p>HealthCall is not an emergency service. For emergency assistance in India, call</p></div>
          <a className="sos-num" href="tel:112">112</a>
        </div>
        <div className="news" data-fcol>
          <div><h4>Gentle health reminders</h4><p>A short monthly note on preventive care and new specialists near you.</p></div>
          <form onSubmit={submit} noValidate>
            <label className="sr" htmlFor="hcnl">Email address</label>
            <input id="hcnl" type="email" placeholder="you@email.com" value={email} onChange={(e) => { setEmail(e.target.value); if (st !== 'done') setSt('idle') }} aria-invalid={st === 'bad'} aria-describedby="hcnl-msg" disabled={st === 'done'} />
            <button className={'btn ' + st} disabled={st === 'sending' || st === 'done'}>{st === 'done' ? <><svg className="drawcheck" viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9" /></svg> Subscribed</> : st === 'sending' ? <span className="spin" aria-label="Subscribing" /> : 'Subscribe'}</button>
          </form>
          <p id="hcnl-msg" className={'nmsg ' + st} role="status">{st === 'bad' ? 'Please enter a valid email address.' : st === 'done' ? 'You’re subscribed. (Demo — no emails are sent.)' : ''}</p>
        </div>
      </div>
      <div className="wrap fwm" aria-hidden="true"><span>Health</span><em>Call</em></div>
      <div className="wrap legal">
        <span>© 2026 HealthCall · Fictional healthcare concept · Concept & art direction: Purnananda Mishra · No medical services are provided.</span>
        <div className="legal-r">
          <button className="mtoggle" onClick={toggleMotion} aria-pressed={motionOff}>{motionOff ? <><Check size={14} /> Motion reduced</> : 'Reduce motion'}</button>
          <button className="totop" onClick={() => scrollToEl(document.body, 0)} aria-label="Back to top"><ArrowUp size={17} /></button>
        </div>
      </div>
    </footer>
  )
}
