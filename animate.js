(() => {
  const targets = Array.from(document.querySelectorAll(
    '.opening-section .opening-copy, .opening-section .event-panel, .opening-section .event-intro, .couple-section .eyebrow, .couple-section .couple-role, .couple-section .couple-name, .couple-section .couple-family, .couple-section .couple-and, .couple-section .hashtag, .envelope-section .section-title, .envelope-section .opening-copy, .envelope-section .bank-account, .envelope-section .closing-blessing-photo, .verse-section .section-container > :not(.visually-hidden):not(.gallery-grid):not(.collage-grid), .verse-section .gallery-grid img, .verse-section .collage-grid img'
  ));
  const bankAccounts = Array.from(document.querySelectorAll('.envelope-section .bank-account'));

  const coupleDelays = new Map([
    [document.querySelector('.couple-section .eyebrow'), 0],
    [document.querySelector('.couple-section .couple-person:first-child .couple-role'), 100],
    [document.querySelector('.couple-section .couple-person:first-child .couple-name'), 180],
    [document.querySelector('.couple-section .couple-person:first-child .couple-family'), 240],
    [document.querySelector('.couple-section .couple-and'), 180],
    [document.querySelector('.couple-section .couple-person:last-child .couple-role'), 100],
    [document.querySelector('.couple-section .couple-person:last-child .couple-name'), 180],
    [document.querySelector('.couple-section .couple-person:last-child .couple-family'), 240],
    [document.querySelector('.couple-section .hashtag'), 180]
  ]);

  targets.forEach((target, index) => {
    if (target.matches('.gallery-grid img, .collage-grid img')) {
      target.classList.add('gallery-fly-in');
      target.style.setProperty('--fly-in-delay', `${(index % 6) * 70}ms`);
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
      if (entry.isIntersecting) reveal(entry.target, currentObserver);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -10% 0px' }) : null;

  targets.forEach((target) => observer?.observe(target));

  const revealVisibleTargets = () => {
    const activationBottom = window.innerHeight * 0.9;
    targets.forEach((target) => {
      if (target.classList.contains('is-visible')) return;
      const bounds = target.getBoundingClientRect();
      if (bounds.top < activationBottom && bounds.bottom > 0) reveal(target, observer);
    });
  };

  let scrollCheckPending = false;
  const scheduleViewportCheck = () => {
    if (scrollCheckPending) return;
    scrollCheckPending = true;
    window.requestAnimationFrame(() => {
      revealVisibleTargets();
      scrollCheckPending = false;
    });
  };

  window.addEventListener('scroll', scheduleViewportCheck, { passive: true });
  window.addEventListener('resize', scheduleViewportCheck);
  scheduleViewportCheck();
})();
