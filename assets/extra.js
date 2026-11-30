// ---------- ruqyah (Quran verses + authentic hadith, each with its source) and offline recitation library
const SRC_NOTE=k=>{const n=k.slice(1);return k[0]==='B'?`صحيح البخاري، حديث رقم ${AD(n)}`:`صحيح مسلم، حديث رقم ${AD(n)} (ترقيم قاعدة hadith-api)`};
const RQ_Q=[
 ['سورة الفاتحة',[[1,1,7]],'B5736','في الحديث: قرأ الصحابي بأم القرآن على الملدوغ فبرأ، وأقرّه النبي ﷺ.'],
 ['آية الكرسي',[[2,255,255]],'B5010','في الحديث: «إذا أويت إلى فراشك فاقرأ آية الكرسي لن يزال معك من الله حافظ ولا يقربك شيطان حتى تصبح».'],
 ['خواتيم سورة البقرة',[[2,285,286]],'B5009','في الحديث: «من قرأ بالآيتين من آخر سورة البقرة في ليلة كفتاه».'],
 ['الإخلاص والفلق والناس',[[112,1,4],[113,1,5],[114,1,6]],'B5017','في الحديث: كان النبي ﷺ ينفث في كفيه ويقرأ هذه السور ثم يمسح بهما جسده ثلاث مرات.']];
const RQ_H=[
 ['دعاء للمريض','B5675'],['رقية جبريل للنبي ﷺ','M5700'],['عند الألم في الجسد','M5737'],['تعويذ الأبناء','B3371'],['التعوذ عند النزول في مكان','M6878'],['قراءة المعوذات عند المرض','B5016']];
const RQ_A=['ما يقول من أحس وجعا في جسده','ما يقال عند الفزع','الدعاء للمريض في عيادته','دعاء الكرب'];
function hadithBox(k){const h=RUQYAH_H[k];if(!h)return '';return `<div class="mu" style="margin-top:8px">المصدر: ${SRC_NOTE(k)}</div><details style="margin-top:6px"><summary class="mu" style="cursor:pointer">نص الحديث كاملاً بسنده</summary><div style="font-family:Naskh,serif;font-size:18px;line-height:2;margin-top:6px">${esc(h.t)}</div></details>`}
function ruqyah(){
 const q=RQ_Q.map(r=>{const v=r[1].map(([s,a,b])=>QURAN[s-1].ayahs.slice(a-1,b).join(' ')).join(' ');const ref=r[1].map(([s,a,b])=>`${QURAN[s-1].name} ${AD(a)}${a===b?'':'-'+AD(b)}`).join(' · ');
  return `<div class="card"><b>${r[0]}</b><div class="dua">﴿ ${v} ﴾</div><div class="mu" style="text-align:center">${ref}</div><div class="mu" style="margin-top:8px">${r[3]}</div>${hadithBox(r[2])}</div>`}).join('');
 const h=RQ_H.map(r=>{const o=RUQYAH_H[r[1]];return `<div class="card"><b>${r[0]}</b>${o.s?`<div class="dua" style="font-size:22px">${esc(o.s)}</div>`:''}${o.s?'':'<div class="mu" style="margin-top:6px">الحديث في المصدر:</div>'}${hadithBox(r[1])}</div>`}).join('');
 const a=RQ_A.map(nm=>{const i=ADHKAR.findIndex(c=>c.c.trim()===nm);return i<0?'':`<button class="card" style="width:100%;text-align:right;color:inherit;font:inherit" onclick="push(()=>cat(${i}))"><b>${nm}</b><div class="mu">من حصن المسلم · ${AD(ADHKAR[i].i.length)} أذكار</div></button>`}).join('');
 M.innerHTML=topbar('الرقية الشرعية')+`<div class="card"><div class="mu" style="line-height:1.9">الرقية الشرعية قراءة من القرآن وأدعية ثابتة عن النبي ﷺ، والشفاء بيد الله. لا تغني عن مراجعة الطبيب، ولا تُقرأ بألفاظ لا أصل لها. كل ما هنا نص قرآني أو حديث من البخاري ومسلم برقمه. للحالات الصعبة ارجع إلى عالم ثقة.</div></div><h2>من القرآن الكريم</h2>${q}<h2>أدعية من السنة الصحيحة</h2>${h}<h2>من حصن المسلم</h2>${a}`}
window.ruqyah=ruqyah;

// ----- recitation library
const AUD_BASE='https://cdn.mp3quran.net/audio/';
let aFail={},aRec=S.arec||'alafasy',aFiles={},aQ=[],aCur=null,pl=null,plN=0,plLocal=false,aProg={},aConfirm=false;
const recObj=()=>AUDIO.find(r=>r[0]===aRec)||AUDIO[0];
const mb=b=>AD((b/1048576).toFixed(b<1048576*10?1:0).replace('.','٫'));
const hasNative=()=>!!(window.Android&&Android.dlStart);
function loadFiles(){aFiles={};if(!hasNative())return;try{JSON.parse(Android.dlList()).forEach(([r,n,sz])=>{(aFiles[r]=aFiles[r]||{})[n]=sz})}catch(e){}}
const isDown=(r,n)=>!!(aFiles[r]&&aFiles[r][n]);
function surl(n){const r=recObj();return AUD_BASE+r[2]+n+'.mp3'}
function lurl(n){return 'file://'+Android.audioDir()+'/'+aRec+'/'+n+'.mp3'}
function nst(s){try{if(window.Android&&Android.mediaState)Android.mediaState(s,s&&plN&&QURAN[plN-1]?'سورة '+QURAN[plN-1].name:'')}catch(e){}}
function plStop(q){if(pl){pl.onended=null;pl.onerror=null;pl.onplaying=null;pl.onpause=null;pl.pause();pl=null}plN=0;if(!q)nst(0)}
window.plStop=plStop;
function plPlay(n){stopAudio(1);plStop(1);plN=n;plLocal=hasNative()&&isDown(aRec,n);pl=new Audio(plLocal?lurl(n):surl(n));
 pl.ontimeupdate=()=>{const b=$('#pbar');if(b&&pl&&pl.duration){b.value=pl.currentTime/pl.duration*1000;const t=$('#ptime');if(t)t.textContent=AD(fm(pl.currentTime))+' / '+AD(fm(pl.duration))}};
 pl.onended=()=>{if(n<114)plPlay(n+1);else{plStop();audioLib(true)}};
 pl.onerror=()=>{if(plLocal){plLocal=false;const p=new Audio(surl(n));plStop2(p,n)}else{plStop();toast(navigator.onLine===false?'لا يوجد اتصال بالإنترنت. حمّل السورة لتعمل بدونه':'تعذر تشغيل السورة من الخادم. جرّب مرة أخرى أو حمّلها');audioLib(true)}};
 pl.onplaying=()=>nst(1);pl.onpause=()=>nst(2);pl.play().catch(()=>{});audioLib(true)}
function plStop2(p,n){pl=p;plN=n;p.onplaying=()=>nst(1);p.onpause=()=>nst(2);p.onended=()=>{if(n<114)plPlay(n+1)};p.play().catch(()=>{});audioLib(true)}
const fm=s=>{s=Math.floor(s||0);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function plToggle(){if(!pl)return;if(pl.paused)pl.play();else pl.pause();audioLib(true)}
function plSeek(v){if(pl&&pl.duration)pl.currentTime=v/1000*pl.duration}
function selRec(i){aRec=i;S.arec=i;save();plStop();aConfirm=false;audioLib(true)}
const dlMsg=c=>c==='net'?'لا يوجد اتصال بالإنترنت أو الشبكة ضعيفة. اضغط إعادة للمتابعة من حيث توقف':c==='timeout'?'انتهت مهلة الاتصال (الشبكة بطيئة). اضغط إعادة للمتابعة':c==='ssl'?'مشكلة في الاتصال الآمن. تأكد من تاريخ ووقت الهاتف':c==='disk'?'مساحة الهاتف ممتلئة':c==='http404'?'الملف غير موجود على الخادم':c.startsWith('http')?'الخادم رفض الطلب ('+c.slice(4)+'). جرّب لاحقاً':c==='badurl'?'رابط غير مسموح':'تعذر إكمال التحميل ('+c+'). اضغط إعادة';
function dlNext(){if(aCur||!aQ.length)return;const [r,n]=aQ.shift(),o=AUDIO.find(x=>x[0]===r);
 if(Android.freeBytes()<o[3][n-1]+80*1048576){toast('المساحة لا تكفي');aQ=[];aProg={};audioLib(true);return}
 aCur=[r,n];aProg[r+n]=0;Android.dlStart(r+'/'+n,AUD_BASE+o[2]+n+'.mp3',r,n);audioLib(true)}
window.onDl=(id,got,total,st)=>{const [r,ns]=id.split('/'),n=+ns;
 if(st==='prog'){aProg[r+n]=total?got/total:0;const e=document.getElementById('dp'+n);if(e&&r===aRec)e.textContent=AD(Math.round(aProg[r+n]*100))+'٪';return}
 aCur=null;delete aProg[r+n];
 if(st==='done'){(aFiles[r]=aFiles[r]||{})[n]=got}
 else if(st.startsWith('err')){const c=st.slice(4);aFail[r+n]=c;aQ=[];toast(dlMsg(c))}
 else if(st==='cancel'){}
 if(tab==='quran'&&$('#albody'))audioLib(true);dlNext()};
function dlOne(n){delete aFail[aRec+n];if(!hasNative()){toast('التحميل متاح داخل التطبيق فقط');return}if(isDown(aRec,n)||aQ.some(q=>q[0]===aRec&&q[1]===n)||(aCur&&aCur[0]===aRec&&aCur[1]===n))return;aQ.push([aRec,n]);aProg[aRec+n]=aProg[aRec+n]||0;dlNext();audioLib(true)}
function dlDel(n){Android.dlDelete(aRec,n);if(aFiles[aRec])delete aFiles[aRec][n];if(plN===n&&plLocal)plStop();audioLib(true)}
function dlCancel(n){aQ=aQ.filter(q=>!(q[0]===aRec&&q[1]===n));delete aProg[aRec+n];if(aCur&&aCur[0]===aRec&&aCur[1]===n)Android.dlCancel(aRec+'/'+n);audioLib(true)}
function dlAll(){if(!hasNative()){toast('التحميل متاح داخل التطبيق فقط');return}const o=recObj();let tot=0;for(let n=1;n<=114;n++)if(!isDown(aRec,n))tot+=o[3][n-1];if(!tot){toast('كل السور محمّلة');return}
 if(!aConfirm){aConfirm=true;audioLib(true);return}aConfirm=false;for(let n=1;n<=114;n++)if(!isDown(aRec,n)&&!aQ.some(q=>q[0]===aRec&&q[1]===n))aQ.push([aRec,n]);dlNext();audioLib(true)}
function dlStopAll(){const cur=aCur;aQ=[];aProg={};if(cur)Android.dlCancel(cur[0]+'/'+cur[1]);aConfirm=false;audioLib(true)}
function audioLib(keep){if(keep&&!document.querySelector('#albody'))return;if(!keep){loadFiles();aConfirm=false}
 const o=recObj(),mine=aFiles[aRec]||{},cnt=Object.keys(mine).length,used=Object.values(mine).reduce((a,b)=>a+b,0);let rest=0;for(let n=1;n<=114;n++)if(!mine[n])rest+=o[3][n-1];
 const busy=aCur||aQ.length,sc=document.querySelector('#albody'),y=sc?M.scrollTop:0;
 M.innerHTML=topbar('التلاوات بدون إنترنت')+`<div id="albody"><div class="row" style="margin-bottom:10px;gap:6px;flex-wrap:wrap">${AUDIO.map(r=>`<button class="pill ${r[0]===aRec?'on':''}" onclick="selRec('${r[0]}')">${r[1]}</button>`).join('')}</div>
<div class="card"><div class="mu">القارئ: <b style="color:var(--gd)">${o[1]}</b> · محمّل ${AD(cnt)} من ١١٤ سورة${cnt?' ('+mb(used)+' ميجا على جهازك)':''}</div>
<div class="mu">حجم المصحف كاملاً لهذا القارئ: ${mb(o[3].reduce((a,b)=>a+b,0))} ميجا. حمّل السور التي تريدها فقط، أو الكل على واي فاي.</div>
${busy?`<button class="btn" style="margin-top:10px;background:linear-gradient(135deg,#ff6b6b,#ff8e53)" onclick="dlStopAll()">إيقاف التحميل (${AD(aQ.length+(aCur?1:0))} متبقية)</button>`:rest?`<button class="btn tq" style="margin-top:10px" onclick="dlAll()">${aConfirm?`تأكيد: تحميل ${mb(rest)} ميجا؟`:`⬇ تحميل كل السور (${mb(rest)} ميجا)`}</button>`:''}</div>
${pl?`<div class="card done" style="position:sticky;top:0;z-index:3"><div class="row"><b>سورة ${QURAN[plN-1].name}</b><span class="mu">${plLocal?'من الجهاز':'بث من الإنترنت'}</span><div class="sp"></div><button class="pill" onclick="plPlay(${Math.max(1,plN-1)})">⏮</button><button class="pill" onclick="plToggle()">${pl.paused?'▶':'⏸'}</button><button class="pill" onclick="plPlay(${Math.min(114,plN+1)})">⏭</button></div><input id="pbar" type="range" min="0" max="1000" value="0" style="width:100%;margin-top:8px" oninput="plSeek(this.value)"><div id="ptime" class="mu" style="text-align:center;direction:ltr">00:00 / 00:00</div></div>`:''}
${QURAN.map(s=>{const n=s.n,d=isDown(aRec,n),q=aQ.some(x=>x[0]===aRec&&x[1]===n),a=aCur&&aCur[0]===aRec&&aCur[1]===n;
 return `<div class="sur" style="${plN===n?'background:#2dd4bf22':''}"><div class="num" onclick="plPlay(${n})">${AD(n)}</div><div style="flex:1" onclick="plPlay(${n})"><b>${s.name}</b><div class="mu">${mb(o[3][n-1])} ميجا${d?' · محمّلة ✓':''}</div></div>${a?`<span class="pill" id="dp${n}" onclick="dlCancel(${n})">${AD(Math.round((aProg[aRec+n]||0)*100))}٪ ✕</span>`:q?`<span class="pill" onclick="dlCancel(${n})">في الانتظار ✕</span>`:d?`<button class="pill" onclick="dlDel(${n})">🗑</button>`:aFail[aRec+n]?`<button class="pill" style="background:#ff6b6b44" onclick="dlOne(${n})">⟳ إعادة</button>`:`<button class="pill" onclick="dlOne(${n})">⬇</button>`}<button class="pill" onclick="plPlay(${n})">▶</button></div>`}).join('')}
<div class="mu" style="margin-top:10px">المصدر: المكتبة الصوتية mp3quran.net (روابط التلاوات متاحة للمطورين والزوار بحسب سياستهم). تُحفظ الملفات داخل التطبيق، وحذف التطبيق يحذفها. يستمر تشغيل السور عند قفل الشاشة أو التنقل بين صفحات التطبيق، وفي الإشعار أزرار إيقاف مؤقت وإيقاف.</div></div>`;
 if(keep)M.scrollTop=y}
window.plToggleBg=()=>{if(!pl)return;if(pl.paused)pl.play();else pl.pause();audioLib(true)};window.audioLib=audioLib;window.plPlay=plPlay;window.plToggle=plToggle;window.plSeek=plSeek;window.selRec=selRec;window.dlOne=dlOne;window.dlDel=dlDel;window.dlCancel=dlCancel;window.dlAll=dlAll;window.dlStopAll=dlStopAll;
window.onPause=()=>{};
// ----- home shortcuts
function homeExtra(){let nx='';if(S.loc){try{const n=nextPrayer(S.loc);nx=`<button class="card" style="width:100%;text-align:right;color:inherit;font:inherit" onclick="go('salah')"><div class="row"><span style="font-size:28px">🕌</span><div><div class="mu">الصلاة القادمة · ${S.loc.name}</div><b>${n.l} ${fmtT(n.at,S.loc.tz||devTZ())}</b></div></div></button>`}catch(e){}}
 else nx=`<button class="card" style="width:100%;text-align:right;color:inherit;font:inherit" onclick="go('salah')"><div class="row"><span style="font-size:28px">🕌</span><div><b>مواقيت الصلاة والقبلة</b><div class="mu">حدد موقعك لتظهر لك المواقيت بدون إنترنت</div></div></div></button>`;
 return nx+`<div class="row" style="gap:10px;margin-bottom:12px"><button class="card" style="flex:1;margin:0;text-align:center;color:inherit;font:inherit" onclick="push(ruqyah)">🛡️<div><b>الرقية الشرعية</b></div></button><button class="card" style="flex:1;margin:0;text-align:center;color:inherit;font:inherit" onclick="go('salah');push(qibla)">🧭<div><b>القبلة</b></div></button></div>`}
window.homeExtra=homeExtra;
