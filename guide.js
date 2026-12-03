// ===== Free guide form (guide.html) =====
// Visitor leaves first name + phone + consent; we email it to you through Web3Forms
// (WEB3FORMS_ACCESS_KEY is set at the top of script.js), then show the link to the guide.

(function () {
  const form = document.getElementById('guide-form');
  if (!form) return;

  const phone = form.elements.phone;
  const sendBtn = document.getElementById('guide-send');
  const error = document.getElementById('guide-error');
  // Where they clicked through from: guide.html?from=calculator or ?from=blog-<post name>
  const where = new URLSearchParams(location.search).get('from') || '';
  const from = where === 'calculator' ? '2027 price calculator'
             : where.startsWith('blog-') ? 'Blog post: ' + where.slice(5).replace(/-/g, ' ')
             : '';

  // Format the phone number as they type: (555) 555-5555
  phone.addEventListener('input', () => {
    const d = phone.value.replace(/\D/g, '').slice(0, 10);
    phone.value = d.length > 6 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
                : d.length > 3 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : d;
  });

  function problem() {
    if (!form.elements.first_name.value.trim()) return [form.elements.first_name, 'Please enter your first name.'];
    if (phone.value.replace(/\D/g, '').length !== 10) return [phone, 'Please enter a 10-digit phone number.'];
    if (!form.elements.consent.checked) return [form.elements.consent, 'Please check the box so we can send you the guide.'];
    return null;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = problem();
    error.textContent = bad ? bad[1] : '';
    if (bad) { bad[0].focus(); return; }

    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending…';
    const name = form.elements.first_name.value.trim();
    const payload = {
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: `New guide download: ${name}`,
      from_name: 'Altius website free guide',
      botcheck: form.elements._honey.value,
      'Guide': 'The Health Plan Checklist',
      ...(from ? { 'Found the guide on': from } : {}),
      'First name': name,
      'Phone': phone.value,
      'Agreed to calls and texts': `Yes, checked the consent box on ${new Date().toLocaleString('en-US')}`,
      'Consent wording': form.querySelector('.guide-consent span').textContent.trim(),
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
      document.getElementById('guide-name').textContent = name;
      form.hidden = true;
      document.getElementById('guide-done').hidden = false;
    } catch (err) {
      error.innerHTML = 'Sorry, something went wrong. Please try again, or call us at <a href="tel:+19544087710">954-408-7710</a>.';
      sendBtn.disabled = false;
      sendBtn.textContent = 'Get my free guide';
    }
  });
})();
