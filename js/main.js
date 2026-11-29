/**
 * main.js — Interactive, Accessible & Delightful Developer Portfolio Script
 * Ramadhani Ahmad Portfolio
 */

document.addEventListener('DOMContentLoaded', () => {

  // ===== 1. REAL-TIME WIB CLOCK =====
  const navClock = document.getElementById('nav-clock');
  function updateClock() {
    if (!navClock) return;
    try {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('id-ID', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      navClock.innerHTML = `${timeStr} <sup>WIB</sup>`;
    } catch {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      navClock.innerHTML = `${h}:${m} <sup>WIB</sup>`;
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  // ===== 2. HEADER SCROLL SHADOW & BLUR =====
  const header = document.getElementById('site-header');
  function handleHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 24) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  // ===== 3. MOBILE MENU TOGGLE =====
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('is-active');
      mobileMenu.classList.toggle('is-open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    });

    const mobileLinks = mobileMenu.querySelectorAll('.mobile-nav-link');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('is-active');
        mobileMenu.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
      });
    });

    document.addEventListener('click', (e) => {
      if (!header.contains(e.target) && !mobileMenu.contains(e.target) && mobileMenu.classList.contains('is-open')) {
        hamburger.classList.remove('is-active');
        mobileMenu.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        hamburger.classList.remove('is-active');
        mobileMenu.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
      }
    });
  }

  // ===== 4. HERO DYNAMIC TYPING EFFECT =====
  const typingTarget = document.querySelector('.hero-role-text');
  if (typingTarget) {
    const roles = [
      'Fullstack Web Developer',
      'Frontend Specialist',
      'UI/UX & Code Enthusiast',
      'Modern Web Architect'
    ];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 90;

    function typeRole() {
      const currentRole = roles[roleIndex];

      if (isDeleting) {
        typingTarget.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
        typeSpeed = 40;
      } else {
        typingTarget.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
        typeSpeed = 90;
      }

      if (!isDeleting && charIndex === currentRole.length) {
        isDeleting = true;
        typeSpeed = 2400; // Pause at end of title
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        typeSpeed = 400; // Pause before new title
      }

      setTimeout(typeRole, typeSpeed);
    }

    typeRole();
  }

  // ===== 5. ACTIVE NAVIGATION LINK ON SCROLL =====
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function updateActiveNavLink() {
    const scrollPos = window.scrollY + 160;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }
  window.addEventListener('scroll', updateActiveNavLink, { passive: true });

  // ===== 6. COPY EMAIL WITH TOAST NOTIFICATION =====
  const toastContainer = document.getElementById('toast-container');
  function showToast(message) {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas fa-check-circle"></i> <span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  const copyEmailButtons = document.querySelectorAll('.btn-copy-email, [data-copy-email]');
  copyEmailButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const email = 'dhnahmad32@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(() => {
          showToast('Alamat email berhasil disalin ke clipboard!');
        }).catch(() => {
          window.location.href = `mailto:${email}`;
        });
      } else {
        window.location.href = `mailto:${email}`;
      }
    });
  });

  // ===== 7. CONTACT FORM VALIDATION & FEEDBACK =====
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const subjectInput = document.getElementById('subject');
      const messageInput = document.getElementById('message');

      const nameError = document.getElementById('name-error');
      const emailError = document.getElementById('email-error');
      const subjectError = document.getElementById('subject-error');
      const messageError = document.getElementById('message-error');

      let isValid = true;

      // Reset errors
      [nameError, emailError, subjectError, messageError].forEach(el => {
        if (el) el.textContent = '';
      });
      [nameInput, emailInput, subjectInput, messageInput].forEach(el => {
        if (el) el.removeAttribute('aria-invalid');
      });

      // Name validation
      if (!nameInput.value.trim()) {
        nameError.textContent = 'Nama lengkap wajib diisi.';
        nameInput.setAttribute('aria-invalid', 'true');
        isValid = false;
      }

      // Email validation
      const emailVal = emailInput.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailVal) {
        emailError.textContent = 'Alamat email wajib diisi.';
        emailInput.setAttribute('aria-invalid', 'true');
        isValid = false;
      } else if (!emailRegex.test(emailVal)) {
        emailError.textContent = 'Format email tidak valid (contoh: nama@domain.com).';
        emailInput.setAttribute('aria-invalid', 'true');
        isValid = false;
      }

      // Subject validation
      if (!subjectInput.value.trim()) {
        subjectError.textContent = 'Subjek pesan wajib diisi.';
        subjectInput.setAttribute('aria-invalid', 'true');
        isValid = false;
      }

      // Message validation
      if (!messageInput.value.trim()) {
        messageError.textContent = 'Pesan tidak boleh kosong.';
        messageInput.setAttribute('aria-invalid', 'true');
        isValid = false;
      }

      if (isValid) {
        if (formSuccess) {
          formSuccess.hidden = false;
          showToast('Pesan Anda berhasil dikirim!');
          setTimeout(() => {
            formSuccess.hidden = true;
          }, 6000);
        }
        contactForm.reset();
      }
    });
  }

});
