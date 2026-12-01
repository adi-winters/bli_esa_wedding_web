(() => {
  document.querySelectorAll('.bank-account .copy-bank-button').forEach((button) => {
    const accountNumber = button.closest('.bank-account')?.querySelector('strong')?.textContent.trim();
    if (!/^\d{6,20}$/.test(accountNumber || '')) return;

    const originalLabel = button.textContent;
    let resetTimer;
    button.setAttribute('aria-live', 'polite');

    button.addEventListener('click', async () => {
      window.clearTimeout(resetTimer);
      button.disabled = true;

      try {
        if (!window.isSecureContext || !navigator.clipboard?.writeText) {
          throw new Error('Clipboard API unavailable');
        }

        await navigator.clipboard.writeText(accountNumber);
        button.textContent = 'Tersalin!';
      } catch {
        button.textContent = window.isSecureContext ? 'Gagal menyalin' : 'Perlu HTTPS';
      } finally {
        resetTimer = window.setTimeout(() => {
          button.textContent = originalLabel;
          button.disabled = false;
        }, 1800);
      }
    });
  });
})();
