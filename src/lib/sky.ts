/**
 * Runs before first paint, so it is plain text and not a module. The page follows the sun in Warsaw until the
 * visitor picks a side: day, dusk (sun between 4 degrees above and 7 below the horizon) or night.
 * It also decides whether the 3D block can run here.
 */
export const bootScript = `(function(){
var d=document.documentElement,r=Math.PI/180;
function sun(){var n=(Date.now()/864e5)+2440587.5-2451545,g=(357.529+.98560028*n)*r,q=280.459+.98564736*n,l=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r,a=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),b=Math.asin(Math.sin(e)*Math.sin(l)),h=((18.697374558+24.06570982441908*n)*15+21.01)*r-a,p=52.23*r;return Math.asin(Math.sin(p)*Math.sin(b)+Math.cos(p)*Math.cos(b)*Math.cos(h))/r}
window.skytSky=function(){var t=null;try{t=localStorage.getItem("theme")}catch(e){}
if(t!=="light"&&t!=="dark"){var a=sun();t=a>4?"light":"dark";d.dataset.sky=a>4?"day":a>-7?"dusk":"night"}else d.dataset.sky=t==="light"?"day":"night";d.dataset.theme=t};
window.skytSky();
var on=false;try{var c=document.createElement("canvas");on=!!c.getContext("webgl2")&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!(navigator.connection&&navigator.connection.saveData)}catch(e){}
d.dataset.scene=on?"on":"off";
})()`;

declare global {
  interface Window {
    skytSky?: () => void;
  }
}

/** 0 = day, 1 = night. */
export function nightNow() {
  const sky = document.documentElement.dataset.sky;
  return sky === "night" ? 1 : sky === "dusk" ? 0.74 : 0;
}
