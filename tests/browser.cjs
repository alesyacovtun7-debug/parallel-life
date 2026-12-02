/* Run with Playwright available and CHROME_PATH set to a Chromium browser. */
'use strict';
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const S=require('../story');
const file=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const KEY='guru.parallel-life.v1';
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true});
 const errors=[];
 try{
 for(const [country,width,profile,picks] of [
   ['jp',1440,0,['jp','second','flat','photographer','walk','dish-0','music','match','together','solution-1','join','city','event']],
   ['it',768,2,['it','second','house','crew','transit','dish-5','hike','social','later','solution-2','another','stay','business']],
   ['br',360,5,['br','second','own','developer','remote','own','game','explore','accept','solution-0','keep','trip','own']]]){
   const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'}),p=await ctx.newPage();
   p.setDefaultTimeout(5000);p.on('pageerror',err=>errors.push(err.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   const sel=(act,id)=>p.locator('[data-act="'+act+'"]'+(id===undefined?'':'[data-id="'+id+'"]'));
   const click=async(act,id)=>sel(act,id).filter({visible:true}).last().click();
   const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
   const screen=async(label)=>{if(process.env.CAPTURE_SCREENS)await p.screenshot({path:path.join(os.tmpdir(),'pl-'+country+'-'+label+'.png'),fullPage:true});};
   const layout=async(label)=>{
     await p.locator('main img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow '+label+' '+width);
     assert.equal(await p.locator('html').getAttribute('lang'),'en');
     assert.doesNotMatch(await p.locator('body').innerText(),/[А-Яа-яЁё]/);
   };
   await p.goto(file);await layout('home');await click('all');
   assert.equal(await p.locator('.country-card').count(),16);
   await click('destination',country);await p.locator('#name').fill(country==='br'?'Alex & Lee':'Alex');await click('avatar',String(profile));await click('palette','1');await layout('editor');await screen('editor');await click('start');
   await click('help');assert.ok(await p.locator('dialog').isVisible());await p.keyboard.press('Escape');
   await click('sound');assert.equal((await read()).sound,true);await click('sound');
   assert.match(await p.locator('.stem').innerText(),/If I could choose/);
   await click('mode','1');assert.equal(await p.locator('.stem').count(),0);await click('hint');await click('example');assert.equal(await p.locator('blockquote').count(),1);await click('mode','0');assert.equal(await p.locator('blockquote').count(),0);
   await p.locator('#search').fill('zzzz');assert.ok(await p.locator('#no-results').isVisible());await p.locator('#search').fill('');
   for(let n=1;n<=13;n++){
     const id=picks[n-1];if(!(await sel('pick',id).isVisible()))await click('more');
     await click('pick',id);
     if(id==='own')await p.locator('#own').fill('A <small> idea & a notebook');
     if(n===13){assert.ok(await sel('confirm').isDisabled());await click('plan','advice');}
     if(n===5&&country==='it')assert.equal(await sel('pick','remote').count(),0);
     if(n===5&&id==='remote')assert.match(await p.locator('.question').innerText(),/work from home/);
     if(n===8){
       await click('pause');assert.ok(await p.getByRole('heading',{name:'Life on pause'}).isVisible());await p.reload();await click('resume');
       assert.equal(await sel('pick',id).getAttribute('aria-pressed'),'true');
     }
     await click('example');assert.ok(await p.locator('blockquote').isVisible());await click('example');
     await click('confirm');const saved=(await read()).active;assert.equal(saved.answers[S.keys[n-1]].id,id);
     if(n===9){assert.match(await p.locator('.situation').innerText(),/café|flight|website/);await screen('opportunity');}
     if(n===11){assert.match(await p.locator('.situation').innerText(),/Riley|Amira|Jules/);await screen('friends');}
     await layout('chapter '+n);
     if(n===10){const before=await p.locator('.stats').innerText();await p.reload();await click('resume');assert.equal(await p.locator('.stats').innerText(),before);assert.ok(await sel('next').isVisible());}
     await click('next');
   }
   await layout('final');await screen('final');assert.equal(await p.locator('#story-text').count(),0);
   await click('show-story');const saved=await read();assert.equal(await p.locator('#story-text').innerText(),S.story(saved.active.answers).join(' '));
   assert.equal(saved.gallery.length,1);await click('copy');if(await p.locator('dialog').isVisible())await click('close');
   await click('review');assert.equal(await p.locator('.map-item').count(),14);await click('close');await click('gallery');await click('open-card',saved.active.id);assert.ok(await p.getByRole('heading',{name:'Tell your parallel life story'}).isVisible());
   await click('replay');await click('start');assert.equal((await read()).active.draft.country.id,country);
   await click('home');await click('new');assert.ok(await p.getByRole('dialog',{name:'Start a new life?'}).isVisible());await click('close');
   /* Reopen the completed life and change housing. Other completed cards survive. */
   await p.evaluate(([key,db])=>localStorage.setItem(key,JSON.stringify(db)),[KEY,saved]);
   await p.reload();await click('resume');await click('map');await click('goto','3');
   await click('pick',picks[2]==='flat'?'house':'flat');await click('confirm');assert.ok(await p.getByRole('dialog',{name:'Change this part of your life?'}).isVisible());
   await click('close');assert.equal(Object.keys((await read()).active.answers).length,13);
   await click('confirm');await click('apply');assert.equal(Object.keys((await read()).active.answers).length,3);assert.equal((await read()).gallery.length,1);
   console.log(country+' '+width+'px: all 14 chapters, draft/pause/reload, help modes, gallery, copy, replay and dependency reset passed.');await ctx.close();
 }
 for(const unavailable of [false,true]){
   const ctx=await browser.newContext(),p=await ctx.newPage();await p.addInitScript(({key,unavailable})=>{
     if(unavailable)Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}});
     else localStorage.setItem(key,'broken JSON');
   },{key:KEY,unavailable});await p.goto(file);assert.match(await p.locator('#save-status').innerText(),unavailable?/Session only/:/could not be restored/);
   await p.locator('[data-act=new]').click();await p.locator('[data-act=start]').click();await p.locator('[data-act=pick][data-id=jp]').click();await p.locator('[data-act=confirm]').click();await p.locator('[data-act=next]').click();assert.ok(await p.getByRole('heading',{name:'Choose your city'}).isVisible());await ctx.close();
 }
 assert.deepEqual(errors,[]);console.log('Corrupt/unavailable storage fallback passed. No browser errors.');
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});

