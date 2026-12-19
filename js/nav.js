export const go = (p, replace = false) => { if (replace) location.replace('#' + p); else location.hash = p; };
export const here = () => (location.hash.slice(1).split('?')[0] || '/');
