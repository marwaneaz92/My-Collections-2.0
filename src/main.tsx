import {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {all,write,Item} from './db';
import {exportZip,importZip} from './backup';
import Lock from './Lock';
import View from './View';
import './style.css';
import {Capacitor} from '@capacitor/core';
import {Filesystem,Directory} from '@capacitor/filesystem';
import {Share} from '@capacitor/share';
const themes:Record<string,string[]>={'Ocean Blue':['#eef3f4','#fff','#132a33','#14506b'],'Purple Gradient':['#f4f0fb','#fff','#271b3d','#6b3fa0'],'Emerald Green':['#edf6f1','#fff','#12301f','#17704a'],'Sunset Orange':['#fdf1e9','#fff','#3b1f10','#b84a17'],'Pink Pastel':['#fdf0f4','#fff','#3d1c28','#a83b63'],'Minimal White':['#fff','#f3f3f3','#111','#333'],'Dark Mode':['#0d1b21','#172a32','#e8f0f2','#2d7a9c'],'Black and Gold':['#000','#171717','#f3e9c6','#8a6d1d']};
function theme(n:string){const t=themes[n];if(!t)return;['--bg','--card','--ink','--main'].forEach((k,i)=>document.documentElement.style.setProperty(k,t[i]));localStorage.setItem('theme',n)}
theme(localStorage.getItem('theme')??'');
async function share(blob:Blob){const path='my-collections-'+Date.now()+'.zip',step=3145728;
for(let o=0;o<blob.size;o+=step){const data=await new Promise<string>((ok,ko)=>{const r=new FileReader();r.onload=()=>ok((r.result as string).split(',')[1]);r.onerror=()=>ko(r.error);r.readAsDataURL(blob.slice(o,o+step))});
const a={path,data,directory:Directory.Cache};await(o?Filesystem.appendFile(a):Filesystem.writeFile(a))}
const {uri}=await Filesystem.getUri({path,directory:Directory.Cache});await Share.share({files:[uri]})}
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').toLowerCase();
function Thumb({i}:{i:Item}){const [u,set]=useState('');useEffect(()=>{if(i.type!=='photo'||!i.blob)return;const x=URL.createObjectURL(i.blob);set(x);return()=>URL.revokeObjectURL(x)},[i]);
return u?<img src={u} alt=""/>:<span className={i.type}>{i.type==='pdf'?'PDF':''}</span>}
function App(){
const [open,setOpen]=useState(false),[items,setItems]=useState<Item[]>([]),[dir,setDir]=useState(''),[q,setQ]=useState(''),[favs,setFavs]=useState(false),[view,setView]=useState(''),[edit,setEdit]=useState<Item>(),[msg,setMsg]=useState('');
const load=()=>all().then(setItems);
useEffect(()=>{load();navigator.storage?.persist?.();const lock=()=>{setOpen(false);setView('')};let t=0;const idle=()=>{clearTimeout(t);t=window.setTimeout(lock,180000)};idle();addEventListener('pointerdown',idle);addEventListener('keydown',idle);
const h=()=>{if(!document.hidden)(window as any).picking=false;else if(!(window as any).picking)lock()};document.addEventListener('visibilitychange',h);return()=>document.removeEventListener('visibilitychange',h)},[]);
if(!open)return <Lock done={()=>setOpen(true)}/>;
const run=async(f:()=>Promise<unknown>)=>{try{await f();await load()}catch(e){setMsg('Échec : '+(e as Error).message)}};
const path=(id:string):Item[]=>{const i=items.find(x=>x.id===id);return i?[...path(i.parent),i]:[]};
const tree=(id:string):string[]=>[id,...items.filter(x=>x.parent===id).flatMap(x=>tree(x.id))];
const list=items.filter(i=>q?norm(i.name+' '+i.desc+' '+i.tags).includes(norm(q)):favs?i.fav:i.parent===dir).sort((a,b)=>Number(b.type==='folder')-Number(a.type==='folder')||b.date-a.date);
const files=list.filter(i=>i.type!=='folder'),cur=files.find(i=>i.id===view);
const make=(name:string,type:Item['type'],blob?:Blob):Item=>({id:crypto.randomUUID(),parent:dir,type,name,desc:'',tags:'',fav:false,date:Date.now(),blob});
const pick=(label:string,type:'photo'|'pdf',accept:string,capture?:boolean)=><label className="btn" onClick={()=>{(window as any).picking=true}}>{label}<input hidden type="file" accept={accept} multiple={!capture} capture={capture?'environment':undefined} onChange={e=>{const f=[...e.target.files!];e.target.value='';(window as any).picking=false;run(()=>write(f.map(x=>make(x.name,type,x))))}}/></label>;
const remove=(i:Item)=>{if(!confirm(`Supprimer « ${i.name} » et son contenu ?`))return;const n=files[files.indexOf(i)+1]??files[files.indexOf(i)-1];setView(view&&n?n.id:'');setEdit(undefined);run(()=>write([],tree(i.id)))};
const save=async()=>{const blob=await exportZip();if(Capacitor.isNativePlatform()){(window as any).picking=true;return share(blob)}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='my-collections-backup.zip';a.click()};
return <main>
<header><img src="./logo.svg" width="36" alt=""/><h1>My Collections</h1><button onClick={()=>setOpen(false)}>Verrouiller</button></header>
<p className="stats">{items.filter(i=>i.type==='folder').length} dossiers, {items.filter(i=>i.type==='photo').length} photos, {items.filter(i=>i.type==='pdf').length} PDF, {(items.reduce((s,i)=>s+(i.blob?.size??0),0)/1048576).toFixed(1)} Mo</p>
<input type="search" placeholder="Rechercher partout" value={q} onChange={e=>setQ(e.target.value)}/>
<nav><button onClick={()=>{setDir('');setFavs(false);setQ('')}}>Accueil</button>{path(dir).map(p=><button key={p.id} onClick={()=>setDir(p.id)}>{p.name}</button>)}<button aria-pressed={favs} onClick={()=>setFavs(!favs)}>Favoris</button></nav>
{!q&&!favs&&<div className="actions"><button onClick={()=>{const n=prompt(dir?'Nom du dossier':'Nom de la collection')?.trim();if(n)run(()=>write([make(n,'folder')]))}}>Nouveau dossier</button>{dir&&<>{pick('Ajouter des photos','photo','image/*')}{pick('Caméra','photo','image/*',true)}{pick('Ajouter PDF','pdf','application/pdf')}</>}</div>}
<ul>{list.map(i=><li key={i.id}><button className="card" onClick={()=>{if(i.type==='folder'){setDir(i.id);setQ('');setFavs(false)}else setView(i.id)}}><Thumb i={i}/><b>{i.name}</b>{(q||favs)&&<small>{path(i.parent).map(p=>p.name).join(' / ')}</small>}</button><button onClick={()=>setEdit(i)}>Modifier</button></li>)}</ul>
{!list.length&&<p>{q?'Aucun résultat.':'Rien ici pour le moment. Créez un dossier ou ajoutez un fichier.'}</p>}
<footer><label>Thème <select defaultValue={localStorage.getItem('theme')??'Ocean Blue'} onChange={e=>theme(e.target.value)}>{Object.keys(themes).map(n=><option key={n}>{n}</option>)}</select></label>
<button onClick={()=>{if(confirm('Créer un nouveau code PIN ?')){localStorage.removeItem('pin');setOpen(false)}}}>Changer le PIN</button><button onClick={()=>run(save)}>Sauvegarder en ZIP</button><label className="btn" onClick={()=>{(window as any).picking=true}}>Restaurer un ZIP<input hidden type="file" accept=".zip,application/zip" onChange={e=>{const f=e.target.files![0];e.target.value='';(window as any).picking=false;const merge=confirm('OK : fusionner avec vos données. Annuler : restaurer dans une nouvelle collection.');if(confirm('Lancer la restauration ?'))run(async()=>setMsg(await importZip(f,!merge)+' éléments restaurés.'))}}/></label><p role="status">{msg}</p></footer>
{edit&&<div className="sheet">{(['name','desc','tags'] as const).map((k,n)=><label key={k}>{['Nom','Description','Mots-clés'][n]}<input value={edit[k]} onChange={e=>setEdit({...edit,[k]:e.target.value})}/></label>)}
<label>Emplacement<select value={edit.parent} onChange={e=>setEdit({...edit,parent:e.target.value})}>{(edit.type==='folder'||!edit.parent)&&<option value="">Accueil</option>}{items.filter(f=>f.type==='folder'&&!tree(edit.id).includes(f.id)).map(f=><option key={f.id} value={f.id}>{path(f.id).map(p=>p.name).join(' / ')}</option>)}</select></label>
<label><span>Favori</span><input type="checkbox" checked={edit.fav} onChange={e=>setEdit({...edit,fav:e.target.checked})}/></label>
<button onClick={()=>{if(!edit.name.trim())return;run(()=>write([edit]));setEdit(undefined)}}>Enregistrer</button><button onClick={()=>remove(edit)}>Supprimer</button><button onClick={()=>setEdit(undefined)}>Annuler</button></div>}
{cur&&<View item={cur} close={()=>setView('')} remove={()=>remove(cur)} go={d=>setView(files[(files.indexOf(cur)+d+files.length)%files.length].id)}/>}
</main>}
createRoot(document.getElementById('root')!).render(<App/>);
if(import.meta.env.PROD&&'serviceWorker'in navigator&&!(window as any).Capacitor?.isNativePlatform?.())navigator.serviceWorker.register('./sw.js');
