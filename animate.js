(() => {
  const targets = Array.from(document.querySelectorAll(
    '.opening-section .opening-copy, .opening-section .event-panel, .opening-section .event-intro, .couple-section .eyebrow, .couple-section .couple-role, .couple-section .couple-name, .couple-section .couple-family, .couple-section .couple-and, .couple-section .hashtag, .envelope-section .section-title, .envelope-section .opening-copy, .envelope-section .bank-account, .verse-section .section-container > :not(.visually-hidden):not(.gallery-grid):not(.collage-grid), .verse-section .gallery-grid img, .verse-section .collage-grid img'
  ));
  const bankAccounts = Array.from(document.querySelectorAll('.envelope-section .bank-account'));
  const galleryTargets = targets.filter((target) => target.matches('.gallery-grid img, .collage-grid img'));
  const envelopeTitle = document.querySelector('.envelope-section .section-title');
  const coupleHashtag = document.querySelector('.couple-section .hashtag');
  let coupleHashtagAnimationComplete = !coupleHashtag;
  let gallerySequenceComplete = galleryTargets.length === 0;
  let envelopeTitlePending = false;
  const galleryRevealQueue = [];
  const queuedGalleryTargets = new Set();
  const completedGalleryTargets = new Set();
  let activeGalleryTarget = null;

  const coupleDelays = new Map([
    [document.querySelector('.couple-section .eyebrow'), 0],
    [document.querySelector('.couple-section .couple-person:first-child .couple-role'), 180],
    [document.querySelector('.couple-section .couple-person:first-child .couple-name'), 360],
    [document.querySelector('.couple-section .couple-person:first-child .couple-family'), 540],
    [document.querySelector('.couple-section .couple-and'), 720],
    [document.querySelector('.couple-section .couple-person:last-child .couple-role'), 900],
    [document.querySelector('.couple-section .couple-person:last-child .couple-name'), 1080],
    [document.querySelector('.couple-section .couple-person:last-child .couple-family'), 1260],
    [document.querySelector('.couple-section .hashtag'), 1440]
  ]);

  let galleryImageIndex = 0;
  targets.forEach((target) => {
    if (target.matches('.gallery-grid img, .collage-grid img')) {
      target.classList.add('gallery-fly-in');
      target.style.setProperty('--fly-in-delay', `${520 + galleryImageIndex * 40}ms`);
      galleryImageIndex += 1;
    } else if (bankAccounts.includes(target)) {
      const bankIndex = bankAccounts.indexOf(target);
      target.classList.add(bankIndex % 2 === 0 ? 'fly-in-from-left' : 'fly-in-from-right');
    } else if (target.matches('.couple-person:first-child .couple-role, .couple-person:first-child .couple-name')) {
      target.classList.add('fly-in-from-left');
    } else if (target.matches('.couple-person:last-child .couple-role, .couple-person:last-child .couple-name')) {
      target.classList.add('fly-in-from-right');
    } else if (target.matches('.couple-family')) {
      target.classList.add('parents-fly-in');
    } else if (target.matches('.hashtag')) {
      target.classList.add('hashtag-fly-in');
    } else {
      target.classList.add('fly-in');
    }

    const delay = coupleDelays.get(target);
    if (delay !== undefined) target.style.setProperty('--fly-in-delay', `${delay}ms`);
  });

  const reveal = (target, observer) => {
    if (target.classList.contains('is-visible')) return;
    target.classList.add('is-visible');
    observer?.unobserve(target);
  };

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) revealTarget(entry.target, currentObserver);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -10% 0px' }) : null;

  const finishGalleryReveal = (target) => {
    if (activeGalleryTarget !== target) return;

    activeGalleryTarget = null;
    completedGalleryTargets.add(target);
    gallerySequenceComplete = completedGalleryTargets.size === galleryTargets.length;

    if (gallerySequenceComplete && envelopeTitlePending && envelopeTitle) {
      reveal(envelopeTitle, observer);
    }

    startNextGalleryReveal();
  };

  const startNextGalleryReveal = () => {
    if (activeGalleryTarget || galleryRevealQueue.length === 0) return;

    const target = galleryRevealQueue.shift();
    activeGalleryTarget = target;
    reveal(target, observer);

    // Keep the queue moving even if a browser skips the animationend event.
    window.setTimeout(() => finishGalleryReveal(target), 1200);
  };

  const queueGalleryReveal = (target) => {
    if (target.classList.contains('is-visible') || queuedGalleryTargets.has(target)) return;

    queuedGalleryTargets.add(target);
    target.style.setProperty('--fly-in-delay', '0ms');
    galleryRevealQueue.push(target);
    galleryRevealQueue.sort((first, second) => galleryTargets.indexOf(first) - galleryTargets.indexOf(second));
    startNextGalleryReveal();
  };

  galleryTargets.forEach((target) => {
    target.addEventListener('animationend', (event) => {
      if (event.animationName === 'gallery-fly-in-from-bottom') {
        finishGalleryReveal(target);
      }
    });
  });

  const revealTarget = (target, currentObserver) => {
    if (target.closest('.verse-section') && !coupleHashtagAnimationComplete) return;

    if (galleryTargets.includes(target)) {
      queueGalleryReveal(target);
      return;
    }

    if (target === envelopeTitle && !gallerySequenceComplete) {
      envelopeTitlePending = true;
      galleryTargets.forEach(queueGalleryReveal);
      return;
    }

    reveal(target, currentObserver);
  };

  targets.forEach((target) => observer?.observe(target));

  const revealVisibleTargets = () => {
    const activationBottom = window.innerHeight * 0.9;
    targets.forEach((target) => {
      if (target.classList.contains('is-visible')) return;
      const bounds = target.getBoundingClientRect();
      if (bounds.top < activationBottom && bounds.bottom > 0) revealTarget(target, observer);
    });
  };

  let scrollCheckPending = false;
  let previousScrollY = window.scrollY;
  let previousScrollTime = performance.now();

  const scheduleViewportCheck = () => {
    if (scrollCheckPending) return;
    scrollCheckPending = true;
    window.requestAnimationFrame(() => {
      revealVisibleTargets();
      scrollCheckPending = false;
    });
  };

  coupleHashtag?.addEventListener('animationend', (event) => {
    if (event.animationName !== 'hashtag-fly-in') return;
    coupleHashtagAnimationComplete = true;
    scheduleViewportCheck();
  });

  const handleScroll = () => {
    const now = performance.now();
    const currentScrollY = window.scrollY;
    const elapsed = Math.max(now - previousScrollTime, 1);
    const scrollSpeed = Math.abs(currentScrollY - previousScrollY) / elapsed;

    if (scrollSpeed > 1.2) {
      targets.forEach((target) => {
        if (!target.matches('.gallery-grid img, .collage-grid img') || target.classList.contains('is-visible')) return;
        const bounds = target.getBoundingClientRect();
        if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;

        target.style.setProperty('--fly-in-delay', '0ms');
        target.classList.add('fast-gallery-reveal');
        revealTarget(target, observer);
      });
    }

    previousScrollY = currentScrollY;
    previousScrollTime = now;
    scheduleViewportCheck();
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', scheduleViewportCheck);
  window.addEventListener('pageshow', scheduleViewportCheck);
  window.addEventListener('load', scheduleViewportCheck, { once: true });
  window.visualViewport?.addEventListener('resize', scheduleViewportCheck);
  scheduleViewportCheck();
})();
