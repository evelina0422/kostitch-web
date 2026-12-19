// Majestic Life Christmas pop-up giveaway — edit dates/terms here.
// Bump CONSENT_VERSION whenever the consent wording below changes,
// so every saved entry records exactly which wording the person agreed to.

export const CONSENT_VERSION = '2026-12-18'

export const giveaway = {
  slug: 'giveaway',
  eventName: 'Majestic Life Christmas Pop-Up',
  eventDates: ['Sunday, December 20, 2026', 'Sunday, December 27, 2026'],
  venue: '821 S Kirkman Rd, Orlando, FL 32811',
  entryOpens: 'December 20, 2026 at 12:00 a.m. Eastern Time',
  entryCloses: 'December 27, 2026 at 11:59 p.m. Eastern Time',
  drawingDate: 'Monday, December 28, 2026',
  claimDays: 7,

  prize: {
    title: '$50 Kostitch Gift Card',
    short: '$50 gift card',
    value: 50,
    description:
      'A $50 Kostitch gift card good toward any Kostitch service — alterations, repairs, or a custom piece.',
    expires: 'December 28, 2027',
    winners: 1,
  },

  perk: {
    title: '10% off your first alteration',
    redeem:
      'To redeem, show your Kostitch confirmation email or text when you drop off your first alteration.',
    description:
      'Everyone who signs up gets 10% off their first alteration with Kostitch. No minimum order.',
    terms:
      'One per person. Valid on your first alteration order only. No minimum order. Expires one year after sign-up. Cannot be combined with other discounts or redeemed for cash.',
  },

  interests: [
    'Alterations & hemming',
    'Repairs',
    'Custom piece',
    'Wedding & formal wear',
  ],
}

export const emailConsentText =
  'Yes, email me Kostitch offers, news, and a birthday-month discount. I can unsubscribe at any time.'

export const smsConsentText =
  'Yes, text me Kostitch offers and reminders at the number above. By checking this box, I agree to receive recurring automated marketing text messages from Kostitch. Consent is not a condition of purchase or of entering the giveaway. Message frequency varies (up to 4 per month). Message and data rates may apply. Reply STOP to cancel, HELP for help. See our Privacy Policy and SMS Terms.'

export const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
