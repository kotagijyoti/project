/* ==========================================================================
   Jyoti Kotagi — Advanced Portfolio Interactive Engine
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  // ------------------------------------------------------------------------
  // 1. Theme & Color Palette Switcher
  // ------------------------------------------------------------------------
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const paletteDots = document.querySelectorAll('.palette-dot');
  const paletteNames = {
    rose: 'Rose & Violet',
    sapphire: 'Sapphire & Cyan',
    emerald: 'Emerald & Amber',
    sunset: 'Sunset & Gold',
  };

  const savedTheme = localStorage.getItem('jk-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.setAttribute('data-theme', savedTheme);
  }

  function applyPalette(palette, notify = false) {
    if (!paletteNames[palette]) return;
    root.setAttribute('data-palette', palette);
    localStorage.setItem('jk-palette', palette);
    paletteDots.forEach((dot) => {
      dot.classList.toggle('active', dot.dataset.palette === palette);
    });
    if (notify) {
      showToast(`Theme: ${paletteNames[palette]}`);
    }
  }

  const savedPalette = localStorage.getItem('jk-palette');
  if (savedPalette && paletteNames[savedPalette]) {
    applyPalette(savedPalette, false);
  }

  paletteDots.forEach((dot) => {
    dot.addEventListener('click', () => applyPalette(dot.dataset.palette, true));
  });

  themeToggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('jk-theme', next);
    showToast(`Switched to ${next} mode`);
  });

  // ------------------------------------------------------------------------
  // 2. Scroll Progress & Active Section Highlighting
  // ------------------------------------------------------------------------
  const scrollProgress = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    if (scrollProgress) {
      scrollProgress.style.width = `${progress}%`;
    }

    let currentId = '';
    const offset = scrollTop + 140;
    for (const sec of sections) {
      if (offset >= sec.offsetTop) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // ------------------------------------------------------------------------
  // 3. Mobile Drawer
  // ------------------------------------------------------------------------
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.classList.toggle('open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  menuToggle?.addEventListener('click', () => {
    setDrawerOpen(!mobileDrawer.classList.contains('open'));
  });

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  // ------------------------------------------------------------------------
  // 4. Role Rotator (Typewriter Effect)
  // ------------------------------------------------------------------------
  const typedRoleEl = document.getElementById('typedRole');
  const roles = [
    'Full-Stack Web Developer',
    'UI/UX & Graphic Designer',
    'BCA Student (Class of 2027)',
    'Creative Front-End Builder',
  ];

  if (typedRoleEl && !prefersReducedMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    const tickTypewriter = () => {
      const current = roles[roleIdx];
      if (deleting) {
        charIdx--;
        typedRoleEl.textContent = current.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tickTypewriter, 320);
          return;
        }
        setTimeout(tickTypewriter, 36);
      } else {
        charIdx++;
        typedRoleEl.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          setTimeout(tickTypewriter, 1900);
          return;
        }
        setTimeout(tickTypewriter, 62);
      }
    };

    setTimeout(tickTypewriter, 2000);
  }

  // ------------------------------------------------------------------------
  // 5. Scroll Reveal Observer & Animated Counters
  // ------------------------------------------------------------------------
  const revealItems = document.querySelectorAll('.reveal-up');
  const counters = document.querySelectorAll('.counter');

  function animateCounter(el) {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';

    if (prefersReducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1100;
    const start = performance.now();

    function frame(now) {
      const elapsed = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const value = Math.round(target * eased);
      el.textContent = `${value}${suffix}`;
      if (elapsed < 1) {
        requestAnimationFrame(frame);
      }
    }
    requestAnimationFrame(frame);
  }

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    revealItems.forEach((item) => revealObserver.observe(item));

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    revealItems.forEach((item) => item.classList.add('in-view'));
    counters.forEach(animateCounter);
  }

  // ------------------------------------------------------------------------
  // 6. Interactive Skills Filter
  // ------------------------------------------------------------------------
  const filterBtns = document.querySelectorAll('.filter-btn');
  const skillCards = document.querySelectorAll('.skill-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });

      skillCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(/\s+/);
        const show = filter === 'all' || categories.includes(filter);
        card.classList.toggle('is-hidden', !show);
        if (show) {
          card.classList.add('in-view');
        }
      });
    });
  });

  // ------------------------------------------------------------------------
  // 7. 3D Tilt Cards, Magnetic Buttons & Custom Cursor (Desktop Pointer)
  // ------------------------------------------------------------------------
  if (!isTouchDevice && !prefersReducedMotion) {
    const cursor = document.getElementById('customCursor');
    const cursorRing = document.getElementById('customCursorRing');
    const cursorGlow = document.getElementById('cursorGlow');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let cursorVisible = false;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!cursorVisible) {
        cursorVisible = true;
        if (cursor) cursor.style.opacity = '1';
        if (cursorRing) cursorRing.style.opacity = '1';
        if (cursorGlow) cursorGlow.style.opacity = '1';
      }
      if (cursor) {
        cursor.style.left = `${mouseX}px`;
        cursor.style.top = `${mouseY}px`;
      }
      if (cursorGlow) {
        cursorGlow.style.left = `${mouseX}px`;
        cursorGlow.style.top = `${mouseY}px`;
      }
    });

    function animateCursorRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      if (cursorRing) {
        cursorRing.style.left = `${ringX}px`;
        cursorRing.style.top = `${ringY}px`;
      }
      requestAnimationFrame(animateCursorRing);
    }
    requestAnimationFrame(animateCursorRing);

    const interactiveEls = document.querySelectorAll('a, button, input, textarea, .tilt-card');
    interactiveEls.forEach((el) => {
      el.addEventListener('mouseenter', () => cursorRing?.classList.add('is-hovering'));
      el.addEventListener('mouseleave', () => cursorRing?.classList.remove('is-hovering'));
    });

    // Magnetic Pull
    document.querySelectorAll('.magnetic').forEach((el) => {
      const strength = parseFloat(el.dataset.magnetic || '0.25');
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate(${relX * strength}px, ${relY * strength}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });

    // 3D Card Tilt
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rotateX = (-y * 7).toFixed(2);
        const rotateY = (x * 7).toFixed(2);
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ------------------------------------------------------------------------
  // 8. Ambient Canvas Particle Constellation
  // ------------------------------------------------------------------------
  const canvas = document.getElementById('ambientCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    const pointer = { x: null, y: null };

    function resizeCanvas() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = Math.min(62, Math.max(26, Math.floor((width * height) / 26000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.8 + 0.9,
      }));
    }

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    });
    resizeCanvas();

    function drawParticles() {
      ctx.clearRect(0, 0, width, height);
      const isLight = root.getAttribute('data-theme') === 'light';
      const styles = getComputedStyle(root);
      const rgb1 = styles.getPropertyValue('--accent-1-rgb').trim() || '244, 63, 94';
      const rgb2 = styles.getPropertyValue('--accent-2-rgb').trim() || '217, 70, 239';
      const rgb3 = styles.getPropertyValue('--accent-3-rgb').trim() || '56, 189, 248';
      const dotColor = `rgba(${rgb1}, ${isLight ? 0.36 : 0.45})`;
      const lineRGB = rgb2;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${(1 - dist / 135) * 0.16})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (pointer.x !== null) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 160) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(${rgb3}, ${(1 - dist / 160) * 0.26})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(drawParticles);
    }

    requestAnimationFrame(drawParticles);
  }

  // ------------------------------------------------------------------------
  // 9. Project Case Study Modal Data & Handlers
  // ------------------------------------------------------------------------
  const caseStudies = {
    portfolio: {
      eyebrow: 'Personal Project • Web Engineering & Motion Design',
      title: 'Personal Portfolio',
      summary:
        'Designed and engineered an interactive personal portfolio to present Jyoti Kotagi’s web development projects, academic track record, UI/UX design craft, and technical certifications in one cohesive experience.',
      steps: [
        { num: '01 / Design', title: 'UI/UX & Visual Tokens', desc: 'Crafted dark/light glassmorphic themes, Syne + Plus Jakarta Sans typography, and responsive Bento grids.' },
        { num: '02 / Motion', title: 'Kinetic Choreography', desc: 'Added Canvas particle network, 3D perspective card tilt, magnetic buttons, and IntersectionObserver reveals.' },
        { num: '03 / UX', title: 'Interactive Filtering', desc: 'Built category tabs for Languages, Web, Design & Tools plus animated proficiency meters.' },
        { num: '04 / Utility', title: 'Resume & Contact', desc: 'Integrated printable Resume Quick-View modal, one-click clipboard copy, and validated contact flow.' },
      ],
      bullets: [
        'Respects prefers-reduced-motion and adapts pointer interactions gracefully for touch devices.',
        'Zero external runtime framework overhead — fast loading with clean semantic HTML5, CSS3, and modular ES6 JavaScript.',
        'Includes dedicated case-study architecture previews and direct links to GitHub and LinkedIn.',
      ],
      stack: ['HTML5', 'CSS3', 'JavaScript', 'Canvas API', 'UI/UX Design', 'Figma'],
    },
    newspaper: {
      eyebrow: 'Academic Project • Full-Stack Web Application',
      title: 'Newspaper Website',
      summary:
        'An academic newspaper platform built to simplify written content sharing by allowing users to compose and submit articles directly through a clean, accessible web interface backed by PHP processing.',
      steps: [
        { num: '01 / Structure', title: 'HTML5 Layout', desc: 'Semantic article submission forms, editorial sections, and readable content templates.' },
        { num: '02 / Styling', title: 'CSS3 Editorial UI', desc: 'Responsive newspaper-inspired visual hierarchy for clear readability across screen sizes.' },
        { num: '03 / Client', title: 'JavaScript Interactivity', desc: 'Client-side validation and interactive UI feedback before submitting articles.' },
        { num: '04 / Server', title: 'PHP Submission Handler', desc: 'Server-side PHP logic receiving, validating, and processing submitted user articles.' },
      ],
      bullets: [
        'Key Focus: Seamless bridge between user-facing article submission forms and PHP backend processing.',
        'Demonstrates practical full-stack workflow from front-end UX to server-side request handling.',
        'Built using core web technologies: HTML, CSS, JavaScript, and PHP.',
      ],
      stack: ['HTML', 'CSS', 'JavaScript', 'PHP'],
    },
  };

  const caseStudyModal = document.getElementById('caseStudyModal');
  const caseStudyContent = document.getElementById('caseStudyContent');
  const closeCaseStudy = document.getElementById('closeCaseStudy');

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.open-case-study').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.project;
      const data = caseStudies[key];
      if (!data || !caseStudyContent) return;

      caseStudyContent.innerHTML = `
        <span class="section-eyebrow">${data.eyebrow}</span>
        <h2 id="modalTitle" style="font-family: var(--font-display); margin: 0 0 0.7rem;">${data.title}</h2>
        <p style="color: var(--text-secondary); margin-top: 0;">${data.summary}</p>
        <div class="workflow-steps">
          ${data.steps
            .map(
              (s) => `
              <div class="wf-step">
                <span>${s.num}</span>
                <strong>${s.title}</strong>
                <p>${s.desc}</p>
              </div>`
            )
            .join('')}
        </div>
        <ul class="project-highlights">
          ${data.bullets.map((b) => `<li>${b}</li>`).join('')}
        </ul>
        <div class="tech-stack" style="margin-bottom: 0;">
          ${data.stack.map((t) => `<span>${t}</span>`).join('')}
        </div>
      `;
      openModal(caseStudyModal);
    });
  });

  closeCaseStudy?.addEventListener('click', () => closeModal(caseStudyModal));
  caseStudyModal?.addEventListener('click', (e) => {
    if (e.target === caseStudyModal) closeModal(caseStudyModal);
  });

  // ------------------------------------------------------------------------
  // 10. Resume Modal & Print Handler
  // ------------------------------------------------------------------------
  const resumeModal = document.getElementById('resumeModal');
  const openResumeBtn = document.getElementById('openResumeBtn');
  const mobileResumeBtn = document.getElementById('mobileResumeBtn');
  const closeResumeModal = document.getElementById('closeResumeModal');
  const printResumeBtn = document.getElementById('printResumeBtn');

  openResumeBtn?.addEventListener('click', () => openModal(resumeModal));
  mobileResumeBtn?.addEventListener('click', () => {
    setDrawerOpen(false);
    openModal(resumeModal);
  });
  closeResumeModal?.addEventListener('click', () => closeModal(resumeModal));
  resumeModal?.addEventListener('click', (e) => {
    if (e.target === resumeModal) closeModal(resumeModal);
  });
  printResumeBtn?.addEventListener('click', () => window.print());

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(caseStudyModal);
      closeModal(resumeModal);
      setDrawerOpen(false);
    }
  });

  // ------------------------------------------------------------------------
  // 11. Copy to Clipboard & Toast
  // ------------------------------------------------------------------------
  const toastEl = document.getElementById('toast');
  let toastTimer;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied "${text}" to clipboard`);
      } catch {
        showToast(`Ready to copy: ${text}`);
      }
    });
  });

  // ------------------------------------------------------------------------
  // 12. Contact Form Validation & Submission
  // ------------------------------------------------------------------------
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('senderName')?.value.trim();
    const email = document.getElementById('senderEmail')?.value.trim();
    const subject = document.getElementById('senderSubject')?.value.trim();
    const message = document.getElementById('senderMessage')?.value.trim();

    if (!name || !email || !subject || !message || !email.includes('@')) {
      if (formStatus) {
        formStatus.textContent = 'Please fill out all fields with a valid email address.';
        formStatus.classList.add('error');
      }
      return;
    }

    if (formStatus) {
      formStatus.classList.remove('error');
      formStatus.textContent = 'Message prepared! Opening your mail client...';
    }
    showToast('Thanks for reaching out!');

    const mailtoUrl = `mailto:kotagijyoti8@gmail.com?subject=${encodeURIComponent(
      `${subject} — from ${name}`
    )}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;

    window.location.href = mailtoUrl;
    contactForm.reset();
  });

  // Set current year dynamically
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
