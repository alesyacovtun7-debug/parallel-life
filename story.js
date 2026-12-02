const Story = ((W) => {
  const titles=['Choose your country','Choose your city','Find your home','Choose your career','Design your routine','Pick your favourite meal','Find your hobby','Meet your people','A career opportunity','A problem at home','Friends or your own plans?','A surprise day off','Your big dream','Present your parallel life'];
  const keys=['country','city','home','career','routine','meal','hobby','friend','opportunity','problem','plans','day','dream'];
  const routes=['accept','together','later'];
  const atHome={dance:'practise a dance',game:'play a favourite game',hike:'plan my next hike',music:'play music',photo:'sort my favourite photos',sport:'try a short workout',art:'draw and paint'};
  const perseverance=[
    ['steps','Take small steps','take one small step each day'],
    ['advice','Ask for advice','ask someone for advice'],
    ['again','Try a new way','try a different way']
  ];
  const by=(list,id)=>list.find(x=>x.id===id)||list[0];
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  function context(a){
    const val=k=>a[k]?.id;
    const c=by(W.countries,val('country')), city=c.cities[val('city')==='second'?1:0];
    const home=by(W.homes,val('home')),job=by(W.jobs,val('career')),hobby=by(W.hobbies,val('hobby'));
    const friends=[
      {id:'match',label:'Meet Riley',name:'Riley',club:hobby.club,art:'avatars-4',desc:'Hosts '+hobby.club+' and welcomes new members.'},
      {id:'explore',label:'Meet Amira',name:'Amira',club:hobby.id==='hike'?'a city sketching group':'a weekend walking group',art:'avatars-3',desc:hobby.id==='hike'?'Sketches the city with friends.':'Plans short walks around the city.'},
      {id:'social',label:'Meet Jules',name:'Jules',club:hobby.id==='game'?'a music club':'a board game club',art:'avatars-5',desc:hobby.id==='game'?'Brings a guitar to group music nights.':'Teaches new players board games.'}
    ];
    return {c,city,home,job,hobby,friends,friend:by(friends,val('friend'))};
  }
  const effects=[[1,-1,0],[-1,1,0],[-1,0,1],[1,0,-1],[0,1,-1],[0,-1,1]];
  function stage(n,a,selected){
    const {c,city,home,job,hobby,friends,friend:f}=context(a);
    const option=(id,label,art,desc,model,result,delta)=>({id,label,art,desc,model,result,delta:delta||[0,0,0]});
    const make=(situation,question,hint,follow,options)=>({title:titles[n-1],situation,question,hint,follow,options});
    const clause=(condition,act)=>'If '+condition+', I would '+act+'.';
    const own=(model,result)=>option('own','My own idea','objects-3','Choose something of your own.',model,result);
    switch(n){
    case 1:return make('Your story could begin anywhere. Choose the place you want to call home.','If you could choose where you were born, which country would you choose?','If I could choose where I was born, I would…','Why would you choose it?',W.countries.map(p=>option(p.id,p.name,p.art,p.cities.map(x=>x.name).join(' / '),clause('I could choose where I was born','choose '+p.phrase),'Your next chapter begins in '+p.phrase+'.')));
    case 2:return make('Two cities in '+c.phrase+' offer different ways to live.','If you lived in '+c.phrase+', which city would you choose?','If I lived in '+c.phrase+', I would…','What would you enjoy about this city?',c.cities.map((p,i)=>option(i?'second':'first',p.name,p.art,p.desc,clause('I lived in '+c.phrase,'choose '+p.name),'You arrive in '+p.name+' and start looking for a home.')));
    case 3:return make('You have arrived in '+city.name+'. Imagine opening the door to your new place.','If you could choose your home, where would you live?','If I could choose my home, I would…','How would your home change your day?',W.homes.map((p,i)=>option(p.id,p.label,p.art,p.desc,p.id==='flat'?'If I lived in a shared flat, I would have more company.':clause('I could choose my home','live in '+p.phrase),p.id==='own'?'You unpack your things in the home you imagined.':'You unpack your things and settle into '+p.phrase+'.',effects[i])));
    case 4:return make('You have a home in '+city.name+'. Now imagine a job you would like to try.','If you could choose any job, what would you do?','If I could choose any job, I would…','What would you enjoy about this job?',W.jobs.map(p=>option(p.id,p.label,p.art,p.desc,p.id==='photographer'?'If I worked as a photographer, I would take photos of people and places.':clause('I could choose any job','work as '+p.phrase),'Your first week as '+p.phrase+' begins.')));
    case 5:{
      const remote=['designer','developer','trainer'].includes(job.id);
      const opts=[['walk','Walk to work','extras-15','walk to work','You find a favourite street on your way to work.'],['cycle','Ride a bike','objects-8','cycle to work','A bike becomes part of your daily routine.'],['transit','Take public transport','objects-9','take public transport','You learn the route to your new workplace.']];
      if(home.id==='house'){opts[0]=['walk-stop','Walk to a bus stop','extras-15','walk to the bus stop and take a bus','A morning walk connects your house to the bus route.'];}
      if(remote)opts.push(['remote','Work from home','objects-4','work from home','You set up a quiet workspace at home.']);
      const isRemote=selected==='remote';
      return make('You work as '+job.phrase+' and live in '+home.phrase+'. Imagine your usual morning.',isRemote?'If you could work from home, how would you start your day?':remote?'If you lived here, how would you start your working day?':'If you lived here, how would you get to work?',isRemote?'If I worked from home, I would…':'If I lived here, I would…','How would this routine suit you?',opts.map(([id,label,art,act,result],i)=>option(id,label,art,id==='remote'?'Set up a quiet place at home.':['Spend time outdoors.','Travel on two wheels.','Use a shared route.'][i],id==='remote'?'If I worked from home, I would start at my desk.':clause('I lived here',act),result,effects[i])));
    }
    case 6:return make('It is lunchtime in '+city.name+'. You can order a dish or imagine something different.','If you could try one of these dishes, which would you choose?','If I could try one of these dishes, I would…','Would you cook it yourself or eat out?',[...c.food.map(id=>{const d=W.dishes[id];return option('dish-'+id,cap(d.phrase.replace(/^(a|an) /,'')),d.art,'On today’s menu.',clause('I could try one of these dishes','choose '+d.phrase),'You add '+d.phrase+' to your personal menu.');}),own('If I could choose my lunch, I would make my favourite dish.','Your own dish goes on your menu.')]);
    case 7:return make('After work in '+city.name+', the evening is yours.','If you had a free evening, what would you do?','If I had a free evening, I would…','Would you do this if you only had an hour?',W.hobbies.map((p,i)=>option(p.id,p.label,p.art,'Make time for '+p.plan+'.',clause('I had a free evening',p.action),'There is space in your week for '+p.plan+'.',effects[i%6])));
    case 8:return make('You enjoy '+hobby.label.toLowerCase()+'. Three people in '+city.name+' invite you to join their groups.','If you wanted to make new friends, which group would you join?','If I wanted to make new friends, I would…','What would you do together?',friends.map(p=>option(p.id,p.label,p.art,p.desc,clause('I wanted to make new friends','join '+p.club),p.name+' welcomes you to the next meeting.',[0,1,-1])));
    case 9:{
      const acts=[job.action,'ask '+f.name+' to help me prepare','ask for more time'];
      return make(job.event+' Your friend '+f.name+' knows about the offer.','If you had this opportunity, what would you do?','If I had this opportunity, I would…','What would you do next?',routes.map((id,i)=>option(id,['Accept the offer','Ask '+f.name+' to help','Ask for more time'][i],[job.art,'extras-7','extras-6'][i],[cap(job.action)+'.','Prepare with a friend.','Plan before you decide.'][i],clause('I had this opportunity',acts[i]),[job.result,'You and '+f.name+' make '+job.plan+' together.','You get another week to think and start '+job.plan+'.'][i],[[-1,0,1],[-1,1,0],[1,0,-1]][i])));
    }
    case 10:return make(home.event+' It changes your plans in '+city.name+'.','If '+home.condition+', what would you do?','If '+home.mine+', I would…','How would this help?',home.paths.map(([label,act,result],i)=>option('solution-'+i,label,[home.art,'extras-5','extras-10'][i],['Take a first step.','Try another approach.','Look for a different solution.'][i],clause(home.mine,act),result,effects[(i+2)%6])));
    case 11:return make(f.name+' invites you out, but you have already made time for '+hobby.plan+'.','If your friend invited you out but you already had plans, what would you do?','If my friend invited me out, I would…','What would you say to '+f.name+'?',[
      option('keep','Keep my plans',hobby.art,'Keep time for your hobby.','If I didn’t want to change my plans, I would keep them.',f.name+' understands. You enjoy '+hobby.plan+' on your own.',[1,-1,0]),
      option('join','Invite '+f.name+' along','extras-7','Share your hobby this time.',clause('my friend invited me out','invite them to join me'),f.name+' joins you for '+hobby.plan+'.',[-1,1,0]),
      option('another','Suggest another day','extras-6','Make a different plan together.',clause('my friend invited me out','suggest another day'),'You keep your plans and agree to meet '+f.name+' next week.',[0,1,-1])]);
    case 12:return make('You have a free day in '+city.name+'. Your notebook has two ideas for going out, and there is always '+hobby.plan+' at home.','If you had an extra day off, how would you spend it?','I would… if I had an extra day off.','Would you spend the day alone or with someone?',[
      option('city','Explore '+city.name,city.art,cap(c.walk)+' with '+f.name+'.','I would '+c.walk+' with '+f.name+' if I had an extra day off.','You and '+f.name+' '+c.walk+' in '+city.name+'.',[-1,1,0]),
      option('trip','Take a solo trip','extras-9',cap(c.trip)+' on your own.','I would '+c.trip+' if I had an extra day off.','You '+c.trip+' and bring back a sketch.',[-1,0,1]),
      option('stay','Stay home',hobby.art,'Enjoy your favourite hobby on your own.','If I stayed home, I could '+atHome[hobby.id]+'.','You spend a quiet day at home. You '+atHome[hobby.id].replace('my ','your ')+'.',[1,-1,0])]);
    case 13:{
      const cond='I could make one dream come true';
      return make('Your work as '+job.phrase+' and your time with '+f.name+' have given you ideas for the future.','If you could make one dream come true, what would you do?','If I could make one dream come true, I would…','Why would this matter to you?',[
        option('business','Start a small business','extras-11','Use skills from your work.',clause(cond,'start a small business'),'Your first little shop opens in '+city.name+'.',[-1,0,1]),
        option('create','Create something',hobby.art,'Turn '+hobby.plan+' into a personal project.',clause(cond,'start a creative project'),'Your new project has a place in your home.',[1,-1,0]),
        option('event','Plan a community event','extras-12','Bring your neighbours together.',clause(cond,'organise a community event'),'You and '+f.name+' welcome your neighbours to an event.',[-1,1,0]),
        own(clause(cond,'follow my own dream'),'A page in your notebook is ready for your dream.')]);
    }
    default:throw Error('Unknown chapter');
    }
  }
  function chosen(n,a){return stage(n,a,a[keys[n-1]]?.id).options.find(p=>p.id===a[keys[n-1]]?.id);}
  function stats(a){return keys.reduce((stats,k,i)=>{const p=a[k]&&chosen(i+1,a);return p?stats.map((v,j)=>Math.max(0,Math.min(10,v+p.delta[j]))):stats;},[5,5,5]);}
  function story(a){
    const {c,city,home,job,hobby,friend}=context(a);
    const offer={
      designer:'a shop needed a new sign',developer:'a community centre needed a website',chef:'a restaurant asked me to plan a menu',
      photographer:'a café offered to show my photos',trainer:'a library asked me to lead a language club',vet:'a shelter invited me to run a pet care workshop',
      crew:'my team offered me an extra flight',cafe:'a book club wanted to meet at my café'
    }[job.id];
    const work=chosen(9,a).model.replace('If I had this opportunity','If '+offer);
    const social='If '+friend.name+' invited me out on a busy evening, I would '+({
      keep:'keep my plans',join:'invite them to join me for '+hobby.plan,another:'suggest another day'
    })[a.plans.id]+'.';
    return ['If I lived in '+c.phrase+', I would choose '+city.name+'.',a.home.id==='own'?'If I could design my own home, I would make it feel like mine.':'If I lived in '+home.phrase+', I would make it feel like home.',
      'If I were '+job.phrase+', I could use my skills in '+city.name+'.',work,
      'I would '+hobby.action+' if I had a free evening.',social,chosen(13,a).model];
  }
  function validAnswer(n,a,rec){
    return rec&&typeof rec==='object'&&typeof rec.id==='string'&&stage(n,a,rec.id).options.some(o=>o.id===rec.id)&&
      (n!==13||perseverance.some(([id])=>id===rec.plan));
  }
  return {keys,titles,context,stage,chosen,stats,story,validAnswer,perseverance};
})(typeof World==='undefined'?require('./world.js'):World);
if(typeof module!=='undefined') module.exports=Story;

