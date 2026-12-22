/**
 * Runs before first paint, so it is plain text and not a module. Night unless the visitor picked day.
 * data-scene: "on" draws the glass, "off" shows still pictures. data-calm: nothing moves by itself.
 */
export const bootScript = `(function(){
var d=document.documentElement,t=null;try{t=localStorage.getItem("theme")}catch(e){}
d.dataset.theme=t==="light"?"light":"dark";
var on=false;try{on=!!document.createElement("canvas").getContext("webgl2")&&!(navigator.connection&&navigator.connection.saveData)}catch(e){}
d.dataset.scene=on?"on":"off";
if(matchMedia("(prefers-reduced-motion: reduce)").matches)d.dataset.calm="";
})()`;
