import Page from '../components/Page.jsx';
import InfoCard from '../components/InfoCard.jsx';
import FormField from '../components/FormField.jsx';
import ErrorSummary from '../components/ErrorSummary.jsx';
import FormSuccess from '../components/FormSuccess.jsx';
import useAccessibleForm, { EMAIL_RE } from '../hooks/useAccessibleForm.js';
import { contactRecipients, park, township, treasurer } from '../content/site.js';

const LABELS = {
  recipient: 'Who should receive your message',
  name: 'Your name',
  email: 'Email address',
  phone: 'Phone number',
  subject: 'Subject',
  message: 'Your message',
};

const initial = { recipient: '', name: '', email: '', phone: '', subject: '', message: '', website: '' };

function validate(v) {
  const e = {};
  if (!v.recipient) e.recipient = 'Choose who should receive your message.';
  if (!v.name.trim()) e.name = 'Enter your name.';
  if (!v.email.trim()) e.email = 'Enter your email address so we can reply.';
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter an email address in the format name@example.com.';
  if (v.phone && v.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a 10-digit phone number, for example 231-555-0100.';
  if (!v.message.trim()) e.message = 'Enter your message.';
  else if (v.message.length > 5000) e.message = 'Your message must be 5,000 characters or fewer.';
  return e;
}

export default function Contact() {
  const form = useAccessibleForm({ initial, validate, endpoint: '/api/contact' });
  const { values, errors, status } = form;

  return (
    <Page title="Contact us" lead="Reach the Township Board, Clerk, Treasurer, or park staff.">
      <div className="two-col two-col--wide-left">
        <section aria-labelledby="form-heading">
          <h2 id="form-heading">Send a message</h2>
          <p>Office hours are limited, so it may take a few days to reply.</p>

          {status === 'success' ? (
            <FormSuccess ref={form.successRef} reference={form.reference} onReset={form.reset}>
              Thank you. Your message has been sent to the township.
            </FormSuccess>
          ) : (
            <form noValidate onSubmit={form.onSubmit} aria-describedby="form-required-note">
              <p id="form-required-note" className="small">
                Fields marked “(required)” must be filled in.
              </p>
              <ErrorSummary ref={form.summaryRef} errors={errors} labels={LABELS} />
              {status === 'error' && (
                <p className="notice notice--error" role="alert">
                  Your message could not be sent. Please try again, or call{' '}
                  {township.phone.display}.
                </p>
              )}

              <FormField id="recipient" type="select" label={LABELS.recipient} required
                options={contactRecipients} value={values.recipient}
                onChange={form.onChange} error={errors.recipient} />
              <FormField id="name" label={LABELS.name} required autoComplete="name"
                value={values.name} onChange={form.onChange} error={errors.name} />
              <FormField id="email" type="email" label={LABELS.email} required autoComplete="email"
                value={values.email} onChange={form.onChange} error={errors.email} />
              <FormField id="phone" type="tel" label={LABELS.phone} autoComplete="tel"
                hint="Include this if you'd like a call back."
                value={values.phone} onChange={form.onChange} error={errors.phone} />
              <FormField id="subject" label={LABELS.subject}
                value={values.subject} onChange={form.onChange} error={errors.subject} />
              <FormField id="message" type="textarea" label={LABELS.message} required
                hint="Please don't include sensitive information such as Social Security or bank account numbers."
                value={values.message} onChange={form.onChange} error={errors.message} maxLength={5000} />

              {/* Spam trap: hidden from everyone, including assistive technology */}
              <div className="honeypot" aria-hidden="true">
                <label htmlFor="website">Leave this field empty</label>
                <input id="website" name="website" tabIndex={-1} autoComplete="off"
                  value={values.website} onChange={(e) => form.onChange('website', e.target.value)} />
              </div>

              <button type="submit" className="button" disabled={status === 'submitting'}>
                {status === 'submitting' ? 'Sending…' : 'Send message'}
              </button>
            </form>
          )}
        </section>

        <aside aria-labelledby="direct-heading">
          <h2 id="direct-heading" className="visually-hidden">Other ways to reach us</h2>
          <InfoCard title="Township Hall" headingLevel={3} id="hall">
            <address>
              {township.hall.street}
              <br />
              {township.hall.city}, {township.hall.state} {township.hall.zip}
            </address>
            <p>Phone: <a href={`tel:${township.phone.tel}`}>{township.phone.display}</a></p>
            <p>Office hours: {township.officeHours}</p>
          </InfoCard>
          <InfoCard title="Treasurer" headingLevel={3} id="treasurer">
            <p><a href={`mailto:${treasurer.email}`}>{treasurer.email}</a></p>
          </InfoCard>
          <InfoCard title="Township Park" headingLevel={3} id="park">
            <p>Phone: <a href={`tel:${park.phone.tel}`}>{park.phone.display}</a></p>
            <p><a href={`mailto:${park.email}`}>{park.email}</a></p>
          </InfoCard>
        </aside>
      </div>
    </Page>
  );
}
