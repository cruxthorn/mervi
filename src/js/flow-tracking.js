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
  function wasDrag(ev){
    return Math.abs(ev.clientX - downX) > 5 || Math.abs(ev.clientY - downY) > 5;
  }
  svgEl.addEventListener('pointerdown', function(ev){ downX = ev.clientX; downY = ev.clientY; }, true);

  Object.keys(graph.nodes).forEach(function(nodeId){
    graph.nodes[nodeId].forEach(function(el){
      el.addEventListener('mouseenter', function(){
        if (pinnedNode) return;
        applyHighlight(svgEl, graph, nodeId);
      });
      el.addEventListener('mouseleave', function(){
        if (pinnedNode) return;
        clearHighlight(svgEl);
      });
      el.addEventListener('click', function(ev){
        ev.stopPropagation();
        if (wasDrag(ev)) return; // panning, not a selection
        if (pinnedNode === nodeId){
          pinnedNode = null;
          clearHighlight(svgEl);
        } else {
          pinnedNode = nodeId;
          applyHighlight(svgEl, graph, nodeId);
        }
      });
    });
  });

  svgEl.addEventListener('click', function(ev){
    if (wasDrag(ev)) return; // keep the selection while panning
    pinnedNode = null; clearHighlight(svgEl);
  });
}
