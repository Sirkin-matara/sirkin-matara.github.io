/* Sirkin labels: v11, no mutation of inputs, rankings, finance, or source files. */
const LABEL_CONFIG=window.SIRKIN_LABEL_DICTIONARY;
const LF=LABEL_CONFIG.thresholds;
const LABEL_GROUPS=['אור, אוויר וחזית','מרפסת ומזג אוויר','תכנון פנים ופרטיות','נתונים ואימות'];
const LABEL_TONE=LABEL_CONFIG.tone;
const LabelCache=new Map();
function badgeData(d){
 const a=analysisFor(d);
 if(!a)return [{id:'unverified',group:3,tone:'neutral',label:'ניתוח לא אומת',detail:'לא ניתן לאמת שיוך לדירה לפי בניין, מספר, קומה וטיפוס.',priority:110}];
 const cacheKey=state.dataset+'|'+d.key+'|'+d.rooms;if(LabelCache.has(cacheKey))return LabelCache.get(cacheKey);
 const t=ANALYSIS.types[a.type_key],e=a.environment||{},f=a.facade||{},w=wasteExposureFor(d,a),out=[];
 const add=(id,group,tone,label,detail,priority=0)=>out.push({id,group,tone,label,detail,priority});
 const finite=x=>typeof x==='number'&&Number.isFinite(x);
 const val=(v)=>finite(v)?num(v):'לא אומת';
 const clocks=x=>Array.isArray(x)&&x.length?x.map(y=>timeText(y[0])+'–'+timeText(y[1])).join(' / '):'לא נמצא טווח שמש ישירה';
 const vOk=finite(e.view_blocked_rays)&&finite(e.view_rays)&&e.view_rays>0&&e.view_blocked_rays>=0&&e.view_blocked_rays<=e.view_rays;
 const vFrac=vOk?e.view_blocked_rays/e.view_rays:null;
 const rank=a.market==='target'&&a.rank_rooms!=null;
 add('rank',3,'info',rank?'ציון '+scoreDisplay(a.score)+' · מקום '+a.rank_rooms+'/'+ANALYSIS.room_counts[a.rooms]:'ציון פיזי '+scoreDisplay(a.physical_score_100),
    (rank?'ציון משוקלל '+scoreDisplay(a.score)+' מתוך 100; '+rankText(a)+' לפי המלאי המתוקן בלבד.':'שוק חופשי: ציון פיזי '+scoreDisplay(a.physical_score_100)+' מתוך 100; ללא ציון כלכלי או דירוג מחיר מטרה.')+' הדירוג הקיים אינו משתנה בסינון או בהחלפת אקסל. דירה מדורגת אינה בהכרח זמינה.',0);
 if(finite(e.air_count)&&e.air_count>0){
  add('air',0,e.air_count===1?'warning':'success',e.air_count===1?'כיוון אוויר אחד':e.air_count+' כיווני אוויר',
   directionText(e)+'. '+e.air_count+' חשיפות גאומטריות מזוהות; לא מדידת זרימת אוויר. '+(f.recess||''),e.air_count===1?60:40);
 }else add('air',0,'neutral','כיווני אוויר לא אומתו','אין סיווג גאומטרי תקין.',70);
 const E={'confined':['warning','כלואה יחסית'],'limited':['warning','חשיפה מוגבלת'],'open':['success','פתוחה יחסית']};
 const enc=E[f.class]||['neutral','כליאה לא אומתה'];
 add('enclosure',0,enc[0],enc[1],(f.reason||'אין מידע מספיק.')+' הגדרה גאומטרית בלבד, לא דירה חסרת חלונות ולא בדיקת תקן.',f.class==='limited'?67:0);
 const front=FRONT_NAMES[f.primary_front],overall=FRONT_NAMES[f.front];
 add('front',0,front?'info':'neutral',front?'חזית סלון '+front:'חזית לא אומתה',
   'חזית ראשית: '+(DIRECTION_NAMES[e.facade]||'לא אומת')+' · '+(f.primary_dest||'לא אומת')+'. כלל החזיתות: '+(overall||'לא אומת')+'. לא סיווג מסחרי. '+(t.facade.future||''),15);
 if(vOk){
  const viewLabel=vFrac===0?'ללא חסימה מזוהה':(e.view_building?'מול בניין '+e.view_building:'חסימת חזית')+(finite(e.view_m)?' · כ־'+Math.round(e.view_m)+' מ׳':'');
  add('view',0,vFrac===0?'success':vFrac>=LF.view_high_ge_fraction?'danger':'warning',viewLabel,
   e.view_blocked_rays+' מתוך '+e.view_rays+' קרני בדיקה במודל חסומות'+(e.view_building?' מול בניין '+e.view_building:'')+(finite(e.view_m)?' במרחק גאומטרי משוער '+num(Math.round(e.view_m*10)/10)+' מ׳':'')+'. '+(vFrac===0?'לא זוהתה מסה חוסמת במודל הקיים בלבד.':'זהו אומדן הסתרה של הפתח הראשי, לא אחוז חסימת נוף אמיתי.')+' בנייה עתידית ונוף בפועל לא אומתו.',vFrac===0?45:vFrac>=LF.view_high_ge_fraction?98:83);
 }else add('view',0,'neutral','הסתרה לא אומתה','אין תוצאת קרני בדיקה תקינה.',70);
 if(finite(e.winter_open)){
  const tone=e.winter_open<LF.winter_sun_low_lt_hours?'danger':e.winter_open<LF.winter_sun_high_ge_hours?'warning':'success';
  add('winter',0,tone,'חורף: '+hoursText(e.winter_open),'שמש ישירה אפשרית בפתח הסלון ביום מייצג: '+hoursText(e.winter_open)+'. טווח שעות: '+clocks(e.winter_clock)+'. במודל אביב/סתיו: '+hoursText(e.equinox_open)+' ('+clocks(e.equinox_clock)+'). לא שעות אור בתוך הדירה ולא התחשבות מלאה בצל עצמי.',tone==='danger'?88:tone==='success'?54:33);
 }else add('winter',0,'neutral','שמש חורף לא אומתה','אין אומדן תקין.',70);
 if(finite(e.summer_pm)){
  add('summer',1,e.summer_pm>=LF.summer_pm_high_ge_hours?'warning':'info','קיץ אחה״צ: '+hoursText(e.summer_pm),
   'סה״כ שמש ישירה אפשרית בפתח הסלון בקיץ: '+hoursText(e.summer_open)+' ('+clocks(e.summer_clock)+'). אחר הצהריים: '+hoursText(e.summer_pm)+'. חשיפה ממושכת עשויה לדרוש הצללה; לא אומדן טמפרטורה או התחממות בפועל.',e.summer_pm>=LF.summer_pm_high_ge_hours?64:0);
 }else add('summer',1,'neutral','שמש קיץ לא אומתה','אין אומדן תקין.');
 const cover={
  repeat:['info','קירוי סביר · גשם צדדי אפשרי'],
  upper_slab:['info','קירוי סביר · היקף לא אומת'],
  roof:['warning','מרפסת גג חשופה'],
  upper_open:['warning','מרפסת חשופה לשמיים'],
  step:['warning','חשיפה חלקית · מדורגת'],
  garden:['neutral','שטח חוץ · קירוי לא אומת'],
  similar:['neutral','חפיפת קירוי לא אומתה'],
  change:['neutral','קירוי טעון אימות'],
  pergola:['neutral','פרגולה · אטימות לא אומתה']
 };
 const c=cover[e.cover_code]||['neutral','קירוי לא אומת'];
 add('cover',1,c[0],c[1],(e.cover_detail||'לא סופק מידע.')+'. אין מידע על אטימות, גשם משופע או מידת חדירת גשם בפועל.',c[0]==='warning'?72:0);
 if(['exposed','partial','low'].includes(e.wind_summer)&&['exposed','partial','low'].includes(e.wind_winter)){
  const high=e.wind_summer==='exposed'||e.wind_winter==='exposed';
  add('wind',1,high?'warning':'info',high?'חשיפה לרוח: '+(e.wind_summer==='exposed'&&e.wind_winter==='exposed'?'קיץ וחורף':e.wind_summer==='exposed'?'קיץ':'חורף'):'רוח: '+(e.wind_summer===e.wind_winter?WIND_NAMES[e.wind_summer]:'משתנה'),
   windText(e)+'. סיווג גאומטרי: לא מדידות מהירות, מערבולות, נוחות או גשם. רוח בקיץ עשויה להיות יתרון או מטרד.',high?40:0);
 }else add('wind',1,'neutral','רוח לא אומתה','חסר סיווג גאומטרי.');
 const specific=LABEL_CONFIG.types[a.type_key];
 // Explicit typed evidence; apply only when building/type/rooms/page mapping passed analysisFor.
 if(specific){
  const b=specific.balcony,i=specific.interior;
  add('balcony_shape',1,b.tone,b.label,'לפי טיפוס מייצג '+a.type_key+': '+t.analysis.balcony+' · '+t.analysis.variants+' שטח המרפסת במלאי הנבחר: '+num(d.balcony)+' מ״ר. מידות שימושיות/זכויות יש לאמת בתוכנית מכר.',b.tone==='warning'?49:0);
  add('interior',2,i.tone,i.label,'טיפוס '+a.type_key+' (ניתוח איכותני מייצג): '+i.fields.map(f=>t.analysis[f]).join(' · ')+'\n'+t.analysis.variants+'\nיתר נקודות הבדיקה: '+t.analysis.checks.join(' · ')+'.',i.tone==='warning'?38:0);
 }else add('interior',2,'neutral','תכנון פנים לא סווג','לא קיים מיפוי טיפוס מאומת.');
 const adjacent=typeof f.privacy==='string'&&/(מרפסת צמודה לשכנה|מחיצה מול דירת הגג השכנה)/.test(f.privacy);
 add('privacy',2,(vOk&&vFrac>0)||adjacent?'warning':'neutral',adjacent?'מרפסת שכנה · מחיצה לבדיקה':vOk&&vFrac>0?'פרטיות מול מבנה':'פרטיות לא הוכחה',
   (vOk?(vFrac>0?'בקומה זו קיימת מסה מול הפתח הראשי.':'בקומה זו לא נמצאה מסה מול הפתח במודל. '):'אין אומדן חסימה תקין.')+(adjacent?' '+f.privacy:'')+' '+(f.common||'')+' אין הבטחה לפרטיות; שכנים, גובה מעקות ותנועה בפועל לא אומתו.',adjacent?66:0);
 if(w){
  const tone={high:'danger',medium:'warning',watch:'warning',review:'neutral',neutral:'neutral'}[w.level];
  add('waste',2,tone,'אשפה: '+w.label,w.reason+'\n'+w.above+' דירות מעל. '+w.note+'\n'+w.ask+'\n'+w.source+' אין מדידת רעש, ריחות או בידוד.',w.level==='high'?110:w.level==='medium'?92:w.level==='watch'?57:w.level==='review'?77:0);
 }else add('waste',2,'neutral','אשפה: לא אומת','שיוך לבדיקת האשפה לא אומת.',77);
 if(a.market_mismatch)add('market',3,'danger','שיוך שיווק לבדיקה','מלאי: '+(a.market==='target'?'מחיר מטרה':'שוק חופשי')+'; שרטוט: '+(a.market_plan==='target'?'מחיר מטרה':'שוק חופשי')+'. נדרש אישור היזם. לא קביעה של זכאות.',108);
 if(d.rooms!==a.rooms)add('rooms',3,'warning','חדרים: פער במקור','המלאי הנבחר: '+d.rooms+' חדרים; לפי התוכנית והמתוקן: '+a.rooms+'. הציון והדירוג קבועים לפי המתוקן.',103);
 if(finite(a.delta_area)&&Math.abs(a.delta_area)>LF.area_gap_gt_sqm)add('area',3,'warning','פער מגורים '+num(Math.abs(a.delta_area))+' מ״ר','מלאי מתוקן: '+val(a.area)+' מ״ר; אומדן וקטורי: '+val(a.measured_area)+' מ״ר. לא שטח מכר. מוצג גם במעבר לאקסל המקורי.',102);
 else if(!finite(a.delta_area))add('area',3,'neutral','שטח מגורים לא הושווה','חסרה מדידה תקפה.',75);
 if(finite(a.delta_balcony)&&Math.abs(a.delta_balcony)>LF.balcony_gap_gt_sqm)add('balcony_gap',3,'warning','פער מרפסת '+num(Math.abs(a.delta_balcony))+' מ״ר','מלאי מתוקן: '+val(a.balcony)+' מ״ר; אומדן וקטורי: '+val(a.measured_balcony)+' מ״ר. לא שטח מכר. מוצג גם במעבר לאקסל המקורי.',101);
 else if(!finite(a.delta_balcony))add('balcony_gap',3,'neutral','שטח מרפסת לא הושווה','חסרה מדידה תקפה.',75);
 if(!a.market_mismatch&&d.rooms===a.rooms&&finite(a.delta_area)&&finite(a.delta_balcony)&&Math.abs(a.delta_area)<=LF.area_gap_gt_sqm&&Math.abs(a.delta_balcony)<=LF.balcony_gap_gt_sqm)add('no_gaps',3,'info','ללא פערי סף מסומנים','פערי שטח עד 2 מ״ר מגורים ועד 3 מ״ר מרפסת בבדיקה מול המלאי המתוקן; אין פער חדרים במלאי המוצג או אי התאמת שיווק. אין בכך אישור שטח מכר.');
 add('unverified',3,'neutral','רעש ומערכות לא אומתו','סמיכות מדויקת למעלית, בידוד, מערכות טכניות, רעש כביש, ריחות בפועל ואוורור לא נמדדו. '+(f.core||'')+' סיווג אשפה מבוסס על מסלול הבדיקה הנפרד. אין תווית שקטה או המלצת בטיחות.');
 LabelCache.set(cacheKey,out);return out;
}
function labelButton(d,l){
 return '<button type="button" class="apt-label '+l.tone+'" data-badge-unit="'+esc(d.key)+'" data-badge-id="'+esc(l.id)+'" aria-label="'+esc(l.label+' — '+LABEL_TONE[l.tone]+'; פתיחת פירוט')+'"><span class="apt-label-dot" aria-hidden="true"></span>'+esc(l.label)+'</button>';
}
function labelsCompact(d){
 const all=badgeData(d),rank=all.find(x=>x.id==='rank'),top=all.filter(x=>x.priority>0&&x.id!=='rank').sort((a,b)=>b.priority-a.priority).slice(0,3);
 return '<span class="apt-label-summary">'+(rank?labelButton(d,rank):'')+top.map(l=>labelButton(d,l)).join('')+'</span>';
}
function labelsFull(d){
 const all=badgeData(d);
 return '<div class="apt-label-full">'+LABEL_GROUPS.map((g,i)=>{
  const ls=all.filter(l=>l.group===i&&l.id!=='rank'&&l.id!=='waste');
  return ls.length?'<div class="apt-label-group"><span class="apt-label-group-name">'+g+'</span><div class="apt-label-set">'+ls.map(l=>labelButton(d,l)).join('')+'</div></div>':'';
 }).join('')+'<small class="apt-label-note">הערכת תכנון לפי גרסה 13 · תוויות צבעוניות הן אומדנים, לא מדידות או תנאי מכר.</small></div>';
}
function labelCompare(d){
 const all=badgeData(d);
 return '<div class="apt-label-set compare-label-set">'+all.filter(l=>['air','view','winter','cover','waste','privacy','market','rooms','area','balcony_gap','interior','balcony_shape'].includes(l.id)).map(l=>labelButton(d,l)).join('')+'</div>';
}
function getLabelFilters(){return Array.from(document.querySelectorAll('[data-label-filter]:checked')).map(el=>el.dataset.labelFilter)}
function clearLabelFilters(){document.querySelectorAll('[data-label-filter]').forEach(el=>el.checked=false)}
function matchesLabels(d,filters){
 if(!filters?.length)return true;
 const a=analysisFor(d);if(!a)return false;const e=a.environment,f=a.facade,w=wasteExposureFor(d,a),all=badgeData(d);
 const test={
  air2:()=>Number.isFinite(e.air_count)&&e.air_count>=2,
  noView:()=>Number.isFinite(e.view_rays)&&e.view_rays>0&&e.view_blocked_rays===0,
  winter5:()=>Number.isFinite(e.winter_open)&&e.winter_open>=LF.winter_sun_high_ge_hours,
  noWasteHigh:()=>w&&['medium','watch','neutral'].includes(w.level),
  cover:()=>['repeat','upper_slab'].includes(e.cover_code),
  outer:()=>f.primary_front==='outer',
  noGaps:()=>all.some(x=>x.id==='no_gaps')
 };
 return filters.every(k=>test[k]?.()===true);
}
function initLabels(){
 const dialog=document.getElementById('aptLabelDialog');
 document.addEventListener('click',event=>{
  const b=event.target.closest('[data-badge-unit]');if(!b)return;
  event.preventDefault();event.stopPropagation();
  const d=DATA.find(x=>x.key===b.dataset.badgeUnit);if(!d)return;
  const l=badgeData(d).find(x=>x.id===b.dataset.badgeId);if(!l)return;
  const a=analysisFor(d);
  document.getElementById('aptLabelTitle').textContent=l.label;
  document.getElementById('aptLabelMeta').textContent='בניין '+d.building+' · קומה '+d.floor+' · דירה '+d.number+(a?' · טיפוס '+a.type:'');
  document.getElementById('aptLabelTone').className='apt-label '+l.tone;
  document.getElementById('aptLabelTone').textContent=LABEL_TONE[l.tone];
  document.getElementById('aptLabelBody').textContent=l.detail;
  document.getElementById('aptLabelSource').textContent=a?'גרסת שרטוט 13 · עמוד '+a.standalone_page+' בתוכנית הבניין · ניתוח טיפוס עמ׳ '+ANALYSIS.types[a.type_key].report_page+' · מילון 1.0':'לא אומת שיוך מקור.';
  if(!dialog.open)dialog.showModal();
 },true);
 document.getElementById('aptLabelClose').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',ev=>{if(ev.target===dialog)dialog.close()});
 document.querySelectorAll('[data-label-filter]').forEach(el=>el.addEventListener('change',()=>renderInventory(true)));
}
