(() => {
  const galleryImages = Array.from(
    document.querySelectorAll('.gallery-grid img, .collage-grid img')
  ).filter((image) => image.src);
  const lightbox = document.getElementById('gallery-lightbox');

  if (!galleryImages.length || !lightbox) return;

  const lightboxImage = lightbox.querySelector('.lightbox-image');
  const downloadButton = lightbox.querySelector('.lightbox-download');
  const closeButton = lightbox.querySelector('.lightbox-close');
  const previousButton = lightbox.querySelector('.lightbox-previous');
  const nextButton = lightbox.querySelector('.lightbox-next');
  let currentIndex = 0;
  let activeThumbnail = null  ;
  let touchStart = null;
  let imageChangeToken = 0;
  const imagePreloads = new Map();
  let previousBodyOverflow = '';
  let previousBodyPaddingRight = '';

  const waitForImageFade = (image, token) => new Promise((resolve) => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      image.removeEventListener('transitionend', onTransitionEnd);
      window.clearTimeout(fallback);
      resolve(token === imageChangeToken);
    };
    const onTransitionEnd = (event) => {
      if (event.target === image && event.propertyName === 'opacity') finish();
    };
    const fallback = window.setTimeout(finish, 260);
    image.addEventListener('transitionend', onTransitionEnd);
  });

  const preloadImage = (source) => {
    if (imagePreloads.has(source)) return imagePreloads.get(source);

    const promise = new Promise((resolve) => {
      const image = new Image();
      image.decoding = 'async';
      const finishLoading = async () => {
        try { await image.decode(); } catch { /* The loaded image can still be displayed. */ }
        resolve();
      };
      image.onload = finishLoading;
      image.onerror = resolve;
      image.src = source;
      if (image.complete) finishLoading();
    });
    imagePreloads.set(source, promise);
    return promise;
  };

  const setImage = async (index, direction = 0) => {
    currentIndex = (index + galleryImages.length) % galleryImages.length;
    const source = galleryImages[currentIndex];
    const imageSource = source.currentSrc || source.src;
    const token = ++imageChangeToken;
    if (direction === 0) {
      lightboxImage.classList.remove('is-changing', 'slide-next', 'slide-previous');
      lightboxImage.src = imageSource;
      lightboxImage.alt = source.alt;
      return;
    }

    await preloadImage(imageSource);
    if (token !== imageChangeToken) return;

    lightboxImage.classList.add('is-changing');
    lightboxImage.classList.add(direction > 0 ? 'slide-next' : 'slide-previous');
    if (!await waitForImageFade(lightboxImage, token) || token !== imageChangeToken) return;

    lightboxImage.src = imageSource;
    lightboxImage.alt = source.alt;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (token !== imageChangeToken) return;
        lightboxImage.classList.remove('is-changing', 'slide-next', 'slide-previous');
      });
    });
  };

  const openLightbox = (index, thumbnail) => {
    activeThumbnail = thumbnail;
    setImage(index, 0);
    lightboxImage.classList.add('slide-next');
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => lightboxImage.classList.remove('slide-next'));
    });
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');

    previousBodyOverflow = document.body.style.overflow;
    previousBodyPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      const currentPadding = parseFloat(getComputedStyle(document.body).paddingRight) || 0;
      document.body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
    }

    closeButton.focus();
  };

  const closeLightbox = () => {
    if (!lightbox.classList.contains('is-open')) return;

    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = previousBodyOverflow;
    document.body.style.paddingRight = previousBodyPaddingRight;
    activeThumbnail?.focus();
  };

  galleryImages.forEach((image, index) => {
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-haspopup', 'dialog');
    image.setAttribute('aria-label', `${image.alt || 'Foto'} - buka tampilan penuh`);
    image.addEventListener('click', () => openLightbox(index, image));
    image.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightbox(index, image);
      }
    });
  });

  closeButton.addEventListener('click', closeLightbox);
  downloadButton.addEventListener('click', async () => {
    const source = galleryImages[currentIndex]?.dataset.downloadSrc;
    if (!source) return;

    downloadButton.disabled = true;
    try {
      const response = await fetch(source);
      if (!response.ok) throw new Error('Foto tidak ditemukan.');

      const imageBlob = await response.blob();
      const imageUrl = URL.createObjectURL(imageBlob);
      const fileName = new URL(source, document.baseURI).pathname.split('/').pop() || `foto-undangan-${currentIndex + 1}.jpg`;
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = decodeURIComponent(fileName);
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(imageUrl), 30000);
    } catch {
      // Keep the lightbox quiet if the browser blocks access to the local file.
    } finally {
      downloadButton.disabled = false;
    }
  });
  previousButton.addEventListener('click', () => setImage(currentIndex - 1, -1));
  nextButton.addEventListener('click', () => setImage(currentIndex + 1, 1));
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  lightboxImage.addEventListener('touchstart', (event) => {
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });

  lightboxImage.addEventListener('touchend', (event) => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    touchStart = null;

    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    setImage(currentIndex + (deltaX < 0 ? 1 : -1), deltaX < 0 ? 1 : -1);
  }, { passive: true });

  document.addEventListener('keydown', (event) => {
    if (!lightbox.classList.contains('is-open')) return;

    if (event.key === 'Escape') {
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setImage(currentIndex - 1, -1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setImage(currentIndex + 1, 1);
    } else if (event.key === 'Tab') {
      const controls = [downloadButton, closeButton, previousButton, nextButton];
      const firstControl = controls[0];
      const lastControl = controls[controls.length - 1];

      if (event.shiftKey && document.activeElement === firstControl) {
        event.preventDefault();
        lastControl.focus();
      } else if (!event.shiftKey && document.activeElement === lastControl) {
        event.preventDefault();
        firstControl.focus();
      }
    }
  });
})();
