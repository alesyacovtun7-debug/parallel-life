'use strict';
const $=s=>document.querySelector(s);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const glyphs={
 play:'<path d="m8 5 11 7-11 7z"/>',cards:'<rect x="7" y="6" width="13" height="15" rx="2"/><path d="M4 16V4a1 1 0 0 1 1-1h11"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.3 1.8c-1.2.9-1.9 1.4-1.9 3M12 17h.01"/>',sound:'<path d="M4 9h4l5-4v14l-5-4H4zM16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/>',mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/>',map:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zm6-2v15m6-12v15"/>',pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2"/>',globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',book:'<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1zm0 0v14"/>',chat:'<path d="M20 14a3 3 0 0 1-3 3H9l-5 4v-5a3 3 0 0 1-2-3V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3z"/><path d="M7 9h8m-8 4h5"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',prev:'<path d="m14 6-6 6 6 6"/>',next:'<path d="m9 6 6 6-6 6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m4 12 5 5L20 6"/>',pause:'<path d="M8 5v14m8-14v14"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',layers:'<path d="m2 8 10-5 10 5-10 5zm1 5 9 5 9-5M4 17l8 4 8-4"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/>',save:'<path d="M3 5h15l3 3v12H3zM7 5v6h9V5m-9 15v-6h10v6"/>',home:'<path d="m2 11 10-8 10 8M5 10v11h14V10m-9 11v-7h4v7"/>',spark:'<path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h1"/>',flag:'<path d="M4 21V4c6-4 9 4 16 0v10c-7 4-10-4-16 0"/>',leaf:'<path d="M4 18C1 7 12 4 21 3c-1 9-3 16-12 16m-5 2L17 8"/>'};
const ico=(k,size=19)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+glyphs[k]+'</svg>';
const btn=(action,body,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-act="'+action+'" '+attrs+'>'+body+'</button>';
const art=(id,alt,attrs='')=>'<img src="assets/'+esc(id)+'.webp" alt="'+esc(alt)+'" '+attrs+'>';
const main=$('#main'), dlg=$('#dialog');
const KEY='guru.parallel-life.v1';
let message='',memoryOnly=false;
const fresh=()=>({version:1,active:null,gallery:[],guided:true,sound:false});
function normalize(l){
  if(!l||typeof l!=='object'||!l.profile||typeof l.id!=='string')throw Error('Invalid life');
  const p=l.profile;
  const profile={name:String(p.name||'Alex').slice(0,30),avatar:Number.isInteger(p.avatar)&&p.avatar>=0&&p.avatar<6?p.avatar:0,palette:[0,1,2].includes(p.palette)?p.palette:0};
  const answers={};
  for(let i=0;i<13;i++){
    const k=Story.keys[i],rec=l.answers?.[k];if(!rec)break;
    if(!Story.validAnswer(i+1,answers,rec))throw Error('Invalid choice');
    answers[k]={id:rec.id,note:String(rec.note||'').slice(0,100),plan:i===12?rec.plan:''};
  }
  const max=Object.keys(answers).length+1,step=Math.min(Math.max(1,Number(l.step)||1),max);
  const draft={};
  for(const [k,v] of Object.entries(l.draft||{})){
    const n=Story.keys.indexOf(k)+1;
    if(n>0&&n<=max&&v&&Story.stage(n,answers,v.id).options.some(o=>o.id===v.id))draft[k]={id:v.id,note:String(v.note||'').slice(0,100),plan:Story.perseverance.some(([id])=>id===v.plan)?v.plan:''};
  }
  return {id:l.id,profile,answers,draft,step:Math.floor(step),paused:!!l.paused};
}
function load(){
  const o=fresh();let raw;try{raw=localStorage.getItem(KEY);}catch{memoryOnly=true;return o;}
  if(!raw)return o;
  try{const x=JSON.parse(raw);if(x.version!==1)throw Error();o.sound=x.sound===true;o.guided=x.guided!==false;
    for(const card of Array.isArray(x.gallery)?x.gallery:[]){try{const life=normalize(card);if(Object.keys(life.answers).length===13)o.gallery.push(life);}catch{message='Some saved cards could not be restored.';}}
    if(x.active)o.active=normalize(x.active);
  }catch{message='A saved life could not be restored. You can start a new one.';}return o;
}
const db=load();
let page='home',setup=null,archive=null,coverPage=0,allWorlds=false,search='',extra=false,example=false,hint=false,showStory=false,lastDialogFocus=null;
const displayOrder=['jp','it','br','fr','kr','es','de','uk','us','ca','au','nz','ae','th','mx','za'].map(id=>World.countries.find(c=>c.id===id));
function status(){const el=$('#save-status');el.innerHTML=(memoryOnly?'Session only · Browser storage unavailable':message||'Saved on this device')+' '+ico(memoryOnly?'clock':'save',14);}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));memoryOnly=false;}catch{memoryOnly=true;}status();}
function say(text){$('#announcement').textContent=text;}
function navigate(to){page=to;render();window.scrollTo(0,0);main.focus({preventScroll:true});}
function resetTools(){extra=false;search='';example=false;hint=false;showStory=false;}
function header(){
 const live=page==='game',play=page!=='gallery'&&page!=='archive';
 const nav=(act,label,icon,on)=>btn(act,ico(icon,17)+'<span>'+label+'</span>','nav '+(on?'current':''),'aria-label="'+label+'" '+(on?'aria-current="page"':''));
 $('#header').innerHTML='<div class="topbar"><button class="brand" data-act="home" aria-label="GURU Parallel Life home"><img class="guru-logo" src="assets/guru-logo.png" alt="GURU"><i></i><span>Parallel Life</span></button><nav aria-label="Main navigation">'+nav('home','Play','play',play)+nav('gallery','Life Cards','cards',!play)+nav('help','How to play','help',false)+'</nav><div class="top-tools">'+(live?btn('map',ico('map')+'<span>Map</span>','tool','aria-label="Map"')+btn('pause',ico('pause')+'<span>Pause</span>','tool','aria-label="Pause"'):'')+btn('sound',ico(db.sound?'sound':'mute')+'<span>Sound '+(db.sound?'on':'off')+'</span>','tool sound','aria-label="Sound '+(db.sound?'on':'off')+'" aria-pressed="'+db.sound+'"')+'</div></div>';
}
const heading=(icon,t)=>'<span class="eyebrow">'+ico(icon,15)+esc(t)+'</span>';
function countryCard(c){return btn('destination','<div class="country-pic">'+art(c.art,c.cities[0].desc+' in '+c.cities[0].name)+'<span class="region">'+esc(c.region)+'</span></div><div class="country-info"><div><h3>'+esc(c.name)+'</h3><span>'+ico('pin',14)+c.cities.map(x=>esc(x.name)).join(' · ')+'</span></div><i>'+ico('next',16)+'</i></div>','country-card','data-id="'+c.id+'"');}
function homeScreen(){
 const ls=db.active,cs=allWorlds?displayOrder:displayOrder.slice(coverPage*4,coverPage*4+4);
 return '<section class="hero"><img class="hero-art" src="assets/cover.webp" alt="Three friends overlooking a sunny seaside town"><div class="hero-shade"></div><div class="hero-copy"><div class="hero-tag">'+ico('layers',16)+' SECOND CONDITIONAL SIMULATOR</div><h1>Parallel <em>Life</em></h1><p>Imagine a different life. Choose where you live,<br class="wide"> who you become, and tell your story in English.</p><div class="actions">'+btn(ls?'resume':'new',ico('play',18)+(ls?'Continue my life':'Start a new life')+ico('arrow',18),'primary sun')+(ls?btn('new','Start a new life','glass'):btn('help','How to play','glass'))+'</div></div><div class="hero-meta"><span>'+ico('globe',16)+'16 countries</span><i></i><span>'+ico('book',16)+'14 chapters</span><i></i><span>'+ico('chat',16)+'A2–B1 English</span></div></section><section class="destinations"><div class="section-head"><div>'+heading('compass','WORLD MAP')+'<h2>Explore the destinations</h2></div><div class="browse">'+btn('all',allWorlds?'Show fewer':'View all 16','text-btn')+(allWorlds?'':btn('prev-world',ico('prev',16),'circle','aria-label="Previous destinations"')+btn('next-world',ico('next',16),'circle','aria-label="Next destinations"'))+'</div></div><div class="countries">'+cs.map(countryCard).join('')+'</div></section>';
}
const person=p=>'person-'+p.avatar+'-'+p.palette;
function editor(){
 const p=setup.profile;return '<section class="editor layout"><div class="portrait-board"><div class="preview-top">'+heading('spark','CHARACTER STUDIO')+'</div>'+art(person(p),World.looks[p.avatar],'class="editor-person"')+'<div class="nameplate"><small>YOUR CHARACTER</small><strong id="preview-name">'+esc(p.name||'Alex')+'</strong></div></div><div class="panel editor-form">'+heading('layers','BEFORE YOUR STORY')+'<h1>Create your character</h1><p>Choose a look for your parallel life.</p><label for="name">Character name</label><input id="name" maxlength="30" autocomplete="off" placeholder="Alex" value="'+esc(p.name)+'"><h3>Choose a look</h3><div class="look-grid">'+World.looks.map((v,i)=>btn('avatar',art('avatars-'+i,v)+(i===p.avatar?'<b>✓</b>':''),'look '+(i===p.avatar?'selected':''),'data-id="'+i+'" aria-label="'+esc(v)+'" aria-pressed="'+(i===p.avatar)+'"')).join('')+'</div><p class="look-label">'+esc(World.looks[p.avatar].split(' · ')[0])+' · '+esc(World.looks[p.avatar].split(' · ')[1])+' outfit</p><h3>Clothing palette</h3><div class="pills">'+['Original','Lagoon','Orchid'].map((v,i)=>btn('palette',(i===p.palette?ico('check',14):'')+v,'pill '+(i===p.palette?'selected':''),'aria-pressed="'+(i===p.palette)+'" data-id="'+i+'"')).join('')+'</div>'+btn('start','Begin my story '+ico('arrow'),'primary')+'</div></section>';
}
function read(l){const k=Story.keys[l.step-1];return l.draft[k]||l.answers[k]||{id:'',note:'',plan:''};}
const isSame=(a,b)=>a&&b&&a.id===b.id&&(a.note||'')===(b.note||'')&&(a.plan||'')===(b.plan||'');
const chosenArt=(n,a)=>a[Story.keys[n-1]]?Story.chosen(n,a):null;
function scene(l){
 const a=l.answers,x=Story.context(a),s=Story.stats(a),p=l.profile;
 const city=a.city?x.city.art:a.country?x.c.art:'neighbourhood';
 const propSteps=[3,4,7,9,10,11,12,13].filter(n=>a[Story.keys[n-1]]);
 const props=propSteps.slice(-2).map(n=>{const o=chosenArt(n,a);return '<span title="'+esc(o.result)+'">'+art(o.art,o.label)+'<b>'+esc(o.label)+'</b></span>';}).join('');
 return '<aside class="world-panel"><div class="scene">'+art(city,a.city?x.city.desc:'Your imagined world','class="scenery"')+'<div class="scene-wash"></div><span class="location">'+ico('pin',15)+esc(a.city?x.city.name+' · '+x.c.name:a.country?x.c.name:'Your parallel world')+'</span>'+art(person(p),p.name+' in their chosen outfit','class="scene-person"')+(a.home?'<div class="home-view">'+art(x.home.art,x.home.label+' in '+x.city.name)+'<span>'+ico('home',11)+' My home</span></div>':'')+'<div class="scene-name">'+esc(p.name)+'</div><div class="scene-props">'+props+'</div></div><div class="life-panel"><h3>'+ico('layers')+' My life</h3><div class="life-details">'+[[3,'Home'],[4,'Career'],[7,'Hobby'],[8,'Friend']].map(([n,k])=>{const o=chosenArt(n,a);return '<div class="life-item">'+(o?art(o.art,o.label):'')+'<div><small>'+k+'</small><b>'+esc(o?(n===8?x.friend.name:o.id==='own'?(a[Story.keys[n-1]].note||'My own idea'):o.label) :'To discover')+'</b></div></div>';}).join('')+'</div><div class="stats">'+['Energy','Social','Adventure'].map((v,i)=>'<div><small>'+v+' <b>'+s[i]+'/10</b></small><div class="meter"><i style="width:'+s[i]*10+'%"></i></div></div>').join('')+'</div></div></aside>';
}
function modeControls(){return '<div class="switch" aria-label="Speaking support">'+['Guided','Challenge'].map((v,i)=>btn('mode',v,db.guided===!i?'on':'','data-id="'+i+'" aria-pressed="'+(db.guided===!i)+'"')).join('')+'</div>';}
function game(){
 const l=db.active,n=l.step;if(n===14)return finalCard(l,false);
 const a=l.answers,r=read(l),st=Story.stage(n,a,r.id),o=st.options.find(o=>o.id===r.id),done=isSame(r,a[Story.keys[n-1]]);
 const options=st.options.map((p,i)=>{
 const hidden=(n===4||n===7)&&i>=4&&!extra&&p.id!==r.id;
 return btn('pick','<div class="opt-image">'+art(p.art,p.label)+(n===3?'<span class="city-inset">'+art(Story.context(a).city.art,Story.context(a).city.name)+'</span>':'')+'</div><div class="opt-copy"><strong>'+esc(p.label)+'</strong><span>'+esc(p.desc)+'</span></div>'+(r.id===p.id?'<b class="tick">'+ico('check',13)+'</b>':''),'option '+(r.id===p.id?'selected':''),'data-id="'+p.id+'" data-filter="'+esc((p.label+' '+p.desc).toLowerCase())+'" aria-pressed="'+(r.id===p.id)+'" '+(hidden?'hidden':''));
 }).join('');
 const choose='<div class="chapter-label">'+heading('book','CHAPTER '+String(n).padStart(2,'0')+' / 14')+modeControls()+'</div><h1>'+esc(st.title)+'</h1><p class="situation">'+esc(st.situation)+'</p><h2 class="question">'+esc(st.question)+'</h2>'+(n===1?'<label class="search">'+ico('search',17)+'<input id="search" value="'+esc(search)+'" type="search" placeholder="Search countries or cities" aria-label="Search countries or cities"></label>':'')+'<div class="option-grid '+(n===1?'country-options':'')+'">'+options+'</div>'+(n===1?'<p id="no-results" hidden>No destinations match your search.</p>':'')+([4,7].includes(n)?btn('more',extra?'Show fewer options':'More options '+ico('next',14),'text-btn more'):'')+(r.id==='own'?'<label class="own">Your idea <small>(optional)</small><input id="own" maxlength="100" placeholder="Add a short note" value="'+esc(r.note)+'"></label>':'');
 const persistence=n===13&&o?'<div class="persevere"><b>If it were difficult at first, how would you keep going?</b><div class="pills">'+Story.perseverance.map(([id,label])=>btn('plan',(r.plan===id?ico('check',14):'')+label,'pill '+(r.plan===id?'selected':''),'data-id="'+id+'" aria-pressed="'+(r.plan===id)+'"')).join('')+'</div></div>':'';
 const speak='<section class="speak"><div class="speak-head"><h3>'+ico('chat')+' Speak your choice</h3>'+btn('rule','Quick rule','text-btn')+'</div>'+(db.guided||hint?'<p class="stem">'+esc(st.hint)+'</p>':btn('hint','Show a sentence starter','text-btn'))+'<p>Say your idea aloud. '+esc(st.follow)+'</p>'+btn('example',example?'Hide example':'Show example','text-btn')+(example?'<blockquote>'+esc((o||st.options[0]).model)+'</blockquote>':'')+'</section>';
 const result=done?'<section class="outcome" role="status">'+heading('spark','WHAT HAPPENS NEXT')+'<p>'+esc(o.result)+'</p>'+btn('next','Continue '+ico('arrow'),'primary')+'</section>':btn('confirm','Confirm choice '+ico('check',17),'primary confirm',(!o||(n===13&&!r.plan))?'disabled':'');
 return '<div class="game-top">'+btn('back',ico('prev',15)+' Back','text-btn')+'<div class="progress" aria-label="Chapter '+n+' of 14">'+Story.titles.map((_,i)=>'<i class="'+(i+1<=n?'filled':'')+'"></i>').join('')+'</div>'+btn('map',ico('map',16)+' Chapter map','text-btn')+'</div><div class="game-layout">'+scene(l)+'<section class="panel play-panel">'+choose+persistence+speak+result+'</section></div>';
}
function ideas(l){return Story.keys.flatMap((k,i)=>l.answers[k]?.id==='own'&&l.answers[k].note?[Story.titles[i]+' — '+l.answers[k].note]:[]);}
function narrative(l){return Story.story(l.answers).join(' ');}
function archiveLife(l){const i=db.gallery.findIndex(v=>v.id===l.id),copy=JSON.parse(JSON.stringify(l));if(i<0)db.gallery.unshift(copy);else db.gallery[i]=copy;save();}
function finalCard(l,archived){
 const a=l.answers,x=Story.context(a);return '<div class="game-top">'+btn(archived?'gallery':'map',ico('prev',15)+(archived?' Life Cards':' Chapter map'),'text-btn')+heading('flag','CHAPTER 14 / 14')+'</div><div class="game-layout">'+scene(l)+'<section class="panel final-panel">'+heading('cards','YOUR LIFE CARD')+'<h1>'+esc(l.profile.name)+' in '+esc(x.city.name)+'</h1><h3>Tell your parallel life story</h3><p>Speak for 45–90 seconds. Use 5–7 conditional sentences to bring your choices together.</p><div class="prompts">'+['Where would you live?','What would you do?','Who would you spend time with?','What would you change?','Would you choose this life? Why?'].map(t=>'<span>'+t+'</span>').join('')+'</div><h3>Moments from your life</h3><div class="moments">'+[9,10,11,12,13].map(n=>{const o=Story.chosen(n,a);return '<div>'+art(o.art,o.label)+'<div><small>'+esc(Story.titles[n-1])+'</small><p>'+esc(o.result)+'</p></div></div>';}).join('')+'</div><p><strong>If it were difficult at first,</strong> I would '+Story.perseverance.find(([id])=>id===a.dream.plan)[2]+'.</p>'+ideas(l).map(t=>'<p><b>Your idea</b> · '+esc(t)+'</p>').join('')+btn('show-story',showStory?'Hide my story':'Show my story', 'primary')+(showStory?'<blockquote id="story-text">'+esc(narrative(l))+'</blockquote>'+btn('copy',ico('copy',15)+' Copy my story','pill'):'')+'<div class="final-actions">'+btn('review','Review my choices','text-btn')+btn('replay','Replay this country','pill')+btn('another','Try another country','pill')+'</div></section></div>';
}
function gallery(){
 return '<section class="gallery">'+heading('cards','YOUR COLLECTION')+'<h1>Life Cards</h1>'+(db.gallery.length?'<div class="countries">'+db.gallery.map(l=>{const x=Story.context(l.answers);return btn('open-card','<div class="card-photo">'+art(x.city.art,x.city.name)+art(person(l.profile),l.profile.name,'class="card-avatar"')+'</div><div class="country-info"><div><h3>'+esc(l.profile.name)+'</h3><span>'+ico('pin',14)+esc(x.city.name+' · '+x.c.name)+'</span></div>'+ico('next')+'</div>','country-card','data-id="'+esc(l.id)+'"');}).join('')+'</div>':'<div class="empty">'+art('objects-15','A globe and a suitcase')+'<div><h2>Your first life is waiting</h2><p>Finish a story to keep your character, choices and memories here.</p>'+btn(db.active?'resume':'new',db.active?'Continue my life':'Start a new life','primary')+'</div></div>')+'</section>';
}
function render(){
 header();
 main.innerHTML=page==='home'?homeScreen():page==='editor'?editor():page==='game'?game():page==='gallery'?gallery():page==='archive'?finalCard(archive,true):'<section class="pause-screen"><div>'+heading('leaf','ON A BREAK')+'<h1>Life on pause</h1><p>Your choices are waiting right where you left them.</p>'+btn('resume',ico('play')+' Resume','primary')+'</div></section>';
 if($('#search'))filter();status();
}
function filter(){let count=0;document.querySelectorAll('.country-options .option').forEach(el=>{el.hidden=!el.dataset.filter.includes(search.trim().toLowerCase());if(!el.hidden)count++;});$('#no-results').hidden=count>0;}
function modal(title,content){
 if(!dlg.open)lastDialogFocus=document.activeElement;
 dlg.innerHTML='<div class="dialog-top"><h2>'+esc(title)+'</h2>'+btn('close',ico('close'),'circle','aria-label="Close dialog"')+'</div>'+content;
 dlg.setAttribute('aria-label',title);if(!dlg.open)dlg.showModal();dlg.querySelector('button').focus();
}
function close(){if(dlg.open)dlg.close();}
dlg.addEventListener('close',()=>{if(lastDialogFocus?.isConnected)lastDialogFocus.focus({preventScroll:true});lastDialogFocus=null;});
function ping(){if(!db.sound)return;try{const ctx=new (window.AudioContext||window.webkitAudioContext)(),osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.setValueAtTime(590,ctx.currentTime);osc.frequency.exponentialRampToValueAtTime(790,ctx.currentTime+.12);gain.gain.setValueAtTime(.035,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.22);osc.connect(gain);gain.connect(ctx.destination);osc.onended=()=>ctx.close();osc.start();osc.stop(ctx.currentTime+.23);}catch{/* Silent play is always available. */}}
function draft(id){
 const l=db.active,k=Story.keys[l.step-1],prev=read(l);
 l.draft[k]=prev.id===id?{...prev}:{id,note:'',plan:''};return l.draft[k];
}
function confirmChoice(){
 const l=db.active,n=l.step,k=Story.keys[n-1],r=read(l);
 if(!Story.validAnswer(n,l.answers,r))return;
 if(!isSame(l.answers[k],r)){for(const key of Story.keys.slice(n)){delete l.answers[key];delete l.draft[key];}}
 l.answers[k]={...r};delete l.draft[k];close();save();ping();render();document.querySelector('.outcome')?.scrollIntoView({block:'nearest'});document.querySelector('[data-act="next"]')?.focus({preventScroll:true});
}
function startEditor(id='',base=null){
 setup={country:id,profile:base?{...base}:{name:'',avatar:0,palette:0}};close();navigate('editor');
}
function requestStart(id='',base=null){
 if(db.active&&!db.gallery.some(card=>card.id===db.active.id&&JSON.stringify(card.answers)===JSON.stringify(db.active.answers))){setup={country:id,profile:base||{name:'',avatar:0,palette:0}};modal('Start a new life?','<p>Starting a new story will replace your unfinished life. Your completed Life Cards stay in your gallery.</p><div class="actions">'+btn('close','Keep playing','pill')+btn('replace','Create character','primary')+'</div>');}
 else startEditor(id,base);
}
function changeStep(n){db.active.step=n;db.active.paused=false;resetTools();if(n===14)archiveLife(db.active);save();close();navigate('game');}
function mapModal(review=false){
 const l=page==='archive'?archive:db.active;
 const max=Object.keys(l.answers).length+1;
 modal(review?'Review my choices':'Chapter map','<div class="map-list">'+Story.titles.map((t,i)=>{
 const n=i+1,o=chosenArt(n,l.answers),subtitle=o?(o.id==='own'&&l.answers[Story.keys[i]].note?l.answers[Story.keys[i]].note:o.label):n===14&&max===14?'Life Card':n===max?'Current chapter':'Ahead';
 return btn('goto','<b>'+String(n).padStart(2,'0')+'</b><span>'+esc(t)+'<small>'+esc(subtitle)+'</small></span>'+(o?ico('check',15):ico('next',15)),'map-item','data-id="'+n+'" '+(n>max||page==='archive'?'disabled':''));
 }).join('')+'</div>');
}
function rerenderFocus(selector){const scroll=$('.country-options')?.scrollTop||0;render();if($('.country-options'))$('.country-options').scrollTop=scroll;document.querySelector(selector)?.focus({preventScroll:true});}
document.addEventListener('input',e=>{
 if(e.target.id==='name'){setup.profile.name=e.target.value;$('#preview-name').textContent=e.target.value||'Alex';}
 if(e.target.id==='search'){search=e.target.value;filter();}
 if(e.target.id==='own'){const r=draft(read(db.active).id);r.note=e.target.value;save();
  if($('.outcome')){const pos=e.target.selectionStart;render();$('#own')?.focus({preventScroll:true});$('#own')?.setSelectionRange(pos,pos);}}
});
document.addEventListener('click',async e=>{
 const el=e.target.closest('button[data-act]');if(!el||el.disabled)return;
 const act=el.dataset.act,id=el.dataset.id,l=db.active;
 switch(act){
 case 'home':close();navigate('home');break;
 case 'gallery':close();navigate('gallery');break;
 case 'all':allWorlds=!allWorlds;rerenderFocus('[data-act="all"]');break;
 case 'prev-world':case 'next-world':coverPage=(coverPage+(act==='next-world'?1:3))%4;rerenderFocus('[data-act="'+act+'"]');break;
 case 'new':requestStart();break;
 case 'destination':requestStart(id);break;
 case 'replace':startEditor(setup.country,setup.profile);break;
 case 'avatar':case 'palette':setup.profile[act]=Number(id);rerenderFocus('[data-act="'+act+'"][data-id="'+id+'"]');break;
 case 'start':{
   const profile={...setup.profile,name:setup.profile.name.trim()||'Alex'};
   db.active={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),profile,answers:{},draft:{},step:1,paused:false};
   if(setup.country)db.active.draft.country={id:setup.country,note:'',plan:''};
   message='';changeStep(1);break;
 }
 case 'sound':db.sound=!db.sound;save();header();document.querySelector('[data-act="sound"]').focus();ping();break;
 case 'help':modal('How to play','<ol class="guide"><li><b>Make a character</b><p>Pick a name and a look. Choose a country to begin.</p></li><li><b>Speak your choice</b><p>Select a card. Say what you would do and why. Guided mode offers a sentence starter. Challenge mode lets you try on your own.</p></li><li><b>See what happens</b><p>Confirm your choice, read the outcome, then continue. Your decisions shape later chapters.</p></li><li><b>Tell your story</b><p>Use your Life Card to speak for 45–90 seconds. Each completed life goes into your gallery.</p></li></ol>'+btn('rule','Second Conditional rule','pill'));break;
 case 'rule':modal('Second Conditional','<p>Imagine a situation now or in the future.</p><div class="rule-box"><b>If + Past Simple, would + base verb</b></div><p>If I <strong>lived</strong> in Japan, I <strong>would choose</strong> Kyoto.</p><p>If I <strong>were</strong> a chef, I <strong>could make</strong> a new dish.</p><p>If I <strong>didn’t have</strong> a bike, I <strong>would walk</strong>.</p><p>I <strong>would go</strong> hiking if I <strong>had</strong> a free day.</p>'+btn('close','Got it','primary'));break;
 case 'close':close();break;
 case 'pause':l.paused=true;save();navigate('pause');break;
 case 'resume':if(l){l.paused=false;save();navigate('game');}break;
 case 'back':if(l.step>1)changeStep(l.step-1);else navigate('home');break;
 case 'map':mapModal();break;
 case 'review':mapModal(true);break;
 case 'goto':if(page!=='archive'&&Number(id)<=Object.keys(l.answers).length+1)changeStep(Number(id));break;
 case 'mode':db.guided=id==='0';hint=false;example=false;save();rerenderFocus('[data-act="mode"][data-id="'+id+'"]');break;
 case 'hint':hint=true;render();document.querySelector('[data-act="example"]').focus({preventScroll:true});break;
 case 'example':example=!example;rerenderFocus('[data-act="example"]');break;
 case 'more':extra=!extra;rerenderFocus('[data-act="more"]');break;
 case 'pick':draft(id);example=false;save();rerenderFocus('[data-act="pick"][data-id="'+id+'"]');break;
 case 'plan':draft(read(l).id).plan=id;save();rerenderFocus('[data-act="plan"][data-id="'+id+'"]');break;
 case 'confirm':{
   const k=Story.keys[l.step-1],later=Story.keys.slice(l.step).map((k,i)=>l.answers[k]?Story.titles[l.step+i]:null).filter(Boolean);
   if(l.answers[k]&&!isSame(read(l),l.answers[k])&&later.length)modal('Change this part of your life?','<p>These later chapters will open again so their events can follow your new choice.</p><p class="reset-list">'+later.map(esc).join(' · ')+'</p><div class="actions">'+btn('close','Go back','pill')+btn('apply','Change and reset chapters','primary')+'</div>');
   else confirmChoice();break;
 }
 case 'apply':confirmChoice();break;
 case 'next':if(l.answers[Story.keys[l.step-1]]&&isSame(read(l),l.answers[Story.keys[l.step-1]]))changeStep(l.step+1);break;
 case 'open-card':archive=db.gallery.find(card=>card.id===id);showStory=false;navigate('archive');break;
 case 'show-story':showStory=!showStory;rerenderFocus('[data-act="show-story"]');break;
 case 'copy':{const life=page==='archive'?archive:l,t=[narrative(life),...ideas(life).map(s=>'Your idea — '+s)].join('\n');
   try{await navigator.clipboard.writeText(t);el.textContent='Copied!';say('Story copied.');}catch{modal('Copy my story','<label>Select and copy your story<textarea readonly id="copy-text">'+esc(t)+'</textarea></label>');$('#copy-text').select();}break;}
 case 'replay':case 'another':{const life=page==='archive'?archive:l;requestStart(act==='replay'?life.answers.country.id:'',life.profile);break;}
 }
});
render();

