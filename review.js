'use strict';
// A day is an Algiers calendar date. Practising twice in one day does not skip an interval.
const gaps=[1,3,7,14,30];
const isDrill=s=>drills.some(q=>q.key===s);
function allCards(k='all'){
 const keys=k==='all'?subjects(true):[k];
 const fixed=keys.flatMap(x=>sdata[x].cards.map(([q,a],i)=>({k:x,key:'card-'+x+'-'+i,q,a})));
 return [...fixed,...prof().cards.filter(c=>keys.includes(c.k)).map(c=>({...c,key:'own-'+c.id}))]
}
function poolQuiz(k='all'){
 let keys=k==='all'?subjects():[k];
 return drills.filter(q=>keys.includes(q.k))
}
function statusOf(item){return prof().recall?.[item.key]}
function dueItems(items){
 return items.filter(item=>statusOf(item)?.due<=today).sort((a,b)=>statusOf(a).due.localeCompare(statusOf(b).due))
}
function dueTotal(){return dueItems([...poolQuiz(),...allCards()]).length}
function recordRecall(item,ok){
 const p=prof(),old=statusOf(item),same=old?.last===today;
 let step=ok?(same?old.step:Math.min((old?.step??-1)+1,gaps.length-1)):0;
 if(same&&!old.ok)step=0;
 const next=same&&ok&&old.ok?old.due:add(today,gaps[step]);
 (p.recall??={})[item.key]={step,due:next,last:today,ok,attempts:(old?.attempts||0)+1};
 if(item.right){
  let error=p.mistakes.find(x=>x.origin===item.key);
  if(!ok&&!error)p.mistakes.unshift({k:item.k,id:id(),q:item.q,a:item.right+' — '+item.why,origin:item.key,ok:false});
  if(error)error.ok=ok
 }
 save()
}
function shuffled(items){
 let out=items.slice();
 for(let j=out.length-1;j>0;j--){let x=Math.floor(Math.random()*(j+1));[out[j],out[x]]=[out[x],out[j]]}
 return out
}
function nextSet(items,count){
 const due=dueItems(items),fresh=shuffled(items.filter(x=>!statusOf(x))),other=items.filter(x=>statusOf(x)?.due>today).sort((a,b)=>statusOf(a).due.localeCompare(statusOf(b).due));
 return [...due,...fresh,...other].slice(0,count)
}
function focusReason(k){
 const p=prof(),last=p.history?.find(n=>n.k===k),errors=p.mistakes.filter(m=>m.k===k&&!m.ok).length;
 const due=dueItems([...poolQuiz(k),...allCards(k)]).length,score=last?.grade??p.marks[k],gap=score==null?0:Math.max(0,S.target-score);
 const lack=1+Math.min(1.35,gap/8)+Math.min(.95,errors*.28)+Math.min(.7,due*.14);
 const factor=topics(k).length&&topics(k).length===countDone(k)&&lack===1 ? .38 : 1;
 return {k,due,errors,gap,score,weight:coeff(k)*lack*factor}
}
const recommended=()=>subjects().map(focusReason).sort((a,b)=>b.weight-a.weight);
function recommendationRows(){
 return `<section class="panel">${heading('وش نراجع أولًا؟','','Target')}<p class="muted">يتغيّر الترتيب حسب المعامل، والأخطاء المفتوحة، والبطاقات المستحقة، والفارق عن هدفك في آخر محاكاة أو علامتك المدخلة.</p>
 ${join(recommended().slice(0,3),({k,due,errors,score})=>btn('go:subjects:'+k,subjectTile(k)+`<span class="taskCopy"><b>${sdata[k].name}</b><small>${['معامل '+coeff(k),score!=null?'العلامة '+score+'/20':'',due?'للمراجعة '+due:'',errors?'أخطاء '+errors:''].filter(Boolean).join(' · ')}</small></span>`,'eventRow'))}
 ${btn('generate:'+today,I('WandSparkles',17)+'خطّة حسب مستواي','soft full topGap')}</section>`
}
function subjectPicker(n,label){
 return `<select id="${n}" aria-label="${label}">${op('all','كل مواد الشعبة','all')}${join(subjects(true),k=>op(k,sdata[k].name,''))}</select>`
}
function reviewPage(){
 const p=prof(),quizzes=poolQuiz(),deck=allCards(),items=[...quizzes,...deck],dueQ=dueItems(quizzes).length,dueC=dueItems(deck).length;
 const practiced=items.filter(x=>statusOf(x)?.last===today).length,nextDates=items.map(v=>statusOf(v)?.due).filter(x=>x>today).sort(),resume=p.quiz;
 return `<div class="reviewIntro"><div>${pill('مراجعة متباعدة','purple')}<h2>${dueQ+dueC?'حان وقت مراجعة '+(dueQ+dueC)+' من الأسئلة والبطاقات':practiced?'راجعت اليوم '+practiced+' من الأسئلة والبطاقات':'ابدأ بخمسة أسئلة من شعبتك'}</h2>
 <p>نبدأ بما حان موعده، ثم بالأسئلة الجديدة. تظهر الأسئلة الصعبة غدًا، وتتباعد المواعيد مع تكرار الإجابات الصحيحة.</p>
 <div class="actions wrap topGap">${btn(resume?'resumeQuiz':'quiz:all',I('Play',16)+(resume?'تابع اختبارك':'اختبار سريع'),'primary')}${btn('quickCards',I('Layers3',17)+'بطاقات اليوم','secondary')}</div></div>
 <div class="todayCount"><b>${practiced}</b><span>راجعتها اليوم</span></div></div>
 <div class="two"><div class="stack">
 <section class="panel">${heading('اختبر نفسك',pill(quizzes.length+' سؤالًا','mint'),'ListChecks')}
 <p>أسئلة تدريبية قصيرة مع شرح الإجابة. تُسجّل الأخطاء في دفترك تلقائيًا، وتبقى هذه النتائج خارج حاسبة المعدّل.</p>
 ${resume?`<div class="hint">لديك اختبار قيد الإنجاز. ${btn('resumeQuiz','متابعة','textBtn')}${btn('abandonQuiz','إنهاء','textBtn danger')}</div>`:
 `<div class="pair">${field('المادة',subjectPicker('quizK','مادة الاختبار'))}${field('عدد الأسئلة',`<select id="quizN">${join([5,10,15,20,0],n=>op(n,n||'كل الأسئلة',5))}</select>`)}</div>
 <div class="row spread wrap topGap"><small id="available">${quizzes.length} سؤالًا متاحًا</small>${btn('chooseQuiz',I('CirclePlay',18)+'ابدأ الاختبار','primary')}</div>`}
 </section>
 <section class="panel">${heading('بطاقات الاسترجاع',pill(deck.length+' بطاقة'),'Layers3')}<p>حاول الإجابة من الذاكرة قبل أن تكشف الحل. قيّم إجابتك لنحدّد موعد المراجعة القادمة.</p>
 ${subjectPicker('cardK','مادة البطاقات')}<div class="actions wrap topGap">${btn('chooseCards','تصفّح البطاقات','primary')}${btn('createCard',I('Plus',16)+'أنشئ بطاقتك','secondary')}</div>
 <div class="simple row spread"><span>بطاقات حان موعدها</span>${dueC?btn('dueCards','راجع الآن ('+dueC+')','textBtn'):pill('لا توجد','neutral')}</div>
 <div class="simple row spread"><span>أسئلة حان موعدها</span>${dueQ?btn('dueQuiz','اختبر نفسك ('+dueQ+')','textBtn'):pill('لا توجد','neutral')}</div>
 ${nextDates.length?`<small>المراجعة المقبلة يوم ${fmt(nextDates[0])}.</small>`:''}</section>
 ${roundsPanel()}</div><div class="stack">${recommendationRows()}
 <section class="panel">${heading('مراجعة بلا إنترنت','','Printer')}<p>اطبع برنامج الأسبوع و10 أسئلة مع التصحيح و6 بطاقات من شعبتك وأخطاءك المفتوحة. يمكنك اختيار الحفظ بصيغة PDF من نافذة الطباعة إذا يدعمها جهازك.</p>${btn('pack',I('Printer',17)+'جهّز أوراق المراجعة','secondary full')}</section>
 <section class="panel">${heading('كيف نحدّد موعد المراجعة؟','','CalendarClock')}<p>المواعيد المقترحة بعد إجابات صحيحة في أيام مختلفة هي يوم، ثم 3 أيام، ثم 7، ثم 14، ثم 30 يومًا. الخطأ يعيد السؤال إلى موعد الغد. يمكنك التدرب قبل ذلك في أي وقت.</p>
 ${ext('https://ies.ed.gov/ncee/wwc/PracticeGuide/1',I('Link2',18)+'دليل استراتيجيات التعلّم · IES','textBtn')}</section>
 ${mistakePanel()}</div></div>`
}
function roundsPanel(){
 let rows=prof().rounds||[];
 return `<section class="panel">${heading('آخر الاختبارات السريعة','','History')}
 ${rows.length?join(rows.slice(0,6),r=>`<div class="row simple spread"><span class="taskCopy"><b>${sdata[r.k]?.name||'مواد متنوعة'}</b><small>${longDate(r.d)}</small></span>${pill(`<bdi>${r.ok} / ${r.total}</bdi>`,r.ok===r.total?'mint':'purple')}</div>`):empty('سيظهر ملخّص كل جولة بعد إكمالها.','','ListChecks')}</section>`
}
function quizStart(k='all',limit=5,items=null){
 const p=prof();if(p.quiz)return showQuestion();
 const pool=poolQuiz(k),choose=items||nextSet(pool,limit||pool.length);
 if(!choose.length)return notify('لا توجد أسئلة لهذا الاختيار');
 p.quiz={k,keys:choose.map(x=>x.key),answers:[],order:shuffled([0,1,2]),idx:0};save();showQuestion()
}
function showQuestion(){
 const p=prof(),run=p.quiz;if(!run)return;
 let {keys,idx,order,answers}=run,item=drills.find(q=>q.key===keys[idx]);
 if(!item){delete p.quiz;save();modal.close();return}
 const picked=answers[idx],answered=picked!==undefined,ok=picked===0;
 show('اختبر نفسك',`<div class="row spread">${pill(sdata[item.k].name,sdata[item.k].tone)}<bdi>${idx+1} / ${keys.length}</bdi></div>${progress((idx+(answered?1:0))/keys.length*100)}
 <h3 class="question" dir="auto">${esc(item.q)}</h3>
 <div class="quizChoices">${join(order,(choice,j)=>{
 const good=answered&&choice===0,wrong=answered&&!ok&&choice===picked;
 return btn('answer:'+choice,`<span class="qIndex">${good?I('Check',16):wrong?I('X',16):j+1}</span><span dir="auto">${esc(item.choices[choice])}</span>`,'choice '+(good?'correct':wrong?'wrong':''),'',answered?'disabled':'')
 })}</div>
 ${answered?`<div class="feedback ${ok?'yes':'no'}" role="status"><b>${ok?'إجابة صحيحة':'الإجابة الصحيحة هي '+esc(item.right)}</b><p dir="auto">${esc(item.why)}</p><small>${ok?'المراجعة التالية يوم '+fmt(statusOf(item).due,false):'أُضيف للمتابعة في دفتر الأخطاء ومراجعة الغد.'}</small></div>
 ${btn('nextQuestion',idx+1===keys.length?'عرض النتيجة':'السؤال التالي','primary full topGap')}`:'<p class="littleHint">اختر إجابة واحدة. يمكنك إغلاق الاختبار ومتابعته لاحقًا.</p>'}`,null,'','quizDialog')
}
function answerQuestion(choice){
 const run=prof().quiz;
 if(!run||run.answers.length>run.idx||!run.order.includes(choice))return;
 const item=drills.find(x=>x.key===run.keys[run.idx]);run.answers.push(choice);recordRecall(item,choice===0);showQuestion()
}
function nextQuestion(){
 let p=prof(),run=p.quiz;if(!run||run.answers[run.idx]===undefined)return;
 run.idx++;
 if(run.idx<run.keys.length){run.order=shuffled([0,1,2]);save();showQuestion();return}
 const wrong=run.keys.filter((x,i)=>run.answers[i]!==0),right=run.keys.length-wrong.length;
 (p.rounds??=[]).unshift({d:today,k:run.k,total:run.keys.length,ok:right});p.rounds.length=Math.min(100,p.rounds.length);
 delete p.quiz;save();render();
 show('نتيجة الاختبار',`<div class="quizScore">${I('Trophy',40)}<bdi>${right} / ${run.keys.length}</bdi>
 <h3>${wrong.length?'ركّز على هذه الأسئلة في مراجعتك القادمة':'أحسنت، أجبت عن كل الأسئلة!'}</h3></div>
 ${join(wrong,key=>{let q=drills.find(a=>a.key===key);return `<details class="simple"><summary dir="auto">${esc(q.q)}</summary><bdi>${esc(q.right)}</bdi><p dir="auto">${esc(q.why)}</p></details>`})}
 <div class="actions center topGap wrap">${wrong.length?btn('retryQuiz:'+wrong.join(','),'أعد الأسئلة الصعبة','primary'):''}${btn('go:review','مراجعة اليوم','secondary')}</div>`)
}
function handleReview(a,b){
 switch(a){
  case 'quiz':quizStart(b);break;
  case 'chooseQuiz':quizStart($('#quizK').value,+$('#quizN').value);break;
  case 'resumeQuiz':showQuestion();break;
  case 'abandonQuiz':ask('إنهاء الاختبار','سنحتفظ بمراجعاتك ونلغي بقية هذه الجولة.',()=>delete prof().quiz,'إنهاء');break;
  case 'answer':answerQuestion(+b);break;
  case 'nextQuestion':nextQuestion();break;
  case 'retryQuiz':quizStart('all',5,b.split(',').map(key=>drills.find(q=>q.key===key)));break;
  case 'dueQuiz':quizStart('all',5,dueItems(poolQuiz()));break;
  case 'chooseCards':cards($('#cardK').value);break;
  case 'quickCards':cards('all',false,nextSet(allCards(),5));break;
  case 'dueCards':cards('all',false,dueItems(allCards()));break;
  case 'createCard':noteEditor($('#cardK').value==='all'?subjects()[0]:$('#cardK').value,null,true);break;
  default:return false
 }
 return true
}
function checkReview(p,ok,arr,sub,validNum){
 const keyOrAll=k=>k==='all'||sub(k);
 for(let v of Object.values(p.recall||{}))ok(validDate(v.due)&&validDate(v.last)&&typeof v.ok==='boolean'&&Number.isInteger(v.step)&&validNum(v.step,0,4)&&validNum(v.attempts,1,1e9));
 for(let r of arr(p.rounds||[]))ok(validDate(r.d)&&keyOrAll(r.k)&&validNum(r.total,1,5000)&&validNum(r.ok,0,r.total));
 if(p.quiz){
   let q=p.quiz;
   ok(keyOrAll(q.k)&&arr(q.keys).every(isDrill)&&Number.isInteger(q.idx)&&q.idx>=0&&q.idx<q.keys.length&&arr(q.order).slice().sort().join('')==='012'&&q.order.every(Number.isInteger)&&arr(q.answers).every(x=>q.order.includes(x))&&[q.idx,q.idx+1].includes(q.answers.length));
   if(q.answers.length>q.idx)ok(p.recall?.[q.keys[q.idx]])
 }
}
