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

  // ===== 6. STACKED KEAHLIAN & TECH STACK CARD DECK =====
  const skillsDeckStage = document.getElementById('skills-deck-stage');
  const skillsDeck = document.getElementById('skills-deck');
  const deckCards = Array.from(document.querySelectorAll('.skill-deck-card'));
  const skillRoleTabs = Array.from(document.querySelectorAll('.skill-tab-btn[data-skill-idx]'));
  const skillDotBtns = Array.from(document.querySelectorAll('.skill-dot-btn[data-skill-idx]'));
  const skillsPrevBtn = document.getElementById('skills-prev');
  const skillsNextBtn = document.getElementById('skills-next');
  const skillsPlayToggle = document.getElementById('skills-play-toggle');
  const skillsActiveLabel = document.getElementById('skills-active-label');
  const skillsProgressFill = document.getElementById('skills-progress-fill');

  if (skillsDeck && deckCards.length) {
    const skillLabels = [
      '01 / 04 - UI/UX Designer',
      '02 / 04 - Frontend Developer',
      '03 / 04 - Backend & Database Engineer',
      '04 / 04 - Tools, Git & Workflow'
    ];
    let activeDeckIdx = 0;
    let isDeckPaused = prefersReducedMotion;
    let deckTimer = null;
    let shiftLock = false;
    let pointerStartX = null;

    const resetDeckProgress = () => {
      if (!skillsProgressFill) return;
      skillsProgressFill.classList.remove('is-running');
      if (!isDeckPaused) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            skillsProgressFill.classList.add('is-running');
          });
        });
      }
    };

    const updateStackPositions = () => {
      const total = deckCards.length;
      deckCards.forEach((card, idx) => {
        const stackPos = (idx - activeDeckIdx + total) % total;
        const isFront = stackPos === 0;
        card.setAttribute('data-stack-pos', String(stackPos));
        card.setAttribute('aria-hidden', String(!isFront));

        card.querySelectorAll('.deck-tech-pill').forEach(pill => {
          if (isFront) {
            pill.removeAttribute('tabindex');
          } else {
            pill.setAttribute('tabindex', '-1');
          }
        });
      });

      skillRoleTabs.forEach((tab, idx) => {
        tab.setAttribute('aria-selected', String(idx === activeDeckIdx));
      });

      skillDotBtns.forEach((dot, idx) => {
        dot.setAttribute('aria-selected', String(idx === activeDeckIdx));
      });

      if (skillsActiveLabel && skillLabels[activeDeckIdx]) {
        skillsActiveLabel.textContent = skillLabels[activeDeckIdx];
      }
    };

    const goToDeckCard = (targetIdx, direction = 1) => {
      const total = deckCards.length;
      const nextIdx = ((targetIdx % total) + total) % total;
      if (nextIdx === activeDeckIdx || shiftLock) return;

      const outgoingCard = deckCards[activeDeckIdx];
      if (!prefersReducedMotion && outgoingCard) {
        shiftLock = true;
        const shiftClass = direction >= 0 ? 'is-shifting-next' : 'is-shifting-prev';
        outgoingCard.classList.add(shiftClass);

        setTimeout(() => {
          activeDeckIdx = nextIdx;
          outgoingCard.classList.remove(shiftClass);
          updateStackPositions();
          resetDeckProgress();
          shiftLock = false;
        }, 210);
      } else {
        activeDeckIdx = nextIdx;
        updateStackPositions();
        resetDeckProgress();
      }
    };

    const startDeckAuto = () => {
      if (deckTimer) clearInterval(deckTimer);
      if (isDeckPaused) return;
      deckTimer = setInterval(() => {
        goToDeckCard(activeDeckIdx + 1, 1);
      }, 6000);
    };

    const syncDeckPlayBtn = () => {
      if (!skillsPlayToggle) return;
      skillsPlayToggle.setAttribute('aria-pressed', String(isDeckPaused));
      const icon = skillsPlayToggle.querySelector('i');
      const label = skillsPlayToggle.querySelector('span');
      if (icon) icon.className = isDeckPaused ? 'fas fa-play' : 'fas fa-pause';
      if (label) label.textContent = isDeckPaused ? 'Putar' : 'Jeda';
      if (skillsProgressFill) {
        skillsProgressFill.classList.toggle('is-paused', isDeckPaused);
        if (!isDeckPaused) skillsProgressFill.classList.add('is-running');
      }
    };

    // Role Tabs & Bottom Dots
    [...skillRoleTabs, ...skillDotBtns].forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-skill-idx'));
        if (Number.isNaN(idx) || idx === activeDeckIdx) return;
        const dir = idx > activeDeckIdx ? 1 : -1;
        goToDeckCard(idx, dir);
        startDeckAuto();
      });
    });

    if (skillsPrevBtn) {
      skillsPrevBtn.addEventListener('click', () => {
        goToDeckCard(activeDeckIdx - 1, -1);
        startDeckAuto();
      });
    }

    if (skillsNextBtn) {
      skillsNextBtn.addEventListener('click', () => {
        goToDeckCard(activeDeckIdx + 1, 1);
        startDeckAuto();
      });
    }

    if (skillsPlayToggle) {
      skillsPlayToggle.addEventListener('click', () => {
        isDeckPaused = !isDeckPaused;
        syncDeckPlayBtn();
        startDeckAuto();
      });
    }

    // Clicking a peeking card behind promotes it to the front
    deckCards.forEach((card, idx) => {
      card.addEventListener('click', (e) => {
        if (idx === activeDeckIdx) return;
        e.preventDefault();
        goToDeckCard(idx, 1);
        startDeckAuto();
      });

      // Clicking or focusing any Tech Stack pill updates its spotlight context inside the card
      const spotlight = card.querySelector('[data-spotlight]');
      const pills = card.querySelectorAll('.deck-tech-pill');
      pills.forEach(pill => {
        const activatePill = () => {
          pills.forEach(p => {
            const isMatch = p === pill;
            p.classList.toggle('is-active', isMatch);
            p.setAttribute('aria-pressed', String(isMatch));
          });
          if (spotlight) {
            const tagEl = spotlight.querySelector('.spotlight-tag');
            const textEl = spotlight.querySelector('.spotlight-text');
            const techTitle = pill.querySelector('span')?.textContent || '';
            const techContext = pill.getAttribute('data-context') || '';
            if (tagEl) tagEl.textContent = techTitle;
            if (textEl) textEl.textContent = techContext;
          }
        };

        pill.addEventListener('click', (e) => {
          if (idx !== activeDeckIdx) return;
          e.stopPropagation();
          activatePill();
        });
      });
    });

    // Touch / pointer swipe support across cards
    skillsDeck.addEventListener('pointerdown', (e) => {
      pointerStartX = e.clientX;
    });

    skillsDeck.addEventListener('pointerup', (e) => {
      if (pointerStartX === null) return;
      const deltaX = e.clientX - pointerStartX;
      pointerStartX = null;
      if (Math.abs(deltaX) >= 48) {
        goToDeckCard(activeDeckIdx + (deltaX < 0 ? 1 : -1), deltaX < 0 ? 1 : -1);
        startDeckAuto();
      }
    });

    // Pause auto-shift while pointer hovers or keyboard focus is inside the deck stage
    if (skillsDeckStage) {
      skillsDeckStage.addEventListener('mouseenter', () => {
        if (deckTimer) clearInterval(deckTimer);
        if (skillsProgressFill) skillsProgressFill.classList.add('is-paused');
      });

      skillsDeckStage.addEventListener('mouseleave', () => {
        if (!isDeckPaused) {
          if (skillsProgressFill) skillsProgressFill.classList.remove('is-paused');
          startDeckAuto();
        }
      });
    }

    updateStackPositions();
    syncDeckPlayBtn();
    resetDeckProgress();
    startDeckAuto();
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
