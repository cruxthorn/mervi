// Mermaid defaults for MERVI. A share link may override these through
// state.mermaid, matching the mermaid.live payload format.
export var DEFAULT_MERMAID_CONFIG = {
  startOnLoad: false,
  securityLevel: 'strict',
  theme: 'redux-color',
  look: 'neo',
  layout: 'elk'
};

export function resolveMermaidConfig(state){
  var config = Object.assign({}, DEFAULT_MERMAID_CONFIG);
  var overrides = state && state.mermaid;
  if (!overrides) return config;

  if (overrides.theme) config.theme = overrides.theme;
  if (overrides.look) config.look = overrides.look;
  if (overrides.layout) config.layout = overrides.layout;
  if (overrides.themeVariables) config.themeVariables = overrides.themeVariables;
  return config;
}
