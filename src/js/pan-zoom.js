import { containerEl } from './dom.js';

var panZoomInstance = null;

export function initPanZoom(){
  var svgEl = containerEl.querySelector('svg');
  if (!svgEl) return;
  svgEl.style.width = '100%';
  svgEl.style.height = '100%';
  svgEl.style.maxWidth = '92vw';
  svgEl.style.maxHeight = '88vh';
  if (panZoomInstance){ try{ panZoomInstance.destroy(); }catch(e){} }
  panZoomInstance = svgPanZoom(svgEl, {
    zoomEnabled: true,
    panEnabled: true,
    dblClickZoomEnabled: false,
    controlIconsEnabled: false,
    fit: true,
    center: true,
    minZoom: 0.15,
    maxZoom: 12,
    zoomScaleSensitivity: 0.35
  });
}

export function destroyPanZoom(){
  if (!panZoomInstance) return;
  try{ panZoomInstance.destroy(); }catch(e){}
  panZoomInstance = null;
}

export function zoomIn(){
  if (panZoomInstance) panZoomInstance.zoomIn();
}

export function zoomOut(){
  if (panZoomInstance) panZoomInstance.zoomOut();
}

export function resetView(){
  if (!panZoomInstance) return;
  panZoomInstance.resetZoom();
  panZoomInstance.fit();
  panZoomInstance.center();
}

export function bindPanZoomControls(){
  document.getElementById('zoom-in').addEventListener('click', zoomIn);
  document.getElementById('zoom-out').addEventListener('click', zoomOut);
  document.getElementById('reset-view').addEventListener('click', resetView);
}
