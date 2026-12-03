/**
 * main.js - Interactive & Accessible Portfolio Logic
 * Implements:
 * - Intl.DateTimeFormat real-time WIB clock
 * - Theme switcher (Light / Midnight Studio Dark) + meta theme-color sync
 * - Emil-inspired blur-masked hero role crossfade aligned to skill domains
 * - Stacked Keahlian card deck & shared implicit hover-pause vertical/marquee scrollers
 * - Compositor-first continuous Watch Film motion player & smooth Hero landing
 * - Morphing Copy Email + Sonner-style Toast
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Background workload suspension registry while Watch Film overlay occupies viewport
  let isBgSuspended = false;
  const bgResumeListeners = [];
  const setBgSuspended = (suspended) => {
    if (isBgSuspended === suspended) return;
    isBgSuspended = suspended;
    if (!suspended) {
      bgResumeListeners.forEach(fn => {
        try { fn(); } catch (e) {}
      });
    }
  };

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
      'Frontend Developer',
      'Backend & Database Engineer',
      'UI/UX Designer'
    ];
    let roleIdx = 0;

    setInterval(() => {
      if (isBgSuspended) return;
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
    let isDeckHovered = false;
    let deckTimer = null;
    let shiftLock = false;
    let pointerStartX = null;

    const resetDeckProgress = () => {
      if (!skillsProgressFill) return;
      skillsProgressFill.classList.remove('is-running', 'is-paused');
      if (!prefersReducedMotion) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            skillsProgressFill.classList.add('is-running');
            if (isDeckHovered) skillsProgressFill.classList.add('is-paused');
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
      if (prefersReducedMotion || isDeckHovered) return;
      deckTimer = setInterval(() => {
        if (isBgSuspended) return;
        goToDeckCard(activeDeckIdx + 1, 1);
      }, 6000);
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

    // Clicking a card shifts to the next card (or brings a clicked back card to the front);
    // clicking a tech stack pill inspects its context inside the card without shifting.
    deckCards.forEach((card, idx) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.deck-tech-pill')) return;
        e.preventDefault();
        if (idx === activeDeckIdx) {
          goToDeckCard(activeDeckIdx + 1, 1);
        } else {
          goToDeckCard(idx, idx > activeDeckIdx ? 1 : -1);
        }
        startDeckAuto();
      });

      const spotlight = card.querySelector('[data-spotlight]');
      const pills = card.querySelectorAll('.deck-tech-pill');
      pills.forEach(pill => {
        pill.addEventListener('click', (e) => {
          if (idx !== activeDeckIdx) return;
          e.stopPropagation();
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
        });
      });
    });

    // Touch / pointer swipe support across cards
    skillsDeck.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.deck-tech-pill')) return;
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

    // Implicit pause when cursor enters the skill deck stage
    if (skillsDeckStage) {
      skillsDeckStage.addEventListener('mouseenter', () => {
        isDeckHovered = true;
        if (deckTimer) clearInterval(deckTimer);
        if (skillsProgressFill) skillsProgressFill.classList.add('is-paused');
      });

      skillsDeckStage.addEventListener('mouseleave', () => {
        isDeckHovered = false;
        if (!prefersReducedMotion) {
          if (skillsProgressFill) skillsProgressFill.classList.remove('is-paused');
          startDeckAuto();
        }
      });
    }

    updateStackPositions();
    resetDeckProgress();
    startDeckAuto();

    bgResumeListeners.push(() => {
      if (!isDeckHovered && !prefersReducedMotion) {
        resetDeckProgress();
        startDeckAuto();
      }
    });
  }

  // ===== SHARED VERTICAL AUTO-SCROLLER (IMPLICIT HOVER PAUSE + FREE USER SCROLL) =====
  function attachVerticalAutoScroller({ container, viewport, speed = 34, holdMs = 1100, initialHoldMs = 900, isEnabled = () => true }) {
    if (!viewport) return;
    const hoverTarget = container || viewport;
    let isHovered = false;
    let isTouching = false;
    let isFocused = false;
    let touchResumeTimer = null;
    let posY = viewport.scrollTop;
    let dir = 1;
    let holdUntil = performance.now() + initialHoldMs;
    let lastTs = 0;

    hoverTarget.addEventListener('mouseenter', () => {
      isHovered = true;
      posY = viewport.scrollTop;
    });

    hoverTarget.addEventListener('mouseleave', () => {
      isHovered = false;
      posY = viewport.scrollTop;
      lastTs = 0;
    });

    hoverTarget.addEventListener('focusin', () => {
      isFocused = true;
      posY = viewport.scrollTop;
    });

    hoverTarget.addEventListener('focusout', () => {
      isFocused = false;
      posY = viewport.scrollTop;
      lastTs = 0;
    });

    viewport.addEventListener('touchstart', () => {
      isTouching = true;
      if (touchResumeTimer) clearTimeout(touchResumeTimer);
      posY = viewport.scrollTop;
    }, { passive: true });

    viewport.addEventListener('touchend', () => {
      if (touchResumeTimer) clearTimeout(touchResumeTimer);
      touchResumeTimer = setTimeout(() => {
        isTouching = false;
        posY = viewport.scrollTop;
        lastTs = 0;
      }, 1200);
    }, { passive: true });

    viewport.addEventListener('scroll', () => {
      if (isHovered || isTouching || isFocused || prefersReducedMotion) {
        posY = viewport.scrollTop;
      }
    }, { passive: true });

    if (!prefersReducedMotion) {
      let scrollerRafId = null;

      const stepScroll = (now) => {
        scrollerRafId = null;
        if (isBgSuspended) return;
        const maxScroll = viewport.scrollHeight - viewport.clientHeight;
        if (isEnabled() && !isHovered && !isTouching && !isFocused && maxScroll > 4) {
          if (!lastTs) lastTs = now;
          const dt = Math.min((now - lastTs) / 1000, 0.1);
          lastTs = now;

          if (now >= holdUntil) {
            posY += dir * speed * dt;
            if (posY >= maxScroll) {
              posY = maxScroll;
              dir = -1;
              holdUntil = now + holdMs;
            } else if (posY <= 0) {
              posY = 0;
              dir = 1;
              holdUntil = now + holdMs;
            }
            viewport.scrollTop = posY;
          }
        } else {
          lastTs = now;
        }
        scrollerRafId = requestAnimationFrame(stepScroll);
      };

      const startScroller = () => {
        if (!scrollerRafId && !isBgSuspended) {
          scrollerRafId = requestAnimationFrame(stepScroll);
        }
      };

      bgResumeListeners.push(() => {
        posY = viewport.scrollTop;
        lastTs = 0;
        startScroller();
      });

      startScroller();
    }
  }

  // ===== 6B. EXPERIENCE & EDUCATION TIMELINE AUTO-SCROLL (ACTIVE ONLY IF > 2 ITEMS) =====
  const timelineViewports = document.querySelectorAll('[data-timeline-viewport]');

  timelineViewports.forEach((viewport) => {
    const wrap = viewport.closest('.timeline-wrap') || viewport;
    const cards = viewport.querySelectorAll('.timeline-card');
    if (cards.length <= 2) return;

    const syncTimelineHeight = () => {
      const secondCard = cards[1];
      if (!secondCard) return;
      const twoCardHeight = secondCard.offsetTop + secondCard.offsetHeight + 8;
      viewport.style.maxHeight = `${twoCardHeight}px`;
    };

    wrap.classList.add('is-scrollable');
    viewport.classList.add('is-scrollable');
    syncTimelineHeight();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncTimelineHeight);
    }
    window.addEventListener('resize', syncTimelineHeight);

    attachVerticalAutoScroller({
      container: wrap,
      viewport,
      speed: 24,
      holdMs: 1400,
      initialHoldMs: 1400,
      isEnabled: () => cards.length > 2
    });
  });

  // ===== 7. WORK RESULT LIVE PREVIEWS (IMPLICIT HOVER PAUSE + FREE USER SCROLL) =====
  const previewViewports = document.querySelectorAll('.live-browser-viewport');

  previewViewports.forEach((viewport) => {
    attachVerticalAutoScroller({
      container: viewport.closest('.live-browser') || viewport,
      viewport,
      speed: 34,
      holdMs: 1100,
      initialHoldMs: 900
    });
  });

  // ===== 8. EKSPLORASI PROYEK HORIZONTAL SCROLLER (IMPLICIT HOVER PAUSE + DRAG/WHEEL LEFT-RIGHT) =====
  const marqueeViewport = document.getElementById('marquee-viewport');
  const marqueeTrack = marqueeViewport ? marqueeViewport.querySelector('.marquee-track') : null;

  if (marqueeViewport && marqueeTrack) {
    const allMarqueeCards = marqueeTrack.querySelectorAll('.marquee-card');
    const uniqueCardCount = marqueeTrack.querySelectorAll('article.marquee-card').length || Math.floor(allMarqueeCards.length / 2);
    let isHoveringMarquee = false;
    let isTouchingMarquee = false;
    let isFocusedMarquee = false;
    let isDraggingMarquee = false;
    let didDrag = false;
    let dragStartX = 0;
    let dragStartScroll = 0;
    let touchEndTimer = null;
    let posX = 0;
    let lastMarqueeTs = 0;

    let cachedLoopW = 0;
    const getLoopWidth = (force) => {
      if (!force && cachedLoopW > 0) return cachedLoopW;
      if (uniqueCardCount > 0 && allMarqueeCards[uniqueCardCount]) {
        cachedLoopW = allMarqueeCards[uniqueCardCount].offsetLeft - allMarqueeCards[0].offsetLeft;
      } else {
        cachedLoopW = marqueeTrack.scrollWidth / 2;
      }
      return cachedLoopW;
    };
    window.addEventListener('resize', () => { cachedLoopW = 0; }, { passive: true });

    const normalizeScrollForHover = () => {
      const loopW = getLoopWidth();
      if (loopW > 0 && marqueeViewport.scrollLeft < 40) {
        marqueeViewport.scrollLeft += loopW;
        posX = marqueeViewport.scrollLeft;
      }
    };

    marqueeViewport.addEventListener('mouseenter', () => {
      isHoveringMarquee = true;
      normalizeScrollForHover();
      posX = marqueeViewport.scrollLeft;
    });

    marqueeViewport.addEventListener('mouseleave', () => {
      isHoveringMarquee = false;
      isDraggingMarquee = false;
      marqueeViewport.classList.remove('is-dragging');
      const loopW = getLoopWidth();
      posX = loopW > 0 ? marqueeViewport.scrollLeft % loopW : marqueeViewport.scrollLeft;
      lastMarqueeTs = 0;
    });

    marqueeViewport.addEventListener('focusin', () => {
      isFocusedMarquee = true;
      posX = marqueeViewport.scrollLeft;
    });

    marqueeViewport.addEventListener('focusout', () => {
      isFocusedMarquee = false;
      const loopW = getLoopWidth();
      posX = loopW > 0 ? marqueeViewport.scrollLeft % loopW : marqueeViewport.scrollLeft;
      lastMarqueeTs = 0;
    });

    marqueeViewport.addEventListener('touchstart', () => {
      isTouchingMarquee = true;
      if (touchEndTimer) clearTimeout(touchEndTimer);
      normalizeScrollForHover();
      posX = marqueeViewport.scrollLeft;
    }, { passive: true });

    marqueeViewport.addEventListener('touchend', () => {
      if (touchEndTimer) clearTimeout(touchEndTimer);
      touchEndTimer = setTimeout(() => {
        isTouchingMarquee = false;
        const loopW = getLoopWidth();
        posX = loopW > 0 ? marqueeViewport.scrollLeft % loopW : marqueeViewport.scrollLeft;
        lastMarqueeTs = 0;
      }, 1200);
    }, { passive: true });

    marqueeViewport.addEventListener('scroll', () => {
      if (isHoveringMarquee || isTouchingMarquee || isDraggingMarquee || isFocusedMarquee || prefersReducedMotion) {
        posX = marqueeViewport.scrollLeft;
      }
    }, { passive: true });

    // Grab-and-drag horizontally with mouse on desktop
    marqueeViewport.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      isDraggingMarquee = true;
      didDrag = false;
      dragStartX = e.clientX;
      dragStartScroll = marqueeViewport.scrollLeft;
      marqueeViewport.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDraggingMarquee) return;
      const deltaX = e.clientX - dragStartX;
      if (Math.abs(deltaX) >= 6) didDrag = true;
      marqueeViewport.scrollLeft = dragStartScroll - deltaX;
    });

    window.addEventListener('pointerup', () => {
      if (!isDraggingMarquee) return;
      isDraggingMarquee = false;
      marqueeViewport.classList.remove('is-dragging');
      posX = marqueeViewport.scrollLeft;
    });

    marqueeViewport.addEventListener('click', (e) => {
      if (didDrag) {
        e.preventDefault();
        didDrag = false;
      }
    }, true);

    marqueeViewport.addEventListener('dragstart', (e) => {
      e.preventDefault();
    });

    if (!prefersReducedMotion) {
      let marqueeRafId = null;

      const stepMarquee = (now) => {
        marqueeRafId = null;
        if (isBgSuspended) return;
        const loopW = getLoopWidth(false);
        if (!isHoveringMarquee && !isTouchingMarquee && !isDraggingMarquee && !isFocusedMarquee && loopW > 0) {
          if (!lastMarqueeTs) lastMarqueeTs = now;
          const dt = Math.min((now - lastMarqueeTs) / 1000, 0.1);
          lastMarqueeTs = now;

          posX += 42 * dt;
          if (posX >= loopW) {
            posX -= loopW;
          }
          marqueeViewport.scrollLeft = posX;
        } else {
          lastMarqueeTs = now;
        }
        marqueeRafId = requestAnimationFrame(stepMarquee);
      };

      const startMarquee = () => {
        if (!marqueeRafId && !isBgSuspended) {
          marqueeRafId = requestAnimationFrame(stepMarquee);
        }
      };

      bgResumeListeners.push(() => {
        cachedLoopW = 0;
        posX = marqueeViewport.scrollLeft;
        lastMarqueeTs = 0;
        startMarquee();
      });

      startMarquee();
    } else {
      normalizeScrollForHover();
    }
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

  // ===== 10. IN-HERO CINEMATIC FILM ENGINE (CONTINUOUS TIMELINE, ZERO SCRUBBER LINES) =====
  const heroSection = document.getElementById('home');
  const heroCinema = document.getElementById('hero-cinema');
  const heroWatchBtn = document.getElementById('hero-watch-film');
  const openFilmBtns = document.querySelectorAll('[data-open-film]');
  const cinemaPlayPauseBtn = document.getElementById('cinema-play-pause');
  const cinemaSoundBtn = document.getElementById('cinema-sound-toggle');
  const cinemaExitBtn = document.getElementById('cinema-exit');
  const cinemaActs = Array.from(document.querySelectorAll('.cinema-act'));

  // Continuous motion targets across the 5 overlapping acts
  const cinemaAuroraA = document.getElementById('cinema-aurora-a');
  const cinemaAuroraB = document.getElementById('cinema-aurora-b');
  const cinemaA1Img = document.getElementById('cinema-a1-img');
  const cinemaA1Copy = document.getElementById('cinema-a1-copy');
  const cinemaA1Kicker = document.getElementById('cinema-a1-kicker');
  const cinemaA1Lines = [
    document.getElementById('cinema-a1-l1'),
    document.getElementById('cinema-a1-l2'),
    document.getElementById('cinema-a1-l3')
  ];
  const cinemaCounter = document.getElementById('cinema-counter');
  const cinemaA2Content = document.getElementById('cinema-a2-content');
  const cinemaStream1 = document.getElementById('cinema-stream-1');
  const cinemaStream2 = document.getElementById('cinema-stream-2');
  const cinemaOrbs = [
    { el: document.getElementById('cinema-orb-1'), stream: 1, phase: 0.04, speed: 0.00024 },
    { el: document.getElementById('cinema-orb-2'), stream: 1, phase: 0.42, speed: 0.00028 },
    { el: document.getElementById('cinema-orb-3'), stream: 2, phase: 0.16, speed: 0.00022 },
    { el: document.getElementById('cinema-orb-4'), stream: 2, phase: 0.58, speed: 0.00026 },
    { el: document.getElementById('cinema-orb-5'), stream: 1, phase: 0.76, speed: 0.00021 },
    { el: document.getElementById('cinema-orb-6'), stream: 2, phase: 0.86, speed: 0.00025 }
  ];
  const cinemaFrameLeft = document.getElementById('cinema-frame-left');
  const cinemaFrameCenter = document.getElementById('cinema-frame-center');
  const cinemaFrameRight = document.getElementById('cinema-frame-right');
  const cinemaA3Copy = document.getElementById('cinema-a3-copy');
  const cinemaKinetic1 = document.getElementById('cinema-kinetic-1');
  const cinemaKinetic2 = document.getElementById('cinema-kinetic-2');
  const cinemaA4Content = document.getElementById('cinema-a4-content');
  const cinemaA5Content = document.getElementById('cinema-a5-content');
  const cinemaA5Portrait = document.getElementById('cinema-a5-portrait');

  if (heroSection && heroCinema && cinemaActs.length && openFilmBtns.length) {
    const TOTAL_MS = 20200;
    const AUTO_EXIT_MS = 19350;
    const LUT_COUNT = 140;

    // Overlapping TransitionSeries acts (~950ms silky cross-dissolve between every act)
    const ACT_WINDOWS = [
      { start: 0, peakStart: 900, peakEnd: 4150, end: 5100 },
      { start: 4200, peakStart: 5150, peakEnd: 8550, end: 9500 },
      { start: 8600, peakStart: 9550, peakEnd: 13150, end: 14100 },
      { start: 13200, peakStart: 14150, peakEnd: 16650, end: 17600 },
      { start: 16700, peakStart: 17650, peakEnd: 19350, end: 20200 }
    ];

    const ACT_CHORDS = [
      [220.00, 277.18, 329.63, 440.00], // A major 9 atmospheric warmth
      [246.94, 311.13, 369.99, 493.88], // B add9 telemetry swell
      [196.00, 246.94, 293.66, 392.00], // G major open depth
      [174.61, 220.00, 261.63, 349.23], // F major 7 reflection
      [220.00, 329.63, 440.00, 554.37]  // A resolved hero home chord
    ];

    const numberFmt = new Intl.NumberFormat('id-ID');

    // Easing & interpolation primitives (aligned with HyperFrames / Remotion timing curves)
    const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
    const lerp = (a, b, p) => a + (b - a) * p;
    const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
    const easeOutQuart = (x) => 1 - Math.pow(1 - x, 4);
    const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const interpolate = (t, inMin, inMax, outMin, outMax, ease = (x) => x) => {
      const p = clamp((t - inMin) / (inMax - inMin), 0, 1);
      return lerp(outMin, outMax, ease(p));
    };

    let isCinemaOpen = false;
    let isCinemaClosing = false;
    let isPlaying = false;
    let isSoundOn = false;
    let cinemaMs = 0;
    let activeChordIdx = -1;
    let lastCounterText = '';
    let openedAtMs = 0;

    let cinemaRafId = null;
    let openRafId = null;
    let closeTimerId = null;
    let focusTimerId = null;
    let lastTs = 0;
    let lastTriggerEl = null;

    // Pre-sampled invisible Bezier trajectories for Act 2 luminous bokeh particles
    let streamPts1 = null;
    let streamPts2 = null;

    const samplePathLut = (pathEl) => {
      if (!pathEl || typeof pathEl.getTotalLength !== 'function') return null;
      try {
        const len = pathEl.getTotalLength();
        if (!len) return null;
        const pts = new Array(LUT_COUNT);
        for (let i = 0; i < LUT_COUNT; i++) {
          const p = pathEl.getPointAtLength((i / (LUT_COUNT - 1)) * len);
          pts[i] = `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
        }
        return pts;
      } catch (e) {
        return null;
      }
    };

    const ensureStreamLuts = () => {
      if (!streamPts1 && cinemaStream1) streamPts1 = samplePathLut(cinemaStream1);
      if (!streamPts2 && cinemaStream2) streamPts2 = samplePathLut(cinemaStream2);
    };

    // Subtle Web Audio Cinematic Ambient Pad (muted until toggled on)
    let audioCtx = null;
    let masterGain = null;
    let oscNodes = [];

    const ensureAudioEngine = () => {
      if (audioCtx) return true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      try {
        audioCtx = new AudioCtx();
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 460;

        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.0001;
        filter.connect(masterGain);
        masterGain.connect(audioCtx.destination);

        oscNodes = ACT_CHORDS[0].map((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const voiceGain = audioCtx.createGain();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.value = freq;
          voiceGain.gain.value = 0.022;
          osc.connect(voiceGain);
          voiceGain.connect(filter);
          osc.start();
          return osc;
        });
        return true;
      } catch (e) {
        return false;
      }
    };

    const syncAudioChord = (actIdx) => {
      if (!audioCtx || !oscNodes.length) return;
      const chord = ACT_CHORDS[actIdx] || ACT_CHORDS[0];
      oscNodes.forEach((osc, i) => {
        osc.frequency.setTargetAtTime(chord[i] || chord[0], audioCtx.currentTime, 0.55);
      });
    };

    const setSoundEnabled = (enabled) => {
      if (enabled) {
        if (!ensureAudioEngine()) return;
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
        syncAudioChord(Math.max(0, activeChordIdx));
        masterGain.gain.setTargetAtTime(0.85, audioCtx.currentTime, 0.32);
      } else if (audioCtx && masterGain) {
        masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.28);
      }
      isSoundOn = enabled;
      if (cinemaSoundBtn) {
        cinemaSoundBtn.setAttribute('aria-pressed', String(enabled));
        cinemaSoundBtn.classList.toggle('is-active', enabled);
        const icon = cinemaSoundBtn.querySelector('i');
        const label = cinemaSoundBtn.querySelector('span');
        if (icon) icon.className = enabled ? 'fas fa-volume-up' : 'fas fa-volume-mute';
        if (label) label.textContent = enabled ? 'Suara Nyala' : 'Suara';
      }
    };

    const updatePlayPauseUI = (playing) => {
      if (!cinemaPlayPauseBtn) return;
      cinemaPlayPauseBtn.setAttribute('aria-pressed', String(!playing));
      const icon = cinemaPlayPauseBtn.querySelector('i');
      if (icon) icon.className = playing ? 'fas fa-pause' : 'fas fa-play';
    };

    const renderFrame = (t) => {
      // 1. Organic atmospheric aurora drift across the whole film
      if (!prefersReducedMotion) {
        const waveA = Math.sin(t * 0.00052);
        const waveB = Math.cos(t * 0.00041);
        if (cinemaAuroraA) {
          cinemaAuroraA.style.transform = `translate3d(${(waveA * 6.5).toFixed(2)}%, ${(waveB * 5.2).toFixed(2)}%, 0) scale(${(1 + waveA * 0.07).toFixed(3)})`;
        }
        if (cinemaAuroraB) {
          cinemaAuroraB.style.transform = `translate3d(${(-waveB * 6.0).toFixed(2)}%, ${(waveA * 5.8).toFixed(2)}%, 0) scale(${(1 + waveB * 0.08).toFixed(3)})`;
        }
      }

      // 2. Sync harmonic audio chord to active act
      let currentAct = 0;
      for (let i = ACT_WINDOWS.length - 1; i >= 0; i--) {
        if (t >= ACT_WINDOWS[i].start + 250) {
          currentAct = i;
          break;
        }
      }
      if (currentAct !== activeChordIdx) {
        activeChordIdx = currentAct;
        if (isSoundOn) syncAudioChord(currentAct);
      }

      // 3. Overlapping TransitionSeries envelopes for all 5 acts
      for (let i = 0; i < ACT_WINDOWS.length; i++) {
        const win = ACT_WINDOWS[i];
        const actEl = cinemaActs[i];
        if (!actEl) continue;

        const isVisibleRange = t >= win.start && t <= win.end;
        if (!isVisibleRange) {
          if (actEl.style.visibility !== 'hidden') {
            actEl.style.opacity = '0';
            actEl.style.visibility = 'hidden';
            actEl.setAttribute('aria-hidden', 'true');
          }
          continue;
        }

        const enterP = interpolate(t, win.start, win.peakStart, 0, 1, easeOutCubic);
        const exitP = i === ACT_WINDOWS.length - 1
          ? 0 // Final act dissolves seamlessly with the entire cinema canvas back into Hero
          : interpolate(t, win.peakEnd, win.end, 0, 1, easeInOutCubic);
        const opacity = enterP * (1 - exitP);

        actEl.style.visibility = 'visible';
        actEl.style.opacity = opacity.toFixed(4);
        actEl.setAttribute('aria-hidden', opacity < 0.15 ? 'true' : 'false');

        if (!prefersReducedMotion) {
          const blurPx = (1 - enterP) * 9 + exitP * 10;
          const actScale = 0.965 + enterP * 0.035 + exitP * 0.04;
          actEl.style.transform = `scale(${actScale.toFixed(4)})`;
          actEl.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
        } else {
          actEl.style.transform = 'none';
          actEl.style.filter = 'none';
        }
      }

      // 4. ACT 0: Atmospheric Portrait Ken Burns + Masked Kinetic Manifesto
      if (t <= ACT_WINDOWS[0].end) {
        if (!prefersReducedMotion) {
          if (cinemaA1Img) {
            const imgScale = interpolate(t, 0, 5100, 1.14, 1.03);
            const imgY = interpolate(t, 0, 5100, 1.4, -1.6);
            cinemaA1Img.style.transform = `scale(${imgScale.toFixed(4)}) translate3d(0, ${imgY.toFixed(2)}%, 0)`;
          }
          if (cinemaA1Kicker) {
            const kp = interpolate(t, 280, 1050, 0, 1, easeOutCubic);
            cinemaA1Kicker.style.opacity = kp.toFixed(3);
            cinemaA1Kicker.style.transform = `translate3d(0, ${(14 * (1 - kp)).toFixed(1)}px, 0)`;
          }
          const lineStarts = [380, 540, 700];
          for (let i = 0; i < cinemaA1Lines.length; i++) {
            const lineEl = cinemaA1Lines[i];
            if (!lineEl) continue;
            const lp = interpolate(t, lineStarts[i], lineStarts[i] + 920, 0, 1, easeOutQuart);
            lineEl.style.transform = `translate3d(0, ${(112 * (1 - lp)).toFixed(2)}%, 0)`;
            lineEl.style.opacity = Math.min(1, lp * 1.4).toFixed(3);
          }
          if (cinemaA1Copy) {
            const driftY = interpolate(t, 0, 5100, 8, -10);
            cinemaA1Copy.style.transform = `translate3d(0, ${driftY.toFixed(2)}px, 0)`;
          }
        } else {
          if (cinemaA1Kicker) { cinemaA1Kicker.style.opacity = '1'; cinemaA1Kicker.style.transform = 'none'; }
          cinemaA1Lines.forEach(el => { if (el) { el.style.transform = 'none'; el.style.opacity = '1'; } });
        }
      }

      // 5. ACT 1: Telkomsel 1.000.000+ Counter + Floating Luminous Orbs
      if (t >= ACT_WINDOWS[1].start && t <= ACT_WINDOWS[1].end) {
        if (cinemaCounter) {
          if (prefersReducedMotion) {
            if (lastCounterText !== '1.000.000+') {
              lastCounterText = '1.000.000+';
              cinemaCounter.textContent = lastCounterText;
            }
          } else {
            const cp = interpolate(t, 4550, 7150, 0, 1, easeOutCubic);
            const val = Math.round(1000000 * cp);
            const nextStr = val >= 1000000 ? '1.000.000+' : numberFmt.format(val);
            if (nextStr !== lastCounterText) {
              lastCounterText = nextStr;
              cinemaCounter.textContent = nextStr;
            }
          }
        }

        if (!prefersReducedMotion) {
          if (cinemaA2Content) {
            const s = interpolate(t, 4200, 9500, 0.965, 1.03);
            cinemaA2Content.style.transform = `scale(${s.toFixed(4)})`;
          }
          ensureStreamLuts();
          if (streamPts1 && streamPts2) {
            for (let i = 0; i < cinemaOrbs.length; i++) {
              const orb = cinemaOrbs[i];
              if (!orb.el) continue;
              const lut = orb.stream === 1 ? streamPts1 : streamPts2;
              const u = ((t - 4200) * orb.speed + orb.phase) % 1;
              const idx = clamp(Math.floor(u * (LUT_COUNT - 1)), 0, LUT_COUNT - 1);
              orb.el.setAttribute('transform', `translate(${lut[idx]})`);
            }
          }
        }
      }

      // 6. ACT 2: 3D Perspective Floating Production Gallery
      if (t >= ACT_WINDOWS[2].start && t <= ACT_WINDOWS[2].end) {
        if (!prefersReducedMotion) {
          const p = interpolate(t, 8600, 14100, 0, 1);
          const enter3 = interpolate(t, 8600, 9900, 0, 1, easeOutQuart);

          if (cinemaFrameCenter) {
            const cx = lerp(-18, 18, p);
            const cy = lerp(24, -6, enter3) + lerp(4, -6, p);
            const cScale = lerp(0.94, 1.045, p);
            const cRot = lerp(-3.5, 3.5, p);
            cinemaFrameCenter.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) scale(${cScale.toFixed(4)}) rotateY(${cRot.toFixed(2)}deg)`;
          }
          if (cinemaFrameLeft) {
            const lx = lerp(-64, -50, p);
            const ly = lerp(20, -6, p);
            cinemaFrameLeft.style.opacity = (0.72 * enter3).toFixed(3);
            cinemaFrameLeft.style.transform = `translate3d(${lx.toFixed(2)}%, ${ly.toFixed(1)}px, -120px) rotateY(16deg) scale(0.86)`;
          }
          if (cinemaFrameRight) {
            const rx = lerp(64, 50, p);
            const ry = lerp(-8, 16, p);
            cinemaFrameRight.style.opacity = (0.72 * enter3).toFixed(3);
            cinemaFrameRight.style.transform = `translate3d(${rx.toFixed(2)}%, ${ry.toFixed(1)}px, -120px) rotateY(-16deg) scale(0.86)`;
          }
          if (cinemaA3Copy) {
            const cp = interpolate(t, 8950, 10050, 0, 1, easeOutQuart);
            cinemaA3Copy.style.opacity = cp.toFixed(3);
            cinemaA3Copy.style.transform = `translate3d(0, ${(18 * (1 - cp)).toFixed(1)}px, 0)`;
          }
        } else {
          if (cinemaFrameCenter) cinemaFrameCenter.style.transform = 'none';
          if (cinemaFrameLeft) { cinemaFrameLeft.style.opacity = '0.68'; cinemaFrameLeft.style.transform = 'translate3d(-56%, 0, -120px) scale(0.85)'; }
          if (cinemaFrameRight) { cinemaFrameRight.style.opacity = '0.68'; cinemaFrameRight.style.transform = 'translate3d(56%, 0, -120px) scale(0.85)'; }
          if (cinemaA3Copy) { cinemaA3Copy.style.opacity = '1'; cinemaA3Copy.style.transform = 'none'; }
        }
      }

      // 7. ACT 3: Craft & Mentorship Kinetic Typography
      if (t >= ACT_WINDOWS[3].start && t <= ACT_WINDOWS[3].end) {
        if (!prefersReducedMotion) {
          const p = interpolate(t, 13200, 17600, 0, 1);
          if (cinemaKinetic1) {
            cinemaKinetic1.style.transform = `translate3d(${lerp(2, -16, p).toFixed(2)}%, 0, 0)`;
          }
          if (cinemaKinetic2) {
            cinemaKinetic2.style.transform = `translate3d(${lerp(-16, 2, p).toFixed(2)}%, 0, 0)`;
          }
          if (cinemaA4Content) {
            const s = lerp(0.97, 1.025, p);
            const y = lerp(12, -8, p);
            cinemaA4Content.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
          }
        }
      }

      // 8. ACT 4: Finale Luminous Portrait Convergence
      if (t >= ACT_WINDOWS[4].start) {
        if (!prefersReducedMotion) {
          const p = interpolate(t, 16700, 19800, 0, 1, easeOutQuart);
          if (cinemaA5Portrait) {
            const ps = lerp(1.10, 1.0, p);
            cinemaA5Portrait.style.transform = `scale(${ps.toFixed(4)})`;
          }
          if (cinemaA5Content) {
            const y = lerp(16, 0, p);
            cinemaA5Content.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
          }
        }
      }
    };

    const tickCinema = (now) => {
      if (!isCinemaOpen || !isPlaying || isCinemaClosing) {
        cinemaRafId = null;
        return;
      }
      if (!lastTs) lastTs = now;
      const dt = Math.min(now - lastTs, 100);
      lastTs = now;
      cinemaMs = Math.min(TOTAL_MS, cinemaMs + dt);
      renderFrame(cinemaMs);

      if (cinemaMs >= AUTO_EXIT_MS) {
        closeCinema(true);
        return;
      }
      cinemaRafId = requestAnimationFrame(tickCinema);
    };

    const setPlaying = (playing) => {
      isPlaying = playing;
      updatePlayPauseUI(playing);
      lastTs = 0;

      if (playing && isCinemaOpen && !isCinemaClosing && !cinemaRafId) {
        cinemaRafId = requestAnimationFrame(tickCinema);
      } else if (!playing && cinemaRafId) {
        cancelAnimationFrame(cinemaRafId);
        cinemaRafId = null;
      }
    };

    const clearPendingTimers = () => {
      clearTimeout(closeTimerId);
      clearTimeout(focusTimerId);
      if (openRafId) {
        cancelAnimationFrame(openRafId);
        openRafId = null;
      }
    };

    const resetCinemaState = () => {
      cinemaMs = 0;
      activeChordIdx = -1;
      lastCounterText = '';
      if (cinemaCounter) cinemaCounter.textContent = '0';
      cinemaActs.forEach(act => {
        act.style.opacity = '0';
        act.style.visibility = 'hidden';
        act.style.transform = '';
        act.style.filter = '';
        act.setAttribute('aria-hidden', 'true');
      });
    };

    const restoreFocus = (returnedNaturally) => {
      const target = returnedNaturally
        ? heroWatchBtn
        : ((lastTriggerEl && lastTriggerEl.isConnected && lastTriggerEl.getClientRects().length)
          ? lastTriggerEl
          : heroWatchBtn);
      if (target && typeof target.focus === 'function') {
        target.focus({ preventScroll: true });
      }
    };

    const closeCinema = (returnedNaturally = false) => {
      if (!isCinemaOpen || isCinemaClosing) return;
      isCinemaClosing = true;
      isCinemaOpen = false;
      clearPendingTimers();
      setPlaying(false);

      if (audioCtx && masterGain && isSoundOn) {
        masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.34);
      }
      setSoundEnabled(false);

      // Simultaneous smooth return: cinema canvas dissolves while Hero content & header breathe back in
      heroSection.classList.add('is-cinema-closing');
      heroSection.classList.remove('is-cinema-active');
      document.body.classList.remove('is-hero-cinema');
      heroCinema.setAttribute('aria-hidden', 'true');
      setBgSuspended(false);

      closeTimerId = setTimeout(() => {
        isCinemaClosing = false;
        heroSection.classList.remove('is-cinema-closing');
        heroCinema.classList.remove('is-mounted');
        resetCinemaState();
        if (returnedNaturally || window.scrollY < heroSection.offsetHeight * 0.5) {
          restoreFocus(returnedNaturally);
        }
      }, prefersReducedMotion ? 200 : 980);
    };

    const openCinema = (triggerEl) => {
      if (isCinemaOpen && !isCinemaClosing) return;
      lastTriggerEl = triggerEl || document.activeElement;
      if (typeof setMenuOpen === 'function') setMenuOpen(false);

      clearPendingTimers();
      isCinemaClosing = false;
      isCinemaOpen = true;
      openedAtMs = performance.now();

      // Smoothly bring Hero into focus if triggered from another scroll position
      if (window.scrollY > 8) {
        try {
          window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        } catch (e) {
          window.scrollTo(0, 0);
        }
      }

      resetCinemaState();
      heroSection.classList.remove('is-cinema-closing');
      heroCinema.classList.add('is-mounted');
      heroCinema.setAttribute('aria-hidden', 'false');
      setBgSuspended(true);

      if (cinemaA1Img && typeof cinemaA1Img.decode === 'function') {
        cinemaA1Img.decode().catch(() => {});
      }

      // Force initial layout commit so CSS opacity/blur morph transitions smoothly from 0 -> 1
      void heroCinema.offsetWidth;
      heroSection.classList.add('is-cinema-active');
      document.body.classList.add('is-hero-cinema');

      openRafId = requestAnimationFrame(() => {
        openRafId = null;
        if (!isCinemaOpen || isCinemaClosing) return;
        ensureStreamLuts();
        renderFrame(0);
        setPlaying(true);
      });

      if (cinemaExitBtn) {
        focusTimerId = setTimeout(() => {
          if (isCinemaOpen && !isCinemaClosing) {
            cinemaExitBtn.focus({ preventScroll: true });
          }
        }, 280);
      }
    };

    openFilmBtns.forEach(btn => {
      btn.addEventListener('click', () => openCinema(btn));
    });

    if (cinemaExitBtn) {
      cinemaExitBtn.addEventListener('click', () => closeCinema(false));
    }

    if (cinemaPlayPauseBtn) {
      cinemaPlayPauseBtn.addEventListener('click', () => {
        if (!isCinemaOpen || isCinemaClosing) return;
        setPlaying(!isPlaying);
      });
    }

    if (cinemaSoundBtn) {
      cinemaSoundBtn.addEventListener('click', () => {
        if (!isCinemaOpen || isCinemaClosing) return;
        setSoundEnabled(!isSoundOn);
      });
    }

    // Gracefully return Hero to normal if user naturally scrolls well past Hero section
    window.addEventListener('scroll', () => {
      if (!isCinemaOpen || isCinemaClosing) return;
      if (performance.now() - openedAtMs < 900) return;
      if (window.scrollY > heroSection.offsetHeight * 0.65) {
        closeCinema(false);
      }
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (!isCinemaOpen || isCinemaClosing) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCinema(false);
      } else if (e.code === 'Space' && !e.target.closest('button, a')) {
        e.preventDefault();
        setPlaying(!isPlaying);
      }
    });
  }
});
