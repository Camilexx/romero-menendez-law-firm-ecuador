/* ================================================================
   app.js — Vanilla JS · No jQuery / No Bootstrap
   Módulos: Navbar · Counter · Form Validation · Scroll Effects
   ================================================================ */

'use strict';

/* ══════════════════════════════════════════
   1. NAVBAR: Mobile Menu Toggle
   ══════════════════════════════════════════ */
(function initNavbar() {
  const toggle = document.getElementById('menuToggle');
  const menu   = document.getElementById('mainMenu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    toggle.classList.toggle('active', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close menu on link click
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Close on ESC
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      menu.classList.remove('open');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      toggle.focus();
    }
  });

  // Sticky navbar: hide on scroll down, show on scroll up
  let lastScroll = 0;
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    const current = window.scrollY;
    if (current > 80) {
      navbar.style.transform = current > lastScroll ? 'translateY(-100%)' : 'translateY(0)';
    } else {
      navbar.style.transform = 'translateY(0)';
    }
    navbar.style.transition = 'transform 0.3s ease';
    lastScroll = current <= 0 ? 0 : current;
  }, { passive: true });
})();


/* ══════════════════════════════════════════
   2. ANIMATED COUNTER (Stats Section)
   ══════════════════════════════════════════ */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-item__number[data-target]');
  if (!counters.length) return;

  const ease = (t) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

  const animateCounter = (el, target, duration = 1800) => {
    const start    = performance.now();
    const startVal = 0;

    const step = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const value    = Math.floor(ease(progress) * (target - startVal) + startVal);
      el.textContent = value.toLocaleString('es-EC');
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString('es-EC');
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        animateCounter(el, target);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
})();


/* ══════════════════════════════════════════
   3. FORM VALIDATION & SUBMISSION
   ══════════════════════════════════════════ */
(function initForm() {
  const form       = document.getElementById('contactForm');
  const submitBtn  = document.getElementById('submitBtn');
  const successMsg = document.getElementById('formSuccess');
  if (!form) return;

  // Field validators
  const validators = {
    nombre: (v) => {
      if (!v.trim()) return 'Por favor ingrese su nombre y empresa.';
      if (v.trim().length < 3) return 'El nombre debe tener al menos 3 caracteres.';
      return '';
    },
    whatsapp: (v) => {
      if (!v.trim()) return 'Por favor ingrese su número de teléfono.';
      const digits = v.replace(/\D/g, '');
      if (digits.length < 7) return 'Ingrese un número de teléfono válido.';
      return '';
    },
    area: (v) => {
      if (!v) return 'Por favor seleccione un área de interés.';
      return '';
    }
  };

  const showError = (fieldId, msg) => {
    const input = document.getElementById(fieldId);
    const error = document.getElementById(fieldId + 'Error');
    if (!input || !error) return;
    if (msg) {
      input.classList.add('error');
      error.textContent = msg;
    } else {
      input.classList.remove('error');
      error.textContent = '';
    }
    return !msg;
  };

  // Real-time validation
  ['nombre', 'whatsapp', 'area'].forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('blur', () => {
      showError(id, validators[id](input.value));
    });
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) {
        showError(id, validators[id](input.value));
      }
    });
  });

  // Submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fields = [
      { id: 'nombre',   val: document.getElementById('nombre')?.value   || '' },
      { id: 'whatsapp', val: document.getElementById('whatsapp')?.value || '' },
      { id: 'area',     val: document.getElementById('area')?.value     || '' }
    ];

    let isValid = true;
    fields.forEach(f => {
      const msg = validators[f.id](f.val);
      if (!showError(f.id, msg)) isValid = false;
    });

    if (!isValid) return;

    // Button loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="spin" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
      Enviando...
    `;
    submitBtn.style.opacity = '0.7';

    // Simulate async send (replace with actual fetch to FormSubmit/Formspree)
    await new Promise(resolve => setTimeout(resolve, 1000));

    // WhatsApp redirect (failsafe lead capture)
    const name  = encodeURIComponent(document.getElementById('nombre').value);
    const area  = encodeURIComponent(document.getElementById('area').value);
    const phone = document.getElementById('whatsapp').value.replace(/\D/g, '');
    const waMsg = encodeURIComponent(
      `Hola, mi nombre es ${decodeURIComponent(name)} y me interesa una consulta sobre ${decodeURIComponent(area)}. Vi su sitio web. ¿Podría comunicarme con un socio?`
    );

    // Show success
    form.querySelectorAll('.form-group, button[type="submit"], .form-legal').forEach(el => {
      el.style.display = 'none';
    });
    successMsg.removeAttribute('aria-hidden');

    // Open WA 1.5s after success (non-blocking)
    setTimeout(() => {
      window.open(`https://wa.me/5934228317?text=${waMsg}`, '_blank', 'noopener,noreferrer');
    }, 1500);
  });
})();


/* ══════════════════════════════════════════
   4. SCROLL REVEAL ANIMATIONS
   ══════════════════════════════════════════ */
(function initScrollReveal() {
  const elements = document.querySelectorAll('.service-card, .socio-card, .stat-item, .section__header');
  if (!elements.length) return;

  // Add initial hidden state via JS (no FOUC if JS disabled)
  const style = document.createElement('style');
  style.textContent = `
    .reveal { opacity: 0; transform: translateY(24px); transition: opacity 0.5s ease, transform 0.5s ease; }
    .reveal.visible { opacity: 1; transform: translateY(0); }
  `;
  document.head.appendChild(style);

  elements.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
})();


/* ══════════════════════════════════════════
   5. SMOOTH SCROLL POLYFILL
   ══════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});


/* ══════════════════════════════════════════
   6. CSS: Spinner keyframe injection
   ══════════════════════════════════════════ */
const spinStyle = document.createElement('style');
spinStyle.textContent = `@keyframes spin { to { transform: rotate(360deg); } } .spin { animation: spin 0.8s linear infinite; }`;
document.head.appendChild(spinStyle);
