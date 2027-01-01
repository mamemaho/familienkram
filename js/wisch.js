// Wischkarten: nach rechts ja, nach links nein. Farbe und Stempel zeigen schon beim Ziehen, was passiert
let fliegt=false;
export const inFlug=()=>fliegt;
const ruhe=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const lage=(k,x)=>{const w=k.offsetWidth||320,q=Math.min(1,Math.abs(x)/(w*.3));k.style.transform=x?`translateX(${x}px) rotate(${x/w*9}deg)`:'';k.style.setProperty('--ja',x>0?q:0);k.style.setProperty('--nein',x<0?q:0)};
export function wischbar(k,los){let a=null,x=0,zieht=false;
 k.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button||fliegt||e.target.closest('button,input,label'))return;a={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId};x=0;zieht=false});
 k.addEventListener('pointermove',e=>{if(!a||e.pointerId!==a.id)return;const dx=e.clientX-a.x,dy=e.clientY-a.y;if(!zieht){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){a=null;return}if(Math.abs(dx)<8)return;zieht=true;try{k.setPointerCapture(a.id)}catch{}k.style.transition='none'}x=dx;lage(k,x)});
 const ende=e=>{if(!a)return;const b=a,t=Math.max(1,e.timeStamp-b.t);a=null;if(!zieht)return;zieht=false;k.style.transition='';const weit=Math.abs(x)>k.offsetWidth*.3||Math.abs(x)>45&&Math.abs(x)/t>.55;if(e.type==='pointerup'&&weit)los(x>0);else lage(k,0)};
 k.addEventListener('pointerup',ende);k.addEventListener('pointercancel',ende)}
// Auch beim Tippen auf die Knöpfe fliegt die Karte zur passenden Seite. So lernt man die Richtung nebenbei
export function fliege(k,ja,dann){if(fliegt)return;if(!k||!k.classList.contains('bkz2')||ruhe())return dann();fliegt=true;lage(k,(ja?1:-1)*(k.offsetWidth+80));k.style.opacity='0';setTimeout(()=>{fliegt=false;if(k.isConnected)dann()},190)}
