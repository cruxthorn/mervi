import { containerEl, landingEl, loadingEl, toolbarEl, viewerEl } from './dom.js';
import { decodeState } from './decoder.js';
import { resolveMermaidConfig } from './config.js';
import { initPanZoom } from './pan-zoom.js';
import { wireFlowTracking } from './flow-tracking.js';
import { showError, showLoading } from './view.js';

// ---------- render ----------
export function showDiagram(hash){
  landingEl.hidden = true;
  viewerEl.hidden = false;
  showLoading();

  var state;
  try {
    state = decodeState(hash);
  } catch (err){
    showError(err.message || String(err));
    return;
  }

  try {
    mermaid.initialize(resolveMermaidConfig(state));

    var id = 'mervi-graph-' + Date.now();
    mermaid.render(id, state.code).then(function(result){
      containerEl.innerHTML = result.svg;
      loadingEl.hidden = true;
      toolbarEl.hidden = false;
      var svgEl = containerEl.querySelector('svg');
      initPanZoom();
      if (svgEl) wireFlowTracking(svgEl);
    }).catch(function(err){
      showError('Mermaid could not parse this diagram: ' + (err && err.message ? err.message : err));
    });
  } catch (err){
    showError(err.message || String(err));
  }
}
