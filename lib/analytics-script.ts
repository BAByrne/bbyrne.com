export const GTAG_SRC = 'https://www.googletagmanager.com/gtag/js?id=';

const json = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

// Runs inline in <head>, untranspiled, so it is ES5 and self-contained.
// It queues events from the first click and loads the Google tag once, after
// the first interaction or when the page is idle. There is no config command:
// the measurement settings come from the tag itself.
export function analyticsScript(settings: {
  measurementId: string;
  hosts: readonly string[];
}): string {
  return (
    '(function(){' +
    `var id=${json(settings.measurementId)},hosts=${json(settings.hosts)};` +
    'if(hosts.indexOf(location.hostname)<0)return;' +
    'var d=document,w=window,loaded=false;' +
    'w.dataLayer=w.dataLayer||[];' +
    'w.gtag=function(){w.dataLayer.push(arguments)};' +
    'w.gtag("js",new Date());' +
    'var evs=["pointerdown","keydown","touchstart"],opts={capture:true,passive:true};' +
    'function off(){' +
    'for(var i=0;i<evs.length;i++){d.removeEventListener(evs[i],load,opts)}' +
    'w.removeEventListener("load",idle)}' +
    'function load(){' +
    'if(loaded)return;loaded=true;off();' +
    'var s=d.createElement("script");s.async=true;' +
    `s.src=${json(GTAG_SRC)}+encodeURIComponent(id);` +
    'd.head.appendChild(s)}' +
    'function idle(){' +
    'if(w.requestIdleCallback)w.requestIdleCallback(load);' +
    'else setTimeout(load,2000)}' +
    'd.addEventListener("click",function(e){' +
    'var el=e.target;' +
    'while(el&&el.nodeType===1&&!el.hasAttribute("data-analytics"))el=el.parentNode;' +
    'if(!el||el.nodeType!==1)return;' +
    'var p={},a=el.attributes,pre="data-analytics-";' +
    'for(var i=0;i<a.length;i++){' +
    'var n=a[i].name;' +
    'if(n.indexOf(pre)===0)p[n.slice(pre.length).replace(/-/g,"_")]=a[i].value}' +
    'w.gtag("event",el.getAttribute("data-analytics"),p)},true);' +
    'for(var j=0;j<evs.length;j++){d.addEventListener(evs[j],load,opts)}' +
    'if(d.readyState==="complete")idle();else w.addEventListener("load",idle)' +
    '})()'
  );
}
