// Verbindet Wäsche-Guide und Flecken-Hilfe mit ihrer Umgebung: in der App oder als eigene Seite zum Verschicken.
// So brauchen die beiden weder die App noch deren Daten.
let zeige=()=>{};
export let solo='';
export const umgebung=(f,name='')=>{zeige=f;solo=name};
export const fs=h=>zeige(h);
