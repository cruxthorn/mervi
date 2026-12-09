import { route } from './router.js';
import { bindPanZoomControls } from './pan-zoom.js';
import { initHeroDemo } from './hero-demo.js';
import { initPageGlow } from './page-glow.js';

bindPanZoomControls();
initHeroDemo();
initPageGlow();

window.addEventListener('hashchange', route);

if (document.readyState === 'loading'){
  window.addEventListener('DOMContentLoaded', route);
} else {
  route();
}
