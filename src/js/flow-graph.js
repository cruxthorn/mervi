// ---------- flow tracking: directed graph from the rendered flowchart SVG ----------
// Mermaid 12 prefixes every internal id with the render id, e.g.
// "<renderId>-flowchart-A-0" and "<renderId>-L_A_B_0".
function stripRenderPrefix(id, svgEl){
  var prefix = svgEl.id ? svgEl.id + '-' : '';
  return prefix && id.indexOf(prefix) === 0 ? id.slice(prefix.length) : id;
}

function nodeIdFromEl(el, svgEl){
  var id = stripRenderPrefix(el.id || '', svgEl);
  var m = /^flowchart-(.+)-\d+$/.exec(id);
  return m ? m[1] : id;
}

// Keep the unhyphenated data-id when present (Mermaid 12+); otherwise fall
// back to the id with the render prefix removed (Mermaid 10/11).
function edgeKeyFromEl(el, svgEl){
  return el.getAttribute('data-id') || stripRenderPrefix(el.id || '', svgEl);
}

// Edge ids encode endpoints as L_<source>_<target>_<n> (12+) or
// L-<source>-<target>-<n> (older). Node ids can themselves contain "_" or
// "-", so resolve the split against the ids we actually rendered.
function edgeEnds(edgeKey, knownIds){
  var body = String(edgeKey || '');
  if (body.slice(0, 2) === 'L_' || body.slice(0, 2) === 'L-') body = body.slice(2);
  body = body.replace(/[-_]\d+$/, '');
  if (body.indexOf('_') === -1 && body.indexOf('-') === -1) return null;

  var candidates = [];
  for (var i = 1; i < body.length - 1; i++){
    if (body[i] !== '_' && body[i] !== '-') continue;
    var source = body.slice(0, i);
    var target = body.slice(i + 1);
    if (Object.prototype.hasOwnProperty.call(knownIds, source) &&
        Object.prototype.hasOwnProperty.call(knownIds, target)){
      candidates.push({ source: source, target: target });
    }
  }
  if (candidates.length){
    // Prefer the most specific source (longest match) when node ids contain
    // separators and more than one split is technically valid.
    candidates.sort(function(a, b){ return b.source.length - a.source.length; });
    return candidates[0];
  }

  // Fallback for edges to/from ids we did not collect as nodes (e.g.
  // subgraphs): split at the last separator.
  var last = Math.max(body.lastIndexOf('_'), body.lastIndexOf('-'));
  if (last < 1) return null;
  return { source: body.slice(0, last), target: body.slice(last + 1) };
}

export function buildGraph(svgEl){
  var nodes = {};
  var outAdj = {};
  var inAdj = {};
  var edgesByPair = {};

  svgEl.querySelectorAll('.node').forEach(function(el){
    var nodeId = nodeIdFromEl(el, svgEl);
    if (!nodeId) return;
    nodes[nodeId] = nodes[nodeId] || [];
    nodes[nodeId].push(el);
    if (!outAdj[nodeId]) outAdj[nodeId] = new Set();
    if (!inAdj[nodeId]) inAdj[nodeId] = new Set();
  });

  // Subgraph ids (e.g. "<renderId>-Group_One") take part in edge ids but are
  // not clickable nodes; include them so their endpoints resolve correctly.
  var knownIds = {};
  Object.keys(nodes).forEach(function(id){ knownIds[id] = true; });
  svgEl.querySelectorAll('.cluster').forEach(function(el){
    var id = stripRenderPrefix(el.id || '', svgEl);
    if (id) knownIds[id] = true;
  });

  // Mermaid 12 puts the edge data-id on an inner ".label" element, while the
  // dimmed/highlightable element is its ".edgeLabel" wrapper.
  var labelsByEdge = {};
  svgEl.querySelectorAll('.edgeLabels [data-id]').forEach(function(el){
    var dataId = el.getAttribute('data-id');
    if (!dataId) return;
    var wrapper = el.closest ? el.closest('.edgeLabel') : null;
    labelsByEdge[dataId] = wrapper || el;
  });

  var edgeEls = svgEl.querySelectorAll('.edgePath, .flowchart-link');

  edgeEls.forEach(function(el){
    var edgeKey = edgeKeyFromEl(el, svgEl);
    var ends = edgeEnds(edgeKey, knownIds);
    if (!ends || !ends.source || !ends.target) return;

    var source = ends.source;
    var target = ends.target;
    if (!outAdj[source]) outAdj[source] = new Set();
    if (!inAdj[target]) inAdj[target] = new Set();
    outAdj[source].add(target);
    inAdj[target].add(source);
    var key = source + '|' + target;
    edgesByPair[key] = edgesByPair[key] || [];
    edgesByPair[key].push(el);
    var grp = el.closest ? el.closest('.edgePath') : null;
    if (grp && grp !== el) edgesByPair[key].push(grp);

    var lab = labelsByEdge[edgeKey];
    if (lab){ edgesByPair[key].push(lab); }
  });

  return { nodes: nodes, outAdj: outAdj, inAdj: inAdj, edgesByPair: edgesByPair, hasEdges: edgeEls.length > 0 };
}

// Everything the start node leads to (forward) and everything leading to it
// (backward). Both branches are merged so the whole traced path stays lit.
export function tracePath(graph, startId){
  function walk(adjMap){
    var visited = new Set([startId]);
    var queue = [startId];
    var found = new Set();
    while (queue.length){
      var cur = queue.shift();
      var next = adjMap[cur];
      if (!next) continue;
      next.forEach(function(n){
        if (!visited.has(n)){ visited.add(n); found.add(n); queue.push(n); }
      });
    }
    return found;
  }
  var all = new Set(walk(graph.outAdj));
  walk(graph.inAdj).forEach(function(n){ all.add(n); });
  all.add(startId);
  return all;
}
