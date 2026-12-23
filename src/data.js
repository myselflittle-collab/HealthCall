export const art = (n) => `/art/${n}.webp`

export const SPECIALTIES = [
  { id: 'gp', name: 'General physician', sub: 'Everyday health concerns', bg: '#E3F3F1', img: art('spec-gp') },
  { id: 'derma', name: 'Dermatology', sub: 'Skin, hair and nail concerns', bg: '#F5DED2', img: art('spec-derma') },
  { id: 'paeds', name: 'Paediatrics', sub: 'Healthcare for children', bg: '#EAE8F4', img: art('spec-paeds') },
  { id: 'cardio', name: 'Cardiology', sub: 'Heart health', bg: '#C9DCCB', img: art('spec-cardio') },
  { id: 'gynae', name: 'Gynaecology', sub: "Women's health", bg: '#F7E3E3', img: art('spec-gynae') },
  { id: 'ortho', name: 'Orthopaedics', sub: 'Bones, joints and muscles', bg: '#DDEBF0', img: art('spec-ortho') },
  { id: 'dental', name: 'Dentistry', sub: 'Teeth and oral health', bg: '#F6EBD6', img: art('spec-dental') },
  { id: 'mental', name: 'Mental health', sub: 'Emotional wellbeing', bg: '#E6E2F3', img: art('spec-mental') },
]

// Fictional doctors and demo availability. `taken` slots become unavailable to demo conflict handling.
export const DOCTORS = [
  { id: 'ananya', name: 'Dr. Ananya Rao', spec: 'Dermatologist', specId: 'derma', exp: 12, qual: 'MD, Dermatology', area: 'Nayapalli', fee: 500, modes: ['Clinic', 'Video'], img: art('doc-ananya'), slots: ['10:00 AM', '11:30 AM', '4:00 PM', '5:30 PM'], taken: '4:00 PM' },
  { id: 'vikram', name: 'Dr. Vikram Sahu', spec: 'General physician', specId: 'gp', exp: 9, qual: 'MBBS, MD (Medicine)', area: 'Saheed Nagar', fee: 400, modes: ['Clinic'], img: art('doc-vikram'), slots: ['10:30 AM', '12:15 PM', '5:30 PM'], taken: '12:15 PM' },
  { id: 'meera', name: 'Dr. Meera Das', spec: 'Paediatrician', specId: 'paeds', exp: 15, qual: 'MD, Paediatrics', area: 'Patia', fee: 600, modes: ['Clinic', 'Video'], img: art('doc-meera'), slots: ['9:30 AM', '11:30 AM', '4:30 PM'], taken: '9:30 AM' },
]

export const DAYS = [
  { key: 'thu', w: 'Thu', d: 24, full: 'Thursday, 24 December' },
  { key: 'fri', w: 'Fri', d: 25, full: 'Friday, 25 December' },
  { key: 'sat', w: 'Sat', d: 26, full: 'Saturday, 26 December' },
  { key: 'sun', w: 'Sun', d: 27, full: 'Sunday, 27 December', closed: true },
  { key: 'mon', w: 'Mon', d: 28, full: 'Monday, 28 December' },
]

export const FAQ = [
  ['How do I book an appointment?', 'Search for a doctor, choose an available time, review your appointment details and confirm. In this portfolio demo nothing is actually booked.'],
  ['How are doctors verified?', 'In a real service, each doctor profile would show their registration number and qualifications, checked before they can accept bookings.'],
  ['Will I know the consultation fee before booking?', 'Yes. The fee is shown on every doctor card and again on the review step, before you confirm.'],
  ['Can I reschedule or cancel?', 'Yes. You could change or cancel an appointment from “Manage appointments”, subject to the clinic’s cancellation policy.'],
  ['How does a video consultation work?', 'At your appointment time you join from your phone or computer. Your notes and any prescription appear in your account afterwards.'],
  ['Can I use HealthCall in a medical emergency?', 'No. HealthCall is not an emergency service. For emergency assistance in India, call 112.'],
]
