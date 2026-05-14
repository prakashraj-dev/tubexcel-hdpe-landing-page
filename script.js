/**
 * script.js — Premium HDPE Pipes Product Page
 * Features:
 *   1. Sticky header — appears when scrolled past the hero section
 *   2. Image carousel with zoom preview on hover
 *   3. FAQ accordion
 *   4. Mobile hamburger menu
 *   5. Form submission handler
 */

// ============================================================
// 1. STICKY HEADER
// ============================================================

const stickyHeader = document.getElementById('stickyHeader');
const hero         = document.getElementById('hero');

/**
 * Show the sticky header only when scrolled past the first fold (hero section).
 * Hides when scrolling back to the top.
 */
function handleStickyHeader() {
  const heroBottom = hero.getBoundingClientRect().bottom;

  if (heroBottom <= 0) {
    // User has scrolled past the hero section
    stickyHeader.classList.add('visible');
  } else {
    stickyHeader.classList.remove('visible');
  }
}

// Listen to scroll events with passive flag for better performance
window.addEventListener('scroll', handleStickyHeader, { passive: true });


// ============================================================
// 2. IMAGE CAROUSEL WITH ZOOM
// ============================================================

const track         = document.getElementById('carouselTrack');
const viewport      = document.getElementById('carouselViewport');
const prevBtn       = document.getElementById('carouselPrev');
const nextBtn       = document.getElementById('carouselNext');
const dotsContainer = document.getElementById('carouselDots');

let currentIndex       = 0;    // Current first-visible card index
let cardsPerView       = 3;    // How many cards shown at once
let totalCards         = 0;
let cardWidth          = 0;
let gapWidth           = 20;
let maxIndex           = 0;

/**
 * Calculate card dimensions and how many are visible based on viewport width.
 * Rebuilds dots and resets position.
 */
function initCarousel() {
  const cards = track.querySelectorAll('.carousel-card');
  totalCards  = cards.length;

  const viewportWidth = viewport.offsetWidth;

  // Responsive: show 3 on desktop, 2 on tablet, 1.2 on mobile
  if (viewportWidth >= 900) {
    cardsPerView = 3;
  } else if (viewportWidth >= 560) {
    cardsPerView = 2;
  } else {
    cardsPerView = 1.2;
  }

  // Calculate card width dynamically
  const flooredPer = Math.floor(cardsPerView);
  cardWidth = (viewportWidth - gapWidth * (flooredPer - 1)) / flooredPer;

  // Set each card's width explicitly
  cards.forEach(card => {
    card.style.flex = `0 0 ${cardWidth}px`;
  });

  // Maximum slide index (no blank space at end)
  maxIndex = Math.max(0, totalCards - Math.floor(cardsPerView));

  // Clamp current index
  if (currentIndex > maxIndex) currentIndex = maxIndex;

  buildDots();
  goToSlide(currentIndex, false); // No animation on init/resize
}

/**
 * Build pagination dots based on total number of possible positions.
 */
function buildDots() {
  dotsContainer.innerHTML = '';

  const numDots = maxIndex + 1;
  for (let i = 0; i <= maxIndex; i++) {
    const dot = document.createElement('button');
    dot.className = 'carousel-dot' + (i === currentIndex ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }
}

/**
 * Move the carousel to the given index.
 * @param {number} index  — target slide index
 * @param {boolean} animate — whether to animate (default: true)
 */
function goToSlide(index, animate = true) {
  currentIndex = Math.max(0, Math.min(index, maxIndex));

  const offset = currentIndex * (cardWidth + gapWidth);
  track.style.transition = animate ? 'transform 0.45s cubic-bezier(0.4, 0, 0.2, 1)' : 'none';
  track.style.transform  = `translateX(-${offset}px)`;

  updateButtons();
  updateDots();
}

/** Enable/disable prev & next buttons at boundary positions. */
function updateButtons() {
  prevBtn.disabled = currentIndex <= 0;
  nextBtn.disabled = currentIndex >= maxIndex;
}

/** Highlight the active dot. */
function updateDots() {
  const dots = dotsContainer.querySelectorAll('.carousel-dot');
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === currentIndex);
  });
}

// Previous / Next button handlers
prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

// Touch / swipe support for mobile
let touchStartX = 0;
let touchEndX   = 0;

viewport.addEventListener('touchstart', e => {
  touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

viewport.addEventListener('touchend', e => {
  touchEndX = e.changedTouches[0].screenX;
  const delta = touchStartX - touchEndX;

  if (Math.abs(delta) > 40) {
    // Swipe left → next; swipe right → prev
    goToSlide(delta > 0 ? currentIndex + 1 : currentIndex - 1);
  }
}, { passive: true });

// Re-initialise on window resize (debounced)
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(initCarousel, 150);
});

// Initialise on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  initCarousel();
});

// Also call immediately (in case DOMContentLoaded already fired)
if (document.readyState !== 'loading') {
  initCarousel();
}


// ============================================================
// 3. FAQ ACCORDION
// ============================================================

/**
 * Toggle a FAQ item open/closed.
 * Only one can be open at a time.
 * @param {HTMLElement} item — the .faq-item element
 */
function toggleFaq(item) {
  const isOpen   = item.classList.contains('open');
  const allItems = document.querySelectorAll('.faq-item');

  // Close all first
  allItems.forEach(i => i.classList.remove('open'));

  // If clicked item was closed, open it
  if (!isOpen) {
    item.classList.add('open');
  }
}

// Also support keyboard navigation on FAQ items
document.querySelectorAll('.faq-item').forEach(item => {
  item.setAttribute('tabindex', '0');
  item.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleFaq(item);
    }
  });
});


// ============================================================
// 4. MOBILE HAMBURGER MENU
// ============================================================

const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', isOpen);

  // Animate hamburger lines to X
  const spans = hamburger.querySelectorAll('span');
  if (isOpen) {
    spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
    spans[1].style.opacity   = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
  } else {
    spans[0].style.transform = '';
    spans[1].style.opacity   = '';
    spans[2].style.transform = '';
  }
});

// Close mobile menu on link click
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    hamburger.querySelectorAll('span').forEach(s => {
      s.style.transform = '';
      s.style.opacity   = '';
    });
  });
});


// ============================================================
// 5. FORM SUBMISSION HANDLER
// ============================================================

/**
 * Handle quote form submission.
 * Shows a success message inline after submission.
 * @param {HTMLButtonElement} btn — the submit button
 */
function submitForm(btn) {
  const form = btn.closest('.cta-form');
  const inputs = form.querySelectorAll('.form-input');

  // Basic validation — check all fields are filled
  let valid = true;
  inputs.forEach(input => {
    if (!input.value.trim()) {
      valid = false;
      input.style.borderColor = '#EF4444';
    } else {
      input.style.borderColor = '';
    }
  });

  if (!valid) {
    btn.textContent = 'Please fill all fields';
    setTimeout(() => { btn.textContent = 'Submit Enquiry →'; }, 2000);
    return;
  }

  // Simulate form submission
  btn.textContent    = 'Submitting…';
  btn.disabled       = true;
  btn.style.opacity  = '0.7';

  setTimeout(() => {
    // Show success state
    form.innerHTML = `
      <div style="text-align:center; padding: 48px 24px;">
        <div style="
          width: 64px; height: 64px;
          background: #DCFCE7;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 20px;
          font-size: 1.8rem;
        ">✓</div>
        <h3 style="
          font-family: 'Manrope', sans-serif;
          font-weight: 800;
          font-size: 1.2rem;
          color: #0D1B2A;
          margin-bottom: 12px;
        ">Enquiry Submitted!</h3>
        <p style="color: #6B7A8E; font-size: 0.9rem; line-height: 1.65; margin-bottom: 24px;">
          Thank you for reaching out. Our team will contact you within 24 hours with a customised quote.
        </p>
        <p style="font-size: 0.8rem; color: #A8B5C3;">
          Reference ID: <strong style="color:#1A2332">#GH${Date.now().toString().slice(-6)}</strong>
        </p>
      </div>
    `;
  }, 1400);
}


// ============================================================
// 6. SMOOTH SCROLL — nav link anchor handling
// ============================================================

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const targetId = link.getAttribute('href');
    if (targetId === '#') return;

    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();

    // Offset for sticky header height
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;

    window.scrollTo({ top, behavior: 'smooth' });
  });
});


// ============================================================
// 7. SCROLL REVEAL — fade-in animations on scroll
// ============================================================

/**
 * Lightweight IntersectionObserver for fade-in-up effects.
 * Applied to section headers, cards, and key elements.
 */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target); // Animate only once
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

// Elements to animate on scroll
const revealTargets = document.querySelectorAll(
  '.feature-card, .testimonial-card, .portfolio-card, ' +
  '.resource-item, .process-step, .faq-item, ' +
  '.specs-table-wrap, .section-header, .hero-content'
);

// Add initial hidden state via inline style
revealTargets.forEach((el, i) => {
  el.style.opacity   = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = `opacity 0.55s ease ${(i % 4) * 0.08}s, transform 0.55s ease ${(i % 4) * 0.08}s`;
  revealObserver.observe(el);
});

// Inject 'revealed' class styles via JS (avoids FOUC in plain CSS)
const styleTag = document.createElement('style');
styleTag.textContent = '.revealed { opacity: 1 !important; transform: translateY(0) !important; }';
document.head.appendChild(styleTag);