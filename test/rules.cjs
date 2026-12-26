// 权限测试：直接调用接口，确认绕过网页也改不了别人的内容。需要 SB_URL、SB_KEY 和本地数据库 DB。
const assert=require('assert'),{execFileSync}=require('child_process');
const {SB_URL,SB_KEY,DB}=process.env,sb=new Function(require('fs').readFileSync(__dirname+'/../vendor/supabase-2.120.0.js')+';return supabase')();
const client=()=>sb.createClient(SB_URL,SB_KEY,{auth:{persistSession:false}});
const sql=q=>execFileSync('psql',[DB,'-Atc',q]).toString().trim();
const user=async n=>{const c=client(),r=await c.auth.signUp({email:'u'+Math.random().toString(36).slice(2)+'@example.com',password:'test-pass-81',options:{data:{name:n}}});assert(!r.error,r.error?.message);c.id=r.data.user.id;return c};
const deny=(r,m)=>assert(r.error||(Array.isArray(r.data)&&!r.data.length),m);
(async()=>{
 const anon=client(),[a,b,adm]=await Promise.all(['甲','乙','管'].map(user));
 sql(`insert into public.admins values('${adm.id}')`);
 const V={kind:'sell',title:'权限测试',price:1,cat:'其他',cond:'全新',place:'同城',contact:'secret_wx'};
 const add=async(c,v)=>c.from('listings').insert({...V,...v}).select('id').single();
 const one=await add(a,{});assert(!one.error,one.error?.message);const id=one.data.id,get=()=>sql(`select title||done from public.listings where id='${id}'`);
 const pub=await anon.from('listings').select('id,title,seller:profiles!listings_owner_fkey(name)').eq('id',id);assert.equal(pub.data[0].seller.name,'甲');
 deny(await anon.from('listings').select('contact').eq('id',id),'未登录读到联系方式');deny(await anon.from('listings').select('*').eq('id',id),'未登录读到全部字段');
 deny(await anon.from('listings').select('id').eq('contact','secret_wx'),'未登录能按联系方式筛选');
 deny(await add(anon,{}),'未登录发布');deny(await add(b,{owner:a.id}),'冒充别人');deny(await add(b,{created_at:'2099-01-01'}),'伪造时间');
 deny(await b.from('listings').update({title:'改'}).eq('id',id).select('id'),'改别人的');deny(await b.from('listings').delete().eq('id',id).select('id'),'删别人的');
 deny(await a.from('listings').update({owner:b.id}).eq('id',id).select('id'),'转给别人');assert.equal(get(),'权限测试false');
 deny(await add(a,{price:-1}),'负价格');deny(await add(a,{price:null}),'出售无价格');deny(await add(a,{photos:[b.id+'/x.jpg']}),'引用别人的照片');deny(await add(a,{photos:['https://evil.test/x.jpg']}),'外部图片');
 assert(!(await add(a,{kind:'want',price:null,cond:null,photos:[a.id+'/a-1.jpg',a.id+'/b.jpg']})).error);
 const J=new Blob([new Uint8Array([255,216,255,217])],{type:'image/jpeg'}),up=(c,p,t='image/jpeg')=>c.storage.from('photos').upload(p,new Blob([J],{type:t}),{contentType:t});
 assert(!(await up(a,a.id+'/ok.jpg')).error);deny(await up(b,a.id+'/bad.jpg'),'传到别人文件夹');deny(await up(anon,'x/bad.jpg'),'未登录上传');deny(await up(a,a.id+'/x.html','text/html'),'上传网页文件');
 await b.storage.from('photos').remove([a.id+'/ok.jpg']);assert.equal(sql(`select count(*) from storage.objects where name='${a.id}/ok.jpg'`),'1');
 assert(!(await a.from('favorites').insert({listing:id})).error);deny(await b.from('favorites').select('listing').eq('listing',id),'看到别人的收藏');
 assert(!(await b.from('reports').insert({listing:id,reason:'假货'})).error);deny(await a.from('reports').select('*'),'普通用户看到举报');assert((await adm.from('reports').select('*').eq('listing',id)).data.length===1);
 deny(await b.from('admins').insert({id:b.id}),'自封管理员');deny(await b.from('admins').select('*'),'读管理员表');assert.equal((await b.rpc('is_admin')).data,false);
 deny(await adm.from('listings').update({title:'改'}).eq('id',id).select('id'),'管理员改内容');
 let n=2,r;do{r=await add(a,{});n++}while(!r.error&&n<30);assert.equal(n,21,'每日上限');assert.match(r.error.message,/daily_limit/);
 assert.equal((await adm.from('listings').delete().eq('id',id).select('id')).data.length,1);
 sql(`delete from auth.users where id in ('${a.id}','${b.id}','${adm.id}')`);console.log('rules ok');process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)});
