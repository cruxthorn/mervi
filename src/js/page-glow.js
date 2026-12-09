import { landingEl } from './dom.js';

// ---------- pointer glow (landing only): smoothed, fades out when the pointer leaves ----------
export function initPageGlow(){
  var spot = document.getElementById('page-spotlight');
  if (!spot) return;
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = null, started = false;

  function tick(){
    cx += (tx - cx) * 0.14;
    cy += (ty - cy) * 0.14;
    spot.style.setProperty('--mx', cx.toFixed(1) + 'px');
    spot.style.setProperty('--my', cy.toFixed(1) + 'px');
    if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3){
      raf = requestAnimationFrame(tick);
    } else { raf = null; }
  }
  function off(){ spot.classList.remove('on'); }

  window.addEventListener('pointermove', function(ev){
    if (landingEl.hidden) { off(); return; }
    tx = ev.clientX; ty = ev.clientY;
    if (!started){ cx = tx; cy = ty; started = true; }
    spot.classList.add('on');
    if (!raf) raf = requestAnimationFrame(tick);
  });
  document.documentElement.addEventListener('mouseleave', off);
  document.addEventListener('pointerout', function(ev){ if (!ev.relatedTarget) off(); });
  window.addEventListener('blur', off);
}
