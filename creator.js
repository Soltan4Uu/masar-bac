'use strict';
const signature=()=>'<span class="signature" dir="ltr" lang="en">By soltan</span>';
function brandMark(){
 return `<div class="markGroup">${btn('go:home',logo())}${btn('maker',signature(),'makerLink','صانع التطبيق · By soltan')}</div>`
}
const seal=()=>`<span class="seal" aria-hidden="true"><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M50 3 64 17 83 17 83 36 97 50 83 64 83 83 64 83 50 97 36 83 17 83 17 64 3 50 17 36 17 17 36 17Z"/><circle cx="50" cy="50" r="32" stroke-dasharray="1 4"/><path d="M50 8 53 13 50 18 47 13ZM50 82 53 87 50 92 47 87Z" fill="currentColor"/></svg><i>S</i></span>`;
function makerBanner(){
 return btn('maker',seal()+'<span class="byCopy"><b>صانع مسار باك</b><small>عن الصانع والتطبيق</small></span>'+signature(),'makerBanner','معلومات الصانع · By soltan')
}
function maker(){
 if(menu){menu=false;render()}
 show('عن صانع التطبيق',`<div class="folio"><section class="makerPanel">${seal()}<div class="goldRule"></div>${signature()}<div class="goldRule"></div><p>مسار باك <span>✦</span> الجزائر</p></section>
 <h3>Soltan <span aria-hidden="true">·</span> صانع مسار باك</h3>
 <p>أنشأ <bdi>Soltan</bdi> تطبيق مسار باك ليجمع لتلاميذ البكالوريا في الجزائر ما يحتاجونه كل يوم، من اختيار الدرس وبرمجة الحصّة إلى حلّ الموضوع ومراجعة الأخطاء.</p>
 <div class="makersNote">${I('BookOpen',19)}<span>تطبيق تعليمي مستقل للشعب السبع. المواعيد المعتمدة تصدر عن وزارة التربية الوطنية والديوان الوطني للامتحانات والمسابقات.</span></div>
 <div class="actions center wrap">${btn('go:library:official','المصادر الرسمية','soft sm')}${btn('go:review','مراجعة اليوم','primary sm')}</div></div>`,null,'','makerDialog')
}
