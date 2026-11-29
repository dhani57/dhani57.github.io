/**
 * main.js — Interactive & Accessible Portfolio Logic
 * Implements:
 * - Intl.DateTimeFormat real-time WIB clock
 * - Theme switcher (Light / Midnight Studio Dark) + meta theme-color sync
 * - Emil-inspired blur-masked role crossfade (respects reduced motion)
 * - Skill category tabs & interactive Dashboard mockup timeframe preview
 * - Accessible Marquee Play/Pause toggle & Mobile Drawer
 * - Morphing Copy Email + Sonner-style Toast & WCAG Form Validation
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

  // ===== 7. INTERACTIVE DASHBOARD MOCKUP TIMEFRAME SWITCHER =====
  const rangeBtns = document.querySelectorAll('.mockup-range-btn');
  const kpiRevenue = document.getElementById('kpi-revenue');
  const kpiUsers = document.getElementById('kpi-users');
  const kpiConv = document.getElementById('kpi-conv');
  const chartLabel = document.getElementById('mockup-chart-label');
  const areaPath = document.getElementById('mockup-area-path');
  const linePath = document.getElementById('mockup-line-path');

  const dashboardData = {
    '7d': {
      revenue: '$6.4K',
      revDelta: '+6.2%',
      users: '384',
      usersDelta: '+4.1%',
      conv: '4.15%',
      convDelta: '+0.8%',
      label: 'Tren Pertumbuhan (7 Hari Terakhir)',
      line: 'M0,50 Q55,44 100,26 T185,30 T240,18 T300,14',
      area: 'M0,50 Q55,44 100,26 T185,30 T240,18 T300,14 L300,76 L0,76 Z'
    },
    '30d': {
      revenue: '$24.8K',
      revDelta: '+14%',
      users: '1,420',
      usersDelta: '+8.5%',
      conv: '3.82%',
      convDelta: '+1.2%',
      label: 'Tren Pertumbuhan (30 Hari Terakhir)',
      line: 'M0,58 Q45,50 80,34 T155,38 T228,16 T300,8',
      area: 'M0,58 Q45,50 80,34 T155,38 T228,16 T300,8 L300,76 L0,76 Z'
    },
    '1y': {
      revenue: '$286K',
      revDelta: '+38%',
      users: '16.9K',
      usersDelta: '+29%',
      conv: '4.48%',
      convDelta: '+2.4%',
      label: 'Tren Pertumbuhan (1 Tahun Penuh)',
      line: 'M0,66 Q60,54 115,48 T195,24 T255,14 T300,4',
      area: 'M0,66 Q60,54 115,48 T195,24 T255,14 T300,4 L300,76 L0,76 Z'
    }
  };

  if (rangeBtns.length && kpiRevenue && kpiUsers && kpiConv) {
    rangeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const range = btn.getAttribute('data-range');
        const data = dashboardData[range];
        if (!data) return;

        rangeBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));

        kpiRevenue.innerHTML = `${data.revenue} <span class="mockup-kpi-delta">${data.revDelta}</span>`;
        kpiUsers.innerHTML = `${data.users} <span class="mockup-kpi-delta">${data.usersDelta}</span>`;
        kpiConv.innerHTML = `${data.conv} <span class="mockup-kpi-delta">${data.convDelta}</span>`;
        if (chartLabel) chartLabel.textContent = data.label;
        if (linePath) linePath.setAttribute('d', data.line);
        if (areaPath) areaPath.setAttribute('d', data.area);
      });
    });
  }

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

  // ===== 10. ACCESSIBLE CONTACT FORM VALIDATION =====
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const fields = [
        {
          input: document.getElementById('name'),
          error: document.getElementById('name-error'),
          validate: val => val.trim() ? '' : 'Masukkan nama lengkap Anda agar saya tahu siapa yang menghubungi.'
        },
        {
          input: document.getElementById('email'),
          error: document.getElementById('email-error'),
          validate: val => {
            const v = val.trim();
            if (!v) return 'Masukkan alamat email aktif Anda untuk balasan.';
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Format email belum sesuai (contoh: nama@perusahaan.com).';
            return '';
          }
        },
        {
          input: document.getElementById('subject'),
          error: document.getElementById('subject-error'),
          validate: val => val.trim() ? '' : 'Isi subjek singkat mengenai proyek atau diskusi.'
        },
        {
          input: document.getElementById('message'),
          error: document.getElementById('message-error'),
          validate: val => val.trim() ? '' : 'Tuliskan detail pesan atau kebutuhan Anda sebelum mengirim.'
        }
      ];

      let firstInvalid = null;

      fields.forEach(({ input, error, validate }) => {
        if (!input || !error) return;
        const msg = validate(input.value);
        error.textContent = msg;

        if (msg) {
          input.setAttribute('aria-invalid', 'true');
          if (!firstInvalid) firstInvalid = input;
        } else {
          input.removeAttribute('aria-invalid');
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (formFeedback) {
        formFeedback.hidden = false;
        showToast('Pesan berhasil dicatat! Terima kasih.');
        setTimeout(() => {
          formFeedback.hidden = true;
        }, 6000);
      }
      contactForm.reset();
    });
  }
});
