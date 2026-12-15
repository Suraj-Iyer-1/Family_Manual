export function onRouteDidUpdate() {
  const tooltip = 'Share this part with someone who needs it';

  document.querySelectorAll('a.hash-link').forEach((link) => {
    link.setAttribute('title', tooltip);
    link.setAttribute('aria-label', tooltip);
  });
}
