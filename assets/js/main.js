/**
 * Eko Budi Prastiyo — CV & Portfolio Interactions
 */
(function () {
  'use strict';

  const root = document.documentElement;
  const header = document.getElementById('site-header');
  const themeToggleBtn = document.getElementById('theme-toggle');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  // --------------------------------------------------------------------------
  // 1. Dark / Light Mode Toggle
  // --------------------------------------------------------------------------
  function syncThemeUI() {
    const isDark = root.classList.contains('dark');
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', String(isDark));
      themeToggleBtn.setAttribute(
        'aria-label',
        isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'
      );
    }
  }

  function toggleTheme() {
    const nextDark = !root.classList.contains('dark');
    root.classList.toggle('dark', nextDark);
    try {
      localStorage.setItem('theme', nextDark ? 'dark' : 'light');
    } catch (_) {
      // Ignore storage restrictions
    }
    syncThemeUI();
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', toggleTheme);
    syncThemeUI();
  }

  // --------------------------------------------------------------------------
  // 2. Mobile Navigation Drawer
  // --------------------------------------------------------------------------
  function setMobileMenu(open) {
    if (!mobileMenu || !mobileMenuBtn) return;
    mobileMenu.classList.toggle('hidden', !open);
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    const iconOpen = mobileMenuBtn.querySelector('[data-icon="open"]');
    const iconClose = mobileMenuBtn.querySelector('[data-icon="close"]');
    if (iconOpen && iconClose) {
      iconOpen.classList.toggle('hidden', open);
      iconClose.classList.toggle('hidden', !open);
    }
  }

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', function () {
      const isOpen = !mobileMenu.classList.contains('hidden');
      setMobileMenu(!isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileMenu(false);
      });
    });
  }

  // --------------------------------------------------------------------------
  // 3. Sticky Header Scroll State & Active Section Spy
  // --------------------------------------------------------------------------
  function updateHeaderScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach(function (link) {
              const matches = link.getAttribute('href') === '#' + id;
              link.classList.toggle('is-active', matches);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach(function (sec) {
      spyObserver.observe(sec);
    });
  }

  // --------------------------------------------------------------------------
  // 4. Scroll-Driven Dynamic Ambient Background Switcher & Parallax
  // --------------------------------------------------------------------------
  const bgStage = document.getElementById('ambient-bg-stage');
  const bgSlides = Array.from(document.querySelectorAll('#ambient-bg-stage .bg-slide'));
  const sceneDots = Array.from(document.querySelectorAll('.bg-scene-indicator .scene-dot'));
  const sceneCounter = document.getElementById('bg-scene-counter');
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const sectionSlideMap = {
    tentang: 0,
    'career-journey': 1,
    pengalaman: 1,
    portofolio: 2,
    keahlian: 3,
    referensi: 4,
    kontak: 4,
  };

  let activeSlideIndex = 0;

  function setActiveBgSlide(index) {
    if (!bgSlides.length) return;
    const bounded = Math.max(0, Math.min(index, bgSlides.length - 1));
    if (bounded === activeSlideIndex && bgSlides[bounded].classList.contains('is-active')) {
      return;
    }
    activeSlideIndex = bounded;

    bgSlides.forEach(function (slide, idx) {
      slide.classList.toggle('is-active', idx === bounded);
    });

    sceneDots.forEach(function (dot, idx) {
      dot.classList.toggle('is-active', idx === bounded);
    });

    if (sceneCounter) {
      sceneCounter.textContent = '0' + (bounded + 1) + ' / 0' + bgSlides.length;
    }
  }

  if (bgSlides.length) {
    setActiveBgSlide(0);

    if ('IntersectionObserver' in window && sections.length) {
      const bgObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute('id');
              if (id && Object.prototype.hasOwnProperty.call(sectionSlideMap, id)) {
                setActiveBgSlide(sectionSlideMap[id]);
              }
            }
          });
        },
        { rootMargin: '-40% 0px -45% 0px', threshold: 0 }
      );
      sections.forEach(function (sec) {
        bgObserver.observe(sec);
      });
    }

    // Smooth requestAnimationFrame scroll parallax + scroll-progress fallback
    let parallaxTicking = false;

    function updateScrollEffects() {
      parallaxTicking = false;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;

      if (!prefersReducedMotion && bgStage) {
        const offsetPx = (progress - 0.5) * -48; // -24px to +24px gentle glide
        bgStage.style.setProperty('--parallax-y', offsetPx.toFixed(1) + 'px');
      }

      // Fallback if IntersectionObserver hasn't fired (e.g., instant jump to bottom)
      if (progress <= 0.04) {
        setActiveBgSlide(0);
      } else if (progress >= 0.96) {
        setActiveBgSlide(bgSlides.length - 1);
      }
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!parallaxTicking) {
          parallaxTicking = true;
          window.requestAnimationFrame(updateScrollEffects);
        }
      },
      { passive: true }
    );
  }

  // --------------------------------------------------------------------------
  // 5. Scroll Reveal Observer
  // --------------------------------------------------------------------------
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // --------------------------------------------------------------------------
  // 6. Portfolio Category Filter & Lightbox Modal
  // --------------------------------------------------------------------------
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const portfolioCards = Array.from(document.querySelectorAll('.portfolio-card'));
  const emptyMsg = document.getElementById('portfolio-empty');

  const lightbox = document.getElementById('lightbox-modal');
  const lbImg = document.getElementById('lightbox-img');
  const lbCategory = document.getElementById('lightbox-category');
  const lbTitle = document.getElementById('lightbox-title');
  const lbMeta = document.getElementById('lightbox-meta');
  const lbDesc = document.getElementById('lightbox-desc');
  const lbCounter = document.getElementById('lightbox-counter');
  const lbClose = document.getElementById('lightbox-close');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');

  let visibleCards = portfolioCards.slice();
  let activeLightboxIndex = 0;
  let lastFocusedTrigger = null;

  function applyFilter(filter) {
    filterBtns.forEach(function (btn) {
      const isSelected = btn.dataset.filter === filter;
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    visibleCards = [];
    portfolioCards.forEach(function (card) {
      const categories = (card.dataset.category || '').split(/\s+/);
      const show = filter === 'all' || categories.indexOf(filter) !== -1;
      card.classList.toggle('is-hidden', !show);
      if (show) {
        card.classList.add('is-visible');
        visibleCards.push(card);
      }
    });

    if (emptyMsg) {
      emptyMsg.classList.toggle('hidden', visibleCards.length > 0);
    }
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.dataset.filter || 'all');
    });
  });

  function renderLightbox(index) {
    if (!visibleCards.length || !lightbox || !lbImg) return;
    activeLightboxIndex = (index + visibleCards.length) % visibleCards.length;
    const card = visibleCards[activeLightboxIndex];
    const imgEl = card.querySelector('img');

    lbImg.src = card.dataset.src || (imgEl ? imgEl.src : '');
    lbImg.alt = card.dataset.title || (imgEl ? imgEl.alt : 'Dokumentasi proyek');
    if (lbCategory) lbCategory.textContent = card.dataset.badge || '';
    if (lbTitle) lbTitle.textContent = card.dataset.title || '';
    if (lbMeta) lbMeta.textContent = card.dataset.meta || '';
    if (lbDesc) lbDesc.textContent = card.dataset.desc || '';
    if (lbCounter) {
      lbCounter.textContent = activeLightboxIndex + 1 + ' / ' + visibleCards.length;
    }
  }

  function openLightbox(card) {
    if (!lightbox) return;
    const idx = visibleCards.indexOf(card);
    if (idx === -1) return;
    lastFocusedTrigger = document.activeElement;
    renderLightbox(idx);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  }

  portfolioCards.forEach(function (card) {
    card.addEventListener('click', function () {
      openLightbox(card);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) {
    lbPrev.addEventListener('click', function () {
      renderLightbox(activeLightboxIndex - 1);
    });
  }
  if (lbNext) {
    lbNext.addEventListener('click', function () {
      renderLightbox(activeLightboxIndex + 1);
    });
  }

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target.hasAttribute('data-lightbox-backdrop')) {
        closeLightbox();
      }
    });

    // Touch swipe navigation on mobile
    let touchStartX = 0;
    lightbox.addEventListener(
      'touchstart',
      function (e) {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    lightbox.addEventListener(
      'touchend',
      function (e) {
        const diff = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(diff) > 48) {
          renderLightbox(diff > 0 ? activeLightboxIndex - 1 : activeLightboxIndex + 1);
        }
      },
      { passive: true }
    );
  }

  document.addEventListener('keydown', function (e) {
    if (lightbox && lightbox.classList.contains('is-open')) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') renderLightbox(activeLightboxIndex - 1);
      else if (e.key === 'ArrowRight') renderLightbox(activeLightboxIndex + 1);
    } else if (e.key === 'Escape') {
      setMobileMenu(false);
    }
  });

  // --------------------------------------------------------------------------
  // 7. Copy to Clipboard & Print Action
  // --------------------------------------------------------------------------
  const toast = document.getElementById('copy-toast');
  const toastText = document.getElementById('copy-toast-text');
  let toastTimer = null;

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const value = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-copy-label') || 'Teks';
      if (!value) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(value)
          .then(function () {
            showToast(label + ' disalin: ' + value);
          })
          .catch(function () {
            showToast('Salin manual: ' + value);
          });
      } else {
        showToast('Salin manual: ' + value);
      }
    });
  });

  document.querySelectorAll('[data-print-cv]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      window.print();
    });
  });
})();
