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
const TABS=[['browse','الأسئلة'],['study','ذاكر']],SUBS=[['read','اقرا وذاكر'],['mcq','اختيارات'],['scen','سيناريوهات']];
let S={tab:'browse',topic:'',level:'',q:'',type:'',starOnly:false,lim:10,idx:0,msg:'',focus:false};
const TYPE=x=>x.topic==='مشروعك والسلوكي'?'HR':x.topic===SCEN?'سيناريو':'فني';
const LV=['مبتدئ','متوسط','متقدم'],dots=l=>{const n=LV.indexOf(l)+1;return `<span class="dots" aria-hidden="true">${[1,2,3].map(i=>`<b class="${i>n?'o':''}"></b>`).join('')}</span>`},lvl=l=>`<span class="lvl">${dots(l)}${l}</span>`;
const pool=t=>t==='read'?ALL.filter(x=>x.kind==='qa'&&x.topic!==SCEN):t==='mcq'?ALL.filter(x=>x.kind==='mcq'):t==='scen'?ALL.filter(x=>x.topic===SCEN):ALL;
const filt=l=>l.filter(x=>(!S.topic||x.topic===S.topic)&&(!S.sub||x.sub===S.sub)&&(!S.level||x.level===S.level)&&(!S.type||TYPE(x)===S.type)&&(!S.starOnly||ST.star[x.id])&&(!S.q||JSON.stringify(x).toLowerCase().includes(S.q.toLowerCase())));
const isRead=x=>!!ST.read[x.id];const say=x=>x.say||x.short;
function chrome(){const n=ALL.filter(isRead).length;$('progtxt').textContent=`قريت ${n} من ${ALL.length} · فاضل ${ALL.length-n}`;
 document.body.classList.toggle('focus',S.focus);const on=k=>k==='browse'?S.tab==='browse':S.tab!=='browse',go=k=>k==='study'?(S.lt||'read'):k;const b=TABS.map(([k,l])=>`<button type="button" data-tab="${go(k)}" ${on(k)?'aria-current="page"':''}>${l}</button>`).join('');$('nav').innerHTML=b;$('mtab').innerHTML=TABS.map(([k,l])=>`<button type="button" data-tab="${go(k)}" ${on(k)?'aria-current="page"':''}>${l}</button>`).join('')}
function topicsOf(l){const m={};l.forEach(x=>m[x.topic]=(m[x.topic]||0)+1);const o={};Object.keys(m).sort((a,b)=>{const i=ORDER.indexOf(a),j=ORDER.indexOf(b);return (i<0?99:i)-(j<0?99:j)}).forEach(k=>o[k]=m[k]);return o}
const TILE={HTML:['<>','t4'],TypeScript:['TS','t0'],'Redux و Zustand':['Rx','t7'],'TanStack Query':['TQ','t3'],'REST APIs':['API','t3'],Testing:['Te','t5'],Vite:['Vi','t2'],'Core Web Vitals':['CW','t4'],'CI/CD':['CI','t5'],'i18n و RTL':['Aع','t6'],Git:['Gt','t7'],JavaScript:['JS','t0'],React:['Re','t1'],Hooks:['Hk','t2'],CSS:['#','t2'],'أدوات وجودة':['QA','t5'],'إدارة الحالة':['St','t7'],'الأداء':['Pf','t4'],'جلب البيانات':['API','t3'],'حالات واقعية':['؟','t6'],'مشروعك والسلوكي':['HR','t5'],'مصادر السوق':['Mk','t6']};
const tile=t=>{const x=TILE[t]||[t.slice(0,2),'t7'];return `<span class="tile ${x[1]}" aria-hidden="true">${x[0]}</span>`};
function topicBar(l,side){const m=topicsOf(l);return `<div role="group" aria-label="المواضيع">${side?`<button type="button" class="tl" data-topic="" aria-pressed="${!S.topic}"><span class="tile t6" aria-hidden="true">كل</span><span class="meta"><b><span>كل المواضيع</span><span>${l.length}</span></b></span></button>`:''}${Object.entries(m).map(([t,c])=>{const r=l.filter(x=>x.topic===t&&isRead(x)).length;return side?`<button type="button" class="tl" data-topic="${t}" aria-pressed="${S.topic===t}">${tile(t)}<span class="meta"><b><span>${t}</span><span>${r}/${c}</span></b><span class="track"><i style="width:${r/c*100}%"></i></span></span></button>`:`<button type="button" class="chip" data-topic="${t}" aria-pressed="${S.topic===t}">${t}</button>`}).join('')}</div>`}
function progCard(){const n=ALL.filter(isRead).length,N=ALL.length,p=Math.round(n/N*100),on=Math.round(n/N*40);return `<section class="sheet prog" aria-label="تقدمك"><span class="lab">تقدمك</span><p class="big k">قريت <em>${n}</em> من ${N}</p><div class="seg" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i class="${i<on?'on':''}"></i>`).join('')}</div><div class="sub k"><span>خلصت ${p}% من البنك</span><span>فاضل ${N-n} سؤال</span></div></section>`}
const today=()=>new Date().toISOString().slice(0,10);
const doneToday=()=>ST.day&&ST.day.d===today()?ST.day.n:0;
const TIPS=['ركّز على فهم «ليه» قبل «إزاي». المقابلات بتحب اللي يفهم الفكرة مش اللي يحفظ الكود.','اقرا جملة "قول كده في الانترفيو" بصوت عالي مرة. الكلام المسموع بيثبت أكتر.','لو سؤال صعب، حطله نجمة وارجعله آخر اليوم.','مش لازم تعرف كل حاجة. المهم تقول اللي تعرفه بترتيب وبهدوء.','قبل الانترفيو بيوم، اقرا اللي علّمت عليه بنجمة بس وارتاح.'];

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
const ORDER=['HTML','CSS','JavaScript','TypeScript','React','Hooks','Redux و Zustand','TanStack Query','REST APIs','Testing','Vite','Core Web Vitals','الأداء','CI/CD','i18n و RTL','Git','إدارة الحالة','جلب البيانات','أدوات وجودة','مصادر السوق','مشروعك والسلوكي','حالات واقعية'];
function render(focus){chrome();document.querySelector('.frame').classList.toggle('ruled',false);const a=$('app');if(S.tab!=='browse')S.lt=S.tab;const sb=S.tab==='browse'?'':`<div class="filters subtabs" role="group" aria-label="أقسام المذاكرة">${SUBS.map(([k,l])=>`<button type="button" class="chip k big" data-tab="${k}" aria-pressed="${S.tab===k}">${l}</button>`).join('')}</div>`;a.innerHTML=sb+(S.tab==='browse'?viewBrowse():viewReader());if(focus){const h=$('rq');(h||a).focus({preventScroll:false})}}
function setTab(t){S.msg='';S.tab=t;S.topic='';S.sub='';S.level='';S.q='';S.idx=0;S.qi=0;S.flip=false;if(t==='read'||t==='mcq'||t==='scen'){const l=filt(pool(t)),p=ST.pos[t],i=l.findIndex(x=>x.id===p);S.idx=i>0?i:0}render(true)}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.type!==undefined){S.type=S.type===t.dataset.type?'':t.dataset.type;return render()}
 if(t.dataset.staronly){S.starOnly=!S.starOnly;return render()}
 if(t.dataset.star){const id=t.dataset.star;ST.star[id]?delete ST.star[id]:ST.star[id]=1;save();return render()}
 if(t.dataset.focus){S.focus=!S.focus;return render()}
 if(t.dataset.listen){const x=ALL.find(z=>z.id===t.dataset.listen);speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(say(x).replace(/```[\s\S]*?```/g,''));u.lang='ar-EG';speechSynthesis.speak(u);return}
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
