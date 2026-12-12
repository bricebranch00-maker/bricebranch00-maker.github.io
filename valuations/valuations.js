/* Iron Roots & Co. stamp valuation intake form.
   Works out the tier and price on the page, checks every required field, and
   sends the completed request by email through FormSubmit. If sending fails,
   the page offers an email button and a copy button as a fallback. */
(function () {
  var d = document;
  var form = d.getElementById('intake-form');
  if (!form) return;
  var countEl = d.getElementById('f-count');
  var tierEl = d.getElementById('f-tier');
  var valueEl = d.getElementById('f-value');
  var estTier = d.getElementById('est-tier');
  var estPrice = d.getElementById('est-price');
  var estDetail = d.getElementById('est-detail');
  var errors = d.getElementById('form-errors');
  var result = d.getElementById('form-result');
  var resultH = d.getElementById('result-h');
  var resultMsg = d.getElementById('result-msg');
  var fallback = d.getElementById('result-fallback');
  var summaryEl = d.getElementById('intake-summary');
  var copyBtn = d.getElementById('copy-intake');
  var mailtoBtn = d.getElementById('mailto-intake');
  var copyStatus = d.getElementById('copy-status');
  var submitBtn = form.querySelector('button[type="submit"]');
  var honey = d.getElementById('f-honey');

  var INTAKE_EMAIL = 'antiqueohio003@outlook.com';
  var ENDPOINT = 'https://formsubmit.co/ajax/' + INTAKE_EMAIL;
  var SUBJECT = 'Iron Roots & Co. \u2014 New Stamp Valuation Intake Request';
  var TERMS_VERSION = 'December 11, 2026';

  var FIRST_100 = 50;
  var EXTRA_100 = 45.99;
  var BULK_BASE = 75;

  function money(n) { return '$' + n.toFixed(2); }
  function hundreds(n) { return Math.ceil(n / 100); }
  function round2(n) { return Math.round(n * 100) / 100; }
  function overHundredPrice(n) { return round2(FIRST_100 + EXTRA_100 * (hundreds(n) - 1)); }
  function bulkPrice(n) { return round2(BULK_BASE + overHundredPrice(n)); }
  function extraText(n) {
    var extra = hundreds(n) - 1;
    if (extra <= 0) return '$50.00 for the first 100 stamps';
    return '$50.00 for the first 100 stamps + ' + extra + ' \u00d7 $45.99 for each additional 100';
  }
  function reviewChoice() {
    return form.querySelector('input[name="review_type"]:checked');
  }
  function isMail() {
    var r = reviewChoice();
    return !!(r && r.value === 'Mail-In Physical Review');
  }
  function photoLimit(n) {
    if (n === 1) return 'Digital photo limit: front and back, up to 2 photos.';
    if (n <= 4) return 'Digital photo limit: front and back of each, up to 8 photos.';
    if (n <= 15) return 'Digital photo limit: front and back of each, up to 30 photos.';
    if (n <= 100) return 'Digital photo limit: front and back of each, up to 200 photos.';
    return 'Digital photo limit: front and back of each, up to 2 photos per stamp.';
  }
  function tierForCount(n) {
    if (n === 1) return { name: '1 stamp', price: 3.75 };
    if (n <= 4) return { name: '2\u20134 stamps', price: 5.99 };
    if (n <= 15) return { name: '5\u201315 stamps', price: 15.99 };
    if (n <= 100) return { name: '16\u2013100 stamps', price: 50 };
    return { name: 'More than 100 stamps', price: overHundredPrice(n), detail: extraText(n) + '.' };
  }
  function readCount() {
    var v = countEl.value.trim();
    if (!v) return null;
    var n = Number(v);
    if (!isFinite(n) || n < 1 || Math.floor(n) !== n) return NaN;
    return n;
  }
  function readValue() {
    var v = valueEl ? valueEl.value.trim() : '';
    if (!v) return null;
    var n = Number(v);
    if (!isFinite(n) || n < 0) return NaN;
    return Math.round(n * 100) / 100;
  }
  var lastEstimate = '';

  function update() {
    var n = readCount();
    var choice = tierEl.value;
    var mail = isMail();
    lastEstimate = '';
    if (n === null && choice !== 'bulk') {
      estTier.textContent = 'Enter the number of stamps to see your tier.';
      estPrice.innerHTML = '&mdash;';
      estDetail.textContent = '';
      return;
    }
    if (typeof n === 'number' && isNaN(n)) {
      estTier.textContent = 'Please enter a whole number of stamps, 1 or more.';
      estPrice.innerHTML = '&mdash;';
      estDetail.textContent = '';
      return;
    }
    var tierName, price, detail = '';
    if (choice === 'bulk') {
      tierName = 'Large bulk orders';
      if (n === null) {
        estTier.textContent = tierName;
        estPrice.textContent = '$75.00 base + $50.00 for the first 100';
        estDetail.textContent = 'Plus $45.99 for each additional 100 stamps. Enter your stamp count for an estimate. The exact fee is quoted in writing after we review your intake form. Insured return shipping is included in the $75.00 base bulk fee.';
        lastEstimate = 'Large bulk orders: $75.00 base + $50.00 for the first 100 + $45.99 per additional 100 (quoted after review)';
        return;
      }
      price = bulkPrice(n);
      detail = '$75.00 base bulk fee + ' + extraText(n) + '. The exact fee is quoted in writing after we review your intake form. Insured return shipping is included in the $75.00 base bulk fee.';
    } else {
      var t = tierForCount(n);
      tierName = t.name;
      price = t.price;
      detail = t.detail || '';
      var ranges = { t1: [1, 1], t2: [2, 4], t3: [5, 15], t4: [16, 100], t5: [101, Infinity] };
      if (ranges[choice]) {
        var r = ranges[choice];
        if (n < r[0] || n > r[1]) {
          detail = (detail ? detail + ' ' : '') + 'Your stamp count falls in the ' + t.name + ' tier, so the estimate follows your stamp count.';
        }
      }
      if (!mail) detail = (detail ? detail + ' ' : '') + photoLimit(n);
      if (n > 100) detail += ' For large orders of 100 or more stamps sent by mail, return shipping is covered by us when confirmed during intake approval.';
    }
    estTier.textContent = tierName + ' \u00b7 ' + n.toLocaleString('en-US') + (n === 1 ? ' stamp' : ' stamps');
    estPrice.textContent = money(price);
    estDetail.textContent = detail.trim();
    lastEstimate = tierName + ': ' + money(price) + (choice === 'bulk' ? ' (quoted after review)' : '');
  }

  ['input', 'change'].forEach(function (ev) { form.addEventListener(ev, update); });
  update();

  var dateEl = d.getElementById('f-date');
  function todayText() {
    return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/New_York' });
  }
  if (dateEl) dateEl.value = todayText();

  function stamp() {
    var now = new Date();
    var day = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/New_York' });
    var time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
    return day + ', ' + time + ' ET';
  }

  var ACKS = {
    scope: 'I understand this service provides a collector identification and market-value estimate, not a certified, tax, estate, legal, or insurance appraisal, and not professional philatelic expertizing, authentication, or grading.',
    terms: 'I have read and agree to the Valuation Terms & Liability Protection, including transit coverage limits, limits on liability while stamps are in Iron Roots & Co.\u2019s possession, and prepayment requirements. I acknowledge and agree that Iron Roots & Co. is not liable for loss, theft, or damage in transit beyond the coverage the carrier provides up to the declared value.',
    mail: 'I confirm I will not mail any items until my request is approved, paid, and I receive my prepaid shipping label.',
    own: 'I confirm that I legally own these stamps or have full authority to submit them for review.'
  };
  var ESIGN = 'By typing my full legal name, I consent to electronic records and agree this is my legally binding electronic signature.';

  function declaredText() {
    var v = readValue();
    if (v === null || isNaN(v)) return 'Not provided';
    return money(v);
  }

  function collect() {
    var review = reviewChoice();
    return {
      prepared: stamp(),
      name: d.getElementById('f-name').value.trim(),
      email: d.getElementById('f-email').value.trim(),
      review: review ? review.value : '',
      count: readCount(),
      declared: declaredText(),
      estimate: lastEstimate || 'See pricing page',
      tierChoice: tierEl.options[tierEl.selectedIndex].text,
      notes: d.getElementById('f-notes').value.trim() || 'None',
      signature: d.getElementById('f-signature').value.trim(),
      date: dateEl ? dateEl.value : todayText()
    };
  }

  function buildSummary(c) {
    return [
      'Iron Roots & Co. - Stamp Identification & Valuation',
      'Intake Request',
      'Prepared: ' + c.prepared,
      'Terms version: ' + TERMS_VERSION,
      '',
      'Name: ' + c.name,
      'Email: ' + c.email,
      'Type of review: ' + c.review,
      'Number of stamps: ' + c.count,
      'Customer declared value: ' + c.declared,
      'Tier selected: ' + c.tierChoice,
      'Estimated fee: ' + c.estimate,
      'Notes: ' + c.notes,
      '',
      'Confirmed:',
      '- ' + ACKS.scope,
      '- ' + ACKS.terms,
      '- ' + ACKS.mail,
      '- ' + ACKS.own,
      '',
      'Electronic signature: ' + c.signature,
      ESIGN,
      'Date: ' + c.date
    ].join('\n');
  }

  function buildPayload(c) {
    return {
      _subject: SUBJECT,
      _template: 'table',
      _captcha: 'false',
      _honey: honey ? honey.value : '',
      _replyto: c.email,
      'Prepared': c.prepared,
      'Terms version': TERMS_VERSION,
      'Name': c.name,
      'Email': c.email,
      'Type of review': c.review,
      'Number of stamps': String(c.count),
      'Customer declared value': c.declared,
      'Tier selected': c.tierChoice,
      'Estimated fee': c.estimate,
      'Notes': c.notes,
      'Confirmed - estimate only': ACKS.scope,
      'Agreed - terms and liability': ACKS.terms,
      'Confirmed - no mailing before label': ACKS.mail,
      'Confirmed - ownership': ACKS.own,
      'Electronic signature': c.signature,
      'E-SIGN consent': ESIGN,
      'Signature date': c.date
    };
  }

  function showFallback(c, summary) {
    resultH.textContent = 'Your intake request could not be sent automatically.';
    resultMsg.textContent = 'Nothing has reached us yet. Please use one of the options below so we receive your request.';
    if (summaryEl) summaryEl.value = summary;
    if (mailtoBtn) {
      mailtoBtn.href = 'mailto:' + INTAKE_EMAIL + '?subject=' + encodeURIComponent(SUBJECT) + '&body=' + encodeURIComponent(summary);
    }
    if (copyStatus) copyStatus.textContent = '';
    fallback.hidden = false;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var problems = [];
    var name = d.getElementById('f-name');
    var email = d.getElementById('f-email');
    var ackScope = d.getElementById('f-ack-scope');
    var agree = d.getElementById('f-ack-terms');
    var ackMail = d.getElementById('f-ack-mail');
    var ackOwn = d.getElementById('f-ack-own');
    var signature = d.getElementById('f-signature');
    var n = readCount();
    var dv = readValue();
    if (!name.value.trim()) problems.push('Please enter your name.');
    if (!email.value.trim() || !email.checkValidity()) problems.push('Please enter a valid email address.');
    if (!reviewChoice()) problems.push('Please choose a digital photo review or a mail-in physical review.');
    if (n === null || isNaN(n)) problems.push('Please enter the number of stamps as a whole number, 1 or more.');
    if (isMail() && dv === null) problems.push('Please enter the declared value of your stamps for a mail-in review.');
    if (dv !== null && isNaN(dv)) problems.push('Please enter the declared value as a dollar amount, such as 150 or 150.00.');
    if (!ackScope.checked) problems.push('Please confirm that you understand this service is an estimate, not an appraisal.');
    if (!agree.checked) problems.push('Please read and agree to the Valuation Terms & Liability Protection.');
    if (!ackMail.checked) problems.push('Please confirm that you will not mail any items before you receive your prepaid shipping label.');
    if (!ackOwn.checked) problems.push('Please confirm that you own these stamps or have full authority to submit them.');
    if (!signature.value.trim()) problems.push('Please type your full legal name as your electronic signature.');
    else if (name.value.trim() && signature.value.trim().toLowerCase() !== name.value.trim().toLowerCase()) problems.push('Your electronic signature should match the name entered above.');
    if (problems.length) {
      errors.hidden = false;
      errors.textContent = problems.join(' ');
      result.hidden = true;
      return;
    }
    errors.hidden = true;
    update();
    var c = collect();
    var summary = buildSummary(c);
    result.hidden = false;
    fallback.hidden = true;
    resultH.textContent = 'Sending your intake request\u2026';
    resultMsg.textContent = 'Please wait a moment.';
    result.focus();

    if (honey && honey.value) return; // likely an automated submission

    if (typeof fetch !== 'function') { showFallback(c, summary); return; }
    if (submitBtn) submitBtn.disabled = true;
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(buildPayload(c)),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        var ok = res.ok && (data.success === true || data.success === 'true');
        if (ok) {
          resultH.textContent = 'Thank you. Your intake request has been sent.';
          resultMsg.textContent = 'We will review it and reply to you by email with the next steps. Please do not mail any stamps until your request is approved, your invoice is paid, and you receive your prepaid shipping label.';
          form.querySelectorAll('input, select, textarea, button').forEach(function (el) {
            if (el.type !== 'button' && el !== submitBtn) el.readOnly = (el.tagName !== 'SELECT' && el.type !== 'checkbox' && el.type !== 'radio') ? true : el.readOnly;
          });
          if (submitBtn) submitBtn.disabled = true;
        } else {
          showFallback(c, summary);
        }
      });
    }).catch(function () {
      showFallback(c, summary);
    }).then(function () {
      clearTimeout(timer);
      if (submitBtn && resultH.textContent.indexOf('Thank you') !== 0) submitBtn.disabled = false;
    });
  });

  function fallbackCopy() {
    summaryEl.focus();
    summaryEl.select();
    var ok = false;
    try { ok = d.execCommand('copy'); } catch (err) { ok = false; }
    return ok;
  }
  if (copyBtn && summaryEl) {
    copyBtn.addEventListener('click', function () {
      function done(ok) {
        copyStatus.textContent = ok
          ? 'Copied. Now paste it into an email to us using the Email My Intake Request button.'
          : 'The summary is selected. Press Ctrl+C (or tap and hold, then Copy) to copy it, then paste it into an email to us.';
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summaryEl.value).then(function () { done(true); }, function () { done(fallbackCopy()); });
      } else {
        done(fallbackCopy());
      }
    });
  }
})();
