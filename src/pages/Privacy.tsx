import { Link } from 'react-router-dom'
import { site } from '../config/site'
import { deliveryMode } from '../lib/delivery'
import { useMeta } from '../lib/meta'

export default function Privacy() {
  useMeta('Privacy', `How ${site.businessName} handles the details you share when you book a clean or request a quote.`)
  const mode = deliveryMode()
  const { whatsapp, email } = site.contact
  return (
    <>
      <section className="page-hero page-hero--slim tiles tiles--light">
        <div className="wrap wrap--narrow">
          <nav className="breadcrumb" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li><li><span aria-current="page">Privacy</span></li></ol></nav>
          <h1>Privacy</h1>
          <p className="lead">How we handle the details you share when you book a clean or ask for a quote.</p>
        </div>
      </section>
      <section className="section section--tight">
        <div className="wrap wrap--narrow prose">
          <h2>What we ask for</h2>
          <p>
            The booking and quote forms ask about the job: the service, your area or postcode, the type and size of the property,
            how often you want cleaning, a preferred date and any notes.
            {mode === 'summary'
              ? ' They do not ask for your name or contact details.'
              : ' To reply, they also ask for your name and one way to reach you: a mobile number or an email address.'}
          </p>

          <h2>How your request reaches us</h2>
          {mode === 'endpoint' && (
            <p>When you press Send, your request is sent securely to our enquiry system. The form only says it has been received after our system accepts it.</p>
          )}
          {mode === 'channel' && (
            <p>
              The form does not send or store anything itself. At the end it opens {whatsapp && email ? 'WhatsApp or your email app' : whatsapp ? 'WhatsApp' : 'your email app'} with
              your request written out. You see the full message first, and it reaches us only when you press send there.
              {whatsapp ? " WhatsApp's own privacy terms apply to messages sent through it." : ''}
            </p>
          )}
          {mode === 'summary' && (
            <p>The forms on this site do not send or store anything. They prepare a summary that you can copy and keep.</p>
          )}
          <p>Your answers are held in this browser tab only while you use the site, and are cleared when you close or reload it.</p>

          <h2>Photos</h2>
          <p>
            The quote form lets you add photos of the job. {mode === 'endpoint'
              ? 'They are sent with your request and used only to prepare your quote.'
              : 'They are shown on your screen only and are not uploaded from this site. If you share your summary, your device may let you include them.'}
            {' '}Avoid photos that show people, documents or anything else you would rather not share.
          </p>

          <h2>How we use it</h2>
          <p>
            We use your details only to reply to your request, confirm a time and price and, if you go ahead, carry out the clean.
            We do not sell your details or use them for unrelated marketing.
          </p>

          <h2>How long we keep it</h2>
          <p>We keep enquiry details only as long as needed to handle your request and any booking that follows, and for our business records.</p>

          <h2>Your choices</h2>
          <p>
            You can ask to see, correct or delete the details we hold about you
            {email ? <> by emailing <a href={`mailto:${email}`}>{email}</a></> : ' through the channel you used to reach us'}.
          </p>

          <h2>Cookies</h2>
          <p>This site does not use advertising or tracking cookies.</p>

          <p className="small">Questions about this page? <Link to="/contact">Get in touch</Link>.</p>
        </div>
      </section>
    </>
  )
}
