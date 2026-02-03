// === Botón Google Play ===
document.getElementById('downloadBtn')?.addEventListener('click', () => {
  // (opcional) tracking/analytics
});

// === Carrusel dentro de la pantalla del teléfono principal ===
(function phoneCarousel() {
  const screen = document.getElementById('phoneScreen');
  if (!screen) return;

  const slides = [...screen.querySelectorAll('.screen-img')];
  let i = slides.findIndex(s => s.classList.contains('is-visible'));
  if (i < 0) i = 0;

  setInterval(() => {
    slides[i].classList.remove('is-visible');
    i = (i + 1) % slides.length;
    slides[i].classList.add('is-visible');

    screen.classList.add('flash');
    setTimeout(() => screen.classList.remove('flash'), 420);
  }, 5000);
})();

// === Efecto máquina de escribir para la tagline ===
(function typeTagline() {
  const el = document.getElementById('tagline');
  if (!el) return;

  const full = el.textContent.trim();
  el.textContent = "";
  let idx = 0;

  const speed = 24;
  const startDelay = 400;

  setTimeout(() => {
    const t = setInterval(() => {
      el.textContent += full.charAt(idx);
      idx++;
      if (idx >= full.length) clearInterval(t);
    }, speed);
  }, startDelay);
})();

// --- Mostrar pasos 1-2-3 de forma escalonada al cargar ---
(function revealSteps() {
  const list = document.querySelector('.hiw-steps');
  if (!list) return;
  const steps = [...list.querySelectorAll('.hiw-step')];

  steps.forEach(s => s.classList.remove('revealed'));

  const startDelay = 250;
  const stepGap = 160;

  setTimeout(() => {
    steps.forEach((step, i) => {
      setTimeout(() => step.classList.add('revealed'), i * stepGap);
    });
  }, startDelay);
})();

// ===== Scroll reveal con IntersectionObserver =====
(() => {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || !els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        io.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.15
  });

  els.forEach(el => io.observe(el));
})();

// === Carrusel para todos los <div class="phone__screen"> de las secciones ===
(() => {
  const screens = document.querySelectorAll('.phone__screen');
  if (!screens.length) return;

  const INTERVAL = 4000;

  screens.forEach((screen) => {
    const slides = Array.from(screen.querySelectorAll('.screen-img'));
    if (slides.length <= 1) return;

    let i = slides.findIndex(s => s.classList.contains('is-visible'));
    if (i < 0) { slides[0].classList.add('is-visible'); i = 0; }

    setInterval(() => {
      slides[i].classList.remove('is-visible');
      i = (i + 1) % slides.length;
      slides[i].classList.add('is-visible');
    }, INTERVAL);
  });
})();

// === Contadores: animación al entrar en viewport ===
(function () {
  const wrapper = document.getElementById('counters');
  if (!wrapper) return;

  let done = false;
  const easeOutQuad = t => t * (2 - t);

  function animateCount(el, to, duration = 1400) {
    const start = performance.now();
    const from = 0;
    const isInt = Number.isInteger(to);
    function frame(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = easeOutQuad(p);
      const value = from + (to - from) * eased;
      el.textContent = isInt ? Math.round(value) : value.toFixed(1);
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !done) {
        wrapper.classList.add('is-visible');
        wrapper.querySelectorAll('.count').forEach(el => {
          const target = parseFloat(el.dataset.target || '0');
          animateCount(el, target);
        });
        done = true;
        io.disconnect();
      }
    });
  }, { threshold: 0.25 });

  io.observe(wrapper);
})();

// === Control de Video (Solo Play + Barra + Botón dinámico) ===
(function controlHeroVideo() {
  const video = document.getElementById('heroVideo');
  const btn = document.getElementById('videoPlayBtn');
  const container = document.getElementById('heroVideoContainer');
  const progressBar = document.getElementById('videoProgressBar');
  const ctaBtn = document.getElementById('ctaVideoContainer');
  const ctaHint = document.getElementById('ctaVideoHint');

  if (!video || !btn || !progressBar) return;

  const isPC = window.innerWidth > 1024;
  let hasScrolled = false;

  // Iconos SVG
  const playIcon = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  const volumeIcon = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';

  // Función para iniciar el modo video
  function startVideoMode(isAutoplay = false) {
    video.play();
    container.classList.add('playing');
    video.style.pointerEvents = 'none';

    if (isAutoplay) {
      // Si es autoplay, cambiamos el icono a sonido y no lo ocultamos todavía
      btn.innerHTML = volumeIcon;
      btn.classList.remove('hidden');
      btn.setAttribute('aria-label', 'Activar sonido');
      // Quitar el margen izquierdo del triángulo para centrar el altavoz
      btn.querySelector('svg').style.marginLeft = "0";
    } else {
      btn.classList.add('hidden');
    }
  }

  // Reproducción automática en todos los dispositivos
  video.muted = true;
  video.autoplay = true;
  startVideoMode(true);

  btn.addEventListener('click', () => {
    if (video.muted) {
      video.muted = false;
      btn.classList.add('hidden');
    } else {
      startVideoMode();
    }
  });

  video.addEventListener('timeupdate', () => {
    if (video.duration) {
      const percentage = (video.currentTime / video.duration) * 100;
      progressBar.style.width = percentage + '%';

      const triggerTime = isPC ? 246 : 245;

      if (ctaBtn && ctaHint && video.currentTime >= triggerTime && !ctaBtn.classList.contains('is-visible') && !ctaHint.classList.contains('disappear')) {
        // Iniciar el "relevo"
        ctaHint.classList.add('disappear');

        // Esperar a que la animación de desaparición termine (800ms) antes de mostrar el botón
        setTimeout(() => {
          ctaBtn.classList.add('is-visible');
          ctaHint.style.display = 'none'; // Quitarlo del flujo completamente
        }, 800);

        if (isPC && !hasScrolled) {
          const tagline = document.getElementById('tagline');
          if (tagline) {
            const rect = tagline.getBoundingClientRect();
            const targetPos = rect.top + window.pageYOffset - 5;
            const startPos = window.pageYOffset;
            const distance = targetPos - startPos;
            const duration = 2000;
            const startTime = performance.now();

            function smoothStep(now) {
              const p = Math.min(1, (now - startTime) / duration);
              const eased = p * (2 - p);
              window.scrollTo(0, startPos + (distance * eased));
              if (p < 1) requestAnimationFrame(smoothStep);
            }
            requestAnimationFrame(smoothStep);
          }
          hasScrolled = true;
        }
      }
    }
  });

  video.addEventListener('ended', () => {
    if (ctaBtn && ctaHint && !ctaBtn.classList.contains('is-visible')) {
      if (!ctaHint.classList.contains('disappear')) {
        ctaHint.classList.add('disappear');
        setTimeout(() => {
          ctaBtn.classList.add('is-visible');
          ctaHint.style.display = 'none';
        }, 800);
      } else {
        ctaBtn.classList.add('is-visible');
        ctaHint.style.display = 'none';
      }
    }
  });

  video.addEventListener('contextmenu', (e) => e.preventDefault());
  container.addEventListener('contextmenu', (e) => e.preventDefault());
})();
