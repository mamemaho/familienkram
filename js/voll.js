// Verbindet Wäsche-Guide und Flecken-Hilfe mit ihrer Umgebung: in der App oder als eigene Seite zum Verschicken.
// So brauchen die beiden weder die App noch deren Daten.
let zeige=()=>{};
export let solo=false;
export const umgebung=(f,allein=false)=>{zeige=f;solo=allein};
export const fs=h=>zeige(h);
// Nur auf der verschickten Seite: beide Helfer als Tabs nebeneinander. In der App sind es zwei Kacheln in der Toolbox.
export const tabs=(an,rechts='')=>`<div class="hd" style="min-height:48px"><h2>Wäsche-Guide</h2>${rechts}</div><div class="seg" role="group" aria-label="Bereich">${[['start','Etikett'],['flecken','Flecken']].map(([k,n])=>`<button type="button" class="${k===an?'on':''}" aria-pressed="${k===an}" data-a="tab" data-id="${k}">${n}</button>`).join('')}</div>`;
