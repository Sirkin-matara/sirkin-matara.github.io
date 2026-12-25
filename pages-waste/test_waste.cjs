const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=process.argv[2]||path.join(__dirname,'..','dist'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const containers={};
const get=id=>containers[id]??=({value:'',textContent:'',style:{},innerHTML:'',dataset:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){},querySelectorAll(){return[]},setAttribute(){}});
for(const id of ['apartmentData','inventoryCorrections'])get(id).textContent=html.match(new RegExp('id="'+id+'">([\\s\\S]*?)</script>'))[1];
const context=vm.createContext({window:{},document:{getElementById:get,querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:()=>null},console});
for(const f of ['architecture/data.js','architecture/ui.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),context);
vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1].replace('initAnalysis();\nattach();',''),context);
const result=vm.runInContext(`
(()=>{
 const check=(yes,msg)=>{if(!yes)throw Error(msg)};
 const ranks=JSON.stringify(ANALYSIS.units);
 const high=new Set(['A-4','A-94',...Array.from({length:14},(_,i)=>'A-'+(10+6*i)),...Array.from({length:10},(_,i)=>'A-'+(99+5*i))]);
 const medium=new Set(['B-4','B-5','C-1','D-1',...Array.from({length:6},(_,i)=>['B-'+(9+5*i),'B-'+(10+5*i),'C-'+(5+4*i),'D-'+(5+4*i)]).flat()]);
 const counts={};let tested=0;
 for(const mode of ['original','corrected']){
  state.dataset=mode;const rows=mode==='original'?ORIGINAL_DATA:CORRECTED_DATA;
  check(rows.length===253,'inventory count');
  check(Object.keys(WASTE_EXPOSURE_V13).length===253,'mapping count');
  const tally={};
  for(const d of rows){
   const a=analysisFor(d),w=wasteExposureFor(d,a);
   check(w&&w.page===a.standalone_page,d.key+' plan join '+mode);
   check((w.level==='high')===high.has(d.key),d.key+' high');
   check((w.level==='medium')===medium.has(d.key),d.key+' medium');
   check(w.above===rows.filter(x=>x.building===d.building&&x.floor>d.floor).length,d.key+' count above');
   check(wasteExposureFor({...d,floor:d.floor+1})===null,d.key+' wrong floor');
   check(wasteExposureFor({...d,building:d.building==='A'?'B':'A'})===null,d.key+' wrong building');
   check(wasteExposureFor({...d,number:d.number+1})===null,d.key+' wrong number');
   const h=wasteExposureHTML(d,a);
   check(h.includes('data-waste-key="'+d.key+'"')&&h.includes('<summary>')&&h.includes(esc(w.reason)),d.key+' missing panel');
   check(!h.includes('מה לבדוק ונתונים נוספים')&&!h.includes('undefined'),d.key+' invalid panel');
   check(Boolean(wasteRiskBadge(d,a))===(['high','medium'].includes(w.level)),d.key+' badge');
   tally[d.market+':'+w.level]=(tally[d.market+':'+w.level]||0)+1;tested++;
  }
  check(tally['target:high']===14&&tally['target:medium']===26&&tally['target:watch']===26&&tally['target:neutral']===136,'target tally');
  check(tally['free:high']===12&&tally['free:medium']===2&&tally['free:review']===10&&tally['free:neutral']===27,'free tally');
  const d=rows.find(x=>x.key==='A-40');check(wasteExposureFor(d).above===113,'A40 count');WASTE_DETAIL_OPEN.add(d.key);check(wasteExposureHTML(d,analysisFor(d)).includes(' open>'),'open state');
  WASTE_DETAIL_OPEN.delete(d.key);check(wasteExposureFor(rows.find(x=>x.key==='B-34')).above===3,'B34 count');
  counts[mode]=tally;
 }
 check(JSON.stringify(ANALYSIS.units)===ranks,'analysis changed');
 return {tested,counts,passed:true};
})()`,context);
console.log(JSON.stringify(result,null,2));
