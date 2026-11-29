(() => {
  const audio = document.getElementById('background-music');
  const button = document.getElementById('music-toggle');

  if (!audio || !button) return;

  let desiredPlaying = !audio.paused;
  let playbackIntent = 0;
  let userChangedPlayback = false;

  const requestPlayback = async (shouldPlay, fromUser = false) => {
    desiredPlaying = shouldPlay;
    if (fromUser) userChangedPlayback = true;
    const intent = ++playbackIntent;

    if (!shouldPlay) {
      audio.pause();
      setPlaybackState(false);
      return;
    }

    try {
      await audio.play();
      if (intent !== playbackIntent && !desiredPlaying) audio.pause();
      else if (intent === playbackIntent) setPlaybackState(true);
    } catch {
      if (intent === playbackIntent) {
        desiredPlaying = false;
        setPlaybackState(false);
        button.title = 'Music could not play. Check the audio file or autoplay settings.';
      }
    }
  };

  const setPlaybackState = (isPlaying) => {
    button.setAttribute('aria-pressed', String(isPlaying));
    const label = isPlaying ? 'Pause background music' : 'Play background music';
    button.setAttribute('aria-label', label);
    button.title = label;
  };

  button.addEventListener('click', async () => {
    await requestPlayback(!desiredPlaying, true);
  });

  audio.addEventListener('play', () => setPlaybackState(true));
  audio.addEventListener('pause', () => {
    if (audio.paused && !desiredPlaying) setPlaybackState(false);
  });
  audio.addEventListener('ended', () => {
    desiredPlaying = false;
    setPlaybackState(false);
  });

  const welcomeGate = document.getElementById('welcome-gate');
  const openInvitationButton = document.getElementById('open-invitation');
  let invitationOpened = false;

  const revealCoverText = () => {
    const coverTexts = [
      document.querySelector('.cover-content .eyebrow'),
      document.querySelector('.cover-content .cover-names'),
      document.querySelector('.cover-content .cover-invitation')
    ].filter(Boolean);

    coverTexts.forEach((element, index) => {
      element.style.setProperty('--cover-open-delay', `${index * 220}ms`);
      element.classList.add('cover-open-text');
    });

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => coverTexts.forEach((element) => element.classList.add('is-visible')));
    });
  };

  if (welcomeGate && openInvitationButton) {
    openInvitationButton.addEventListener('click', () => {
      invitationOpened = true;
      requestPlayback(true, true);

      setButtonVisible(true);
      revealCoverText();
      document.body.classList.remove('invitation-locked');
      welcomeGate.classList.add('is-opening');
      window.scrollTo(0, 0);
      window.setTimeout(() => welcomeGate.remove(), 950);
    });
  }

  let autoPlayAttempted = false;

  const setButtonVisible = (isVisible) => {
    if (isVisible) {
      button.classList.remove('is-hiding');
      button.classList.add('is-visible');
    } else if (button.classList.contains('is-visible')) {
      button.classList.remove('is-visible');
      button.classList.add('is-hiding');
    }

    button.setAttribute('aria-hidden', String(!isVisible));
    button.tabIndex = isVisible ? 0 : -1;
  };

  button.addEventListener('animationend', (event) => {
    if (event.animationName === 'music-button-fade-out') {
      button.classList.remove('is-hiding');
    }
  });

  const startMusicOnce = () => {
    if (autoPlayAttempted || userChangedPlayback) return;
    autoPlayAttempted = true;
    requestPlayback(true);
  };

  const removeFirstInteractionListeners = () => {
    window.removeEventListener('pointerdown', startMusicOnFirstInteraction, true);
    window.removeEventListener('keydown', startMusicOnFirstInteraction, true);
  };

  const startMusicOnFirstInteraction = (event) => {
    if (document.body.classList.contains('invitation-locked')) return;
    if (userChangedPlayback || !audio.paused) return;
    if (event.target instanceof Element && event.target.closest('#music-toggle, #open-invitation, .gallery-grid, .collage-grid, #gallery-lightbox')) return;

    requestPlayback(true).then(() => {
      removeFirstInteractionListeners();
    });
  };

  window.addEventListener('pointerdown', startMusicOnFirstInteraction, true);
  window.addEventListener('keydown', startMusicOnFirstInteraction, true);

  startMusicOnce();

  const coverSection = document.querySelector('.cover-section');
  if ('IntersectionObserver' in window && coverSection) {
    const coverObserver = new IntersectionObserver(([entry]) => {
      const coverFillsScreen = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      setButtonVisible(invitationOpened || !coverFillsScreen);

      if (!coverFillsScreen) startMusicOnce();
    }, { threshold: [0, 0.5] });

    coverObserver.observe(coverSection);
  } else {
    setButtonVisible(true);
  }
})();
