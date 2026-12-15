const TOOLTIP_TEXT = 'Share this part with someone who needs it';

function updateTooltip(link) {
  if (link.getAttribute('title') !== TOOLTIP_TEXT) {
    link.setAttribute('title', TOOLTIP_TEXT);
  }

  if (link.getAttribute('aria-label') !== TOOLTIP_TEXT) {
    link.setAttribute('aria-label', TOOLTIP_TEXT);
  }
}

function updateLinksWithin(node) {
  if (node.nodeType !== 1) return;

  if (node.matches('.hash-link')) {
    updateTooltip(node);
  }

  node.querySelectorAll('.hash-link').forEach(updateTooltip);
}

if (typeof document !== 'undefined') {
  updateLinksWithin(document.documentElement);

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'attributes') {
        const link = mutation.target.closest('.hash-link');
        if (link) updateTooltip(link);
      } else {
        mutation.addedNodes.forEach(updateLinksWithin);
      }
    });
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['title', 'aria-label'],
  });
}
