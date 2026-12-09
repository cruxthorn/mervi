import {
  landingEl,
  viewerEl,
  containerEl,
  loadingEl,
  errorEl,
  errorMsgEl,
  toolbarEl,
  hintEl
} from './dom.js';
import { destroyPanZoom } from './pan-zoom.js';
import { resetFlowTracking } from './flow-tracking.js';

// ---------- view switching ----------
export function showLanding(){
  viewerEl.hidden = true;
  landingEl.hidden = false;
  destroyPanZoom();
  resetFlowTracking();
}

export function showLoading(){
  loadingEl.hidden = false;
  errorEl.hidden = true;
  toolbarEl.hidden = true;
  hintEl.hidden = true;
  containerEl.innerHTML = '';
  resetFlowTracking();
}

export function showError(message){
  loadingEl.hidden = true;
  toolbarEl.hidden = true;
  hintEl.hidden = true;
  errorEl.hidden = false;
  errorMsgEl.textContent = message;
}
