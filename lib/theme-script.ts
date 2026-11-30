import { THEME_STORAGE_KEY } from './theme';

// Runs inline in <head> before first paint, untranspiled, so it is ES5 and
// self-contained. It mirrors readStoredTheme() and systemTheme().
export const THEME_SCRIPT =
  '(function(){try{' +
  'var d=document.documentElement,t=null;' +
  'd.classList.add("js");' +
  `try{t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})}catch(e){}` +
  'if(t!=="light"&&t!=="dark")' +
  't=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";' +
  'if(t==="dark")d.classList.add("dark")' +
  '}catch(e){}})()';
