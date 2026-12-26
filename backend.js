// 数据层：配置好 Supabase 时用真实账号和数据库，否则用只存在于当前页面的预览数据。
{
const need=r=>{if(r.error)throw r.error;return r.data};
const COLS='id,owner,kind,title,price,orig,cat,cond,place,descr,photos,done,created_at,seller:profiles!listings_owner_fkey(name)';

function live({url,key}){
 const sb=supabase.createClient(url,key),store=sb.storage.from('photos');
 const me=async s=>{if(!s)return null;const[p,a]=await Promise.all([sb.from('profiles').select('name').eq('id',s.user.id).maybeSingle(),sb.rpc('is_admin')]);return{id:s.user.id,name:p.data?.name||s.user.email,admin:!!a.data}};
 return{
  me:async()=>me(need(await sb.auth.getSession()).session),
  signUp:async(name,email,password)=>{const d=need(await sb.auth.signUp({email,password,options:{data:{name}}}));return d.session?me(d.session):{confirm:true}},
  signIn:async(email,password)=>me(need(await sb.auth.signInWithPassword({email,password})).session),
  signOut:async()=>{need(await sb.auth.signOut({scope:'local'}))},
  onOut:f=>sb.auth.onAuthStateChange(e=>e==='SIGNED_OUT'&&f()),
  // 未登录时数据库拒绝返回联系方式，所以分两种读法
  list:async u=>need(await sb.from('listings').select(COLS+(u?',contact':'')).order('created_at',{ascending:false}).limit(1000)),
  add:async v=>{need(await sb.from('listings').insert(v))},
  edit:async(id,v)=>{if(!need(await sb.from('listings').update(v).eq('id',id).select('id')).length)throw Error('gone')},
  remove:async i=>{if(!need(await sb.from('listings').delete().eq('id',i.id).select('id')).length)throw Error('gone');if(i.photos.length)await store.remove(i.photos)},
  favs:async()=>need(await sb.from('favorites').select('listing')).map(x=>x.listing),
  fav:async(id,on)=>{need(on?await sb.from('favorites').insert({listing:id}):await sb.from('favorites').delete().eq('listing',id))},
  upload:async(blob,u)=>need(await store.upload(`${u.id}/${crypto.randomUUID()}.jpg`,blob,{contentType:'image/jpeg'})).path,
  drop:async p=>{await store.remove(p)},
  photo:p=>store.getPublicUrl(p).data.publicUrl,
  report:async(id,reason)=>{need(await sb.from('reports').insert({listing:id,reason}))},
  reports:async()=>need(await sb.from('reports').select('listing,reporter,reason,created_at').order('created_at')),
  closeReports:async id=>{need(await sb.from('reports').delete().eq('listing',id))}
 }}

function demo(){
 const S=[
 ['bike','sell','城市通勤自行车，刚换新胎',380,1200,'运动','轻微使用痕迹','地铁站面交','骑了两年，上个月换了前后胎，刹车正常。车架右侧有一道浅划痕。'],
 ['lamp','sell','台灯，三档调光',65,169,'家具','几乎全新','可邮寄','搬家用不上了，灯泡一起送。'],
 ['','want','求购儿童自行车，适合 6 岁',200,null,'母婴',null,'同城，可上门取','16 寸左右，带辅助轮更好。颜色不限，刹车要正常。'],
 ['camera','sell','胶片相机，带镜头和背带',860,null,'数码','轻微使用痕迹','当面验机','快门和测光都正常，镜头无霉。附一卷过期胶卷。'],
 ['chair','sell','实木餐椅，两把一起出',240,699,'家具','明显使用痕迹','上门自提','椅面有使用痕迹，结构很稳。标价是两把的总价。'],
 ['phones','sell','头戴式降噪耳机',520,1499,'数码','几乎全新','可邮寄','买了半年，盒子和充电线都在。'],
 ['','want','求购考研数学教材',null,null,'书籍',null,'可邮寄','有笔记也可以，最好是近两年的版本。'],
 ['books','sell','小说和设计类书，一共四本',45,186,'书籍','轻微使用痕迹','可邮寄','不拆卖，其中一本有铅笔划线。'],
 ['guitar','sell','民谣吉他，适合新手',300,780,'乐器','轻微使用痕迹','同城面交','去年换过琴弦，送琴包和变调夹。'],
 ['cooker','sell','电饭煲，3 升',90,259,'家电','轻微使用痕迹','上门自提','功能正常，内胆涂层完好。']];
 let u=null,n=0;const F=new Set,ago=h=>new Date(Date.now()-h*36e5).toISOString();
 let L=S.map((r,k)=>({id:'sample-'+k,owner:'sample',art:r[0],kind:r[1],title:r[2],price:r[3],orig:r[4],cat:r[5],cond:r[6],place:r[7],descr:r[8],contact:'示例用户，无真实联系方式',photos:[],done:k===9,created_at:ago(k*20+1),seller:{name:'示例用户'}}));
 const find=id=>{const i=L.find(x=>x.id===id);if(!i)throw Error('gone');return i};
 return{demo:true,me:async()=>u,signUp:async name=>u={id:'me',name},signIn:async email=>u={id:'me',name:email.split('@')[0]},signOut:async()=>{u=null;F.clear()},onOut(){},
  list:async v=>L.map(({contact,...i})=>v?{...i,contact}:i),
  add:async v=>{L.unshift({...v,id:'new-'+ ++n,owner:u.id,seller:{name:u.name},done:false,created_at:ago(0)})},
  edit:async(id,v)=>{Object.assign(find(id),v)},remove:async i=>{find(i.id);L=L.filter(x=>x.id!==i.id)},
  favs:async()=>[...F],fav:async(id,on)=>{on?F.add(id):F.delete(id)},
  upload:async b=>URL.createObjectURL(b),drop:async p=>p.forEach(x=>URL.revokeObjectURL(x)),photo:p=>p,
  report:async()=>{},reports:async()=>[],closeReports:async()=>{}}}

window.openBackend=async()=>{const c=window.SITE||{};if(!c.url||!c.key)return demo();
 await new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/supabase-2.120.0.js';s.onload=ok;s.onerror=()=>no(Error('load'));document.head.append(s)});
 return live(c)};
}
