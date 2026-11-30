// Shared, mutable animation state. GSAP tweens these numbers and the 3D scene
// reads them every frame, so React never re-renders during the cinematic.
export const sceneState = {
  intro: 0, // heart fades/scales in on first load (0 -> 1)
  expand: 0, // unlock transition: heart expands and dissolves (0 -> 1)
  starsAlpha: 0.35, // starfield brightness (night = 1)
  finale: 0, // closing heart reveal (0 -> 1)
};
