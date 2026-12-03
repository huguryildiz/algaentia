// Contact form endpoint: checks the inquiry and e-mails it to the team through Resend

// Branded HTML bodies of the team notification and the visitor confirmation
import { inquiryEmail, confirmEmail } from './_email.js';

// Team members who receive every inquiry
const TO = ['ian.akyildiz@algaentia.com', 'bige.unluturk@algaentia.com', 'hugur.yildiz@algaentia.com', 'ilker.saygili@algaentia.com'];
// Sender address on the verified algaentia.com domain
const FROM = 'Algaentia BioTech Labs <noreply@algaentia.com>';
// Sender and reply address of the confirmation sent to the visitor
const FROM_CONFIRM = 'Algaentia BioTech Labs <noreply@algaentia.com>';
const CONTACT = 'info@algaentia.com';
// Allowed values of the radio and select fields
const INQUIRIES = ['Academic & Research Collaboration', 'Industry Partnership', 'Technology Development & Licensing', 'Funding & Investment Opportunities', 'Scientific Events & Media Inquiries', 'Other Inquiry'];
const AREAS = ['', 'Algal Communication Networks', 'Internet of Algae', 'Multimodal Sensing and Bio-Cyber Interfaces', 'Sustainable Algal Biotechnology', 'Other'];
// Same e-mail pattern as the form script
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Pages allowed to post the form: the site, its Vercel alias, and this deployment's own preview addresses
const ORIGINS = ['https://algaentia.com', 'https://www.algaentia.com', 'https://algaentia.vercel.app',
  ...[process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].filter(Boolean).map((h) => 'https://' + h)];
// Longest wait for the team mail and for the visitor confirmation
const TIMEOUT = 10000;
const TIMEOUT_CONFIRM = 5000;
// Field limits, the same as the maxlength values in the form
const MAX = { name: 200, email: 254, org: 300, position: 200, inquiry: 100, area: 100, message: 10000 };

// Trim a field and drop line breaks from one-line fields; non-text values become empty
const clean = (v, oneLine = true) => {
  let s = typeof v === 'string' ? v.trim() : '';
  if (oneLine) s = s.replace(/[\r\n]+/g, ' ');
  return s;
};

export default async function handler(req, res) {
  // Only form posts are accepted
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  // Only the site's own pages may post; browsers always send Origin on a POST
  if (!ORIGINS.includes(req.headers.origin)) return res.status(403).json({ ok: false, error: 'origin' });
  // The form script sends JSON; anything else is not from the form
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return res.status(415).json({ ok: false, error: 'type' });
  // Vercel parses JSON bodies; fall back to parsing a raw string
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  if (!b || typeof b !== 'object' || Array.isArray(b)) b = {};

  // A filled honeypot means a bot: report success and send nothing
  if (b.cf_hp) return res.status(200).json({ ok: true });

  // Read every field; the message keeps its line breaks
  const f = {
    name: clean(b.name),
    email: clean(b.email),
    org: clean(b.org),
    position: clean(b.position),
    inquiry: clean(b.inquiry),
    area: clean(b.area),
    message: clean(b.message, false),
  };

  // A field over its limit is refused rather than cut short
  if (Object.keys(MAX).some((k) => f[k].length > MAX[k])) return res.status(400).json({ ok: false, error: 'too_long' });

  // Reject missing or unknown values
  const bad = !f.name || !EMAIL.test(f.email) || !f.org || !f.message || !INQUIRIES.includes(f.inquiry) || !AREAS.includes(f.area) || b.privacy !== true;
  if (bad) return res.status(400).json({ ok: false, error: 'invalid' });

  // Without the API key the form falls back to the visitor's e-mail program
  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(503).json({ ok: false, error: 'unconfigured' });

  // Plain-text and HTML bodies with the same content
  const rows = [['Full Name', f.name], ['Professional E-mail', f.email], ['Institution / Organization', f.org], ['Position / Title', f.position || '-'], ['Nature of Inquiry', f.inquiry], ['Area of Interest', f.area || '-']];
  const text = rows.map(([k, v]) => k + ': ' + v).join('\n') + '\n\n' + f.message;
  const html = inquiryEmail(f);

  // Send through the Resend API; replies go straight to the visitor
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT),
      body: JSON.stringify({ from: FROM, to: TO, reply_to: f.email, subject: '[Algaentia – ' + f.inquiry + '] ' + f.name + ', ' + f.org, text, html }),
    });
    // Log the provider's answer on failure, without the message content
    if (!r.ok) { console.error('Resend error', r.status, await r.text()); return res.status(502).json({ ok: false, error: 'send' }); }
  } catch (err) {
    console.error('Resend request failed', err);
    return res.status(502).json({ ok: false, error: 'send' });
  }

  // Confirmation to the visitor; it holds no free text from the form, and a failure here
  // only gets logged because the team already has the inquiry
  const ctext = 'Thank you for getting in touch.\n\nWe have received your message through the contact form on algaentia.com, and it is now with our research team. A member of the team will reply to you directly. If you would like to add anything in the meantime, write to ' + CONTACT + '.\n\nNature of inquiry: ' + f.inquiry + (f.area ? '\nArea of interest: ' + f.area : '') + '\n\nKind regards,\nThe Algaentia BioTech Labs team\n\nYou received this e-mail because this address was entered in the contact form on algaentia.com. If you did not send a message, you can ignore it.';
  try {
    const c = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_CONFIRM),
      body: JSON.stringify({ from: FROM_CONFIRM, to: [f.email], reply_to: CONTACT, subject: 'We have received your message – Algaentia BioTech Labs', text: ctext, html: confirmEmail(f, CONTACT) }),
    });
    if (!c.ok) console.error('Resend confirmation error', c.status, await c.text());
  } catch (err) {
    console.error('Resend confirmation request failed', err);
  }
  return res.status(200).json({ ok: true });
}
