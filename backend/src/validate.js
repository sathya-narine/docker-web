const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RECIPIENTS = ['general', 'park', 'supervisor', 'clerk', 'treasurer', 'zoning'];
const METHODS = ['email', 'phone', 'none'];

const str = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Server-side validation mirrors the client so errors are never only in JS.
export function validateContact(body) {
  const v = {
    recipient: str(body.recipient, 20),
    name: str(body.name, 120),
    email: str(body.email, 200),
    phone: str(body.phone, 30),
    subject: str(body.subject, 200),
    message: str(body.message, 5000),
  };
  const errors = {};
  if (!RECIPIENTS.includes(v.recipient)) errors.recipient = 'Choose who should receive your message.';
  if (!v.name) errors.name = 'Enter your name.';
  if (!EMAIL_RE.test(v.email)) errors.email = 'Enter an email address in the format name@example.com.';
  if (v.phone && v.phone.replace(/\D/g, '').length < 10) errors.phone = 'Enter a 10-digit phone number.';
  if (!v.message) errors.message = 'Enter your message.';
  return { values: v, errors };
}

export function validateAccessibility(body) {
  const v = {
    pageUrl: str(body.pageUrl, 500),
    description: str(body.description, 5000),
    assistiveTech: str(body.assistiveTech, 200),
    name: str(body.name, 120),
    email: str(body.email, 200),
    phone: str(body.phone, 30),
    contactMethod: str(body.contactMethod, 10),
  };
  const errors = {};
  if (!v.description) errors.description = 'Describe the problem you had.';
  if (!METHODS.includes(v.contactMethod)) errors.contactMethod = 'Choose how we should contact you.';
  if (v.contactMethod === 'email' && !v.email) errors.email = 'Enter your email address, or choose a different contact method.';
  if (v.email && !EMAIL_RE.test(v.email)) errors.email = 'Enter an email address in the format name@example.com.';
  if (v.contactMethod === 'phone' && !v.phone) errors.phone = 'Enter your phone number, or choose a different contact method.';
  return { values: v, errors };
}
