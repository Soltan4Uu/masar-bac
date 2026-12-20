'use strict';
const $=(q,root=document)=>root.querySelector(q), $$=(q,root=document)=>[...root.querySelectorAll(q)], esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const join=(array,fn)=>array.map(fn).join(''), range=n=>Array.from({length:n},(_,i)=>i), id=()=>crypto.randomUUID(), pad=v=>String(v).padStart(2,'0'), num=n=>Math.round(n*100)/100;
const dayOf=(ms=Date.now())=>new Date(ms+3600000).toISOString().slice(0,10), iso=d=>new Date(d+'T12:00:00Z'), add=(d,v)=>new Date(+iso(d)+v*86400000).toISOString().slice(0,10), dow=d=>iso(d).getUTCDay(), mon=d=>iso(d).getUTCMonth(), day=d=>+d.slice(-2), fmt=(d,year=true)=>day(d)+' '+months[mon(d)]+(year?' '+d.slice(0,4):''),longDate=d=>days[dow(d)]+'، '+fmt(d), week=d=>add(d,-dow(d)), mom=t=>pad(Math.floor(t/60))+':'+pad(t%60), m2n=t=>+t.slice(0,2)*60 + +t.slice(3,5);
const stamp=d=>d.slice(0,7)+'-01', validDate=d=>typeof d==='string'&&/^(20|21)\d\d-\d\d-\d\d$/.test(d)&&!isNaN(+iso(d))&&add(d,0)===d;
const I=(k,size=20,weight=1.9)=>`<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPH[k]||GLYPH.BookOpen}</svg>`;
const btn=(act,body,cls='',label='',attr='')=>`<button type="button" data-action="${esc(act)}" class="${cls}" ${label?`aria-label="${esc(label)}" title="${esc(label)}"`:''} ${attr}>${body}</button>`, ib=(act,icon,title,cls='icon-btn',size=20)=>btn(act,I(icon,size),cls,title);
const ext=(url,body,cls='external')=>`<a class="${cls}" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${body}</a>`;
const op=(v,t,o)=>`<option value="${esc(v)}" ${String(o)===String(v)?'selected':''}>${esc(t)}</option>`, field=(label,html,cls='')=>`<label class="field ${cls}"><span>${label}</span>${html}</label>`, input=(n,v='',type='text',attr='')=>`<input name="${n}" type="${type}" value="${esc(v)}" ${attr}>`, datefield=(n,d)=>input(n,d,'date','min="2000-01-01" max="2199-12-31" required'), toggle=(n,t,v)=>`<label class="toggle"><input type="checkbox" name="${n}" ${v?'checked':''}><span>${t}</span></label>`;
const tabs=(options,value,action,cls='')=>`<div class="tabs ${cls}">${join(options,([v,t])=>btn(action+':'+v,t,value==v?'on':'','',`aria-pressed="${v==value}"`))}</div>`;
const tile=(i,t='purple',cls='')=>`<span class="tile ${t} ${cls}">${I(i,23)}</span>`, subjectTile=k=>tile(sdata[k].icon,sdata[k].tone), pill=(txt,t='purple')=>`<span class="pill ${t}">${txt}</span>`, progress=v=>`<div class="progress"><i style="width:${v}%"></i></div>`;
const heading=(title,actions='',icon='')=>`<div class="sectionHead"><h2>${icon?I(icon,23):''}${title}</h2>${actions}</div>`, empty=(txt,action='',icon='BookOpen')=>`<div class="empty">${I(icon,31)}<p>${txt}</p>${action}</div>`;
const storageKey='massar-dz-v1',defaultDate='2027-06-06';
const defaults=()=>({version:1,stream:0,specs:{2:'elec',5:'es',6:'paint'},name:'',target:16,avatar:0,dark:false,customDate:'',targetTime:'08:00',candidate:'school',profiles:{},events:[],checks:[],refs:[],favorites:[],timer:{mode:0,lengths:[25,5,15],remaining:1500,until:0,sound:true},logs:[],seen:''});
let S=defaults(),today=dayOf(),storageGood=true;
try{let v=JSON.parse(localStorage.getItem(storageKey));if(v?.version===1)S={...S,...v}}catch{storageGood=false}
let page='home',selectedDay=today,calendarDay=today,calFilter='all',weekView='day',bookMode='all',subFilter='',searchTerm='',detail='',flash=null,menu=false,seenGoal=false;
let modal=$('#modal'),hush=null;
function notify(t){
 if(modal.open){let msg=$('.modalMsg',modal);if(!msg){msg=document.createElement('p');msg.className='modalMsg';msg.setAttribute('role','alert');modal.append(msg)}msg.textContent=t;msg.scrollIntoView?.({block:'nearest'});return}
 clearTimeout(hush);$('#toast').textContent=t;$('#toast').classList.add('show');hush=setTimeout(()=>$('#toast').classList.remove('show'),3400)}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(S));storageGood=true}catch{storageGood=false;notify('تعذّر الحفظ على الجهاز. صدّر نسخة من الإعدادات.')} }
const stream=()=>streams[S.stream], spec=()=>S.specs[S.stream]||'', profileKey=()=>S.stream+'-'+spec(), prof=()=>S.profiles[profileKey()], deadline=()=>S.customDate||defaultDate;
function weights(){
  let obj={};for(let [k,n] of Object.entries(stream()[3]))obj[k==='spec'?spec():k]=n;
  if(prof()?.tam)obj.tam=S.stream===3?1:2;
  if(!prof()?.exempt)obj.pe=1;
  return obj;
}
const coeff=k=>prof().coef[k]??weights()[k], subjects=(all=false)=>Object.keys(weights()).filter(k=>k!=='pe'||all);
function baseTopics(k){
 let t=sdata[k].topics.slice();
 if(k==='math'){
   if([4,5,6].includes(S.stream))t=['المتتاليات العددية','الموافقات في الأعداد الصحيحة','الاحتمالات','الدوال العددية والاشتقاق','الدالة الأسية واللوغاريتمية'];
   if(S.stream===3)t=t.slice(0,7).concat('الإحصاء والارتباط');
   if([1,2].includes(S.stream))t.push('القسمة في مجموعة الأعداد الصحيحة','الموافقات في الأعداد الصحيحة');
 }
 if(k==='sci'&&S.stream===1)t=t.slice(0,5);
 if(k==='phil'&&![4,5,6].includes(S.stream))t=['السؤال والمشكلة','أصل المفاهيم الرياضية','الحقيقة واليقين الرياضي','العلوم التجريبية','العلوم الإنسانية','المنهج التجريبي في البيولوجيا','منهجية المقال وتحليل النص'];
 return t
}
const topics=k=>[...baseTopics(k),...(prof().extras[k]||[])].filter(t=>!prof().hidden.includes(k+'|'+t)), completed=(k,n)=>prof().done.includes(k+'|'+n), countDone=k=>topics(k).filter(n=>completed(k,n)).length;
function addTask(title,k,d,time,duration,batch=''){prof().tasks.push({id:id(),title,k,d,time,duration,done:false,batch})}
function initProfile(){
 if(prof())return;
 S.profiles[profileKey()]={tasks:[],done:[],extras:{},hidden:[],notes:{},mistakes:[],cards:[],marks:{},coef:{},tam:false,exempt:false,bonus:false,linked:'',plan:'',intro:true};
 let list=subjects();
 let initial=S.stream===0?[['math','حل تمارين الدالة الأسية'],['sci','مراجعة تركيب البروتين'],['phys','تمارين المتابعة الزمنية'],['hist','تلخيص درس الحرب الباردة']]:list.slice(0,4).map((k,i)=>[k,['مراجعة','تطبيقات على','تلخيص','مراجعة'][i]+' '+topics(k)[0]]);
 initial.forEach(([k,t],i)=>addTask(t,k,today,['09:00','11:00','14:00','17:00'][i],[60,45,60,30][i],'starter'));
 save()
}
initProfile();
const daily=(d=today)=>prof().tasks.filter(t=>t.d===d).sort((a,b)=>a.time.localeCompare(b.time)), taskBy=key=>prof().tasks.find(t=>t.id===key), todayLogs=()=>S.logs.filter(l=>l.d===today&&l.profile===profileKey());
const nav=[['home','الرئيسية','LayoutDashboard'],['plan','مخطط المراجعة','CalendarCheck'],['subjects','المواد والدروس','BookOpen'],['library','مكتبة الباك','LibraryBig'],['calendar','الرزنامة','CalendarDays'],['calc','حاسبة المعدل','Calculator'],['focus','مؤقّت التركيز','Timer'],['guide','دليل المترشح','GraduationCap'],['stats','تقدّمي','ChartColumnIncreasing'],['settings','الإعدادات','Settings'],['practice','محاكاة الباك','FileCheck2'],['review','مراجعة اليوم','Brain']];
const pageTitle=()=>nav.find(a=>a[0]===page)[1], logo=()=>`<span class="logo"><img src="cap.svg" alt="" width="48" height="46"><span>مسار <b>باك</b></span></span>`;
function sidebar(){const link=([k,t,i])=>btn('go:'+k,I(i,21)+t,'nav-item '+(page===k?'active':''),'',page===k?'aria-current="page"':'');return `<aside id="side" class="${menu?'open':''}"><div class="brand">${brandMark()}${ib('closemenu','X','إغلاق القائمة','mobile icon-btn')}</div>
<nav>${join([...nav.slice(0,2),nav[11],...nav.slice(2,4),nav[10],...nav.slice(4,9)],link)}<div class="divider"></div>${link(nav[9])}</nav>
<div class="sideBottom">${btn('goal',drawings.goal+`<span>هدفي في الباك</span><b dir="ltr">${num(S.target)} <em>/ 20</em></b>${I('Pencil',15)}`,'goalCard','تعديل المعدل المستهدف')}</div></aside>${menu?'<button class="scrim" data-action="closemenu" aria-label="إغلاق"></button>':''}`}
function header(){
 const current=stream(), avatar=S.name?`<span>${esc(Array.from(S.name)[0])}</span>`:drawings.avatar;
 const actions=`<div class="controls">${btn('branch',I(current[1],19)+current[0]+I('ChevronDown',16),'branch','اختيار الشعبة والتخصص')}<span class="separate"></span>${ib('theme',S.dark?'Sun':'Moon',S.dark?'الوضع النهاري':'الوضع الليلي','circle',21)}${ib('inbox','Bell','التنبيهات','circle bell '+(S.seen!==today?'unread':''),21)}${btn('profile',avatar,'avatar','تعديل الملف الشخصي')}</div>`;
 return `<header><div class="mobile brand">${brandMark()}</div><div class="hello">${page==='home'?`<h1>مرحبًا${S.name?'، '+esc(S.name):' بك'}! <span class="wave">👋</span></h1><span class="date">${I('CalendarDays',16)}${longDate(today)}</span>`:`<h1>${pageTitle()}</h1><span class="date">${spec()?sdata[spec()].name:current[0]} · بكالوريا ${deadline().slice(0,4)}</span>`}</div>${actions}</header>`;
}
function bottom(){return '<nav class="bottom mobile">'+join([0,1,2,3,9],(i,j)=>{
 let more=j===4, [key,t,icon]=nav[i];
 return btn(more?'menu':'go:'+key,I(more?'Menu':icon,21)+['الرئيسية','مخططي','المواد','المكتبة','المزيد'][j],(more?nav.findIndex(n=>n[0]===page)>3:key===page)?'sel':'')
})+'</nav>'}
function go(p,extra=''){
 if(!nav.some(n=>n[0]===p))p='home';
 menu=false;modal.close();detail=p==='subjects'?extra:'';page=p;
 if(p==='plan'){selectedDay=extra||today;weekView='day'}
 if(p==='calendar'){calFilter='all';calendarDay=extra||today}
 if(p==='library'){bookMode=extra||'all';searchTerm='';subFilter=''}
 if(p!=='practice')presetPaper=null;
 let href='#'+page+(detail?'/'+detail:'');if(location.hash!==href)history.pushState(null,'',href);
 render();window.scrollTo(0,0);
}
function route(){let [p,sub]=location.hash.slice(1).split('/');if(!nav.some(n=>n[0]===p))p='home';page=p;detail=p==='subjects'&&subjects(true).includes(sub)?sub:'';menu=false;modal.close();render();window.scrollTo(0,0)}
window.addEventListener('popstate',route);
function render(){
 document.body.classList.toggle('night',S.dark);document.body.classList.toggle('menu-open',menu);
 document.title='مسار باك • '+pageTitle();let body=({home,plan,subjects:study,library,calendar,calc,focus,guide:guidePage,stats,settings,practice:practicePage,review:reviewPage})[page]();
 $('#shell').innerHTML=sidebar()+`<main><div class="container">${header()}<div id="content" tabindex="-1" class="stack">${storageGood?'':'<p class="hint">التخزين غير متوفر. صدّر نسخة قبل إغلاق الصفحة.</p>'}${prof().trial&&page!=='practice'?btn('go:practice',I('Timer',18)+'محاكاة الباك <bdi id="trialChip"></bdi>','soft self'):''}${body}</div></div></main>`+bottom()+`<div id="mini"></div>`;
 tick();if(page==='calc')calcResults();if(page==='library')updateLinks();
}
function after(msg=''){save();modal.close();render();if(msg)notify(msg)}
function show(title,body,form=null,submit='حفظ',cls='',other=''){
 modal.className=cls;modal.innerHTML=`<div class="modalTop"><h2 id="dialog-title">${title}</h2>${ib('close','X','إغلاق')}</div>${form?`<form id="editor">${body}<div class="footer">${other}<button class="primary" type="submit">${submit}</button>${btn('close','إلغاء','secondary')}</div></form>`:body}`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
 if(form)$('#editor').onsubmit=e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.target));form(f,e.target)};
}
const hero=()=>`<section class="hero"><div class="coast"></div><div class="counter"><h2 id="countTitle">باقي على بكالوريا <b>${deadline().slice(0,4)}</b></h2>
<div class="units">${join(['يوم','ساعة','دقيقة','ثانية'],(s,i)=>`${i?'<em>:</em>':''}<div><strong id="u${i}" dir="ltr">00</strong><span>${s}</span></div>`)}</div>
${btn('deadline',I('CalendarDays',16)+fmt(deadline())+'<i></i>'+(S.customDate?'موعد شخصي':'موعد تقديري')+I('PencilLine',15),'editDate','تعديل تاريخ العد التنازلي')}</div></section>`;
const shortcuts=[['review','book','مراجعة اليوم','mint'],['library:past','paper','مواضيع الباك','purple'],['calc','calc','حاسبة المعدل','orange'],['calendar','cal','العطل والمواعيد','blue']];
function home(){
 return hero()+`<div class="quick">${join(shortcuts,([key,img,t,c])=>btn('go:'+key,drawings[img]+'<b>'+t+'</b>'+(key==='review'&&dueTotal()?pill(dueTotal(),'purple'):''),c))}</div><div class="two">
 <section class="panel taskCard">${taskPanel(today,true)}</section>${timerPanel(true)}
 <section class="panel">${heading('المواعيد القادمة',btn('go:calendar','كل المواعيد','textBtn'),'CalendarClock')}${eventList(upcoming().slice(0,3))}</section>
 <section class="panel">${heading('إنجازات الأسبوع',btn('go:stats','التفاصيل','textBtn'),'ChartColumnIncreasing')}${weeklyStats()}</section>
 </div>${makerBanner()}`
}
function tasksRows(arr){
 return `<div class="tasklist">${join(arr,t=>`<div class="task ${t.done?'done':''}">
 ${btn('done:'+t.id,t.done?I('Check',15,3):'','check',t.done?'إلغاء إنجاز '+t.title:'إنجاز '+t.title,`role="checkbox" aria-checked="${t.done}"`)}
 ${btn('edit:'+t.id,subjectTile(t.k)+`<span class="taskCopy"><b>${esc(t.title)}</b><small>${sdata[t.k].name} <i></i> ${t.duration} د</small></span>`,'taskName')}
 <time dir="ltr">${t.time}</time>${ib('task:'+t.id,'EllipsisVertical','خيارات المهمة','icon-btn options',19)}</div>`)}</div>`
}
function taskPanel(d,small=false){
 const a=daily(d),n=a.filter(t=>t.done).length;
 return heading((d===today?(a.length&&a.every(t=>t.batch==='starter'&&!t.done)?'مهام مقترحة':'مهام اليوم'):fmt(d,false))+` <span class="count" dir="ltr">${n} / ${a.length}</span>`,btn('add:'+d,I('Plus',18,2.4)+'إضافة مهمة','primary sm'),'ListChecks')+
 (a.length?tasksRows(small?a.slice(0,4):a):empty('لا توجد مهام لهذا اليوم بعد.',btn('generate:'+d,I('WandSparkles',17)+'اقترح خطة أسبوعية','soft'),'ListChecks'))+
 (small?`<div class="panelFoot">${btn('go:plan','عرض مخطط المراجعة'+(a.length>4?' ('+a.length+')':''),'textBtn')}</div>`:'')+
 (!small&&prof().intro&&a.some(t=>t.batch==='starter')?`<div class="hint row">${I('Lightbulb')}<span>مهام بداية مقترحة. عدّلها أو استبدلها بخطتك.</span>${btn('unseed','حذف المقترحات','textBtn')}</div>`:'')
}
function taskEditor(t=null,d=today,k=subjects()[0],title=''){
 k=t?.k||k;let choices=subjects(true);if(!choices.includes(k))choices.push(k);
 let last=daily(d).at(-1);let slot=last?mom(Math.min(m2n(last.time)+last.duration+15,1379)):'17:00';
 show(t?'تعديل المهمة':'إضافة مهمة',field('المهمة',input('title',t?.title||title,'text','placeholder="مثلاً، حل موضوع بكالوريا 2025" required maxlength="100" autofocus'))+
 field('المادة',`<select name="k">${join(choices,q=>op(q,sdata[q].name,k))}</select>`)+field('اليوم',datefield('d',t?.d||d))+`<div class="pair">${field('وقت البداية',input('time',t?.time||slot,'time','required'))}${field('المدة بالدقائق',input('duration',t?.duration||45,'number','min="1" max="600" required'))}</div>`,
 f=>{if(!f.title.trim())return notify('اكتب اسم المهمة');let item={...f,title:f.title.trim(),duration:+f.duration};if(m2n(item.time)+item.duration>1440)return notify('تتجاوز المهمة منتصف الليل. عدّل الوقت أو المدة.');let collision=busyAt(f.d,m2n(f.time),+f.duration,t?.id);if(collision){let suggestion=findSlot(f.d,f.time,+f.duration,t?.id);return notify('هذا الوقت محجوز مع '+collision+(suggestion?'، جرّب '+suggestion:''))}if(t)Object.assign(t,item,{batch:t.batch==='starter'?'':t.batch});else addTask(item.title,f.k,f.d,f.time,item.duration);
 if(page==='plan')selectedDay=f.d;if(page==='calendar')calendarDay=f.d;
 after((t?'تم التعديل':'أضيفت المهمة')+' · '+fmt(f.d,false))},t?'حفظ التعديل':'إضافة المهمة','',t?ib('removeTask:'+t.id,'Trash2','حذف المهمة','icon-btn danger'):'')
}
function taskActions(t){show('خيارات المهمة',`<h3>${esc(t.title)}</h3><div class="dialogList">${join([['work','Play','التركيز على هذه المهمة'],['edit','Pencil','تعديل المهمة'],['tomorrow','CalendarPlus','تأجيل ليوم واحد'],['duplicate','Copy','تكرار في اليوم الموالي'],['removeTask','Trash2','حذف المهمة']],([a,i,x])=>btn(a+':'+t.id,I(i)+x,a==='removeTask'?'danger':''))}</div>`)}
function weekDates(d){return range(7).map(i=>add(week(d),i))}
function plan(){
 let dates=weekDates(selectedDay),overdue=prof().tasks.filter(t=>!t.done&&t.d<today).sort((a,b)=>a.d.localeCompare(b.d));
 return `<div class="row spread wrap"><div class="actions wrap">${btn('generate:'+selectedDay,I('WandSparkles',18)+'خطة أسبوعية','primary')}${btn('ics:plan',I('Download',18)+'تصدير المهام','secondary')}${ib('sheet','Printer','طباعة جدول الأسبوع','secondary sq')}</div>${tabs([['day','يوم'],['week','أسبوع'],['late','متأخرة ('+overdue.length+')']],weekView,'planview')}</div>
 <section class="panel">${weekView==='late'?heading('المهام المتأخرة')+(overdue.length?join([...new Set(overdue.map(t=>t.d))],d=>`<h3 class="groupLabel">${longDate(d)}</h3>${tasksRows(daily(d).filter(t=>!t.done))}`):empty('لا مهام متأخرة.','', 'CircleCheck')):
 `<div class="row spread wrap"><div class="actions">${ib('week:-1','ChevronRight','الأسبوع السابق','secondary sq')}<b>${fmt(dates[0],false)} – ${fmt(dates[6])}</b>${ib('week:1','ChevronLeft','الأسبوع التالي','secondary sq')}</div>${btn('day:'+today,'اليوم','soft sm')}</div>
 <div class="weekday">${join(dates,d=>btn('day:'+d,`<span>${days[dow(d)]}</span><b>${day(d)}</b><i class="${daily(d).length?'filled':''}"></i>`,d===selectedDay?'chosen':''))}</div>
 ${weekView==='day'?taskPanel(selectedDay):join(dates,d=>`<div class="weekRow">${heading(days[dow(d)]+' '+fmt(d,false),ib('add:'+d,'Plus','إضافة مهمة','soft sq'))}${tasksRows(daily(d))||''}</div>`)}`}</section>${prof().plan?btn('undoPlan',I('Undo2',17)+'التراجع عن آخر خطة مقترحة','secondary self'):''}`
}
const modes=['تركيز','راحة قصيرة','راحة طويلة'], seconds=()=>S.timer.lengths[S.timer.mode]*60;
let audioCtx;
function initSound(){try{if(S.timer.sound){audioCtx??=new AudioContext();audioCtx.resume()}}catch{}}
function playSound(){if(!audioCtx||!S.timer.sound)return;try{[523,659,784].forEach((freq,i)=>{let o=audioCtx.createOscillator(),v=audioCtx.createGain(),at=audioCtx.currentTime+i*.19;o.frequency.value=freq;o.connect(v);v.connect(audioCtx.destination);v.gain.setValueAtTime(.09,at);v.gain.exponentialRampToValueAtTime(.0001,at+.6);o.start(at);o.stop(at+.65)})}catch{}}
const resetClock=(m=S.timer.mode)=>{S.timer.mode=m;S.timer.until=0;S.timer.remaining=seconds()};
function playPause(){
 let T=S.timer;
 if(T.until){T.remaining=Math.max(1,Math.ceil((T.until-Date.now())/1000));T.until=0}
 else{initSound();T.until=Date.now()+T.remaining*1000}
 after()
}
function tick(){
 trialTick();
 let now=Date.now(),T=S.timer,d=dayOf(now);
 if(d!==today){today=d;render();return}
 if($('#u0')){
   let s=Math.max(0,Math.ceil((Date.parse(deadline()+'T'+S.targetTime+':00+01:00')-now)/1000));
   [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].forEach((v,i)=>{let e=$('#u'+i);if(e.textContent!==pad(v))e.textContent=pad(v)});
   if(!s)$('#countTitle').textContent='وصلنا إلى الموعد المحدّد'
 }
 let remaining=T.until?Math.ceil((T.until-now)/1000):T.remaining;
 if(remaining<=0){
   const was=T.mode,task=taskBy(prof().linked);
   if(!was)S.logs.push({d:dayOf(T.until||now),len:T.lengths[0],profile:profileKey(),title:task?.title||'تركيز حر'});
   resetClock(was?0:1);
   if(!was&&todayLogs().length%4===0)resetClock(2);
   playSound();save();if(['home','stats','focus'].includes(page))render();else $('#mini').innerHTML='';
   notify(was?'انتهت الراحة. هل أنت مستعد لحصة أخرى؟':'أحسنت! سُجّلت الجلسة. خذ استراحة.');return
 }
 let digits=mom(remaining);
 if($('#clock')){
   $('#clock').textContent=digits;
   $('#arc').setAttribute('stroke-dashoffset',100*(1-remaining/seconds()));
 }
 if($('#mini')&&!$('#clock')){
   if(T.until||(!T.until&&T.remaining<seconds())){
     if(!$('.miniClock'))$('#mini').innerHTML=btn('go:focus',I('Timer',18)+'<bdi></bdi>','miniClock','العودة إلى المؤقت');
     $('.miniClock bdi').textContent=digits
   }else $('#mini').innerHTML=''
 }
}
function timerPanel(small=false){
 let T=S.timer;
 return `<section class="panel timerPanel ${small?'compact':''}">
 ${heading('مؤقّت التركيز',ib('timerSettings','SlidersHorizontal','إعدادات المؤقت','icon-btn',19),'Timer')}
 ${tabs(modes.map((v,i)=>[i,v]),T.mode,'mode','timerTabs')}
 <div class="dial"><svg viewBox="0 0 200 200" fill="none" aria-hidden="true"><circle cx="100" cy="100" r="91" stroke="var(--pale)" stroke-width="10"/><circle id="arc" transform="rotate(-90 100 100)" cx="100" cy="100" r="91" pathLength="100" stroke="var(--accent)" stroke-dasharray="100" stroke-dashoffset="0" stroke-linecap="round" stroke-width="10"/></svg><div class="digits"><bdi id="clock">${mom(T.remaining)}</bdi><span>${T.mode?modes[T.mode]:'جلسة '+(todayLogs().length+1)}</span></div></div>
 <div class="timerButtons">${small?ib('go:focus','Maximize2','فتح صفحة التركيز','secondary sq'):ib('sound',T.sound?'Volume2':'VolumeX','تبديل صوت التنبيه','secondary sq')}
 ${btn('play',I(T.until?'Pause':'Play',18)+(T.until?'إيقاف مؤقت':T.remaining!==seconds()?'متابعة':T.mode?'ابدأ الراحة':'ابدأ التركيز'),'primary play')}
 ${ib('reset','RotateCcw','إعادة ضبط المؤقت','secondary sq')}</div>
 </section>`
}
function timerSettings(){show('إعدادات المؤقّت',`<p class="muted">المدد بالدقائق. تعديل المدة يعيد ضبط الجلسة الحالية.</p>${join(modes,(m,i)=>field(m,input('m'+i,S.timer.lengths[i],'number','min="1" max="180" required')))}${toggle('sound','تنبيه صوتي عند انتهاء الوقت',S.timer.sound)}`,f=>{const l=[+f.m0,+f.m1,+f.m2];S.timer.sound=!!f.sound;let reset=l[S.timer.mode]!==S.timer.lengths[S.timer.mode];S.timer.lengths=l;if(reset)resetClock();initSound();after('تم ضبط المؤقّت')})}
function focus(){
 let logs=todayLogs(),t=taskBy(prof().linked);
 return `<div class="two focusPage">${timerPanel()}<div class="stack"><section class="panel">${heading('مهمّة الجلسة','','Target')}${field('اربط الجلسة بمهمة من مخططك',`<select id="linkTask">${op('','تركيز حر',prof().linked)}${join(prof().tasks.filter(q=>!q.done||q===t).sort((a,b)=>a.d.localeCompare(b.d)),q=>op(q.id,fmt(q.d,false)+' · '+q.title,prof().linked))}</select>`)}
 ${t?`<div class="row spread topGap"><span>${sdata[t.k].name}</span>${btn('done:'+t.id,t.done?'إلغاء الإنجاز':'تمّ إنجاز المهمة','soft')}</div>`:btn('add:'+today,I('Plus',17)+'مهمة جديدة','textBtn topGap')}</section>
 <section class="panel">${heading('جلسات اليوم',pill(logs.reduce((a,l)=>a+l.len,0)+' د','mint'),'Clock3')}${logs.length?join([...logs].reverse(),l=>`<div class="simple row spread"><span>${esc(l.title)}</span><b>${l.len} د</b></div>`):empty('ستظهر هنا كل جلسة تركيز تكملها اليوم.','','Coffee')}</section></div></div>`
}
function weeklyStats(){
 let dates=weekDates(today),a=prof().tasks.filter(t=>dates.includes(t.d)),f=S.logs.filter(l=>l.profile===profileKey()&&dates.includes(l.d));
 let counts=dates.map(d=>a.filter(t=>t.d===d&&t.done).length),max=Math.max(...counts,1);
 return `<div class="miniStats"><div><b>${counts.reduce((a,b)=>a+b,0)} / ${a.length}</b><span>مهام منجزة</span></div><div><b>${f.reduce((a,l)=>a+l.len,0)} د</b><span>وقت التركيز</span></div></div>
 <div class="bars">${join(dates,(d,i)=>`<div class="${today===d?'now':''}"><b>${counts[i]}</b><div><i style="height:${counts[i]/max*100}%"></i></div><small>${days[i]}</small></div>`)}</div>`
}
function stats(){
 const arr=subjects(),sum=arr.reduce((a,k)=>a+topics(k).length,0),c=arr.reduce((a,k)=>a+countDone(k),0);
 return `<div class="two"><section class="panel">${heading('متابعة الدروس',pill(c+' من '+sum),'BookOpen')}${join(arr,k=>btn('go:subjects:'+k,`<span class="row">${subjectTile(k)}<b>${sdata[k].name}</b><span class="end">${countDone(k)} / ${topics(k).length}</span></span>${progress(countDone(k)/Math.max(1,topics(k).length)*100)}`,'subjectLine'))}</section><div class="stack"><section class="panel">${heading('حصيلة الأسبوع','','ChartColumnIncreasing')}${weeklyStats()}</section>${roundsPanel()}${mistakePanel()}</div></div>`
}
function mistakePanel(k=''){
 let notes=prof().mistakes.filter(t=>!k||t.k===k);
 return `<section class="panel">${heading('دفتر الأخطاء',btn('mistake:'+k,I('Plus',16)+'خطأ','soft sm'),'NotebookPen')}
 ${notes.length?join(notes,m=>`<div class="note"><div class="row spread">${pill(sdata[m.k].name,sdata[m.k].tone)}${ib('editMistake:'+m.id,'Pencil','تعديل الخطأ')}</div><b>${esc(m.q)}</b><p>${esc(m.a)}</p>${btn('fix:'+m.id,I(m.ok?'CircleCheck':'Circle',18)+(m.ok?'تمت المراجعة':'راجعت التصحيح'),'textBtn')}</div>`):'<p class="muted">سجّل الخطأ وطريقة تصحيحه لتراجعه قبل حلّ الموضوع التالي.</p>'}</section>`
}
function study(){
 if(detail&&subjects(true).includes(detail))return subjectPage(detail);
 return `<div class="row spread wrap"><p class="muted">تابع المحاور التي راجعتها في كل مادة.</p><div class="actions wrap">${btn('go:review',I('Brain',18)+'مراجعة اليوم','primary')}${btn('cards:all',I('Layers3',18)+'بطاقات المراجعة','secondary')}</div></div>
 <div class="gridCards">${join(subjects(true),k=>{let s=sdata[k],n=topics(k).length,c=countDone(k);return btn('go:subjects:'+k,`<div class="row spread">${subjectTile(k)}${pill('معامل '+coeff(k),s.tone)}</div><h3>${s.name}</h3><div class="row spread muted"><span>${c} من ${n} محاور</span><b>${n?Math.round(c/n*100):0}%</b></div>${progress(n?c/n*100:0)}`,'panel subjectCard '+s.tone)})}</div>
 <div class="hint">${I('Info',19)}هذه محاور مقترحة لتنظيم المراجعة. أضف محاورك أو أخفِ ما لا يدخل في برنامجك مع الأستاذ.</div>${mistakePanel()}`
}
function subjectPage(k){
 let s=sdata[k],a=topics(k),hidden=prof().hidden.some(n=>n.startsWith(k+'|'));
 return `<div class="actions wrap">${btn('go:subjects',I('LayoutDashboard',18)+'كل المواد','secondary')}${btn('quiz:'+k,I('Brain',18)+'اختبر نفسك','soft')}${btn('cards:'+k,I('Layers3',18)+'بطاقات المراجعة','primary')}</div>
 <div class="two"><div class="stack"><section class="panel"><div class="row spread"><h2>${subjectTile(k)}${s.name}</h2>${pill('معامل '+coeff(k))}</div><p class="hint">${s.method}</p>
 ${heading('محاور المراجعة',pill(countDone(k)+' / '+a.length,'mint'))}${progress(countDone(k)/Math.max(1,a.length)*100)}
 ${join(a,(t,i)=>`<div class="topic row">${btn('topic:'+i,`<span class="check ${completed(k,t)?'filled':''}">${completed(k,t)?I('Check',15):''}</span><span>${esc(t)}</span>`,'row flexFill '+(completed(k,t)?'struck':''),'',`role="checkbox" aria-checked="${completed(k,t)}"`)}
 ${ib('schedule:'+i,'CalendarPlus','برمجة مراجعة','icon-btn',19)}${ib('hideTopic:'+i,'X','إخفاء المحور','icon-btn',16)}</div>`)}
 <div class="actions wrap topGap">${btn('newTopic',I('Plus',16)+'إضافة محور','soft sm')}${hidden?btn('restoreTopics','إظهار المخفي','textBtn'):''}</div>
 </section>${mistakePanel(k)}</div>
 <div class="stack"><section class="panel">${heading('مصادر المادة','','BookMarked')}${s.slug?`${ext(DZ+'3as/'+s.slug,I('BookOpen')+'الدروس والتمارين')}${ext(DZ+'bac/'+s.slug,I('Files')+'مواضيع الباك وحلولها')}`:k==='pe'?ext(ONEC,'بوابة الديوان'):ext(ARTS,'أرشيف المواد المشتركة لشعبة الفنون')}
 ${directPapers(k)}${ext(DZ+'channels',I('Video')+'دليل القنوات التعليمية')}${btn('subjectLib:'+k,I('LibraryBig')+'عرض المكتبة','textBtn topGap')}</section>
 <section class="panel">${heading('ملاحظاتي','','StickyNote')}<textarea id="note" rows="6" maxlength="12000" placeholder="قوانين، أفكار أو أسئلة للأستاذ…" aria-label="ملاحظاتي">${esc(prof().notes[k]||'')}</textarea><small id="saved">تُحفظ تلقائيًا على هذا الجهاز</small></section></div>
 </div>`
}
function noteEditor(k,m,isCard=false){
 show(isCard?'بطاقة مراجعة جديدة':m?'تعديل التصحيح':'إضافة خطأ',field('المادة',`<select name="k">${join(subjects(true),q=>op(q,sdata[q].name,k))}</select>`)+field(isCard?'السؤال':'الخطأ أو السؤال',input('q',m?.q,'text','maxlength="200" required'))+field(isCard?'الجواب':'التصحيح',`<textarea rows="4" name="a" maxlength="1600" required>${esc(m?.a||'')}</textarea>`),f=>{
 if(!f.q.trim()||!f.a.trim())return notify('أكمل الحقول');
 if(isCard)prof().cards.push({...f,id:id()});else if(m)Object.assign(m,f);else prof().mistakes.unshift({...f,id:id(),ok:false});
 after('تم الحفظ');if(isCard)cards(f.k,true)
 },'حفظ','',m?ib('deleteMistake:'+m.id,'Trash2','حذف الخطأ','icon-btn danger'):'')
}
function cards(k,custom=false,preset=null){
 let list=allCards(k),ordered=k==='all'?shuffled(list):list;
 if(custom)ordered=[...list.filter(c=>c.id).reverse(),...list.filter(c=>!c.id)];
 flash={k,deck:preset||ordered,i:0,missed:[],reveal:false};cardView()
}
function cardView(){
 let {k,deck,i,missed,reveal}=flash,c=deck[i];
 show('بطاقات المراجعة',c?`<div class="row spread">${pill(sdata[c.k].name,sdata[c.k].tone)}<bdi>${i+1} / ${deck.length}</bdi></div>${progress(i/deck.length*100)}
 <div class="flash"><h3 dir="auto">${esc(c.q)}</h3>${reveal?`<p dir="auto">${esc(c.a)}</p>`:''}</div>
 <div class="actions center">${reveal?btn('rating:again','أراجعها مجددًا','secondary')+btn('rating:ok',I('Check',17)+'عرفت الجواب','primary'):btn('reveal',I('Eye',18)+'إظهار الإجابة','primary')}</div>
 <div class="row spread topGap">${btn('newCard:'+c.k,I('Plus',16)+'بطاقتي الخاصة','textBtn')}${c.id?ib('deleteCard:'+c.id,'Trash2','حذف بطاقتي'):''}</div>`:`<div class="flash">${I('Trophy',50)}<h3>عرفت ${i-missed.length} من ${i}</h3></div><p class="littleHint">حُفظت مواعيد المراجعة. ستعود البطاقات الصعبة غدًا.</p><div class="actions center wrap">${missed.length?btn('retry','مراجعة البطاقات الصعبة','primary'):''}${btn('cards:'+k,'إعادة الجولة','secondary')}${btn('go:review','المواعيد القادمة','soft sm')}</div>`)
}

function resources(){
 const arr=[],push=(key,title,type,source,url,k='')=>arr.push({key,title,type,source,url,k});
 push('stream'+S.stream,'حوليات شعبة '+stream()[0],'past',S.stream===6?'مجمّع البكالوريا · مواد مشتركة':'موقع الدراسة الجزائري',stream()[2]?ED+'stream/'+stream()[2]+'/':ARTS);
 push('maps','ملخّصات وخرائط ذهنية','lessons','DzExams',DZ+'summaries/3as');
 push('videos','القنوات التعليمية حسب المادة','video','DzExams',DZ+'channels');
 for(const k of subjects()){
  const s=sdata[k];
  if(s.slug){
    push('l'+k,'دروس وتمارين · '+s.name,'lessons','DzExams',DZ+'3as/'+s.slug,k);
    push('p'+k,'مواضيع وحلول · '+s.name,'past','DzExams',DZ+'bac/'+s.slug,k);
  }else push('p'+k,'مواضيع المواد المشتركة للفنون','past','مجمّع البكالوريا',ARTS,k);
  push('v'+k,'شرح بالفيديو · '+s.name,'video','بحث في يوتيوب', 'https://www.youtube.com/results?search_query='+encodeURIComponent('بكالوريا الجزائر 3 ثانوي '+stream()[0]+' دروس '+s.name),k);
 }
 if(S.stream!==6)for(let y=2026;y>=2008;y--){push('y'+S.stream+'-'+y,'بكالوريا '+y+' · '+stream()[0],'past','أرشيف الشعبة · موقع الدراسة',archiveUrl(y));arr.at(-1).yr=y}
 push('exam','بوابة البكالوريا','official','الديوان الوطني للامتحانات والمسابقات',ONEC);
 push('cal','بلاغ الاختبارات والعطل 2026–2027','official','وزارة التربية الوطنية',MINCAL);
 push('gov','بيانات وزارة التربية الوطنية','official','وزارة التربية الوطنية',GOV);
 push('parent','فضاء الأولياء','official','وزارة التربية الوطنية','https://awlyaa.education.dz/');
 push('uni','التوجيه والتسجيل الجامعي','official','وزارة التعليم العالي والبحث العلمي','https://www.mesrs.dz/');
 push('circulaire','المنشور الرقمي للتوجيه الجامعي','official','تحقّق من دورة المنشور المعروضة','https://circulaire.mesrs.dz/');
 push('uni2','التسجيلات الجامعية الأولية','official','بوابة التوجيه الجامعي','https://orientation-esi.dz/');
 push('video2','فيديوهات الدعم والمراجعة','video','أستاذنا','https://ostadna.com/videos/');
 let fav=[...S.refs,...arr.slice(0,3),...paperResources(),...arr.slice(3)];
 for(let k of S.favorites)if(!fav.some(l=>l.key===k)){
    const sub=sdata[k.slice(1)];
    if(sub?.slug&&['l','p'].includes(k[0]))fav.push({key:k,type:k[0]==='p'?'past':'lessons',title:sub.name+' · '+(k[0]==='p'?'مواضيع وحلول':'دروس وتمارين'),source:'DzExams',url:DZ+(k[0]==='p'?'bac/':'3as/')+sub.slug,k:sub.k});
 }
 return fav
}
const linkTypes={all:'الكل',past:'مواضيع وحلول',lessons:'دروس وملخّصات',video:'فيديوهات',official:'مواقع رسمية',mine:'روابطي',fav:'المحفوظات'};
function library(){
 return `${bookMode==='past'?btn('go:practice',I('Timer',18)+'محاكاة باك مع التوقيت','soft self'):''}<section class="panel libPanel"><div class="actions wrap">
 <label class="find flexFill">${I('Search')}${input('q',searchTerm,'search','id="search" aria-label="البحث في المكتبة" placeholder="ابحث باسم المادة أو سنة الباك…"')}</label>
 <select id="filter" aria-label="تصفية بالمادة">${op('','كل المواد',subFilter)}${join(subjects(),k=>op(k,sdata[k].name,subFilter))}</select>
 ${btn('link',I('Plus',17)+'إضافة رابط','primary')}</div>
 ${tabs(Object.entries(linkTypes),bookMode,'lib','wrapTabs')}
 </section><div id="libResults"></div>`
}
function updateLinks(){
 const normalize=s=>s.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).toLowerCase().normalize('NFKD').replace(/[\u064b-\u065fـ]/g,'').replace(/ة/g,'ه');
 let match=normalize(searchTerm.trim()).split(/\s+/),arr=resources().filter(l=>(bookMode==='all'||bookMode==='fav'&&S.favorites.includes(l.key)||bookMode===l.type)&&(!subFilter||subFilter===l.k||(!l.k&&l.key.startsWith('y')&&!paperPair(l.yr,subFilter)))&&match.every(part=>normalize(l.title+' '+l.source+' '+linkTypes[l.type]+' '+(sdata[l.k]?.name||'')).includes(part)));
 const icons={past:['Files','purple'],lessons:['BookOpen','mint'],official:['Landmark','blue'],mine:['Link2','orange'],video:['CirclePlay','rose']};
 $('#libResults').innerHTML=arr.length?`<div class="row spread tinyGap"><b>${arr.length} مصدرًا</b><small>الروابط الخارجية تحتاج اتصالًا بالإنترنت</small></div><div class="gridCards links">${join(arr,l=>linkTile(l,icons))}</div>`:empty('لا توجد مصادر مطابقة هنا.',btn('clearSearch','عرض كل المصادر','soft'),'Search')
}
function newLink(){
 show('إضافة رابط للمكتبة',field('العنوان',input('title','','text','required maxlength="100"'))+field('رابط الموقع',input('url','','url','dir="ltr" required placeholder="https://…" maxlength="2000"'))+field('المادة',`<select name="k">${op('','عام','')}${join(subjects(),k=>op(k,sdata[k].name,subFilter))}</select>`),f=>{
 let url;try{url=new URL(f.url)}catch{}if(!url||url.protocol!=='https:')return notify('أدخل رابطًا يبدأ بـ https://');
 S.refs.unshift({...f,key:id(),type:'mine',source:url.hostname});bookMode='mine';subFilter='';searchTerm='';after('حُفظ الرابط')
 })
}
function events(){
 return [...school.map(([title,d,end,type,icon,tone,note,dates])=>({title,d,end,type,icon,tone,note,dates})),
 {title:'بكالوريا '+deadline().slice(0,4),d:deadline(),end:deadline(),type:'target',icon:'GraduationCap',tone:'purple',note:(S.customDate?'موعد شخصي':'هدف تقديري غير رسمي')+' · '+S.targetTime},
 ...S.events.map(e=>({...e,icon:'CalendarDays',type:'mine',tone:'mint'}))].sort((a,b)=>a.d.localeCompare(b.d))
}
const upcoming=()=>events().filter(e=>e.type==='holiday'?e.end>today:e.end>=today);
const activeOn=(e,d)=>e.d<=d&&d<=e.end&&(!e.dates||e.dates.includes(day(d)))&&(e.type!=='holiday'||d<e.end);
const spanDate=e=>e.d===e.end?fmt(e.d):(e.type==='holiday'?'مساء ':'')+fmt(e.d,e.d.slice(0,4)!==e.end.slice(0,4))+' – '+(e.type==='holiday'?'صباح ':'')+fmt(e.end);
function eventList(a,compact=false){
 return a.length?`<div class="events">${join(a,e=>btn(e.id?'event:'+e.id:e.type==='target'?'deadline':'eventInfo:'+e.d,`${tile(e.icon,e.tone)}<span class="taskCopy"><b>${esc(e.title)}</b><small>${e.dates?'2، 3، 4، 7 و8 مارس 2027':spanDate(e)}</small>${e.startAt&&e.stopAt?`<small><bdi>${esc(e.startAt)} – ${esc(e.stopAt)}</bdi></small>`:''}${e.note&&!e.dates?`<small>${esc(e.note)}</small>`:''}</span>${e.id?I('Pencil',16):e.type==='target'?pill(S.customDate?'شخصي':'تقديري','orange'):e.end<today?pill('انتهى','neutral'):activeOn(e,today)?pill('الآن','mint'):''}`,'eventRow'))}</div>`:empty('لا توجد مواعيد هنا.','','CalendarDays')
}
function calendar(){
 let monthStart=stamp(calendarDay),start=week(monthStart),count=Math.ceil((day(add(moveMonth(monthStart,1),-1))+dow(monthStart))/7)*7,a=events().filter(e=>calFilter==='all'||e.type===calFilter),list=a.filter(e=>activeOn(e,calendarDay)),tasks=daily(calendarDay);
 return `<div class="row spread wrap"><div class="actions">${btn('event',I('CalendarPlus',19)+'إضافة موعد','primary')}${btn('ics:calendar',I('Download',18)+'تصدير الرزنامة','secondary')}</div>${btn('deadline',I('PencilLine',16)+'موعد العدّاد','textBtn')}</div>
 <section class="panel">
 <div class="row spread wrap"><div class="actions">${ib('month:-1','ChevronRight','الشهر السابق','secondary sq')}<h2>${months[mon(monthStart)]} ${calendarDay.slice(0,4)}</h2>${ib('month:1','ChevronLeft','الشهر التالي','secondary sq')}</div>${btn('pick:'+today,'اليوم','soft sm')}</div>
 <div class="month">${join(days,d=>`<small>${d}</small>`)}${join(range(count),i=>{let d=add(start,i),ev=a.filter(e=>activeOn(e,d)),ts=daily(d);
 return btn('pick:'+d,`<b>${day(d)}</b><span>${join(ev.slice(0,2),e=>`<i class="${e.type}"></i>`)}${ts.length?'<i class="tasks"></i>':''}</span>`,[mon(d)!==mon(monthStart)?'off':'',d===today?'today':'',calendarDay===d?'selected':'',ev.some(e=>e.type==='holiday')?'hol':''].join(' '),fmt(d))})}</div>
 <div class="legend">${join([['holiday','العطل'],['exam','الاختبارات'],['target','العدّاد'],['mine','مواعيدي'],['tasks','المهام']],([k,t])=>`<span><i class="${k}"></i>${t}</span>`)}</div>
 <div class="picked">${heading(longDate(calendarDay),btn('add:'+calendarDay,I('Plus',16)+'مهمة','soft sm'))}
 ${list.length?eventList(list):''}${tasks.length?tasksRows(tasks):''}${!list.length&&!tasks.length?'<p class="muted">لا توجد مهام أو مواعيد في هذا اليوم.</p>':''}</div>
 </section>
 <section class="panel">${heading('رزنامة السنة الدراسية 2026–2027')}${tabs([['all','الكل'],['holiday','العطل'],['exam','الاختبارات'],['mine','مواعيدي']],calFilter,'calFilter','wrapTabs')}
 ${eventList(a)}
 ${['holiday','all'].includes(calFilter)?'<p class="hint">عطلة الصيف تبدأ بعد انتهاء اختبارات الفصل الثالث والاستدراك والتصحيح الجماعي وفق تنظيم المؤسسة. انتبه لمواعيد البكالوريا الخاصة بك.</p>':''}
 <div class="actions wrap">${ext(MINCAL,I('Link2',18)+'بلاغ وزارة التربية','textBtn')}${ext('https://raji3dz.com/calendrier-scolaire/','تفصيل الاختبارات حسب المستوى','textBtn')}</div>
 <small>آخر مراجعة للمواعيد المدرسية 20 ديسمبر 2026. راجع بلاغات الوزارة لأي تعديل.</small></section>`
}
function moveMonth(d,n){let t=iso(stamp(d));t.setUTCMonth(t.getUTCMonth()+n);return t.toISOString().slice(0,10)}
function eventEditor(e){
 show(e?'تعديل الموعد':'إضافة موعد',field('الموعد',input('title',e?.title||'','text','required maxlength="90" placeholder="اختبار تجريبي، سحب الاستدعاء…"'))+`<div class="pair">${field('من',datefield('d',e?.d||calendarDay))}${field('إلى',datefield('end',e?.end||calendarDay))}</div>`+`<div class="pair">${field('ساعة البداية (اختياري)',input('startAt',e?.startAt||'','time'))}${field('ساعة النهاية',input('stopAt',e?.stopAt||'','time'))}</div>`+field('الملاحظات',input('note',e?.note||'','text','maxlength="140"')),f=>{
 if(f.end<f.d)return notify('تاريخ النهاية يسبق البداية');
 if((f.startAt||f.stopAt)&&(!f.startAt||!f.stopAt||f.stopAt<=f.startAt||f.end!==f.d))return notify('للموعد الموقّت اختر يومًا واحدًا وساعة نهاية بعد البداية.');
 if(f.startAt&&daily(f.d).some(t=>m2n(t.time)<m2n(f.stopAt)&&m2n(t.time)+t.duration>m2n(f.startAt)))return notify('الوقت يتداخل مع مهمة مبرمجة. عدّل التوقيت أو انقل المهمة أولًا.');
 if(!f.title.trim())return notify('أدخل اسم الموعد');
 if(e)Object.assign(e,f);else S.events.push({id:id(),...f});calendarDay=f.d;calFilter='all';after('تم حفظ الموعد')
 },'حفظ الموعد','',e?ib('removeEvent:'+e.id,'Trash2','حذف الموعد','icon-btn danger'):'');
 $('#editor [name=d]').onchange=ev=>{let end=$('#editor [name=end]');if(!e||end.value<ev.target.value)end.value=ev.target.value};
}
function dateEditor(){
 show('موعد العدّ التنازلي',`<p class="hint">6 جوان 2027 على الساعة 08:00 هدف مؤقت للمراجعة، ولم نتحقق من موعد رسمي لباك 2027. بعد صدور البلاغ، أدخل التاريخ والساعة يدويًا.</p>${field('التاريخ',datefield('d',deadline()))}${field('الساعة بتوقيت الجزائر',input('time',S.targetTime,'time','required'))}${ext(GOV,I('Link2',17)+'بيانات وزارة التربية الوطنية','textBtn')}`,f=>{S.customDate=f.d;S.targetTime=f.time;after('تم تحديث العدّاد')},'اعتماد الموعد','',btn('resetDate','استعادة التقدير','textBtn'))
}
function download(filename,data,type){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function ics(which){
 const fmtD=d=>d.replaceAll('-',''),ut=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z', escapeICS=s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,c=>'\\'+c),out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Masar Bac//DZ//AR','CALSCALE:GREGORIAN'];
 function event(key,title,dt,dtend){out.push('BEGIN:VEVENT','UID:'+key+'@masar-bac.dz','DTSTAMP:'+ut(new Date()),'SUMMARY:'+escapeICS(title),dt,dtend,'END:VEVENT')}
 if(which==='plan'){
  if(!prof().tasks.length)return notify('أضف مهام أولًا');
  prof().tasks.forEach(t=>{let d=new Date(t.d+'T'+t.time+':00+01:00');event(t.id,t.title+' · '+sdata[t.k].name,'DTSTART:'+ut(d),'DTEND:'+ut(new Date(+d+t.duration*60000)))})
 }else events().forEach(e=>{
   if(e.startAt&&e.stopAt){const dt=t=>ut(new Date(e.d+'T'+t+':00+01:00'));return event(e.id,e.title+(e.note?' · '+e.note:''),'DTSTART:'+dt(e.startAt),'DTEND:'+dt(e.stopAt))}
   if(e.type==='target'){let d=new Date(e.d+'T'+S.targetTime+':00+01:00');return event('target',e.title+' · '+e.note,'DTSTART:'+ut(d),'DTEND:'+ut(new Date(+d+3600000)))}
   let dates=e.dates?e.dates.map(n=>e.d.slice(0,8)+pad(n)):[e.d];
   dates.forEach(d=>event(e.id||d,e.title+(e.type==='holiday'?' · '+spanDate(e):e.note?' · '+e.note:''),'DTSTART;VALUE=DATE:'+fmtD(d),'DTEND;VALUE=DATE:'+fmtD(e.type==='holiday'?e.end:add(e.dates?d:e.end,1))))
 });
 out.push('END:VCALENDAR');download('masar-'+which+'.ics',out.join('\r\n')+'\r\n','text/calendar;charset=utf-8')
}

function calc(){
 let p=prof(),w=weights();
 return `<div class="two"><section class="panel">
 ${heading(stream()[0],btn('branch','تغيير الشعبة','textBtn'),'Calculator')}
 <div class="toggles">${toggle('exempt','إعفاء من التربية البدنية',p.exempt)}${toggle('tam','أدرس الأمازيغية',p.tam)}${p.tam?toggle('bonus','احتساب ما فوق 10 فقط كنقاط إضافية للأمازيغية',p.bonus):''}</div>
 <div class="marks"><div class="markRow labels"><span>المادة</span><span>المعامل</span><span>العلامة /20</span></div>${join(Object.keys(w),k=>`<div class="markRow"><span>${sdata[k].name}</span>${input('c_'+k,coeff(k),'number',`step="1" min="1" max="20" required aria-label="معامل ${sdata[k].name}" dir="ltr"`)}${input('m_'+k,p.marks[k]??'','number',`min="0" max="20" placeholder="—" step="any" aria-label="علامة ${sdata[k].name}" dir="ltr"`)}</div>`)}</div>
 <div class="row spread wrap topGap">${btn('clearMarks',I('Trash2',17)+'مسح العلامات','textBtn danger')}${btn('resetCoef','استعادة المعاملات','textBtn')}</div>
 </section><div class="stack calcSide">
 <section class="panel">${heading('معدلي التقديري','','Target')}<div id="results" aria-live="polite"></div>${btn('goal',I('PencilLine',17)+'تعديل الهدف','soft full')}${btn('scenario',I('Calculator',17)+'جرّب علامة أخرى','secondary full topGap')}</section>
 <section class="panel">${heading('كيف نحسبه؟','','Info')}<p>نضرب كل علامة في معاملها، ثم نقسم مجموع النقاط على مجموع معاملات المواد المحتسبة. الخانات الفارغة مستبعدة من المعدل الجزئي.</p>
 <p class="hint">المعاملات مرجعية وتقبل التعديل. طابقها مع كشفك، خصوصًا ${S.stream===6?'مادة الاختصاص الفني و':''}طريقة حساب الأمازيغية. النتيجة للتخطيط فقط.</p>
 ${ext(S.stream===6?'https://calculbacalgerie.com/streams/arts/':'https://baczone.app/calculate',I('Link2',18)+'مرجع المعاملات','textBtn')}</section></div></div>`
}
function calcResults(){
 let p=prof(),points=0,total=0,ungraded=0,count=0,missingBonus=false,all=Object.keys(weights());
 if($$('.marks input').some(el=>!el.validity.valid)){$('#results').innerHTML='<p class="hint danger">العلامة بين 0 و20. المعامل عدد صحيح بين 1 و20.</p>';return}
 for(let k of all){
   let w=coeff(k),v=p.marks[k],bonus=k==='tam'&&p.bonus;
   if(v==null){if(bonus)missingBonus=true;else ungraded+=w;continue}
   count++;
   if(bonus)points+=Math.max(v-10,0)*w;else{total+=w;points+=v*w}
 }
 let avg=total?points/total:0,needed=ungraded?(S.target*(total+ungraded)-points)/ungraded:0;
 $('#results').innerHTML=`<div class="avg"><bdi>${total?avg.toFixed(2):'—'} <em>/ 20</em></bdi><span>${count===all.length?'كل العلامات':count?'معدل جزئي':'أدخل علامة للبدء'}</span></div>
 ${progress(Math.min(avg/20*100,100))}<div class="row spread topGap"><span>معدل الهدف</span><strong>${S.target} / 20</strong></div>
 <div class="simple row spread"><span>المواد المدخلة</span><bdi>${count} / ${all.length}</bdi></div>
 <div class="simple row spread"><span>النقاط الموزونة</span><b>${num(points)}</b></div><div class="simple row spread"><span>مجموع المعاملات المحتسبة</span><b>${total}</b></div>
 <p class="hint">${ungraded?(needed>20?'الهدف يتجاوز المتاح بالعلامات الحالية. جرّب تحسين علامة في مادة ذات معامل كبير.':needed<=0?'بلغت نقاط هدفك. أكمل بقية الخانات لمعرفة التقدير النهائي.':'تحتاج إلى متوسط موزون '+(Math.ceil((needed-1e-8)*100)/100).toFixed(2)+' في المواد المتبقية لتبلغ هدفك.'):avg>=S.target?'بلغت هدفك بهذه العلامات.':'الفارق عن هدفك '+(S.target-avg).toFixed(2)+' نقطة.'}${missingBonus?' لم تُحتسب بعد نقاط الأمازيغية الإضافية.':''}</p>`
}
function guidePage(){
 let all=guide.flatMap(g=>g[3]),n=S.checks.filter(c=>all.includes(c)).length;
 return `<section class="panel">${heading('خطوات الترشح',pill(n+' / '+all.length),'ClipboardCheck')}${progress(n/all.length*100)}
 <div class="topGap">${tabs([['school','متمدرس'],['free','مترشح حر']],S.candidate,'candidate')}</div><p class="hint">${S.candidate==='school'?'ابدأ من إدارة الثانوية. تأكّد معها من تسجيلك وكيفية استلام معلومات الحساب ومراجعة البيانات.':'تابع بوابة الديوان ومديرية التربية لولايتك. تحقّق من شروط دورتك، وفترات التسجيل والمراجعة واختبار التربية البدنية أو الإعفاء.'} احتفظ بمعلومات الدخول في مكان آمن خارج التطبيق.</p>
 <div class="actions wrap">${ext(ONEC,I('Globe',18)+'بوابة البكالوريا','primary')}${ext(GOV,I('Landmark',18)+'بلاغات الوزارة','secondary')}${ext('https://awlyaa.education.dz/','فضاء الأولياء','secondary')}</div>
 </section>
 <div class="gridCards guideGrid">${join(guide,([title,icon,txt,checks],i)=>`<section class="panel">${heading(title,'',icon)}<p>${txt}</p>${join(checks,(q,j)=>btn('guideCheck:'+i+':'+j,`<span class="check ${S.checks.includes(q)?'filled':''}">${S.checks.includes(q)?I('Check',16):''}</span>${q}`,'row guideLine','',`role="checkbox" aria-checked="${S.checks.includes(q)}"`))}
 ${i===4?ext('https://www.mesrs.dz/','وزارة التعليم العالي','textBtn topGap'):i===2?btn('go:calendar','إضافة المواعيد إلى رزنامتي','textBtn topGap'):''}</section>`)}
 <section class="panel">${heading('تدريب بموضوع سابق','','Files')}<p>اختر موضوعًا من شعبتك وحدّد مدة الحلّ المكتوبة في الورقة. أبعد التصحيح إلى أن تنتهي. بعدها قارن الخطوات وسجّل سبب كل خطأ وحدّد له موعد مراجعة جديدًا.</p><div class="actions wrap">${btn('go:practice','محاكاة الباك','soft')}${btn('mistake','سجّل خطأ','secondary')}</div></section></div>
 <p class="hint">هذا دليل تحضير شخصي. الآجال والوثائق والشروط تُؤخذ من بلاغات الدورة واستدعائك. التطبيق لا يتولّى التسجيل ولا يطلب كلمة مرور أو رقم مترشح.</p>`
}
function streamChoice(i){
 let a=streams[i][4];
 return a?field(i===5?'اللغة الأجنبية الثالثة':'التخصص',`<select name="spec">${join(a,k=>op(k,sdata[k].name,S.specs[i]))}</select>`):''
}
function branchEditor(){
 show('اختر شعبتك',`<div class="branchList">${join(streams,([name,i],j)=>`<label><input type="radio" name="stream" value="${j}" ${S.stream===j?'checked':''}>${I(i,20)}<b>${name}</b>${I('Check',19)}</label>`)}</div><div id="spec">${streamChoice(S.stream)}</div>
 <p class="muted">لكل شعبة وتخصص مخطط وملاحظات وعلامات مستقلة. يبقى تقدّمك محفوظًا عند التبديل. تغيير الشعبة يوقف الجلسة الجارية.</p>`,f=>{
 let prev=profileKey();S.stream=+f.stream;if(f.spec)S.specs[S.stream]=f.spec;
 if(prev!==profileKey()){presetPaper=null;resetClock(0);initProfile();detail='';subFilter='';searchTerm='';bookMode='all';selectedDay=today;weekView='day';if(page==='subjects')history.replaceState(null,'','#subjects')}
 after('الشعبة الحالية · '+stream()[0])
 },'تأكيد الاختيار');
 $$('input[name=stream]').forEach(el=>el.onchange=()=>$('#spec').innerHTML=streamChoice(+el.value))
}
function goalEditor(){show('هدفي في الباك',`<div class="goalShape">${drawings.goal}</div>${field('المعدل المستهدف من 20',input('n',S.target,'number','min="0" max="20" step="0.01" required'))}<p class="muted">تبيّن حاسبة المعدل المتوسط المطلوب فيما تبقى من المواد.</p>`,f=>{S.target=+f.n;after('حُفظ هدفك')})}
function profileEditor(){
 show('ملفي الشخصي',field('الاسم الذي تفضّله',input('name',S.name,'text','maxlength="22" placeholder="اختياري" autocomplete="off"'))+field('هدفي في البكالوريا',input('target',S.target,'number','min="0" max="20" step="0.01" required'))+`<p class="muted">تُحفظ بياناتك في هذا المتصفح فقط.</p>`,f=>{S.name=f.name.trim();S.target=+f.target;after('حُفظ ملفك')})
}
function settings(){
 return `${makerBanner()}<div class="two"><section class="panel">${heading('تفضيلاتي','','Settings2')}
 ${join([['profile','UserRound','الاسم والهدف',(S.name||'طالب')+' · '+S.target+' / 20'],['branch','GraduationCap','الشعبة والتخصص',spec()?sdata[spec()].name:stream()[0]],['deadline','CalendarDays','موعد العدّاد',fmt(deadline())],['timerSettings','Timer','مدد المؤقّت',S.timer.lengths.join(' / ')],['theme',S.dark?'Sun':'Moon','المظهر',S.dark?'ليلي':'نهاري']],([a,i,t,s])=>btn(a,I(i)+`<span>${t}</span><small class="end">${esc(s)}</small>`,'settingsRow'))}
 </section><div class="stack"><section class="panel">${heading('الحفظ على الجهاز','','HardDriveDownload')}<p>المهام والنتائج تبقى في هذا المتصفّح. لتغيير الجهاز أو قبل مسح بيانات المتصفح، نزّل نسخة من جميع الشعب ثم استوردها على جهازك.</p><div class="actions wrap">${btn('backup',I('Download',16)+'نسخة احتياطية','primary')}${btn('import',I('Upload',16)+'استيراد','secondary')}<input id="backupFile" type="file" accept=".json,application/json" hidden></div></section>
 <section class="panel">${heading('حول مسار باك','','Info')}<p>أداة مستقلة لتنظيم التحضير لبكالوريا الجزائر. الرزنامة المدرسية تخص موسم 2026–2027 وتُراجع يدويًا. يرجع اعتماد المواعيد والشروط إلى الجهات الرسمية.</p>
 ${btn('go:library:official',I('Landmark',17)+'الروابط الرسمية','textBtn')}${ext('licenses.txt','تراخيص الخطوط والأيقونات','textBtn topGap')}</section></div></div>`
}
function ask(t,body,fn,action='حذف'){show(t,`<p>${body}</p>`,()=>{fn();after()},action)}
function inbox(){
 S.seen=today;save();$('.bell')?.classList.remove('unread');
 let n=daily().filter(t=>!t.done).length;
 show('التنبيهات',`<div class="dialogList">${btn('go:plan',I('ListChecks')+(n?'بقيت لك '+n+' مهام اليوم':'راجع مخطط اليوم'))}${btn('go:review',I('Brain')+(dueTotal()?'حان موعد '+dueTotal()+' من الأسئلة والبطاقات':'ابدأ اختبارًا سريعًا'))}${btn('deadline',I('CalendarClock')+(S.customDate?'العدّاد مضبوط يدويًا':'تاريخ العدّاد تقديري، يمكنك تغييره'))}</div><h3 class="topGap">المواعيد الأقرب</h3>${eventList(upcoming().slice(0,3))}${btn('go:calendar','فتح الرزنامة','soft topGap')}`)
}
function validateBackup(o){
 const fail=()=>{throw Error('bad file')},ok=x=>{if(!x)fail()},arr=a=>{ok(Array.isArray(a));return a},str=v=>typeof v==='string',uid=v=>str(v)&&/^[a-z0-9-]{1,70}$/i.test(v),sub=k=>Object.hasOwn(sdata,k),time=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t),validNum=(n,l=0,h=20)=>Number.isFinite(n)&&n>=l&&n<=h;
 ok(o.version===1&&Number.isInteger(o.stream)&&streams[o.stream]&&str(o.name)&&validNum(o.target)&&(!o.customDate||validDate(o.customDate))&&time(o.targetTime));
 for(let v of ['__proto__','prototype','constructor'])ok(!Object.hasOwn(o,v));
 for(let i of [2,5,6])ok(streams[i][4].includes(o.specs[i]));
 ok(Object.keys(o.specs).every(k=>['2','5','6'].includes(k)));
 for(let name of ['checks','favorites'])ok(arr(o[name]).every(str));
 let tm=o.timer;ok([0,1,2].includes(tm.mode)&&arr(tm.lengths).length===3&&tm.lengths.every(x=>Number.isInteger(x)&&validNum(x,1,180))&&validNum(tm.remaining,1,10800)&&validNum(tm.until,0,Date.now()+11000000));
 for(let ref of arr(o.refs))ok(uid(ref.key)&&str(ref.url)&&new URL(ref.url).protocol==='https:'&&ref.type==='mine'&&!ref.yr&&!ref.answer&&str(ref.title)&&str(ref.source)&&(!ref.k||sub(ref.k)));
 for(let e of arr(o.events))ok(validDate(e.d)&&validDate(e.end)&&e.d<=e.end&&uid(e.id)&&str(e.title)&&str(e.note)&&((!e.startAt&&!e.stopAt)||(e.d===e.end&&time(e.startAt)&&time(e.stopAt)&&e.startAt<e.stopAt)));
 for(let l of arr(o.logs))ok(validDate(l.d)&&validNum(l.len,1,180)&&str(l.title));
 for(let [key,p] of Object.entries(o.profiles)){
   ok(/^[0-6]-[a-z]*$/.test(key));
   checkReview(p,ok,arr,sub,validNum);if(p.startTime)ok(time(p.startTime));
   if(p.trial){let t=p.trial;ok(sub(t.k)&&(t.yr===0||validNum(t.yr,2008,2026))&&validNum(t.len,1,360)&&validNum(t.start,0,1e14)&&validNum(t.end,0,1e14))}
   for(let n of arr(p.history||[]))ok(sub(n.k)&&uid(n.id)&&(n.yr===0||validNum(n.yr,2008,2026))&&validNum(n.grade)&&str(n.note)&&validDate(n.d)&&validNum(n.minutes,1,360))
   for(let a of ['hidden','done'])ok(arr(p[a]).every(str));
   for(let a of ['notes','extras','coef','marks'])for(let [k,v] of Object.entries(p[a])){
     ok(sub(k)&&(a==='extras'?arr(v).every(str):a==='notes'?str(v):validNum(v,a==='coef'?1:0)))
   }
   for(let t of arr(p.tasks))ok(uid(t.id)&&sub(t.k)&&validDate(t.d)&&time(t.time)&&str(t.title)&&validNum(t.duration,1,600));
   for(let m of [...arr(p.cards),...arr(p.mistakes)])ok(uid(m.id)&&sub(m.k)&&str(m.q)&&str(m.a))
 }
 ok(o.profiles[o.stream+'-'+(o.specs[o.stream]||'')]);return o
}
async function importBackup(file){
 if(!file)return;
 try{
   if(file.size>5000000)throw Error();
   let x=validateBackup(JSON.parse(await file.text(),(k,v)=>{if(['__proto__','constructor','prototype'].includes(k))throw Error();return v}));
   ask('استيراد نسخة احتياطية','سيتم استبدال البيانات الحالية على هذا الجهاز ببيانات النسخة المختارة. تأكّد أنك حفظت نسخة مما تحتاجه.',()=>{S=x;resetClock(0);detail='';subFilter='';bookMode='all'},'استيراد البيانات');
 }catch{notify('الملف غير صالح. اختر نسخة JSON من مسار باك.')}
}

function toggleValue(arr,v){let n=arr.indexOf(v);if(n===-1)arr.push(v);else arr.splice(n,1)}
function act(value){
 const [a,b,c]=value.split(':'),p=prof(),t=taskBy(b),m=p.mistakes.find(q=>q.id===b);
 if(handleReview(a,b))return;
 switch(a){
   case 'go':return go(b,c);
   case 'menu':menu=true;render();return $('#side button').focus()
   case 'closemenu':menu=false;render();return
   case 'close':return modal.close()
   case 'theme':S.dark=!S.dark;return after()
   case 'maker':return maker()
   case 'profile':return profileEditor()
   case 'goal':return goalEditor()
   case 'branch':return branchEditor()
   case 'inbox':return inbox()
   case 'deadline':return dateEditor()
   case 'resetDate':S.customDate='';S.targetTime='08:00';return after('استعدنا الموعد التقديري')
   case 'add':return taskEditor(null,b)
   case 'edit':return taskEditor(t)
   case 'done':t.done=!t.done;return after(t.done?'أحسنت، أكملت المهمة!':'')
   case 'task':return taskActions(t)
   case 'work':p.linked=t.id;if(S.timer.mode)resetClock(0);save();return go('focus')
   case 'tomorrow':return transferTask(t,false)
   case 'duplicate':return transferTask(t,true)
   case 'sheet':return printPrep(false)
   case 'pack':return printPrep(true)
   case 'scenario':return scenario()
   case 'removeTask':return ask('حذف المهمة',esc(t.title),()=>{p.tasks=p.tasks.filter(q=>q.id!==b)})
   case 'unseed':return ask('حذف المقترحات','تُحذف فقط مهام البداية غير المكتملة التي لم تعدّلها.',()=>{p.intro=false;p.tasks=p.tasks.filter(t=>t.batch!=='starter'||t.done)})
   case 'generate':return generate(b)
   case 'undoPlan':return ask('التراجع عن الخطة','سيتم حذف حصص آخر خطة مقترحة مع الاحتفاظ بما أنجزته.',()=>{p.tasks=p.tasks.filter(t=>t.batch!==p.plan||t.done);p.plan=''},'تأكيد التراجع')
   case 'week':selectedDay=add(selectedDay,+b*7);break;
   case 'day':selectedDay=b;weekView='day';break;
   case 'planview':weekView=b;break;
   case 'mock':if(p.trial){go('practice');return notify('أنهِ المحاولة الحالية أولًا')}presetPaper={k:b,yr:+c};return go('practice')
   case 'startTest':{
     let el=$('#testLength');if(!el.reportValidity())return;
     let start=Date.now(),len=+el.value;initSound();
     if(S.timer.until){S.timer.remaining=Math.max(1,Math.ceil((S.timer.until-start)/1000));S.timer.until=0}
     p.trial={k:$('#paperSubject').value,yr:+$('#paperYear').value,start,len,end:start+len*60000};
     return after('بدأ التوقيت')
   }
   case 'correct':return gradeTrial()
   case 'stopTest':return ask('إلغاء المحاولة','ستتوقف الساعة دون تسجيل نتيجة هذه المحاولة.',()=>p.trial=null,'إلغاء المحاولة')
   case 'deleteResult':return ask('حذف المحاولة','هل تريد حذف هذه النتيجة من سجلّك؟',()=>p.history=p.history.filter(n=>n.id!==b))
   case 'repeatTest':{let n=p.history.find(n=>n.id===b);return taskEditor(null,add(today,1),n.k,'إعادة حلّ · '+mockLabel(n)+' · '+sdata[n.k].name)}
   case 'play':return playPause()
   case 'reset':resetClock();return after()
   case 'sound':S.timer.sound=!S.timer.sound;initSound();return after(S.timer.sound?'الصوت مفعّل':'الصوت مكتوم')
   case 'mode':if(+b!==S.timer.mode){resetClock(+b);after()}return
   case 'timerSettings':return timerSettings()
   case 'mistake':return noteEditor(b||detail)
   case 'editMistake':return noteEditor(m.k,m)
   case 'fix':m.ok=!m.ok;return after()
   case 'deleteMistake':return ask('حذف الخطأ',esc(m.q),()=>p.mistakes=p.mistakes.filter(q=>q.id!==b))
   case 'topic':toggleValue(p.done,detail+'|'+topics(detail)[+b]);return after()
   case 'schedule':return taskEditor(null,today,detail,'مراجعة '+topics(detail)[+b])
   case 'hideTopic':p.hidden.push(detail+'|'+topics(detail)[+b]);return after('أُخفي المحور. يمكنك إظهاره مجددًا.')
   case 'restoreTopics':p.hidden=p.hidden.filter(n=>!n.startsWith(detail+'|'));return after()
   case 'newTopic':return show('إضافة محور',field('اسم المحور',input('title','','text','required maxlength="75" autofocus')),f=>{
     let name=f.title.trim();if(!name||topics(detail).includes(name))return notify('أدخل اسمًا جديدًا');
     if(p.hidden.includes(detail+'|'+name))toggleValue(p.hidden,detail+'|'+name);else(p.extras[detail]??=[]).push(name);
     after('أضيف المحور')
   },'إضافة')
   case 'cards':return cards(b)
   case 'reveal':flash.reveal=true;return cardView()
   case 'rating':if(!flash?.reveal||!flash.deck[flash.i])return;recordRecall(flash.deck[flash.i],b==='ok');if(b==='again')flash.missed.push(flash.deck[flash.i]);flash.i++;flash.reveal=false;return cardView()
   case 'retry':flash.deck=flash.missed;flash.missed=[];flash.i=0;flash.reveal=false;return cardView()
   case 'newCard':return noteEditor(b,null,true)
   case 'deleteCard':return ask('حذف البطاقة','حذف بطاقتك من مجموعة المراجعة؟',()=>p.cards=p.cards.filter(x=>x.id!==b))
   case 'subjectLib':go('library');subFilter=b;render();return
   case 'lib':bookMode=b;if(['official','mine','fav'].includes(b))subFilter='';break;
   case 'clearSearch':return go('library')
   case 'favorite':toggleValue(S.favorites,b);save();updateLinks();return
   case 'link':return newLink()
   case 'delLink':return ask('حذف الرابط','حذف هذا الرابط من مكتبتك؟',()=>{S.refs=S.refs.filter(q=>q.key!==b);S.favorites=S.favorites.filter(k=>k!==b)})
   case 'pick':calendarDay=b;break;
   case 'month':calendarDay=moveMonth(calendarDay,+b);break;
   case 'calFilter':calFilter=b;break;
   case 'event':return eventEditor(S.events.find(e=>e.id===b))
   case 'eventInfo':{let e=events().find(e=>e.d===b&&['exam','holiday'].includes(e.type));return show(e.title,`<p>${spanDate(e)}</p>${e.note?`<p>${e.note}</p>`:''}${ext(MINCAL,I('Landmark')+'بلاغ الوزارة')}<div class="actions wrap topGap">${btn('go:calendar:'+e.d,'فتح الرزنامة','secondary')}${btn('generate:'+(e.type==='holiday'?add(e.d,1):add(e.d,-7)),'خطة مراجعة','primary')}</div>`)}
   case 'removeEvent':return ask('حذف الموعد','إزالة هذا الموعد من الرزنامة؟',()=>S.events=S.events.filter(e=>e.id!==b))
   case 'ics':return ics(b)
   case 'clearMarks':return ask('مسح العلامات','تُمسح علامات هذه الشعبة فقط. تبقى المعاملات كما هي.',()=>p.marks={},'مسح')
   case 'resetCoef':p.coef={};return after('استُعيدت المعاملات المرجعية')
   case 'candidate':S.candidate=b;return after()
   case 'guideCheck':toggleValue(S.checks,guide[b][3][c]);return after()
   case 'backup':return download('masar-bac-'+today+'.json',JSON.stringify(S),'application/json')
   case 'import':$('#backupFile').value='';return $('#backupFile').click()
 }
 render()
}
modal.addEventListener('close',()=>{if(!modal.open&&page==='review')render()});
document.addEventListener('click',e=>{const btn=e.target.closest('button[data-action]');if(btn)act(btn.dataset.action);else if(e.target===modal){let rect=modal.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)modal.close()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu)act('closemenu')});
document.addEventListener('change',e=>{
 const x=e.target;
 if(x.id==='quizK'){$('#available').textContent='عدد الأسئلة المتاحة في هذه المجموعة '+poolQuiz(x.value).length}
 if(x.id==='paperYear'||x.id==='paperSubject')updatePaper();
 if(x.id==='filter'){subFilter=x.value;updateLinks()}
 if(x.id==='linkTask'){prof().linked=x.value;after()}
 if(x.id==='backupFile')importBackup(x.files[0]);
 if(x.closest('.toggles')){prof()[x.name]=x.checked;after()}
 if(x.closest('.marks')&&!x.validity.valid)x.reportValidity()
});
document.addEventListener('input',e=>{
 let x=e.target,p=prof();
 if(x.id==='search'){searchTerm=x.value;updateLinks()}
 if(x.id==='note'){p.notes[detail]=x.value;save();$('#saved').textContent=storageGood?'حُفظت ملاحظاتك':'تعذّر الحفظ'}
 if(x.closest('.marks')){
   let [type,k]=x.name.split('_');
   if(x.validity.valid){if(type==='c')p.coef[k]=+x.value;else if(x.value==='')delete p.marks[k];else p.marks[k]=+x.value;save()}
   calcResults()
 }
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
route();setInterval(tick,500);

