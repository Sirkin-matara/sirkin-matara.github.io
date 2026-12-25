/* Browser-only QA harness. Drives copied, byte-identical site documents in same-origin frames.
   Test mutations affect ONLY temporary localhost storage values (restored in finally). */
'use strict';
const q=(sel,doc=document)=>doc.querySelector(sel),all=(sel,doc=document)=>Array.from(doc.querySelectorAll(sel));
const frame=q('#testframe'),rows=q('#rows'),progress=q('#progress'),summary=q('#summary'),out=q('#evidence');
const checks=[],failures=[],counts={inventoryRows:0,typeRows:0,typeCards:0,assetHashes:0,simulationCases:0};
const engine=navigator.userAgent;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const assert=(v,msg)=>{if(!v)throw Error(msg)};
const eq=(a,b,msg)=>assert(JSON.stringify(a)===JSON.stringify(b),msg+' | got '+JSON.stringify(a)+' expected '+JSON.stringify(b));
const wait=async(fn,msg,timeout=6000)=>{const end=performance.now()+timeout;do{if(fn())return;await sleep(25)}while(performance.now()<end);throw Error(msg)};
const clean=s=>(s||'').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim();
const price=n=>'₪'+Math.round(n).toLocaleString('en-US');
const number=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const roundScore=n=>n==null?'—':Number(n).toFixed(1);
const keys=['sirkin2255.favorites.v1'];
let expected,doc,win,currentTag,initialStorage;
const errors=[];
function record(name,status,detail=''){
 const item={name,status,detail};checks.push(item);if(status==='FAIL')failures.push(item);
 const tr=document.createElement('tr');for(const [i,t] of [name,status,typeof detail==='string'?detail:JSON.stringify(detail)].entries()){const td=document.createElement('td');td.textContent=t;if(i===1)td.className=status==='PASS'?'ok tag':'bad tag';tr.append(td)}rows.append(tr);
 progress.textContent=checks.length+' checks completed · '+failures.length+' failures';
}
async function test(name,fn){try{const r=await fn();record(name,'PASS',r||'')}catch(e){record(name,'FAIL',String(e.message||e));}}
function get(sel){const el=q(sel,doc);assert(el,'Missing '+sel);return el}
function click(sel){const el=get(sel);assert(!el.disabled,'Disabled '+sel);el.click();return el}
function field(id,value,event='input'){const e=get('#'+id);e.value=String(value);e.dispatchEvent(new win.Event(event,{bubbles:true}));return e}
const tab=name=>click('[data-tab="'+name+'"]');
const dataset=mode=>click('[data-dataset="'+mode+'"]');
const isVisible=el=>!el.hidden&&el.getClientRects().length>0&&win.getComputedStyle(el).visibility!=='hidden';
const texts=sel=>all(sel,doc).map(e=>clean(e.textContent));
const favorites=()=>all('[data-favorite-row]',doc).map(e=>e.dataset.favoriteRow);
async function fav(order){tab('favorites');await wait(()=>JSON.stringify(favorites())===JSON.stringify(order),'Favorites order = '+JSON.stringify(favorites())+' expected '+JSON.stringify(order));}
async function go(tag,target=frame){
 assert(tag==='candidate','Only actual v13 is supported');
 await new Promise((res,rej)=>{const timer=setTimeout(()=>rej(Error('frame load timeout '+tag)),18000);target.onload=()=>{clearTimeout(timer);res()};target.src='/index.html?e2e='+Date.now()});
 await sleep(80);
 if(target===frame){doc=frame.contentDocument;win=frame.contentWindow;currentTag=tag;
  assert(q('#kTarget',doc)?.textContent.trim()==='202','Unexpected target count');
  assert(q('#kAll',doc)?.textContent.trim()==='253','Unexpected inventory count');
  win.addEventListener('error',e=>errors.push({tag,error:e.message||'error'}));
  win.addEventListener('unhandledrejection',e=>errors.push({tag,error:String(e.reason)}));
 }
}
function choose(key){const [b,n]=key.split('-');tab('inventory');click('#resetFilters');field('building',b);field('apartmentNumber',n);const e=get('[data-unit="'+key+'"]');assert(e.open,'exact unit not opened '+key);return e}
function simulatedPrice(){return Number(clean(get('#priceOut').textContent).replace(/[^\d.]/g,''))}
async function hashAssets(){
 let jobs=[];for(const [tag,x] of Object.entries(expected))for(const [rel,meta] of Object.entries(x.catalog))jobs.push({tag,rel,meta});
 const problems=[];let cursor=0;await Promise.all(Array.from({length:6},async()=>{while(cursor<jobs.length){const {tag,rel,meta}=jobs[cursor++];try{
  const r=await fetch('/'+rel,{cache:'no-store'});assert(r.ok,'HTTP '+r.status);let b=await r.arrayBuffer();
  const sha=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a))).map(x=>x.toString(16).padStart(2,'0')).join('');
  assert(b.byteLength===meta.bytes,'size mismatch');assert(await sha(b)===meta.sha256,'hash mismatch');counts.assetHashes++;
 }catch(e){problems.push(tag+'/'+rel+': '+e.message)}}}));
 assert(!problems.length,problems.slice(0,10).join('; '));return {verifiedDeclaredAssets:counts.assetHashes,exactCompleteResponses:counts.assetHashes};
}
async function verifyInventory(tag,mode){
 tab('inventory');click('#resetFilters');field('marketScope','all');dataset(mode);
 const source=expected[tag][mode],byKey=new Map(source.map(d=>[d.key,d])),els=all('[data-unit]',doc);
 eq(els.length,253,tag+' '+mode+' unit count');eq(new Set(els.map(el=>el.dataset.unit)).size,253,'duplicate unit');
 for(const el of els){const key=el.dataset.unit,d=byKey.get(key);assert(d,'unexpected '+key);
  eq(el.closest('[data-room-group]').dataset.roomGroup,d.building+'-'+d.rooms,key+' room group');
  eq(clean(q('.inventory-unit-floor',el).textContent),'קומה '+d.floor,key+' floor');
  assert(clean(q('.inventory-unit-id',el).textContent).startsWith('דירה '+d.number+' · טיפוס '+expected[tag].units[key].type),key+' type / number');
  assert(clean(q('.inventory-unit-area',el).textContent).startsWith(number(d.area)),key+' area');
  eq(clean(q('.inventory-unit-price',el).textContent),d.market==='target'?(d.price==null?'לא אומת':price(d.price)):'מחיר לא אומת',key+' price');
  eq(Boolean(q('[data-sim]',el)),d.market==='target',key+' target only simulation');
  counts.inventoryRows++;
 }
 for(const g of all('[data-room-group]',doc)){const a=all('[data-unit]',g).map(e=>byKey.get(e.dataset.unit).floor);assert(a.every((x,i)=>i===0||x>=a[i-1]),'floor asc '+g.dataset.roomGroup)}
 field('marketScope','target');eq(all('[data-unit]',doc).length,202,'target inventory count');assert(all('[data-unit]',doc).every(el=>byKey.get(el.dataset.unit).market==='target'),'free row shown in target');
 return '253 exact identity/room/floor/type/area/price records + target-only filter; floor ascending';
}
async function verifyTypes(tag){
 tab('types');click('#resetTypes');const x=expected[tag],cards=all('[data-type-card]',doc);
 eq(cards.length,Object.keys(x.types).length,'type card count');
 let matched=0;
 for(const card of cards){const k=card.dataset.typeCard,t=x.types[k];assert(t,'unknown type '+k);q('summary',card).click();await wait(()=>q('.demo-type-table',card),'type detail '+k);
  const rr=all('.demo-type-table tbody tr',card);eq(rr.length,t.keys.length,k+' type unit count');
  for(const row of rr){const btn=q('[data-analysis-unit]',row),key=btn.dataset.analysisUnit,a=x.units[key],cells=all('td',row);assert(t.keys.includes(key)&&a.type_key===k,key+' type membership');
   eq(clean(cells[1].textContent),String(a.floor),key+' type floor');eq(clean(cells[2].textContent),a.market==='target'?'מחיר מטרה':'שוק חופשי',key+' market');
   eq(clean(cells[3].textContent),roundScore(a.score),key+' score');eq(clean(cells[4].textContent),a.rank_rooms==null?'—':a.rank_rooms+' / '+x.room_counts[a.rooms],key+' rank');
   eq(clean(cells[5].textContent),roundScore(a.physical_score_100),key+' physical score');matched++;counts.typeRows++;
  }
  const img=q('img',card);assert(img&&img.getAttribute('src')===t.photo.thumb,k+' representative asset');counts.typeCards++;q('summary',card).click();
 }
 eq(matched,253,'all type members');field('typeMarket','target');const targetCount=all('[data-type-card]',doc).length;assert(targetCount>0&&targetCount<=cards.length,'target type filter');
 const testType=x.units['B-29'].type_key;click('#resetTypes');field('typeSearch',testType);eq(all('[data-type-card]',doc).length,1,'type search');const c=get('[data-type-card="'+testType+'"]');if(!c.open)q('summary',c).click();await wait(()=>q('[data-analysis-unit="B-29"]',c),'B-29 type detail');
 return {types:cards.length,unitRows:matched,targetTypes:targetCount};
}
async function checkMobile(){
 await go('candidate');dataset('corrected');for(const key of ['B-29','B-24','C-5']){choose(key);click('[data-unit="'+key+'"] [data-compare="'+key+'"]')}
 choose('B-29');click('[data-unit="B-29"] [data-sim="B-29"]');
 assert(get('#favoriteCount').textContent!=='0','need populated favorites for responsive test');
 tab('types');field('typeSearch','B-I');const card=get('[data-type-card="B-I"]');q('summary',card).click();await wait(()=>q('.demo-type-table',card),'mobile test needs expanded type');
 for(const w of [390,360,768,1366]){frame.style.width=w+'px';frame.style.height=(w<=390?844:900)+'px';await sleep(100);
  for(const name of ['inventory','simulation','compare','favorites','types']){tab(name);await sleep(30);
   assert(win.innerWidth===w,'iframe wrong width '+win.innerWidth);
   const width=doc.documentElement.scrollWidth;
   assert(width<=win.innerWidth+2, 'horizontal overflow '+name+' '+w+': '+width);
   assert(isVisible(get('[data-tab="'+name+'"]')),'missing tab '+name+' '+w);
  }
 }
 frame.style.width='1366px';return '5 populated tabs at 360, 390, 768 and 1366 CSS pixels; no document-wide overflow';
}
function independentModel(d,inputs){
 const {price:p,equity,extras,rate,years,indexRate,sign,delivery,mode}=inputs;
 const old=['2025-09-01','2025-10-15','2026-03-15','2026-09-01','2027-02-15','2027-08-01','2028-01-15','2028-07-01','2028-12-15','2029-05-28'].map(s=>Date.parse(s+'T00:00:00Z'));
 const ds=86400000,start=Date.parse(sign+'T00:00:00Z'),end=Date.parse(delivery+'T00:00:00Z'),days=Math.round((end-start)/ds);
 const weights=mode==='equal'?Array(10).fill(10):[7,13,10,10,10,10,10,10,10,10];
 let left=p,oldOffset=-1,cum=0,index=0,principal=0;
 for(let i=0;i<10;i++){let off=i===9?days:Math.min(days-(9-i),Math.max(oldOffset+1,Math.round((old[i]-old[0])/(old[9]-old[0])*days)));oldOffset=off;
  const pp=i===9?left:Math.min(left,Math.round(p*weights[i]/100));left-=pp;principal+=pp;
  const eligible=Math.max(0,Math.min(weights[i],cum+weights[i]-20))/weights[i];
  index+=Math.round(pp*eligible/2*((1+indexRate/100)**(off/365.25)-1));cum+=weights[i];
 }
 const cash=Math.min(p,Math.max(0,equity-index-extras)),loan=p-cash,r=rate/1200,n=years*12,monthly=loan===0?0:(r===0?loan/n:loan*r/(1-(1+r)**(-n)));
 return {index,principal,cash,loan,monthly,total:p+index+extras};
}
async function simulation(){
 await go('candidate');dataset('corrected');const d=expected.candidate.corrected.find(x=>x.key==='B-6');choose(d.key);click('[data-unit="'+d.key+'"] [data-sim="'+d.key+'"]');assert(get('#simTitle').textContent.includes('דירה 6'),'wrong simulation unit');
 function run(input){for(const [id,v] of Object.entries({equity:input.equity,extras:input.extras,rate:input.rate,years:input.years,indexRate:input.indexRate,signDate:input.sign,deliveryDate:input.delivery,scheduleMode:input.mode,manualPrice:''}))field(id,v);
  eq(simulatedPrice(),input.price,'simulation price');
  const m=independentModel(d,input);
  for(const [id,n] of Object.entries({indexOut:m.index,cashPurchase:m.cash,loanOut:m.loan,monthlyOut:m.monthly,totalCost:m.total}))eq(clean(get('#'+id).textContent),price(n),id+' financial calculation');
  eq(all('#paymentRows tr',doc).length,10,'10 payments');eq(clean(get('#paymentTotals td:nth-child(2)').textContent),'100%','schedule percent');
  return m;
 }
 const base={price:d.price,equity:358467,extras:127000,rate:5.2,years:30,indexRate:3.7,sign:'2027-06-01',delivery:'2030-05-28',mode:'original'};
 const m=run(base);run({...base,indexRate:0,rate:0});run({...base,equity:900000,mode:'equal',indexRate:5.2,years:20});
 field('deliveryDate','2027-01-01');assert(isVisible(get('#scheduleError')),'invalid date error not shown');
 field('deliveryDate',base.delivery);assert(!isVisible(get('#scheduleError')),'valid date still error');
 field('manualPrice','1700000');eq(simulatedPrice(),1700000,'manual price');
 dataset('original');eq(get('#manualPrice').value,'','manual price reset by dataset');eq(simulatedPrice(),expected.candidate.original.find(x=>x.key===d.key).price,'selected unit original price');
 dataset('corrected');eq(simulatedPrice(),d.price,'selected unit corrected price');
 click('#resetSim');eq(get('#indexRate').value,'3.7','default index');field('loanCap','1');assert(get('#fundingAlert').textContent.includes('פער מימון'),'loan cap alert');
 return {apartment:d.key,referenceExample:m,scenarios:3,invalidDate:true,manualPriceReset:true};
}
async function compare(){
 await go('candidate');dataset('corrected');
 const ids=['B-29','B-24','C-5'];for(const id of ids){choose(id);click('[data-unit="'+id+'"] [data-compare="'+id+'"]')}
 const e=choose('A-3');assert(q('[data-compare="A-3"]',e).disabled,'comparison max 3 not enforced');
 tab('compare');eq(all('.cmp-title',doc).length,3,'3 comparison columns');eq(all('#compareBox [data-analysis-plan]',doc).length,3,'3 plan controls');
 const correctedText=get('#compareBox').textContent;dataset('original');const originalText=get('#compareBox').textContent;assert(originalText!==correctedText,'comparison source label did not change');eq(all('.cmp-title',doc).length,3,'comparison selection lost after dataset switch');
 click('#compareBox [data-compare="B-24"]');eq(all('.cmp-title',doc).length,2,'remove one comparison');click('#clearCompare');assert(get('#compareBox').textContent.includes('לא נבחרו'),'clear compare failed');
 return '3 apartment cap, independent plans, source toggle, remove and clear';
}
async function planControls(){
 await go('candidate');dataset('corrected');choose('B-29');const unit=get('[data-unit="B-29"]');
 await wait(()=>q('[data-analysis-placeholder] .demo-score',unit),'analysis not loaded');
 const x=expected.candidate.units['B-29'];assert(clean(q('.demo-score strong',unit).textContent).startsWith(roundScore(x.score)),'unit score mismatch');
 for(const name of ['interior','environment','score']){q('.demo-actions [data-analysis-tab="'+name+'"]',unit).click();assert(isVisible(q('[data-analysis-pane="'+name+'"]',unit)),name+' pane not visible')}
 q('[data-analysis-plan]',unit).click();const dialog=get('#analysisPlanDialog');assert(dialog.open,'plan dialog not open');
 const img=get('#analysisZoomImage');await wait(()=>img.complete&&img.naturalWidth>0,'plan image load');await sleep(100);
 const before=img.getBoundingClientRect().width;click('#analysisZoomIn');assert(img.getBoundingClientRect().width>before,'zoom in no effect');click('#analysisZoomFit');assert(Math.abs(img.getBoundingClientRect().width-before)<3,'zoom fit wrong');click('#analysisPlanClose');assert(!dialog.open,'plan dialog did not close');
 q('[data-analysis-type]',unit).click();await wait(()=>q('[data-analysis-unit="B-29"]',doc),'B-29 type context');click('[data-analysis-unit="B-29"]');eq(get('#building').value,'B','type→unit building');eq(get('#apartmentNumber').value,'29','type→unit number');
 return 'unit score, interior/environment/score tabs, load/zoom/fit/close plan, type-to-unit navigation';
}
async function filterAndRank(){
 await go('candidate');tab('inventory');click('#resetFilters');field('building','B');field('rooms',3);
 const rows=all('[data-unit]',doc),truth=expected.candidate.original.filter(d=>d.market==='target'&&d.building==='B'&&d.rooms===3);eq(rows.length,truth.length,'filtered inventory count');
 field('sort','floor-desc');const floors=all('[data-unit]',doc).map(e=>expected.candidate.original.find(d=>d.key===e.dataset.unit).floor);assert(floors.every((v,i)=>i===0||v<=floors[i-1]),'descending sort');
 field('rank',159);const exp=Math.max(0,truth.length-158)+'–'+Math.min(truth.length,202-158);assert(get('#rankResult').textContent.includes(exp),'queue range at 159');
 field('rank',203);assert(get('#rankResult').textContent.includes('1 ל-202'),'invalid rank not rejected');
 field('budget',1);eq(all('[data-unit]',doc).length,0,'budget filter none');assert(get('#inventoryGroups').textContent.includes('אין דירות'),'empty result');
 click('#resetFilters');eq(all('[data-unit]',doc).length,202,'reset filters target');return {matchingApartments:truth.length,queuePosition:159,remainingRange:exp};
}

// The raw historical site has v1 favorites only. Release-layer v2 migration,
// simultaneous writes, dormant identity and cross-release rollback are NOT claimed.
async function favoriteWorkflow(){
 await go('candidate');tab('inventory');
 for(const key of ['B-29','A-3','C-5']) {
  const e=choose(key);q('[data-favorite="'+key+'"]',e.closest('.inventory-unit-shell')).click();
 }
 await fav(['B-29','A-3','C-5']);
 click('[data-favorite-move="C-5"][data-offset="-1"]');await fav(['B-29','C-5','A-3']);
 field('favoriteRank-A-3',1,'change');await fav(['A-3','B-29','C-5']);
 await go('candidate');await fav(['A-3','B-29','C-5']);
 dataset('corrected');await fav(['A-3','B-29','C-5']);
 choose('B-6');click('[data-unit="B-6"] [data-sim="B-6"]');click('#simFavorite');
 await fav(['A-3','B-29','C-5','B-6']);
 const corrected=expected.candidate.corrected.find(x=>x.key==='B-6');
 const original=expected.candidate.original.find(x=>x.key==='B-6');
 assert(corrected.price!==original.price && corrected.rooms!==original.rooms,'test unit lacks changes');
 click('[data-favorite-row="B-6"] [data-sim="B-6"]');eq(simulatedPrice(),corrected.price,'selected corrected');
 dataset('original');eq(simulatedPrice(),original.price,'selected original');
 assert(get('#simTitle').textContent.includes('דירה 6'),'lost selected unit');
 await fav(['A-3','B-29','C-5','B-6']);
 click('[data-favorite-remove="B-6"]');await fav(['A-3','B-29','C-5']);
 dataset('corrected');await fav(['A-3','B-29','C-5']);
 return 'Add, reorder, reload, toggle dataset, selected unit and changed price, remove';
}
async function exactFilterSwitch(){
 await go('candidate');dataset('original');choose('B-6');field('rooms',3);
 const before=get('[data-unit="B-6"]');assert(before.open,'unit was not expanded');
 dataset('corrected');eq(get('#rooms').value,'4','room filter not adapted');
 eq(get('#apartmentNumber').value,'6','apartment filter lost');
 assert(get('[data-unit="B-6"]').open,'unit not retained');
 dataset('original');eq(get('#rooms').value,'3','room filter not reverted');
 assert(get('[data-unit="B-6"]').open,'unit not retained on return');
 return 'B-6 remains open, room group changes 3→4→3';
}
async function storageError(){
 localStorage.setItem(keys[0],'broken');await go('candidate');tab('favorites');
 assert(get('#favoriteStatus').classList.contains('warning'),'storage warning missing');
 eq(localStorage.getItem(keys[0]),'broken','corrupt item overwritten on load');
 localStorage.setItem(keys[0],JSON.stringify(['A-3','B-29','C-5']));
 await go('candidate');await fav(['A-3','B-29','C-5']);
 return 'Invalid storage produces warning; valid list reloads';
}
async function allSimulations(){
 await go('candidate');
 for(const mode of ['original','corrected']){
  dataset(mode);
  for(const d of expected.candidate[mode].filter(x=>x.market==='target')){
   tab('inventory');field('building',d.building);field('apartmentNumber',d.number);
   click('[data-unit="'+d.key+'"] [data-sim="'+d.key+'"]');
   assert(get('#simTitle').textContent.includes('דירה '+d.number)&&get('#simTitle').textContent.includes('בניין '+d.building),d.key+' wrong simulation identity');
   eq(simulatedPrice(),d.price,d.key+' price '+mode);
   const m=independentModel(d,{price:d.price,equity:358467,extras:127000,rate:5.2,years:30,indexRate:3.7,sign:'2027-06-01',delivery:'2030-05-28',mode:'original'});
   for(const [id,n] of Object.entries({indexOut:m.index,cashPurchase:m.cash,loanOut:m.loan,monthlyOut:m.monthly,totalCost:m.total}))eq(clean(get('#'+id).textContent),price(n),d.key+' '+id+' '+mode);
   eq(all('#paymentRows tr',doc).length,10,d.key+' payment count');counts.simulationCases++;
  }
 }
 eq(counts.simulationCases,404,'simulation coverage');
 return '404 independent financial calculations across 202 target units and both datasets';
}
q('#run').addEventListener('click',async()=>{
 q('#run').disabled=true;checks.length=failures.length=errors.length=0;for(const k of Object.keys(counts))counts[k]=0;
 rows.innerHTML='';out.textContent='';summary.textContent='Running';
 initialStorage=Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]));
 try{
  const r=await fetch('expected.json',{cache:'no-store'});assert(r.ok,'No expected data');expected=await r.json();
  keys.forEach(k=>localStorage.removeItem(k));
  await test('actual-v13-load',async()=>{await go('candidate');return '202 target, 253 total'});
  await test('inventory-original',()=>verifyInventory('candidate','original'));
  await test('inventory-corrected',()=>verifyInventory('candidate','corrected'));
  await test('type-panels-exact-ranks',()=>verifyTypes('candidate'));
  await test('favorites-persistence-and-order',favoriteWorkflow);
  await test('selected-apartment-room-filter-switch',exactFilterSwitch);
  await test('storage-error-recovery',storageError);
  await test('inventory-filters-and-queue',filterAndRank);
  await test('financial-simulation-scenarios',simulation);
  await test('all-eligible-simulations',allSimulations);
  await test('comparison-workflow',compare);
  await test('architecture-plan-viewer',planControls);
  await test('mobile-desktop',checkMobile);
  await test('asset-loading',hashAssets);
  await test('browser-runtime-errors',async()=>{assert(!errors.length,JSON.stringify(errors));return 'No observed frame runtime errors'});
 }catch(e){record('harness-fatal','FAIL',e.message)}
 finally{
  frame.src='about:blank';await sleep(60);
  for(const [k,v] of Object.entries(initialStorage)){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}
  const passed=failures.length===0&&checks.length===15&&counts.inventoryRows===506&&counts.typeRows===253&&counts.typeCards===55&&counts.assetHashes===114&&counts.simulationCases===404;
  const evidence={scope:'actual v13 reconstructed base site, not release layer',engine:'chromium',browser_version:engine,passed,checks,counts,remote_published:false};
  out.textContent=JSON.stringify(evidence);summary.textContent=passed?'PASS':'FAIL';
  progress.textContent=passed?'COMPLETE — PASS':'COMPLETE — FAIL';q('#run').disabled=false;
 }
});
