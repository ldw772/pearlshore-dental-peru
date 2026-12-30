/* ==========================================================================
   PEARLSHORE — Lenis Smooth Scroll + GSAP 3 ScrollTrigger Choreography
   ========================================================================== */

(() => {
  'use strict';

  gsap.registerPlugin(ScrollTrigger);

  // 1. High-Inertia Lenis Smooth Scrolling synced with GSAP Ticker
  const lenis = new Lenis({
    duration: 1.25,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.4,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // 2. Floating Navbar State & Active Section Indicator
  const floatingNav = document.getElementById('floating-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  ScrollTrigger.create({
    start: 'top -60',
    end: 99999,
    onEnter: () => floatingNav.classList.add('is-scrolled'),
    onLeaveBack: () => floatingNav.classList.remove('is-scrolled'),
  });

  function setActiveNav(activeId) {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.section === activeId);
    });
  }

  // Smooth anchor scrolling via Lenis
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: 0, duration: 1.3 });
      }
    });
  });

  // 3. Hero Editorial Entrance Choreography & Scroll Parallax
  const heroLines = document.querySelectorAll('#hero-headline .line-inner');
  const heroFades = document.querySelectorAll('.js-hero-fade');

  gsap.set(heroLines, { yPercent: 108, opacity: 0 });
  gsap.set(heroFades, { y: 18, opacity: 0 });

  const heroIntroTl = gsap.timeline({ delay: 0.15 });
  heroIntroTl
    .to(heroLines, {
      yPercent: 0,
      opacity: 1,
      duration: 1.05,
      stagger: 0.11,
      ease: 'power4.out',
    })
    .to(
      heroFades,
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
      },
      '-=0.55'
    );

  // Parallax depth on hero ambient video while scrolling out
  gsap.to('#hero-media-layer', {
    yPercent: 12,
    scale: 1.06,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1,
    },
  });

  // 4. Subtle Coastal Iridescent Light Shimmer Canvas (Hero Atmosphere)
  const canvas = document.getElementById('hero-ambient-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const colors = ['#D8E8F5', '#F3D9C6', '#C8D5E8', '#FFFFFF'];
    let width = 0;
    let height = 0;
    const motes = [];

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    for (let i = 0; i < 24; i++) {
      motes.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.72,
        r: 1.2 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -0.06 - Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2,
        color: colors[i % colors.length],
      });
    }

    function renderMotes(t) {
      ctx.clearRect(0, 0, width, height);
      for (const m of motes) {
        m.x += m.vx + Math.sin(t * 0.0005 + m.phase) * 0.12;
        m.y += m.vy;
        if (m.y < -10) {
          m.y = height * 0.74;
          m.x = Math.random() * width;
        }
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;

        const alpha = 0.22 + 0.28 * Math.sin(t * 0.0014 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.color;
        ctx.globalAlpha = Math.max(0.05, alpha);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(renderMotes);
    }
    requestAnimationFrame(renderMotes);
  }

  // 5. OUR TREATMENTS — Pinned Horizontal GSAP ScrollTrigger Showcase
  const treatmentsSection = document.getElementById('treatments');
  const treatmentsStage = document.getElementById('treatments-pin-stage');
  const treatmentsTrack = document.getElementById('treatments-track');
  const cards = Array.from(document.querySelectorAll('.treatment-card'));
  const counterCurrent = document.getElementById('counter-current');
  const dots = Array.from(document.querySelectorAll('.pagination-dot'));
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');

  let activeSlide = 0;
  let horizontalST = null;

  function getScrollDistance() {
    if (!treatmentsTrack) return 0;
    const totalScroll = treatmentsTrack.scrollWidth - window.innerWidth;
    return Math.max(0, totalScroll);
  }

  function updateCarouselUI(index) {
    const clamped = Math.max(0, Math.min(cards.length - 1, index));
    if (clamped === activeSlide && counterCurrent.textContent === `0${clamped + 1}`) return;
    activeSlide = clamped;
    counterCurrent.textContent = `0${clamped + 1}`;
    dots.forEach((dot, idx) => {
      const isCurrent = idx === clamped;
      dot.classList.toggle('is-active', isCurrent);
      dot.setAttribute('aria-selected', String(isCurrent));
    });
  }

  if (treatmentsSection && treatmentsStage && treatmentsTrack && cards.length > 0) {
    const horizontalTween = gsap.to(treatmentsTrack, {
      x: () => -getScrollDistance(),
      ease: 'none',
      scrollTrigger: {
        id: 'treatments-horizontal',
        trigger: treatmentsSection,
        pin: treatmentsStage,
        start: 'top top',
        end: () => `+=${Math.max(getScrollDistance(), window.innerWidth * 1.4)}`,
        scrub: 1,
        invalidateOnRefresh: true,
        onEnter: () => setActiveNav('treatments'),
        onEnterBack: () => setActiveNav('treatments'),
        onLeaveBack: () => setActiveNav(null),
        onUpdate: (self) => {
          const idx = Math.round(self.progress * (cards.length - 1));
          updateCarouselUI(idx);
        },
      },
    });
    horizontalST = horizontalTween.scrollTrigger;
  }

  // Register downstream section scroll-spy AFTER the pinned Treatments section
  ['team', 'pricing'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: () => setActiveNav(id),
      onEnterBack: () => setActiveNav(id),
    });
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());

  function scrollToSlide(targetIdx) {
    const clamped = Math.max(0, Math.min(cards.length - 1, targetIdx));
    if (!horizontalST) return;
    const progress = cards.length > 1 ? clamped / (cards.length - 1) : 0;
    const targetY = horizontalST.start + (horizontalST.end - horizontalST.start) * progress;
    lenis.scrollTo(targetY, { duration: 1.05 });
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      scrollToSlide(Number(dot.dataset.slide));
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => scrollToSlide(activeSlide - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => scrollToSlide(activeSlide + 1));
  }

  // 6. MEET THE TEAM — Parallax Portrait + Staggered Editorial Reveal
  gsap.fromTo(
    '#team-bg-media',
    { yPercent: -5, scale: 1.05 },
    {
      yPercent: 5,
      scale: 1.0,
      ease: 'none',
      scrollTrigger: {
        trigger: '#team',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
    }
  );

  gsap.from('.js-team-reveal', {
    y: 28,
    opacity: 0,
    duration: 0.9,
    stagger: 0.1,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#team',
      start: 'top 68%',
      once: true,
    },
  });

  gsap.from('.js-role-card', {
    y: 24,
    opacity: 0,
    duration: 0.8,
    stagger: 0.09,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.team-roles-grid',
      start: 'top 82%',
      once: true,
    },
  });

  // 7. PRICING — Staggered Reveal
  gsap.from('.js-pricing-card', {
    y: 30,
    opacity: 0,
    duration: 0.85,
    stagger: 0.12,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.pricing-grid',
      start: 'top 80%',
      once: true,
    },
  });

  // 8. BOOKING MODAL INTERACTIONS
  const modalBackdrop = document.getElementById('booking-modal-backdrop');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const treatmentSelect = document.getElementById('booking-treatment');
  const bookingForm = document.getElementById('booking-form');
  const formView = document.getElementById('booking-form-view');
  const successView = document.getElementById('booking-success-view');
  const confirmCopy = document.getElementById('booking-confirm-copy');
  const doneBtn = document.getElementById('booking-done-btn');
  const dateInput = document.getElementById('booking-date');

  // Set default date to tomorrow
  if (dateInput) {
    const tomorrow = new Date(Date.now() + 86400000);
    const iso = tomorrow.toISOString().split('T')[0];
    dateInput.min = iso;
    dateInput.value = iso;
  }

  function openBookingModal(treatmentName) {
    if (treatmentSelect && treatmentName) {
      const match = Array.from(treatmentSelect.options).find(
        (opt) => opt.value.toLowerCase() === treatmentName.toLowerCase()
      );
      if (match) treatmentSelect.value = match.value;
    }
    formView.style.display = 'block';
    successView.classList.remove('is-visible');
    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    lenis.stop();
  }

  function closeBookingModal() {
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    lenis.start();
  }

  document.querySelectorAll('[data-open-booking]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openBookingModal(trigger.dataset.openBooking);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeBookingModal);
  if (doneBtn) doneBtn.addEventListener('click', closeBookingModal);

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeBookingModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop.classList.contains('is-open')) {
      closeBookingModal();
    }
  });

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('booking-name').value.trim();
      const treatment = treatmentSelect.value;
      const date = dateInput.value;
      const time = document.getElementById('booking-time').value;
      confirmCopy.textContent = `Gracias, ${name}. Recibimos tu solicitud para ${treatment} el ${date} en el horario de ${time}. Nuestro equipo en Miraflores te contactará a la brevedad.`;
      formView.style.display = 'none';
      successView.classList.add('is-visible');
      bookingForm.reset();
      if (dateInput) dateInput.value = date;
    });
  }
})();
