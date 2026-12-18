import { Link } from 'react-router-dom'
import Seo from '../seo/Seo'
import Container from '../components/layout/Container'
import { siteConfig } from '../data/siteConfig'

const EFFECTIVE_DATE = 'December 18, 2026'

function Section({ id, title, children }) {
  return (
    <section id={id} className="mb-9 scroll-mt-28">
      <h2 className="font-sans text-lg md:text-xl font-bold text-text-on-light mb-3">{title}</h2>
      <div className="space-y-3 text-sm md:text-base text-text-on-light/80 leading-relaxed">{children}</div>
    </section>
  )
}

export default function Privacy() {
  const a = siteConfig.address
  const address = `${a.street}, ${a.city}, ${a.state} ${a.zip}`
  const phoneDigits = siteConfig.phone

  return (
    <>
      <Seo
        title="Privacy Policy & SMS Terms | Kostitch"
        description="How Kostitch collects, uses, and protects your information, and the terms for Kostitch text messages."
      />
      <section className="pt-10 md:pt-16 pb-24">
        <Container>
          <div className="max-w-3xl mx-auto">
            <h1 className="font-sans text-3xl md:text-4xl font-bold text-text-on-light mb-2">
              Privacy Policy &amp; SMS Terms
            </h1>
            <p className="text-sm text-text-on-light/60 mb-10">Effective {EFFECTIVE_DATE}</p>

            <Section title="Who we are">
              <p>
                {siteConfig.companyName} ("we," "us") is a garment manufacturing, alterations, and repair business at{' '}
                {address}. This policy explains what information we collect through kostitch.com, our forms, events,
                emails, and text messages, and how we use it.
              </p>
            </Section>

            <Section title="Information we collect">
              <p><strong>Information you give us</strong>, such as:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Name, email address, and phone number;</li>
                <li>Details about your project, order, or alteration request, and any photos or files you upload;</li>
                <li>Job application details and résumés submitted through our Careers page;</li>
                <li>Giveaway and sign-up details, such as birth month (month only) and the services you're interested in;</li>
                <li>Your choices about receiving marketing emails and text messages, and a record of when you made them.</li>
              </ul>
              <p>
                <strong>Information collected automatically</strong>, such as your IP address, browser and device
                type, and pages visited, through our hosting provider's standard logs and the security check
                (Cloudflare Turnstile) on our forms, which helps block spam and bots.
              </p>
            </Section>

            <Section title="How we use your information">
              <ul className="list-disc pl-6 space-y-1">
                <li>To respond to quotes, questions, and service requests, and to complete your orders;</li>
                <li>To review job applications;</li>
                <li>To run giveaways, including selecting and contacting winners;</li>
                <li>If you opted in, to send you offers, news, and birthday-month discounts by email or text;</li>
                <li>To keep our website and forms secure, and to meet legal obligations.</li>
              </ul>
            </Section>

            <Section title="How we share information">
              <p>
                <strong>We do not sell your personal information.</strong> We share it only with service providers
                that help us run our business — for example, website hosting, database storage, form processing,
                spam protection, and email and text-message delivery — and only so they can provide those services to
                us. We may also disclose information if required by law or to protect our rights.
              </p>
              <p>
                <strong>
                  No mobile information will be shared with third parties or affiliates for marketing or promotional
                  purposes. Text messaging opt-in data and consent will not be shared with any third parties.
                </strong>{' '}
                This does not include the service providers that deliver our text messages for us.
              </p>
            </Section>

            <Section id="sms" title="SMS / text message terms">
              <p>
                If you check the text-message box on one of our forms, you agree to receive recurring automated
                marketing and informational text messages from {siteConfig.companyName} at the number you provided.
                Consent is not a condition of any purchase or of entering a giveaway.
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Message frequency varies (up to 4 messages per month).</li>
                <li>Message and data rates may apply.</li>
                <li>Reply <strong>STOP</strong> at any time to cancel. You'll get one message confirming you've been unsubscribed.</li>
                <li>Reply <strong>HELP</strong> for help, or contact us at {siteConfig.email} or {phoneDigits}.</li>
                <li>Carriers are not liable for delayed or undelivered messages.</li>
              </ul>
            </Section>

            <Section title="Your choices">
              <ul className="list-disc pl-6 space-y-1">
                <li>Unsubscribe from marketing emails using the link in any email.</li>
                <li>Stop text messages by replying STOP.</li>
                <li>
                  Ask us to see, correct, or delete your information by emailing{' '}
                  <a href={`mailto:${siteConfig.email}`} className="underline">{siteConfig.email}</a>. We may keep
                  records we're required to keep by law, including a record of your opt-out.
                </li>
              </ul>
            </Section>

            <Section title="How long we keep information">
              <p>
                We keep information only as long as needed for the purposes above — for example, for as long as you
                stay subscribed, or as long as needed for orders, taxes, and legal records — and then delete it.
              </p>
            </Section>

            <Section title="Security">
              <p>
                We use reasonable safeguards, such as restricted access and encrypted connections, to protect your
                information. No system is perfectly secure.
              </p>
            </Section>

            <Section title="Children">
              <p>
                Our website is not directed to children under 13, and we do not knowingly collect their information.
                Our giveaways and text-message programs are for adults 18 and older.
              </p>
            </Section>

            <Section title="Changes to this policy">
              <p>
                We may update this policy. The effective date above shows when it last changed.
              </p>
            </Section>

            <Section title="Contact us">
              <p>
                {siteConfig.companyName}, {address}
                <br />
                <a href={`mailto:${siteConfig.email}`} className="underline">{siteConfig.email}</a> ·{' '}
                <a href={`tel:${siteConfig.phone}`} className="underline">{siteConfig.phone}</a>
              </p>
              <p>
                See also the <Link to="/giveaway/rules" className="underline">Giveaway Official Rules</Link>.
              </p>
            </Section>
          </div>
        </Container>
      </section>
    </>
  )
}
