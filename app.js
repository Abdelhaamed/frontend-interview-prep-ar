const QA=window.QB,MQ=window.MQ,SCEN='حالات واقعية';
const ALL=[...QA.map(q=>({...q,kind:'qa'})),...MQ.map(q=>({...q,kind:'mcq'}))];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const KW=/(\/\/.*$)|('[^']*'|"[^"]*"|`[^`]*`)|\b(const|let|var|function|return|import|from|export|default|if|else|new|await|async|for|of|in|class|true|false|null|undefined)\b/g;
const hi=l=>l.replace(KW,(m,c,st,kw)=>c?`<span class="cm">${c}</span>`:st?`<span class="st">${st}</span>`:`<span class="kw">${kw}</span>`);
const win=p=>{const L=p.trim().split('\n');let LG='JS';if(/^(html|js|jsx|ts|tsx|css|yaml|json|bash)$/i.test(L[0].trim())){LG=L.shift().trim().toUpperCase()}return `<div class="win"><div class="bar"><b></b><b></b><b></b><span class="tab"><u>${LG}</u>example.${LG.toLowerCase()}</span><button type="button" class="cp" data-copy="1">نسخ</button></div><pre>${L.map(l=>`<span class="ln">${hi(l)||' '}</span>`).join('')}</pre><div class="sb"><span>UTF-8 · ${L.length} سطر</span><span>للقراءة فقط</span></div></div>`};
const fmt=t=>esc(t).split(/```/).map((p,i)=>i%2?win(p):p.replace(/`([^`]+)`/g,'<code dir="ltr">$1</code>').replace(/^\n+|\n+$/g,'').replace(/\n/g,'<br>')).join('');
const plain=t=>esc(t).replace(/`([^`]+)`/g,'<code dir="ltr">$1</code>');
const ST=Object.assign({read:{},pos:{},star:{},last:null},JSON.parse(localStorage.getItem('qb2')||'{}'));
const save=()=>localStorage.setItem('qb2',JSON.stringify(ST));
const TABS=[['browse','الأسئلة'],['read','اقرا وذاكر'],['mcq','اختيارات'],['scen','سيناريوهات'],['quick','مراجعة سريعة']];
let S={tab:'browse',topic:'',level:'',q:'',type:'',starOnly:false,mode:'quick',lim:10,idx:0,msg:'',focus:false,mock:null};
const TYPE=x=>x.topic==='مشروعك والسلوكي'?'HR':x.topic===SCEN?'سيناريو':'فني';
const LV=['مبتدئ','متوسط','متقدم'],dots=l=>{const n=LV.indexOf(l)+1;return `<span class="dots" aria-hidden="true">${[1,2,3].map(i=>`<b class="${i>n?'o':''}"></b>`).join('')}</span>`},lvl=l=>`<span class="lvl">${dots(l)}${l}</span>`;
const pool=t=>t==='read'?ALL.filter(x=>x.kind==='qa'&&x.topic!==SCEN):t==='mcq'?ALL.filter(x=>x.kind==='mcq'):t==='scen'?ALL.filter(x=>x.topic===SCEN):ALL;
const filt=l=>l.filter(x=>(!S.topic||x.topic===S.topic)&&(!S.sub||x.sub===S.sub)&&(!S.level||x.level===S.level)&&(!S.type||TYPE(x)===S.type)&&(!S.starOnly||ST.star[x.id])&&(!S.q||JSON.stringify(x).toLowerCase().includes(S.q.toLowerCase())));
const isRead=x=>!!ST.read[x.id];const say=x=>x.say||x.short;
function chrome(){const n=ALL.filter(isRead).length;$('progtxt').textContent=`قريت ${n} من ${ALL.length} · فاضل ${ALL.length-n}`;
 document.body.classList.toggle('focus',S.focus);const b=TABS.map(([k,l])=>`<button type="button" data-tab="${k}" ${S.tab===k?'aria-current="page"':''}>${l}</button>`).join('');$('nav').innerHTML=b;$('mtab').innerHTML=TABS.map(([k,l])=>`<button type="button" data-tab="${k}" ${S.tab===k?'aria-current="page"':''}>${l.replace(' وذاكر','').replace('مراجعة سريعة','مراجعة')}</button>`).join('')}
function topicsOf(l){const m={};l.forEach(x=>m[x.topic]=(m[x.topic]||0)+1);const o={};Object.keys(m).sort((a,b)=>{const i=ORDER.indexOf(a),j=ORDER.indexOf(b);return (i<0?99:i)-(j<0?99:j)}).forEach(k=>o[k]=m[k]);return o}
const TILE={HTML:['<>','t4'],TypeScript:['TS','t0'],'Redux و Zustand':['Rx','t7'],'TanStack Query':['TQ','t3'],'REST APIs':['API','t3'],Testing:['Te','t5'],Vite:['Vi','t2'],'Core Web Vitals':['CW','t4'],'CI/CD':['CI','t5'],'i18n و RTL':['Aع','t6'],Git:['Gt','t7'],JavaScript:['JS','t0'],React:['Re','t1'],Hooks:['Hk','t2'],CSS:['#','t2'],'أدوات وجودة':['QA','t5'],'إدارة الحالة':['St','t7'],'الأداء':['Pf','t4'],'جلب البيانات':['API','t3'],'حالات واقعية':['؟','t6'],'مشروعك والسلوكي':['HR','t5'],'مصادر السوق':['Mk','t6']};
const tile=t=>{const x=TILE[t]||[t.slice(0,2),'t7'];return `<span class="tile ${x[1]}" aria-hidden="true">${x[0]}</span>`};
function topicBar(l,side){const m=topicsOf(l);return `<div role="group" aria-label="المواضيع">${side?`<button type="button" class="tl" data-topic="" aria-pressed="${!S.topic}"><span class="tile t6" aria-hidden="true">كل</span><span class="meta"><b><span>كل المواضيع</span><span>${l.length}</span></b></span></button>`:''}${Object.entries(m).map(([t,c])=>{const r=l.filter(x=>x.topic===t&&isRead(x)).length;return side?`<button type="button" class="tl" data-topic="${t}" aria-pressed="${S.topic===t}">${tile(t)}<span class="meta"><b><span>${t}</span><span>${r}/${c}</span></b><span class="track"><i style="width:${r/c*100}%"></i></span></span></button>`:`<button type="button" class="chip" data-topic="${t}" aria-pressed="${S.topic===t}">${t}</button>`}).join('')}</div>`}
function progCard(){const n=ALL.filter(isRead).length,N=ALL.length,p=Math.round(n/N*100),on=Math.round(n/N*40);return `<section class="sheet prog" aria-label="تقدمك"><span class="lab">تقدمك</span><p class="big k">قريت <em>${n}</em> من ${N}</p><div class="seg" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i class="${i<on?'on':''}"></i>`).join('')}</div><div class="sub k"><span>خلصت ${p}% من البنك</span><span>فاضل ${N-n} سؤال</span></div></section>`}
const today=()=>new Date().toISOString().slice(0,10);
const doneToday=()=>ST.day&&ST.day.d===today()?ST.day.n:0;
const TIPS=['ركّز على فهم «ليه» قبل «إزاي». المقابلات بتحب اللي يفهم الفكرة مش اللي يحفظ الكود.','اقرا جملة "قول كده في الانترفيو" بصوت عالي مرة. الكلام المسموع بيثبت أكتر.','لو سؤال صعب، حطله نجمة وارجعله آخر اليوم.','مش لازم تعرف كل حاجة. المهم تقول اللي تعرفه بترتيب وبهدوء.','قبل الانترفيو بيوم، اقرا المراجعة السريعة بس وارتاح.'];

const pad=n=>String(n).padStart(2,'0');
const dot=()=>'';
const hero=(a,b,sub,extra,inl)=>`<section class="hero"><div class="hrow"><div><h1 class="k">${a}${inl?' ':'<br>'}<span class="hl">${b}</span></h1><p>${sub}</p></div>${extra||''}</div></section>`;
const n_read=()=>ALL.filter(isRead).length;
const ringc=()=>{const n=n_read(),p=Math.round(n/ALL.length*100);return `<div class="ringc"><div class="ring" style="background:conic-gradient(var(--or) 0 ${p}%,#eadfca 0)"><i class="k">${p}%</i></div><div class="k"><small>تقدم القراءة</small><br><b>${n} من ${ALL.length}</b></div></div>`};
const subRow=l=>{if(!S.topic)return '';const m={};l.filter(x=>x.topic===S.topic&&x.sub).forEach(x=>m[x.sub]=(m[x.sub]||0)+1);const k=Object.keys(m);return k.length<2?'':`<div class="filters subs" role="group" aria-label="الأقسام الفرعية"><span class="sublab">الأقسام:</span><button type="button" class="chip sb" data-sub="" aria-pressed="${!S.sub}">كل ${S.topic}</button>${k.map(t=>`<button type="button" class="chip sb" data-sub="${t}" aria-pressed="${S.sub===t}">${t} · ${m[t]}</button>`).join('')}</div>`};
const topicChips=(l,allLabel)=>`<div class="filters" role="group" aria-label="المواضيع"><button type="button" class="chip k" data-topic="" aria-pressed="${!S.topic}">${allLabel||'الكل'}</button>${Object.keys(topicsOf(l)).map(t=>`<button type="button" class="chip k" data-topic="${t}" aria-pressed="${S.topic===t}">${t}</button>`).join('')}</div>${subRow(l)}`;
const lvcls=l=>'lv'+LV.indexOf(l);
function row(x,i){const d=isRead(x);return `<button type="button" class="rw ${d?'done':''}" data-open="${x.id}"><span class="rn k">${pad(i+1)}</span><span class="rt"><b>${plain(x.q)}</b><small class="k">${x.topic}${x.kind==='mcq'?' · اختيار من متعدد':''}${ST.star[x.id]?' · ★ محفوظ':''}</small></span><span class="lv k ${lvcls(x.level)}">${x.level}</span><span class="rc" role="img" aria-label="${d?'اتقرا':'لسه'}">${d?'✓':''}</span></button>`}
function cont(){const L=ST.last&&ALL.find(z=>z.id===ST.last.id);if(!L)return `<button type="button" class="cta k" data-tab="read">ابدأ القراءة</button>`;return `<button type="button" class="cta k" data-open="${L.id}">كمّل من حيث وقفت<small>${plain(L.q)}</small></button>`}
function viewBrowse(){const P=pool('browse'),l=filt(P);return hero('بنك الأسئلة',`${ALL.length} سؤال`,'تصفح على مهلك، اختار الفلتر، وعلّم على اللي قريته من غير ضغط.',ringc())+cont()+topicChips(P)+
`<div class="filters"><label class="sr" for="q">بحث</label><input id="q" type="search" placeholder="ابحث، مثلًا closure" value="${esc(S.q)}">${LV.map(v=>`<button type="button" class="chip k" data-level="${v}" aria-pressed="${S.level===v}">${v}</button>`).join('')}${['فني','HR','سيناريو'].map(v=>`<button type="button" class="chip k" data-type="${v}" aria-pressed="${S.type===v}">${v==='HR'?'HR وسلوكي':v}</button>`).join('')}<button type="button" class="chip k" data-staronly="1" aria-pressed="${S.starOnly}">المحفوظة ★ ${Object.keys(ST.star).length}</button></div>
<p class="hint" role="status" aria-live="polite">${l.length} سؤال</p><div class="list" role="list">${l.map((x,i)=>row(x,i)).join('')||'<p style="padding:16px">مفيش نتائج</p>'}</div>`}
/* ---- reader (3 kinds) ---- */
function bodyOf(x){return x.kind==='mcq'?`<div role="list">${x.opts.map((o,i)=>`<div role="listitem" class="opt ${i===x.ok?'ok':'no'}">${i===x.ok?'<em class="okb k">✓ إجابة صحيحة</em>':''}<i class="k">${'أبجد'[i]}</i><span class="ot">${i===x.ok?'<b>':''}${plain(o.t)}${i===x.ok?'</b>':''}<span class="why"><b>${i===x.ok?'صح':'غلط'}:</b> ${plain(o.why.replace(/^(صح|غلط)[:،]?\s*/,''))}</span></span><span class="oc" aria-hidden="true">${i===x.ok?'✓':''}</span></div>`).join('')}</div>`:
 `<div class="say"><small class="k">قول كده في الانترفيو</small><p>${fmt(say(x))}</p></div><div class="sec">الشرح ببساطة ومثال تقراه</div><div>${fmt(x.explain)}</div>${x.mistake?`<div class="mistbox"><div class="sec">غلطة ناس كتير بتقع فيها</div><div>${fmt(x.mistake)}</div></div>`:''}${x.follow?`<div class="sec">ممكن يسألك بعدها</div><div>${fmt(x.follow)}</div>`:''}`}
const starB=x=>`<button type="button" class="tb" data-star="${x.id}" aria-pressed="${!!ST.star[x.id]}">${ST.star[x.id]?'★ محفوظ':'☆ احفظ'}</button>`;
function navRow(x,l){const d=isRead(x),last=S.idx>=l.length-1;return `<div class="nav2 k"><button type="button" class="prev" data-go="-1" ${S.idx===0?'disabled':''}>السابق</button><button type="button" class="read ${d?'done':''}" data-next="1">${d?'✓ اتقرا، التالي':'✓ خلصت القراءة، التالي'}</button></div>`}
function viewStudy(l,x){const P=pool('read'),sl=filt(P);
 const list=sl.map((z,i)=>`<button type="button" class="si ${z.id===x.id?'cur':''} ${isRead(z)?'dn':''}" data-open="${z.id}" ${z.id===x.id?'aria-current="true"':''}><span class="sn k">${i+1}</span><span class="st2">${plain(z.q)}</span><span class="sd" aria-label="${isRead(z)?'اتقرا':''}"></span></button>`).join('');
 const n=sl.filter(isRead).length;
 return hero('اقرا',`وذاكر`,'اقرا السؤال، وبعده الإجابة اللي تقولها. من غير ما تكتب حاجة.',`<button type="button" class="tb fm" data-focus="1" aria-pressed="${S.focus}">وضع التركيز</button>`,1)+
 `<div class="strip k"><span class="chip navy">سؤال ${S.idx+1} من ${l.length}</span><span class="track big"><i style="width:${(S.idx+1)/l.length*100}%"></i></span></div>
 <div class="row2"><div class="reader"><div class="filters mobonly">${topicChips(P)}</div>${S.msg?`<div class="celeb k" role="status">${S.msg}</div>`:''}
 <article class="sheet slide" aria-labelledby="rq"><div class="qtop k"><span class="qn">سؤال ${S.idx+1}</span><span class="tag">${x.topic}</span>${lvl(x.level)}<span class="tools">${starB(x)}<button type="button" class="tb" data-listen="${x.id}">استمع</button></span></div>
 <h2 id="rq" tabindex="-1">${plain(x.q)}</h2>${bodyOf(x)}
 <button type="button" class="bigb k ${isRead(x)?'done':''}" data-next="1">${isRead(x)?'✓ اتقرا، التالي':'خلصت القراءة، التالي'} ←</button><button type="button" class="prevl k" data-go="-1" ${S.idx===0?'disabled':''}>→ السابق</button></article>
 <p class="hint">تقدر تستخدم الأسهم يمين وشمال على الكيبورد.</p></div>
 <aside class="box slist" aria-label="قائمة الأسئلة"><h2 class="k"><span>قائمة الأسئلة</span><span class="chip">${sl.length} سؤال</span></h2><label class="sr" for="q">بحث</label><input id="q" type="search" placeholder="ابحث في الأسئلة..." value="${esc(S.q)}">${topicChips(P)}<div class="sl">${list}</div><div class="sfoot k"><small>تقدمك ${n} من ${sl.length}</small><span class="track"><i style="width:${n/Math.max(1,sl.length)*100}%"></i></span></div></aside></div>`}
function viewMcq(l,x){const P=pool('mcq');
 return hero('اختيار من متعدد',`${P.length} سؤال MCQ`,'اختار إجابة واحدة، وراجع التفسير تحت كل اختيار قبل ما تكمل.')+topicChips(P)+`<p class="hint" role="status" aria-live="polite">سؤال ${S.idx+1} من ${l.length}</p>
 <article class="sheet slide" aria-labelledby="rq"><div class="qtop k"><span class="qn">سؤال ${S.idx+1}</span><span class="tag g">${x.topic}</span>${lvl(x.level)}<span class="tools">${starB(x)}<button type="button" class="tb" data-listen="${x.id}">استمع</button></span></div><h2 id="rq" tabindex="-1">${plain(x.q)}</h2>${bodyOf(x)}
 <div class="nav2 k tipn"><span class="tip"><b>قول كده في الانترفيو:</b> ${plain(x.say)}</span><span class="nb"><button type="button" class="prev" data-go="-1" ${S.idx===0?'disabled':''}>السابق</button><button type="button" class="read ${isRead(x)?'done':''}" data-next="1">${isRead(x)?'✓ اتقرا، التالي':'✓ خلصت، التالي'}</button></span></div></article>`}
function viewScen(l,x){const P=pool('scen');
 return hero('سيناريوهات واقعية',`${P.length} سيناريو`,'مواقف حقيقية بتحصل في الشغل، وتتصرف إزاي من غير ما تتلخبط.')+`<p class="hint" role="status" aria-live="polite">سيناريو ${S.idx+1} من ${l.length}</p>
 <article class="sheet slide" aria-labelledby="rq"><div class="qtop k"><span class="tag">حالات واقعية</span>${lvl(x.level)}<span class="tools">${starB(x)}<button type="button" class="tb" data-listen="${x.id}">استمع</button></span></div><h2 id="rq" tabindex="-1">${plain(x.q)}</h2>
 <div class="two"><div class="rg"><b class="k">✓ الرد الصح تقوله كده</b><p>${fmt(say(x))}</p></div>${x.mistake?`<div class="rb"><b class="k">✕ اوعى تقول كده</b><p>${fmt(x.mistake)}</p></div>`:''}</div>
 <div class="sec">الشرح</div><div>${fmt(x.explain||'')}</div>${x.follow?`<div class="sec">ممكن يسألك بعدها</div><div>${fmt(x.follow)}</div>`:''}
 <h3 class="sec k" style="margin-top:22px">قائمة الـ ${P.length} سيناريو</h3><div class="sgrid">${P.map((z,i)=>`<button type="button" class="sr2 ${z.id===x.id?'cur':''}" data-open="${z.id}"><span class="sn k">${i+1}</span><span>${plain(z.q)}</span><i class="${isRead(z)?'on':''}" aria-label="${isRead(z)?'اتقرا':''}"></i></button>`).join('')}</div>
 <div class="nav2 k"><button type="button" class="prev" data-go="-1" ${S.idx===0?'disabled':''}>السابق</button><button type="button" class="read ${isRead(x)?'done':''}" data-next="1">السيناريو التالي ←</button></div></article>`}
function viewReader(){const l=filt(pool(S.tab));if(!l.length)return '<p>مفيش أسئلة</p>';S.idx=Math.max(0,Math.min(S.idx,l.length-1));const x=l[S.idx];ST.pos[S.tab]=x.id;ST.last={tab:S.tab,id:x.id};save();
 return S.tab==='read'?viewStudy(l,x):S.tab==='mcq'?viewMcq(l,x):viewScen(l,x)}
/* ---- quick review family ---- */
const MODES=[['quick','مراجعة سريعة'],['map','خريطة المذاكرة'],['mock','انترفيو تجريبي']];
const modes=()=>`<div class="filters" role="group" aria-label="الوضع">${MODES.map(([k,l])=>`<button type="button" class="chip k big" data-mode="${k}" aria-pressed="${S.mode===k}">${l}</button>`).join('')}</div>`;
function deck(){let l=S.revRead?ALL.filter(isRead):filt(pool('read').concat(pool('scen'),pool('mcq')));if(!S.revRead){const u=l.filter(x=>!isRead(x));if(S.lim)l=(u.length>=S.lim?u:l).slice(0,S.lim)}else if(S.lim)l=l.slice(0,S.lim);return l}
function viewQuick(){if(S.mode==='map')return mapView();if(S.mode==='mock')return mockView();
 const lim=S.lim||10,D=deck();S.qi=Math.min(S.qi||0,Math.max(0,D.length-1));const x=D[S.qi];
 const T=[[15,10,'15 دقيقة','مراجعة خفيفة'],[30,20,'30 دقيقة','هادي ومتوازن'],[60,40,'60 دقيقة','مراجعة عميقة']];
 const picker=`<div class="sheet2 box tape"><h2 class="k"><span>وقت المراجعة</span></h2><p class="hint k">اختار الوقت اللي يناسبك يوميًا</p>${T.map(([m,n,a,b])=>`<button type="button" class="tm k" data-mins="${n}" aria-pressed="${lim===n}"><span>${a}</span><small>${b}</small></button>`).join('')}<div class="info k">${D.length} بطاقة • سؤال واحد لكل بطاقة<small>حوالي 1:30 لكل بطاقة</small></div>${S.revRead?'<button type="button" class="tgl k" data-revread="0">رجوع للبطاقات الجديدة</button>':''}<button type="button" class="go2 k" data-qstart="1">ابدأ المراجعة ▷</button><button type="button" class="tgl k" onclick="window.print()" style="margin-top:8px;width:100%">طباعة / PDF</button><button type="button" class="tgl k" data-qlist="1" style="margin-top:8px;width:100%" aria-pressed="${!!S.qlist}">${S.qlist?'رجوع للبطاقات':'عرض كقائمة'}</button></div>`;
 let main;
 if(S.qlist)main=`<div>${D.map(z=>`<div class="quick"><b>${plain(z.q)}</b><p>${plain(say(z))}</p>${z.mistake?`<p class="mis">غلطة شائعة: ${plain(z.mistake)}</p>`:''}</div>`).join('')}</div>`;
 else if(!x)main='<p>مفيش بطاقات</p>';
 else main=`<div class="deck"><div class="cd c3"></div><div class="cd c2"></div><div class="cd c1 ${S.flip?'flipped':''}"><div class="ch k"><span>بطاقة ${S.qi+1} من ${D.length}</span><span class="tag">${S.flip?'قول كده في الانترفيو':x.topic}</span></div><div class="cb"><h2>${plain(x.q)}</h2>${S.flip?`<p class="ans">${fmt(say(x))}</p>${x.mistake?`<p class="mis">غلطة شائعة: ${plain(x.mistake)}</p>`:''}`:''}</div><div class="cf k"><span>${S.flip?'ده اللي تقوله':'اقلب البطاقة عشان تشوف الإجابة'}</span><button type="button" class="tb" data-flip="1">⇄ اقلب البطاقة</button></div></div></div>
 <div class="pager" aria-hidden="true">${D.slice(0,12).map((_,i)=>`<i class="${i===S.qi?'on':''}"></i>`).join('')}</div>
 <div class="nb2 k"><button type="button" class="bt" data-qgo="1" ${S.qi>=D.length-1?'disabled':''}>البطاقة الجاية ←</button><button type="button" class="bt ghost" data-qgo="-1" ${S.qi===0?'disabled':''}>→ البطاقة اللي فاتت</button></div>`;
 return hero('مراجعة','سريعة','بطاقات صغيرة، سؤال واحد في كل بطاقة. اقلب البطاقة واقرا الإجابة، من غير ما تكتب.',null,1)+modes()+`<div class="qgrid"><div>${main}</div>${picker}</div>`}
/* ---- map ---- */
const ORDER=['HTML','CSS','JavaScript','TypeScript','React','Hooks','Redux و Zustand','TanStack Query','REST APIs','Testing','Vite','Core Web Vitals','الأداء','CI/CD','i18n و RTL','Git','إدارة الحالة','جلب البيانات','أدوات وجودة','مصادر السوق','مشروعك والسلوكي','حالات واقعية'];
const POSF=(i,n)=>{const R=Math.ceil(n/4),r=Math.floor(i/4),c=i%4,cx=[87,63,37,13],x=r%2?cx[3-c]:cx[c];return [x,(r+.5)/R*100]};
const DOOD={star:'<path d="M20 4l4 11 11 1-9 7 3 11-9-7-9 7 3-11-9-7 11-1z" fill="none" stroke="#3a4263" stroke-width="1.6" stroke-linejoin="round"/>',plane:'<path d="M3 20L38 5 28 35 20 24z M20 24l18-19" fill="none" stroke="#3a4263" stroke-width="1.6" stroke-linejoin="round"/>',book:'<path d="M4 12c8-4 14-2 18 2v22c-4-4-10-6-18-2z M22 14c4-4 10-6 18-2v22c-8-4-14-2-18 2z M30 6l8 6" fill="none" stroke="#3a4263" stroke-width="1.6" stroke-linejoin="round"/>',cup:'<path d="M6 16h22v10a10 10 0 01-10 10h-2a10 10 0 01-10-10z M28 19h4a4 4 0 010 8h-4 M12 4c-3 3 3 5 0 9 M20 4c-3 3 3 5 0 9" fill="none" stroke="#3a4263" stroke-width="1.6" stroke-linecap="round"/>',spark:'<path d="M20 4v32M4 20h32M9 9l22 22M31 9L9 31" fill="none" stroke="#3a4263" stroke-width="1.4" stroke-linecap="round"/>'};
function mapView(){const topics=ORDER.filter(t=>ALL.some(x=>x.topic===t)).concat(Object.keys(topicsOf(ALL)).filter(t=>!ORDER.includes(t)));
 const info=topics.map((t,i)=>{const T=ALL.filter(x=>x.topic===t),r=T.filter(isRead).length;return {t,c:T.length,r,p:POSF(i,topics.length),st:r===T.length?'done':r?'part':'new'}});
 const RR=Math.ceil(topics.length/4),HH=RR*260;
 const first=info.findIndex(z=>z.st!=='done');const dn=info.filter(z=>z.st==='done').length;
 let path='';info.forEach((z,i)=>{const [x,y]=[z.p[0]*10,z.p[1]*HH/100];if(i===0)path+=`M${x} ${y}`;else{const a=info[i-1],ax=a.p[0]*10,ay=a.p[1]*8,mx=(ax+x)/2,my=(ay+y)/2,dx=x-ax,dy=y-ay;path+=` Q${mx-dy*.25} ${my+dx*.25} ${x} ${y}`}});
 const n=n_read();
 return hero('خريطة','المذاكرة','شوف تقدمك، واعرف إيه اللي خلص وإيه اللي جاي بعد كده.',`<div class="stickyp k"><b>تقدمك الإجمالي</b><span class="track"><i style="width:${n/ALL.length*100}%"></i></span><small>قريت ${n} من ${ALL.length} · ${Math.round(n/ALL.length*100)}%</small></div>`,1)+modes()+
 `<div class="mapw" style="aspect-ratio:auto;height:${RR*175+40}px"><span class="mt k">مسارك الحالي</span><svg class="mpath" viewBox="0 0 1000 ${HH}" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" fill="none" stroke="#2b3a67" stroke-width="2.5" stroke-dasharray="9 8" stroke-linecap="round"/></svg>
 ${Array.from({length:Math.max(0,RR-1)},(_,r)=>{const ks=['book','star','spark','plane','cup'];return [[r%2?90:8,(r+1)/RR*100,ks[r%5],46],[r%2?10:90,(r+1)/RR*100,ks[(r+2)%5],38]]}).flat().map(([x,y,k,w])=>`<svg class="dd" style="left:${x}%;top:${y}%;width:${w}px" viewBox="0 0 42 42" aria-hidden="true">${DOOD[k]}</svg>`).join('')}
 ${info.map((z,i)=>`<button type="button" class="node ${z.st}" style="left:${z.p[0]}%;top:${z.p[1]}%" data-maptopic="${z.t}">${i===first?'<em class="here k">ابدأ من هنا</em>':''}<span class="nt"><b class="k">${z.t}</b><small>${z.c} سؤال</small></span><span class="ni k" aria-hidden="true">${(TILE[z.t]||[z.t.slice(0,2)])[0]}</span><span class="nb3 k">${z.st==='done'?'✓ مكتمل':z.st==='part'?`${z.r} من ${z.c}`:'لسه ما بدأ'}</span></button>`).join('')}
 <div class="legend k"><div><i class="on">✓</i> مكتمل</div><div><i></i> قادم</div></div></div>
 <div class="mapbtns k"><button type="button" class="cta k" data-contmap="1" style="margin:0">أكمل من حيث توقفت ←</button><button type="button" class="tgl k big2" data-revread="1">راجع اللي قريته</button><span class="hint">${dn?`خلصت ${dn} موضوع، فاضل ${info.length-dn}`:`لسه ما خلصتش موضوع كامل، فاضل ${info.length}`}</span></div>`}
/* ---- mock ---- */
function mockView(){const m=S.mock;const head=hero('انترفيو تجريبي','10 أسئلة عشوائية','اقرا السؤال، وخد وقتك، من غير تقييم. الوقت بس بيساعدك تحس بالإيقاع.')+modes();
 if(!m)return head+`<button type="button" class="cta k" data-mockstart="1">ابدأ الانترفيو التجريبي</button>`;
 if(m.i>=m.ids.length)return head+`<div class="sheet"><h2 class="k">خلصت الـ 10 أسئلة</h2><p>الوقت: ${Math.round((Date.now()-m.t0)/60000)} دقيقة. راجع اللي حسيت إنه صعب بالنجمة.</p><button type="button" class="cta k" data-mockstart="1">جولة جديدة</button></div>`;
 const x=ALL.find(z=>z.id===m.ids[m.i]);return head+`<div class="mseg k"><span class="segs" aria-hidden="true">${m.ids.map((_,i)=>`<i class="${i<=m.i?'on':''}"></i>`).join('')}</span><span class="clk" role="status">سؤال ${m.i+1} من ${m.ids.length} · <b id="clock"></b></span></div><article class="sheet slide"><h2 id="rq" tabindex="-1">${plain(x.q)}</h2>${m.show?bodyOf(x):`<button type="button" class="read k" data-mockshow="1" style="margin-top:12px;border-radius:12px;padding:6px 20px;font:inherit;font-weight:800;min-height:46px;cursor:pointer">اعرض الإجابة</button>`}<div class="nav2 k" style="justify-content:flex-start;border:0"><button type="button" class="read" data-mocknext="1">التالي</button></div></article>`}
function render(focus){chrome();document.querySelector('.frame').classList.toggle('ruled',S.tab==='quick'&&S.mode!=='map');const a=$('app');a.innerHTML=S.tab==='browse'?viewBrowse():S.tab==='quick'?viewQuick():viewReader();if(focus){const h=$('rq');(h||a).focus({preventScroll:false})}}
function setTab(t){S.msg='';S.tab=t;S.topic='';S.sub='';S.level='';S.q='';S.idx=0;S.qi=0;S.flip=false;if(t==='read'||t==='mcq'||t==='scen'){const l=filt(pool(t)),p=ST.pos[t],i=l.findIndex(x=>x.id===p);S.idx=i>0?i:0}render(true)}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.qstart){S.qi=0;S.flip=false;S.qlist=false;return render(true)}
 if(t.dataset.qgo){S.qi=Math.max(0,S.qi+(+t.dataset.qgo));S.flip=false;return render()}
 if(t.dataset.flip){S.flip=!S.flip;return render()}
 if(t.dataset.qlist){S.qlist=!S.qlist;return render()}
 if(t.dataset.revread!==undefined){S.revRead=t.dataset.revread==='1';S.mode='quick';S.tab='quick';S.qi=0;S.flip=false;S.qlist=false;return render(true)}
 if(t.dataset.contmap){const L=ST.last&&ALL.find(z=>z.id===ST.last.id);if(L){const tab=L.kind==='mcq'?'mcq':L.topic===SCEN?'scen':'read';S.tab=tab;S.topic='';S.sub='';S.level='';S.q='';S.idx=filt(pool(tab)).findIndex(z=>z.id===L.id);return render(true)}return setTab('read')}
 if(t.dataset.type!==undefined){S.type=S.type===t.dataset.type?'':t.dataset.type;return render()}
 if(t.dataset.staronly){S.starOnly=!S.starOnly;return render()}
 if(t.dataset.star){const id=t.dataset.star;ST.star[id]?delete ST.star[id]:ST.star[id]=1;save();return render()}
 if(t.dataset.focus){S.focus=!S.focus;return render()}
 if(t.dataset.listen){const x=ALL.find(z=>z.id===t.dataset.listen);speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(say(x).replace(/```[\s\S]*?```/g,''));u.lang='ar-EG';speechSynthesis.speak(u);return}
 if(t.dataset.mode){S.mode=t.dataset.mode;S.revRead=false;return render()}
 if(t.dataset.mins!==undefined){S.lim=+t.dataset.mins;S.qi=0;S.flip=false;return render()}
 if(t.dataset.maptopic){S.tab='read';S.topic=t.dataset.maptopic;const l=filt(pool('read'));const sc=t.dataset.maptopic===SCEN;if(sc)S.tab='scen';const L=filt(pool(S.tab));const u=L.findIndex(z=>!isRead(z));S.idx=u<0?0:u;return render(true)}
 if(t.dataset.gomock){S.tab='quick';S.mode='mock';S.mock=null;return render(true)}
 if(t.dataset.mockstart){const ids=[...ALL].sort(()=>Math.random()-.5).slice(0,10).map(z=>z.id);S.mock={ids,i:0,t0:Date.now(),show:false};return render(true)}
 if(t.dataset.mockshow){S.mock.show=true;return render(true)}
 if(t.dataset.mocknext){S.mock.i++;S.mock.show=false;return render(true)}
 if(t.dataset.copy){const w=t.closest('.win').querySelector('pre').innerText;navigator.clipboard&&navigator.clipboard.writeText(w);t.textContent='اتنسخ';return}
 if(t.dataset.tab)return setTab(t.dataset.tab);
 if(t.dataset.sub!==undefined){S.sub=S.sub===t.dataset.sub?'':t.dataset.sub;S.idx=0;return render()}
 if(t.dataset.topic!==undefined){S.sub='';S.topic=S.topic===t.dataset.topic?'':t.dataset.topic;S.idx=0;return render()}
 if(t.dataset.level){S.level=S.level===t.dataset.level?'':t.dataset.level;return render()}
 if(t.dataset.open){const x=ALL.find(z=>z.id===t.dataset.open);const tab=x.kind==='mcq'?'mcq':x.topic===SCEN?'scen':'read';S.tab=tab;S.topic='';S.sub='';S.level='';S.q='';S.idx=filt(pool(tab)).findIndex(z=>z.id===x.id);return render(true)}
 if(t.dataset.go){S.idx+=+t.dataset.go;return render(true)}
 if(t.dataset.next){const l=filt(pool(S.tab)),x=l[S.idx];const was=ALL.filter(z=>z.topic===x.topic).every(isRead);if(!ST.read[x.id]){const t=today();ST.day=ST.day&&ST.day.d===t?ST.day:{d:t,n:0};ST.day.n++}ST.read[x.id]=1;save();S.msg='';if(!was&&ALL.filter(z=>z.topic===x.topic).every(isRead))S.msg='✓ خلصت موضوع '+x.topic+'. أحسنت!';if(S.idx<l.length-1)S.idx++;return render(true)}});
document.addEventListener('input',e=>{if(e.target.id==='q'){S.q=e.target.value;const p=e.target.selectionStart;render();const i=$('q');i.focus();i.setSelectionRange(p,p)}});
document.addEventListener('keydown',e=>{if(!['read','mcq','scen'].includes(S.tab)||/INPUT|SELECT/.test(document.activeElement.tagName))return;const l=filt(pool(S.tab));
 if(e.key==='ArrowLeft'&&S.idx<l.length-1){S.idx++;render(true)}if(e.key==='ArrowRight'&&S.idx>0){S.idx--;render(true)}});
render();

setInterval(()=>{const c=document.getElementById('clock');if(c&&S.mock){const s=Math.floor((Date.now()-S.mock.t0)/1000);c.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}},1000);
