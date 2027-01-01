const IMG=Object.fromEntries('cadao chao cuoi may nonla nui oke sach ta tet tho tri vit vui'.split(' ').map(n=>[n,'img/'+n+'.webp']));
{
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rnd=n=>Math.floor(Math.random()*n), mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const LS={g(k,d){try{return JSON.parse(localStorage.getItem('coha-'+k))??d}catch(e){return d}},s(k,v){try{localStorage.setItem('coha-'+k,JSON.stringify(v))}catch(e){}}};
const POS=['Giỏi quá!','Chính xác!','Hay quá cả nhà ơi!','Trúng phóc!'];

/* ---------- âm thanh ---------- */
let sound=LS.g('sound','1'),ac;
const beep=(f,t=0,d=.14,type='triangle',v=.16)=>{if(!sound)return;try{ac??=new (window.AudioContext||webkitAudioContext)();if(ac.state=='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d)}catch(e){}};
const S={tap:()=>beep(520,0,.07),good:()=>[523,659,784,1047].forEach((f,i)=>beep(f,i*.09,.25)),bad:()=>{beep(260,0,.2);beep(196,.16,.3)},tick:()=>beep(900,0,.04,'square',.05),win:()=>[523,523,523,659,784,659,784,1047].forEach((f,i)=>beep(f,i*.13,.3))};
let vi=null;const synth=window.speechSynthesis;
const pickV=()=>{vi=synth?.getVoices().find(v=>/^vi/i.test(v.lang))||null;$('bread').style.visibility=vi?'':'hidden'};
pickV();if(synth)synth.onvoiceschanged=pickV;
const speakEn=(t,r)=>{if(!synth)return;synth.cancel();const u=new SpeechSynthesisUtterance(t),v=synth.getVoices().filter(v=>/^en/i.test(v.lang));u.voice=v.find(v=>/en.US/i.test(v.lang))||v[0]||null;u.lang='en-US';u.rate=r;synth.speak(u)};
const LOA='<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16 8q4 4 0 8M18.5 5q7 7 0 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const ascii=s=>/^[\x20-\x7e’]+$/.test(s),enOf=x=>{if(x.emo)return x.q;if(/tiếng anh/i.test(x.q))return'';const m=x.q.match(/['"‘“](.+)['"’”](?=[\s?.,:]|$)/);return m&&ascii(m[1])?m[1]:''};
const loa=w=>synth&&w?`<div class="loa" data-en="${esc(w)}"><button data-r=".9">${LOA}<span>Nghe đọc</span></button><button data-r=".55">${LOA}<span>Đọc chậm</span></button></div>`:'';
$('bd').addEventListener('click',e=>{const b=e.target.closest('.loa button');if(b)speakEn(b.parentNode.dataset.en,+b.dataset.r)});
let readText='';const read=()=>{if(!vi)return;synth.cancel();const u=new SpeechSynthesisUtterance(readText);u.voice=vi;u.lang='vi-VN';u.rate=.88;synth.speak(u)};

/* ---------- đọc kho dữ liệu trong thư mục data ---------- */
const doc=(k,n)=>(KHO[k]||'').split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('//')).map(l=>l.split('|').map(s=>s.trim())).filter(x=>{const ok=x.length>=n&&x.slice(0,n).every(Boolean);if(!ok)console.warn('Dòng thiếu phần trong kho '+k+': '+x.join('|'));return ok});
const hoi=k=>doc(k,4).map(([q,a,b,c,e])=>({q,a:[a,b,c],c:0,e:e||''}));
const ANH=doc('tieng-anh',3);
const DL={tri:hoi('tri-tue'),vui:hoi('hoi-vui'),cadao:hoi('ca-dao'),nui:hoi('olympia'),man:hoi('do-xua'),vat:doc('do-xua-mon',3),
 que:doc('tieng-que',5).map(([w,v,a,b,c])=>({q:w,a:[a,b,c],c:0,e:`${w} là ${a.charAt(0).toLowerCase()+a.slice(1)}. Quê cả nhà gọi là gì?`,t:'que',v})),
 tu:doc('xep-tu',1).map(([t,e])=>({t,e:e||''})),cau:doc('van-tho',1).map(([t,e])=>({t,e:e||''})),the:doc('ghep-cau',3),emo:doc('duoi-hinh',3)};
const anhQ=()=>ANH.map(([w,n,e])=>({q:w,a:[n,...mix(ANH.filter(x=>x[1]!=n)).slice(0,2).map(x=>x[1])],c:0,e:`${w} nghĩa là ${n}`,emo:e,t:'anh'}));
const BANK=Object.fromEntries(Object.keys(DL).map(k=>[k,()=>DL[k]]));BANK.anh=anhQ;
const decks={};const deal=k=>{const n=BANK[k]();let d=decks[k];if(!d||!d.r.length||d.n!=n.length){const seen=d?.seen||new Set,id=x=>x.q||x.t||(Array.isArray(x)?x[0]:x);let r=n.filter(x=>!seen.has(id(x)));if(!r.length){seen.clear();r=n}d=decks[k]={r:mix(r),n:n.length,seen,id}}const x=d.r.pop();d.seen.add(d.id(x));return x};

/* ---------- khung game ---------- */
let cur=null,timers=[];const later=(f,t)=>{const i=setTimeout(f,t);timers.push(i);return i};
const stop=()=>{timers.forEach(clearTimeout);timers=[];synth?.cancel()};
const bd=$('bd'),board=h=>{bd.innerHTML=h};
let armed=0;const foot=l=>{armed=Date.now()+650;$('ft').innerHTML='';l.filter(Boolean).forEach(([t,f,p,off])=>{const b=document.createElement('button');b.className='key'+(p?' p':'');b.textContent=t;b.disabled=!!off;b.onclick=()=>{if(Date.now()<armed&&p)return;S.tap();f(b)};$('ft').append(b)});requestAnimationFrame(()=>scrollTo({top:0}))};
/* chữ to hết cỡ mà vẫn gọn trong khung: thử từ to xuống nhỏ */
const root=document.documentElement.style;
function fit(){if(!cur||innerWidth<900)return;const H=document.documentElement,rem=parseFloat(getComputedStyle(H).fontSize),run=(v,min,ok)=>{for(let z=1;;z-=.05){root.setProperty(v,z.toFixed(2));if(ok()||z<=min)return}};
 const ops=[...bd.querySelectorAll('.op')],who=document.querySelector('.who'),room=()=>H.scrollHeight<=innerHeight+1;root.setProperty('--wz',.6);
 const cao=rem*4.35;run('--fz',1,()=>1);run('--oz',.66,()=>ops.every(o=>o.offsetHeight<=cao));if(!room())run('--fz',.6,room);
 const khung=$('ft').offsetTop-document.querySelector('.top').offsetHeight-rem*2;run('--wz',.75,()=>who.offsetHeight<=khung&&room())}
const mo=new MutationObserver(fit);[bd,$('ft'),$('say')].forEach(x=>mo.observe(x,{childList:true,subtree:true,characterData:true}));$('cha').onload=fit;addEventListener('resize',fit);document.fonts?.ready.then(fit);
const say=t=>{$('say').textContent=t};
const face=(k,j)=>{const c=$('cha');c.src=IMG[k];c.classList.remove('nhay');if(j){void c.offsetWidth;c.classList.add('nhay')}};
const show=e=>e?.scrollIntoView({block:'nearest',behavior:'smooth'});
let tt;const toast=t=>{$('toast').textContent=t;$('toast').classList.add('s');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('s'),2200)};
const paper=()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;for(let i=0;i<46;i++){const s=document.createElement('i');s.className='giay';s.style.cssText=`left:${rnd(100)}vw;background:${['#FFC629','#D92F5C','#8CCBE0','#fff'][i%4]};animation-delay:${rnd(900)}ms`;document.body.append(s);setTimeout(()=>s.remove(),4200)}};
function win(t,p,btn,f,img='vui'){S.win();paper();const w=$('win');w.innerHTML=`<img src="${IMG[img]}" alt=""><h2></h2><p></p><button class="key p"></button>`;w.children[1].textContent=t;w.children[2].textContent=p;w.children[3].textContent=btn;w.children[3].onclick=()=>{w.hidden=true;S.tap();f()};w.hidden=false;w.children[3].focus({preventScroll:true});readText=t+'. '+p}

/* ---------- tranh cả phòng ---------- */
const PICS=['tet','cadao','nui'];let pic=LS.g('pic',{i:0,o:[]});
const picHTML=()=>`<div class="pic"><img src="${IMG[PICS[pic.i%3]]}" alt="Tranh cả phòng cùng mở"><div>${[...Array(24)].map((_,i)=>`<span class="${pic.o.includes(i)?'o':''}">${i+1}</span>`).join('')}</div></div>`;
function point(){const l=[...Array(24).keys()].filter(i=>!pic.o.includes(i));if(l.length){pic.o.push(l[rnd(l.length)]);LS.s('pic',pic);toast(l.length==1?'Tranh cả phòng đã mở hết, về trang chủ coi nha!':`Mở thêm 1 mảnh tranh, còn ${l.length-1} mảnh`)}}
const good=(t)=>{S.good();face('cuoi',1);point();if(t)say(t)};

/* ---------- đố vui ---------- */
const SUB={meaning:'Câu này nghĩa là gì?',complete:'Điền vế còn thiếu',que:'Từ này nghĩa là gì?',anh:'Từ này nghĩa là gì?'};
function quiz(k,opt={}){let n=0,streak=0;const next=()=>{stop();n++;face(G[cur].img);
 const x=deal(k);let ord=x.a.map((_,i)=>i);if(!x.a.some(s=>/^(cả|tất cả)\b|^(a|b) và |đều (đúng|sai)/i.test(s)))ord=mix(ord);const L='ABCD';
 say(n==1?G[cur].say:streak>1?`Cả nhà trúng ${streak} câu liền rồi đó!`:'Cả nhà bình luận A, B hoặc C nha!');
 board(`${opt.top?opt.top(n):''}${SUB[x.t]?`<p class="sub">${x.v?'Tiếng '+esc(x.v)+'. ':''}${SUB[x.t]}</p>`:''}<h3 class="q">${x.emo?`<span class="emo1">${x.emo}</span> `:''}${esc(x.q)}</h3>${k=='anh'?loa(enOf(x)):''}<div class="ops">${ord.map((o,i)=>`<button class="op" data-i="${o}"><i>${L[i]}</i><span>${esc(x.a[o])}</span></button>`).join('')}</div><div id="ex"></div>`);
 readText=x.q+'. '+ord.map((o,i)=>L[i]+', '+x.a[o]).join('. ');
 let done=false,cut=false,cd=null;const ops=[...bd.querySelectorAll('.op')];
 const end=i=>{if(done)return;done=true;stop();bd.querySelector('.count')?.remove();const ok=i==x.c;ops.forEach(b=>{b.disabled=true;b.classList.remove('mo');b.classList.add(b.dataset.i==x.c?'ok':b.dataset.i==i?'no':'mo')});
  const al=esc(x.a[x.c]);if(ok){streak++;good(POS[rnd(4)]+' Ai bình luận câu này, cô đọc tên nè.')}else{streak=0;if(i!=null)S.bad();face(G[cur].img,1);say(i==null?'Đáp án đây cả nhà!':'Hụt rồi! Không sao, câu sau gỡ.')}
  $('ex').innerHTML=`<p class="ex"><b>${ok?'Chính xác':'Đáp án'}: ${al}</b>${esc(x.e)}</p>${k=='anh'&&!enOf(x)&&ascii(x.a[x.c])?loa(x.a[x.c]):''}`;readText=x.a[x.c]+'. '+x.e;
  opt.end?.(ok,n);const last=opt.max&&n>=opt.max;foot([[last?'Xem kết quả':'Câu tiếp theo',last?opt.finish:next,1]]);later(()=>show($('ex')),250)};
 ops.forEach(b=>b.onclick=()=>end(+b.dataset.i));
 const ctl=()=>foot([['Bỏ 1 đáp án',b=>{cut=true;const w=ops.filter(o=>o.dataset.i!=x.c);const o=w[rnd(w.length)];o.classList.add('mo');o.disabled=true;ctl()},0,cut||ops.length<3],['Đếm 10 giây',()=>{cd=10;const c=document.createElement('div');c.className='count';bd.append(c);const t=()=>{c.textContent=cd;S.tick();if(cd--<=0){c.remove();toast('Hết giờ! Cô chọn đáp án nha');cd=null;ctl();return}later(t,1000)};t();ctl()},0,cd!=null],['Mở đáp án',()=>end(null),1]]);
 ctl()};return{next}}

/* ---------- ghép chữ ---------- */
function ghep(k,isWord){const next=()=>{stop();face(G[cur].img);const x=deal(k),full=x.t.normalize('NFC'),low=full.toLowerCase(),parts=isWord?[...low.replace(/ /g,'')]:low.replace(/[,.!?]/g,'').split(/\s+/),gap=isWord?[...low].indexOf(' '):-1;
 let bag;do bag=mix(parts.map((c,i)=>({c,i})));while(parts.length>2&&bag.map(b=>b.c).join()==parts.join());const put=[];let hints=0,done=false;
 say(G[cur].say);readText=isWord?'Ghép các chữ cái thành một từ hai tiếng':bag.map(b=>b.c).join(', ');
 const fin=ok=>{done=true;put.length=0;parts.forEach((c,i)=>put.push({c,i}));draw();bd.insertAdjacentHTML('beforeend',`<p class="ex"><b>${esc(full)}</b>${esc(x.e)}</p>`);readText=full+'. '+x.e;ok?good('Ráp xong rồi, giỏi quá cả nhà!'):(face(G[cur].img,1),say('Đáp án đây cả nhà!'));foot([[isWord?'Từ tiếp theo':'Câu tiếp theo',next,1]]);later(()=>show(bd.querySelector('.ex')),250)};
 const chk=()=>{if(put.length<parts.length)return;if(put.map(b=>b.c).join('|')==parts.join('|'))fin(hints<parts.length-1);else{S.bad();say('Chưa khớp, cô bấm ô chữ phía trên để gỡ ra rồi xếp lại nha.')}};
 const draw=()=>{board(`<p class="sub">${isWord?'Từ có 2 tiếng':'Câu có '+parts.length+' chữ'}</p><div class="slots">${parts.map((_,i)=>(i==gap?'<span class="gap"></span>':'')+`<b role="button" class="${put[i]?'f':''}" data-s="${i}">${put[i]?esc(put[i].c):''}</b>`).join('')}</div>${done?'':`<div class="tiles">${bag.map((b,i)=>`<button data-t="${i}" class="${put.includes(b)?'u':''}">${esc(b.c)}</button>`).join('')}</div>`}`);
  if(done)return;bd.querySelectorAll('[data-t]').forEach(e=>e.onclick=()=>{S.tap();put.push(bag[e.dataset.t]);draw();chk()});bd.querySelectorAll('.slots .f').forEach(e=>e.onclick=()=>{S.tap();put.splice(+e.dataset.s,1);draw()});
  foot([['Gợi ý 1 ô',()=>{let i=0;while(put[i]&&put[i].c==parts[i])i++;put.length=i;const b=bag.find(b=>b.c==parts[i]&&!put.includes(b));put.push(b);hints++;draw();chk()}],['Mở đáp án',()=>fin(false),1]])};
 draw()};return{next}}

/* ---------- từng game ---------- */
const GO={
tri:()=>quiz('tri').next(),vui:()=>quiz('vui').next(),cadao:()=>quiz('cadao').next(),que:()=>quiz('que').next(),anh:()=>quiz('anh').next(),
nui(){let h=0;const M=6,P=[...Array(M+1)].map((_,i)=>[42+i*104,142-i*17]);
 const top=n=>`<svg class="nui" viewBox="0 -52 700 222" role="img" aria-label="Cô Hà đang ở bậc ${h} trên ${M}"><path d="M0 170V150L${P.map(p=>`${p[0]-20} ${p[1]+16}L${p[0]+26} ${p[1]+16}`).join('L')}L700 40V170z" fill="#6FA35A"/><path d="M0 170L300 128 520 100 700 78V170z" fill="#4C7F48"/>${P.map((p,i)=>`<text x="${p[0]}" y="${p[1]+46}" text-anchor="middle" font-size="34" font-weight="800" fill="#fff">${i||''}</text>`).join('')}<path d="M684 40V2l-34 11 34 11" fill="#D92F5C" stroke="#1F1A17" stroke-width="4"/><image href="${IMG.oke}" x="${P[h][0]-52}" y="${P[h][1]-90}" width="104" height="107"/></svg><p class="sub">Câu ${n} trên 10. Lên bậc ${h} trên ${M}</p>`;
 const q=quiz('nui',{max:10,top,end:ok=>{if(ok&&h<M){h++;const i=bd.querySelector('image');i.setAttribute('x',P[h][0]-52);i.setAttribute('y',P[h][1]-90)}if(h==M)foot([['Lên tới đỉnh rồi!',fin,1]])},finish:()=>fin()});
 const fin=()=>win(h==M?'Lên tới đỉnh!':`Leo được ${h} bậc`,h==M?'Cả nhà giỏi quá, cô Hà cắm cờ rồi nha!':'Nghỉ uống miếng nước rồi leo lại nha cả nhà.','Leo lại từ đầu',()=>GO.nui(),h==M?'nui':'oke');q.next()},
tu:()=>ghep('tu',1).next(),cau:()=>ghep('cau',0).next(),
emo(){const next=()=>{stop();face(G.emo.img);say(G.emo.say);const[x,a,m]=deal('emo'),w=a.split(' ');const op=new Set;let end=0;readText=`Câu này có ${w.length} chữ, cả nhà đoán coi!`;
 const draw=()=>{board(`<div class="bigemo">${x}</div><p class="sub">Câu có ${w.length} chữ</p><div class="words">${w.map((s,i)=>`<b class="${op.has(i)?'f':''}">${op.has(i)?s:''}</b>`).join('')}</div>${end?`<p class="ex"><b>${a}</b>${m}</p>`:''}`);
  foot(end?[['Hình tiếp theo',next,1]]:[['Gợi ý 1 chữ',()=>{const l=w.map((_,i)=>i).filter(i=>!op.has(i));op.add(l[rnd(l.length)]);if(op.size==w.length)fin(false);else draw()}],['Mở đáp án',()=>fin(false),1]])};
 const fin=ok=>{end=1;w.forEach((_,i)=>op.add(i));draw();readText=a+'. '+m;ok?good(POS[rnd(4)]+' Bạn nào nhanh tay nhất, cô đọc tên.'):(S.good(),face('cuoi',1),say('Đáp án đây! Ai đoán trúng giơ tay cho cô thấy nào.'))};draw()};next()},
vat(){const next=()=>{stop();const[a,h,hinh]=deal('vat'),st=Array(9).fill(0);let end=0,n=0;
 const view=()=>{const left=st.filter(s=>!s).length;board(`<div class="man"><img src="${esc(hinh)}" alt=""><div>${st.map((s,i)=>`<button class="${end||s==1?'o':s==2?'k':''}" ${s||end?'disabled':''} aria-label="Ô ${i+1}">${s==2?'✕':i+1}</button>`).join('')}</div></div>${end?`<p class="ex"><b>${a}</b>${h}</p>`:`<p class="sub" style="margin:.8rem 0 0">${left?'Chọn một ô, trả lời trúng thì ô mở ra':'Hết ô rồi, cả nhà đoán đi!'}</p>`}`);
  readText=end?a+'. '+h:'Đố cả nhà, sau tấm màn là món đồ gì?';bd.querySelectorAll('.man button').forEach((b,i)=>b.onclick=()=>{S.tap();ask(i)});
  foot([end?['Món tiếp theo',next,1]:['Mở đáp án',()=>{end=1;stop();S.good();face('cuoi',1);view();say('Ai từng xài món này, kể cô nghe đi!')},1]])};
 const ask=i=>{n++;face(G.vat.img);const x=deal('man'),ord=mix(x.a.map((_,j)=>j));let done=0;say('Trả lời trúng câu này là ô mở ra nha cả nhà!');
  board(`<p class="sub">Câu hỏi của ô số ${i+1}</p><h3 class="q">${esc(x.q)}</h3><div class="ops">${ord.map((o,j)=>`<button class="op" data-i="${o}"><i>${'ABCD'[j]}</i><span>${esc(x.a[o])}</span></button>`).join('')}</div><div id="ex"></div>`);readText=x.q+'. '+ord.map((o,j)=>'ABCD'[j]+', '+x.a[o]).join('. ');
  const ops=[...bd.querySelectorAll('.op')],fin=k=>{if(done)return;done=1;const ok=k==x.c;st[i]=ok?1:2;ops.forEach(b=>{b.disabled=true;b.classList.add(b.dataset.i==x.c?'ok':b.dataset.i==k?'no':'mo')});
   if(ok)good(`Chính xác! Ô số ${i+1} được mở.`);else{if(k!=null)S.bad();face(G.vat.img,1);say(`Tiếc quá, ô số ${i+1} bị khóa rồi.`)}
   $('ex').innerHTML=`<p class="ex"><b>${ok?'Chính xác':'Đáp án'}: ${esc(x.a[x.c])}</b>${esc(x.e)}</p>`;readText=x.a[x.c]+'. '+x.e;foot([['Xem bức màn',()=>{view();face(G.vat.img);say('Nhìn ra món gì chưa cả nhà?')},1]]);later(()=>show($('ex')),250)};
  ops.forEach(b=>b.onclick=()=>fin(+b.dataset.i));foot([['Mở đáp án',()=>fin(null),1]])};
 face(G.vat.img);say(G.vat.say);view()};next()},
the(){stop();face(G.the.img);say(G.the.say);readText=G.the.say;const P=[];for(let i=0;i<6;i++)P.push(deal('the'));const c=mix(P.flatMap((p,i)=>[{i,t:p[0],n:0},{i,t:p[1],n:1}]));let o=[],d=new Set,turn=0,busy=0;
 board(`<div class="the">${c.map((_,i)=>`<button data-i="${i}">${i+1}</button>`).join('')}</div><div id="ex"></div>`);const B=[...bd.querySelectorAll('.the button')];
 const up=(i,s)=>{B[i].className=s?s+(c[i].n?' n2':' n1'):'';B[i].innerHTML=s?`<small>${i+1}</small><span>${c[i].t}</span>`:i+1};
 B.forEach((b,i)=>b.onclick=()=>{if(busy||o.includes(i)||d.has(i))return;S.tap();up(i,'o');o.push(i);if(o.length<2)return;turn++;busy=1;const[x,y]=o;o=[];if(c[x].i==c[y].i){const p=P[c[x].i],f=p[0]+' '+p[1].toLowerCase();d.add(x).add(y);later(()=>{up(x,'d');up(y,'d');busy=0;good(`${f}. ${p[2]}.`);$('ex').innerHTML=`<p class="ex"><b>${f}</b>${p[2]}</p>`;readText=f+'. '+p[2];if(d.size==12)foot([['Xem kết quả',()=>win('Ghép hết rồi!',`Cả nhà lật ${turn} lượt là ra hết sáu câu. Trí nhớ tốt ghê!`,'Chơi bàn mới',GO.the),1]])},500)}
  else{say(`"${c[x].t}" với "${c[y].t}" chưa thành câu. Cả nhà nhớ giùm cô số ${x+1} và số ${y+1}!`);later(()=>{S.bad();up(x,'');up(y,'');busy=0},3200)}});
 foot([['Chia bài lại',GO.the]])}
};

/* ---------- danh sách game ---------- */
const G={
the:{n:'Ghép câu tục ngữ',img:'vui',c:'#FFC629',m:1,say:'Cả nhà bình luận hai số, cô lật hai thẻ. Ghép lại thành câu bốn chữ là ăn điểm!'},
vat:{n:'Vén màn đoán đồ xưa',img:'nonla',c:'#FFE9B0',m:1,say:'Món đồ xưa gì đây? Chọn một ô, trả lời trúng thì cô mở!'},
emo:{n:'Đuổi hình bắt chữ',img:'may',c:'#B9DFA0',m:1,say:'Nhìn hình đoán thành ngữ. Ai ra trước bình luận liền nha!'},
tu:{n:'Trò chơi xếp từ',img:'sach',c:'#BFE6DC',say:'Mấy chữ cái này ráp lại thành từ gì, cả nhà ơi?'},
cau:{n:'Thử tài văn thơ',img:'tho',c:'#FFC9A3',say:'Câu này bị xáo chữ rồi. Cả nhà xếp lại giùm cô!'},
tri:{n:'Thử thách trí tuệ',img:'tri',c:'#FFC629',say:'Cô đọc câu hỏi, cả nhà bình luận A, B hoặc C nha!'},
vui:{n:'Hỏi đáp vui nhộn',img:'vit',c:'#8CCBE0',say:'Câu này đố mẹo thôi, đừng nghĩ sâu quá nha cả nhà!'},
cadao:{n:'Ca dao tục ngữ',img:'cadao',c:'#FFD3DC',say:'Ông bà mình nói sao, cả nhà còn nhớ hông?'},
que:{n:'Tiếng quê mình',img:'chao',c:'#FFE9B0',m:1,say:'Mỗi vùng nói một kiểu. Ai quê ở đâu bình luận cho cô biết với!'},
anh:{n:'Cùng học tiếng Anh',img:'ta',c:'#BFE6DC',say:'Hôm nay cô học tiếng Anh, cả nhà nhắc bài cho cô nha!'},
nui:{n:'Cô Hà leo Olympia',img:'nui',c:'#D9C7F0',say:'Trả lời trúng một câu, cô leo lên một bậc. Kéo cô lên đỉnh nha!'}
};
const GR=[['Cả phòng cùng đoán',['vat','emo','the','tu','cau']],['Đố vui A B C',['tri','vui','cadao','que','anh','nui']]];

function home(){stop();cur=null;$('play').hidden=true;$('home').hidden=false;document.title='Cô Hà Gamezone';const full=pic.o.length==24;
 $('list').innerHTML=GR.map(([t,l])=>`<h2>${t}</h2><div class="grid ${l.length==5?'g5':''}">${l.map(k=>`<button class="card" data-g="${k}" style="background:${G[k].c}"><b>${G[k].n}</b><img src="${IMG[G[k].img]}" alt="">${G[k].m?'<em>Mới</em>':''}</button>`).join('')}</div>`).join('')+`<section class="room"><div><h2 style="margin:0">Tranh cả phòng</h2><p>${full?'Cả phòng đã mở xong bức tranh. Vỗ tay cho cả nhà!':`Mỗi câu trả lời trúng mở một mảnh. Đã mở ${pic.o.length} trên 24 mảnh.`}</p><button class="key" id="newp">Đổi tranh mới</button></div>${picHTML()}</section>`;
 $('list').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>open_(b.dataset.g));
 $('newp').onclick=e=>{const b=e.target;if(!full&&pic.o.length&&!b.dataset.y){b.dataset.y=1;b.textContent='Bấm lần nữa để đổi';return}pic={i:pic.i+1,o:[]};LS.s('pic',pic);const y=scrollY;home();scrollTo(0,y)}}
function open_(k){S.tap();location.hash==='#'+k?route():location.hash=k}
function route(){const k=location.hash.slice(1);$('win').hidden=true;if(!G[k]){home();return}stop();cur=k;$('home').hidden=true;$('play').hidden=false;$('ttl').textContent=G[k].n;document.title=G[k].n+' | Cô Hà Gamezone';scrollTo(0,0);GO[k]()}
$('heroimg').src=IMG.chao;$('light').innerHTML='<i></i>'.repeat(26);
$('any').onclick=()=>{const l=Object.keys(G);let k;do k=l[rnd(l.length)];while(k==LS.g('last',''));LS.s('last',k);open_(k)};
$('bhome').onclick=()=>{S.tap();location.hash='';if(cur)home();scrollTo(0,0)};$('bread').onclick=read;
const size=v=>{document.documentElement.className=v;LS.s('co',v);mark('s-co',v)},mark=(id,v)=>$(id).querySelectorAll('button').forEach(b=>b.style.background=b.dataset.v==v?'var(--yel)':'');
size(LS.g('co',''));mark('s-am',sound);
$('s-co').onclick=e=>{if(e.target.dataset.v!=null){S.tap();size(e.target.dataset.v)}};$('s-am').onclick=e=>{if(e.target.dataset.v!=null){sound=e.target.dataset.v;LS.s('sound',sound);mark('s-am',sound);S.good()}};
$('bset').onclick=()=>{$('kho').innerHTML=Object.keys(G).map(k=>`<li><span>${G[k].n}</span><span>${k=='vat'?DL.vat.length+' món, '+DL.man.length:BANK[k]().length} câu</span></li>`).join('');$('dlg').showModal()};$('bclose').onclick=()=>$('dlg').close();
addEventListener('keydown',e=>{if(!cur||/INPUT|TEXTAREA|BUTTON/.test(document.activeElement?.tagName)&&e.key!=='a'&&!/^[abcd]$/i.test(e.key))return;if(document.activeElement?.tagName=='INPUT')return;if(!$('win').hidden)return;const i='abcd'.indexOf(e.key.toLowerCase()),o=bd.querySelectorAll('.op')[i];if(i>=0&&o){o.click();return}if(e.key==' '||e.key=='Enter'){const p=$('ft').querySelector('.p');if(p){e.preventDefault();p.click()}}});
const wake=()=>{navigator.wakeLock?.request('screen').catch(()=>{})};addEventListener('pointerdown',wake,{once:true});document.addEventListener('visibilitychange',()=>document.visibilityState=='visible'&&wake());
addEventListener('hashchange',route);route();
}
