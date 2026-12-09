import { containerEl } from './dom.js';

var panZoomInstance = null;

function touchDistance(a, b){
  var dx = a.clientX - b.clientX;
  var dy = a.clientY - b.clientY;
  return Math.sqrt(dx * dx + dy * dy);
}

function touchCenter(a, b){
  return {
    x: (a.clientX + b.clientX) / 2,
    y: (a.clientY + b.clientY) / 2
  };
}

// svg-pan-zoom has no built-in pinch zoom, so take over touch handling:
// one finger pans, two fingers pinch to zoom around the gesture midpoint.
function createTouchHandler(){
  var detach = null;

  return {
    haltEventListeners: ['touchstart', 'touchend', 'touchmove', 'touchleave', 'touchcancel'],

    init: function(options){
      var instance = options.instance;
      var svgEl = options.svgElement;
      var lastPoint = null;
      var pinch = null;

      function onTouchStart(ev){
        if (ev.touches.length === 1){
          pinch = null;
          lastPoint = { x: ev.touches[0].clientX, y: ev.touches[0].clientY };
        } else if (ev.touches.length >= 2){
          lastPoint = null;
          pinch = {
            distance: touchDistance(ev.touches[0], ev.touches[1]),
            zoom: instance.getZoom()
          };
        }
      }

      function onTouchMove(ev){
        if (ev.cancelable) ev.preventDefault();
        if (ev.touches.length === 1 && !pinch){
          var touch = ev.touches[0];
          if (lastPoint){
            instance.panBy({
              x: touch.clientX - lastPoint.x,
              y: touch.clientY - lastPoint.y
            });
          }
          lastPoint = { x: touch.clientX, y: touch.clientY };
        } else if (ev.touches.length >= 2){
          var distance = touchDistance(ev.touches[0], ev.touches[1]);
          if (!pinch){
            pinch = { distance: distance, zoom: instance.getZoom() };
          } else if (pinch.distance > 0){
            var scale = distance / pinch.distance;
            instance.zoomAtPoint(pinch.zoom * scale, touchCenter(ev.touches[0], ev.touches[1]));
          }
        }
      }

      function onTouchEnd(ev){
        if (ev.touches.length === 0){
          lastPoint = null;
          pinch = null;
        } else if (ev.touches.length === 1){
          pinch = null;
          lastPoint = { x: ev.touches[0].clientX, y: ev.touches[0].clientY };
        }
      }

      svgEl.addEventListener('touchstart', onTouchStart, { passive: true });
      svgEl.addEventListener('touchmove', onTouchMove, { passive: false });
      svgEl.addEventListener('touchend', onTouchEnd, { passive: true });
      svgEl.addEventListener('touchcancel', onTouchEnd, { passive: true });

      detach = function(){
        svgEl.removeEventListener('touchstart', onTouchStart);
        svgEl.removeEventListener('touchmove', onTouchMove);
        svgEl.removeEventListener('touchend', onTouchEnd);
        svgEl.removeEventListener('touchcancel', onTouchEnd);
      };
    },

    destroy: function(){
      if (detach) detach();
      detach = null;
    }
  };
}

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
    zoomScaleSensitivity: 0.35,
    customEventsHandler: createTouchHandler()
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
