// Block the page context menu where the browser allows page scripts to do so.
const blockContextMenu = (event) => {
  event.preventDefault();
  event.stopImmediatePropagation();
};

window.addEventListener('contextmenu', blockContextMenu, true);
document.addEventListener('contextmenu', blockContextMenu, true);

// Also suppress the right-button press default on mouse and pen input.
document.addEventListener('pointerdown', (event) => {
  if (event.button === 2) event.preventDefault();
}, true);

document.addEventListener('mousedown', (event) => {
  if (event.button === 2) event.preventDefault();
}, true);

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const devToolsShortcut = event.ctrlKey && event.shiftKey && ['i', 'j', 'c'].includes(key);
  const viewSourceShortcut = event.ctrlKey && key === 'u';

  if (key === 'f12' || devToolsShortcut || viewSourceShortcut) {
    event.preventDefault();
    event.stopPropagation();
  }
});
