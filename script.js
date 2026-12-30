(() => {
  // ===== CONFIG =====
  const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/BLRWQDAN9Z';

  // Add the label of the published link, never raw visitor parameters.
  function withChecklistSource(lead) {
    if (typeof URLSearchParams !== 'function') return lead;
    const params = new URLSearchParams(location.search);
    const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
    if (one('utm_campaign') !== 'start27') return lead;
    const labels = new Map([
      ["max_1/channel", "MAX · Клуб директоров: бизнес, маркетинг и менеджмент"],
      ["max_2/channel", "MAX · SalesValue / Коммерческий директор на удалёнке"],
      ["max_3/channel", "MAX · HR за работой"],
      ["max_4/channel", "MAX · B2B Маркетинг: от хаоса к системе"],
      ["qr/offline", "QR-код"],
      ["vk/post", "ВКонтакте"],
      ["partner/referral", "Партнёр"],
      ["maps/profile", "Карты"],
      ["message/reply", "Личное сообщение"],
      ["checklist/referral", "Памятка без метки площадки"]
    ]);
    const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
    return channel ? { ...lead, 'Метка источника': channel } : lead;
  }

  // ===== UTILS =====
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Sticky header
  const header = document.getElementById('header');
  const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Burger
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  burger?.addEventListener('click', () => {
    burger.classList.toggle('is-open');
    nav.classList.toggle('is-open');
  });
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('is-open');
    nav.classList.remove('is-open');
  }));

  // Phone mask
  document.querySelectorAll('input[type="tel"]').forEach(input => {
    input.addEventListener('input', e => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.startsWith('8')) v = '7' + v.slice(1);
      if (!v.startsWith('7')) v = '7' + v;
      v = v.slice(0, 11);
      let out = '+7';
      if (v.length > 1) out += ' (' + v.slice(1, 4);
      if (v.length >= 4) out += ') ' + v.slice(4, 7);
      if (v.length >= 7) out += '-' + v.slice(7, 9);
      if (v.length >= 9) out += '-' + v.slice(9, 11);
      e.target.value = out;
    });
  });

  document.querySelectorAll('a[href*="SystemSVK_bot"]').forEach(a => a.addEventListener('click', () => { if (window.ym) ym(114359533, 'reachGoal', 'zayavka'); }));

  // ===== FORM SUBMIT → CLOUDFLARE WORKER → TELEGRAM =====
  const form = document.getElementById('leadForm');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const orig = btn.textContent;

    const fd = new FormData(form);
    const payload = {};
    fd.forEach((v, k) => { payload[k] = v; });

    if (payload._gotcha) return;

    if (!form.querySelector('input[name="consent"]')?.checked) {
      alert('Отметьте согласие на обработку персональных данных');
      return;
    }
    delete payload.consent;

    if (!payload.name || (!payload.phone && !payload.contact)) {
      alert('Заполните имя и контактные данные');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Отправляем...';

    try {
      const resp = await fetch(LEAD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(withChecklistSource(payload)),
      });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      if (window.ym) ym(114359533, 'reachGoal', 'zayavka');
      btn.textContent = 'Заявка отправлена ✓';
      form.reset();
    } catch (err) {
      console.error(err);
      btn.textContent = 'Ошибка, попробуйте ещё раз';
    } finally {
      setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 3000);
    }
  });

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (href.length <= 1) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // Reveal on scroll
  const targets = document.querySelectorAll(
    '.adv, .service, .step, .review, .faq__item, .form-card, .hero__card, .camp__card, .info-card'
  );
  targets.forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  targets.forEach(el => io.observe(el));

  // Counters
  const counters = document.querySelectorAll('[data-target]');
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.target, 10);
      if (Number.isNaN(target)) return;
      const dur = 1100, start = performance.now();
      const tick = t => {
        const p = Math.min(1, (t - start) / dur);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countIO.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(el => countIO.observe(el));
})();

// ===== COOKIE NOTICE =====
(() => {
  const KEY = 'cookie_notice_ok';
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  const css = document.createElement('style');
  css.textContent = '.cookie{position:fixed;left:16px;right:16px;bottom:16px;max-width:620px;margin:0 auto;z-index:200;background:#15213b;color:#eef1f7;border-radius:14px;padding:16px 20px;display:flex;gap:16px;align-items:center;box-shadow:0 18px 40px -16px rgba(0,0,0,.5);font:14px/1.5 Inter,sans-serif}.cookie a{color:#e8a21c;text-decoration:underline}.cookie button{flex-shrink:0;border:0;border-radius:999px;background:#e8a21c;color:#15213b;font:600 14px Inter,sans-serif;padding:10px 20px;cursor:pointer}@media(max-width:560px){.cookie{flex-direction:column;align-items:stretch;text-align:left}}';
  document.head.appendChild(css);
  const box = document.createElement('div');
  box.className = 'cookie';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Использование файлов cookie');
  box.innerHTML = '<span>Мы используем файлы cookie и сервис Яндекс Метрика, чтобы сайт работал лучше. Продолжая пользоваться сайтом, вы соглашаетесь с этим. Подробнее в <a href="/privacy.html">политике конфиденциальности</a>.</span><button type="button">Понятно</button>';
  box.querySelector('button').addEventListener('click', () => {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    box.remove();
  });
  document.body.appendChild(box);
})();

// ===== MAILTO: открыть почтовую программу + скопировать адрес (если программы на устройстве нет) =====
(() => {
  const links = document.querySelectorAll('a[href^="mailto:"]');
  if (!links.length) return;
  const css = document.createElement('style');
  css.textContent = '.mail-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:300;background:#15213b;color:#fff;border-radius:999px;padding:10px 20px;font:14px/1.4 Inter,sans-serif;box-shadow:0 12px 30px -12px rgba(0,0,0,.5)}';
  document.head.appendChild(css);
  let timer;
  links.forEach(a => a.addEventListener('click', () => {
    const addr = a.getAttribute('href').replace(/^mailto:/i, '').split('?')[0];
    try { if (navigator.clipboard) navigator.clipboard.writeText(addr).catch(() => {}); } catch (e) {}
    const old = document.querySelector('.mail-toast'); if (old) old.remove();
    const t = document.createElement('div');
    t.className = 'mail-toast'; t.setAttribute('role', 'status');
    t.textContent = 'Адрес ' + addr + ' скопирован';
    document.body.appendChild(t);
    clearTimeout(timer); timer = setTimeout(() => t.remove(), 3500);
    if (window.ym) { try { ym(114359533, 'reachGoal', 'email_click'); } catch (e) {} }
  }));
})();
