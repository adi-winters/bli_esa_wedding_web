(() => {
  const recipientName = document.querySelector('.name-invitator');
  if (!recipientName) return;

  const pathSegments = window.location.pathname.split('/').filter(Boolean);
  const finalSegment = pathSegments.at(-1) || '';
  const routeName = /\.html?$/i.test(finalSegment) ? '' : finalSegment;
  let decodedRouteName = routeName;

  try {
    decodedRouteName = decodeURIComponent(routeName);
  } catch {
    // Keep the literal URL segment if it contains malformed percent encoding.
  }

  const name = new URLSearchParams(window.location.search).get('untuk') || decodedRouteName;
  if (name.trim()) recipientName.textContent = name.trim();
})();
