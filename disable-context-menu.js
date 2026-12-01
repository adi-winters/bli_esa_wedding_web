// Discourage casual inspection; browser developer tools cannot be fully blocked.
document.addEventListener('contextmenu', (event) => {
  event.preventDefault();
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const devToolsShortcut = event.ctrlKey && event.shiftKey && ['i', 'j', 'c'].includes(key);
  const viewSourceShortcut = event.ctrlKey && key === 'u';

  if (key === 'f12' || devToolsShortcut || viewSourceShortcut) {
    event.preventDefault();
    event.stopPropagation();
  }
});
