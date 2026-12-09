// ---------- decoding (pako / base64, mermaid.live compatible) ----------
function base64UrlToBytes(b64){
  var normal = b64.replace(/-/g, '+').replace(/_/g, '/');
  var padded = normal + '='.repeat((4 - normal.length % 4) % 4);
  var binary = atob(padded);
  var bytes = new Uint8Array(binary.length);
  for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function decodeState(hash){
  var sep = hash.indexOf(':');
  if (sep === -1) throw new Error('This link has no recognised prefix (expected #pako: or #base64:).');
  var prefix = hash.slice(0, sep);
  var payload = hash.slice(sep + 1);
  if (!payload) throw new Error('This link has no diagram data after the prefix.');

  var bytes = base64UrlToBytes(payload);
  var jsonStr;
  if (prefix === 'pako'){
    jsonStr = pako.inflate(bytes, { to: 'string' });
  } else if (prefix === 'base64'){
    jsonStr = new TextDecoder('utf-8').decode(bytes);
  } else {
    throw new Error('Unrecognised link format "' + prefix + ':". Expected pako or base64.');
  }
  var state = JSON.parse(jsonStr);
  if (!state || typeof state.code !== 'string') throw new Error('Decoded data has no "code" field to render.');
  return state;
}
