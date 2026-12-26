// 页面流程测试。不带参数：预览模式；带 SB_URL 和 SB_KEY：连本地 Supabase 测真实账号。
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert');
const root=path.join(__dirname,'..'),out=process.env.OUT,{SB_URL,SB_KEY}=process.env;
const srv=http.createServer((q,r)=>{const f=q.url.split('?')[0].slice(1)||'index.html';
 if(f==='config.js')return r.end(`window.SITE=${JSON.stringify({url:SB_URL||'',key:SB_KEY||''})}`);
 try{const b=fs.readFileSync(path.join(root,path.normalize('/'+f)));r.setHeader('content-type',f.endsWith('html')?'text/html':'text/javascript');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(0);
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64');
let last;
async function flow(b,name,w,h,scheme){
 const p=await(await b.newContext({viewport:{width:w,height:h},colorScheme:scheme})).newPage(),errs=[];last=()=>[errs,p.locator('body').innerText()];p.setDefaultTimeout(8000);
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/fonts|ERR_|status of 4/.test(m.text())&&errs.push(m.text()));
 const shot=n=>out&&p.screenshot({path:`${out}/s-${name}${n}.png`}),wide=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),title='<b>测试</b>'+name+Date.now()%1e6;
 await p.goto(`http://127.0.0.1:${srv.address().port}/`);await p.waitForFunction(()=>/共/.test(document.getElementById('count').textContent));
 assert(await wide()<=0,'横向溢出');await p.waitForTimeout(400);await shot('');
 if(!SB_URL){await p.fill('#q','吉他');assert.equal(await p.locator('.card').count(),1);await p.fill('#q','');
  await p.click('[data-tab=want]');assert.equal(await p.locator('.card').count(),2);await p.click('[data-tab=all]');
  await p.click('[data-id=sample-0]');await p.waitForSelector('#item[open]');assert.match(await p.innerText('#body'),/登录后可以看到联系方式/);await shot('-item');await p.click('#body [data-x]')}
 await p.click('#sell');assert(await p.locator('#auth').evaluate(x=>x.open),'未登录应先登录');
 await p.click('#aswap');await p.click('#ago');assert(await p.locator('#ae').isVisible());
 const mail=`${name}${Date.now()}@example.com`;
 await p.fill('#name','小测');await p.fill('#email',mail);await p.fill('#password','test-pass-81');await shot('-auth');await p.click('#ago');
 await p.waitForSelector('#post[open]');await p.click('#save');assert(await p.locator('#pe').isVisible());
 await p.setInputFiles('#file',{name:'a.png',mimeType:'image/png',buffer:png});await p.waitForSelector('.sh img');
 await p.fill('#title',title);await p.fill('#price','12.5');await p.fill('#place','同城');await p.fill('#contact','wx_test');await shot('-post');await p.click('#save');
 await p.waitForSelector('#post:not([open])',{state:'attached'});await p.click('[data-tab=mine]');
 assert.equal(await p.locator('.card .t').innerText(),title);
 await p.waitForFunction(()=>document.querySelector('.card img')?.naturalWidth>0);
 await p.click('.open');await p.click('[data-edit]');assert.equal(await p.inputValue('#price'),'12.5');await p.fill('#price','10');await p.click('#save');
 await p.waitForFunction(()=>document.querySelector('.card .tag').textContent==='¥10');
 await p.click('.card .fav');await p.click('[data-tab=fav]');assert.equal(await p.locator('.card').count(),1);
 // 求购
 await p.click('#sell');await p.click('[data-kind=want]');assert(!await p.locator('#cond').isVisible());await p.fill('#title','求购'+title);await p.fill('#place','同城');await p.click('#save');
 await p.waitForSelector('#post:not([open])',{state:'attached'});await p.click('[data-tab=mine]');await p.waitForFunction(()=>document.querySelectorAll('.card').length===2);assert.match(await p.innerText('#grid'),/预算面议/);
 // 退出、重新登录
 await p.click('[data-out]');await p.waitForSelector('[data-in]');
 if(SB_URL){await p.click('[data-in]');await p.fill('#email',mail);await p.fill('#password','wrong-pass');await p.click('#ago');await p.waitForFunction(()=>/不对/.test(document.getElementById('ae').textContent));errs.length=0;
  await p.fill('#password','test-pass-81');await p.click('#ago');await p.waitForSelector('[data-out]');await p.reload();await p.waitForSelector('[data-out]');await p.click('[data-tab=mine]');
  for(let n=2;n;n--){await p.locator('.open').first().click();await p.click('[data-done]');await p.waitForSelector('.st');await p.click('[data-del]');await p.click('#yes');await p.waitForFunction(n=>document.querySelectorAll('.card').length===n,n-1)}
 }
 assert(await wide()<=0);assert.deepEqual(errs,[]);console.log(name,'ok')}
(async()=>{const b=await chromium.launch();
 await Promise.all((SB_URL?[['real',1100,800,'light']]:[['desktop',1280,860,'light'],['phone',360,740,'light'],['dark',720,860,'dark']]).map(a=>flow(b,...a)));
 await b.close();srv.close()})().catch(async e=>{console.error(e);if(last){const[x,t]=last();console.error(x,(await t).slice(0,900))}process.exit(1)});
