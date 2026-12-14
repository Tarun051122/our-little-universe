/* ==========================================================================
   TARUN CHETTI — CINEMATIC PORTFOLIO INTERACTIONS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Page Loader Dismissal
  const loader = document.getElementById('page-loader');
  if (loader) {
    setTimeout(() => {
      loader.classList.add('is-hidden');
    }, 950);
  }

  // 2. Ambient Spotlight Tracking
  const spotlight = document.getElementById('ambient-spotlight');
  if (spotlight && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      spotlight.style.left = `${e.clientX}px`;
      spotlight.style.top = `${e.clientY}px`;
    }, { passive: true });
  }

  // 3. Subtle Hero Parallax
  const parallaxLayers = document.querySelectorAll('[data-parallax]');
  if (parallaxLayers.length > 0) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (scrollY > window.innerHeight * 1.2) return;
      parallaxLayers.forEach((layer) => {
        const speed = parseFloat(layer.getAttribute('data-parallax')) || 0.2;
        layer.style.transform = `translate3d(0, ${scrollY * speed}px, 0)`;
      });
    }, { passive: true });
  }

  // 4. Scroll-Triggered Reveals
  const revealElements = document.querySelectorAll('.reveal-up');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute('data-delay') || 0;
          setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, Number(delay));
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  // 5. 3D Perspective Card Tilt
  const tiltCards = document.querySelectorAll('[data-tilt]');
  if (window.matchMedia('(pointer: fine)').matches) {
    tiltCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // 6. Mobile Navigation Toggle
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 7. Background Thunder & Lightning Canvas Engine (Automatic)
  const thunderCanvas = document.getElementById('thunder-canvas');
  const flashOverlay = document.getElementById('lightning-flash');

  if (thunderCanvas) {
    const ctx = thunderCanvas.getContext('2d');
    let width = (thunderCanvas.width = window.innerWidth);
    let height = (thunderCanvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = thunderCanvas.width = window.innerWidth;
      height = thunderCanvas.height = window.innerHeight;
    }, { passive: true });

    const drawBolt = (startX, startY, endY, branches = 2, hue = Math.floor(Math.random() * 360)) => {
      ctx.save();
      ctx.strokeStyle = `hsla(${hue}, 95%, 72%, 0.92)`;
      ctx.shadowColor = `hsl(${hue}, 95%, 60%)`;
      ctx.shadowBlur = 20;
      ctx.lineWidth = 2;

      let x = startX;
      let y = startY;
      ctx.beginPath();
      ctx.moveTo(x, y);

      while (y < endY) {
        const nextY = y + (12 + Math.random() * 24);
        const nextX = x + (Math.random() - 0.5) * 46;
        ctx.lineTo(nextX, nextY);

        if (branches > 0 && Math.random() < 0.22) {
          drawBolt(nextX, nextY, Math.min(endY, nextY + 140), branches - 1);
        }
        x = nextX;
        y = nextY;
      }
      ctx.stroke();
      ctx.restore();
    };

    const triggerLightning = (customX) => {
      ctx.clearRect(0, 0, width, height);
      const startX = customX ?? (width * 0.15 + Math.random() * width * 0.7);
      drawBolt(startX, 0, height * (0.55 + Math.random() * 0.35), 2);

      if (flashOverlay) {
        flashOverlay.classList.add('is-flashing');
        setTimeout(() => flashOverlay.classList.remove('is-flashing'), 110);
      }

      setTimeout(() => {
        ctx.clearRect(0, 0, width, height);
      }, 180);
    };

    // Ambient periodic thunder
    setInterval(() => {
      if (document.visibilityState === 'visible' && Math.random() < 0.7) {
        triggerLightning();
      }
    }, 4000);
  }

  // 9. Button Electric Ripple Effect
  document.querySelectorAll('.btn').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      ripple.className = 'btn-ripple';
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });

  // 9. Document & Certificate Viewer Modal
  const docModal = document.getElementById('doc-modal');
  const openGradesBtn = document.getElementById('open-grades-btn');
  const closeGradesBtn = document.getElementById('doc-modal-close');
  const backdrop = document.getElementById('doc-modal-backdrop');
  const modalTitle = document.getElementById('doc-modal-title');
  const modalBody = docModal ? docModal.querySelector('.doc-modal-body') : null;

  if (docModal && modalBody) {
    const openDoc = (src, title) => {
      if (modalTitle) modalTitle.textContent = title;
      if (src.toLowerCase().endsWith('.pdf')) {
        modalBody.innerHTML = `<iframe src="${src}" title="${title}" class="doc-frame"></iframe>`;
      } else {
        modalBody.innerHTML = `<img src="${src}" alt="${title}" style="width:100%;height:100%;object-fit:contain;background:#0d0f14;" />`;
      }
      docModal.classList.add('is-open');
      docModal.setAttribute('aria-hidden', 'false');
    };

    const closeModal = () => {
      docModal.classList.remove('is-open');
      docModal.setAttribute('aria-hidden', 'true');
    };

    if (openGradesBtn) {
      openGradesBtn.addEventListener('click', () => {
        openDoc('btech-grades.pdf', 'B.Tech Consolidated Memorandum of Grades');
      });
    }

    document.querySelectorAll('[data-doc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openDoc(btn.getAttribute('data-doc'), btn.getAttribute('data-title') || 'Certificate');
      });
    });

    if (closeGradesBtn) closeGradesBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && docModal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }
});
