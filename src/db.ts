export type Item={id:string;parent:string;type:'folder'|'photo'|'pdf';name:string;desc:string;tags:string;fav:boolean;date:number;blob?:Blob};
// Schéma v1 : toute évolution doit ajouter une migration, jamais effacer le magasin.
const open=()=>new Promise<IDBDatabase>((ok,ko)=>{const r=indexedDB.open('my-collections',1);
r.onupgradeneeded=e=>{if(e.oldVersion<1)r.result.createObjectStore('items',{keyPath:'id'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
export async function all(){const d=await open();return new Promise<Item[]>((ok,ko)=>{const r=d.transaction('items').objectStore('items').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)})}
export async function write(put:Item[],del:string[]=[]){const d=await open();return new Promise<void>((ok,ko)=>{const t=d.transaction('items','readwrite'),s=t.objectStore('items');put.forEach(i=>s.put(i));del.forEach(i=>s.delete(i));t.oncomplete=()=>ok();t.onabort=()=>ko(t.error)})}
