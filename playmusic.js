
(() => {
  const audio = document.getElementById('background-music');
  const button = document.getElementById('music-toggle');

  if (!audio || !button) return;

  let desiredPlaying = false;
  let playbackIntent = 0;
  let invitationOpened = false;

  const welcomeGate = document.getElementById('welcome-gate');
  const openInvitationButton = document.getElementById('open-invitation');

  const setPlaybackState = (isPlaying) => {
    button.setAttribute('aria-pressed', String(isPlaying));

    const label = isPlaying
      ? 'Pause background music'
      : 'Play background music';

    button.setAttribute('aria-label', label);
    button.title = label;
  };

  const requestPlayback = async (shouldPlay) => {
    desiredPlaying = shouldPlay;
    const intent = ++playbackIntent;

    if (!shouldPlay) {
      audio.pause();
      setPlaybackState(false);
      return;
    }

    try {
      await audio.play();

      if (intent === playbackIntent && desiredPlaying) {
        setPlaybackState(true);
      } else {
        audio.pause();
      }
    } catch {
      if (intent === playbackIntent) {
        desiredPlaying = false;
        setPlaybackState(false);
        button.title = 'Music could not play. Check the audio file or autoplay settings.';
      }
    }
  };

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

  const resetMusicForWelcome = () => {
    // Browsers can restore a page from the back/forward cache with media state intact.
    playbackIntent += 1;
    desiredPlaying = false;
    invitationOpened = false;
    audio.pause();
    audio.currentTime = 0;
    setPlaybackState(false);
    setButtonVisible(false);
  };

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
      window.requestAnimationFrame(() => {
        coverTexts.forEach((element) => {
          element.classList.add('is-visible');
        });
      });
    });
  };

  // Initialize music in the OFF state on every page load.
  audio.pause();
  audio.currentTime = 0;

  desiredPlaying = false;
  setPlaybackState(false);
  setButtonVisible(false);

  // Also reset media if the browser restores this page instead of reloading it.
  window.addEventListener('pageshow', resetMusicForWelcome);

  // Open invitation and start music only after an explicit button click.
  if (welcomeGate && openInvitationButton) {
    openInvitationButton.addEventListener('click', () => {
      if (invitationOpened) return;

      invitationOpened = true;

      requestPlayback(true);

      setButtonVisible(true);
      revealCoverText();

      document.body.classList.remove('invitation-locked');
      welcomeGate.classList.add('is-opening');

      window.scrollTo(0, 0);

      window.setTimeout(() => {
        welcomeGate.remove();
      }, 950);
    });
  } else {
    // If the welcome screen is unavailable, keep music disabled.
    invitationOpened = false;
  }

  // Play or pause music using the floating music button.
  button.addEventListener('click', async () => {
    if (!invitationOpened) return;

    await requestPlayback(!desiredPlaying);
  });

  // Synchronize the button state with the audio element.
  audio.addEventListener('play', () => {
    if (desiredPlaying) {
      setPlaybackState(true);
    }
  });

  audio.addEventListener('pause', () => {
    if (audio.paused && !desiredPlaying) {
      setPlaybackState(false);
    }
  });

  audio.addEventListener('ended', () => {
    desiredPlaying = false;
    setPlaybackState(false);
  });

  // Automatically show or hide the music button based on the cover section.
  const coverSection = document.querySelector('.cover-section');

  if ('IntersectionObserver' in window && coverSection) {
    const coverObserver = new IntersectionObserver(([entry]) => {
      const coverFillsScreen =
        entry.isIntersecting && entry.intersectionRatio >= 0.5;

      setButtonVisible(invitationOpened && !coverFillsScreen);
    }, {
      threshold: [0, 0.5]
    });

    coverObserver.observe(coverSection);
  }

  // Clean up the hiding animation class after the animation finishes.
  button.addEventListener('animationend', (event) => {
    if (event.animationName === 'music-button-fade-out') {
      button.classList.remove('is-hiding');
    }
  });
})();
