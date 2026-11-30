// Decides whether to render the full 3D scene or the lightweight CSS fallback.
// Add ?lite=1 to the URL to force the fallback, ?lite=0 to force 3D (if WebGL exists).
export function detectCapability() {
  const params = new URLSearchParams(window.location.search);
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const mobile =
    window.matchMedia?.('(max-width: 768px)').matches || window.matchMedia?.('(pointer: coarse)').matches || false;

  let webgl = false;
  try {
    const c = document.createElement('canvas');
    webgl = !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    webgl = false;
  }

  const lowEnd = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2;

  let lite = !webgl || reduced || lowEnd;
  if (params.get('lite') === '1') lite = true;
  if (params.get('lite') === '0') lite = !webgl;

  return { lite, reduced, mobile };
}
