const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const path=require('path');const root=process.argv[2]||path.join(__dirname,'..','dist');const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const nodes={};
const get=id=>nodes[id]??=({value:'',textContent:'',style:{},innerHTML:'',dataset:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){},querySelectorAll(){return[]},setAttribute(){}});
for(const id of ['apartmentData','inventoryCorrections'])get(id).textContent=html.match(new RegExp('id="'+id+'">([\\s\\S]*?)</script>'))[1];
const ctx=vm.createContext({window:{},document:{getElementById:get,querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:()=>null},console});
const scripts=['architecture/data.js','architecture/label-dictionary.js','architecture/ui.js','architecture/labels.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')); scripts.push(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
console.log('scripts',scripts.length);
for(const s of scripts)vm.runInContext(s.replace('initAnalysis();\ninitLabels();\nattach();',''),ctx);
const test="() => {\n     const assert=(cond,msg)=>{if(!cond)throw Error(msg)};\n     const counts={},filterCounts={},keys=new Set(),records={};\n     const snapshot=JSON.stringify(ANALYSIS.units),orig=JSON.stringify(ORIGINAL_DATA),corr=JSON.stringify(CORRECTED_DATA);\n     for(const mode of ['original','corrected']){\n       state.dataset=mode;\n       const rows=mode==='original'?ORIGINAL_DATA:CORRECTED_DATA;\n       const tally={all:{},target:{},free:{}};\n       const add=(o,k)=>o[k]=(o[k]||0)+1;\n       for(const d of rows){\n         const a=analysisFor(d),w=wasteExposureFor(d,a),ls=badgeData(d);assert(a&&w,d.key+' join');\n         assert(ls.length>=12,d.key+' insufficient labels');\n         assert(new Set(ls.map(l=>l.id)).size===ls.length,d.key+' duplicate');\n         assert(ls.every(l=>l.detail&&l.label&&!l.label.includes('undefined')&&!l.detail.includes('undefined')&&LABEL_TONE[l.tone]),d.key+' invalid label');\n         assert(ls.find(l=>l.id==='rank')&&ls.find(l=>l.id==='waste')&&ls.find(l=>l.id==='view'),d.key+' missing');\n         assert(badgeData({...d,floor:d.floor+1})[0].id==='unverified',d.key+' wrong floor');\n         assert(badgeData({...d,number:d.number+1})[0].id==='unverified',d.key+' wrong number');\n         assert(badgeData({...d,building:d.building==='A'?'B':'A'})[0].id==='unverified',d.key+' wrong building');\n         assert(!matchesLabels({...d,floor:d.floor+1},['air2']),d.key+' missing positive filter');\n         assert(ls.find(l=>l.id==='waste').label==='אשפה: '+w.label,d.key+' waste mismatch');\n         assert(ls.find(l=>l.id==='winter').label==='חורף: '+hoursText(a.environment.winter_open),d.key+' winter');\n         assert(ls.find(l=>l.id==='air').label===(a.environment.air_count===1?'כיוון אוויר אחד':a.environment.air_count+' כיווני אוויר'),d.key+' air');\n         assert(ls.some(l=>l.id==='rooms')===(d.rooms!==a.rooms),d.key+' room mismatch');\n         assert(ls.some(l=>l.id==='area')===(Math.abs(a.delta_area)>2),d.key+' area mismatch');\n         assert(ls.some(l=>l.id==='balcony_gap')===(Math.abs(a.delta_balcony)>3),d.key+' balcony mismatch');\n         assert(ls.some(l=>l.id==='market')===a.market_mismatch,d.key+' market mismatch');\n         assert(labelsCompact(d).match(/data-badge-id=/g).length<=4,d.key+' summary too many');\n         for(const l of ls){const k=l.id+':'+l.tone;add(tally.all,k);add(tally[d.market],k)}\n         keys.add(a.type_key);\n         if(mode==='corrected')records[d.key]={floor:d.floor,type:a.type_key,market:a.market,score:a.score,rank:a.rank_rooms,labels:ls.map(l=>({id:l.id,tone:l.tone,label:l.label}))};\n       }\n       counts[mode]=tally;\n       filterCounts[mode]={};\n       for(const [k] of LABEL_CONFIG.filters){\n         filterCounts[mode][k]={all:rows.filter(d=>matchesLabels(d,[k])).length,target:rows.filter(d=>d.market==='target'&&matchesLabels(d,[k])).length};\n       }\n       assert(rows.length===253,'inventory missing')\n     }\n     assert(keys.size===55,'types missing');\n     assert(JSON.stringify(ANALYSIS.units)===snapshot,'ranking changed');\n     assert(JSON.stringify(ORIGINAL_DATA)===orig&&JSON.stringify(CORRECTED_DATA)===corr,'price/rows changed');\n     state.dataset='original';return {counts,filterCounts,types:keys.size,records};\n   }";
const result=vm.runInContext('('+test+')()',ctx);
assert.equal(result.counts.corrected.target['waste:danger'],14);
assert.equal(result.counts.corrected.free['waste:danger'],12);
assert.equal(result.counts.corrected.target['air:warning'],46);
assert.equal(result.filterCounts.corrected.winter5.target,98);
assert.equal(result.filterCounts.corrected.noView.target,161);
assert.equal(result.counts.original.all['rooms:warning'],46);
assert.ok(!result.counts.corrected.all['rooms:warning']);
const render=vm.runInContext(`(()=>{
 let output={};const original=JSON.stringify(ORIGINAL_DATA),corrected=JSON.stringify(CORRECTED_DATA);
 for(const mode of ['original','corrected']){
  state.dataset=mode;DATA=mode==='original'?ORIGINAL_DATA:CORRECTED_DATA;TARGET=DATA.filter(x=>x.market==='target');BY_KEY=new Map(TARGET.map(d=>[d.key,d]));
  for(const d of DATA){
   const a=analysisFor(d),unit=unitHTML(d),detail=analysisHTML(d,a);
   if(!unit.includes('data-badge-unit="'+d.key+'"')||!detail.includes('apt-label-full')||!detail.includes('data-waste-key="'+d.key+'"')||detail.includes('undefined'))throw Error(d.key+' render');
   if(d.market==='target'){
    state.favorites=[d.key];if(!favoriteRowHTML(d.key,0).includes('data-badge-unit="'+d.key+'"'))throw Error(d.key+' fav');
    if(!labelCompare(d).includes('data-badge-unit="'+d.key+'"'))throw Error(d.key+' cmp');
    const m=compute(d,defaults,false);if(!Number.isFinite(m.price)||m.price!==d.price||!Number.isFinite(m.monthly))throw Error(d.key+' finance');
   }
  }
  const f={marketScope:'all',rooms:'',building:'',budget:'',minFloor:'',apartmentNumber:'',sort:'floor-asc',labels:['air2','noView']};
  if(filterApartments(f).length!==DATA.filter(d=>matchesLabels(d,f.labels)).length)throw Error(mode+'filter intersection');
  output[mode]=DATA.length;
 }
 if(JSON.stringify(ORIGINAL_DATA)!==original||JSON.stringify(CORRECTED_DATA)!==corrected)throw Error('mutated prices');
 return output;
})()`,ctx);
console.log('render & finance',render);
assert.ok(html.includes("const FAVORITE_STORAGE_KEY='sirkin2255.favorites.v1'")); assert.ok(!html.includes('labels.preview.v1.favorites'));
console.log(JSON.stringify({filters:result.filterCounts,all:result.counts.corrected.all,target:result.counts.corrected.target,types:result.types},null,2));

console.log('LABELS_VM_PASS: 506 joins, 55 types, 404 finance calculations, exact filters and rendering');
