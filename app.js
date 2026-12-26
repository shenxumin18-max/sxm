{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CATS=['数码','家具','家电','书籍','运动','乐器','服饰','母婴','其他'],CONDS=['全新','几乎全新','轻微使用痕迹','明显使用痕迹'],F=['title','price','orig','cat','cond','place','descr','contact'];
// 预览用的示例插图：[底色, 图形]
const ART={
bike:['#8fd0e8','<ellipse cx="100" cy="164" rx="82" ry="7" fill="#5ba7c4"/><g fill="none" stroke="#25303a" stroke-width="7"><circle cx="52" cy="128" r="33"/><circle cx="148" cy="128" r="33"/></g><g fill="none" stroke="#fff" stroke-width="1.5"><path d="M52 98v60M22 128h60M148 98v60M118 128h60"/></g><path d="M52 128 80 80h54L98 128H52M80 80l18 48M134 80l14 48M134 80l-6-22" fill="none" stroke="#e0383b" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><path d="M76 72 80 80M62 68h30M128 58h-14M128 58q18-4 20 10" fill="none" stroke="#25303a" stroke-width="8" stroke-linecap="round"/><circle cx="98" cy="128" r="9" fill="#25303a"/>'],
lamp:['#f5b83d','<path d="M62 62 20 200h140L132 62z" fill="#ffe08a"/><ellipse cx="98" cy="172" rx="46" ry="9" fill="#d08f1c"/><path d="M98 168V60" stroke="#6b3b1d" stroke-width="8"/><path d="M58 168q40-22 80 0z" fill="#8a4d26"/><path d="M72 24h52l24 52H48z" fill="#1f6f78"/><path d="M104 24h20l24 52h-32z" fill="#185860"/><ellipse cx="98" cy="76" rx="50" ry="6" fill="#fff5cf"/>'],
camera:['#ef8f7a','<rect x="30" y="150" width="150" height="10" rx="5" fill="#c9634f"/><path d="M72 58l10-18h38l10 18z" fill="#c9ced2"/><rect x="26" y="56" width="148" height="96" rx="10" fill="#2a2d33"/><path d="M26 56h148v20H26z" fill="#dfe3e6"/><rect x="36" y="46" width="24" height="11" rx="3" fill="#aab0b5"/><circle cx="100" cy="108" r="38" fill="#c9ced2"/><circle cx="100" cy="108" r="31" fill="#15171b"/><circle cx="100" cy="108" r="20" fill="#2d5c8c"/><circle cx="92" cy="99" r="7" fill="#bfe0f5"/><circle cx="156" cy="66" r="5" fill="#e0383b"/>'],
chair:['#a9c8a0','<ellipse cx="104" cy="178" rx="64" ry="7" fill="#7da574"/><path d="M62 118 52 176M142 118l10 58M80 118l-4 48M126 118l4 48" stroke="#7c4a22" stroke-width="8" stroke-linecap="round"/><path d="M60 24q42-12 84 0l-6 84H66z" fill="#d9793b"/><path d="M118 20q14 1 26 4l-6 84h-20z" fill="#b95f28"/><path d="M50 104h104l6 20H44z" fill="#f09a5c"/><path d="M44 124h116v7H44z" fill="#a85523"/>'],
phones:['#b9a5e0','<path d="M44 118V98a56 56 0 0 1 112 0v20" fill="none" stroke="#2b2540" stroke-width="13"/><path d="M52 86a50 50 0 0 1 96 0" fill="none" stroke="#6a5c92" stroke-width="5"/><rect x="28" y="98" width="38" height="62" rx="17" fill="#fff"/><rect x="134" y="98" width="38" height="62" rx="17" fill="#e4dcf5"/><rect x="54" y="102" width="16" height="54" rx="8" fill="#2b2540"/><rect x="130" y="102" width="16" height="54" rx="8" fill="#2b2540"/><ellipse cx="100" cy="176" rx="74" ry="6" fill="#947dc4"/>'],
books:['#7fc4bd','<rect x="20" y="166" width="160" height="8" rx="4" fill="#569f98"/><rect x="34" y="138" width="130" height="28" rx="3" fill="#d8423f"/><path d="M150 142h14v20h-14z" fill="#fff3dc"/><rect x="42" y="112" width="116" height="26" rx="3" fill="#f5c037"/><path d="M42 116h12v18H42z" fill="#fff3dc"/><rect x="30" y="84" width="124" height="28" rx="3" fill="#27477a"/><path d="M142 88h12v20h-12z" fill="#fff3dc"/><path d="M50 98h60M66 125h64M52 152h62" stroke="#fff" stroke-width="4"/><path d="M58 80 74 34l70 24-10 28z" fill="#f28b5b"/><path d="M74 34l70 24-3 8-70-24z" fill="#fff3dc"/>'],
guitar:['#f2a65a','<g transform="rotate(28 100 100)"><rect x="93" y="2" width="14" height="96" fill="#4a2a17"/><rect x="88" y="-8" width="24" height="24" rx="4" fill="#2f190d"/><path d="M100 84c28 0 34 14 30 28-3 10 14 18 12 42-2 22-20 32-42 32s-40-10-42-32c-2-24 15-32 12-42-4-14 2-28 30-28z" fill="#b5482a"/><path d="M100 90c22 0 27 11 24 22-3 12 13 20 11 41-2 18-17 26-35 26z" fill="#cf6038"/><circle cx="100" cy="124" r="15" fill="#2f190d"/><rect x="84" y="156" width="32" height="7" rx="2" fill="#2f190d"/><path d="M96 12v146M100 12v146M104 12v146" stroke="#f8e7c6" stroke-width="1"/></g>'],
cooker:['#f4c6cd','<ellipse cx="100" cy="170" rx="70" ry="7" fill="#d9979f"/><path d="M32 82h136v56q0 28-28 28H60q-28 0-28-28z" fill="#fff"/><path d="M138 82h30v56q0 28-28 28h-14q12-10 12-28z" fill="#e2e5ea"/><path d="M36 82q4-42 64-42t64 42z" fill="#dfe3e8"/><rect x="28" y="78" width="144" height="9" rx="4" fill="#9aa2ac"/><rect x="84" y="30" width="32" height="13" rx="6" fill="#3a3f47"/><rect x="70" y="104" width="60" height="38" rx="6" fill="#3a3f47"/><path d="M80 116h26" stroke="#ff9b5e" stroke-width="5"/><circle cx="118" cy="129" r="5" fill="#e0383b"/>']};
const none='<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M60 78h80l10 74H50z" fill="none" stroke="#a5857d" stroke-width="6"/><path d="M80 90V68a20 20 0 0 1 40 0v22" fill="none" stroke="#a5857d" stroke-width="6"/></svg>';
const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S3 14.5 3 8.6A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 1.6C21 14.5 12 20 12 20z"/></svg>';
let api,me=null,items=[],favs=new Set,reps=[],ready=false,failed='',tab='all',cat='',kind='sell',edit=null,shots=[],fresh=[],busy=0,cur=null,mode='in',after=null;
const LS=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch{return null}};
const toast=m=>{$('toast').textContent=m;$('toast').hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').hidden=true,2800)};
const money=n=>'¥'+Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2});
const cost=i=>i.price==null?'预算面议':i.kind==='want'?money(i.price)+' 以内':+i.price===0?'免费送':money(i.price);
const mine=i=>me&&i.owner===me.id;
const img=(p,t)=>`<img src="${E(api.photo(p))}" alt="${E(t)}" loading="lazy">`;
const pics=i=>i.photos.length?i.photos.map(p=>img(p,i.title)):[i.kind==='want'?`<b>求购<br>${E(i.title.replace(/^求购/,''))}</b>`:ART[i.art]?`<svg viewBox="0 0 200 200" aria-hidden="true" style="background:${ART[i.art][0]}">${ART[i.art][1]}</svg>`:none];
const doneWord=i=>i.kind==='want'?'已买到':'已售出';
const why=e=>{const c=e?.code||'',m=e?.message||'';
 return c==='invalid_credentials'?'邮箱或密码不对。':c==='user_already_exists'||c==='email_exists'?'这个邮箱已经注册过，请直接登录。':c==='weak_password'?'密码太简单，请换一个更长的。':c==='email_address_invalid'||c==='validation_failed'?'邮箱格式不对。':c==='email_not_confirmed'?'请先点击邮件里的确认链接，再来登录。':/rate_limit/.test(c)?'操作太频繁，请过一会儿再试。':/daily_limit/.test(m)?'每人每天最多发布 20 条，请明天再来。':c==='23505'?'你已经举报过这条信息。':m==='gone'?'这条信息已经不存在，或你没有权限修改。':c==='42501'||/JWT/.test(m)?'登录已过期，请重新登录。':'没有成功，请检查网络后再试。'};
async function run(f,ok){try{await f();if(ok)toast(ok);return true}catch(e){console.error(e);toast(why(e));return false}}
async function load(){
 try{const[l,f,r]=await Promise.all([api.list(me),me?api.favs():[],me?.admin?api.reports():[]]);items=l;favs=new Set(f);reps=r;ready=true;failed=''}
 catch(e){console.error(e);failed='读取失败，请检查网络。'}
 draw();route()}
function draw(){
 const T={all:['全部',()=>1],sell:['出售',i=>i.kind==='sell'],want:['求购',i=>i.kind==='want'],...(me?{fav:['收藏',i=>favs.has(i.id)],mine:['我发布的',mine]}:{}),...(me?.admin?{rep:['被举报',i=>reps.some(r=>r.listing===i.id)]}:{})};
 if(!T[tab])tab='all';
 $('tabs').innerHTML=Object.entries(T).map(([k,[l,f]])=>`<button data-tab="${k}" aria-pressed="${tab===k}">${l} ${items.filter(f).length}</button>`).join('');
 $('cats').innerHTML=['',...CATS].map(c=>`<button data-cat="${c}" aria-pressed="${cat===c}">${c||'所有分类'}</button>`).join('');
 $('who').className=me?'who':'who out';$('who').innerHTML=me?`<span>${E(me.name)}</span><button class="lk" data-out>退出</button>`:'<button class="lk" data-in>登录 / 注册</button>';
 const q=$('q').value.trim().toLowerCase().split(/\s+/).filter(Boolean),s=$('sort').value;
 const l=items.filter(i=>T[tab][1](i)&&(!cat||i.cat===cat)&&!($('hide').checked&&i.done)&&q.every(w=>[i.title,i.descr,i.place,i.cat].join(' ').toLowerCase().includes(w)));
 const pv=(i,d)=>i.price==null?d:+i.price;
 l.sort((a,b)=>a.done-b.done||(s==='lo'?pv(a,1e12)-pv(b,1e12):s==='hi'?pv(b,-1)-pv(a,-1):0)||Date.parse(b.created_at)-Date.parse(a.created_at));
 $('count').textContent=failed||(ready?`共 ${l.length} 条，${l.filter(i=>!i.done).length} 条进行中`:'正在读取…');$('again').hidden=!failed;
 $('grid').innerHTML=l.map(i=>`<article class="card ${i.done?'sold':''} ${i.kind==='want'&&!i.photos.length?'want':''}"><button class="open" data-id="${E(i.id)}"><span class="pic">${pics(i)[0]}${i.done?`<span class="st">${doneWord(i)}</span>`:''}</span><span class="tag ${i.kind==='want'?'w0':''}">${cost(i)}</span><span class="t">${E(i.title)}</span><span class="m">${E([i.kind==='want'?'求购':i.cond,i.place].join('，'))}</span></button><button class="fav" data-fav="${E(i.id)}" aria-pressed="${favs.has(i.id)}" aria-label="收藏 ${E(i.title)}">${heart}</button></article>`).join('');
 const e=$('empty');e.hidden=!ready||l.length>0;
 if(!e.hidden)e.innerHTML=!items.length?'<h2>集市还空着</h2><p>发布第一条信息，它就会出现在这里。</p><button class="pri" data-new>发布信息</button>':tab==='fav'&&!favs.size?'<h2>还没有收藏</h2><p>点图片右上角的心形，就能在这里找到它。</p>':tab==='mine'&&!items.some(mine)?'<h2>你还没有发布信息</h2><p>发布后可以在这里修改、标记完成或删除。</p><button class="pri" data-new>发布信息</button>':'<h2>没有找到</h2><p>换个关键词，或放宽筛选条件。</p><button data-reset>清除筛选</button>';
}
function detail(){
 const i=items.find(x=>x.id===cur);if(!i){if($('item').open)$('item').close();return}
 const p=pics(i),own=mine(i),w=i.kind==='want',rs=reps.filter(r=>r.listing===i.id),day=new Date(i.created_at).toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'});
 $('body').innerHTML=`<div class="hd" style="margin-bottom:14px"><span class="m">${w?'求购':'出售'}，${E(i.cat)}</span><button data-x>关闭</button></div><div class="two"><div class="${w&&!i.photos.length?'want':''}"><div class="gal" tabindex="0" aria-label="照片">${p.map(x=>`<span class="pic">${x}</span>`).join('')}</div>${p.length>1?`<p class="h">共 ${p.length} 张，左右滑动查看</p>`:''}</div><div><h2 style="margin:12px 0 0;font-size:24px;line-height:1.35;overflow-wrap:anywhere">${E(i.title)}</h2><p class="big">${cost(i)}${!w&&i.orig?`<s>原价 ${money(i.orig)}</s>`:''}</p><p class="d">${E(i.descr||'没有填写描述。')}</p><dl>${w?'':`<dt>成色</dt><dd>${E(i.cond)}</dd>`}<dt>交易地点</dt><dd>${E(i.place)}</dd><dt>发布人</dt><dd>${E(i.seller?.name)}</dd><dt>发布时间</dt><dd>${day}</dd></dl>${i.done?`<div class="con"><b>${doneWord(i)}</b></div>`:me?`<div class="con"><span>${w?'联系买家':'联系卖家'}<br><b>${E(i.contact)}</b></span><button class="pri" data-copy>复制</button></div>`:'<div class="con"><span>登录后可以看到联系方式</span><button class="pri" data-in>登录 / 注册</button></div>'}${rs.length?`<div class="con" style="margin-top:12px"><span>举报原因<br>${rs.map(r=>`<b>${E(r.reason)}</b>`).join('<br>')}</span><button data-ok>忽略举报</button></div>`:''}<div class="act"><button data-fav="${E(i.id)}">${favs.has(i.id)?'取消收藏':'收藏'}</button>${own?`<button data-edit>修改</button><button data-done>${i.done?'重新上架':w?'标记已买到':'标记已售'}</button>`:'<button data-rep>举报</button>'}${own||me?.admin?'<button data-del>删除</button>':''}</div></div></div>`;
}
function route(){const m=location.hash.match(/^#item-([\w-]+)$/);if(m){cur=m[1];if(ready&&!$('post').open&&!$('auth').open){if(items.some(i=>i.id===cur)){detail();if(!$('item').open)$('item').showModal()}else{toast('这条信息已经不存在。');location.hash='browse'}}}else{cur=null;if($('item').open)$('item').close()}}
function confirmBox(t,y,f,ask){$('at').textContent=t;$('yes').textContent=y;$('rl').hidden=!ask;$('reason').value='';$('yes').onclick=()=>{const r=$('reason').value.trim();if(ask&&!r)return $('reason').focus();$('ask').close();f(r)};$('ask').showModal()}
const show=(i,m)=>{$(i).textContent=m;$(i).hidden=!m};
function authUI(){const up=mode==='up';$('aut').textContent=$('ago').textContent=up?'注册':'登录';$('nl').hidden=$('pwh').hidden=!up;$('aswap').textContent=up?'已有账号，去登录':'没有账号，去注册';$('password').autocomplete=up?'new-password':'current-password';show('ae','')}
function login(why='',then=null){mode='in';after=then;$('awhy').textContent=why;authUI();$('auth').showModal()}
const needMe=(why,f)=>me?f():login(why,f);
function kindUI(){const w=kind==='want';document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind));document.querySelectorAll('[data-s]').forEach(e=>e.hidden=w);$('prl').textContent=w?'预算（元，选填）':'售价（元）';$('price').placeholder=w?'不填表示面议':'填 0 表示免费送';$('title').placeholder=w?'例如：求购儿童自行车':'例如：九成新台灯，三档调光';$('descr').placeholder=w?'想要什么型号、成色，有什么要求':'买了多久、有没有瑕疵、配件是否齐全'}
function shotsUI(){$('shots').innerHTML=shots.map((p,n)=>`<span class="sh">${img(p,'照片 '+(n+1))}<button type="button" data-rm="${n}" aria-label="移除照片 ${n+1}">×</button></span>`).join('')+(shots.length+busy<4?`<label class="add">${busy?'上传中…':'添加<br>照片'}<input type="file" id="file" accept="image/*" multiple></label>`:'')+(busy&&shots.length+busy>=4?'<span class="h">上传中…</span>':'');$('save').disabled=busy>0}
function openPost(i){edit=i||null;$('pt').textContent=i?'修改信息':'发布信息';$('save').textContent=i?'保存修改':'发布';kind=i?i.kind:tab==='want'?'want':'sell';
 const o=i||{cat:CATS[0],contact:LS('contact')||''};F.forEach(k=>$(k).value=o[k]??'');$('cond').value=o.cond||CONDS[1];shots=[...(i?.photos||[])];fresh=[];show('pe','');kindUI();shotsUI();$('post').showModal()}
async function shrink(f){const u=URL.createObjectURL(f);try{const m=new Image;m.src=u;await m.decode();const k=Math.min(1,1400/Math.max(m.width,m.height)),c=document.createElement('canvas');c.width=Math.max(1,m.width*k);c.height=Math.max(1,m.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(m,0,0,c.width,c.height);return await new Promise((r,j)=>c.toBlob(b=>b?r(b):j(Error()),'image/jpeg',.82))}finally{URL.revokeObjectURL(u)}}
const toggleFav=id=>needMe('登录后才能收藏。',async()=>{const on=!favs.has(id),set=v=>{v?favs.add(id):favs.delete(id);draw();if($('item').open)detail()};set(on);if(!await run(()=>api.fav(id,on)))set(!on)});
const act=async(f,ok)=>{if(await run(f,ok))await load()};
$('cat').innerHTML=CATS.map(c=>`<option>${c}</option>`).join('');$('cond').innerHTML=CONDS.map(c=>`<option>${c}</option>`).join('');
$('sort').value=LS('sort')||'new';if(!$('sort').value)$('sort').value='new';
$('sort').onchange=()=>{LS('sort',$('sort').value);draw()};$('hide').onchange=draw;$('q').oninput=draw;$('sf').onsubmit=e=>{e.preventDefault();$('q').blur()};
$('sell').onclick=()=>api&&needMe('登录后才能发布。',()=>openPost());$('again').onclick=()=>api?load():boot();
$('aswap').onclick=()=>{mode=mode==='up'?'in':'up';authUI()};
$('auth').addEventListener('close',()=>{$('password').value='';route()});
$('item').addEventListener('close',()=>{if(location.hash.startsWith('#item-')&&!$('auth').open)location.hash='browse'});
// 关闭发布窗口时，清掉已上传但没有用到的照片
$('post').addEventListener('close',()=>{const d=fresh.filter(p=>!shots.includes(p)||!$('post').saved);$('post').saved=false;fresh=[];if(d.length)api.drop(d).catch(()=>{});route()});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b){if(e.target.id==='item')e.target.close();return}
 const d=b.dataset,i=items.find(x=>x.id===cur);
 if('x' in d)b.closest('dialog').close();
 else if(d.tab){tab=d.tab;draw();$('tabs').querySelector(`[data-tab=${tab}]`).focus()}
 else if('cat' in d){cat=d.cat;const s=$('cats').scrollLeft;draw();$('cats').scrollLeft=s;$('cats').querySelector(`[data-cat="${cat}"]`).focus({preventScroll:true})}
 else if('new' in d)$('sell').click();
 else if('in' in d){if(api)login()}
 else if('out' in d){if(await run(()=>api.signOut(),'已退出')){me=null;await load()}}
 else if('reset' in d){$('q').value='';cat='';tab='all';$('hide').checked=false;draw()}
 else if(d.fav)toggleFav(d.fav);
 else if(d.id)location.hash='item-'+d.id;
 else if(d.kind){kind=d.kind;kindUI()}
 else if('rm' in d){shots.splice(+d.rm,1);shotsUI()}
 else if(!i)return;
 else if('copy' in d){try{await navigator.clipboard.writeText(i.contact);toast('已复制联系方式')}catch{toast('复制失败，请手动选中复制。')}}
 else if('edit' in d){openPost(i);$('item').close()}
 else if('done' in d)act(()=>api.edit(i.id,{done:!i.done}),i.done?'已重新上架':'已标记完成');
 else if('ok' in d)act(()=>api.closeReports(i.id),'已忽略');
 else if('rep' in d)needMe('登录后才能举报。',()=>confirmBox('举报这条信息','提交',r=>run(()=>api.report(i.id,r),'已收到举报'),true));
 else if('del' in d)confirmBox(`删除“${i.title}”？删除后无法恢复。`,'删除',()=>act(()=>api.remove(i),'已删除'));
});
$('af').onsubmit=async e=>{e.preventDefault();if($('ago').disabled)return;const n=$('name').value.trim(),m=$('email').value.trim(),p=$('password').value,up=mode==='up';
 const bad=up&&!n?['name','请填写昵称。']:!/^\S+@\S+\.\S+$/.test(m)?['email','请填写正确的邮箱。']:up&&p.length<8?['password','密码至少 8 位。']:!p?['password','请填写密码。']:null;
 if(bad){show('ae',bad[1]);$(bad[0]).focus();return}
 $('ago').disabled=true;show('ae','');
 try{const r=up?await api.signUp(n,m,p):await api.signIn(m,p);if(r.confirm){mode='in';authUI();show('ae','注册成功。请到邮箱点击确认链接，再回来登录。');return}
  me=r;const f=after;after=null;await load();$('auth').close();toast((up?'注册成功，':'')+'欢迎，'+me.name);f?.()}
 catch(x){console.error(x);show('ae',why(x))}finally{$('ago').disabled=false}};
$('shots').addEventListener('change',async e=>{
 const fs=[...e.target.files].slice(0,4-shots.length-busy);show('pe','');busy+=fs.length;shotsUI();
 for(const f of fs){try{const p=await api.upload(await shrink(f),me);if($('post').open){shots.push(p);fresh.push(p)}else api.drop([p]).catch(()=>{})}catch(x){console.error(x);show('pe',`“${f.name}”没有上传成功，请换一张 JPG 或 PNG 图片。`)}busy--;shotsUI()}});
$('pf').onsubmit=async e=>{
 e.preventDefault();if(busy||$('save').disabled)return;const w=kind==='want',v={kind},num=s=>s===''?null:/^\d{1,8}(\.\d{1,2})?$/.test(s)?+s:NaN;F.forEach(k=>v[k]=$(k).value.trim());
 v.price=num(v.price);v.orig=w?null:num(v.orig);if(w)v.cond=null;
 const bad=!v.title?['title','请填写标题。']:Number.isNaN(v.price)||(!w&&v.price===null)?['price',(w?'预算':'售价')+'请填数字，例如 120。']:Number.isNaN(v.orig)?['orig','原价请填数字，或留空。']:!v.place?['place','请填写交易地点。']:!v.contact?['contact','请填写联系方式，对方才能找到你。']:null;
 if(bad){show('pe',bad[1]);$(bad[0]).focus();return}
 $('save').disabled=true;show('pe','');v.photos=[...shots];
 try{const old=edit;if(old)await api.edit(old.id,v);else await api.add(v);LS('contact',v.contact);
  const gone=(old?.photos||[]).filter(p=>!shots.includes(p));if(gone.length)api.drop(gone).catch(()=>{});
  $('post').saved=true;if(!old){tab='all';cat='';$('q').value=''}$('post').close();await load();toast(old?'已保存修改':'发布成功')}
 catch(x){console.error(x);show('pe',why(x))}finally{$('save').disabled=false}};
addEventListener('hashchange',route);
async function boot(){failed='';draw();try{api=await openBackend();$('demo').hidden=!api.demo;api.onOut(()=>{if(me){me=null;load()}});me=await api.me().catch(()=>null)}catch(e){console.error(e);failed='网站加载失败，请检查网络。';return draw()}await load()}
boot();
}
