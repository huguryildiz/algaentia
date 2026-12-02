// HTML e-mail for a contact-form inquiry; the underscore keeps this file from becoming a route

// Public address that serves the logo image
const SITE = 'https://algaentia.com';
// Brand colours, matching the theme variables in site.css
const C = { navy: '#14286b', deep: '#0d1b4a', leaf: '#79c043', green: '#2f6b1f', ink: '#1d2630', muted: '#56636f', line: '#d8e3dd', band: '#eef6f3', bg: '#f3f6f2' };
// Font stacks: e-mail clients rarely load web fonts, so each has safe fallbacks
const SERIF = "'Newsreader', Georgia, 'Times New Roman', serif";
const SANS = "'Manrope', 'Segoe UI', Helvetica, Arial, sans-serif";

// Escape text for HTML
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// One label/value row of the details table
const row = (k, v, last) =>
  '<tr><td style="padding:14px 0;' + (last ? '' : 'border-bottom:1px solid ' + C.line + ';') + 'width:42%;vertical-align:top;font:600 11px/1.4 ' + SANS + ';letter-spacing:.08em;text-transform:uppercase;color:' + C.muted + ';">' + esc(k) + '</td>' +
  '<td style="padding:14px 0;' + (last ? '' : 'border-bottom:1px solid ' + C.line + ';') + 'vertical-align:top;font:500 15px/1.5 ' + SANS + ';color:' + C.ink + ';">' + v + '</td></tr>';

// Build the full HTML document for one inquiry
export function inquiryEmail(f) {
  // Received time in Istanbul, written out in English
  const when = new Date().toLocaleString('en-GB', { timeZone: 'Europe/Istanbul', dateStyle: 'long', timeStyle: 'short' }) + ' (TRT)';
  // Reply link pre-fills a subject line
  const reply = 'mailto:' + encodeURIComponent(f.email) + '?subject=' + encodeURIComponent('Re: ' + f.inquiry + ' – Algaentia BioTech Labs');
  // Hidden preview text shown in the inbox list
  const pre = f.name + ' (' + f.org + ') wrote about ' + f.inquiry.toLowerCase() + '.';
  // Details rows; the e-mail address is a link
  const rows = [
    ['Professional e-mail', '<a href="mailto:' + esc(f.email) + '" style="color:' + C.navy + ';text-decoration:underline;">' + esc(f.email) + '</a>'],
    ['Institution / organisation', esc(f.org)],
    ['Position / title', esc(f.position || '–')],
    ['Area of interest', esc(f.area || '–')],
    ['Received', esc(when)],
  ];

  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>New inquiry</title>' +
    // Small-screen tweaks for clients that read <style>
    '<style>@media (max-width:620px){.card{width:100%!important;border-radius:0!important}.pad{padding-left:24px!important;padding-right:24px!important}.h1{font-size:26px!important}.btn a{display:block!important}}</style>' +
    '</head><body style="margin:0;padding:0;background:' + C.bg + ';-webkit-text-size-adjust:100%;">' +
    // Inbox preview text, hidden in the body
    '<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">' + esc(pre) + '&#8203;&nbsp;'.repeat(40) + '</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:' + C.bg + ';"><tr><td align="center" style="padding:32px 12px;">' +
    // Card
    '<table role="presentation" class="card" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid ' + C.line + ';">' +
    // Gradient accent line: blue to leaf green, like the logo
    '<tr><td style="height:4px;line-height:4px;font-size:0;background:' + C.leaf + ';background-image:linear-gradient(90deg,#2b8fd6,' + C.leaf + ');">&nbsp;</td></tr>' +
    // Header: logo and brand name
    '<tr><td class="pad" style="padding:28px 40px 24px;">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>' +
    '<td style="vertical-align:middle;padding-right:14px;"><img src="' + SITE + '/mark.png" width="48" height="38" alt="Algaentia" style="display:block;border:0;width:48px;height:38px;"></td>' +
    '<td style="vertical-align:middle;font:600 18px/1.2 ' + SERIF + ';color:' + C.deep + ';">Algaentia <span style="font-weight:400;color:' + C.muted + ';">BioTech Labs</span></td>' +
    '</tr></table></td></tr>' +
    // Hero band: inquiry type, sender name and organisation
    '<tr><td class="pad" style="padding:36px 40px 34px;background:' + C.deep + ';background-image:linear-gradient(135deg,' + C.deep + ' 0%,' + C.navy + ' 100%);">' +
    '<div style="font:700 11px/1 ' + SANS + ';letter-spacing:.16em;text-transform:uppercase;color:' + C.leaf + ';margin:0 0 14px;">New website inquiry</div>' +
    '<div class="h1" style="font:400 30px/1.15 ' + SERIF + ';color:#ffffff;margin:0 0 6px;">' + esc(f.name) + '</div>' +
    '<div style="font:500 15px/1.5 ' + SANS + ';color:#dfe8f2;margin:0 0 20px;">' + esc(f.position ? f.position + ', ' + f.org : f.org) + '</div>' +
    '<span style="display:inline-block;padding:7px 14px;border-radius:999px;background:rgba(121,192,67,.16);border:1px solid rgba(121,192,67,.55);font:600 13px/1 ' + SANS + ';color:#cfe8b8;">' + esc(f.inquiry) + '</span>' +
    '</td></tr>' +
    // Message
    '<tr><td class="pad" style="padding:36px 40px 8px;">' +
    '<div style="font:700 11px/1 ' + SANS + ';letter-spacing:.16em;text-transform:uppercase;color:' + C.green + ';margin:0 0 14px;">Message</div>' +
    '<div style="padding:22px 24px;background:' + C.band + ';border-left:3px solid ' + C.leaf + ';border-radius:0 10px 10px 0;font:400 16px/1.7 ' + SANS + ';color:' + C.ink + ';white-space:pre-wrap;word-break:break-word;">' + esc(f.message) + '</div>' +
    '</td></tr>' +
    // Reply button
    '<tr><td class="pad btn" style="padding:28px 40px 8px;">' +
    '<a href="' + reply + '" style="display:inline-block;padding:14px 26px;border-radius:10px;background:' + C.navy + ';font:700 15px/1 ' + SANS + ';color:#ffffff;text-decoration:none;text-align:center;">Reply to ' + esc(f.name.split(' ')[0]) + ' &rarr;</a>' +
    '<div style="font:400 13px/1.5 ' + SANS + ';color:' + C.muted + ';margin:12px 0 0;">Replying to this e-mail also goes straight to the sender.</div>' +
    '</td></tr>' +
    // Details table
    '<tr><td class="pad" style="padding:30px 40px 36px;">' +
    '<div style="font:700 11px/1 ' + SANS + ';letter-spacing:.16em;text-transform:uppercase;color:' + C.green + ';margin:0 0 4px;">Details</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + rows.map(([k, v], i) => row(k, v, i === rows.length - 1)).join('') + '</table>' +
    '</td></tr>' +
    // Footer
    '<tr><td class="pad" style="padding:22px 40px;background:' + C.band + ';border-top:1px solid ' + C.line + ';font:400 12px/1.6 ' + SANS + ';color:' + C.muted + ';">' +
    'Sent from the contact form on <a href="' + SITE + '" style="color:' + C.navy + ';text-decoration:none;font-weight:600;">algaentia.com</a>. The sender accepted the privacy policy when submitting.' +
    '</td></tr>' +
    '</table></td></tr></table></body></html>';
}

// Confirmation sent to the visitor; it repeats only checked values, never free text,
// so the form cannot be used to send someone else arbitrary content from our domain
export function confirmEmail(f, contact) {
  // Hidden preview text shown in the inbox list
  const pre = 'We have received your message and will get back to you soon.';
  // Summary rows: both values come from fixed lists in contact.js
  const rows = [['Nature of inquiry', esc(f.inquiry)]];
  if (f.area) rows.push(['Area of interest', esc(f.area)]);

  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>We have received your message</title>' +
    // Small-screen tweaks for clients that read <style>
    '<style>@media (max-width:620px){.card{width:100%!important;border-radius:0!important}.pad{padding-left:24px!important;padding-right:24px!important}.h1{font-size:26px!important}}</style>' +
    '</head><body style="margin:0;padding:0;background:' + C.bg + ';-webkit-text-size-adjust:100%;">' +
    // Inbox preview text, hidden in the body
    '<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">' + pre + '</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:' + C.bg + ';"><tr><td align="center" style="padding:32px 12px;">' +
    // Card
    '<table role="presentation" class="card" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid ' + C.line + ';">' +
    // Gradient accent line
    '<tr><td style="height:4px;line-height:4px;font-size:0;background:' + C.leaf + ';background-image:linear-gradient(90deg,#2b8fd6,' + C.leaf + ');">&nbsp;</td></tr>' +
    // Header: logo and brand name
    '<tr><td class="pad" style="padding:28px 40px 24px;">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>' +
    '<td style="vertical-align:middle;padding-right:14px;"><img src="' + SITE + '/mark.png" width="48" height="38" alt="Algaentia" style="display:block;border:0;width:48px;height:38px;"></td>' +
    '<td style="vertical-align:middle;font:600 18px/1.2 ' + SERIF + ';color:' + C.deep + ';">Algaentia <span style="font-weight:400;color:' + C.muted + ';">BioTech Labs</span></td>' +
    '</tr></table></td></tr>' +
    // Hero band
    '<tr><td class="pad" style="padding:40px 40px 38px;background:' + C.deep + ';background-image:linear-gradient(135deg,' + C.deep + ' 0%,' + C.navy + ' 100%);">' +
    '<div style="font:700 11px/1 ' + SANS + ';letter-spacing:.16em;text-transform:uppercase;color:' + C.leaf + ';margin:0 0 14px;">Message received</div>' +
    '<div class="h1" style="font:400 30px/1.2 ' + SERIF + ';color:#ffffff;margin:0;">Thank you for getting in touch.</div>' +
    '</td></tr>' +
    // Body text
    '<tr><td class="pad" style="padding:36px 40px 8px;font:400 16px/1.7 ' + SANS + ';color:' + C.ink + ';">' +
    '<p style="margin:0 0 16px;">We have received your message through the contact form, and it is now with our research team.</p>' +
    '<p style="margin:0;">A member of the team will reply to you directly. If you would like to add anything in the meantime, write to <a href="mailto:' + contact + '" style="color:' + C.navy + ';font-weight:600;">' + contact + '</a>.</p>' +
    '</td></tr>' +
    // Summary of the checked fields
    '<tr><td class="pad" style="padding:30px 40px 36px;">' +
    '<div style="font:700 11px/1 ' + SANS + ';letter-spacing:.16em;text-transform:uppercase;color:' + C.green + ';margin:0 0 4px;">Your inquiry</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + rows.map(([k, v], i) => row(k, v, i === rows.length - 1)).join('') + '</table>' +
    '</td></tr>' +
    // Sign-off
    '<tr><td class="pad" style="padding:0 40px 36px;font:400 16px/1.6 ' + SANS + ';color:' + C.ink + ';">' +
    'Kind regards,<br><span style="font:600 17px/1.6 ' + SERIF + ';color:' + C.deep + ';">The Algaentia BioTech Labs team</span>' +
    '</td></tr>' +
    // Footer: why this was sent and what to do if it was not you
    '<tr><td class="pad" style="padding:22px 40px;background:' + C.band + ';border-top:1px solid ' + C.line + ';font:400 12px/1.6 ' + SANS + ';color:' + C.muted + ';">' +
    'You received this e-mail because this address was entered in the contact form on <a href="' + SITE + '" style="color:' + C.navy + ';text-decoration:none;font-weight:600;">algaentia.com</a>. If you did not send a message, you can ignore it.' +
    '</td></tr>' +
    '</table></td></tr></table></body></html>';
}
