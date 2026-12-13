import {useState} from 'react';
import {Capacitor} from '@capacitor/core';
import {BiometricAuth} from '@aparajita/capacitor-biometric-auth';
const enc=(s:string)=>new TextEncoder().encode(s);
async function hash(pin:string,salt:string){const k=await crypto.subtle.importKey('raw',enc(pin),'PBKDF2',false,['deriveBits']);
return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc(salt),iterations:150000,hash:'SHA-256'},k,256))))}
export default function Lock({done}:{done:()=>void}){
const saved=localStorage.getItem('pin');const [pin,setPin]=useState(''),[first,setFirst]=useState(''),[msg,setMsg]=useState('');
async function submit(){
if(!/^\d{4,6}$/.test(pin))return setMsg('4 à 6 chiffres.');
if(!saved){if(!first){setFirst(pin);setPin('');return setMsg('Confirmez le code.')}
if(first!==pin){setFirst('');setPin('');return setMsg('Codes différents, recommencez.')}
const salt=crypto.randomUUID();localStorage.setItem('pin',salt+':'+await hash(pin,salt));return done()}
const wait=Number(localStorage.getItem('until'))-Date.now();if(wait>0)return setMsg(`Réessayez dans ${Math.ceil(wait/1000)} s.`);
const [salt,h]=saved.split(':');
if(await hash(pin,salt)===h){localStorage.removeItem('fails');return done()}
const n=Number(localStorage.getItem('fails'))+1;localStorage.setItem('fails',String(n));if(n>=5)localStorage.setItem('until',String(Date.now()+30000*(n-4)));setPin('');setMsg('Code incorrect.')}
async function bio(){try{await BiometricAuth.authenticate({reason:'Déverrouiller My Collections'});done()}catch{setMsg('Biométrie indisponible, utilisez le code.')}}
return <main className="lock"><img src="./logo.svg" width="110" alt=""/><h1>My Collections</h1>
<p>{saved?'Entrez votre code':'Créez votre code secret'}</p>
<input type="password" inputMode="numeric" maxLength={6} value={pin} onChange={e=>setPin(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()} aria-label="Code PIN"/>
<button onClick={submit}>Valider</button>{saved&&Capacitor.isNativePlatform()&&<button onClick={bio}>Empreinte ou visage</button>}<p role="alert">{msg}</p></main>}
