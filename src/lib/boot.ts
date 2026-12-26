/** Runs before first paint, so it is plain text and not a module. The visitor's choice wins, otherwise the theme of the system. */
export const bootScript = `(function(){
var d=document.documentElement,t=null;try{t=localStorage.getItem("theme")}catch(e){}
var q=matchMedia("(prefers-color-scheme: dark)");
d.dataset.pick=t==="light"||t==="dark"?t:"system";
d.dataset.theme=d.dataset.pick==="system"?(q.matches?"dark":"light"):t;
})()`;
