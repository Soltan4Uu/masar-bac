'use strict';
function busyAt(d,at,len,editing=''){
 const other=daily(d).find(t=>t.id!==editing&&at<m2n(t.time)+t.duration&&at+len>m2n(t.time));
 if(other)return other.title;
 let event=S.events.find(e=>e.startAt&&e.stopAt&&activeOn(e,d)&&at<m2n(e.stopAt)&&at+len>m2n(e.startAt));
 return event?.title||''
}
function findSlot(d,requested,len,editing=''){
 let start=m2n(requested);
 if(!busyAt(d,start,len,editing)&&start+len<=1440)return requested;
 for(let i=start+5;i+len<=1440;i+=5)if(!busyAt(d,i,len,editing))return mom(i);
 for(let i=480;i+len<=1440&&i<start;i+=5)if(!busyAt(d,i,len,editing))return mom(i);
 return ''
}
function transferTask(t,copy){
 let d=add(t.d,1),slot=findSlot(d,t.time,t.duration);
 if(!slot)return notify('لا يوجد وقت متاح غدًا. اختر وقتًا من تعديل المهمة.');
 if(copy)addTask(t.title,t.k,d,slot,t.duration);
 else{t.d=d;t.time=slot;t.batch=''}
 if(page==='plan')selectedDay=d;
 after((copy?'نُسخت المهمة':'أُجّلت المهمة')+' إلى '+fmt(d,false)+' · '+slot)
}
function planDraft(f){
 if(!validDate(f.d)||!f.time||!f.n||!f.len)return {error:'أكمل وقت المراجعة ومدّتها أولًا.'};
 let dur=+f.len,per=+f.n,from=m2n(f.time),mins=+f.break||0;
 if(dur<10||dur>120||per<1||per>5||!Number.isInteger(per)||!Number.isInteger(dur)||mins<0||mins>60)return {error:'راجع عدد الحصص ومدّتها.'};
 if(from+dur*per+mins*(per-1)>1440)return {error:'الحصص تتجاوز منتصف الليل. غيّر وقت البداية أو عدد الحصص.'};
 const choices=recommended(),picked=Object.fromEntries(subjects().map(k=>[k,0])),tasks=[],reasons={},active=prof().tasks.filter(t=>!t.done&&t.d>=f.d);
 let overlap=0;
 for(let offset=0;offset<7;offset++){
   const d=add(f.d,offset);
   if(dow(d)===+f.rest||f['off'+dow(d)]||f.skip&&daily(d).length)continue;
   const used=new Set();
   for(let slot=0;slot<per;slot++){
      let at=from+slot*(dur+mins);
      if((d===today&&f.future&&at<=Math.floor((Date.now()+3600000)%86400000/60000))||busyAt(d,at,dur)){overlap++;continue}
      const weight=q=>q.weight*(q.k===f.priority?1.9:1)/(picked[q.k]+1);
      const best=choices.filter(v=>!used.has(v.k)).sort((a,b)=>weight(b)-weight(a))[0];
      if(!best)break;
      const k=best.k;
      let ideas=topics(k).filter(t=>!completed(k,t));
      if(!ideas.length)ideas=topics(k);
      let open=ideas.filter(t=>![...active,...tasks].some(x=>x.k===k&&x.title.endsWith(t)));
      let entry=open[0]||ideas[picked[k]%ideas.length],title=entry?(open.length?'مراجعة ':'تمارين حول ')+entry:'حلّ موضوع بكالوريا';
      if(!picked[k]&&best.errors)title='تصحيح أخطاء '+sdata[k].name;
      else if(!picked[k]&&best.due)title='استرجاع من الذاكرة · '+sdata[k].name;
      if(!picked[k])reasons[k]=k===f.priority?'اخترتها أولوية':best.errors?'أخطاء مفتوحة':best.gap?'تحت هدفك':best.due?'مراجعة مستحقة':'معامل '+coeff(k);
      used.add(k);picked[k]++;tasks.push({k,title,d,time:mom(at),duration:dur})
   }
 }
 if(!tasks.length)return {error:'ما لقيناش وقتًا متاحًا. غيّر الأوقات أو ألغِ تجاوز الأيام المبرمجة.'};
 return {tasks,reasons,overlap,picked,dur}
}
function previewPlan(f){
 let draft=planDraft(f),dest=$('#draft');
 if(!dest)return;
 if(draft.error){dest.innerHTML=`<p class="danger" role="alert">${draft.error}</p>`;return}
 let {tasks,reasons,picked,dur,overlap}=draft;
 dest.innerHTML=`<b>${tasks.length} حصة · ${tasks.length*dur} دقيقة</b><div class="chips">
 ${join(Object.keys(reasons),k=>pill(sdata[k].name+' × '+picked[k],sdata[k].tone))}</div>
 <small>${overlap?'استبعدنا '+overlap+' من الأوقات المتعارضة أو الماضية. ':''}${Object.keys(reasons).slice(0,2).map(k=>sdata[k].name+' ('+reasons[k]+')').join('، ')}</small>
 <details><summary>معاينة الحصص قبل الحفظ</summary>${join(tasks,t=>`<div class="simple row spread"><span>${fmt(t.d,false)} · <bdi>${t.time}</bdi></span><span>${esc(t.title)}</span></div>`)}</details>`
}
function generate(d){
 const p=prof();
 show('خطة مراجعة لأسبوع',`<p class="muted">تتغيّر الخطة حسب معاملاتك وآخر علاماتك وأخطائك. نراعي المهام والمواعيد التي حدّدت لها وقتًا.</p>
 <div class="pair">${field('ابتداءً من',datefield('d',d<today?today:d))}${field('بداية المراجعة',input('time',p.startTime||'17:00','time','required'))}</div>
 <div class="pair">${field('حصص في اليوم',input('n',2,'number','min="1" max="5" required'))}${field('مدّة الحصة بالدقائق',input('len',45,'number','min="10" max="120" required'))}</div>
 <div class="pair">${field('وقت الراحة بالدقائق',input('break',10,'number','min="0" max="60" required'))}
 ${field('مادة ذات أولوية',`<select name="priority">${op('','حسب نتائجي','')}${join(subjects(),k=>op(k,sdata[k].name,''))}</select>`)}</div>
 <fieldset class="restSet"><legend>أيام الراحة</legend>${join(days,(day,i)=>toggle('off'+i,day,i===5))}</fieldset>
 ${toggle('skip','تجاوز اليوم بالكامل إذا كان فيه مهام',false)}
 ${toggle('future','تجاوز الساعات التي مرّت اليوم',true)}
 <div id="draft" aria-live="polite"></div>`,f=>{
   let draft=planDraft(f);if(draft.error)return notify(draft.error);
   let batch=id();for(let t of draft.tasks)addTask(t.title,t.k,t.d,t.time,t.duration,batch);
   p.plan=batch;p.startTime=f.time;p.planStart=f.d;save();go('plan',draft.tasks[0].d);weekView='week';render();notify('تمت إضافة '+draft.tasks.length+' حصة دون تعارض')
 },'حفظ الخطة','planDialog');
 const frm=$('#editor');
 if(frm.elements){const live=()=>previewPlan(Object.fromEntries(new FormData(frm)));frm.addEventListener('input',live);live()}
}
function printPrep(pack=false){
 let dates=weekDates(page==='plan'?selectedDay:today),a=dates.flatMap(d=>daily(d)),p=prof();
 let questions=nextSet(poolQuiz(),10),review=nextSet(allCards(),6),errors=p.mistakes.filter(x=>!x.ok).slice(0,6);
 const title=(head)=>`<div class="printHeader"><div>${logo()}<h2>${head}</h2></div><div>${signature()}<p>${stream()[0]} · ${spec()?sdata[spec()].name:''}</p></div></div>`;
 let block=`${title('برنامج الأسبوع')}<p>${longDate(dates[0])} – ${longDate(dates[6])} · ${a.length} حصة </p><table class="printWeek"><thead><tr><th>اليوم</th><th>المواعيد والمهام</th></tr></thead><tbody>
 ${join(dates,d=>`<tr><th>${days[dow(d)]}<br>${fmt(d,false)}</th><td>
 ${join(events().filter(e=>activeOn(e,d)),e=>`<p><b>${esc(e.title)}</b> ${e.type==='target'?(S.customDate?'شخصي':'تقديري'):e.type==='holiday'?spanDate(e):esc(e.note||'')}</p>`)}
 ${daily(d).length?join(daily(d),t=>`<p>${t.done?'☑':'☐'} <bdi>${t.time}</bdi> · ${sdata[t.k].name} · ${esc(t.title)} (${t.duration} د)</p>`):'<p class="freeLine"></p>'}</td></tr>`)}
 </tbody></table><h3>ماذا أريد أن أتقن هذا الأسبوع؟</h3><div class="freeLine"></div>`;
 if(pack)block+=`<div class="printBreak">${title('اختبر نفسك')}<p>اختر الإجابة ثم راجع التصحيح في الصفحة التالية.</p>
 ${join(questions,(q,i)=>`<article><b>${i+1}. ${sdata[q.k].name} · <bdi>${esc(q.q)}</bdi></b><p>${join(shuffled(q.choices),x=>`<span>☐ <bdi>${esc(x)}</bdi>　</span>`)}</p></article>`)}</div>
 <div class="printBreak">${title('التصحيح والشرح')}${join(questions,(q,i)=>`<article><b>${i+1}. <bdi>${esc(q.right)}</bdi></b> · <bdi>${esc(q.why)}</bdi></article>`)}</div>
 <div class="printBreak">${title('بطاقات الاسترجاع')}${join(review,c=>`<article><bdi>${esc(c.q)}</bdi><div class="freeLine"></div></article>`)}
 <h3>إجابات البطاقات</h3>${join(review,(c,i)=>`<p>${i+1}. <bdi>${esc(c.a)}</bdi></p>`)}</div>
 ${errors.length?`<div class="printBreak">${title('أخطاء أراجعها')}${join(errors,c=>`<article><b>${esc(c.q)}</b><p>${esc(c.a)}</p><div class="freeLine"></div></article>`)}</div>`:''}`;
 let box=$('#printArea');box.innerHTML=block;
 if(typeof window.print==='function')window.print();else notify('الطباعة غير متاحة في هذا المتصفح')
}
function scenario(){
 const p=prof(),keys=subjects(true).filter(k=>!(k==='tam'&&p.bonus)),k=keys[0];
 show('جرّب علامة أخرى',`<p class="muted">قارن أثر علامة واحدة من دون تغيير علاماتك المحفوظة. تُستبعد المواد الفارغة الأخرى من المقارنة.</p>
 ${field('المادة',`<select id="trySubject">${join(keys,q=>op(q,sdata[q].name,k))}</select>`)}
 ${field('العلامة المفترضة',input('tryGrade',p.marks[k]??S.target,'number','id="tryGrade" min="0" max="20" step="0.01"'))}
 <div class="hint" id="tryResult" aria-live="polite"></div>${btn('close','تمّ','primary full')}`);
 let key=$('#trySubject'),grade=$('#tryGrade');
 const update=()=>{
  if(!grade.validity?.valid||!grade.value){$('#tryResult').textContent='أدخل علامة من 0 إلى 20';return}
  let target=key.value,rest=keys.filter(v=>v!==target&&p.marks[v]!=null);
  let w=rest.reduce((s,q)=>s+coeff(q),0),pts=rest.reduce((s,q)=>s+coeff(q)*p.marks[q],0);
  if(p.tam&&p.bonus&&p.marks.tam!=null)pts+=Math.max(0,p.marks.tam-10)*coeff('tam');
  let total=w+coeff(target),avg=(pts+coeff(target)*Number(grade.value))/total,needed=(S.target*total-pts)/coeff(target);
  let diff=p.marks[target]==null?'':num((Number(grade.value)-p.marks[target])*coeff(target)/total);
  $('#tryResult').innerHTML=`<div><strong>المعدّل ${rest.length+1<keys.length?'الجزئي ':''}بهذه العلامة <bdi>${avg.toFixed(2)} / 20</bdi></strong>
  ${diff!==''?`<p>أثر التغيير <bdi>${diff>0?'+':''}${diff}</bdi> نقطة.</p>`:''}
  <p>${needed>20?'تحتاج لتحسين مواد أخرى أيضًا لتبلغ هدفك.':needed<=0?'علامات بقية المواد المدخلة تكفي لهدفك.':'لبلوغ '+S.target+' في هذه المجموعة تحتاج إلى '+(Math.ceil(needed*100-.000001)/100)+' في '+sdata[target].name+'.'}</p></div>`
 };
 key.onchange=()=>{grade.value=p.marks[key.value]??S.target;update()};grade.oninput=update;update()
}

