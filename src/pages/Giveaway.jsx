import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Gift, Scissors, CheckCircle } from 'lucide-react'
import Seo from '../seo/Seo'
import Container from '../components/layout/Container'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { giveaway, emailConsentText, smsConsentText, months } from '../data/giveaway'

// Accepts (407) 555-1234, 407-555-1234, +1 407 555 1234 → +14075551234
function normalizeUsPhone(raw) {
  const digits = (raw || '').replace(/\D/g, '')
  if (digits.length === 10) return `+1${digits}`
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`
  return null
}

function prettyPhone(e164) {
  const d = (e164 || '').replace(/^\+1/, '')
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : e164
}

// Same stored consent wording, shown as a headline plus the required details underneath.
const SMS_HEADLINE_END = 'at the number above.'
const smsConsentHeadline = smsConsentText.slice(0, smsConsentText.indexOf(SMS_HEADLINE_END) + SMS_HEADLINE_END.length)
const smsConsentDetails = smsConsentText
  .slice(smsConsentHeadline.length)
  .replace(' See our Privacy Policy and SMS Terms.', '')
  .trim()

export default function Giveaway() {
  const [status, setStatus] = useState('idle') // idle | submitting | done | duplicate
  const [error, setError] = useState(null)
  const [result, setResult] = useState({})
  const firstName = result.first_name || ''
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: { interests: [], email_opt_in: false, sms_opt_in: false },
  })

  const smsChecked = watch('sms_opt_in')

  const onSubmit = async (data) => {
    setError(null)

    // Honeypot: real people never see or fill this field.
    if (data.website) {
      setStatus('done')
      return
    }

    const phone = data.phone ? normalizeUsPhone(data.phone) : null
    if (data.phone && !phone) {
      setError('Please enter a 10-digit US phone number.')
      return
    }
    if (data.sms_opt_in && !phone) {
      setError('Add your phone number so we can text you, or uncheck the text box.')
      return
    }

    setStatus('submitting')
    try {
      const res = await fetch('/.netlify/functions/giveaway-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          interests: Array.isArray(data.interests) ? data.interests : data.interests ? [data.interests] : [],
          page_url: window.location.href,
        }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.error || `Sign-up failed (${res.status})`)

      setResult(body)
      setStatus(body.status === 'duplicate' ? 'duplicate' : 'done')
    } catch (err) {
      console.error('Giveaway sign-up error:', err)
      setError(err.message && !err.message.startsWith('Sign-up failed')
        ? err.message
        : 'Something went wrong. Please try again, or ask a Kostitch team member for help.')
      setStatus('idle')
    }
  }

  const seo = (
    <Seo
      title={`Win a ${giveaway.prize.short} | Kostitch`}
      description={`Sign up at the ${giveaway.eventName} for a chance to win a ${giveaway.prize.title} and get ${giveaway.perk.title}.`}
    />
  )

  if (status === 'done' || status === 'duplicate') {
    return (
      <>
        {seo}
        <section className="pt-16 pb-24">
          <Container>
            <div className="max-w-xl mx-auto text-center">
              <CheckCircle className="w-14 h-14 text-accent mx-auto mb-6" strokeWidth={1.6} />
              <h1 className="font-sans text-3xl md:text-4xl font-bold text-text-on-light mb-4">
                {status === 'duplicate'
                  ? `You're already entered${firstName ? `, ${firstName}` : ''}!`
                  : `You're in${firstName ? `, ${firstName}` : ''}!`}
              </h1>
              <p className="text-text-on-light/75 mb-8 leading-relaxed">
                {status === 'duplicate'
                  ? 'Only one entry per person, and yours is already saved. '
                  : `You're entered to win the ${giveaway.prize.title}. `}
                We'll draw the winner on {giveaway.drawingDate} and contact you by email or phone if you win.
              </p>

              {status === 'done' && (
                <div className="text-left border border-border-line p-5 sm:p-6 mb-8 text-sm text-text-on-light/85 leading-relaxed">
                  <p className="font-bold text-text-on-light mb-3">What you signed up for</p>
                  <ul className="space-y-2">
                    <li>✓ The {giveaway.prize.short} giveaway (drawing {giveaway.drawingDate})</li>
                    {result.email_opt_in && (
                      <li>✓ Kostitch emails (offers, news, birthday-month discount) at <strong>{result.email}</strong>. Unsubscribe any time.</li>
                    )}
                    {result.sms_opt_in && (
                      <li>✓ Kostitch texts (up to 4 per month) at <strong>{prettyPhone(result.phone)}</strong>. Reply STOP to opt out.</li>
                    )}
                    {!result.email_opt_in && !result.sms_opt_in && (
                      <li>You did not sign up for marketing emails or texts. We'll only contact you about this giveaway.</li>
                    )}
                  </ul>
                  <p className="mt-3 text-text-on-light/60">
                    {result.confirmation_email
                      ? `A confirmation is on its way to ${result.email}.`
                      : 'Keep this screen: screenshot it for your records.'}
                    {result.confirmation_text ? ' We also texted you a confirmation.' : ''}
                  </p>
                </div>
              )}

              <div className="bg-beige border border-border-line p-6 sm:p-8 mb-8">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-text-on-light/50 mb-2">
                  Your thank-you gift
                </p>
                <p className="text-xl font-bold text-text-on-light mb-3">{giveaway.perk.title}</p>
                <p className="text-sm text-text-on-light/70 mb-4">Use code</p>
                <p className="font-mono text-3xl sm:text-4xl font-bold tracking-widest text-accent mb-4">
                  {giveaway.perk.code}
                </p>
                <p className="text-sm text-text-on-light/70">
                  Screenshot this, or mention the code when you drop off your first alteration.
                </p>
                <p className="text-xs text-text-on-light/55 mt-4">{giveaway.perk.terms}</p>
              </div>

              <Link to="/repairs" className="text-accent font-semibold hover:underline">
                See our alterations & repairs →
              </Link>
            </div>
          </Container>
        </section>
      </>
    )
  }

  return (
    <>
      {seo}
      <section className="pt-10 md:pt-16 pb-24">
        <Container>
          <div className="max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-text-on-light/50 mb-3">
              {giveaway.eventName}
            </p>
            <h1 className="font-sans text-3xl md:text-5xl font-bold leading-[1.1] text-text-on-light mb-5">
              Win a {giveaway.prize.short}
            </h1>
            <p className="text-base md:text-lg text-text-on-light/75 leading-relaxed mb-8">
              Sign up for a chance to win a {giveaway.prize.title}, good for any Kostitch service. Everyone who
              signs up also gets <strong>{giveaway.perk.title}</strong>.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 mb-10">
              <div className="bg-beige border border-border-line p-5">
                <Gift className="w-6 h-6 text-accent mb-3" strokeWidth={1.6} />
                <p className="font-bold text-text-on-light">One winner: {giveaway.prize.title}</p>
                <p className="text-sm text-text-on-light/65 mt-1">Alterations, repairs, or a custom piece.</p>
              </div>
              <div className="bg-beige border border-border-line p-5">
                <Scissors className="w-6 h-6 text-accent mb-3" strokeWidth={1.6} />
                <p className="font-bold text-text-on-light">Everyone: {giveaway.perk.title}</p>
                <p className="text-sm text-text-on-light/65 mt-1">No minimum order. Good for one year.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              {/* Honeypot — hidden from people, bots fill it */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <Input label="First name" name="first_name" register={register} error={errors.first_name} required />
                <Input label="Last name" name="last_name" register={register} error={errors.last_name} required />
              </div>

              <div className="w-full">
                <label htmlFor="email" className="block text-sm font-medium text-text-on-light mb-1">
                  Email<span className="text-accent ml-1">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
                  })}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent ${
                    errors.email ? 'border-accent' : 'border-border-line'
                  }`}
                />
                {errors.email && <p className="mt-1 text-sm text-accent">{errors.email.message}</p>}
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-text-on-light mb-1">
                    Mobile phone {!smsChecked && <span className="text-text-on-light/50 font-normal">(optional)</span>}
                    {smsChecked && <span className="text-accent ml-1">*</span>}
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="(407) 555-1234"
                    {...register('phone')}
                    className="w-full px-4 py-3 border border-border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                  />
                </div>
                <div>
                  <label htmlFor="birth_month" className="block text-sm font-medium text-text-on-light mb-1">
                    Birth month <span className="text-text-on-light/50 font-normal">(optional)</span>
                  </label>
                  <select
                    id="birth_month"
                    {...register('birth_month')}
                    className="w-full px-4 py-3 border border-border-line rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                  >
                    <option value="">Choose a month</option>
                    {months.map((m, i) => (
                      <option key={m} value={i + 1}>{m}</option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-text-on-light/55">For a birthday-month discount.</p>
                </div>
              </div>

              <fieldset>
                <legend className="block text-sm font-medium text-text-on-light mb-2">
                  What are you interested in? <span className="text-text-on-light/50 font-normal">(optional)</span>
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {giveaway.interests.map((item) => (
                    <label key={item} className="flex items-center gap-3 text-sm text-text-on-light/85 py-1">
                      <input type="checkbox" value={item} {...register('interests')} className="w-4 h-4 accent-[#D32F2F]" />
                      {item}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="border-t border-border-line pt-5 space-y-4">
                <label className="flex items-start gap-3 text-sm text-text-on-light/85 leading-relaxed">
                  <input type="checkbox" {...register('email_opt_in')} className="w-4 h-4 mt-1 flex-shrink-0 accent-[#D32F2F]" />
                  <span>{emailConsentText}</span>
                </label>

                <label className="flex items-start gap-3 text-sm text-text-on-light/85 leading-relaxed">
                  <input type="checkbox" {...register('sms_opt_in')} className="w-4 h-4 mt-1 flex-shrink-0 accent-[#D32F2F]" />
                  <span>
                    {smsConsentHeadline}
                    <span className="block mt-1 text-xs text-text-on-light/65">
                      {smsConsentDetails}{' '}
                      See our <Link to="/privacy" className="underline">Privacy Policy and SMS Terms</Link>.
                    </span>
                  </span>
                </label>

                <label className="flex items-start gap-3 text-sm text-text-on-light/85 leading-relaxed">
                  <input
                    type="checkbox"
                    {...register('is_adult', { required: 'Please confirm to enter' })}
                    className="w-4 h-4 mt-1 flex-shrink-0 accent-[#D32F2F]"
                  />
                  <span>
                    I'm 18 or older and agree to the{' '}
                    <Link to="/giveaway/rules" className="underline">Official Rules</Link> and{' '}
                    <Link to="/privacy" className="underline">Privacy Policy</Link>.
                    <span className="text-accent ml-1">*</span>
                  </span>
                </label>
                {errors.is_adult && <p className="text-sm text-accent">{errors.is_adult.message}</p>}
              </div>

              {error && (
                <div className="p-4 bg-accent/10 border border-accent/30 text-sm text-accent rounded-lg">{error}</div>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={status === 'submitting'}>
                {status === 'submitting' ? 'Entering…' : 'Enter the giveaway'}
              </Button>

              <p className="text-xs text-text-on-light/55 leading-relaxed">
                No purchase necessary. Open to legal U.S. residents 18+. One entry per person. Entries close{' '}
                {giveaway.entryCloses}. Winner drawn {giveaway.drawingDate}. Email and text sign-ups are optional and
                don't affect your chances. See <Link to="/giveaway/rules" className="underline">Official Rules</Link>.
              </p>
            </form>
          </div>
        </Container>
      </section>
    </>
  )
}
