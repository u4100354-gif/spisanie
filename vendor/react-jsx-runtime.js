// Мост к UMD-сборке React: браузер не знает про «react/jsx-runtime» из tsc.
const R = window.React;

export const Fragment = R.Fragment;

function build(type, config, key) {
  const props = {};
  let children;
  let resolvedKey = key;
  for (const name in config) {
    if (name === 'children') children = config.children;
    else if (name === 'key') resolvedKey = resolvedKey === undefined ? config.key : resolvedKey;
    else props[name] = config[name];
  }
  if (children !== undefined) props.children = children;
  if (resolvedKey !== undefined && resolvedKey !== null) props.key = String(resolvedKey);
  return R.createElement(type, props);
}

export function jsx(type, config, key) {
  return build(type, config, key);
}

export const jsxs = jsx;
export const jsxDEV = jsx;
