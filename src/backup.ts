import JSZip from 'jszip';
import {all,write,Item} from './db';
export async function exportZip(){const z=new JSZip(),items=await all();
z.file('manifest.json',JSON.stringify({version:1,items:items.map(({blob,...m})=>({...m,mime:blob?.type}))}));
for(const i of items)if(i.blob)z.file('files/'+i.id,await i.blob.arrayBuffer());
return z.generateAsync({type:'blob'})}
export async function importZip(f:File,asNew:boolean){const z=await JSZip.loadAsync(f,{checkCRC32:true});
const m=JSON.parse(await z.file('manifest.json')!.async('string'));if(m.version!==1)throw Error('Version inconnue');
const have=new Set((await all()).map(i=>i.id)),ids=new Map<string,string>(m.items.map((i:Item)=>[i.id,asNew?crypto.randomUUID():i.id]));
const root:Item={id:crypto.randomUUID(),parent:'',type:'folder',name:'Restauration '+new Date().toLocaleDateString('fr'),desc:'',tags:'',fav:false,date:Date.now()};
const out:Item[]=asNew?[root]:[];
for(const {mime,...i} of m.items){if(!asNew&&have.has(i.id))continue;let blob:Blob|undefined;
if(i.type!=='folder'){const e=z.file('files/'+i.id);if(!e)throw Error('Fichier manquant : '+i.name);blob=new Blob([await e.async('arraybuffer')],{type:mime})}
out.push({...i,blob,id:ids.get(i.id)!,parent:ids.get(i.parent)??(asNew?root.id:'')})}
await write(out);return out.length}
