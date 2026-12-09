// ---------- interactive hero diagram: directed forward/backward tracing ----------
export function initHeroDemo(){
  var hero = document.getElementById('hero-diagram');
  if (!hero) return;

  var nodeEls = hero.querySelectorAll('.hd-node-shape');
  var edgeEls = hero.querySelectorAll('.hd-edge');
  var outAdj = {}, inAdj = {};
  edgeEls.forEach(function(e){
    var a = e.getAttribute('data-n1'), b = e.getAttribute('data-n2');
    outAdj[a] = outAdj[a] || new Set(); outAdj[a].add(b);
    inAdj[b] = inAdj[b] || new Set(); inAdj[b].add(a);
  });

  function walk(adjMap, startId){
    var visited = new Set([startId]), queue = [startId], found = new Set();
    while (queue.length){
      var cur = queue.shift();
      (adjMap[cur] || new Set()).forEach(function(n){
        if (!visited.has(n)){ visited.add(n); found.add(n); queue.push(n); }
      });
    }
    return found;
  }

  function highlight(nodeId){
    var set = new Set(walk(outAdj, nodeId));
    walk(inAdj, nodeId).forEach(function(n){ set.add(n); });
    set.add(nodeId);

    hero.classList.add('active');
    nodeEls.forEach(function(n){ n.classList.toggle('on', set.has(n.getAttribute('data-node'))); });
    edgeEls.forEach(function(e){
      e.classList.toggle('on', set.has(e.getAttribute('data-n1')) && set.has(e.getAttribute('data-n2')));
    });
  }
  function clear(){
    hero.classList.remove('active');
    nodeEls.forEach(function(n){ n.classList.remove('on'); });
    edgeEls.forEach(function(e){ e.classList.remove('on'); });
  }

  nodeEls.forEach(function(n){
    n.addEventListener('mouseenter', function(){ highlight(n.getAttribute('data-node')); });
    n.addEventListener('mouseleave', clear);
  });
}
