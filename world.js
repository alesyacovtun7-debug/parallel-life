/* Each city has its own scene. Food IDs link to the illustrated menu below. */
const World = (() => {
  const dishes = [
    ["ramen",0],["sushi",1],["vegetable curry",2],["bibimbap",3],["pasta",4],["pizza",5],["vegetable soup",6],["crêpes",7],["vegetable quiche",8],["a cheese sandwich",9],["vegetable paella",10],["a pretzel",11],["fish and chips",12],["a bagel",13],["tacos",14],["an açaí bowl",15],
    ["tortilla",16],["gazpacho",17],["a vegetable kebab",18],["a jacket potato",19],["vegetable pie",20],["a veggie burger",21],["pancakes",22],["a salmon bowl",23],["pão de queijo",24],["vegetable stew",25],["avocado toast",26],["grilled fish",27],["a fruit bowl",28],["machboos",29],["lentil soup",30],["a falafel wrap",31],["pad thai",32],["green curry",33],["mango sticky rice",34],["quesadillas",35],["bunny chow",36],["gimbap",37],["noodle soup",38],["potato soup",39]
  ].map(([phrase,n]) => ({phrase,art:n<16?'food-'+n:'foodtwo-'+(n-16)}));
  const places = [
    ['jp','Japan','Asia','Tokyo','Kyoto','Busy streets and city lights','Quiet lanes and green gardens',[0,1,2],'follow a paper lantern trail','visit a hillside garden'],
    ['kr','South Korea','Asia','Seoul','Busan','A river through a busy city','Sea air and sandy beaches',[3,37,38],'browse a weekend craft market','walk along a coastal path'],
    ['it','Italy','Europe','Rome','Bologna','Sunny squares and old stone','Sheltered walks under the arches',[4,5,6],'draw buildings in a piazza','explore a hill town'],
    ['fr','France','Europe','Paris','Lyon','Cafés beside the Seine','Quiet walks by the river',[7,8,9],'sketch the view from a bridge','visit a village bakery'],
    ['es','Spain','Europe','Madrid','Valencia','Lively squares and leafy parks','Sea breezes and open spaces',[16,10,17],'visit a square with live guitar music','picnic in an orange grove'],
    ['de','Germany','Europe','Berlin','Hamburg','Street art and creative spaces','Brick warehouses and canals',[11,39,18],'follow a street art trail','take a boat ride on a lake'],
    ['uk','United Kingdom','Europe','London','Edinburgh','Riverside paths and busy streets','Stone houses and winding lanes',[12,19,20],'browse a second-hand book market','walk to a hilltop viewpoint'],
    ['us','United States','North America','New York','San Diego','Tall buildings and busy blocks','Palm trees and the Pacific coast',[13,14,21],'visit an outdoor art fair','take a train to a quiet park'],
    ['ca','Canada','North America','Toronto','Vancouver','Modern streets by the lake','Mountains above the water',[22,6,23],'walk along the waterfront','visit a forest trail'],
    ['br','Brazil','South America','São Paulo','Rio de Janeiro','Colourful walls and busy avenues','Green hills by the ocean',[24,25,15],'explore an open-air art market','visit a green hill outside town'],
    ['au','Australia','Oceania','Sydney','Melbourne','Boats in a bright harbour','Creative lanes and small cafés',[26,20,27],'find a new outdoor café','visit a quiet bay'],
    ['nz','New Zealand','Oceania','Auckland','Wellington','Green parks above the harbour','A compact city by the sea',[12,20,28],'draw boats in the harbour','walk to a lookout above the bay'],
    ['ae','United Arab Emirates','Asia','Dubai','Abu Dhabi','Tall towers and palm-lined streets','Wide walks along the water',[29,30,31],'take an evening waterfront walk','visit a desert garden'],
    ['th','Thailand','Asia','Bangkok','Chiang Mai','Busy canals and market streets','Green hills and quiet lanes',[32,33,34],'look for fruit at a market','visit a garden outside town'],
    ['mx','Mexico','North America','Mexico City','Mérida','Wide squares and busy streets','Colourful houses and shady parks',[14,35,6],'sketch a colourful town square','visit a small craft workshop'],
    ['za','South Africa','Africa','Cape Town','Johannesburg','Mountains above the coast','Public art and creative spaces',[36,25,27],'visit a neighbourhood art studio','walk a nature trail']
  ];
  const reversed=new Set(['de','ca','br','nz','th','mx']);
  const countries=places.map(([id,name,region,c1,c2,d1,d2,food,walk,trip],i)=>{
    const arts=['cities-'+i,'citytwo-'+i]; if(reversed.has(id)) arts.reverse();
    return {id,name,region,phrase:(['us','uk','ae'].includes(id)?'the ':'')+name,cities:[{name:c1,desc:d1,art:arts[0]},{name:c2,desc:d2,art:arts[1]}],food,walk,trip,art:arts[0]};
  });
  const jobs=[
    ['designer','Designer','a designer','extras-3','Turn ideas into pictures.','A small shop needs a new sign.','design the sign','The shop hangs your sign above its door.','a sketch for the sign'],
    ['developer','Software developer','a software developer','objects-4','Build useful digital tools.','A community centre needs a simple website.','build the website','Neighbours use your website to find classes.','a plan for the website'],
    ['chef','Chef','a chef','objects-5','Make food for other people.','A restaurant invites you to plan a special menu.','plan the menu','Guests come to try your new dishes.','a page for the menu'],
    ['photographer','Photographer','a photographer','objects-6','Tell stories with a camera.','A local café has space for a photo exhibition.','show my photos','Your photos go up on the café walls.','a plan for the exhibition'],
    ['trainer','Language trainer','a language trainer','extras-2','Help people practise speaking.','A library asks you to lead a language club.','lead the club','Your first group meets at the library.','a plan for the first meeting'],
    ['vet','Vet','a vet','extras-0','Care for animals.','An animal shelter invites you to run a pet care workshop.','run the workshop','Families learn how to look after their pets.','a guide for pet owners'],
    ['crew','Cabin crew member','a cabin crew member','extras-1','Welcome people on flights.','Your team offers you an extra flight.','take the extra flight','You meet a new crew on the extra flight.','a checklist for the flight'],
    ['cafe','Café owner','a café owner','objects-7','Run a neighbourhood café.','A book club wants to meet at your café.','host the book club','Readers gather around a table at your café.','a seating plan for the book club']
  ].map(([id,label,phrase,art,desc,event,action,result,plan])=>({id,label,phrase,art,desc,event,action,result,plan}));
  const homes=[
    ['apartment','City apartment','a small city apartment','objects-0','A corner of the city to yourself.','Your neighbour plays loud music at night.','your neighbour played loud music at night','my neighbour played loud music at night',[
      ['Talk politely','talk to my neighbour politely','You agree on a quiet time for music.'],['Send a message','send a friendly message','Your neighbour replies and turns the music down.'],['Ask for help','ask the building manager for help','The manager arranges a conversation.']]],
    ['flat','Shared flat','a shared flat','objects-1','Share a kitchen and some company.','Your flatmates have different ideas about cleaning.','you shared a busy kitchen','I shared a busy kitchen',[
      ['Make a plan','make a cleaning plan','Everyone picks a day to clean.'],['Cook together','invite my flatmates to cook together','You tidy up together after dinner.'],['Have a chat','ask everyone what would work','Your flatmates agree on two simple kitchen rules.']]],
    ['house','Country house','a house outside the city','objects-2','More space and a little garden.','A bus stop near your house is closed for the week.','your usual bus stop were closed','my usual bus stop were closed',[
      ['Walk a little further','walk to the next stop','You discover a quiet path to the next stop.'],['Share a ride','share a ride with a neighbour','Your neighbour offers a seat for the week.'],['Change my plans','change my travel times','You use another route later in the day.']]],
    ['own','My own idea','my dream home','objects-3','Imagine a place of your own.','A shelf at home needs a small repair.','a shelf at home needed a repair','a shelf at home needed a repair',[
      ['Try a repair','try to fix it myself','Your repaired shelf holds your favourite things.'],['Ask a neighbour','ask a neighbour for a hand','You fix the shelf together over tea.'],['Move things','find another place for my things','Your room has a new reading corner.']]]
  ].map(([id,label,phrase,art,desc,event,condition,mine,paths])=>({id,label,phrase,art,desc,event,condition,mine,paths}));
  const hobbies=[
    ['dance','Dancing','go dancing','dance practice','a dance group','objects-12'],['game','Gaming','play games','a game night','a gaming club','objects-13'],['hike','Hiking','go hiking','a walk','a walking group','objects-10'],['music','Making music','make music','music practice','a music club','objects-11'],['photo','Photography','take photos','a photo walk','a photography club','objects-6'],['sport','Sports','play sports','sports practice','a sports club','extras-13'],['art','Art','draw and paint','an art session','an art club','objects-3']
  ].map(([id,label,action,plan,club,art])=>({id,label,action,plan,club,art}));
  const looks=['Auburn waves · coral tee','Short curls · teal shirt','High puff · golden shirt','Long waves · lilac cardigan','Brushed crop · blue polo','Pixie cut · denim jacket'];
  return {countries,dishes,jobs,homes,hobbies,looks};
})();
if(typeof module!=='undefined') module.exports=World;

