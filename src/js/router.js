import { showDiagram } from './render.js';
import { showLanding } from './view.js';

export function route(){
  var hash = window.location.hash.replace(/^#/, '');
  if (hash.indexOf('pako:') === 0 || hash.indexOf('base64:') === 0){
    showDiagram(hash);
  } else {
    showLanding();
  }
}
