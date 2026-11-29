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

  // ===== 10. CONTINUOUS MOTION WATCH FILM PLAYER (COMPOSITOR-FIRST) =====
  const filmOverlay = document.getElementById('film-overlay');
  const heroSection = document.getElementById('home');
  const heroWatchBtn = document.getElementById('hero-watch-film');
  const openFilmBtns = document.querySelectorAll('[data-open-film]');
  const filmCloseBtn = document.getElementById('film-close');
  const filmPlayPauseBtn = document.getElementById('film-play-pause');
  const filmRestartBtn = document.getElementById('film-restart');
  const filmSoundBtn = document.getElementById('film-sound-toggle');
  const filmCueLabel = document.getElementById('film-cue-label');
  const filmTimecode = document.getElementById('film-timecode');
  const filmEq = document.getElementById('film-eq');
  const filmScrubber = document.getElementById('film-scrubber');
  const filmScrubberFill = document.getElementById('film-scrubber-fill');
  const filmScrubberHead = document.getElementById('film-scrubber-head');
  const filmCueTicks = Array.from(document.querySelectorAll('.film-cue-tick'));
  const filmBeats = Array.from(document.querySelectorAll('.film-beat'));

  // Dynamic beat motion targets
  const filmB1Photo = document.getElementById('film-b1-photo');
  const filmB2Counter = document.getElementById('film-b2-counter');
  const filmPipePathA = document.getElementById('film-pipe-path-a');
  const filmPipePathB = document.getElementById('film-pipe-path-b');
  const filmPipeDots = [
    { el: document.getElementById('film-pipe-dot-1'), isPathA: true, phase: 0.05 },
    { el: document.getElementById('film-pipe-dot-2'), isPathA: true, phase: 0.55 },
    { el: document.getElementById('film-pipe-dot-3'), isPathA: false, phase: 0.25 },
    { el: document.getElementById('film-pipe-dot-4'), isPathA: false, phase: 0.75 }
  ];
  const filmMersSteps = Array.from(document.querySelectorAll('.film-b3-flow-step'));

  if (filmOverlay && filmBeats.length && openFilmBtns.length) {
    const TOTAL_MS = 24000;
    const OUTRO_START_MS = 22850;
    const LUT_COUNT = 120;
    const BEAT_WINDOWS = [
      { inAt: 0, visibleUntil: 5150, outUntil: 5750 },
      { inAt: 4600, visibleUntil: 10550, outUntil: 11150 },
      { inAt: 10000, visibleUntil: 16150, outUntil: 16750 },
      { inAt: 15600, visibleUntil: 20350, outUntil: 20950 },
      { inAt: 19800, visibleUntil: TOTAL_MS, outUntil: TOTAL_MS + 1000 }
    ];
    const CUES = [
      { start: 0, label: 'Prolog' },
      { start: 4800, label: 'Telkomsel KP' },
      { start: 10200, label: 'Karya Aktif' },
      { start: 16000, label: 'Asisten Lab & Stack' },
      { start: 20000, label: 'Menuju Hero' }
    ];
    const CUE_CHORDS = [
      [261.63, 329.63, 392.00, 493.88],
      [293.66, 369.99, 440.00, 523.25],
      [220.00, 329.63, 392.00, 493.88],
      [174.61, 261.63, 329.63, 440.00],
      [261.63, 392.00, 493.88, 587.33]
    ];
    const numberFmt = new Intl.NumberFormat('id-ID');

    let isFilmOpen = false;
    let isPlaying = false;
    let isFinishing = false;
    let isCancelling = false;
    let isSoundOn = false;
    let isScrubbing = false;
    let wasPlayingBeforeScrub = false;
    let filmMs = 0;
    let activeCueIdx = -1;
    let activeMersStep = -1;
    let lastTimecodeText = '';
    let lastCounterText = '';
    const prevBeatState = new Array(filmBeats.length).fill(-1);

    let filmRafId = null;
    let openRafId = null;
    let lastFilmTs = 0;
    let finishTimerId = null;
    let openFocusTimerId = null;
    let cueSwapTimerId = null;
    let heroLandTimerId = null;
    let lastTriggerEl = null;

    // Pre-sampled SVG path lookup tables (built once, zero getPointAtLength inside rAF)
    let pipePtsA = null;
    let pipePtsB = null;

    const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
    const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);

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

    const ensureSvgLuts = () => {
      if (!pipePtsA && filmPipePathA) pipePtsA = samplePathLut(filmPipePathA);
      if (!pipePtsB && filmPipePathB) pipePtsB = samplePathLut(filmPipePathB);
    };

    // Subtle Web Audio Ambient Synth (muted until user clicks sound button)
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
        filter.frequency.value = 520;

        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.0001;
        filter.connect(masterGain);
        masterGain.connect(audioCtx.destination);

        oscNodes = CUE_CHORDS[0].map((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const voiceGain = audioCtx.createGain();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.value = freq;
          voiceGain.gain.value = 0.024;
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

    const syncAudioChord = (cueIdx) => {
      if (!audioCtx || !oscNodes.length) return;
      const chord = CUE_CHORDS[cueIdx] || CUE_CHORDS[0];
      oscNodes.forEach((osc, i) => {
        osc.frequency.setTargetAtTime(chord[i] || chord[0], audioCtx.currentTime, 0.42);
      });
    };

    const setSoundEnabled = (enabled) => {
      if (enabled) {
        if (!ensureAudioEngine()) return;
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
        syncAudioChord(Math.max(0, activeCueIdx));
        masterGain.gain.setTargetAtTime(0.85, audioCtx.currentTime, 0.25);
      } else if (audioCtx && masterGain) {
        masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.22);
      }
      isSoundOn = enabled;
      if (filmSoundBtn) {
        filmSoundBtn.setAttribute('aria-pressed', String(enabled));
        filmSoundBtn.classList.toggle('is-unmuted', enabled);
        const icon = filmSoundBtn.querySelector('i');
        const label = filmSoundBtn.querySelector('span');
        if (icon) icon.className = enabled ? 'fas fa-volume-up' : 'fas fa-volume-mute';
        if (label) label.textContent = enabled ? 'Suara Nyala' : 'Suara Mati';
      }
      if (filmEq) {
        filmEq.classList.toggle('is-active', enabled && isPlaying && !isFinishing);
      }
    };

    const formatTimecode = (ms) => {
      const clampedSec = Math.max(0, ms / 1000);
      const secInt = Math.floor(clampedSec);
      const tenths = Math.floor((clampedSec - secInt) * 10);
      const m = String(Math.floor(secInt / 60)).padStart(2, '0');
      const s = String(secInt % 60).padStart(2, '0');
      return `${m}:${s}.${tenths}`;
    };

    const updateCueUI = (t) => {
      let nextCue = 0;
      for (let i = CUES.length - 1; i >= 0; i--) {
        if (t >= CUES[i].start) {
          nextCue = i;
          break;
        }
      }
      if (nextCue === activeCueIdx) return;
      activeCueIdx = nextCue;

      if (filmCueLabel) {
        clearTimeout(cueSwapTimerId);
        if (prefersReducedMotion) {
          filmCueLabel.textContent = CUES[nextCue].label;
        } else {
          filmCueLabel.classList.add('is-swapping');
          cueSwapTimerId = setTimeout(() => {
            filmCueLabel.textContent = CUES[nextCue].label;
            filmCueLabel.classList.remove('is-swapping');
          }, 140);
        }
      }

      filmCueTicks.forEach((tick, i) => {
        tick.classList.toggle('is-active', i === nextCue);
      });

      if (isSoundOn) {
        syncAudioChord(nextCue);
      }
    };

    const renderFrame = (t) => {
      const totalPct = clamp(t / TOTAL_MS, 0, 1);

      // 1. Compositor scrubber bar & throttled timecode text
      if (filmScrubberFill) {
        filmScrubberFill.style.transform = `scaleX(${totalPct.toFixed(4)})`;
      }
      if (filmScrubberHead) {
        filmScrubberHead.style.left = `${(totalPct * 100).toFixed(2)}%`;
      }

      const tcText = `${formatTimecode(t)} / ${formatTimecode(TOTAL_MS)}`;
      if (tcText !== lastTimecodeText) {
        lastTimecodeText = tcText;
        if (filmTimecode) filmTimecode.textContent = tcText;
        if (filmScrubber) filmScrubber.setAttribute('aria-valuenow', (t / 1000).toFixed(1));
      }
      updateCueUI(t);

      // 2. State-guarded beat transitions (mutate DOM only on beat transitions)
      BEAT_WINDOWS.forEach((win, i) => {
        const beat = filmBeats[i];
        if (!beat) return;
        const nextState = t >= win.inAt && t < win.visibleUntil ? 1
          : (t >= win.visibleUntil && t < win.outUntil ? 2 : 0);
        if (nextState !== prevBeatState[i]) {
          prevBeatState[i] = nextState;
          beat.classList.toggle('is-visible', nextState === 1);
          beat.classList.toggle('is-leaving', nextState === 2);
          beat.setAttribute('aria-hidden', String(nextState !== 1));
        }
      });

      if (prefersReducedMotion) {
        if (filmB2Counter && lastCounterText !== '1.000.000+') {
          lastCounterText = '1.000.000+';
          filmB2Counter.textContent = lastCounterText;
        }
        filmMersSteps.forEach(step => step.classList.add('is-active'));
        return;
      }

      // 3. Beat 1: Counter odometer & precomputed SVG Bezier packet positions
      if (t >= 4550 && t <= 11200) {
        if (filmB2Counter) {
          const countProgress = easeOutCubic(clamp((t - 4850) / 2250, 0, 1));
          const val = Math.round(1000000 * countProgress);
          const nextCountStr = val >= 1000000 ? '1.000.000+' : numberFmt.format(val);
          if (nextCountStr !== lastCounterText) {
            lastCounterText = nextCountStr;
            filmB2Counter.textContent = nextCountStr;
          }
        }

        ensureSvgLuts();
        if (pipePtsA && pipePtsB) {
          for (let i = 0; i < filmPipeDots.length; i++) {
            const dot = filmPipeDots[i];
            if (!dot.el) continue;
            const lut = dot.isPathA ? pipePtsA : pipePtsB;
            const u = ((t - 4600) * 0.00046 + dot.phase) % 1;
            const idx = clamp(Math.floor(u * (LUT_COUNT - 1)), 0, LUT_COUNT - 1);
            dot.el.setAttribute('transform', `translate(${lut[idx]})`);
          }
        }
      } else if (t < 4550 && lastCounterText !== '0' && filmB2Counter) {
        lastCounterText = '0';
        filmB2Counter.textContent = '0';
      }

      // 4. Beat 2: MERS workflow step progression (toggled only when step flips)
      if (t >= 9950 && t <= 16800) {
        const p2 = clamp((t - 10200) / 5600, 0, 1);
        const stepIdx = p2 < 0.33 ? 0 : (p2 < 0.66 ? 1 : 2);
        if (stepIdx !== activeMersStep) {
          activeMersStep = stepIdx;
          filmMersSteps.forEach((step, idx) => {
            step.classList.toggle('is-active', idx <= stepIdx);
          });
        }
      } else if (t < 9950 && activeMersStep !== -1) {
        activeMersStep = -1;
        filmMersSteps.forEach(step => step.classList.remove('is-active'));
      }
    };

    const tickFilm = (now) => {
      if (!isFilmOpen || !isPlaying || isScrubbing) {
        filmRafId = null;
        return;
      }
      if (!lastFilmTs) lastFilmTs = now;
      const dt = Math.min(now - lastFilmTs, 100);
      lastFilmTs = now;
      filmMs = Math.min(TOTAL_MS, filmMs + dt);
      renderFrame(filmMs);

      if (filmMs >= OUTRO_START_MS && !isFinishing) {
        beginOutroToHero();
      }
      filmRafId = requestAnimationFrame(tickFilm);
    };

    const setPlaying = (playing) => {
      isPlaying = playing;
      filmOverlay.classList.toggle('is-paused', !playing);
      if (filmPlayPauseBtn) {
        filmPlayPauseBtn.setAttribute('aria-pressed', String(!playing));
        const icon = filmPlayPauseBtn.querySelector('i');
        if (icon) icon.className = playing ? 'fas fa-pause' : 'fas fa-play';
      }
      if (filmEq) {
        filmEq.classList.toggle('is-active', isSoundOn && playing && !isFinishing);
      }
      lastFilmTs = 0;

      if (playing && isFilmOpen && !isScrubbing && !filmRafId) {
        filmRafId = requestAnimationFrame(tickFilm);
      } else if (!playing && filmRafId) {
        cancelAnimationFrame(filmRafId);
        filmRafId = null;
      }
    };

    const clearPendingFilmTimers = () => {
      clearTimeout(finishTimerId);
      clearTimeout(openFocusTimerId);
      clearTimeout(cueSwapTimerId);
      if (openRafId) {
        cancelAnimationFrame(openRafId);
        openRafId = null;
      }
    };

    const restoreTriggerFocus = (landedOnHero) => {
      if (landedOnHero) {
        if (heroWatchBtn && typeof heroWatchBtn.focus === 'function') {
          heroWatchBtn.focus({ preventScroll: true });
        }
        return;
      }
      const target = (lastTriggerEl && lastTriggerEl.isConnected && lastTriggerEl.getClientRects().length)
        ? lastTriggerEl
        : heroWatchBtn;
      if (target && typeof target.focus === 'function') {
        target.focus({ preventScroll: true });
      }
    };

    const finishOverlayCleanup = (landedOnHero) => {
      isFilmOpen = false;
      isFinishing = false;
      isCancelling = false;
      isScrubbing = false;
      clearPendingFilmTimers();
      setPlaying(false);
      setSoundEnabled(false);
      document.body.classList.remove('is-film-open', 'is-film-unveiling');
      filmOverlay.classList.remove('is-open', 'is-finishing', 'is-mounted');
      filmOverlay.setAttribute('aria-hidden', 'true');
      resetFilmState();
      setBgSuspended(false);

      if (landedOnHero) {
        clearTimeout(heroLandTimerId);
        heroLandTimerId = setTimeout(() => {
          if (heroSection) heroSection.classList.remove('is-film-landed');
        }, 700);
        restoreTriggerFocus(true);
      }
    };

    const closeFilmEarly = () => {
      if (!isFilmOpen && !filmOverlay.classList.contains('is-open')) return;
      if (isCancelling) return;
      isCancelling = true;
      isFilmOpen = false;
      isFinishing = false;
      isScrubbing = false;
      clearPendingFilmTimers();
      setPlaying(false);
      setSoundEnabled(false);
      document.body.classList.remove('is-film-open', 'is-film-unveiling');
      filmOverlay.classList.remove('is-open', 'is-finishing');
      filmOverlay.setAttribute('aria-hidden', 'true');
      setBgSuspended(false);
      restoreTriggerFocus(false);

      finishTimerId = setTimeout(() => {
        finishOverlayCleanup(false);
      }, prefersReducedMotion ? 160 : 390);
    };

    const beginOutroToHero = () => {
      if (isFinishing || !isFilmOpen) return;
      isFinishing = true;

      // Position homepage silently on Hero while overlay still fills screen
      try {
        window.scrollTo({ top: 0, behavior: 'instant' });
      } catch (e) {
        window.scrollTo(0, 0);
      }

      document.body.classList.add('is-film-unveiling');
      setBgSuspended(false);
      if (heroSection && !prefersReducedMotion) {
        heroSection.classList.add('is-film-landed');
      }
      if (audioCtx && masterGain && isSoundOn) {
        masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.28);
      }
      if (filmEq) {
        filmEq.classList.remove('is-active');
      }

      filmOverlay.classList.add('is-finishing');
      clearTimeout(finishTimerId);
      finishTimerId = setTimeout(() => {
        finishOverlayCleanup(true);
      }, prefersReducedMotion ? 180 : 750);
    };

    const cancelOutroIfActive = () => {
      if (!isFinishing || !isFilmOpen || isCancelling) return;
      isFinishing = false;
      clearTimeout(finishTimerId);
      document.body.classList.remove('is-film-unveiling');
      filmOverlay.classList.remove('is-finishing');
      filmOverlay.classList.add('is-open');
      if (heroSection) heroSection.classList.remove('is-film-landed');
      if (isSoundOn && audioCtx && masterGain) {
        masterGain.gain.setTargetAtTime(0.85, audioCtx.currentTime, 0.2);
      }
    };

    const seekFilm = (targetMs) => {
      if (!isFilmOpen || isCancelling) return;
      cancelOutroIfActive();
      filmMs = clamp(targetMs, 0, OUTRO_START_MS - 40);
      renderFrame(filmMs);
    };

    const resetFilmState = () => {
      filmMs = 0;
      activeCueIdx = -1;
      activeMersStep = -1;
      lastTimecodeText = '';
      lastCounterText = '';
      prevBeatState.fill(-1);
      filmBeats.forEach(beat => {
        beat.classList.remove('is-visible', 'is-leaving');
        beat.setAttribute('aria-hidden', 'true');
      });
      if (filmB2Counter) filmB2Counter.textContent = '0';
      filmMersSteps.forEach(step => step.classList.remove('is-active'));
    };

    const openFilm = (triggerEl) => {
      lastTriggerEl = triggerEl || document.activeElement;
      if (typeof setMenuOpen === 'function') setMenuOpen(false);
      clearPendingFilmTimers();
      isFinishing = false;
      isCancelling = false;
      isScrubbing = false;
      isFilmOpen = true;

      resetFilmState();
      filmOverlay.classList.remove('is-finishing', 'is-open');
      if (heroSection) heroSection.classList.remove('is-film-landed');

      // Suspend background page paint & scroller rAF loops during full-screen playback
      setBgSuspended(true);
      document.body.classList.remove('is-film-unveiling');
      document.body.classList.add('is-film-open');
      filmOverlay.classList.add('is-mounted');
      filmOverlay.setAttribute('aria-hidden', 'false');
      void filmOverlay.offsetWidth;
      filmOverlay.classList.add('is-open');

      if (filmB1Photo && typeof filmB1Photo.decode === 'function') {
        filmB1Photo.decode().catch(() => {});
      }

      openRafId = requestAnimationFrame(() => {
        openRafId = null;
        if (!isFilmOpen || isCancelling) return;
        ensureSvgLuts();
        renderFrame(0);
        setPlaying(true);
      });

      if (filmCloseBtn) {
        openFocusTimerId = setTimeout(() => {
          if (isFilmOpen && !isCancelling) {
            filmCloseBtn.focus({ preventScroll: true });
          }
        }, 80);
      }
    };

    openFilmBtns.forEach(btn => {
      btn.addEventListener('click', () => openFilm(btn));
    });

    if (filmCloseBtn) {
      filmCloseBtn.addEventListener('click', closeFilmEarly);
    }

    if (filmPlayPauseBtn) {
      filmPlayPauseBtn.addEventListener('click', () => {
        if (isFinishing) {
          seekFilm(0);
          setPlaying(true);
          return;
        }
        setPlaying(!isPlaying);
      });
    }

    if (filmRestartBtn) {
      filmRestartBtn.addEventListener('click', () => {
        cancelOutroIfActive();
        setPlaying(false);
        resetFilmState();
        void filmOverlay.offsetWidth;
        requestAnimationFrame(() => {
          if (!isFilmOpen) return;
          renderFrame(0);
          setPlaying(true);
        });
      });
    }

    if (filmSoundBtn) {
      filmSoundBtn.addEventListener('click', () => {
        setSoundEnabled(!isSoundOn);
      });
    }

    filmCueTicks.forEach(tick => {
      tick.addEventListener('click', (e) => {
        e.stopPropagation();
        const sec = parseFloat(tick.getAttribute('data-cue-sec'));
        if (Number.isNaN(sec)) return;
        seekFilm(sec * 1000);
        setPlaying(true);
      });
    });

    // Pointer-captured continuous timeline scrubber
    if (filmScrubber) {
      const scrubFromPointer = (clientX) => {
        const rect = filmScrubber.getBoundingClientRect();
        if (!rect.width) return;
        const pct = clamp((clientX - rect.left) / rect.width, 0, 1);
        seekFilm(pct * OUTRO_START_MS);
      };

      filmScrubber.addEventListener('pointerdown', (e) => {
        if (!isFilmOpen || isCancelling || e.target.closest('.film-cue-tick')) return;
        isScrubbing = true;
        wasPlayingBeforeScrub = isPlaying;
        setPlaying(false);
        filmScrubber.setPointerCapture(e.pointerId);
        scrubFromPointer(e.clientX);
      });

      filmScrubber.addEventListener('pointermove', (e) => {
        if (!isScrubbing || !isFilmOpen || isCancelling) return;
        scrubFromPointer(e.clientX);
      });

      const endScrub = (e) => {
        if (!isScrubbing) return;
        isScrubbing = false;
        if (filmScrubber.hasPointerCapture(e.pointerId)) {
          filmScrubber.releasePointerCapture(e.pointerId);
        }
        if (wasPlayingBeforeScrub && isFilmOpen && !isCancelling) {
          setPlaying(true);
        }
      };

      filmScrubber.addEventListener('pointerup', endScrub);
      filmScrubber.addEventListener('pointercancel', endScrub);
    }

    document.addEventListener('keydown', (e) => {
      if (!isFilmOpen || isCancelling) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeFilmEarly();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekFilm(filmMs + 3000);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekFilm(filmMs - 3000);
      } else if (e.code === 'Space' && !e.target.closest('button, a')) {
        e.preventDefault();
        if (isFinishing) {
          seekFilm(0);
          setPlaying(true);
        } else {
          setPlaying(!isPlaying);
        }
      }
    });
  }
});
