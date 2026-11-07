import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import FormField from '../components/FormField.jsx';
import ErrorSummary from '../components/ErrorSummary.jsx';
import FormSuccess from '../components/FormSuccess.jsx';
import ExternalLink from '../components/ExternalLink.jsx';
import useAccessibleForm, { EMAIL_RE } from '../hooks/useAccessibleForm.js';
import { township } from '../content/site.js';

const LABELS = {
  pageUrl: 'Page or document with the problem',
  description: 'Describe the problem',
  assistiveTech: 'Assistive technology or browser you use',
  name: 'Your name',
  email: 'Email address',
  phone: 'Phone number',
  contactMethod: 'How should we contact you',
};

const methods = [
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'none', label: 'No reply needed' },
];

const initial = {
  pageUrl: '', description: '', assistiveTech: '', name: '', email: '', phone: '',
  contactMethod: '', website: '',
};

function validate(v) {
  const e = {};
  if (!v.description.trim()) e.description = 'Describe the problem you had.';
  if (!v.contactMethod) e.contactMethod = 'Choose how we should contact you.';
  if (v.contactMethod === 'email' && !v.email.trim()) e.email = 'Enter your email address, or choose a different contact method.';
  if (v.email && !EMAIL_RE.test(v.email.trim())) e.email = 'Enter an email address in the format name@example.com.';
  if (v.contactMethod === 'phone' && !v.phone.trim()) e.phone = 'Enter your phone number, or choose a different contact method.';
  return e;
}

export default function Accessibility() {
  const form = useAccessibleForm({ initial, validate, endpoint: '/api/accessibility-report' });
  const { values, errors, status } = form;

  return (
    <Page
      title="Accessibility statement"
      lead="Claybanks Township wants everyone to be able to use this website and take part in township services."
    >
      <div className="prose">
        <h2>Our commitment</h2>
        <p>
          We aim for this website to meet the{' '}
          <ExternalLink href="https://www.w3.org/TR/WCAG21/">Web Content Accessibility Guidelines (WCAG) 2.1</ExternalLink>{' '}
          at Level AA. That is the standard required of state and local governments under
          Title II of the Americans with Disabilities Act (ADA).
        </p>

        <h2>What we've done</h2>
        <ul>
          <li>Every page works with a keyboard alone and has a “Skip to main content” link.</li>
          <li>Text and controls meet WCAG color contrast requirements.</li>
          <li>Pages can be zoomed to 400% without content being cut off or needing sideways scrolling.</li>
          <li>Headings, landmarks, and labels are structured for screen readers.</li>
          <li>Forms explain errors in text and move focus to a summary of what to fix.</li>
          <li>Animation is turned off if you've set your device to reduce motion.</li>
          <li>Links to other websites are clearly marked.</li>
        </ul>

        <h2>Known limitations</h2>
        <p>
          Some older documents, such as meeting minutes and forms, are still hosted on the
          previous township website and may not be fully accessible. If you need any document in
          another format, such as large print or an accessible electronic file, we will provide it
          at no cost.
        </p>

        <h2>Other ways to get help</h2>
        <p>
          Call the Township Hall at <a href={`tel:${township.phone.tel}`}>{township.phone.display}</a>,
          visit during office hours ({township.officeHours}), or{' '}
          <Link to="/contact">send us a message</Link>. Michigan Relay users can dial 711.
        </p>
      </div>

      <section aria-labelledby="report" className="section form-section">
        <h2 id="report">Report an accessibility barrier</h2>
        <p>
          Tell us about anything on this site that was hard to use. We aim to respond within five
          business days.
        </p>

        {status === 'success' ? (
          <FormSuccess ref={form.successRef} reference={form.reference} onReset={form.reset}>
            Thank you for telling us. Your report has been sent to the township.
          </FormSuccess>
        ) : (
          <form noValidate onSubmit={form.onSubmit}>
            <ErrorSummary ref={form.summaryRef} errors={errors} labels={LABELS} />
            {status === 'error' && (
              <p className="notice notice--error" role="alert">
                Your report could not be sent. Please try again, or call {township.phone.display}.
              </p>
            )}

            <FormField id="pageUrl" label={LABELS.pageUrl}
              hint="A web address or page name, for example “Tax information”."
              value={values.pageUrl} onChange={form.onChange} error={errors.pageUrl} />
            <FormField id="description" type="textarea" label={LABELS.description} required
              hint="What were you trying to do, and what happened?"
              value={values.description} onChange={form.onChange} error={errors.description} maxLength={5000} />
            <FormField id="assistiveTech" label={LABELS.assistiveTech}
              hint="For example: NVDA with Firefox, VoiceOver on iPhone, screen magnifier."
              value={values.assistiveTech} onChange={form.onChange} error={errors.assistiveTech} />

            <fieldset className="fieldset" aria-describedby={errors.contactMethod ? 'contactMethod-error' : undefined}>
              <legend>
                {LABELS.contactMethod} <span className="field__req">(required)</span>
              </legend>
              {errors.contactMethod && (
                <p id="contactMethod-error" className="field__error">
                  <span className="visually-hidden">Error: </span>{errors.contactMethod}
                </p>
              )}
              {methods.map((m, i) => (
                <div className="radio" key={m.value}>
                  <input
                    type="radio"
                    id={i === 0 ? 'contactMethod' : `contactMethod-${m.value}`}
                    name="contactMethod"
                    value={m.value}
                    checked={values.contactMethod === m.value}
                    onChange={(e) => form.onChange('contactMethod', e.target.value)}
                  />
                  <label htmlFor={i === 0 ? 'contactMethod' : `contactMethod-${m.value}`}>{m.label}</label>
                </div>
              ))}
            </fieldset>

            <FormField id="name" label={LABELS.name} autoComplete="name"
              value={values.name} onChange={form.onChange} error={errors.name} />
            <FormField id="email" type="email" label={LABELS.email} autoComplete="email"
              required={values.contactMethod === 'email'}
              value={values.email} onChange={form.onChange} error={errors.email} />
            <FormField id="phone" type="tel" label={LABELS.phone} autoComplete="tel"
              required={values.contactMethod === 'phone'}
              value={values.phone} onChange={form.onChange} error={errors.phone} />

            <div className="honeypot" aria-hidden="true">
              <label htmlFor="website">Leave this field empty</label>
              <input id="website" name="website" tabIndex={-1} autoComplete="off"
                value={values.website} onChange={(e) => form.onChange('website', e.target.value)} />
            </div>

            <button type="submit" className="button" disabled={status === 'submitting'}>
              {status === 'submitting' ? 'Sending…' : 'Send report'}
            </button>
          </form>
        )}
      </section>
    </Page>
  );
}
