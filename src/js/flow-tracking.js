import { containerEl, hintEl } from './dom.js';
import { buildGraph, tracePath } from './flow-graph.js';

var pinnedNode = null;

function clearHighlight(svgEl){
  containerEl.classList.remove('has-selection');
  svgEl.querySelectorAll('.mervi-on').forEach(function(el){ el.classList.remove('mervi-on'); });
}

function applyHighlight(svgEl, graph, startId){
  var set = tracePath(graph, startId);
  containerEl.classList.add('has-selection');
  svgEl.querySelectorAll('.mervi-on').forEach(function(el){ el.classList.remove('mervi-on'); });
  set.forEach(function(id){
    (graph.nodes[id] || []).forEach(function(el){ el.classList.add('mervi-on'); });
  });
  Object.keys(graph.edgesByPair).forEach(function(key){
    var parts = key.split('|');
    if (set.has(parts[0]) && set.has(parts[1])){
      graph.edgesByPair[key].forEach(function(el){ el.classList.add('mervi-on'); });
    }
  });
}

export function resetFlowTracking(){
  pinnedNode = null;
  containerEl.classList.remove('has-selection');
  containerEl.querySelectorAll('.mervi-on').forEach(function(el){ el.classList.remove('mervi-on'); });
}

export function wireFlowTracking(svgEl){
  var graph = buildGraph(svgEl);
  if (!graph.hasEdges) { hintEl.hidden = true; return; }
  hintEl.hidden = false;
  pinnedNode = null;

  var downX = 0, downY = 0;
  var lastTouchTap = 0;
  function wasDrag(ev){
    return Math.abs(ev.clientX - downX) > 5 || Math.abs(ev.clientY - downY) > 5;
  }
  function togglePin(nodeId){
    if (pinnedNode === nodeId){
      pinnedNode = null;
      clearHighlight(svgEl);
    } else {
      pinnedNode = nodeId;
      applyHighlight(svgEl, graph, nodeId);
    }
  }

  svgEl.addEventListener('pointerdown', function(ev){ downX = ev.clientX; downY = ev.clientY; }, true);

  Object.keys(graph.nodes).forEach(function(nodeId){
    graph.nodes[nodeId].forEach(function(el){
      // Hover is mouse-only; touch is handled by the tap logic below.
      el.addEventListener('pointerenter', function(ev){
        if (ev.pointerType && ev.pointerType !== 'mouse') return;
        if (pinnedNode) return;
        applyHighlight(svgEl, graph, nodeId);
      });
      el.addEventListener('pointerleave', function(ev){
        if (ev.pointerType && ev.pointerType !== 'mouse') return;
        if (pinnedNode) return;
        clearHighlight(svgEl);
      });
      el.addEventListener('pointerup', function(ev){
        if (ev.pointerType !== 'touch') return;
        ev.stopPropagation();
        if (wasDrag(ev)) return; // pinch/pan, not a tap
        lastTouchTap = Date.now();
        togglePin(nodeId);
      });
      el.addEventListener('click', function(ev){
        ev.stopPropagation();
        if (Date.now() - lastTouchTap < 700) return; // already handled by touchend/pointerup
        if (wasDrag(ev)) return; // panning, not a selection
        togglePin(nodeId);
      });
    });
  });

  svgEl.addEventListener('pointerup', function(ev){
    if (ev.pointerType !== 'touch') return;
    if (wasDrag(ev)) return;
    pinnedNode = null; clearHighlight(svgEl);
  });

  svgEl.addEventListener('click', function(ev){
    if (wasDrag(ev)) return; // keep the selection while panning
    pinnedNode = null; clearHighlight(svgEl);
  });
}
