'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const W=require('../world'), S=require('../story');
const root=path.join(__dirname,'..');
const cases=new Set(),assets=new Set(),roles=new Set(),homes=new Set();
let count=0;
assert.equal(W.countries.length,16);
assert.equal(new Set(W.countries.flatMap(p=>p.cities.map(c=>c.name))).size,32);
assert.equal(new Set(W.countries.flatMap(p=>p.cities.map(c=>c.art))).size,32);
for(const c of W.countries) for(let j=0;j<8;j++) for(let h=0;h<4;h++) for(let branch=0;branch<3;branch++){
  const a={};
  for(let n=1;n<=13;n++){
    const st=S.stage(n,a);
    for(const o of st.options){
      assets.add(o.art);
      assert.ok(o.model.endsWith('.'),o.model);
      assert.doesNotMatch(o.model,/undefined|\bIf [^,]* would\b|if I would|I was a|every day every day|had been born/i);
      assert.match(o.model,/\b(would|could)\b/i);
    }
    const ids={1:c.id,2:branch%2?'second':'first',3:W.homes[h].id,4:W.jobs[j].id,5:st.options.at(-1).id,6:st.options[(h+branch)%st.options.length].id,7:W.hobbies[(j+h)%7].id,8:st.options[branch%st.options.length].id,9:st.options[branch%st.options.length].id,10:'solution-'+branch,11:st.options[branch%st.options.length].id,12:st.options[branch%st.options.length].id,13:st.options[h%st.options.length].id};
    if(n===5&&['crew','vet','chef','photographer','cafe'].includes(a.career.id))assert.ok(!st.options.some(o=>o.id==='remote'));
    if(n===9)roles.add(st.situation);
    if(n===10)homes.add(st.question);
    if(n>=9&&n<=12)assert.equal(new Set(st.options.map(o=>o.result)).size,3);
    const id=ids[n],rec={id,note:id==='own'?'<my own idea>':'',plan:n===13?S.perseverance[branch][0]:''};
    assert.ok(S.validAnswer(n,a,rec),[n,id].join(':'));
    a[S.keys[n-1]]=rec;
    if(n>=9)cases.add(n+' '+id);
  }
  assert.equal(S.story(a).length,7);
  assert.ok(S.story(a)[0].includes(c.phrase));
  assert.ok(!S.story(a).join(' ').includes('<my own idea>'));
  const clone=JSON.parse(JSON.stringify(a));assert.deepEqual(S.stats(a),S.stats(clone));assert.deepEqual(S.story(a),S.story(clone));count++;
}
for(const id of assets)assert.ok(fs.existsSync(path.join(root,'assets',id+'.webp')),id);
for(let avatar=0;avatar<6;avatar++)for(let palette=0;palette<3;palette++)assert.ok(fs.existsSync(path.join(root,'assets','person-'+avatar+'-'+palette+'.webp')));
assert.equal(homes.size,4);assert.ok(roles.size>=8);
console.log(count+' complete routes; '+assets.size+' choice illustrations; 8 careers, 4 homes, all event outcomes and 18 character looks verified.');

