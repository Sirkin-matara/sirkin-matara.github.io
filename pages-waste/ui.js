/* Architectural integration. The analysis snapshot is immutable; filters never re-rank it. */
const ANALYSIS = window.SIRKIN_ANALYSIS || {units:{},types:{},buildings:{},room_counts:{},weights:{}};
const TYPE_FILTER_STATE = {open:new Set()};
const ANALYSIS_TAB_STATE = new Map();
const DIRECTION_NAMES={N:'צפון־צפון־מזרח',E:'מזרח־דרום־מזרח',S:'דרום־דרום־מערב',W:'מערב־צפון־מערב'};
const FRONT_NAMES={outer:'חיצונית',inner:'פנימית',mixed:'מעורבת'};
const ENCLOSURE_NAMES={open:'לא — פתוחה יחסית',limited:'חשיפה מוגבלת',confined:'כן — כלואה יחסית'};
const WIND_NAMES={low:'נמוכה',partial:'חלקית',exposed:'גבוהה'};
const COVER_NAMES={repeat:'קירוי סביר; גשם צדדי אפשרי',upper_slab:'קירוי סביר; היקף לא אומת',roof:'מרפסת גג חשופה בעיקר',upper_open:'חשיפה לשמיים סבירה',garden:'שטח חוץ; קירוי לא אומת',similar:'חפיפת קירוי לא אומתה',change:'קירוי מלא/חלקי לא אומת',step:'מדורגת; חשיפה חלקית',pergola:'פרגולה; אטימות לא אומתה'};
const WEIGHT_LABELS={interior:'תכנון פנים',light_air:'אור ואוויר',value:'תמורה למחיר',floor_view:'קומה ונוף',balcony_weather:'מרפסת ומזג אוויר',privacy:'פרטיות וחזיתות',noise_core:'רעש וסביבת גרעין'};
function analysisFor(d){
 if(!d)return null;
 const a=ANALYSIS.units[d.key];
 // Never attach a record based only on apartment number or type; floor is mandatory.
 if(!a||a.building!==d.building||a.apartment!==d.number||a.floor!==d.floor||a.market!==d.market)return null;
 if(state.dataset==='corrected'&&a.rooms!==d.rooms)return null;
 const t=ANALYSIS.types[a.type_key];
 if(!t||t.building!==a.building||t.type!==a.type||t.rooms!==a.rooms||!t.keys.includes(d.key))return null;
 return a;
}
function numSpan(x){return '<span class="num">'+esc(x)+'</span>'}
function scoreDisplay(x){return x==null?'—':Number(x).toFixed(1)}
function floorText(f){
 if(!f.length)return '—';const parts=[];let a=f[0],b=a;
 for(let i=1;i<=f.length;i++){if(f[i]===b+1){b=f[i];continue}parts.push(a===b?String(a):a+'–'+b);a=f[i];b=a}
 return parts.join(', ');
}
function directionText(e){return [...e.facades].map(x=>DIRECTION_NAMES[x]||'לא אומת').join(' · ')}
function timeText(min){const m=Math.round(min/5)*5;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function hoursText(v){if(v==null)return 'לא אומת';const m=Math.round(v*12)*5;return num(Math.floor(m/60))+' ש׳'+(m%60?' '+num(m%60)+' דק׳':'')}
function exposureText(a){return a.environment.air_count+' חשיפות מזוהות'}
function windText(e){return e.wind_summer===e.wind_winter?'חשיפה '+WIND_NAMES[e.wind_summer]+' בקיץ ובחורף':'קיץ: '+WIND_NAMES[e.wind_summer]+' · חורף: '+WIND_NAMES[e.wind_winter]}
function coverText(e){return COVER_NAMES[e.cover_code]||'קירוי טעון אימות'}
function rankText(a){return a.rank_rooms==null?'לא מדורגת במחיר מטרה':a.rank_rooms+' מתוך '+ANALYSIS.room_counts[a.rooms]+' ('+a.rooms+' חדרים)'}

/* Informational waste exposure review: municipal drawing v13 (20.12.2026).
   Values: [floor, type key, market, standalone plan page, exposure code, dwellings above].
   Independent of prices and immutable ranking. Revalidate for a new drawing profile. */
const WASTE_EXPOSURE_V13=Object.freeze({"A-3":[1,"A-C","target",1,"watch",149],"A-6":[1,"A-F","free",1,"neutral",149],"A-9":[2,"A-I","target",2,"watch",143],"A-12":[2,"A-L","target",2,"neutral",143],"A-15":[3,"A-I","target",2,"watch",137],"A-18":[3,"A-L","target",2,"neutral",137],"A-21":[4,"A-I","target",2,"watch",131],"A-24":[4,"A-L","target",2,"neutral",131],"A-27":[5,"A-I","target",2,"watch",125],"A-30":[5,"A-L","target",2,"neutral",125],"A-33":[6,"A-I","target",2,"watch",119],"A-36":[6,"A-L","target",2,"neutral",119],"A-39":[7,"A-I","target",2,"watch",113],"A-42":[7,"A-L","target",2,"neutral",113],"A-45":[8,"A-I","target",3,"watch",107],"A-48":[8,"A-L","target",3,"neutral",107],"A-51":[9,"A-I","target",4,"watch",101],"A-54":[9,"A-L","target",4,"neutral",101],"A-57":[10,"A-I","target",4,"watch",95],"A-60":[10,"A-L","target",4,"neutral",95],"A-63":[11,"A-I","target",4,"watch",89],"A-66":[11,"A-L","target",4,"neutral",89],"A-69":[12,"A-I","target",4,"watch",83],"A-72":[12,"A-L","target",4,"neutral",83],"A-75":[13,"A-I","target",4,"watch",77],"A-78":[13,"A-L","target",4,"neutral",77],"A-81":[14,"A-I","target",4,"watch",71],"A-84":[14,"A-L","target",4,"neutral",71],"A-87":[15,"A-I","target",4,"watch",65],"A-90":[15,"A-L","target",4,"neutral",65],"A-93":[16,"A-M","target",5,"watch",60],"A-98":[17,"A-M","target",6,"watch",55],"A-103":[18,"A-M","target",7,"watch",50],"A-108":[19,"A-M","target",7,"watch",45],"A-113":[20,"A-M","target",7,"watch",40],"A-118":[21,"A-M","target",7,"watch",35],"A-123":[22,"A-M","target",7,"watch",30],"A-128":[23,"A-M","target",7,"watch",25],"A-133":[24,"A-M","target",7,"watch",20],"A-138":[25,"A-M","target",7,"watch",15],"A-143":[26,"A-M","target",7,"watch",10],"B-3":[1,"B-C","free",1,"neutral",33],"B-4":[1,"B-D","target",1,"medium",33],"B-5":[1,"B-E","free",1,"medium",33],"B-8":[2,"B-H","target",2,"neutral",28],"B-9":[2,"B-I","target",2,"medium",28],"B-10":[2,"B-J","target",2,"medium",28],"B-13":[3,"B-H","target",2,"neutral",23],"B-14":[3,"B-I","target",2,"medium",23],"B-15":[3,"B-J","target",2,"medium",23],"B-18":[4,"B-H","target",2,"neutral",18],"B-19":[4,"B-I","target",2,"medium",18],"B-20":[4,"B-J","target",2,"medium",18],"B-23":[5,"B-H","target",2,"neutral",13],"B-24":[5,"B-I","target",2,"medium",13],"B-25":[5,"B-J","target",2,"medium",13],"B-28":[6,"B-H","target",2,"neutral",8],"B-29":[6,"B-I","target",2,"medium",8],"B-30":[6,"B-J","target",2,"medium",8],"B-33":[7,"B-H","target",2,"neutral",3],"B-34":[7,"B-I","target",2,"medium",3],"B-35":[7,"B-J","target",2,"medium",3],"C-2":[1,"C-B","free",1,"neutral",26],"C-6":[2,"C-F","target",2,"neutral",22],"C-10":[3,"C-F","target",2,"neutral",18],"C-14":[4,"C-F","target",2,"neutral",14],"C-18":[5,"C-F","target",2,"neutral",10],"C-22":[6,"C-F","target",2,"neutral",6],"C-26":[7,"C-F","target",2,"neutral",2],"D-2":[1,"D-C","target",1,"neutral",26],"D-6":[2,"D-G","target",2,"neutral",22],"D-10":[3,"D-G","target",2,"neutral",18],"D-14":[4,"D-G","target",2,"neutral",14],"D-18":[5,"D-G","target",2,"neutral",10],"D-22":[6,"D-G","target",2,"neutral",6],"D-26":[7,"D-G","target",2,"neutral",2],"A-1":[1,"A-A","free",1,"neutral",149],"A-2":[1,"A-B","free",1,"neutral",149],"A-4":[1,"A-D","free",1,"high",149],"A-5":[1,"A-E","target",1,"neutral",149],"A-7":[2,"A-G","target",2,"neutral",143],"A-8":[2,"A-H","target",2,"neutral",143],"A-10":[2,"A-J","target",2,"high",143],"A-11":[2,"A-K","target",2,"neutral",143],"A-13":[3,"A-G","target",2,"neutral",137],"A-14":[3,"A-H","target",2,"neutral",137],"A-16":[3,"A-J","target",2,"high",137],"A-17":[3,"A-K","target",2,"neutral",137],"A-19":[4,"A-G","target",2,"neutral",131],"A-20":[4,"A-H","target",2,"neutral",131],"A-22":[4,"A-J","target",2,"high",131],"A-23":[4,"A-K","target",2,"neutral",131],"A-25":[5,"A-G","target",2,"neutral",125],"A-26":[5,"A-H","target",2,"neutral",125],"A-28":[5,"A-J","target",2,"high",125],"A-29":[5,"A-K","target",2,"neutral",125],"A-31":[6,"A-G","target",2,"neutral",119],"A-32":[6,"A-H","target",2,"neutral",119],"A-34":[6,"A-J","target",2,"high",119],"A-35":[6,"A-K","target",2,"neutral",119],"A-37":[7,"A-G","target",2,"neutral",113],"A-38":[7,"A-H","target",2,"neutral",113],"A-40":[7,"A-J","target",2,"high",113],"A-41":[7,"A-K","target",2,"neutral",113],"A-43":[8,"A-G","target",3,"neutral",107],"A-44":[8,"A-H","target",3,"neutral",107],"A-46":[8,"A-J","target",3,"high",107],"A-47":[8,"A-K","target",3,"neutral",107],"A-49":[9,"A-G","target",4,"neutral",101],"A-50":[9,"A-H","target",4,"neutral",101],"A-52":[9,"A-J","target",4,"high",101],"A-53":[9,"A-K","target",4,"neutral",101],"A-55":[10,"A-G","target",4,"neutral",95],"A-56":[10,"A-H","target",4,"neutral",95],"A-58":[10,"A-J","target",4,"high",95],"A-59":[10,"A-K","target",4,"neutral",95],"A-61":[11,"A-G","target",4,"neutral",89],"A-62":[11,"A-H","target",4,"neutral",89],"A-64":[11,"A-J","target",4,"high",89],"A-65":[11,"A-K","target",4,"neutral",89],"A-67":[12,"A-G","target",4,"neutral",83],"A-68":[12,"A-H","target",4,"neutral",83],"A-70":[12,"A-J","target",4,"high",83],"A-71":[12,"A-K","target",4,"neutral",83],"A-73":[13,"A-G","target",4,"neutral",77],"A-74":[13,"A-H","target",4,"neutral",77],"A-76":[13,"A-J","target",4,"high",77],"A-77":[13,"A-K","target",4,"neutral",77],"A-79":[14,"A-G","target",4,"neutral",71],"A-80":[14,"A-H","target",4,"neutral",71],"A-82":[14,"A-J","target",4,"high",71],"A-83":[14,"A-K","target",4,"neutral",71],"A-85":[15,"A-G","target",4,"neutral",65],"A-86":[15,"A-H","target",4,"neutral",65],"A-88":[15,"A-J","target",4,"high",65],"A-89":[15,"A-K","target",4,"neutral",65],"A-91":[16,"A-G","target",5,"neutral",60],"A-92":[16,"A-H","target",5,"neutral",60],"A-96":[17,"A-G","target",6,"neutral",55],"A-97":[17,"A-H","target",6,"neutral",55],"A-101":[18,"A-G","target",7,"neutral",50],"A-102":[18,"A-H","target",7,"neutral",50],"A-106":[19,"A-G","target",7,"neutral",45],"A-107":[19,"A-H","target",7,"neutral",45],"A-111":[20,"A-G","target",7,"neutral",40],"A-112":[20,"A-H","target",7,"neutral",40],"A-116":[21,"A-G","target",7,"neutral",35],"A-117":[21,"A-H","target",7,"neutral",35],"A-121":[22,"A-G","target",7,"neutral",30],"A-122":[22,"A-H","target",7,"neutral",30],"A-126":[23,"A-G","target",7,"neutral",25],"A-127":[23,"A-H","target",7,"neutral",25],"A-131":[24,"A-G","target",7,"neutral",20],"A-132":[24,"A-H","target",7,"neutral",20],"A-136":[25,"A-G","target",7,"neutral",15],"A-137":[25,"A-H","target",7,"neutral",15],"A-141":[26,"A-G","target",7,"neutral",10],"A-142":[26,"A-H","target",7,"neutral",10],"A-146":[27,"A-G","target",8,"neutral",6],"A-147":[27,"A-H","target",8,"neutral",6],"A-150":[28,"A-G","free",9,"neutral",2],"A-151":[28,"A-H","free",9,"neutral",2],"B-1":[1,"B-A","free",1,"neutral",33],"B-2":[1,"B-B","free",1,"neutral",33],"B-6":[2,"B-F","target",2,"neutral",28],"B-7":[2,"B-G","target",2,"neutral",28],"B-11":[3,"B-F","target",2,"neutral",23],"B-12":[3,"B-G","target",2,"neutral",23],"B-16":[4,"B-F","target",2,"neutral",18],"B-17":[4,"B-G","target",2,"neutral",18],"B-21":[5,"B-F","target",2,"neutral",13],"B-22":[5,"B-G","target",2,"neutral",13],"B-26":[6,"B-F","target",2,"neutral",8],"B-27":[6,"B-G","target",2,"neutral",8],"B-31":[7,"B-F","target",2,"neutral",3],"B-32":[7,"B-G","target",2,"neutral",3],"B-38":[8,"B-M","free",3,"review",0],"C-3":[1,"C-C","free",1,"neutral",26],"C-4":[1,"C-D","free",1,"neutral",26],"C-7":[2,"C-G","target",2,"neutral",22],"C-8":[2,"C-H","target",2,"neutral",22],"C-11":[3,"C-G","target",2,"neutral",18],"C-12":[3,"C-H","target",2,"neutral",18],"C-15":[4,"C-G","target",2,"neutral",14],"C-16":[4,"C-H","target",2,"neutral",14],"C-19":[5,"C-G","target",2,"neutral",10],"C-20":[5,"C-H","target",2,"neutral",10],"C-23":[6,"C-G","target",2,"neutral",6],"C-24":[6,"C-H","target",2,"neutral",6],"C-27":[7,"C-G","target",2,"neutral",2],"C-28":[7,"C-H","target",2,"neutral",2],"D-3":[1,"D-B","free",1,"neutral",26],"D-4":[1,"D-A","free",1,"neutral",26],"D-7":[2,"D-F","target",2,"neutral",22],"D-8":[2,"D-E","target",2,"neutral",22],"D-11":[3,"D-F","target",2,"neutral",18],"D-12":[3,"D-E","target",2,"neutral",18],"D-15":[4,"D-F","target",2,"neutral",14],"D-16":[4,"D-E","target",2,"neutral",14],"D-19":[5,"D-F","target",2,"neutral",10],"D-20":[5,"D-E","target",2,"neutral",10],"D-23":[6,"D-F","target",2,"neutral",6],"D-24":[6,"D-E","target",2,"neutral",6],"D-27":[7,"D-F","target",2,"neutral",2],"D-28":[7,"D-E","target",2,"neutral",2],"A-94":[16,"A-N","free",5,"high",60],"A-99":[17,"A-P","free",6,"high",55],"A-100":[17,"A-Q","free",6,"neutral",55],"A-104":[18,"A-P","free",7,"high",50],"A-105":[18,"A-R","free",7,"neutral",50],"A-109":[19,"A-P","free",7,"high",45],"A-110":[19,"A-R","free",7,"neutral",45],"A-114":[20,"A-P","free",7,"high",40],"A-115":[20,"A-R","free",7,"neutral",40],"A-119":[21,"A-P","free",7,"high",35],"A-120":[21,"A-R","free",7,"neutral",35],"A-124":[22,"A-P","free",7,"high",30],"A-125":[22,"A-R","free",7,"neutral",30],"A-129":[23,"A-P","free",7,"high",25],"A-130":[23,"A-R","free",7,"neutral",25],"A-134":[24,"A-P","free",7,"high",20],"A-135":[24,"A-R","free",7,"neutral",20],"A-139":[25,"A-P","free",7,"high",15],"A-140":[25,"A-R","free",7,"neutral",15],"A-144":[26,"A-P","free",7,"high",10],"A-145":[26,"A-R","free",7,"neutral",10],"A-148":[27,"A-S","free",8,"review",6],"A-149":[27,"A-R","free",8,"neutral",6],"A-152":[28,"A-T","free",9,"review",2],"A-153":[28,"A-R","free",9,"neutral",2],"A-154":[29,"A-U","free",10,"neutral",0],"B-36":[8,"B-K","free",3,"review",0],"B-37":[8,"B-L","free",3,"review",0],"C-1":[1,"C-A","free",1,"medium",26],"C-5":[2,"C-E","target",2,"medium",22],"C-9":[3,"C-E","target",2,"medium",18],"C-13":[4,"C-E","target",2,"medium",14],"C-17":[5,"C-E","target",2,"medium",10],"C-21":[6,"C-E","target",2,"medium",6],"C-25":[7,"C-E","target",2,"medium",2],"D-1":[1,"D-D","target",1,"medium",26],"D-5":[2,"D-H","target",2,"medium",22],"D-9":[3,"D-H","target",2,"medium",18],"D-13":[4,"D-H","target",2,"medium",14],"D-17":[5,"D-H","target",2,"medium",10],"D-21":[6,"D-H","target",2,"medium",6],"D-25":[7,"D-H","target",2,"medium",2],"D-30":[8,"D-J","free",3,"review",0],"A-95":[16,"A-O","free",5,"neutral",60],"A-155":[29,"A-V","free",10,"review",0],"C-29":[8,"C-I","free",3,"review",0],"C-30":[8,"C-J","free",3,"review",0],"D-29":[8,"D-I","free",3,"review",0]});
const WASTE_DETAIL_OPEN=new Set();
const WASTE_LABELS={high:'גבוה',medium:'בינוני–מוגבר',watch:'קרבה למבואה',review:'טרם אומת',neutral:'לא סווגה כמוגברת'};
function wasteExposureFor(d,a=analysisFor(d)){
 if(!d||!a||a!==analysisFor(d))return null;
 const row=WASTE_EXPOSURE_V13[d.key];
 if(!row||d.key!==a.building+'-'+a.apartment||row[0]!==a.floor||row[1]!==a.type_key||row[2]!==a.market||row[3]!==a.standalone_page)return null;
 const [floor,type,market,page,level,above]=row;
 let reason,ask;
 if(level==='high'){
  reason='חדר שינה צמוד למתחם הפירים, ללא חדר חיץ.';
  ask='האם הפיר מבודד מהקיר ומשלד הבניין כך שנפילת פסולת לא תישמע בחדר השינה? האם קיימים אוורור ואטימה למניעת דליפת ריחות?';
 }else if(level==='medium'&&(type==='B-D'||type==='B-I')){
  reason='הפיר סמוך למעבר הפנימי ולרחצה; אין הצמדה ישירה לחדר שינה.';
  ask='האם דלתות חדר האשפה והפיר מבודדות ואטומות, והאם האוורור מונע מעבר ריחות למבואה?';
 }else if(level==='medium'&&(type==='B-E'||type==='B-J')){
  reason='הפיר קרוב לממ״ד המשמש גם כחדר שינה, עם רצועת פירי שירות מפרידה.';
  ask='האם ההפרדה בין הפירים לממ״ד כוללת בידוד אקוסטי נגד העברת רעש ורעידות, והאם חדר השלכת האשפה אטום ומאוורר?';
 }else if(level==='medium'){
  reason=type==='C-A'?'חדר השלכת האשפה סמוך לאזור הכניסה והמעבר בדירה; לא זוהתה הצמדה ישירה של הפיר לחדר שינה.':'חדר השלכת האשפה סמוך לכניסה ולחלל הציבורי בדירה; לא זוהתה הצמדה ישירה של הפיר לחדר שינה.';
  ask='האם דלתות חדר השלכת האשפה והפיר אטומות ומבודדות, והאם האוורור מונע מעבר ריחות למבואה ולדירה?';
 }else if(level==='watch'){
  reason='הכניסה בסביבת המבואה המובילה לחדר האשפה; לא זוהתה הצמדה ישירה של חדר שינה לפיר.';
  ask='האם חדר השלכת האשפה אטום ומאוורר, והאם תנועת הדיירים והשלכת הפסולת יוצרות רעש באזור הכניסה?';
 }else if(level==='review'){
  reason=a.building==='A'?'בקומה העליונה השתנתה חלוקת הדירה בסביבת הפירים; לא נקבע סיווג חשיפה מוגברת.':'בקומה 8 נראית גאומטריית הפיר, אך הפעלת חדר השלכת האשפה בקומה לא אומתה.';
  ask='בקשו לאמת את מיקום הפירים, הפתחים והחדרים הסמוכים בתוכנית המכר ואת מפרט הבידוד והאוורור.';
 }else{
  reason='בבדיקה התכנונית לא זוהתה סמיכות המצדיקה סיווג בינוני–מוגבר או גבוה; אין בכך הבטחה להיעדר מטרד.';
  ask='בדקו את מיקום חדר השלכת האשפה בתוכנית המכר ואת אטימת הדלתות, האוורור ובידוד הפירים.';
 }
 let note=above===0?'לא נמצאו דירות בקומות שמעל לפי מלאי 253 הדירות; עדיין ייתכנו מטרדי מערכת מקומית.':'דירות בקומות שמעל לפי מלאי 253 הדירות. זהו מדד עומס אפשרי בלבד, לא כמות שימוש בפיר.';
 if(a.building!=='A'&&a.floor<8&&above>0)note=a.building==='B'&&above===3?'דירות בקומה שמעל. לא אומת אם בקומה 8 קיימים פתחי השלכה פעילים.':note+' הפעלת פתחי ההשלכה בקומה 8 לא אומתה.';
 return {level,label:WASTE_LABELS[level],reason,ask,above,note,page,source:'תוכנית בניין '+a.building+', עמ׳ '+page+'; קרקע ומרתף ‎−1, גרסת היתר 13 (20.12.2026).'};
}
function wasteRiskBadge(d,a){
 const w=wasteExposureFor(d,a);
 return w&&['high','medium'].includes(w.level)?'<span class="waste-badge '+w.level+'">אשפה: '+esc(w.label)+'</span>':'';
}
function wasteExposureHTML(d,a){
 const w=wasteExposureFor(d,a);
 if(!w)return '<div class="demo-checks">חשיפה למטרדי אשפה: שיוך לשרטוט לא אומת.</div>';
 return '<details class="waste-panel '+esc(w.level)+'" data-waste-key="'+esc(d.key)+'" '+(WASTE_DETAIL_OPEN.has(d.key)?'open':'')+'>'+
 '<summary><div class="waste-summary-main"><b>חשיפה למטרדי אשפה</b><span class="waste-badge '+esc(w.level)+'">'+esc(w.label)+'</span><span class="waste-chevron" aria-hidden="true"></span></div><p>'+esc(w.reason)+'</p><small>הערכת חשיפה לפי שרטוט</small></summary>'+
 '<div class="waste-info"><div class="waste-extra-row"><div class="waste-count"><b class="num">'+num(w.above)+'</b><span>דירות מעל</span></div><p>'+esc(w.note)+'</p></div>'+
 '<div class="waste-check"><b>מה לברר מול הקבלן</b><p>'+esc(w.ask)+'</p></div>'+
 '<p class="demo-source">מקור: '+esc(w.source)+' איכות הבידוד, רעש וריחות בפועל לא אומתו. הערכה זו אינה משנה את הציון הקיים.</p></div></details>';
}

function analysisUnitSummary(d){
 const a=analysisFor(d);if(!a)return '';
 return ' · טיפוס '+esc(a.type)+(d.rooms!==a.rooms?'<span class="revision-tag">לפי תוכנית: '+a.rooms+' חד׳</span>':'')+wasteRiskBadge(d,a);
}
function analysisFavoriteSummary(d){const a=analysisFor(d);return a?'<span class="demo-mini-summary">טיפוס '+esc(a.type)+' · ציון '+scoreDisplay(a.score)+' (מתוקן)</span> <button type="button" class="btn ghost small" data-analysis-unit="'+esc(d.key)+'">ניתוח</button>':''}
function analysisFact(label,value,cls=''){return '<div class="demo-fact"><span>'+esc(label)+'</span><b class="'+cls+'">'+esc(value)+'</b></div>'}
function analysisItem(label,value){return value?'<div class="demo-detail-item"><h4>'+esc(label)+'</h4><p>'+esc(value)+'</p></div>':''}
function planFigure(t,key=null,compact=false){
 const selected=key?ANALYSIS.units[key]:null;
 const planKeys=t.representative.map(x=>ANALYSIS.units[x].apartment).join(', ');
 const range=floorText(t.floors),caption=selected?(selected.standalone_page===t.source_page?'שרטוט משותף לטיפוס בעמוד התוכנית המתאים':'שרטוט טיפוס מייצג; קומה זו בעמוד '+selected.standalone_page):'שרטוט טיפוס מקומות '+range;
 return '<figure class="demo-plan'+(compact?' type-compact-plan':'')+'"><button type="button" data-analysis-plan="'+esc(t.building+'-'+t.type)+'" '+(key?'data-plan-unit="'+esc(key)+'"':'')+' aria-label="הגדל שרטוט בניין '+esc(t.building)+' טיפוס '+esc(t.type)+'"><img loading="lazy" decoding="async" src="'+esc(t.photo.thumb)+'" alt="שרטוט טיפוס '+esc(t.type)+' בבניין '+esc(t.building)+' · דירות '+esc(planKeys)+' בעמוד המקור"></button><figcaption><b>לחץ להגדלת התוכנית</b><small>'+esc(caption)+'</small></figcaption></figure>';
}
function analysisWarnings(a,d){
 let notes=[];
 if(a.market_mismatch)notes.push('שיוך שיווק שונה: במלאי '+(a.market==='target'?'מחיר מטרה':'שוק חופשי')+', בשרטוט '+(a.market_plan==='target'?'מחיר מטרה':'שוק חופשי')+'. נדרש אישור היזם.');
 if(d.rooms!==a.rooms)notes.push('במלאי המקורי: '+d.rooms+' חדרים; לפי השרטוט והמלאי המתוקן: '+a.rooms+'. הדירוג משויך לקבוצת '+a.rooms+' חדרים במתוקן.');
 if(Math.abs(a.delta_area)>2)notes.push('פער שטח מגורים: מלאי מתוקן '+num(a.area)+' מ״ר · מדידת שרטוט '+num(a.measured_area)+' מ״ר.');
 if(Math.abs(a.delta_balcony)>3)notes.push('פער מרפסת: מלאי מתוקן '+num(a.balcony)+' מ״ר · מדידת שרטוט '+num(a.measured_balcony)+' מ״ר.');
 if(a.flags.includes('סביבת חדר פסולת; בידוד וריח לבדיקה')&&!wasteExposureFor(d,a))notes.push('סביבת חדר פסולת; בידוד וריח לבדיקה.');
 return notes.length?'<div class="demo-checks"><b>נתונים לבירור מול היזם</b><ul>'+notes.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'';
}
function analysisInterior(a,t){
 const v=t.analysis;
 return '<div class="demo-detail-grid">'+[
 ['סלון וטלוויזיה',v.living],['חדרי שינה וממ״ד',v.rooms],['מטבח ופינת אוכל',v.kitchen],['מעברים וכניסה',v.circulation],['מרפסת',v.balcony],['אחסון וגמישות',[v.storage,v.flex].filter(Boolean).join(' ')],['פתחים וכיוונים בתוכנית',v.exposure]
 ].map(([k,val])=>analysisItem(k,val)).join('')+'</div><div class="demo-checks"><b>מה לבדוק לפני בחירה</b><ul>'+v.checks.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div><p class="demo-source">'+esc(v.variants)+'</p>';
}
function analysisEnvironment(a,t){
 const e=a.environment,f=a.facade;
 const seasons=[['חורף',e.winter_clock,e.winter_open],['אביב/סתיו',e.equinox_clock,e.equinox_open],['קיץ',e.summer_clock,e.summer_open]];
 const start=330,end=1200,duration=end-start;
 const view=e.view_blocked_rays>0?'במודל נמצאה מסה מול פתח הסלון'+(e.view_building?' (בניין '+e.view_building+')':'')+(e.view_m!=null?', במרחק משוער '+num(Math.round(e.view_m))+' מ׳':'')+'; '+e.view_blocked_rays+' מתוך '+e.view_rays+' קרני בדיקה חסומות.':'לא זוהתה מסה חוסמת ב־'+e.view_rays+' קרני הבדיקה במודל.';
 const times=r=>r.length?r.map(([x,y])=>timeText(x)+'–'+timeText(y)).join(' / '):'אין שמש ישירה במודל';
 return '<div class="demo-sun"><h4>שעות שמש ישירה אפשרית בפתח הסלון</h4><small>שעון מקומי, ימים מייצגים · לא מדידה של אור בתוך כל החדרים</small>'+seasons.map(([k,ranges,h])=>'<div class="demo-sun-row"><b>'+k+'</b><div class="demo-sun-track">'+ranges.map(([x,y])=>'<span class="demo-sun-seg" style="left:'+Math.max(0,(x-start)/duration*100)+'%;width:'+Math.max(0,(Math.min(y,end)-Math.max(x,start))/duration*100)+'%"></span>').join('')+'</div><div class="demo-sun-value"><span class="demo-sun-time">'+esc(times(ranges))+'</span><small>'+esc(hoursText(h))+'</small></div></div>').join('')+'<div class="demo-sun-axis"><span></span><div><span>05:30</span><span style="left:44.8276%">12:00</span><span>20:00</span></div><span></span></div></div>'+
 '<div class="demo-detail-grid">'+[
 ['כיווני אוויר',directionText(e)+'. '+e.air_count+' חשיפות מזוהות לפי הגאומטריה; לא מדידה של זרימת אוויר. '+f.recess],
 ['חזית וכליאה','חזית '+FRONT_NAMES[f.front]+'. ראשית '+FRONT_NAMES[f.primary_front]+': '+f.primary_dest+'. '+f.reason],
 ['נוף והסתרה',view+' אין בכך הבטחה לנוף או פרטיות.'],
 ['שמש וגשם במרפסת', 'הפתח הראשי לכיוון '+DIRECTION_NAMES[e.facade]+'. '+e.cover_detail+(a.balcony_other?' · שטח חוץ נוסף: '+a.balcony_other:'')+'. שמש ישירה אפשרית אחר הצהריים בקיץ בפתח הסלון: '+hoursText(e.summer_pm)+'. גשם משופע ואטימות לא נמדדו.'],
 ['רוחות',windText(e)+'. אומדן גאומטרי, לא מדידה של מהירות רוח.'],
 ['פרטיות ושטח משותף',f.privacy+' '+f.common+' '+f.core],
 ['בנייה עתידית',t.facade.future]
 ].map(([k,v])=>analysisItem(k,v)).join('')+'</div><p class="demo-source">הערכה גאומטרית לפי תוכניות. בנייה עתידית, תנאי מזג אוויר, הצללות ורעש בפועל עשויים לשנות את התוצאות.</p>';
}
function analysisScore(a){
 const target=a.market==='target';
 return '<div class="demo-components">'+Object.entries(WEIGHT_LABELS).map(([key,label])=>{
 const max=ANALYSIS.weights[key],points=a.weighted_points[key],value=a.component_scores[key];
 return '<div class="demo-component"><span>'+esc(label)+'</span><div class="track"><div class="fill" style="width:'+(value==null?0:Math.max(0,Math.min(100,value)))+'%"></div></div><b>'+(points==null?'לא חושב':numSpan(Number(points).toFixed(2)+' / '+max))+'</b></div>'
 }).join('')+'</div><div class="notice success" style="margin-top:14px">'+(target?'ציון סופי: <b>'+numSpan(scoreDisplay(a.score)+' / 100')+'</b> · דירוג: '+esc(rankText(a))+' · ':'')+'ציון פיזי ללא מחיר: <b>'+numSpan(scoreDisplay(a.physical_score_100)+' / 100')+'</b>'+(target?'':' · ללא דירוג כלכלי')+'</div><p class="demo-source">המשקולות והדירוג קבועים במודל v1; סינון אינו משנה אותם. הציון הפיזי מנורמל מתוך 85 הנקודות שאינן מחיר. '+(a.component_scores.noise_core===35?'סומן חדר פסולת בסביבת הכניסה; הפחתת זהירות, לא מדידת רעש.':'רעש לא נמדד וקיבל ערך ניטרלי.')+' זהו מודל העדפה, לא דירוג רשמי.</p>';
}
function analysisHTML(d,a){
 if(!a)return '<div class="alert">לא ניתן לאמת הצמדה חד־משמעית של הניתוח לדירה זו.</div>';
 const key=d.key,t=ANALYSIS.types[a.type_key],e=a.environment,f=a.facade,target=a.market==='target',tab=ANALYSIS_TAB_STATE.get(key);
 const hasRank=target&&a.rank_rooms!=null;
 const checks=t.analysis.checks.slice(0,3).join(' · ');
 return '<section class="demo-analysis" data-analysis-key="'+esc(key)+'" aria-label="ניתוח הדירה '+esc(key)+'">'+
 '<div class="demo-heading"><h3>תכנון ואיכות הדירה</h3><span class="demo-type">בניין '+esc(a.building)+' · טיפוס '+numSpan(a.type)+' · '+a.rooms+' חדרים לפי התוכנית</span></div>'+
 '<div class="demo-grid"><div><div class="demo-score-row">'+
 '<div class="demo-score"><small>'+ (target?'ציון משוקלל':'ציון פיזי ללא מחיר')+'</small><strong>'+numSpan(scoreDisplay(target?a.score:a.physical_score_100))+' <span>/ 100</span></strong><small>'+(target?'מודל דירוג · מלאי מתוקן':'שוק חופשי · מחיר לא אומת')+'</small></div>'+
 '<div class="demo-score"><small>'+(hasRank?'דירוג חדרים':'דירוג מחיר מטרה')+'</small><strong>'+(hasRank?'מקום '+numSpan(a.rank_rooms):'לא מדורגת')+'</strong><small>'+(hasRank?'מבין '+ANALYSIS.room_counts[a.rooms]+' דירות '+a.rooms+' חדרים (מתוקן)':'אין ציון כלכלי')+'</small></div></div>'+
 '<div class="demo-facts">'+analysisFact('כיווני חשיפה',exposureText(a),e.air_count>=2?'demo-positive':'demo-caution')+
 analysisFact('דירה כלואה?',ENCLOSURE_NAMES[f.class],f.class==='open'?'demo-positive':'demo-caution')+
 analysisFact('חזית ראשית',DIRECTION_NAMES[e.facade]+', '+FRONT_NAMES[f.primary_front])+
 analysisFact('שמש ישירה אפשרית בחורף',hoursText(e.winter_open),e.winter_open>=5?'demo-positive':'')+
 analysisFact('מרפסת',coverText(e),['roof','upper_open','change','garden'].includes(e.cover_code)?'demo-caution':'')+
 analysisFact('רוח',windText(e))+'</div>'+
 (checks?'<div class="demo-checks" style="margin:0"><b>נקודות לבדיקה:</b> '+esc(checks)+'</div>':'')+
 '</div>'+planFigure(t,key)+'</div>'+
 wasteExposureHTML(d,a)+
 analysisWarnings(a,d)+
 '<div class="demo-actions"><button class="btn '+(tab==='interior'?'selected':'primary')+'" data-analysis-tab="interior" type="button">ניתוח מפורט</button><button class="btn '+(tab==='environment'?'selected':'')+'" data-analysis-tab="environment" type="button">שמש, רוח ונוף</button><button class="btn '+(tab==='score'?'selected':'')+'" data-analysis-tab="score" type="button">פירוט הציון</button><button class="btn ghost" type="button" data-analysis-type="'+esc(a.type_key)+'">כל הדירות מטיפוס '+esc(a.type)+'</button></div>'+
 '<div class="demo-details" '+(!tab?'hidden':'')+'><div class="demo-tabs" role="tablist" aria-label="ניתוח מפורט">'+[['interior','תכנון פנים'],['environment','סביבה וחשיפה'],['score','מרכיבי הדירוג']].map(([id,name])=>'<button class="demo-tab" role="tab" type="button" data-analysis-tab="'+id+'" aria-selected="'+(tab===id)+'">'+name+'</button>').join('')+'<button class="btn ghost small demo-collapse" type="button" data-analysis-close>סגור פירוט</button></div>'+
 '<div class="demo-pane" data-analysis-pane="interior" '+(tab!=='interior'?'hidden':'')+'>'+ (tab==='interior'?analysisInterior(a,t):'')+'</div><div class="demo-pane" data-analysis-pane="environment" '+(tab!=='environment'?'hidden':'')+'>'+ (tab==='environment'?analysisEnvironment(a,t):'')+'</div><div class="demo-pane" data-analysis-pane="score" '+(tab!=='score'?'hidden':'')+'>'+ (tab==='score'?analysisScore(a):'')+'</div></div>'+
 '<p class="demo-source">מקור: PDF ניתוח בניין '+esc(a.building)+' עמ׳ '+t.report_page+'; שרטוט דירה בעמ׳ '+a.standalone_page+' של תוכנית הבניין (מאסטר '+a.master_page+'). '+(target?'הציון וקבוצת הדירוג מבוססים תמיד על המלאי המתוקן המשוער.':'שוק חופשי: מחיר לא אומת, ללא ציון כולל או דירוג.')+' לא תוכנית מכר מחייבת ולא הבטחת זמינות.</p></section>';
}
function hydrateAnalysisForUnit(el){
 const holder=el.querySelector('[data-analysis-placeholder]');if(!el.open||!holder||holder.dataset.loaded)return;
 const d=DATA.find(x=>x.key===el.dataset.unit);if(!d)return;
 holder.innerHTML=analysisHTML(d,analysisFor(d));holder.dataset.loaded='true';
}
function hydrateOpenAnalysis(){document.querySelectorAll('details[data-unit][open]').forEach(hydrateAnalysisForUnit)}
function setAnalysisPane(button){
 const section=button.closest('[data-analysis-key]');if(!section)return;
 const key=section.dataset.analysisKey,a=ANALYSIS.units[key],t=ANALYSIS.types[a.type_key],tab=button.dataset.analysisTab;
 if(!['interior','environment','score'].includes(tab))return;
 ANALYSIS_TAB_STATE.set(key,tab);
 const panel=section.querySelector('.demo-details');panel.hidden=false;
 section.querySelectorAll('[role=tab]').forEach(el=>el.setAttribute('aria-selected',String(el.dataset.analysisTab===tab)));
 section.querySelectorAll('.demo-actions [data-analysis-tab]').forEach(el=>el.classList.toggle('selected',el.dataset.analysisTab===tab));
 section.querySelectorAll('[data-analysis-pane]').forEach(el=>{el.hidden=el.dataset.analysisPane!==tab;if(!el.hidden&&!el.innerHTML)el.innerHTML=tab==='interior'?analysisInterior(a,t):tab==='environment'?analysisEnvironment(a,t):analysisScore(a)});
 if(!button.matches('[role=tab]'))panel.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function closeAnalysisPane(button){
 const section=button.closest('[data-analysis-key]');if(!section)return;ANALYSIS_TAB_STATE.delete(section.dataset.analysisKey);
 section.querySelector('.demo-details').hidden=true;
 section.querySelectorAll('.demo-actions [data-analysis-tab]').forEach(el=>el.classList.remove('selected'));
}
function buildingEnvironmentHTML(){
 return '<div class="analysis-building-grid">'+Object.entries(ANALYSIS.buildings).sort((a,b)=>a[1].rank-b[1].rank).map(([b,x])=>'<button type="button" class="analysis-building-card" data-type-building="'+b+'"><div><b>בניין '+b+'</b><span class="pill">דירוג סביבתי '+x.rank+'</span></div><strong>'+num(x.winter.toFixed(1))+' <small>שעות שמש בחורף</small></strong><small>'+x.air2+' מתוך '+x.target+' דירות מחיר מטרה עם 2+ חשיפות</small><small>'+x.types+' טיפוסים · '+x.total+' דירות</small></button>').join('')+'</div><p class="demo-source">השוואה סביבתית איכותנית B, A, C, D לפי דירות מחיר מטרה; שעות שמש הן ממוצע פוטנציאל בפתח הסלון. דירה מסוימת יכולה להיות שונה מממוצע הבניין.</p>';
}
function typeFilterValues(){return{building:$('typeBuilding').value,rooms:$('typeRooms').value,market:$('typeMarket').value,sort:$('typeSort').value,query:$('typeSearch').value.trim().toUpperCase()}}
function typeRowsFor(t,f){return t.keys.map(k=>ANALYSIS.units[k]).filter(a=>f.market!=='target'||a.market==='target')}
function filterTypes(f){
 return Object.entries(ANALYSIS.types).filter(([k,t])=>(!f.building||t.building===f.building)&&(!f.rooms||t.rooms===Number(f.rooms))&&(f.market!=='target'||t.target_count>0)&&(!f.query||k.includes(f.query)||t.type===f.query)).sort((a,b)=>{
 const x=a[1],y=b[1];
 if(f.sort==='score'){const p=x.target_summary?.avg_score??-1,q=y.target_summary?.avg_score??-1;if(p!==q)return q-p}
 if(f.sort==='physical'&&x.physical_mean!==y.physical_mean)return y.physical_mean-x.physical_mean;
 if(f.sort==='rooms'&&x.rooms!==y.rooms)return x.rooms-y.rooms;
 return a[0].localeCompare(b[0]);
 });
}
function typeMetricHTML(t){
 const z=t.target_summary;
 return '<div class="demo-type-metrics"><div class="demo-score"><small>'+(z?'ממוצע מחיר מטרה':'ממוצע פיזי (ללא מחיר)')+'</small><strong>'+scoreDisplay(z?z.avg_score:t.physical_mean)+'</strong><small>'+(z?z.count+' דירות · מתוך 100':'שוק חופשי בלבד · מתוך 100')+'</small></div><div class="demo-score"><small>'+(z?'טווח ציוני מחיר מטרה':'ציון כלכלי')+'</small><strong style="font-size:21px" class="num">'+(z?scoreDisplay(z.min_score)+'–'+scoreDisplay(z.max_score):'—')+'</strong><small>'+(z?'לפי דירה':'מחיר לא אומת')+'</small></div><div class="demo-score"><small>דירות בטיפוס</small><strong>'+t.count+'</strong><small>'+t.target_count+' מחיר מטרה · '+(t.count-t.target_count)+' שוק חופשי</small></div></div>';
}
function typeDetailHTML(k,t,f){
 const rows=typeRowsFor(t,f),v=t.analysis;
 return '<div class="type-detail-wrap"><div class="demo-type-card">'+planFigure(t)+'<div>'+typeMetricHTML(t)+
 analysisItem('מה משותף לטיפוס?',v.living+' '+v.rooms+' '+v.kitchen)+'<div class="demo-detail-grid" style="margin-top:10px">'+analysisItem('מרפסת',v.balcony)+analysisItem('שימוש וגמישות',v.flex)+analysisItem('חזית וכליאה',FRONT_NAMES[t.facade.front]+'. '+ENCLOSURE_NAMES[t.facade.class]+'. '+t.facade.primary_dest)+analysisItem('הבדלים בין הדירות',v.variants)+'</div></div></div>'+
 '<details class="details"><summary>ניתוח אדריכלי מלא לטיפוס</summary><div class="demo-detail-grid">'+[['סלון וטלוויזיה',v.living],['חדרים וממ״ד',v.rooms],['מטבח ופינת אוכל',v.kitchen],['מעברים',v.circulation],['מרפסת',v.balcony],['אחסון',v.storage],['כיוונים',v.exposure],['גמישות',v.flex]].map(([label,value])=>analysisItem(label,value)).join('')+'</div><div class="demo-checks"><b>נקודות לבדיקה</b><ul>'+v.checks.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div></details>'+
 '<h3 style="margin-top:16px">דירות מאותו טיפוס</h3><p class="small">לחיצה על דירה פותחת את הכרטיס שלה במלאי. דירוג מחיר מטרה תמיד מתוך הקבוצה המלאה במודל המתוקן.</p><div class="table-wrap"><table class="demo-type-table"><thead><tr><th>דירה</th><th>קומה</th><th>שיווק</th><th>ציון כולל</th><th>דירוג חדרים</th><th>ציון פיזי</th><th>שמש בחורף</th><th>קירוי</th></tr></thead><tbody>'+rows.map(a=>'<tr><td><button class="btn ghost small" data-analysis-unit="'+esc(a.building+'-'+a.apartment)+'">'+a.apartment+'</button>'+(a.market_mismatch?'<span class="revision-tag">לבדיקה</span>':'')+'</td><td>'+a.floor+'</td><td>'+(a.market==='target'?'מחיר מטרה':'שוק חופשי')+'</td><td>'+scoreDisplay(a.score)+'</td><td>'+(a.rank_rooms==null?'—':numSpan(a.rank_rooms+' / '+ANALYSIS.room_counts[a.rooms]))+'</td><td>'+scoreDisplay(a.physical_score_100)+'</td><td>'+esc(hoursText(a.environment.winter_open))+'</td><td>'+esc(coverText(a.environment))+'</td></tr>').join('')+'</tbody></table></div><p class="demo-source">מקור: דוח ניתוח טיפוסי בניין '+t.building+' עמ׳ '+t.report_page+'; תמונת שרטוט מייצגת מעמ׳ '+t.source_page+'. הציונים אינם משתנים לאחר סינון.</p></div>';
}
function typeCardHTML(k,t,f){
 const z=t.target_summary,open=TYPE_FILTER_STATE.open.has(k);
 return '<details class="analysis-type-card" data-type-card="'+esc(k)+'" '+(open?'open':'')+'><summary><div class="type-card-top"><span class="inventory-building-mark">'+esc(t.building)+'</span><div><h3>בניין '+esc(t.building)+' · טיפוס '+numSpan(t.type)+'</h3><p>'+t.rooms+' חדרים · קומות '+numSpan(floorText(t.floors))+'</p></div></div><div class="type-card-numbers"><div><small>'+(z?'ממוצע מחיר מטרה':'ממוצע פיזי')+'</small><b>'+scoreDisplay(z?z.avg_score:t.physical_mean)+'</b></div><div><small>דירות</small><b>'+typeRowsFor(t,f).length+'</b></div><span class="inventory-chevron" aria-hidden="true"></span></div></summary><div data-type-detail>'+(open?typeDetailHTML(k,t,f):'')+'</div></details>';
}
function renderTypes(){
 if(!$('typeResults'))return;
 const f=typeFilterValues(),result=filterTypes(f);
 $('typeBuildings').innerHTML=buildingEnvironmentHTML();
 $('typeResultsCount').textContent=result.length+' מתוך 55 טיפוסים · '+result.reduce((n,[,t])=>n+typeRowsFor(t,f).length,0)+' דירות';
 $('typeResults').innerHTML=result.length?result.map(([k,t])=>typeCardHTML(k,t,f)).join(''):'<div class="empty">אין טיפוסים לפי הסינון.</div>';
}
function showAnalysisType(key){
 const t=ANALYSIS.types[key];if(!t)return;
 $('typeBuilding').value=t.building;$('typeRooms').value=String(t.rooms);$('typeMarket').value='all';$('typeSearch').value=key;TYPE_FILTER_STATE.open.clear();TYPE_FILTER_STATE.open.add(key);setTab('types');
 requestAnimationFrame(()=>document.querySelector('[data-type-card="'+key+'"]')?.scrollIntoView({block:'start',behavior:'smooth'}));
}
function showAnalysisUnit(key){
 const d=DATA.find(x=>x.key===key);if(!d||!analysisFor(d))return;
 $('rooms').value=String(d.rooms);$('building').value=d.building;$('apartmentNumber').value=String(d.number);$('budget').value='';$('minFloor').value='';$('marketScope').value=d.market==='free'?'all':'target';
 state.openGroups.clear();state.openApartments.clear();state.openGroups.add(d.building+'-'+d.rooms);state.openApartments.add(key);
 setTab('inventory');renderInventory(true,false);
 requestAnimationFrame(()=>document.querySelector('[data-unit="'+key+'"]')?.scrollIntoView({block:'start',behavior:'smooth'}));
}
let planZoom=1,planFit=1,planType=null;
function resizeAnalysisPlan(){if(planType)$('analysisZoomImage').style.width=Math.round(planFit*planZoom)+'px'}
function fitAnalysisPlan(){const box=$('analysisPlanScroll');if(!planType)return;planFit=Math.max(1,Math.min(box.clientWidth-28,(box.clientHeight-28)*planType.photo.width/planType.photo.height,planType.photo.width));planZoom=1;resizeAnalysisPlan();box.scrollTo(0,0)}
function openAnalysisPlan(k,unitKey){
 const t=ANALYSIS.types[k];if(!t)return;
 const a=unitKey?ANALYSIS.units[unitKey]:null;if(a&&a.type_key!==k)return;
 planType=t;
 $('analysisPlanTitle').textContent='בניין '+t.building+' · '+(a?'דירה '+a.apartment+' · קומה '+a.floor+' · ':'')+'טיפוס '+t.type;
 const representative=t.representative.map(key=>ANALYSIS.units[key].apartment).join(', ');
 $('analysisPlanCaption').textContent='שרטוט טיפוס מייצג מעמ׳ '+t.source_page+' · דירות המסומנות בתוכנית: '+representative+(a&&a.standalone_page!==t.source_page?' · הדירה הנבחרת מופיעה בעמ׳ '+a.standalone_page+'; זו תוכנית מייצגת של הטיפוס.':'');
 $('analysisZoomImage').src=t.photo.full;$('analysisZoomImage').alt='שרטוט בניין '+t.building+' טיפוס '+t.type;
 $('analysisPlanDialog').showModal();requestAnimationFrame(fitAnalysisPlan);
}
function compareAnalysisFeatures(){
 const val=(d,fn)=>{const a=analysisFor(d);return a?fn(a):'—'};
 return [
 ['טיפוס לפי תוכנית',d=>val(d,a=>esc(a.type+' · '+a.rooms+' חדרים'))],
 ['תוכנית דירה',d=>val(d,a=>'<button class="btn small" data-analysis-plan="'+esc(a.type_key)+'" data-plan-unit="'+esc(d.key)+'">הצג תוכנית</button>')],
 ['ציון (מלאי מתוקן)',d=>val(d,a=>numSpan(scoreDisplay(a.score)+' / 100'))],
 ['דירוג בקבוצת חדרים',d=>val(d,a=>esc(rankText(a)))],
 ['ציון פיזי ללא מחיר',d=>val(d,a=>numSpan(scoreDisplay(a.physical_score_100)+' / 100'))],
 ['כיווני חשיפה',d=>val(d,a=>esc(exposureText(a)+' · '+directionText(a.environment)))],
 ['חזית וכליאה',d=>val(d,a=>esc(FRONT_NAMES[a.facade.front]+'; '+ENCLOSURE_NAMES[a.facade.class]))],
 ['שמש ישירה בחורף',d=>val(d,a=>esc(hoursText(a.environment.winter_open)))],
 ['מרפסת וקירוי',d=>val(d,a=>esc(coverText(a.environment)))],
 ['ניתוח מפורט',d=>val(d,a=>'<button class="btn small" data-analysis-unit="'+esc(d.key)+'">לכרטיס הדירה</button>')]
 ];
}
function initAnalysis(){
 document.addEventListener('toggle',event=>{
 const el=event.target;
 if(el.matches?.('details[data-waste-key]')&&el.isConnected){if(el.open)WASTE_DETAIL_OPEN.add(el.dataset.wasteKey);else WASTE_DETAIL_OPEN.delete(el.dataset.wasteKey)}
 if(el.matches?.('details[data-unit]')){if(el.open)hydrateAnalysisForUnit(el);}
 if(el.matches?.('details[data-type-card]')){
  const k=el.dataset.typeCard; if(el.open){TYPE_FILTER_STATE.open.add(k);const h=el.querySelector('[data-type-detail]');if(h&&!h.innerHTML)h.innerHTML=typeDetailHTML(k,ANALYSIS.types[k],typeFilterValues())}
  else TYPE_FILTER_STATE.open.delete(k);
 }
 },true);
 for(const id of ['typeBuilding','typeRooms','typeMarket','typeSort','typeSearch'])$(id).addEventListener('input',renderTypes);
 $('resetTypes').addEventListener('click',()=>{$('typeBuilding').value='';$('typeRooms').value='';$('typeMarket').value='all';$('typeSort').value='building';$('typeSearch').value='';TYPE_FILTER_STATE.open.clear();renderTypes()});
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-analysis-tab'))setAnalysisPane(b);
  if(b.hasAttribute('data-analysis-close'))closeAnalysisPane(b);
  if(b.hasAttribute('data-analysis-type'))showAnalysisType(b.dataset.analysisType);
  if(b.hasAttribute('data-analysis-unit'))showAnalysisUnit(b.dataset.analysisUnit);
  if(b.hasAttribute('data-type-building')){$('typeBuilding').value=$('typeBuilding').value===b.dataset.typeBuilding?'':b.dataset.typeBuilding;$('typeSearch').value='';renderTypes()}
  if(b.hasAttribute('data-analysis-plan'))openAnalysisPlan(b.dataset.analysisPlan,b.dataset.planUnit);
  if(b.id==='analysisPlanClose')$('analysisPlanDialog').close();
  if(b.id==='analysisZoomIn'){planZoom=Math.min(5,planZoom*1.35);resizeAnalysisPlan()}
  if(b.id==='analysisZoomOut'){planZoom=Math.max(.6,planZoom/1.35);resizeAnalysisPlan()}
  if(b.id==='analysisZoomFit')fitAnalysisPlan();
 });
 $('analysisPlanDialog').addEventListener('click',e=>{if(e.target===$('analysisPlanDialog'))$('analysisPlanDialog').close()});
}
