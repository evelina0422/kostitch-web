// Saves a giveaway sign-up to Supabase, then sends confirmations:
//  - an email to every entrant (via Resend), saying what they signed up for
//  - a text to entrants who opted in to texts (via Quo)
// A duplicate entry (same email/phone) sends nothing, so nobody can be spammed.
//
// Netlify environment variables used:
//   VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY  (already set)
//   RESEND_API_KEY      – from resend.com (email). If missing, no email is sent.
//   QUO_API_KEY         – from Quo → Workspace Settings → API. If missing, no text is sent.
//   QUO_FROM_NUMBER     – optional, your Quo number in +1 format (default +14077593721)
//   EMAIL_FROM          – optional, default "Kostitch <info@kostitch.com>"

import {
  giveaway,
  emailConsentText,
  smsConsentText,
  CONSENT_VERSION,
} from '../../src/data/giveaway.js'

const SITE = 'https://kostitch.com'
const ADDRESS = 'Kostitch · 580 Cape Cod Ln, Ste 4 · Altamonte Springs, FL 32714'

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

function normalizeUsPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '')
  if (digits.length === 10) return `+1${digits}`
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`
  return null
}

function prettyPhone(e164) {
  const d = e164.slice(2)
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

function confirmationEmail(entry) {
  const first = esc(entry.first_name)
  const subs = []
  if (entry.email_opt_in) subs.push(`<li><strong>Emails</strong> from Kostitch with offers, news, and a birthday-month discount, at ${esc(entry.email)}.</li>`)
  if (entry.sms_opt_in) subs.push(`<li><strong>Text messages</strong> from Kostitch (up to 4 per month) at ${prettyPhone(entry.phone)}. Reply STOP to any text to opt out.</li>`)

  const subsBlock = subs.length
    ? `<p style="margin:24px 0 8px"><strong>You also signed up for:</strong></p><ul style="margin:0 0 8px;padding-left:20px">${subs.join('')}</ul>`
    : `<p style="margin:24px 0 8px">You did not sign up for marketing emails or texts. We'll only contact you about this giveaway.</p>`

  const optOut = entry.email_opt_in
    ? `To stop marketing emails, reply "unsubscribe" or email <a href="mailto:info@kostitch.com">info@kostitch.com</a>.`
    : ''

  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet">
<style>body,td,p,h1,li,a{font-family:'Poppins',Arial,Helvetica,sans-serif}</style></head>
<body style="margin:0;background:#f8f6f1;font-family:'Poppins',Arial,Helvetica,sans-serif;color:#3A2618">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
  <div style="text-align:center;margin:0 0 28px">
    <a href="${SITE}"><img src="${SITE}/images/email-logo.png" width="120" alt="Kostitch" style="display:inline-block;width:120px;height:auto;border:0"></a>
  </div>
  <p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#8a7a6a;margin:0 0 8px">${esc(giveaway.eventName)}</p>
  <h1 style="font-size:26px;margin:0 0 16px">You're entered, ${first}!</h1>
  <p style="font-size:16px;line-height:1.5;margin:0 0 16px">You're entered to win the <strong>${esc(giveaway.prize.title)}</strong>, good toward any Kostitch service: alterations or repairs. We'll draw the winner on ${esc(giveaway.drawingDate)} and contact you by email or phone if you win.</p>
  <div style="background:#EFE8DE;border:1px solid #D4C4B0;padding:20px;text-align:center;margin:24px 0">
    <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#8a7a6a">Your thank-you gift</p>
    <p style="margin:0 0 12px;font-size:24px;font-weight:bold;color:#D32F2F">${esc(giveaway.perk.title)}</p>
    <p style="margin:0 0 12px;font-size:15px;line-height:1.5;color:#3A2618"><strong>This email is your proof.</strong> Show it when you drop off your first alteration.</p>
    <p style="margin:0;font-size:12px;color:#6b5a4a">${esc(giveaway.perk.terms)}</p>
  </div>
  <a href="${SITE}/repairs"><img src="${SITE}/images/email-workshop.jpg" width="512" alt="Inside the Kostitch workshop" style="display:block;width:100%;max-width:512px;height:auto;border:0;margin:0 auto 8px"></a>
  ${subsBlock}
  <p style="font-size:14px;line-height:1.5;margin:24px 0 0">Questions? Reply to this email or call (407) 759-3721.<br>
  <a href="${SITE}/repairs" style="color:#D32F2F">See our alterations &amp; repairs</a> · <a href="${SITE}/giveaway/rules" style="color:#D32F2F">Official Rules</a> · <a href="${SITE}/privacy" style="color:#D32F2F">Privacy Policy</a></p>
  <p style="font-size:11px;color:#8a7a6a;margin:32px 0 0">${ADDRESS}<br>${optOut}</p>
</div></body></html>`

  const text = [
    `You're entered, ${entry.first_name}!`,
    ``,
    `You're entered to win the ${giveaway.prize.title}. We'll draw the winner on ${giveaway.drawingDate} and contact you by email or phone if you win.`,
    ``,
    `Your thank-you gift: ${giveaway.perk.title}. This email is your proof: show it when you drop off your first alteration.`,
    giveaway.perk.terms,
    ``,
    entry.email_opt_in ? `You signed up for Kostitch emails at ${entry.email}.` : null,
    entry.sms_opt_in ? `You signed up for Kostitch texts at ${prettyPhone(entry.phone)}. Reply STOP to any text to opt out.` : null,
    !entry.email_opt_in && !entry.sms_opt_in ? `You did not sign up for marketing emails or texts.` : null,
    ``,
    `Official Rules: ${SITE}/giveaway/rules`,
    `Privacy Policy: ${SITE}/privacy`,
    ``,
    ADDRESS,
    optOut ? `To stop marketing emails, reply "unsubscribe" or email info@kostitch.com.` : null,
  ].filter((l) => l !== null).join('\n')

  return { subject: `You're entered: win a ${giveaway.prize.title}`, html, text }
}

function confirmationText(entry) {
  return `Kostitch: Thanks ${entry.first_name}! You're entered to win our $50 gift card (drawing 12/28). Show this text for 10% off your first alteration. You're subscribed to Kostitch offers & reminders, up to 4 msgs/mo. Msg & data rates may apply. Reply HELP for help, STOP to opt out.`
}

async function sendEmail(entry) {
  const key = process.env.RESEND_API_KEY
  if (!key) return 'skipped: no RESEND_API_KEY'
  const { subject, html, text } = confirmationEmail(entry)
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || 'Kostitch <info@kostitch.com>',
      to: [entry.email],
      reply_to: 'info@kostitch.com',
      subject,
      html,
      text,
    }),
  })
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`)
  return 'sent'
}

async function sendText(entry) {
  if (!entry.sms_opt_in) return 'skipped: not opted in'
  const key = process.env.QUO_API_KEY
  if (!key) return 'skipped: no QUO_API_KEY'
  const res = await fetch('https://api.quo.com/v1/messages', {
    method: 'POST',
    headers: { Authorization: key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.QUO_FROM_NUMBER || '+14077593721',
      to: [entry.phone],
      content: confirmationText(entry),
    }),
  })
  if (!res.ok) throw new Error(`Quo ${res.status}: ${await res.text()}`)
  return 'sent'
}

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'Method not allowed' })

  let data
  try {
    data = await req.json()
  } catch {
    return json(400, { error: 'Invalid request' })
  }

  // Honeypot: bots fill the hidden field; pretend success, save nothing.
  if (data.website) return json(200, { status: 'ok' })

  const first = String(data.first_name || '').trim()
  const last = String(data.last_name || '').trim()
  const email = String(data.email || '').trim().toLowerCase()
  const phone = data.phone ? normalizeUsPhone(data.phone) : null
  const emailOptIn = Boolean(data.email_opt_in)
  const smsOptIn = Boolean(data.sms_opt_in) && Boolean(phone)

  if (!first || !last || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(400, { error: 'Please fill in your name and a valid email.' })
  }
  if (data.phone && !phone) return json(400, { error: 'Please enter a 10-digit US phone number.' })
  if (data.sms_opt_in && !phone) return json(400, { error: 'Add your phone number to get texts, or uncheck the text box.' })
  if (!data.is_adult) return json(400, { error: 'Please confirm you are 18 or older.' })

  const months = Number(data.birth_month)
  const interests = (Array.isArray(data.interests) ? data.interests : [])
    .filter((i) => giveaway.interests.includes(i))

  // Consent wording comes from the server copy, not from the browser.
  const entry = {
    first_name: first.slice(0, 80),
    last_name: last.slice(0, 80),
    email,
    phone,
    birth_month: months >= 1 && months <= 12 ? months : null,
    interests,
    email_opt_in: emailOptIn,
    sms_opt_in: smsOptIn,
    email_consent_text: emailOptIn ? emailConsentText : null,
    sms_consent_text: smsOptIn ? smsConsentText : null,
    consent_version: CONSENT_VERSION,
    is_adult: true,
    source: 'majestic-life-popup-2026',
    page_url: String(data.page_url || '').slice(0, 500),
    user_agent: String(req.headers.get('user-agent') || '').slice(0, 500),
  }

  const url = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return json(500, { error: 'Sign-up is not connected yet.' })

  const res = await fetch(`${url}/rest/v1/giveaway_entries`, {
    method: 'POST',
    headers: {
      apikey: key,
      ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}),
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(entry),
  })

  if (res.status === 409) return json(200, { status: 'duplicate', first_name: entry.first_name })
  if (!res.ok) {
    console.error('Supabase insert failed', res.status, await res.text())
    return json(502, { error: 'Could not save your entry. Please try again.' })
  }

  // Entry is saved. Confirmations are best effort: a failure here never loses the entry.
  const [emailResult, textResult] = await Promise.allSettled([sendEmail(entry), sendText(entry)])
  const describe = (r) => (r.status === 'fulfilled' ? r.value : `failed: ${r.reason?.message}`)
  console.log('giveaway confirmations', { email: describe(emailResult), text: describe(textResult) })

  return json(200, {
    status: 'ok',
    first_name: entry.first_name,
    email_opt_in: entry.email_opt_in,
    sms_opt_in: entry.sms_opt_in,
    email: entry.email,
    phone: entry.phone,
    confirmation_email: emailResult.status === 'fulfilled' && emailResult.value === 'sent',
    confirmation_text: textResult.status === 'fulfilled' && textResult.value === 'sent',
  })
}
