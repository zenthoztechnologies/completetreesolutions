/* Complete Tree Solutions — site interactions */
(function () {
  'use strict';

  var EMAIL = 'completetreesolutions@aol.com';
  var WHATSAPP = '447837485587';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function waLink(text) { return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text); }
  function mailLink(subject, body) {
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- Header state, call bar, back to top ---------- */
  var header = $('#header');
  var callbar = $('#callbar');
  var toTop = $('#to-top');
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) header.classList.toggle('is-stuck', y > 50);
    if (callbar) callbar.classList.toggle('is-on', y > 300);
    if (toTop) toTop.classList.toggle('is-on', y > 700);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Mobile navigation ---------- */
  var burger = $('#burger');
  var nav = $('#nav');

  function setNav(open) {
    if (!nav || !burger) return;
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('nav-open', open);
  }
  if (burger && nav) {
    burger.addEventListener('click', function () {
      setNav(burger.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setNav(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) setNav(false);
    });
  }

  /* ---------- Scroll reveal ---------- */
  var reveals = $all('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- FAQ: one open at a time ---------- */
  var faqItems = $all('.faq details');
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqItems.forEach(function (other) { if (other !== item) other.open = false; });
    });
  });

  /* ---------- Footer year ---------- */
  $all('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Quote builder (home page) ---------- */
  var builder = $('#builder');
  if (builder) {
    var out = $('#builder-msg');
    var waBtn = $('#builder-wa');
    var mailBtn = $('#builder-mail');

    var buildMessage = function () {
      var jobs = $all('input[name="job"]:checked', builder).map(function (i) { return i.value; });
      var size = $('input[name="size"]:checked', builder);
      var when = $('input[name="when"]:checked', builder);
      var pc = $('#builder-pc').value.trim();

      var lines = ['Hi Scott, I\'d like a quote for some tree work.', ''];
      lines.push('Job: ' + (jobs.length ? jobs.join(', ') : 'not sure yet – would like some advice'));
      if (size) lines.push('Size: ' + size.value);
      if (when) lines.push('Timing: ' + when.value);
      if (pc) lines.push('Postcode / area: ' + pc.toUpperCase());
      lines.push('', 'I can send photos if that helps.');
      return lines.join('\n');
    };

    var updateBuilder = function () {
      var msg = buildMessage();
      if (out) out.textContent = msg;
      if (waBtn) waBtn.href = waLink(msg);
      if (mailBtn) mailBtn.href = mailLink('Quote request from the website', msg);
    };

    builder.addEventListener('change', updateBuilder);
    builder.addEventListener('input', updateBuilder);
    updateBuilder();
  }

  /* ---------- Contact form ---------- */
  var form = $('#quote-form');
  if (form) {
    var status = $('#form-status');
    var serviceSelect = form.elements['service'];

    // Pre-select a service when arriving from a link like contact.html?service=hedges
    try {
      var wanted = new URLSearchParams(window.location.search).get('service');
      if (wanted && serviceSelect) {
        $all('option', serviceSelect).forEach(function (opt) {
          if (opt.getAttribute('data-key') === wanted) serviceSelect.value = opt.value;
        });
      }
    } catch (err) { /* ignore */ }

    var rules = {
      name: function (v) { return v.trim().length >= 2 ? '' : 'Please enter your name.'; },
      phone: function (v) {
        var digits = v.replace(/\D/g, '');
        return digits.length >= 10 && digits.length <= 14 ? '' : 'Please enter a phone number we can reach you on.';
      },
      email: function (v) {
        if (!v.trim()) return '';
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'That email address doesn\'t look right.';
      },
      message: function (v) { return v.trim().length >= 10 ? '' : 'Please tell us a little about the job – a sentence or two is fine.'; }
    };

    var validateField = function (name) {
      var input = form.elements[name];
      if (!input || !rules[name]) return true;
      var msg = rules[name](input.value);
      var field = input.closest('.field');
      var errorEl = field ? $('.err', field) : null;
      if (field) field.classList.toggle('has-error', !!msg);
      if (errorEl) errorEl.textContent = msg;
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    };

    Object.keys(rules).forEach(function (name) {
      var input = form.elements[name];
      if (!input) return;
      input.addEventListener('blur', function () { validateField(name); });
      input.addEventListener('input', function () {
        var field = input.closest('.field');
        if (field && field.classList.contains('has-error')) validateField(name);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var via = (e.submitter && e.submitter.value) || 'email';

      var firstInvalid = null;
      Object.keys(rules).forEach(function (name) {
        if (!validateField(name) && !firstInvalid) firstInvalid = form.elements[name];
      });
      if (firstInvalid) { firstInvalid.focus(); return; }

      var data = {
        name: form.elements['name'].value.trim(),
        phone: form.elements['phone'].value.trim(),
        email: form.elements['email'].value.trim(),
        postcode: form.elements['postcode'].value.trim(),
        service: serviceSelect ? serviceSelect.value : '',
        message: form.elements['message'].value.trim()
      };

      var lines = ['Hi Scott,', '', data.message, '', '—', 'Name: ' + data.name, 'Phone: ' + data.phone];
      if (data.email) lines.push('Email: ' + data.email);
      if (data.postcode) lines.push('Postcode / area: ' + data.postcode);
      if (data.service) lines.push('Service: ' + data.service);
      lines.push('', 'Sent from the Complete Tree Solutions website');
      var body = lines.join('\n');

      var subject = 'Quote request' + (data.service ? ' – ' + data.service : '') + ' (' + data.name + ')';
      var link = via === 'whatsapp' ? waLink(body) : mailLink(subject, body);
      var appName = via === 'whatsapp' ? 'WhatsApp' : 'your email app';

      if (status) {
        status.hidden = false;
        status.innerHTML = 'Thanks, ' + escapeHtml(data.name.split(' ')[0]) + ' – ' + appName +
          ' should now open with your message ready to send. If nothing happens, ' +
          '<a href="' + link.replace(/"/g, '&quot;') + '" target="_blank" rel="noopener">tap here to open it</a>, ' +
          'or call <a href="tel:+441384824537">01384 824537</a>.';
        status.focus();
      }

      if (via === 'whatsapp') window.open(link, '_blank', 'noopener');
      else window.location.href = link;
    });
  }
})();
