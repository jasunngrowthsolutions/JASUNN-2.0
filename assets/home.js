// JASUNN homepage. Everything here works without 3D; the enquiry machine loads afterwards when the device can run it.
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('#currentYear').textContent = new Date().getFullYear();

  /* ---------- opening: a real count between the braces, then the name, then it lifts. Tap or key skips. Once per visit ---------- */
  var opening = $('#opening'), num = $('#openNum'), parts = 0, shown = 0, t0 = performance.now(), opened = !root.classList.contains('opening');
  function openUp() {
    if (opened) return; opened = true; try { sessionStorage.setItem('jasunn_seen', '1'); } catch (e) {}
    root.classList.add('lift'); setTimeout(function () { root.classList.remove('opening', 'lift'); }, 750);
  }
  function loaded() { parts++; }
  function count(now) {
    if (opened) return; var late = now - t0 > 2600, goal = late || parts >= 3 ? 100 : parts * 30 + Math.min(9, (now - t0) / 200);
    shown = Math.min(goal, shown + Math.max(.8, (goal - shown) * .09)); num.textContent = Math.round(shown); opening.style.setProperty('--p', shown / 100);
    if (shown >= 99.5) { opening.classList.add('named'); setTimeout(openUp, 750); } else requestAnimationFrame(count);
  }
  if (!opened) { opening.addEventListener('pointerdown', openUp); addEventListener('keydown', openUp, { once: true }); addEventListener('wheel', openUp, { once: true, passive: true }); requestAnimationFrame(count); }
  loaded(); if (document.fonts) document.fonts.ready.then(loaded); else loaded();

  /* came in on a link to a section, and has not touched the page yet */
  var arriving = true; ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (n) { addEventListener(n, function () { arriving = false; }, { once: true, passive: true }); });

  /* ---------- menu ---------- */
  var menu = $('#menu');
  $('#menuOpen').addEventListener('click', function () { menu.showModal(); });
  $('#menuClose').addEventListener('click', function () { menu.close(); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { menu.close(); }); });

  /* ---------- header colour and phone bar ---------- */
  var machine = $('#machine'), bar = $('#sticky'), book = $('#book-call'), head = $('#siteHeader'), ticking = false;
  function onScroll() {
    ticking = false; var on = machine.getBoundingClientRect().bottom < 60; head.classList.toggle('solid', on); bar.classList.toggle('solid', machine.getBoundingClientRect().bottom < innerHeight);
    var past = book.getBoundingClientRect().top < innerHeight * .75; bar.classList.toggle('off', past); bar.inert = past;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();

  /* ---------- package lists: open where there is room to compare ---------- */
  if (matchMedia('(min-width: 900px)').matches) $$('.inc').forEach(function (d) { d.open = true; });
  $$('[data-select]').forEach(function (b) { b.addEventListener('click', function () { $$('.lead-form input[name="lookingFor"]').forEach(function (r) { r.checked = r.value === b.dataset.select; }); }); });

  /* ---------- the visitor's own website: name and trade, kept in this browser tab only ---------- */
  var mk = $('#mkName'), picks = $$('input[name="trade"]'), mine = { name: '', trade: 'factory' }, touched = false, scene3d = null, WORD = { factory: 'a factory', builder: 'a builder', clinic: 'a clinic', studio: 'an interior studio', shop: 'a shop' };
  try { var kept = JSON.parse(sessionStorage.getItem('jasunn_mine') || 'null'); if (kept && WORD[kept.trade]) { mine = { name: String(kept.name).slice(0, 28), trade: kept.trade }; touched = true; } } catch (e) {}
  function label() { return mine.name.trim() || 'Your Business'; }
  function showMine() {
    var n = mine.name.trim(); $('#yoursName').textContent = n || 'yours';
    $('#yoursGo').href = 'https://wa.me/918556991550?text=' + encodeURIComponent('Hi Harshdeep, I saw ' + (n ? n + ' (' + WORD[mine.trade] + ')' : WORD[mine.trade]) + ' as a 3D website on your homepage and would like to make it real.');
    var f = $('#home-business'); if (f && (!f.value || f.value === f.dataset.mine)) { f.value = n; f.dataset.mine = n; }
    if (touched) try { sessionStorage.setItem('jasunn_mine', JSON.stringify(mine)); } catch (e) {}
  }
  mk.value = mine.name; picks.forEach(function (r) { r.checked = r.value === mine.trade; r.addEventListener('change', function () { touched = true; mine.trade = r.value; if (scene3d) scene3d.dress(r.value); showMine(); }); });
  mk.addEventListener('focus', function () { touched = true; }); mk.addEventListener('input', function () { touched = true; mine.name = mk.value; if (scene3d) scene3d.name(label()); showMine(); }); mk.addEventListener('keydown', function (e) { if (e.key === 'Enter') mk.blur(); });
  showMine();

  /* ---------- ad attribution: runs on every page, because visitors often land on a page without a form ---------- */
  // first landing wins per key; session-only storage (cleared when the tab closes); never sends empty values
  var attr = {};
  try {
    attr = JSON.parse(sessionStorage.getItem('jasunn_attr') || 'null') || {};
    var qs = new URLSearchParams(location.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'].forEach(function (k) { var v = (qs.get(k) || '').trim(); if (v && !attr[k]) attr[k] = v.slice(0, 150); });
    sessionStorage.setItem('jasunn_attr', JSON.stringify(attr));
  } catch (e) {}

    /* ---------- lead forms (one component: project + audit variants) ---------- */
  var ENDPOINT = 'data:,' /* sample: enquiries are not sent */;
  var WA_NUM = '918556991550';
  // package buttons -> sensible defaults (visitor can change them)
  var PKG = {
    'Business Launch (₹19,999 + GST)': { lookingFor: 'New Business Website', budget: '₹19,999 - ₹34,999' },
    'Business Professional (₹34,999 + GST)': { lookingFor: 'New Business Website', budget: '₹19,999 - ₹34,999' },
    'Business Growth (₹59,999 + GST)': { lookingFor: 'New Business Website', budget: '₹35,000 - ₹59,999' },
    'Care (₹3,500/month + GST)': { lookingFor: 'Care Plan', budget: 'Monthly plan' }, 'Care Plus (₹6,500/month + GST)': { lookingFor: 'Care Plan', budget: 'Monthly plan' }, 'Grow Foundation (₹14,999/month + GST)': { lookingFor: 'Grow: Monthly Marketing', budget: 'Monthly plan' }, 'Grow Campaigns (₹24,999/month + GST)': { lookingFor: 'Grow: Monthly Marketing', budget: 'Monthly plan' }
  };
  var QPKG = { launch: 'Business Launch (₹19,999 + GST)', professional: 'Business Professional (₹34,999 + GST)', growth: 'Business Growth (₹59,999 + GST)', care: 'Care (₹3,500/month + GST)', 'care-plus': 'Care Plus (₹6,500/month + GST)', 'grow-foundation': 'Grow Foundation (₹14,999/month + GST)', 'grow-campaigns': 'Grow Campaigns (₹24,999/month + GST)' };
  var forms = $$('.lead-form');
  function applyPackage(name) {
    var d = PKG[name]; if (!d) return;
    forms.forEach(function (f) {
      f.elements['package'].value = name;
      ['lookingFor', 'budget'].forEach(function (k) {
        if (!d[k] || !f.elements[k] || !f.elements[k].length) return;
        $$('input[name="' + k + '"]', f).forEach(function (r) { r.checked = r.value === d[k]; });
      });
    });
  }
  $$('[data-select-package]').forEach(function (btn) { btn.addEventListener('click', function () { applyPackage(btn.getAttribute('data-select-package')); }); });
  try { var qp = new URLSearchParams(location.search).get('package'); if (qp && QPKG[qp.toLowerCase()]) applyPackage(QPKG[qp.toLowerCase()]); } catch (e) {}

  function normMobile(v) { var d = String(v || '').replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1); return /^[6-9]\d{9}$/.test(d) ? d : null; }
  function okEmail(v) { v = String(v || '').trim(); return v.length <= 120 && /^[^\s@<>()"',;:]+@[^\s@<>()"',;:]+\.[A-Za-z]{2,}$/.test(v); }
  // Only short, known-safe backend validation messages are shown to visitors; anything else gets a generic message.
  function publicError(e) { return (typeof e === 'string' && /^(Please|Server error)[^<>{}\\]{3,140}$/.test(e)) ? e : ''; }
  function val(f, n) { var el = f.elements[n]; if (!el) return ''; if (el.length && el[0] && el[0].type === 'radio') { var c = $('input[name="' + n + '"]:checked', f); return c ? c.value : ''; } return String(el.value || '').trim(); }

  forms.forEach(function (form) {
    var card = form.closest('.form-card'), fb = $('.form-feedback', form), success = $('.lf-success', card);
    var steps = $$('.lf-step', form), count = $('.lf-count b', form), bar = $('.lf-bar i', form), recap = $('.lf-recap', form);
    // Messages are always rendered as plain text (textContent); the optional WhatsApp link is built as a DOM node.
    function say(msg, focusEl, waHref) {
      fb.textContent = msg;
      if (waHref) {
        var a = document.createElement('a'); a.href = waHref; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'send it on WhatsApp';
        fb.appendChild(document.createTextNode(' Please try again, or ')); fb.appendChild(a); fb.appendChild(document.createTextNode(' instead.'));
      }
      fb.className = 'form-feedback is-error is-shown';
      $$('[aria-invalid]', form).forEach(function (x) { x.removeAttribute('aria-invalid'); });
      if (focusEl) { focusEl.setAttribute('aria-invalid', 'true'); focusEl.focus(); }
    }
    function clear() { fb.className = 'form-feedback'; fb.textContent = ''; }
    function label(n) { var c = $('input[name="' + n + '"]:checked', form); return c ? (c.nextElementSibling ? c.nextElementSibling.textContent : c.value) : ''; }
    function go(n) {
      steps.forEach(function (s) { s.hidden = s.dataset.step !== String(n); });
      if (count) count.textContent = n; if (bar) bar.style.transform = 'scaleX(' + (n / 2) + ')';
      form.dataset.step = n; clear();
      var first = $('.lf-step[data-step="' + n + '"] input:not([type=hidden]), .lf-step[data-step="' + n + '"] button', form);
      if (n === 2 && recap) recap.textContent = [label('lookingFor'), label('budget'), label('timeline')].join(': ');
      if (first && n === 2) setTimeout(function () { first.focus(); }, 30);
    }
    if (steps.length) go(1);
    $$('.lf-chip input', form).forEach(function (r) { r.addEventListener('change', function () { r.closest('.lf-q').removeAttribute('aria-invalid'); clear(); }); });
    var next = $('.lf-next', form), back = $('.lf-back', form);
    if (next) next.addEventListener('click', function () {
      var missing = ['lookingFor', 'budget', 'timeline'].filter(function (k) { return !val(form, k); })[0];
      if (missing) { var q = $('input[name="' + missing + '"]', form).closest('.lf-q'); say('Please choose an option for "' + $('legend', q).textContent + '".'); q.setAttribute('aria-invalid', 'true'); $('input', q).focus(); return; }
      go(2);
    });
    if (back) back.addEventListener('click', function () { go(1); var c = $('.lf-chip input:checked', form); if (c) c.focus(); });
    var mob = form.elements['mobile'], em = form.elements['email'];
    if (mob) mob.addEventListener('blur', function () { if (mob.value && !normMobile(mob.value)) mob.setAttribute('aria-invalid', 'true'); else mob.removeAttribute('aria-invalid'); });
    if (em) em.addEventListener('blur', function () { if (em.value.trim() && !okEmail(em.value)) em.setAttribute('aria-invalid', 'true'); else em.removeAttribute('aria-invalid'); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.dataset.busy) return;
      if (steps.length && form.dataset.step !== '2') { if (next) next.click(); return; }
      var data = {
        name: val(form, 'name'), business: val(form, 'business'), mobile: val(form, 'mobile'),
        lookingFor: val(form, 'lookingFor'), budget: val(form, 'budget'), timeline: val(form, 'timeline'),
        websiteUrl: val(form, 'websiteUrl'), package: val(form, 'package'), website_hp: val(form, 'website_hp'),
        page: location.pathname
      };
      var email = val(form, 'email');
      if (email) data.email = email;
      Object.keys(attr).forEach(function (k) { if (attr[k]) data[k] = attr[k]; });
      if (data.website_hp) return;
      if (form.elements['websiteUrl'] && data.websiteUrl.length < 4) return say('Please enter your website address.', form.elements['websiteUrl']);
      if (data.name.length < 2) return say('Please enter your full name.', form.elements['name']);
      if (data.business.length < 2) return say('Please enter your business name.', form.elements['business']);
      var m = normMobile(data.mobile); if (!m) return say('Please enter a valid 10-digit mobile number, for example 98765 43210.', form.elements['mobile']);
      if (email && !okEmail(email)) return say('Please enter a valid email address, for example you@business.com, or leave it empty.', form.elements['email']);
      data.mobile = '+91' + m;   // email and utm_term go to their own columns (Apps Script v4+)

      var btn = $('.lf-submit', form), btnHtml = btn.innerHTML;
      form.dataset.busy = '1'; btn.disabled = true; btn.textContent = 'Sending...'; clear();
      var waText = 'Hi Harshdeep, I just sent an enquiry on your website.\n\nName: ' + data.name + '\nBusiness: ' + data.business +
        (data.lookingFor && data.lookingFor !== 'Free Website Audit' ? '\nLooking for: ' + data.lookingFor + '\nBudget: ' + data.budget + '\nStart: ' + data.timeline : '') +
        (data.websiteUrl ? '\nFree audit for: ' + data.websiteUrl : '') + (data.package ? '\nPackage: ' + data.package : '');
      function done(ref) {
        form.hidden = true; success.hidden = false;
        $('.lf-ref', success).textContent = ref; $('.lf-who', success).textContent = ', ' + data.name.split(' ')[0];
        $('.lf-wa', success).href = 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(waText + '\nReference: ' + ref);
        var h = card.querySelector('h2, h3'); if (h) h.hidden = true; var intro = h && h.nextElementSibling; if (intro && intro.tagName === 'P') intro.hidden = true;
        success.focus();
        try { if (window._jasunnPixelInited && window.fbq) fbq('track', 'Lead', { content_name: data.lookingFor || 'Enquiry', content_category: data.budget || '' }); } catch (err) {}
        try { if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { lead_type: data.lookingFor, budget: data.budget, timeline: data.timeline }); } catch (err) {}
      }
      function fail(msg) {
        say(publicError(msg) || 'We could not save your enquiry just now.', null, 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(waText));
      }
      var ctrl = 'AbortController' in window ? new AbortController() : null, timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);
      // text/plain keeps this a "simple" request (no CORS preflight), so Apps Script can answer with readable JSON
      fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data), signal: ctrl ? ctrl.signal : undefined, redirect: 'follow' })
        .then(function (r) { return r.json(); })
        .then(function (res) { if (res && res.ok) done(res.leadId); else fail(res && res.error); })
        .catch(function () { fail(); })
        .then(function () { clearTimeout(timer); delete form.dataset.busy; btn.disabled = false; btn.innerHTML = btnHtml; });
    });
  });


  /* the form is much taller than the thank-you note: keep the note on screen when it replaces the form */
  $$('.lf-success').forEach(function (s) { new MutationObserver(function () { if (!s.hidden) s.scrollIntoView({ block: 'center', behavior: 'auto' }); }).observe(s, { attributes: true, attributeFilter: ['hidden'] }); });

  /* ---------- 3D: only on a real GPU, after the page is readable. ?3d=on forces it, ?3d=off shows the stills ---------- */
  var q = new URLSearchParams(location.search).get('3d');
  function capable() {
    if (q === 'off') return false; if (q === 'on') return true;
    if ((navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory < 2)) return false;
    try {
      var gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!gl) return false;
      var info = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)), lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext(); return !/swiftshader|llvmpipe|software|basic render/i.test(name);
    } catch (e) { return false; }
  }
  function start3d() {
    if (!capable()) return loaded();
    import('./machine.js').then(function (m) {
      var hero = $('#hero'), pit = $('#catchers'), view = $('#view'), play = $('.play'), slider = $('#brace'), go = $('#catch'), hud = $('#hud'), end = $('#result'), was = 'idle';
      /* 3D makes the story longer: keep whatever the visitor is looking at where it is */
      var seen = scrollY > 40 ? $$('main > *').filter(function (e) { return !e.hidden && e.getBoundingClientRect().bottom > 90; })[0] : null, wasTop = seen && seen.getBoundingClientRect().top;
      function keep() { var aim = arriving && location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (aim) return aim.scrollIntoView({ behavior: 'instant' }); if (!seen || seen === machine) return; root.style.overflowAnchor = 'none'; var d = seen.getBoundingClientRect().top - wasTop; if (Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' }); }
      root.classList.add('live'); keep();
      var api = window.__machine = m.start({ view: view, story: $$('.beat', machine), labels: $$('.tray', view), layers: $$('.lay', view), name: label(), trade: mine.trade, words: $$('.words', machine), play: play, calm: calm, onScore: function (g) {
        var on = g.mode === 'play', over = g.mode === 'won' || g.mode === 'lost'; root.classList.toggle('playing', on || over); root.classList.toggle('over', over);
        $('#miss').textContent = g.slipped ? g.slipped + (g.slipped === 1 ? ' enquiry' : ' enquiries') + ' slipped away while you read this' : 'Enquiries are slipping away';
        $('#got').textContent = g.caught + ' of ' + g.goal; $('#left').textContent = g.slipped + ' of ' + g.lives;
        if (over && was !== g.mode) { $('b', end).textContent = g.mode === 'won' ? 'You caught all ' + g.goal + '.' : g.lives + ' slipped away.'; $('span', end).textContent = g.mode === 'won' ? 'Now picture a website doing that while you sleep.' : 'It is hard to catch every one by hand. That is the job we take over.'; end.focus({ preventScroll: true }); }
        was = g.mode;
      } });
      play.hidden = calm; loaded(); scene3d = api; $('#make').hidden = false; $('#yours').hidden = false; $('#press').hidden = false; keep(); requestAnimationFrame(function () { root.style.overflowAnchor = ''; }); [120, 500].forEach(function (t) { setTimeout(function () { if (arriving && location.hash.length > 1) keep(); root.style.overflowAnchor = ''; }, t); }); dispatchEvent(new Event('resize'));
      /* until someone touches it, show each trade once */
      var tour = ['builder', 'clinic', 'studio', 'shop', 'factory'], lap = 0, tick = calm ? 0 : setInterval(function () {
        if (touched || lap >= tour.length) return clearInterval(tick); if (document.hidden || scrollY > innerHeight * .4) return;
        mine.trade = tour[lap++]; picks.forEach(function (r) { r.checked = r.value === mine.trade; }); api.dress(mine.trade); showMine();
      }, 5200);
      /* drag the website to turn it */
      [hero, $('#stage')].forEach(function (el) {
        var id = null, x = 0; el.addEventListener('pointerdown', function (e) { if (e.target.closest('a,button,input,label')) return; id = e.pointerId; x = e.clientX; touched = true; api.grab(true); });
        addEventListener('pointermove', function (e) { if (e.pointerId !== id) return; api.turn((e.clientX - x) / 220); x = e.clientX; }); ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function (e) { if (e.pointerId === id) { id = null; api.grab(false); } }); });
      });
      /* one canvas, two places: it moves to the closing section when that comes near */
      new IntersectionObserver(function (e) { var on = e[e.length - 1].isIntersecting; if (on) api.mount($('#stage'), true); else api.mount(view, false); }, { rootMargin: '30% 0px' }).observe($('#yours'));
      var press = $('#press'); new IntersectionObserver(function (e, o) { if (!e[e.length - 1].isIntersecting) return; o.disconnect(); try { window.__seal = m.startSeal({ view: $('#seal'), calm: calm }); $('#seal').addEventListener('lost', function () { press.hidden = true; }); } catch (x) { press.hidden = true; } }, { rootMargin: '60% 0px' }).observe(press);
      function begin() { scrollTo({ top: pit.getBoundingClientRect().top + scrollY + 2, behavior: 'instant' }); api.play(); slider.value = 0; slider.focus({ preventScroll: true }); }
      go.addEventListener('click', begin); $('#again').addEventListener('click', begin); $('#stop').addEventListener('click', function () { api.stop(); go.focus({ preventScroll: true }); });
      view.addEventListener('lost', function () { root.classList.remove('live', 'playing', 'over'); play.hidden = true; $('#make').hidden = $('#yours').hidden = true; });
      slider.addEventListener('input', function () { api.aim = slider.value / 100; });
      var down = false, follow = function (e) { if (api.mode !== 'play' || e.target === slider) return; if (e.pointerType === 'mouse' || down) { api.point(e.clientX); slider.value = Math.round(api.aim * 100); } };
      pit.addEventListener('pointermove', follow); pit.addEventListener('pointerdown', function (e) { if (e.target.closest('a,button')) return; down = true; follow(e); });
      ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function () { down = false; }); });
      if (!calm && matchMedia('(pointer: fine)').matches) addEventListener('pointermove', function (e) { api.look(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); }, { passive: true });
    }).catch(function (e) { root.classList.remove('live'); loaded(); console.warn('3D view unavailable', e); });
  }
  function soon() { if (window.requestIdleCallback) requestIdleCallback(start3d, { timeout: 900 }); else setTimeout(start3d, 150); }
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon);
})();

/* ---------- cookie consent + conditional analytics (GA4, Clarity, Meta Pixel) ---------- */
(function () {
  var banner = document.getElementById('cookieBanner');
  var acceptBtn = document.getElementById('cookieAccept');
  var declineBtn = document.getElementById('cookieDecline');
  var prefsLink = document.getElementById('cookiePreferencesLink');
  var KEY = 'jasunn_analytics_consent';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function remove(k) { try { localStorage.removeItem(k); } catch (e) {} }

  function loadGA() {
    if (window.gaLoaded) return; window.gaLoaded = true;
    try {
      var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=G-DZSS99Y1QH'; document.head.appendChild(s);
      window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', 'G-DZSS99Y1QH');
    } catch (e) {}
  }
  function loadClarity() {
    if (window.clarityLoaded) return; window.clarityLoaded = true;
    try {
      (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(window, document, 'clarity', 'script', 'z4dryjkx5t');
    } catch (e) {}
  }
  function disableClarity() { try { window.clarity = function () {}; } catch (e) {} }
  function loadPixel() {
    if (window._jasunnPixelInited) return;
    try {
      if (typeof window.jasunnLoadPixel === 'function') window.jasunnLoadPixel();
    } catch (e) {}
  }
  var ctaTracked = false;
  function setupCTATracking() {
    if (ctaTracked) return; ctaTracked = true;
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a'); if (!a) return;
      var href = a.getAttribute('href') || '', type = href.indexOf('wa.me') !== -1 ? 'whatsapp' : (href.indexOf('tel:') === 0 ? 'telephone' : (href.indexOf('mailto:') === 0 ? 'email' : null));
      if (!type) return;
      if (typeof window.gtag === 'function') window.gtag('event', 'cta_click', { cta_type: type });
      try { if (window._jasunnPixelInited && window.fbq) fbq('track', 'Contact', { method: type }); } catch (err) {}
    });
  }
  function show() { if (!banner) return; banner.classList.add('is-visible'); banner.removeAttribute('aria-hidden'); }
  function hide() { if (!banner) return; banner.classList.remove('is-visible'); banner.setAttribute('aria-hidden', 'true'); }
  function accept() { loadGA(); loadClarity(); loadPixel(); setupCTATracking(); }
  if (acceptBtn) acceptBtn.addEventListener('click', function () { set(KEY, 'accepted'); hide(); accept(); });
  if (declineBtn) declineBtn.addEventListener('click', function () { set(KEY, 'declined'); hide(); disableClarity(); });
  if (prefsLink) prefsLink.addEventListener('click', function (e) { e.preventDefault(); remove(KEY); show(); if (acceptBtn) acceptBtn.focus(); });
  if (!banner || !acceptBtn || !declineBtn) return;
  var saved = get(KEY);
  if (saved === 'accepted') { accept(); return; }
  if (saved === 'declined') { disableClarity(); return; }
  /* ask once the visitor moves past the opening, so it never covers the game. Nothing loads before a choice */
  addEventListener('scroll', function ask() { if (scrollY > innerHeight * .7) { removeEventListener('scroll', ask); show(); } }, { passive: true });
})();
