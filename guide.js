// ===== Free guide form (guide.html) =====
// Visitor leaves first name + phone + email + consent.
// 1. We email the lead to you through Web3Forms (WEB3FORMS_ACCESS_KEY is set at the top of script.js).
// 2. EmailJS emails the visitor their guide (the PDF link) and invites them to fill out the quote form.
//    The three EmailJS values below come from your EmailJS account (see the setup steps).
// 3. The page shows a download button straight away, so nobody has to wait for the email.

const EMAILJS_SERVICE_ID = 'service_xwqn1zq';
const EMAILJS_TEMPLATE_ID = 'template_2gzvapz';
const EMAILJS_PUBLIC_KEY = 'rjwXXdF3RJhTAuQ2V';

(function () {
  const form = document.getElementById('guide-form');
  if (!form) return;

  const phone = form.elements.phone;
  const email = form.elements.email;
  const sendBtn = document.getElementById('guide-send');
  const error = document.getElementById('guide-error');
  const SITE = 'https://altiusmindandwellness.com/';

  // Where they came from: guide.html?from=calculator, ?from=blog-<post name>, or ?utm_source=instagram / x
  const params = new URLSearchParams(location.search);
  const where = params.get('from') || '';
  const social = { instagram: 'Instagram', x: 'X (Twitter)', facebook: 'Facebook', flyer: 'Flyer' }[params.get('utm_source')] || '';
  const from = where === 'calculator' ? '2027 price calculator'
             : where.startsWith('blog-') ? 'Blog post: ' + where.slice(5).replace(/-/g, ' ')
             : social;

  // Format the phone number as they type: (555) 555-5555
  phone.addEventListener('input', () => {
    const d = phone.value.replace(/\D/g, '').slice(0, 10);
    phone.value = d.length > 6 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
                : d.length > 3 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : d;
  });

  function problem() {
    if (!form.elements.first_name.value.trim()) return [form.elements.first_name, 'Please enter your first name.'];
    if (phone.value.replace(/\D/g, '').length !== 10) return [phone, 'Please enter a 10-digit phone number.'];
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) return [email, 'Please enter a valid email address.'];
    if (!form.elements.consent.checked) return [form.elements.consent, 'Please check the box so we can send you the guide.'];
    return null;
  }

  // Email the visitor their guide. Never blocks the page: if it fails, they still get the download button.
  async function emailGuide(name, to) {
    if (EMAILJS_PUBLIC_KEY.startsWith('PASTE')) return false;
    try {
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id: EMAILJS_PUBLIC_KEY,
          template_params: {
            to_email: to,
            first_name: name,
            pdf_link: SITE + 'Altius-Health-Plan-Checklist.pdf',
            quote_link: SITE + 'quote.html?type=individual&utm_source=guide-email&utm_medium=email',
          },
        }),
      });
      return res.ok;
    } catch (err) {
      return false;
    }
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = problem();
    error.textContent = bad ? bad[1] : '';
    if (bad) { bad[0].focus(); return; }

    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending…';
    const name = form.elements.first_name.value.trim();
    const to = email.value.trim();
    const payload = {
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: `New guide download: ${name}`,
      from_name: 'Altius website free guide',
      botcheck: form.elements._honey.value,
      'Guide': 'The Health Plan Checklist',
      ...(from ? { 'Found the guide on': from } : {}),
      'First name': name,
      'Phone': phone.value,
      'Email': to,
      'Agreed to calls and texts': `Yes, checked the consent box on ${new Date().toLocaleString('en-US')}`,
      'Consent wording': form.querySelector('.guide-consent span').textContent.trim(),
      replyto: to,
    };
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.success) throw new Error(result.message || res.status);
      // Tell Google a lead came in. Only the form name: never the visitor's answers.
      if (window.gtag) gtag('event', 'generate_lead', { form_name: 'guide' });
    } catch (err) {
      error.innerHTML = 'Sorry, something went wrong. Please try again, or call us at <a href="tel:+19544087710">954-408-7710</a>.';
      sendBtn.disabled = false;
      sendBtn.textContent = 'Get my free guide';
      return;
    }

    const emailed = await emailGuide(name, to);
    document.getElementById('guide-name').textContent = name;
    document.getElementById('guide-email').textContent = to;
    document.getElementById('guide-sent').hidden = !emailed;
    form.hidden = true;
    document.getElementById('guide-done').hidden = false;
  });
})();
