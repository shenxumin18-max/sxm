// 用内存数据模拟线上存储，检查主要流程
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const S=JSON.parse(fs.readFileSync(path.join(__dirname,'samples.json')));
const out=process.argv[2]||'/tmp';
const seed=Object.fromEntries(S.map((r,n)=>['listings/sample-'+r[0],{art:r[0],title:r[1],price:r[2],orig:r[3],cat:r[4],cond:r[5],place:r[6],desc:r[7],contact:'示例卖家，无真实联系方式',sample:true,sold:n===7,photos:[],by:'sample',at:new Date(Date.UTC(2026,11,26-n)).toISOString()}]));
(async()=>{const b=await chromium.launch();
for(const [name,w,h,scheme] of [['desktop',1280,860,'light'],['phone',360,740,'light'],['dark',720,860,'dark']]){
 const c=await b.newContext({viewport:{width:w,height:h},colorScheme:scheme}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('http://x.test/**',r=>r.request().url().includes('_blob')?r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><rect width="9" height="9" fill="teal"/></svg>'}):r.fulfill({contentType:'text/html',body:fs.readFileSync(path.join(__dirname,'../index.html'))}));
 await p.addInitScript(seed=>{const D=new Map(Object.entries(seed)),L=[];const col=k=>[...D].filter(([x])=>x.startsWith(k+'/')&&!x.slice(k.length+1).includes('/')).map(([x,v])=>({id:x.split('/').pop(),exists:true,data:()=>v}));const fire=()=>L.forEach(([k,f])=>f({docs:col(k),metadata:{fromCache:false}}));
 const db={doc:k=>({set:async v=>{D.set(k,v);fire()},update:async v=>{if(!D.has(k))throw{code:'invalid_argument'};D.set(k,{...D.get(k),...v});fire()},delete:async()=>{D.delete(k);fire()}}),collection:k=>({onSnapshot:f=>{L.push([k,f]);setTimeout(fire)}})};
 window.claude={use:async n=>({db,user:{id:async()=>'me'},assets:{upload:async()=>({id:'pic'+Math.random().toString(36).slice(2)}),delete:async()=>{}}})[n]??null}},seed);
 await p.goto('http://x.test/');await p.waitForSelector('.card');await p.waitForTimeout(600);
 const wide=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 assert(await wide()<=0,name+' overflow');await p.screenshot({path:`${out}/${name}.png`});
 assert.equal(await p.locator('.card').count(),8);
 await p.fill('#q','吉他');assert.equal(await p.locator('.card').count(),1);await p.fill('#q','');
 await p.click('[data-cat="数码"]');assert.equal(await p.locator('.card').count(),2);await p.click('[data-cat=""]');
 await p.selectOption('#sort','lo');assert.match(await p.locator('.tag').first().innerText(),/45/);
 await p.click('[data-fav="sample-bike"]');await p.click('[data-tab=fav]');assert.equal(await p.locator('.card').count(),1);await p.click('[data-tab=all]');
 await p.click('[data-id="sample-bike"]');await p.waitForSelector('#item[open]');await p.screenshot({path:`${out}/${name}-item.png`});await p.keyboard.press('Escape');
 await p.click('#sell');await p.click('#save');assert(await p.locator('#pe').isVisible());
 await p.setInputFiles('#file',{name:'a.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64')});await p.waitForSelector('.sh');
 await p.fill('#title','<b>测试</b>商品');await p.fill('#price','12.5');await p.fill('#place','同城');await p.fill('#contact','wx_test');await p.screenshot({path:`${out}/${name}-post.png`});await p.click('#save');
 await p.waitForSelector('#post:not([open])',{state:'attached'});assert.equal(await p.locator('.card').count(),9);
 await p.click('[data-tab=mine]');assert.equal(await p.locator('.t').innerText(),'<b>测试</b>商品');
 await p.click('.open');await p.click('[data-edit]');assert.equal(await p.inputValue('#price'),'12.5');await p.fill('#price','10');await p.click('#save');await p.waitForFunction(()=>document.querySelector('.tag').textContent==='¥10');
 await p.click('.open');await p.click('[data-sold]');await p.waitForSelector('.card.sold');await p.click('[data-del]');await p.click('#yes');await p.waitForSelector('.card',{state:'detached'});assert(!await p.locator('#item').evaluate(x=>x.open));
 await p.click('[data-tab=all]');await p.click('#clear');await p.click('#yes');await p.waitForSelector('#empty h2');assert.match(await p.innerText('#empty'),/空着/);
 assert(await wide()<=0);assert.deepEqual(errs,[]);console.log(name,'ok');await c.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
