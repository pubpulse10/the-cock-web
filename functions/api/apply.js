// Cloudflare Pages Function: POST /api/apply
//
// The job application form on /job-opportunities posts here. The application
// is emailed to the pub (enquire@the-cock.co.uk) through Brevo, with the CV
// attached if one was sent. Nothing is stored: no database, no file kept.
//
// Set in the Pages project's environment variables (production), NEVER in the
// repo:
//   BREVO_API_KEY   secret. A Brevo API v3 key that may send transactional
//                   email (the PubPulse one). Without it the form answers
//                   "not set up" and the page offers the email link instead.
// Optional plain variables:
//   APPLY_TO        where applications go     (default enquire@the-cock.co.uk)
//   SENDER_EMAIL    the "from" address        (default info@pubpulse.co.uk)
//
// The "from" address must be a sender Brevo has authenticated. the-cock.co.uk
// is not set up in Brevo, pubpulse.co.uk is, so mail is sent FROM the PubPulse
// address with the applicant as Reply-To: pressing Reply answers the applicant.
//
// Spam: a hidden box real people never fill, a minimum time on the page, and
// the post must come from this site. No CAPTCHA, on purpose: an applicant
// should not have to fight one. If spam becomes a problem add Turnstile here,
// as pubpulse-web's functions/api/subscribe.js does.

const APPLY_TO = 'enquire@the-cock.co.uk';
const SENDER_EMAIL = 'info@pubpulse.co.uk';
const CV_MAX_BYTES = 5 * 1024 * 1024;
const CV_TYPES = ['pdf', 'doc', 'docx', 'odt', 'rtf', 'txt', 'jpg', 'jpeg', 'png'];
const GENDERS = ['Male', 'Female'];
const HOURS = ['Part time', 'Full time', 'Either'];
const ROLES = ['Pub manager', 'Part time bar staff', 'Full time bar staff', 'Cook'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_HOSTS = ['www.the-cock.co.uk', 'the-cock.co.uk', 'the-cock-web.pages.dev', 'localhost', '127.0.0.1'];

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** One line of text from the form: trimmed, no line breaks, capped. */
const line = (form, name, max = 200) =>
  String(form.get(name) ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);

function base64(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(out);
}

function fromThisSite(request) {
  const origin = request.headers.get('origin') || request.headers.get('referer') || '';
  try {
    const host = new URL(origin).hostname;
    return ALLOWED_HOSTS.includes(host) || host.endsWith('.the-cock-web.pages.dev');
  } catch {
    return false;
  }
}

export async function onRequestPost({ request, env }) {
  if (!fromThisSite(request)) return json({ ok: false, error: 'Please send the form from our website.' }, 403);

  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, error: 'We could not read the form. Please try again.' }, 400);
  }

  // Bots: the hidden box is filled, or the form came back in under 3 seconds.
  // Answer as if it worked so they learn nothing.
  const started = Number(form.get('started') || 0);
  if (line(form, 'hp_field') || !started || Date.now() - started < 3000) return json({ ok: true });

  const a = {
    name: line(form, 'name', 120),
    email: line(form, 'email', 200),
    phone: line(form, 'phone', 40),
    address1: line(form, 'address1'),
    address2: line(form, 'address2'),
    town: line(form, 'town', 100),
    county: line(form, 'county', 100),
    postcode: line(form, 'postcode', 12),
    dob: line(form, 'dob', 10),
    gender: line(form, 'gender', 10),
    hours: line(form, 'hours', 20),
    from: line(form, 'available_from', 10),
    role: line(form, 'role', 40),
    about: String(form.get('about') ?? '').trim().slice(0, 5000),
  };

  const problems = [];
  if (!a.name) problems.push('your name');
  if (!EMAIL_RE.test(a.email)) problems.push('a valid email address');
  if (!a.phone) problems.push('your phone number');
  const dobTime = /^\d{4}-\d{2}-\d{2}$/.test(a.dob) ? Date.parse(a.dob + 'T00:00:00Z') : NaN;
  if (!(dobTime > Date.parse('1900-01-01T00:00:00Z') && dobTime < Date.now())) problems.push('your date of birth');
  if (a.gender && !GENDERS.includes(a.gender)) problems.push('a gender from the list');
  if (!HOURS.includes(a.hours)) problems.push('the hours you want');
  if (a.role && !ROLES.includes(a.role)) problems.push('a position from the list');
  if (a.from && !/^\d{4}-\d{2}-\d{2}$/.test(a.from)) problems.push('a valid "available from" date');
  if (form.get('consent') !== '1') problems.push('the tick to say we may use your details for this application');
  if (problems.length) return json({ ok: false, error: 'Please give us ' + problems.join(', ') + '.' }, 400);

  let attachment = null;
  const cv = form.get('cv');
  if (cv && typeof cv === 'object' && cv.size > 0) {
    const ext = (cv.name.split('.').pop() || '').toLowerCase();
    if (!CV_TYPES.includes(ext)) {
      return json({ ok: false, error: 'Your CV needs to be a PDF, Word document, text file or photo.' }, 400);
    }
    if (cv.size > CV_MAX_BYTES) return json({ ok: false, error: 'Your CV is too large. Please keep it under 5 MB.' }, 400);
    const safeName = cv.name.replace(/[^A-Za-z0-9._ -]/g, '_').slice(-80) || 'cv.' + ext;
    attachment = { name: safeName, content: base64(new Uint8Array(await cv.arrayBuffer())) };
  }

  const key = String(env.BREVO_API_KEY || '').trim();
  if (!key) {
    console.error('Job application form is not set up: BREVO_API_KEY is missing from the Pages environment.');
    return json({ ok: false, unconfigured: true, error: 'The form is not switched on yet. Please email us instead.' }, 503);
  }

  const ukDate = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      new Date(Date.UTC(y, m - 1, d)),
    );
  };
  const address = [a.address1, a.address2, a.town, a.county, a.postcode].filter(Boolean).join(', ');
  const rows = [
    ['Name', a.name],
    ['Email', a.email],
    ['Phone', a.phone],
    ['Address', address || 'Not given'],
    ['Date of birth', ukDate(a.dob)],
    ['Gender', a.gender || 'Not given'],
    ['Hours wanted', a.hours],
    ['Available from', a.from ? ukDate(a.from) : 'Not given'],
    ['Best suited for', a.role || 'Not given'],
    ['CV', attachment ? 'Attached: ' + attachment.name : 'None sent'],
  ];
  const about = a.about || 'Nothing written.';

  const payload = {
    sender: { name: 'The Cock website', email: String(env.SENDER_EMAIL || SENDER_EMAIL).trim() },
    to: [{ email: String(env.APPLY_TO || APPLY_TO).trim(), name: 'The Cock' }],
    replyTo: { email: a.email, name: a.name },
    subject: `Job application: ${a.name} (${a.role || a.hours})`,
    textContent:
      'A job application from the website.\n\n' +
      rows.map(([k, v]) => `${k}: ${v}`).join('\n') +
      `\n\nAbout them and their pub experience:\n${about}\n\n` +
      'Press Reply to answer the applicant.\n',
    htmlContent:
      '<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:16px;line-height:1.5;color:#1f2937;max-width:620px">' +
      '<p>A job application from the website.</p>' +
      '<table style="border-collapse:collapse">' +
      rows
        .map(
          ([k, v]) =>
            `<tr><td style="padding:4px 14px 4px 0;color:#6b7280;vertical-align:top;white-space:nowrap">${esc(k)}</td>` +
            `<td style="padding:4px 0"><strong>${esc(v)}</strong></td></tr>`,
        )
        .join('') +
      '</table>' +
      '<p style="margin-top:18px;color:#6b7280">About them and their pub experience:</p>' +
      `<p style="white-space:pre-line">${esc(about)}</p>` +
      '<p style="color:#6b7280;font-size:14px">Press Reply to answer the applicant.</p></div>',
    ...(attachment ? { attachment: [attachment] } : {}),
  };

  let resp;
  try {
    resp = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error('Job application: could not reach Brevo', String(err));
    return json({ ok: false, error: 'We could not send your application just now. Please try again, or email us.' }, 502);
  }
  if (!resp.ok) {
    let detail = '';
    try {
      detail = await resp.text();
    } catch {
      /* ignore */
    }
    console.error('Job application: Brevo refused the email', resp.status, detail.slice(0, 500));
    return json({ ok: false, error: 'We could not send your application just now. Please try again, or email us.' }, 502);
  }
  return json({ ok: true });
}

// Anything but POST: there is nothing to see here.
export const onRequestGet = () => json({ ok: false, error: 'Not found' }, 404);
