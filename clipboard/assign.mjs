function sequenceNumber(name){const matches=String(name||'').match(/\d+/g);return matches?.length?Number(matches.at(-1)):Number.POSITIVE_INFINITY}

export function orderDevices(devices){
 const collator=new Intl.Collator('zh-CN',{numeric:true,sensitivity:'base'});
 return [...devices].map((device,index)=>({device,index,number:sequenceNumber(device.name)})).sort((a,b)=>a.number-b.number||collator.compare(a.device.name,b.device.name)||a.index-b.index).map(row=>row.device);
}

export function shuffled(values,random=Math.random){
 const copy=[...values];
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.max(0,Math.min(.999999999,Number(random()))) * (i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy;
}

export const MAOYAN_STAGGER_DELAY_MS=1800;

export function staggerPeopleItems(items,deviceIndex=0){
 if(!Array.isArray(items)||items.length<4||items.length%2!==0)return Array.isArray(items)?[...items]:[];
 const pairCount=items.length/2;
 const shift=((Math.trunc(Number(deviceIndex)||0)%pairCount)+pairCount)%pairCount;
 if(shift===0)return [...items];
 const rotated=[];
 for(let i=0;i<pairCount;i++){
  const idx=((i+shift)%pairCount)*2;
  rotated.push(items[idx],items[idx+1]);
 }
 return rotated;
}

export function assignSegments(devices,segmentIds,{mode='different',sameId='',random=Math.random}={}){
 const ordered=orderDevices(devices),ids=[...segmentIds];
 if(mode==='same'){const chosen=ids.includes(sameId)?sameId:ids[0]||'';return ordered.map(device=>({deviceId:device.id,segmentId:chosen}))}
 const randomized=shuffled(ids,random);
 return ordered.map((device,index)=>({deviceId:device.id,segmentId:randomized[index]||''}));
}
