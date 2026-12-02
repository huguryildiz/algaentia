// Contact form endpoint: checks the inquiry and e-mails it to the team through Resend

// Team members who receive every inquiry
const TO = ['ian.akyildiz@algaentia.com', 'bige.unluturk@algaentia.com', 'ugur.yildiz@algaentia.com'];
// Sender address on the verified algaentia.com domain
const FROM = 'Algaentia Website <noreply@algaentia.com>';
// Allowed values of the radio and select fields
const INQUIRIES = ['Academic & Research Collaboration', 'Industry Partnership', 'Technology Development & Licensing', 'Funding & Investment Opportunities', 'Scientific Events & Media Inquiries', 'Other Inquiry'];
const AREAS = ['', 'Algal Communication Networks', 'Internet of Algae', 'Multimodal Sensing and Bio-Cyber Interfaces', 'Sustainable Algal Biotechnology', 'Other'];
// Same e-mail pattern as the form script
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Trim a field, cap its length, and drop line breaks from one-line fields
const clean = (v, max, oneLine = true) => {
  let s = typeof v === 'string' ? v.trim().slice(0, max) : '';
  if (oneLine) s = s.replace(/[\r\n]+/g, ' ');
  return s;
};

// Escape text for the HTML version of the e-mail
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export default async function handler(req, res) {
  // Only form posts are accepted
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  // Vercel parses JSON bodies; fall back to parsing a raw string
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};

  // A filled honeypot means a bot: report success and send nothing
  if (b.website) return res.status(200).json({ ok: true });

  // Read and limit every field
  const f = {
    name: clean(b.name, 200),
    email: clean(b.email, 254),
    org: clean(b.org, 300),
    position: clean(b.position, 200),
    inquiry: clean(b.inquiry, 100),
    area: clean(b.area, 100),
    message: clean(b.message, 10000, false),
  };

  // Reject missing or unknown values
  const bad = !f.name || !EMAIL.test(f.email) || !f.org || !f.message || !INQUIRIES.includes(f.inquiry) || !AREAS.includes(f.area) || b.privacy !== true;
  if (bad) return res.status(400).json({ ok: false, error: 'invalid' });

  // Without the API key the form falls back to the visitor's e-mail program
  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(503).json({ ok: false, error: 'unconfigured' });

  // Plain-text and HTML bodies with the same content
  const rows = [['Full Name', f.name], ['Professional E-mail', f.email], ['Institution / Organisation', f.org], ['Position / Title', f.position || '-'], ['Nature of Inquiry', f.inquiry], ['Area of Interest', f.area || '-']];
  const text = rows.map(([k, v]) => k + ': ' + v).join('\n') + '\n\n' + f.message;
  const html = '<table cellpadding="4">' + rows.map(([k, v]) => '<tr><td><b>' + esc(k) + '</b></td><td>' + esc(v) + '</td></tr>').join('') + '</table><p style="white-space:pre-wrap">' + esc(f.message) + '</p>';

  // Send through the Resend API; replies go straight to the visitor
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: TO, reply_to: f.email, subject: '[Algaentia – ' + f.inquiry + '] ' + f.name + ', ' + f.org, text, html }),
    });
    // Log the provider's answer on failure, without the message content
    if (!r.ok) { console.error('Resend error', r.status, await r.text()); return res.status(502).json({ ok: false, error: 'send' }); }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Resend request failed', err);
    return res.status(502).json({ ok: false, error: 'send' });
  }
}
