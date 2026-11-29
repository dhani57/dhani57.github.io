/**
 * main.js - Interactive & Accessible Portfolio Logic
 * Implements:
 * - Intl.DateTimeFormat real-time WIB clock
 * - Theme switcher (Light / Midnight Studio Dark) + meta theme-color sync
 * - Emil-inspired blur-masked role crossfade (respects reduced motion)
 * - Skill category tabs & interactive 3D Featured Stage showcase (Koperasi & MERS)
 * - Accessible Marquee Play/Pause toggle & Mobile Drawer
 * - Morphing Copy Email + Sonner-style Toast
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== 1. REAL-TIME WIB CLOCK (Intl.DateTimeFormat) =====
  const navClock = document.getElementById('nav-clock');
  const mobileClock = document.getElementById('mobile-clock');
  let timeFormatter = null;

  try {
    timeFormatter = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  } catch (e) {
    timeFormatter = null;
  }

  function updateClock() {
    const now = new Date();
    const formatted = timeFormatter
      ? timeFormatter.format(now)
      : `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const label = `${formatted}\u00A0WIB`;

    if (navClock) navClock.textContent = label;
    if (mobileClock) mobileClock.textContent = label;
  }

  updateClock();
  setInterval(updateClock, 15000);

  // ===== 2. THEME SWITCHER (LIGHT / DARK) =====
  const themeToggle = document.getElementById('theme-toggle');
  const mobileThemeToggle = document.getElementById('mobile-theme-toggle');
  const themeColorMeta = document.getElementById('theme-color-meta');

  function syncThemeUI(isDark) {
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      const icon = themeToggle.querySelector('i');
      if (icon) {
        icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
      }
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isDark ? '#0B0D12' : '#F6F7FA');
    }
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch (e) {}
    syncThemeUI(isDark);
  }

  // Initialize UI icon state from DOM
  syncThemeUI(document.documentElement.getAttribute('data-theme') === 'dark');

  function handleThemeToggle() {
    const currentIsDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(currentIsDark ? 'light' : 'dark');
  }

  if (themeToggle) themeToggle.addEventListener('click', handleThemeToggle);
  if (mobileThemeToggle) mobileThemeToggle.addEventListener('click', handleThemeToggle);

  // ===== 3. HEADER SCROLL STATE & ACTIVE NAV TRACKER =====
  const header = document.getElementById('site-header');
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function onScroll() {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 20);
    }

    if (sections.length && navLinks.length) {
      const scrollPos = window.scrollY + 150;
      sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');

        if (scrollPos >= top && scrollPos < top + height) {
          navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ===== 4. MOBILE DRAWER MENU =====
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMenuOpen(isOpen) {
    if (!hamburger || !mobileMenu) return;
    hamburger.classList.toggle('is-active', isOpen);
    mobileMenu.classList.toggle('is-open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const nextState = !mobileMenu.classList.contains('is-open');
      setMenuOpen(nextState);
    });

    mobileMenu.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (
        mobileMenu.classList.contains('is-open') &&
        !header.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setMenuOpen(false);
        hamburger.focus();
      }
    });
  }

  // ===== 5. BLUR-MASKED HERO ROLE CROSSFADE =====
  const roleDynamic = document.getElementById('hero-role-dynamic');
  if (roleDynamic && !prefersReducedMotion) {
    const roles = [
      'Fullstack Web Developer',
      'Frontend UI Engineer',
      'Performance & A11y Advocate'
    ];
    let roleIdx = 0;

    setInterval(() => {
      roleDynamic.classList.add('is-swapping');
      setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        roleDynamic.textContent = roles[roleIdx];
        roleDynamic.classList.remove('is-swapping');
      }, 220);
    }, 3400);
  }

  // ===== 6. INTERACTIVE SKILL CATEGORY FILTER TABS =====
  const skillTabs = document.querySelectorAll('.skill-tab-btn');
  const techTiles = document.querySelectorAll('.tech-tile');

  if (skillTabs.length && techTiles.length) {
    skillTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const filter = tab.getAttribute('data-skill-filter');

        skillTabs.forEach(btn => {
          btn.setAttribute('aria-selected', String(btn === tab));
        });

        techTiles.forEach(tile => {
          const group = tile.getAttribute('data-group');
          const matches = filter === 'all' || group === filter;
          tile.classList.toggle('is-hidden', !matches);
        });
      });
    });
  }

  // ===== 7. LIVE PREVIEW AUTO-SCROLL PAUSE / PLAY CONTROLS =====
  const scrollToggleBtns = document.querySelectorAll('.live-scroll-btn[data-toggle-scroll]');

  scrollToggleBtns.forEach((btn) => {
    const targetId = btn.getAttribute('data-toggle-scroll');
    const viewport = targetId ? document.getElementById(targetId) : null;
    if (!viewport) return;

    if (prefersReducedMotion) {
      viewport.classList.add('is-paused');
      btn.setAttribute('aria-pressed', 'true');
      const icon = btn.querySelector('i');
      const label = btn.querySelector('span');
      if (icon) icon.className = 'fas fa-play';
      if (label) label.textContent = 'Putar';
    }

    btn.addEventListener('click', () => {
      const isPaused = viewport.classList.toggle('is-paused');
      btn.setAttribute('aria-pressed', String(isPaused));

      const icon = btn.querySelector('i');
      const label = btn.querySelector('span');
      if (icon) icon.className = isPaused ? 'fas fa-play' : 'fas fa-pause';
      if (label) label.textContent = isPaused ? 'Putar' : 'Jeda';
    });
  });

  // ===== 8. MARQUEE PLAY / PAUSE CONTROL =====
  const marqueeToggle = document.getElementById('marquee-toggle');
  const marqueeViewport = document.getElementById('marquee-viewport');

  if (marqueeToggle && marqueeViewport) {
    marqueeToggle.addEventListener('click', () => {
      const isPaused = marqueeViewport.classList.toggle('is-paused');
      marqueeToggle.setAttribute('aria-pressed', String(isPaused));

      const icon = marqueeToggle.querySelector('i');
      const label = marqueeToggle.querySelector('span');
      if (icon) icon.className = isPaused ? 'fas fa-play' : 'fas fa-pause';
      if (label) label.textContent = isPaused ? 'Putar Gerakan' : 'Jeda Gerakan';
    });
  }

  // ===== 9. SONNER-STYLE TOAST & MORPHING COPY EMAIL =====
  const toastContainer = document.getElementById('toast-container');

  function showToast(message) {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas fa-check-circle" aria-hidden="true"></i><span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('is-leaving');
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  const copyButtons = document.querySelectorAll('[data-copy-email]');
  copyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const email = 'dhnahmad32@gmail.com';
      const icon = btn.querySelector('i');
      const label = btn.querySelector('.copy-label');

      const onCopySuccess = () => {
        btn.classList.add('is-copied');
        if (icon) icon.className = 'fas fa-check';
        if (label) label.textContent = 'Tersalin!';
        showToast('Email dhnahmad32@gmail.com disalin ke clipboard');

        setTimeout(() => {
          btn.classList.remove('is-copied');
          if (icon) icon.className = 'far fa-copy';
          if (label) label.textContent = 'Salin Email';
        }, 2000);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(onCopySuccess).catch(() => {
          window.location.href = `mailto:${email}`;
        });
      } else {
        window.location.href = `mailto:${email}`;
      }
    });
  });
});
