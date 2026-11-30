// ---------- v11: quiz levels + optional leaderboard
const BOARD='https://noor-board.magedibrahim161.workers.dev',NLV=30,PASS=7;
S.lv=S.lv||{};S.lb=Object.assign({on:false,k:'',name:''},S.lb||{});
const rn=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n};
const pk=a=>a[rn(a.length)];
const tierOf=n=>n<=10?1:n<=20?2:3;
const TNAME={1:'سهل',2:'متوسط',3:'صعب'},TPTS={1:5,2:8,3:10};
function lvlBest(n){return S.lv[n]||0}
function lvlOpen(n){return n===1||lvlBest(n-1)>=PASS}
function genLevel(n,seen){
 const i=quizState?quizState.i:0,t=tierOf(n),cat=['quran','hadith','tafsir','quran','hadith','tafsir','quran','hadith','tafsir','quran'][i%10];
 const pools={quran:t===1?['order','count','neighbor','prophetsurah']:t===2?['complete','whichsurah','firstlast','juz']:['missing','nextprev','ayahno'],hadith:t===1?['nawcomp']:t===2?['nawcomp','nawmiss']:['bukh','musl','bukhm','muslm'],tafsir:t===1?['taf1']:t===2?['taf1','taf2']:['taf2']};
 for(let g=0;g<1500;g++){let q=null;try{q=Quiz.FN[pk(pools[cat])]()}catch(e){}if(!q||seen.has(q.k))continue;
  if(g<1000&&t===1&&(q.q.length>190||Math.max(...q.o.map(x=>x.length))>105))continue;
  q.tier=t;return q}
 // Keep category coverage if the saved history has exhausted a small pool.
 for(let g=0;g<1500;g++){const q=Quiz.FN[pk(pools[cat])]();if(q){q.tier=t;q.rep=1;return q}}
 throw new Error('question unavailable')
}
const ORIG_GEN=Quiz.gen;Quiz.gen=(cat,seen)=>/^lv\d+$/.test(cat)?genLevel(+cat.slice(2),seen):ORIG_GEN(cat,seen);
async function startLevel(n){if(!lvlOpen(n)){toast('أكمل المرحلة السابقة بـ ٧ إجابات صحيحة');return}
 loading('جاري تجهيز الأسئلة…');try{await loadJS('tafsir_muyassar');if(n>20){await loadJS('hadith_bukhari');await loadJS('hadith_muslim')}}catch(e){toast('تعذر تحميل البيانات');levelsView();return}
 await start('lv'+n);if(quizState)quizState.lvl=n}
function levelsView(){const done=Object.keys(S.lv).filter(k=>S.lv[k]>=PASS).length;
 M.innerHTML=topbar('المراحل','٣٠ مرحلة من السهل إلى الصعب')+`<div class="card" style="text-align:center"><b>أنجزت ${AD(done)} من ${AD(NLV)}</b><div class="mu">كل مرحلة ١٠ أسئلة متنوعة من القرآن والتفسير والحديث. لفتح التالية اجمع ${AD(PASS)} إجابات صحيحة. في كل مرحلة: ٤ قرآن، ٣ حديث، ٣ تفسير. النقاط تُحتسب عند تحسين أفضل نتيجة فقط.</div></div><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">${Array.from({length:NLV},(_,i)=>i+1).map(n=>{const o=lvlOpen(n),b=lvlBest(n),t=tierOf(n);return `<button class="pill ${b>=PASS?'on':''}" style="flex-direction:column;gap:2px;padding:10px 0;justify-content:center;opacity:${o?1:.45}" onclick="startLevel(${n})"><b style="font-size:17px">${o?AD(n):'🔒'}</b><span style="font-size:10px;opacity:.85">${TNAME[t]}</span><span style="font-size:10px">${b?AD(b)+'/١٠':'—'}</span></button>`}).join('')}</div><div class="mu" style="margin-top:12px">الصعوبة تُحدَّد حسب نوع السؤال (مثل: نصوص أقصر وأسئلة مباشرة أولًا، ثم إكمال النصوص واسترجاعها)، وهي تقدير وليست قياسًا دقيقًا.</div><div style="margin-top:12px"><button class="btn tq" onclick="push(board)">🏆 لوحة الترتيب</button></div>`}
const _res=result;
result=function(){const st=quizState;if(!st||!st.lvl)return _res();if(st.finished)return;st.finished=1;const n=st.lvl,ok=st.ok,prev=lvlBest(n),pass=ok>=PASS;S.rounds++;S.xp+=20;
 if(ok>prev)S.lv[n]=ok;save();saveSeen();
 const t=tierOf(n),delta=Math.min(100,Math.max(0,ok-prev)*TPTS[t]);st.active=0;if(ok>S.best)S.best=ok;save();
 M.innerHTML=`<div class="big" style="margin-top:30px">${pass?'🏆':'📚'}</div><h1 style="text-align:center">${pass?'أحسنت! أنجزت المرحلة '+AD(n):'لم تكتمل المرحلة '+AD(n)}</h1><div class="card hero"><div style="font-size:42px;font-weight:700;color:var(--gd)">${AD(ok)} / ١٠</div><div class="mu">${pass?(n<NLV?'فُتحت المرحلة '+AD(n+1):'أنهيت كل المراحل'):'تحتاج '+AD(PASS)+' إجابات صحيحة'} · نقاط الترتيب +${AD(delta)}</div></div>${pass&&n<NLV?`<button class="btn" onclick="startLevel(${n+1})">المرحلة التالية</button><div style="height:10px"></div>`:''}<button class="btn ${pass&&n<NLV?'tq':''}" onclick="startLevel(${n})">إعادة المرحلة</button><div style="height:10px"></div><button class="btn tq" onclick="quizState=null;go('quiz');push(levelsView)">كل المراحل</button><div id="lbn" class="mu" style="text-align:center;margin-top:10px"></div>`;
 if(S.lb.on&&delta>0)lbSend(delta,n)}
const _vq=VIEWS.quiz;VIEWS.quiz=function(){_vq();const c=document.querySelector('.cats');if(c)c.insertAdjacentHTML('beforebegin',`<button class="card" style="width:100%;text-align:right;color:inherit;font:inherit;border-color:var(--tq)" onclick="push(levelsView)"><div class="row"><span style="font-size:28px">🎖️</span><div><b>المراحل · ٣٠ مرحلة</b><div class="mu">من السهل للصعب، وتنافس في لوحة الترتيب</div></div></div></button>`)};
// ----- leaderboard (optional, opt-in)
function lbNet(path,body){return fetch(BOARD+path,{method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,cache:'no-store'}).then(r=>r.json())}
let LBSENDING=false;
function lbSend(d,lvl){S.lb.pending=(S.lb.pending||0)+d;S.lb.pl=Math.max(S.lb.pl||1,lvl);save();lbFlush()}
function lbFlush(){if(!S.lb.on||!S.lb.pending||LBSENDING)return;LBSENDING=true;const amount=Math.min(100,S.lb.pending),key=S.lb.k;lbNet('/submit',{k:key,name:S.lb.name,d:amount,lvl:S.lb.pl||1}).then(j=>{if(S.lb.k!==key)return;const e=document.getElementById('lbn');if(j.ok){S.lb.pending=Math.max(0,S.lb.pending-amount);save();if(e)e.textContent=j.added<amount?'وصلت للحد اليومي للنقاط':'تم تحديث ترتيبك'}else if(e)e.textContent='لم تُرسَل النقاط بعد، أعد فتح الترتيب للمحاولة'}).catch(()=>{const e=document.getElementById('lbn');if(e)e.textContent='لا يوجد اتصال، نقاطك محفوظة للمحاولة عند فتح الترتيب'}).finally(()=>{LBSENDING=false})}
let BTAB='w';
function board(){const L=S.lb;if(L.on)lbFlush();
 if(!L.on){M.innerHTML=topbar('لوحة الترتيب','اختيارية')+`<div class="card"><b>انضم للترتيب (اختياري)</b><div class="mu" style="line-height:1.9;margin:8px 0">اكتب اسمًا يظهر للجميع. لا نطلب بريدًا ولا رقمًا ولا حسابًا.<br><b>ما يُرسَل:</b> الاسم الذي تكتبه، نقاطك، أعلى مرحلة، ومفتاح عشوائي يُنشأ على جهازك ليعرف الخادم أنك أنت. الخادم يرى عنوان الاتصال (IP) كأي موقع لكن لا يحفظه التطبيق بصورته الأصلية؛ يُحفظ ملخّص رقمي يومي للحد من الإساءة. الاستضافة لدى Cloudflare وقد تعالج بيانات اتصال تشغيلية وفق سياستها.<br><b>ما يظهر للناس:</b> اسمك ونقاطك وأعلى مرحلة.<br><b>الحذف:</b> زر «احذف بياناتي» يمسح سجل الترتيب من قاعدة البيانات. مسح التطبيق أو بياناته يُفقدك مفتاح الحذف والوصول لترتيبك. لا تستخدم اسمك الحقيقي أو أي معلومات شخصية.<br>بدون إعلانات وبدون تتبع. الأسماء المسيئة تُرفض.</div><input id="nm" maxlength="20" placeholder="الاسم (٢ إلى ٢٠ حرفًا)" style="width:100%;padding:12px;border-radius:14px;border:1px solid #ffffff22;background:#ffffff10;color:inherit;font:inherit;user-select:text"><div id="nme" class="mu" style="color:var(--co);min-height:20px"></div><button class="btn" onclick="lbJoin()">انضم وأوافق على ما سبق</button></div>`;return}
 M.innerHTML=topbar('لوحة الترتيب',esc(L.name))+`<div class="row" style="gap:8px;margin-bottom:10px"><button class="pill ${BTAB==='w'?'on':''}" onclick="BTAB='w';board()">هذا الأسبوع</button><button class="pill ${BTAB==='a'?'on':''}" onclick="BTAB='a';board()">كل الوقت</button><div class="sp"></div><button class="pill" onclick="board()">↻</button></div><div id="me" class="card mu">…</div><div id="bl"><div class="mu" style="text-align:center">جاري التحميل…</div></div><div class="mu" style="margin:10px 0">اضغط على اسم للإبلاغ عن إساءة. لا يمكن منع الغش تمامًا: النقاط يرسلها التطبيق، والخادم يضع حدودًا يومية فقط.</div><button class="pill" onclick="lbDel()">🗑️ احذف بياناتي واخرج من الترتيب</button>`;
 lbNet('/me',{k:L.k}).then(j=>{const m=j.me;if(!$('#me'))return;$('#me').innerHTML=m?`ترتيبك هذا الأسبوع: <b>${m.rankWeek?AD(m.rankWeek):'—'}</b> · كل الوقت: <b>${AD(m.rankAll)}</b><br>نقاطك: الأسبوع ${AD(m.week)} · الإجمالي ${AD(m.total)}`:'لم تُسجَّل نقاط بعد. العب مرحلة.'}).catch(()=>{const e=$('#me');if(e)e.textContent='لا يوجد اتصال'});
 lbNet('/top'+(BTAB==='w'?'?w=1':'')).then(j=>{const r=j.rows||[];if(!$('#bl'))return;$('#bl').innerHTML=r.length?r.map((x,i)=>`<div class="sur" onclick="lbRep(${i})"><div class="num">${AD(i+1)}</div><div style="flex:1"><b>${esc(x.name)}</b><div class="mu">مرحلة ${AD(x.lvl)}</div></div><b style="color:var(--gd)">${AD(x.s)}</b></div>`).join(''):'<div class="mu" style="text-align:center">لا أحد بعد. كن الأول!</div>';window.__rows=r}).catch(()=>{const e=$('#bl');if(e)e.textContent='تعذر تحميل الترتيب. تأكد من الإنترنت.'})}
function lbJoin(){const n=($('#nm').value||'').replace(/\s+/g,' ').trim();if(n.length<2||n.length>20){$('#nme').textContent='الاسم من ٢ إلى ٢٠ حرفًا';return}
 if(!/^[A-Za-z0-9\u0600-\u06FF ._-]+$/.test(n)){$('#nme').textContent='استخدم حروفًا وأرقامًا فقط';return}
 const k=Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b=>b.toString(16).padStart(2,'0')).join('');
 lbNet('/submit',{k,name:n,d:0,lvl:Math.max(1,...Object.keys(S.lv).filter(x=>S.lv[x]>=PASS).map(Number))}).then(j=>{if(j.ok){S.lb={on:true,k,name:n};save();toast('تم الانضمام');board()}else $('#nme').textContent=j.e==='name'?'هذا الاسم غير مقبول، جرّب اسمًا آخر':'تعذر التسجيل الآن'}).catch(()=>{$('#nme').textContent='لا يوجد اتصال بالإنترنت'})}
function lbDel(){if(!confirm('سيُحذف اسمك ونقاطك من الخادم. متأكد؟'))return;lbNet('/delete',{k:S.lb.k}).then(j=>{if(!j.ok)throw new Error('delete');S.lb={on:false,k:'',name:''};save();toast('تم حذف بياناتك');board()}).catch(()=>toast('تعذر الحذف، تأكد من الإنترنت'))}
function lbRep(i){const x=(window.__rows||[])[i];if(!x||x.name===S.lb.name)return;if(confirm('الإبلاغ عن الاسم «'+x.name+'»؟'))lbNet('/report',{k:S.lb.k,name:x.name}).then(()=>toast('تم الإبلاغ، شكرًا')).catch(()=>toast('تعذر الإرسال'))}
Object.assign(window,{startLevel,levelsView,board,lbJoin,lbDel,lbRep});
