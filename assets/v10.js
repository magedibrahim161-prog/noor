// ---------- v10: tasbih, notifications, settings/theme, stories, nasheeds, update notice
const APPV='21.0';
S.nf=Object.assign({adhan:false,pr:{fajr:1,dhuhr:1,asr:1,maghrib:1,isha:1},daily:false,dt:'08:00',dk:'mix',upd:true},S.nf||{});
S.th=S.th||'dark';S.zm=S.zm||100;
S.tas=Object.assign({p:0,c:0,t:33,tot:{}},S.tas||{});
const hasA=()=>!!(window.Android&&Android.setSchedule);
// ----- theme + text size
function applyTheme(){const l=S.th==='light'||(S.th==='auto'&&window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches);
 document.body.classList.toggle('light',l);const bar=l?'#f4f6ff':'#0A1030';
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=bar;
 M.style.zoom=S.zm/100}
applyTheme();
// ----- scheduling
const PN={fajr:'الفجر',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'};
function dailyText(k){// k = day offset; content comes only from the bundled verified data
 const day=dayN()+k;let kind=S.nf.dk;if(kind==='mix')kind=['ayah','hadith','dhikr'][day%3];
 if(kind==='ayah'){const c=[];QURAN.forEach(s=>s.ayahs.forEach((a,i)=>{const w=a.split(' ').length;if(w>=5&&w<=24)c.push([s,i+1,a])}));const [s,i,a]=c[(day*7919)%c.length];return['نور · آية اليوم','﴿ '+a+' ﴾\nسورة '+s.name+' · آية '+AD(i)]}
 if(kind==='hadith'){const hs=H_NAWAWI.filter(x=>hMatn(x).length<=330);const h=hs[(day*31)%hs.length];return['نور · حديث اليوم','«'+hMatn(h)+'»\nالأربعون النووية · حديث رقم '+AD(h[0])+((h[1].match(/\[(رَوَاهُ[^\]]*)\]/)||[])[1]?' · '+h[1].match(/\[(رَوَاهُ[^\]]*)\]/)[1]:'')]}
 const dh=[];ADHKAR.forEach(c=>c.i.forEach(it=>{const t=it.t.replace(/^\(+|\)+\.?$/g,'').trim();if(t.length>=25&&t.length<=170&&!/\[|\]/.test(t))dh.push([c.c.trim(),t])}));const d=dh[(day*13)%dh.length];return['نور · ذكر اليوم',d[1]+'\n'+d[0]]}
function buildEvents(){const ev=[],now=Date.now();
 if(S.nf.adhan&&S.loc){for(let k=0;k<30;k++){let t;try{t=dayTimes(S.loc,k)}catch(e){continue}for(const key in PN)if(S.nf.pr[key]&&t[key]>now+5000)ev.push([Math.round(t[key]),'adhan','حان الآن موعد أذان '+PN[key],'حسب مواقيت '+(S.loc.name||'موقعك')+' · نور'])}}
 if(S.nf.daily){const [h,m]=S.nf.dt.split(':').map(Number);for(let k=0;k<30;k++){const d=new Date();d.setDate(d.getDate()+k);d.setHours(h,m,0,0);if(d.getTime()>now+5000){const [t,b]=dailyText(k);ev.push([d.getTime(),'daily',t,b])}}}
 return ev.sort((a,b)=>a[0]-b[0])}
function syncSched(){if(!hasA())return;try{Android.setUpdCheck(!!S.nf.upd)}catch(e){}try{Android.setSchedule(JSON.stringify(buildEvents()))}catch(e){}}
window.addEventListener('load',()=>setTimeout(syncSched,1500));
const oldOnLoc=window.onLoc;
// ----- tasbih
const TP=['سبحان الله','الحمد لله','الله أكبر','لا إله إلا الله','أستغفر الله','سبحان الله وبحمده','سبحان الله العظيم','لا حول ولا قوة إلا بالله','اللهم صل وسلم على نبينا محمد'];
function tasbih(){const T=S.tas,p=TP[T.p],tot=T.tot[p]||0;
 M.innerHTML=topbar('المسبحة','عدّاد التسبيح')+`<div class="card" style="text-align:center"><div class="ayah" style="font-size:24px">${p}</div><div class="mu">اللفظ المختار · الإجمالي ${AD(tot)}</div></div>
<div style="display:flex;justify-content:center;margin:14px 0"><button id="tb" onclick="tasTap()" style="width:210px;height:210px;border-radius:50%;border:0;color:#fff;font:inherit;background:radial-gradient(circle at 35% 30%,#8f75ff,#5b8cff 60%,#2c3fa8);box-shadow:0 14px 40px #5b8cff66,inset 0 -8px 20px #0003"><div id="tc" style="font-size:64px;font-weight:700">${AD(T.c)}</div><div style="font-size:13px;opacity:.85">${T.t?'من '+AD(T.t):'بدون حد'}</div></button></div>
<div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:12px">${[33,99,100,0].map(n=>`<button class="pill ${T.t===n?'on':''}" onclick="tasT(${n})">${n?AD(n):'حر'}</button>`).join('')}<button class="pill" onclick="tasCustom()">رقم آخر</button><button class="pill" onclick="tasReset()">↺ تصفير</button></div>
<div class="card"><b>اختر اللفظ</b><div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">${TP.map((x,i)=>`<button class="pill ${i===T.p?'on':''}" style="justify-content:space-between;padding:10px 14px" onclick="tasP(${i})"><span>${x}</span><span class="mu" style="color:inherit;opacity:.8">${AD(T.tot[x]||0)}</span></button>`).join('')}</div></div>`}
function tasTap(){const T=S.tas,p=TP[T.p];T.c++;T.tot[p]=(T.tot[p]||0)+1;
 const e=document.getElementById('tc');if(e)e.textContent=AD(T.c);
 if(T.t&&T.c>=T.t){buzz(220);tone(660,0,.25);tone(880,.15,.3);toast('اكتمل العدد ✨');T.c=0;if(e)e.textContent=AD(0)}else buzz(12);save()}
function tasT(n){S.tas.t=n;S.tas.c=0;save();tasbih()}
function tasCustom(){const v=parseInt(prompt('العدد المطلوب','50'),10);if(v>0&&v<=100000){S.tas.t=v;S.tas.c=0;save();tasbih()}}
function tasReset(){S.tas.c=0;save();tasbih()}
function tasP(i){S.tas.p=i;S.tas.c=0;save();tasbih()}
// ----- settings
function settings(){const N=S.nf,ok=hasA()?(Android.notifOk()?'':'<div class="mu" style="color:var(--co)">التنبيهات مغلقة للتطبيق من إعدادات الهاتف.</div>'):'<div class="mu">التنبيهات تعمل في تطبيق الأندرويد فقط.</div>';
 const sw=(on,f)=>`<button class="pill ${on?'on':''}" onclick="${f}">${on?'مفعّل':'متوقف'}</button>`;
 M.innerHTML=topbar('الإعدادات','المظهر والتنبيهات')+
`<div class="card"><b>المظهر</b><div class="row" style="gap:8px;margin:10px 0">${[['dark','ليلي 🌙'],['light','نهاري ☀️'],['auto','تلقائي']].map(x=>`<button class="pill ${S.th===x[0]?'on':''}" onclick="setTh('${x[0]}')">${x[1]}</button>`).join('')}</div>
<b>حجم الخط</b><div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">${[[90,'صغير'],[100,'عادي'],[115,'كبير'],[130,'كبير جدًا']].map(x=>`<button class="pill ${S.zm===x[0]?'on':''}" onclick="setZm(${x[0]})">${x[1]}</button>`).join('')}</div></div>
<div class="card"><div class="row"><b>أذان عند كل صلاة</b><div class="sp"></div>${sw(N.adhan,'togNf(\'adhan\')')}</div>${ok}
${N.adhan?`<div class="mu" style="margin:6px 0">يحتاج تحديد الموقع من شاشة الصلاة. ${S.loc?'الموقع: '+esc(S.loc.name):'<b style="color:var(--co)">لم يتم تحديد موقع بعد</b>'}</div><div class="row" style="gap:6px;flex-wrap:wrap">${Object.keys(PN).map(k=>`<button class="pill ${N.pr[k]?'on':''}" onclick="togPr('${k}')">${PN[k]}</button>`).join('')}</div>`:''}
<div class="mu" style="margin-top:8px">صوت الأذان مسجل بترخيص CC0 (ملك عام). التنبيه يتبع وضع الصوت في هاتفك.</div></div>
<div class="card"><div class="row"><b>آية أو حديث أو ذكر يوميًا</b><div class="sp"></div>${sw(N.daily,'togNf(\'daily\')')}</div>
${N.daily?`<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><input type="time" value="${N.dt}" onchange="setDt(this.value)" style="background:#ffffff14;color:inherit;border:0;border-radius:12px;padding:8px;font:inherit">${[['mix','متنوع'],['ayah','آية'],['hadith','حديث'],['dhikr','ذكر']].map(x=>`<button class="pill ${N.dk===x[0]?'on':''}" onclick="setDk('${x[0]}')">${x[1]}</button>`).join('')}</div>`:''}
<div class="mu" style="margin-top:8px">المحتوى من القرآن والأربعين النووية والأذكار المدمجة في التطبيق.</div></div>
${hasA()?`<div class="card"><b>شاشة الأذان</b><div class="mu" style="line-height:1.9;margin:8px 0">${Android.fullScreenOk&&Android.fullScreenOk()?'إذن ملء الشاشة متاح.':'قد تحتاج السماح بإشعارات ملء الشاشة.'} أندرويد قد يعرض بطاقة تنبيه بدل الشاشة الكاملة أثناء استخدام الهاتف. هذا إذن منبّه بملء الشاشة، وليس إذن الظهور فوق التطبيقات. اضغط التنبيه لفتح شاشة الأذان إن لم تفتح تلقائيًا.</div><button class="pill" onclick="Android.fullScreenSettings()">إعدادات إذن ملء الشاشة</button></div><div class="card"><button class="pill" onclick="testNf()">🔔 جرّب تنبيه الأذان الآن</button><div class="mu" style="margin-top:8px">الصوت مقطع أذان مدمج مدته ٤٢ ثانية، وليس أذانًا كاملًا. يعمل مع إيقاف من الإشعار. يحترم الصامت والاهتزاز وعدم الإزعاج، ويستخدم مستوى صوت المنبه. ارفع صوت المنبه واسمح بإشعارات نور. إذا رفضت إذن التنبيهات أول مرة، اضغط التجربة مرة أخرى بعد السماح.<br>لو التنبيهات لا تصل في وقتها: افتح إعدادات الهاتف ← البطارية ← نور ← «بدون قيود». ويُجدَّد جدول التنبيهات (٣٠ يومًا) كلما فتحت التطبيق.</div></div>`:''}
<div class="card"><div class="row"><b>التحقق من التحديثات</b><div class="sp"></div>${sw(N.upd,'togNf(\'upd\')')}</div><div class="mu" style="margin-top:6px">عند فتح التطبيق، ومرة كل يوم تقريبًا في الخلفية (في تطبيق الأندرويد)، يسأل التطبيق GitHub عن آخر نسخة، وينبّهك إن وُجدت نسخة أحدث. لا يُرسل أي بيانات عنك، لكن GitHub يرى عنوان الاتصال (IP) كأي موقع. التثبيت يتم بضغطك أنت، فأندرويد لا يسمح بالتثبيت الصامت. إن تعذّر سؤال واجهة GitHub يسأل صفحة المشروع على GitHub Pages.</div><div class="row" style="gap:8px;margin-top:10px"><button class="pill on" onclick="checkUpd(1)">تحقق من التحديث الآن</button></div><div class="mu" style="margin-top:6px">${S.updst?(S.updst.ok?'آخر فحص ناجح: '+new Date(S.updst.t).toLocaleString('ar-EG')+' · آخر نسخة منشورة '+esc(S.updst.tag):'آخر فحص فشل: '+esc(S.updst.err||'')):'لم يُفحص بعد'}</div></div>`}
function setTh(v){S.th=v;save();applyTheme();settings()}
function setZm(v){S.zm=v;save();applyTheme();settings()}
function togNf(k){S.nf[k]=!S.nf[k];save();if(k==='upd')syncSched();if((k==='adhan'||k==='daily')&&S.nf[k]&&hasA()){Android.requestNotif();if(k==='adhan'&&!S.loc)toast('حدد موقعك من شاشة الصلاة أولًا')}syncSched();settings()}
function togPr(k){S.nf.pr[k]=S.nf.pr[k]?0:1;save();syncSched();settings()}
function setDt(v){if(v){S.nf.dt=v;save();syncSched()}}
function setDk(v){S.nf.dk=v;save();syncSched();settings()}
function testNf(){if(window.Android&&Android.testNotif){Android.requestNotif();Android.testNotif('adhan','حان الآن موعد أذان الظهر','هذا تنبيه تجريبي · نور')}}
// ----- stories (ayahs of each story come from the bundled Quran text; tafsir from bundled Al-Muyassar)
let STUDY=null;
function loadStories(){return STUDY||(STUDY=new Promise((ok,no)=>{const s=document.createElement('script');s.src='stories_data.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)}))}
function storiesHome(){M.innerHTML=topbar('القصص','من القرآن الكريم')+`<div class="mu" style="margin-bottom:12px;line-height:1.9">آيات كل قصة كما وردت في المصحف المدمج في التطبيق، ومعها التفسير الميسر. لا نضيف عليها أي رواية من خارج القرآن. اضغط على الآية لتفسيرها.</div>`+
 `<div id="stc"></div>`;loadStories().then(()=>{$('#stc').innerHTML=STORIES.map((c,ci)=>`<button class="card" style="width:100%;text-align:right;color:inherit;font:inherit" onclick="push(()=>storyList(${ci}))"><div class="row"><span style="font-size:28px">${['🌙','📖','🐜'][ci]}</span><div><b>${c[1]}</b><div class="mu">${AD(c[2].length)} قصة</div></div></div></button>`).join('')}).catch(()=>{$('#stc').textContent='تعذر تحميل القصص'})}
function storyList(ci){const c=STORIES[ci];M.innerHTML=topbar(c[1])+c[2].map((s,si)=>`<div class="sur" onclick="push(()=>story(${ci},${si}))"><div class="num">${AD(si+1)}</div><div><b>${s[0]}</b><div class="mu">${s[1].map(r=>QURAN[r[0]-1].name).filter((v,i,a)=>a.indexOf(v)===i).join(' · ')}</div></div></div>`).join('')}
function story(ci,si){const s=STORIES[ci][2][si];
 M.innerHTML=topbar(s[0],'من القرآن الكريم')+`<button class="btn tq" style="margin-bottom:12px" onclick="storyTaf(${ci},${si})">قراءة التفسير الميسر كاملًا للقصة</button><div class="row" style="margin-bottom:8px"><div class="sp"></div><div class="fsz"><button onclick="fs(-2)">أ-</button><button onclick="fs(2)">أ+</button></div></div>`+s[1].map(([n,a,b])=>{const q=QURAN[n-1];let h='';for(let i=a;i<=b;i++)h+=`<span class="aya" onclick="sheet(${n},${i},'m')">${q.ayahs[i-1]} <span class="n">${AD(i)}</span></span> `;
  return `<div class="card reader" style="--fs:${S.fs}px"><div class="mu" style="margin-bottom:6px">سورة ${q.name} · الآيات ${AD(a)}${b>a?'–'+AD(b):''}</div><div class="ayah" style="text-align:justify;text-align-last:center">${h}</div><div style="text-align:center;margin-top:8px"><button class="pill" onclick="push(()=>reader(${n},${a}))">📖 اقرأ السورة</button></div></div>`}).join('')}
// ----- update notice
function vnum(s){return String(s).replace(/^[^\d]*/,'').split('.').map(x=>parseInt(x,10)||0)}
function newer(a,b){const x=vnum(a),y=vnum(b);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0}return false}
let UPD=null,LASTCHK=0;
const UAPI='https://api.github.com/repos/magedibrahim161-prog/noor/releases/latest',UVER='https://magedibrahim161-prog.github.io/noor/version.json';
function latestInfo(){return fetch(UAPI,{headers:{Accept:'application/vnd.github+json'},cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('api '+r.status);return r.json()}).then(j=>{const a=(j.assets||[]).find(x=>/\.apk$/i.test(x.name));return{tag:j.tag_name,url:a?a.browser_download_url:null,src:'api'}}).catch(()=>fetch(UVER+'?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('ver '+r.status);return r.json()}).then(j=>({tag:'v'+j.v,url:null,src:'file'})))}
function checkUpd(manual){if(!S.nf.upd&&!manual)return;if(!window.fetch){if(manual)toast('تعذر الفحص');return}LASTCHK=Date.now();
 return latestInfo().then(i=>{S.updst={t:Date.now(),ok:1,tag:i.tag,src:i.src};save();
  if(!i.tag||!newer(i.tag,APPV)){UPD=null;if(manual)toast('أنت على آخر نسخة ('+APPV+')');return}
  UPD={v:String(i.tag).replace(/^v/i,''),url:i.url||'https://github.com/magedibrahim161-prog/noor/releases/latest/download/Noor.apk'};
  if(manual&&S.skipv===UPD.v){S.skipv='';save()}
  if(S.skipv===UPD.v)return;if(manual){toast('يوجد تحديث: '+UPD.v);settings();return}if(tab==='home'&&!stack.length)VIEWS.home()}).catch(e=>{S.updst={t:Date.now(),ok:0,err:String(e&&e.message||e)};save();if(manual)toast('تعذر الفحص: تأكد من الإنترنت')})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-LASTCHK>36e5)checkUpd()});
function updBanner(){if(!UPD||S.skipv===UPD.v)return'';return `<div class="card" style="border-color:var(--tq)"><b>🆕 يوجد تحديث للتطبيق: ${AD(UPD.v)}</b><div class="mu" style="margin:4px 0 10px">اضغط تحميل ثم ثبّت النسخة الجديدة فوق القديمة، وبياناتك تبقى. أندرويد لا يسمح بالتثبيت التلقائي، فالتثبيت بضغطتك.</div><div class="row" style="gap:8px"><button class="pill on" onclick="getUpd()">⬇️ تحميل التحديث</button><button class="pill" onclick="skipUpd()">لاحقًا</button></div></div>`}
function getUpd(){if(window.Android&&Android.openUrl)Android.openUrl(UPD.url);else window.open(UPD.url)}
function skipUpd(){S.skipv=UPD.v;save();VIEWS.home()}
window.addEventListener('load',()=>setTimeout(()=>checkUpd(),2500));
Object.assign(window,{tasbih,tasTap,tasT,tasCustom,tasReset,tasP,settings,setTh,setZm,togNf,togPr,setDt,setDk,testNf,storiesHome,storyList,story,getUpd,skipUpd,updBanner,checkUpd});

async function storyTaf(ci,si){loading();try{await loadJS('tafsir_muyassar');const s=STORIES[ci][2][si];M.innerHTML=topbar(s[0],'التفسير الميسر، منقول دون إعادة صياغة')+'<div class="mu" style="line-height:1.9;margin-bottom:12px">هذا تفسير للآيات وليس رواية مؤلفة أو تسجيلًا صوتيًا. النص من التفسير الميسر المدمج، مع مرجع كل آية.</div>'+s[1].map(([n,a,b])=>{let h='';for(let i=a;i<=b;i++)h+='<div class="card"><div class="mu">سورة '+QURAN[n-1].name+' · آية '+AD(i)+'</div><div class="ayah" style="font-size:21px;margin:10px 0">'+QURAN[n-1].ayahs[i-1]+'</div><div style="font-size:18px;line-height:2">'+esc(TAF_M[n-1][i-1])+'</div></div>';return h}).join('')}catch(e){toast('تعذر تحميل التفسير')}}
window.storyTaf=storyTaf;
