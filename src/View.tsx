import {useEffect,useMemo,useRef,useState} from 'react';
import * as pdfjs from 'pdfjs-dist';
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type {Item} from './db';
pdfjs.GlobalWorkerOptions.workerSrc=worker;
function Pdf({blob}:{blob:Blob}){const box=useRef<HTMLDivElement>(null);
useEffect(()=>{let off=false;(async()=>{const doc=await pdfjs.getDocument({data:await blob.arrayBuffer(),isEvalSupported:false}).promise;
box.current!.innerHTML='';for(let n=1;n<=doc.numPages&&!off;n++){const p=await doc.getPage(n),v=p.getViewport({scale:1.5}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;box.current!.append(c);await p.render({canvasContext:c.getContext('2d')!,viewport:v}).promise}})().catch(()=>{if(box.current)box.current.textContent='PDF illisible.'});return()=>{off=true}},[blob]);
return <div className="pdf" ref={box}/>}
export default function View({item,go,close,remove}:{item:Item;go:(d:number)=>void;close:()=>void;remove:()=>void}){
const url=useMemo(()=>URL.createObjectURL(item.blob!),[item]);useEffect(()=>()=>URL.revokeObjectURL(url),[url]);
const [info,setInfo]=useState(false),y=useRef(0);
return <div className="view"><div className="bar"><button onClick={close}>Retour</button><button onClick={()=>go(-1)} aria-label="Précédent">‹</button><button onClick={()=>go(1)} aria-label="Suivant">›</button><button onClick={remove}>Supprimer</button></div>
<div className="stage" onTouchStart={e=>y.current=e.touches[0].clientY} onTouchEnd={e=>{const d=e.changedTouches[0].clientY-y.current;if(item.type==='photo'&&Math.abs(d)>60)setInfo(d<0)}}>
{item.type==='photo'?<img src={url} alt={item.name}/>:<Pdf blob={item.blob!}/>}</div>
{info&&<aside><h2>{item.name}</h2><p>{item.desc}</p><p>{item.tags}</p><p>{new Date(item.date).toLocaleString('fr')}</p></aside>}</div>}
