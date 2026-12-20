(function(){
// The three actions of the week on the counter. Without them (not switched on, or no answer) the page keeps what waits for a yes.
function css(){if(document.getElementById('yt-css'))return;var s=document.createElement('style');s.id='yt-css';
 s.textContent='.ap-liw{display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:0 0 16px;padding:16px 20px}.ap-liw b{display:block;font-size:16px;line-height:22px}.ap-liw p{margin:2px 0 0;font-size:14px;line-height:20px;color:var(--d-mut)}.ap-ac{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:12px}.ap-ac>li{background:var(--d-card);box-shadow:var(--sh1);border-radius:14px;padding:16px 20px;display:grid;grid-template-columns:24px minmax(0,1fr) auto auto;gap:4px 16px;align-items:center;min-width:0}.ap-ac>li>svg{width:24px;height:24px;color:var(--d-ink)}.ap-ac b{display:block;font-size:16px;line-height:22px;overflow-wrap:anywhere}.ap-ac p{margin:2px 0 0;font-size:14px;line-height:20px;color:var(--d-mut);overflow-wrap:anywhere}.ap-acm{font-size:13px;color:var(--d-mut);white-space:nowrap}.ap-acl{grid-column:2/-1;display:flex;flex-wrap:wrap;gap:0 20px;align-items:center;font-size:14px;color:var(--d-mut)}.ap-acl button{min-height:44px;padding:0;border:0;background:none;font:inherit;font-weight:600;color:var(--d-link);cursor:pointer}.ap-acl button:hover{text-decoration:underline}.ap-acl button:focus-visible{outline:3px solid var(--focus);outline-offset:2px;border-radius:4px}.ap-acl button[aria-busy=true]{opacity:.6;cursor:progress}.ap-ac .ap-btn{flex:none;text-decoration:none}.ap-ac>li.off{box-shadow:none;background:transparent;border:1px solid var(--d-line)}.ap-ac>li.off b{font-weight:600}.ap-ctw{margin:0 0 24px}.ap-acf{overflow:hidden}.ap-acf .ap-face{margin:0 0 0 16px}@media(max-width:560px){.ap-ac>li{grid-template-columns:24px minmax(0,1fr) auto;padding:16px}.ap-ac>li>.ap-btn{grid-column:2/-1;justify-self:start;margin-top:8px}.ap-acl{grid-column:2/-1}}';
 s.textContent+='.ap-mm{margin:0 0 16px}.ap-mm .ap-h2{margin:4px 0 8px}.ap-mmr{display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:12px 0;border-top:1px solid var(--d-line)}.ap-mmr b{display:block;font-size:16px;line-height:22px}.ap-mmr p{margin:2px 0 0;font-size:14px;line-height:20px;color:var(--d-mut)}.ap-mma{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.ap-mmn{background:none;border:0;padding:8px 4px;min-height:44px;font:inherit;font-size:14px;font-weight:600;color:var(--d-head);text-decoration:underline;cursor:pointer}.ap-mml{display:inline-block;margin-top:8px;font-size:14px;font-weight:600;color:var(--d-head)}';
 s.textContent+='.ap-ss{margin:0 0 16px}.ap-ss .ap-h2{margin:4px 0 8px}.ap-ssb{height:8px;border-radius:4px;background:var(--d-bg2);overflow:hidden;margin:8px 0 4px;max-width:360px}.ap-ssb i{display:block;height:100%;background:var(--navy)}.ap-ssc{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px}.ap-ssc li{background:var(--d-bg2);color:var(--d-ink);border-radius:999px;padding:4px 12px;font-size:13px;font-weight:600}.ap-ssa{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:16px}.ap-ssa .ap-muted{margin:0}.ap-ssf{display:grid;gap:12px;max-width:560px}.ap-ssi label{display:block;font-weight:600;margin:0 0 4px}.ap-ssi input,.ap-ssi select{width:100%;box-sizing:border-box;min-height:44px;border:1px solid #7A8699;border-radius:10px;padding:8px 12px;font:inherit;background:var(--d-card);color:var(--d-ink)}.ap-ssi .ap-muted{margin:4px 0 0;font-size:13px}';document.head.appendChild(s)}
var NW=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'];
function num(n){return n>=0&&n<=10?NW[n].toLowerCase():String(n)}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
// "Three actions are ready. The first one takes ten minutes."
function lead(L){var o=L.filter(function(a){return a.s=='open'}),n=o.length;if(!n)return '';var m=+o[0].m||0;return cap(num(n))+(n==1?' action is':' actions are')+' '+(n<L.length?'left':'ready')+'.'+(m?' '+(n==1?'It':'The first one')+' takes '+num(m)+' minute'+(m==1?'':'s')+'.':'')}
function last(p){if(!p||!p.n)return '';var t=[];if(p.d)t.push(p.d+' done');if(p.m)t.push(p.m+' moved');return t.length?'Last week: '+t.join(', ')+'.':'Last week nothing was finished. This week is a fresh start.'}
var OC=[['conversation','We talked'],['meeting','We planned a meeting'],['none','No answer']];
window.YDCT=function(H){var e=H.e;

 // Season: one focus for twelve weeks, shown above the three actions
 var GL={talks:['good conversations','Conversations'],warm:['companies that warm up','Warm companies'],search:['visitors from search','Visitors from search'],pieces:['pieces that go out','Pieces']};
 function season(){var sb=e('section','ap-card ap-ss');sb.setAttribute('aria-label','Your season');var S=null,ED=0;
  function q(o){return H.call(o).then(function(j){if(!j||!j.ok)throw j&&j.reason||0;return j})}
  function err(z){if(z=='auth')return;H.toast(['That did not work',z=='themes'?'A season needs one to three themes of 2 to 60 characters, without special signs.':z=='role'?'Only the approver of your company can do this.':'Nothing changed. Try again in a moment.'])}
  function chips(th){var u=e('ul','ap-ssc');(th||[]).forEach(function(t){u.append(e('li',null,t))});return u}
  function btn(t,cls,f){var b=e('button','ap-btn ap-sm '+(cls||'ap-ghost'),t);b.type='button';b.onclick=function(){if(b.getAttribute('aria-busy')=='true')return;b.setAttribute('aria-busy','true');Promise.resolve(f()).catch(err).then(function(){b.removeAttribute('aria-busy')})};return b}
  function show(){var N=[],a=S.a,d=S.d;
   if(ED&&S.can)return edit(d||a);
   if(a){var wk=Math.min(+a.wk||1,13),g=GL[a.g]||GL.talks,n=a.n;
    N.push(e('p','ap-kick','Season \u00b7 '+(a.next?'starts Monday':wk>12?'week 13, until you choose a new one':'week '+wk+' of 12')),e('h2','ap-h2',a.gv+' '+g[0]));
    if(n!=null){var bar=e('div','ap-ssb'),f=e('i');f.style.width=Math.min(100,Math.round(n/Math.max(1,a.gv)*100))+'%';bar.append(f);bar.setAttribute('role','img');bar.setAttribute('aria-label',n+' of '+a.gv);N.push(bar,e('p','ap-muted',n+' of '+a.gv+' so far.'))}
    if(a.au)N.push(e('p',null,'For '+a.au+'.'));N.push(chips(a.th));
    var r=e('div','ap-ssa');if(S.can)r.append(btn(d?'See the next season':'Change the season','',function(){ED=1;show()}));if(r.childNodes.length)N.push(r)}
   else if(d){N.push(e('p','ap-kick','Season'),e('h2','ap-h2','A season is ready for a yes'),e('p',null,d.gv+' '+(GL[d.g]||GL.talks)[0]+' in twelve weeks'+(d.au?', for '+d.au:'')+'.'),chips(d.th));var r2=e('div','ap-ssa');
    if(S.ok)r2.append(btn('Approve season','ap-ghost',function(){return q({a:'ssa'}).then(function(){H.toast(['Season approved','It starts on Monday. Two of your three weekly actions will come from it.']);return load()})}));
    if(S.can)r2.append(btn('Change','',function(){ED=1;show()}));if(!S.ok&&S.can)r2.append(e('p','ap-muted','Your approver starts the season.'));N.push(r2)}
   else{if(!S.can){sb.hidden=true;return}N.push(e('p','ap-kick','Season'),e('h2','ap-h2','Choose your focus for the next three months'),e('p','ap-muted','One goal, one group, at most three themes. Two of your three weekly actions will come from it. It takes half an hour.'));var r3=e('div','ap-ssa');r3.append(btn('Make a first version','',function(){return q({a:'sss',gen:1}).then(function(){ED=1;return load()})}));N.push(r3)}
   sb.hidden=false;sb.replaceChildren.apply(sb,N)}
  function edit(x){x=x||{g:'talks',gv:12,au:'',th:[],why:{}};var f=e('form','ap-ssf'),id='ss'+Math.random().toString(36).slice(2,7);
   function fld(lbl,inp,help){var w=e('div','ap-ssi'),l=e('label',null,lbl);inp.id=id+lbl.replace(/\W/g,'');l.htmlFor=inp.id;w.append(l);if(help){var h=e('p','ap-muted',help);h.id=inp.id+'h';inp.setAttribute('aria-describedby',h.id);w.append(inp,h)}else w.append(inp);return w}
   var sg=e('select');Object.keys(GL).forEach(function(k){var o=e('option',null,GL[k][1]);o.value=k;if(k==x.g)o.selected=true;sg.append(o)});
   var nv=e('input');nv.type='number';nv.min='1';nv.max='100000';nv.value=x.gv||12;nv.inputMode='numeric';
   var au=e('input');au.type='text';au.maxLength=200;au.value=x.au||'';
   var T=[0,1,2].map(function(i){var t=e('input');t.type='text';t.maxLength=60;t.value=(x.th||[])[i]||'';return t});
   var why=x.why||{};function wh(k){return why[k]?why[k]:''}
   f.append(e('p','ap-kick','Season'),e('h2','ap-h2',S.a&&!S.d?'Change the season':'Your next season'),fld('Goal',sg,wh('_goal')),fld('Number in twelve weeks',nv),fld('Group',au,'Who you want to reach, for example \u201cIT managers at hospitals\u201d.'+(wh('_au')?' '+wh('_au')+'.':'')));
   T.forEach(function(t,i){f.append(fld('Theme '+(i+1),t,wh(t.value)||(i?'Optional.':'')))});
   var r=e('div','ap-ssa'),sv=e('button','ap-btn ap-sm ap-ghost','Save draft');sv.type='submit';r.append(sv);
   r.append(btn('Cancel','',function(){ED=0;show()}));if(S.d)r.append(btn('Drop draft','ap-del',function(){return q({a:'ssx'}).then(function(){ED=0;return load()})}));f.append(r);
   f.onsubmit=function(ev){ev.preventDefault();var th=T.map(function(t){return t.value.trim()}).filter(Boolean),o={a:'sss',g:sg.value,gv:Math.round(+nv.value),au:au.value.trim(),th:th,why:why};
    if(!th.length){H.toast(['Add a theme','A season needs at least one theme.']);T[0].focus();return}
    sv.setAttribute('aria-busy','true');q(o).then(function(){ED=0;H.toast(['Draft saved',S.ok?'Approve it when you are happy with it.':'Your approver can now start it.']);return load()}).catch(err).then(function(){sv.removeAttribute('aria-busy')})};
   sb.hidden=false;sb.replaceChildren(f);sg.focus()}
  function load(){return H.call({a:'ssl'}).then(function(j){if(!j||!j.ok){sb.hidden=true;return}S=j;show();if(S.a&&!S.a.next)document.querySelectorAll('.ap-sprint').forEach(function(c){var g=c.parentNode;c.remove();if(g&&g.classList.contains('ap-grid'))g.classList.add('ap-grid1')})}).catch(function(){sb.hidden=true})}
  sb.hidden=true;load();return sb}
 // A profile connection that ends within a week, or has ended, shows a short note above the counter.
 function liWarn(box){if(H.view||!H.call)return;H.call({a:'lic'}).then(function(j){if(!j||!j.ok||!j.in||!j.me||(j.me.st!='soon'&&j.me.st!='exp')||document.getElementById('ap-liw')||!box.parentNode)return;var c=e('section','ap-card ap-liw');c.id='ap-liw';c.setAttribute('role','status');var t=e('div'),d=new Date(j.me.exp),M=['January','February','March','April','May','June','July','August','September','October','November','December'];t.append(e('b',null,j.me.st=='exp'?'Your LinkedIn connection has ended':'Your LinkedIn connection ends soon'),e('p',null,j.me.st=='exp'?'Planned posts wait until you connect again. It takes a minute.':'It ends on '+M[d.getMonth()]+' '+d.getDate()+'. Connect again before then, so your planned posts go out.'));var a=e('a','ap-btn ap-sm ap-ghost','Connect again');a.href='/app/stations#social-linkedin';c.append(t,a);box.parentNode.insertBefore(c,box)}).catch(function(){})}
 // Moments coming up: one question per moment, the post is only made after a yes
 var MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
 function nice(d){return MON[+d.slice(5,7)-1]+' '+(+d.slice(8,10))}
 function moments(){var sb=e('section','ap-card ap-mm');sb.hidden=true;sb.setAttribute('aria-label','Moments coming up');
  var ME={pantry:['No credits left','There are no credits left for this post. Your approver can add credits under Plan and credits.'],off:['Create is not on','Create is not switched on for your company yet.'],fmt:['Posts are off','Posts are switched off for your company.'],day:['Enough for today','You made a lot today. Try again tomorrow.'],busy:['The kitchen is busy','A few pieces are cooking. Try again in a few minutes.'],done:['Already answered','Someone on your team was first.'],role:['Not for your role','Only the approver or a marketing contact can do this.']};
  function err(z){if(z=='auth'||z=='view')return;H.toast(ME[z]||['That did not work','Nothing changed. Try again in a moment.'])}
  function q(o){return H.call(o).then(function(j){if(!j||!j.ok)throw (j&&j.reason)||0;return j})}
  function bt(t,cls,f){var b=e('button',cls,t);b.type='button';b.onclick=function(){if(b.getAttribute('aria-busy')=='true')return;b.setAttribute('aria-busy','true');Promise.resolve(f()).catch(err).then(function(){b.removeAttribute('aria-busy')})};return b}
  function show(j){var D=(j.due||(j.items||[]).filter(function(x){return x.due})).slice(0,2);var RO=!!H.view;if((!j.can&&!RO)||!D.length){sb.hidden=true;return}sb.hidden=false;
   var N=[e('p','ap-kick','Coming up'),e('h2','ap-h2',D.length==1?'A moment to post about':'Two moments to post about')];
   D.forEach(function(x){var r=e('div','ap-mmr'),t=e('div'),a=e('div','ap-mma'),cr=j.cost+' credit'+(j.cost==1?'':'s');t.append(e('b',null,x.n+' \u00b7 '+nice(x.d)),e('p',null,'Shall we make a post for it? It costs '+cr+', and you see it before anything goes out.'));
    a.append(bt('Make the post','ap-btn ap-sm ap-ghost',function(){return q({a:'tkn',f:'post',q:{topic:(x.n+' on '+nice(x.d)+'. '+(x.ab||'')).slice(0,400),msg:'A post for '+x.n+' that links the moment to what we do for our customers.'}}).then(function(k){return q({a:'mmy',m:x.id,d:x.d,st:'yes',did:k.id})}).then(function(k){H.toast(['Your post is cooking','You find it in Create in a few minutes. Nothing goes out without your OK.']);show(k)})}),
     bt('Not this one','ap-mmn',function(){return q({a:'mmy',m:x.id,d:x.d,st:'no'}).then(function(k){show(k)})}));
    if(RO)a.replaceChildren(e('span','ap-muted','View only'));r.append(t,a);N.push(r)});
   var l=e('a','ap-mml','Choose your moments');l.href='/app/content-kitchen#settings-moments';N.push(l);sb.replaceChildren.apply(sb,N)}
  H.call({a:'mml'}).then(function(j){if(j&&j.ok)show(j)}).catch(function(){});return sb}

 function mount(box,on){css();var J=null,FIRST=1,ask='',SS=season(),MM=moments();liWarn(box);
  function load(){return H.call({a:'ctl'}).then(function(j){if(!j||!j.ok||!j.on||!Array.isArray(j.l)||!j.l.length){box.replaceChildren(MM);on(0);return}J=j;draw()}).catch(function(){box.replaceChildren(MM);on(0)})}
  function go(a,d,o,b){if(b){if(b.getAttribute('aria-busy')=='true')return;b.setAttribute('aria-busy','true')}var q={a:'ctd',id:a.id,d:d};if(o)q.o=o;
   H.call(q).then(function(j){if(j&&j.ok&&j.l){J=j;ask='';draw(a.id);return}if(b)b.removeAttribute('aria-busy');if(j&&j.reason=='view')return;if(j&&j.reason=='state'){H.toast(['Already handled','Someone on your team was first. This is how it stands now.']);load();return}H.toast(['That did not work','Nothing changed. Try again in a moment.'])}).catch(function(){if(b)b.removeAttribute('aria-busy');H.toast(['That did not work','Nothing changed. Try again in a moment.'])})}
  function lk(t,l,f){var b=e('button',null,t);b.type='button';b.setAttribute('aria-label',t+': '+l);b.onclick=function(){f(b)};return b}
  function row(a,yel){var li=e('li',a.s=='open'?null:'off'),t=e('div'),s=a.s;li.dataset.id=a.id;t.append(e('b',null,a.t));
   li.append(H.ic(s=='done'?'approve':a.k=='call'?'phone':a.k=='approve'||a.k=='reply'?'approve':a.k=='post'?'post':a.k=='mail'?'mail':'actions'),t);
   if(s!='open'){t.append(e('p',null,s=='done'?'Done':s=='moved'?'Moved to Monday':'Skipped'));if(!H.view&&!a.au)li.append(e('span'),lkw(lk('Undo',a.t,function(b){go(a,'undo','',b)})));return li}
   if(a.y)t.append(e('p',null,a.y));li.append(e('span','ap-acm',a.m+' min'));
   var ext=/^https?:/.test(a.u||''),go1=e('a','ap-btn ap-sm'+(yel?'':' ap-ghost'),a.k=='approve'||a.k=='reply'?'Review':ext?'See company':'Start');go1.href=a.u||'/app/home';if(ext){go1.target='_blank';go1.rel='noopener noreferrer'}go1.setAttribute('aria-label',go1.textContent+': '+a.t);li.append(go1);
   var r=e('div','ap-acl');li.append(r);if(H.view){if(a.o)r.append('Taken by someone on the team');return li}
   if(ask==a.id){r.setAttribute('role','group');r.setAttribute('aria-label','How did it go?');r.append(e('span',null,'How did it go?'));OC.forEach(function(o){r.append(lk(o[1],a.t,function(b){go(a,'done',o[0],b)}))});r.append(lk('Cancel',a.t,function(){ask='';draw(a.id)}));return li}
   if(a.o==2)r.append(e('span',null,'A colleague is on it'));
   r.append(lk('Done',a.t,function(b){if(a.k=='call'){ask=a.id;draw(a.id)}else go(a,'done','',b)}),lk('Move to Monday',a.t,function(b){go(a,'move','',b)}),lk('Skip',a.t,function(b){go(a,'skip','',b)}));
   if(a.o!=2)r.append(lk(a.o==1?'Give it back':'I\u2019ll do it',a.t,function(b){go(a,'mine','',b)}));return li}
  function lkw(b){var r=e('div','ap-acl');r.style.gridColumn='auto';r.append(b);return r}
  function draw(id){var L=J.l,N=[],open=L.filter(function(a){return a.s=='open'}),dn=L.filter(function(a){return a.s=='done'}).length;
   if(!open.length){var c=H.card('ap-acf'),f=H.face(dn?'done':'empty');if(f)c.append(f);c.append(e('h2','ap-h2',dn==L.length?cap(num(dn))+' out of '+num(L.length)+'. Nice work.':dn?'That was your week.':'Nothing on your plate right now.'),e('p','ap-muted','Your next three actions are here on Monday.'));N.push(c)}
   N.unshift(SS,MM);
   var ul=e('ul','ap-ac');ul.setAttribute('aria-label','Your actions this week');L.forEach(function(a){ul.append(row(a,a===open[0]))});N.push(ul);
   var w=last(J.p);if(w)N.push(e('p','ap-muted ap-ctw',w));box.replaceChildren.apply(box,N);on(1,lead(L));
   if(id&&!FIRST){var li=box.querySelector('li[data-id="'+id+'"]'),b=li&&(li.querySelector('.ap-acl button')||li.querySelector('.ap-btn'));if(b)b.focus()}FIRST=0}
  return load()}
 // Staff, on the page of one company: the two switches and this week
 function kitchen(cid,kc){var c=H.card(),b=e('div');c.append(e('h2','ap-h2','Counter'),b);b.append((window.YDLD?window.YDLD('Getting it ready…',0):e('p','ap-muted','Getting it ready…')));
  function q(o){return kc(Object.assign({c:cid},o)).then(function(j){if(!j||!j.ok)throw j&&j.reason||0;return j})}
  function sw(k,t,h,v,off){var l=e('label','kc-ck'),i=e('input'),x=e('span');l.style.margin='0 0 12px';i.type='checkbox';i.checked=!!v;i.disabled=!!off;x.append(e('b',null,t),e('br'),h);l.append(i,x);
   i.onchange=function(){var o={a:'kcx'},w=i.checked;o[k]=w?1:0;i.disabled=true;q(o).then(function(j){H.toast(['Saved',t+(w?' is on.':' is off.')]);show(j);var n=b.querySelector('input[data-k='+k+']');if(n)n.focus()}).catch(function(z){if(z=='auth')return;i.checked=!w;i.disabled=false;H.toast(['That did not save',z=='table'?'The counter is not set up in the database yet.':'Nothing changed. Try again in a moment.'])})};i.dataset.k=k;return l}
  function show(j){b.replaceChildren();if(!j.ready){b.append(e('p','ap-muted','Not available yet: the counter is not set up in the database.'));return}
   b.append(sw('on','Three actions a week','Off: the counter shows what waits for a yes.',j.on),sw('msg','Monday and Friday email','To everyone at this company who can sign in and has not switched it off.',j.msg,!j.on));
   if(j.l.length){var u=e('ul');u.style.cssText='margin:8px 0 0;padding:0 0 0 18px;font-size:14px;line-height:24px;overflow-wrap:anywhere';j.l.forEach(function(a){u.append(e('li',null,a.t+' \u00b7 '+(a.s=='open'?'open':a.s=='done'?(a.au?'done in its own screen':'done'):a.s=='moved'?'moved to Monday':'skipped')))});b.append(e('h3','ap-h3','This week'),u)}
   else if(j.on)b.append(e('p','ap-muted','The first three are picked when someone of this company opens the counter, or on Monday.'));
   var w=last(j.p);if(w)b.append(e('p','ap-muted',w))}
  q({a:'kcw'}).then(show).catch(function(z){if(z!='auth')b.replaceChildren(e('p','ap-muted','The counter didn\u2019t load. Try again in a minute.'))});return c}
 return{mount:mount,kitchen:kitchen,lead:lead,last:last}}})();
