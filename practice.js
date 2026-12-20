function archiveUrl(y){
 return S.stream===6?ARTS:ED+'bac-'+y+'/'+stream()[2]+'/'
}
function practicePage(){
 let p=prof(),test=p.trial,k0=presetPaper?.k||subFilter||subjects()[0],yr0=presetPaper?.yr??(S.stream===6?0:2026),sec=test?Math.max(0,Math.ceil((test.end-Date.now())/1000)):0,history=p.history||[];
 let intro=`<p class="muted">اختر المادة والدورة، وافتح الموضوع في نافذة أخرى أو اختر موضوعًا شخصيًا. اضبط المدة كما وردت في الورقة، ثم ابدأ الحلّ.</p>`;
 if(S.stream===6)intro+=' <p class="hint">أرشيف الفنون يضم بعض المواد المشتركة. يمكنك التدرب أيضًا بموضوع من أستاذك.</p>';
 let live=test?`<div class="flash"><b>${sdata[test.k].name} · ${mockLabel(test)}</b>
 <bdi id="trialTime" class="timeDisplay">${testClock(sec)}</bdi><span id="trialMsg">${sec?'الوقت المتبقي':'انتهى الوقت، راجع إجاباتك'}</span>
 ${paperActions(test.yr,test.k,true)}</div>
 <div class="actions wrap">${btn('correct',I('Check',18)+'أنهيت الحلّ والتصحيح','primary')}${btn('stopTest','إلغاء المحاولة','secondary')}</div>`:
 `${intro}<div class="pair">${field('المادة',`<select id="paperSubject">${join(subjects(),k=>op(k,sdata[k].name,k0))}</select>`)}${field('الدورة',`<select id="paperYear">${op(0,'موضوع شخصي',yr0)}${join(S.stream===6?[2026,2025,2024]:range(19).map(i=>2026-i),v=>op(v,'باك '+v,yr0))}</select>`)}</div>
 <div class="topGap">${field('المدة بالدقائق',input('duration',120,'number','id="testLength" min="1" max="360" required'))}</div>
 <div class="actions wrap topGap"><div id="openPaper">${paperActions(yr0,k0)}</div>${btn('startTest',I('Play',17)+'ابدأ الامتحان','primary')}</div>`;
 return `<div class="two"><section class="panel">${heading('تدريب بموضوع سابق','','Timer')}${live}</section>
 <section class="panel">${heading('سجلّ المحاولات',pill(history.length),'History')}${history.length?join(history,n=>`<div class="note"><div class="row spread"><b>${sdata[n.k].name}</b>${pill(n.grade+' / 20',n.grade>=10?'mint':'orange')}</div><small>${mockLabel(n)} · ${fmt(n.d)} · ${n.minutes} د</small><p>${esc(n.note)}</p><div class="row spread">${btn('repeatTest:'+n.id,'جدولة المراجعة','textBtn')}${ib('deleteResult:'+n.id,'Trash2','حذف المحاولة','icon-btn danger',17)}</div></div>`):empty('ستجد هنا تاريخ كل محاولة وعلامتها بعد التصحيح.','','ClipboardCheck')}</section></div>${examTrend()}`
}
const testClock=t=>[pad(Math.floor(t/3600)),pad(Math.floor(t/60)%60),pad(t%60)].join(':');
function trialTick(){
 let test=prof().trial;if(!test)return;
 let left=Math.max(0,Math.ceil((test.end-Date.now())/1000)),live=$('#trialTime');
 if(live)live.textContent=testClock(left);
 if(!left&&$('#trialMsg'))$('#trialMsg').textContent='انتهى الوقت، راجع إجاباتك';
 if(!left&&!test.alerted){test.alerted=true;save();playSound();notify('انتهى وقت المحاولة. راجع إجاباتك وسجّل علامتك.')}
 const chip=$('#trialChip');if(chip)chip.textContent=left?testClock(left):'انتهى الوقت'
}
function gradeTrial(){
 let p=prof(),t=p.trial;
 show('تسجيل نتيجة التدريب',`<p>${sdata[t.k].name} · ${mockLabel(t)}</p>
 ${field('علامتك بعد التصحيح من 20',input('grade','','number','required min="0" max="20" step="0.01"'))}
 ${field('خطأ تريد تذكّره أو نقطة للتحسين','<textarea name="note" rows="3" maxlength="500"></textarea>')}${toggle('error','إضافة الملاحظة إلى دفتر الأخطاء',true)}
 <p class="muted">لا تغيّر هذه المحاولة علامات حاسبة المعدّل.</p>`,f=>{
   let n={k:t.k,id:id(),yr:t.yr,d:today,grade:+f.grade,note:f.note.trim(),minutes:Math.max(1,Math.min(t.len,Math.ceil((Date.now()-t.start)/60000)))};
   (p.history??=[]).unshift(n);if(f.error&&n.note)p.mistakes.unshift({id:id(),k:t.k,q:'تدريب · '+mockLabel(t),a:n.note,ok:false});
   p.trial=null;after('سجّلت المحاولة')
 },'حفظ النتيجة')
}
