// Everything worth tuning lives here. Speeds are world units per second; the arena is 1760 x 640.
const WEAPONS = [
  {id:'popper', name:'Pea Popper', desc:'Fast and steady. Never the wrong choice, rarely the best one.', dmg:9, rate:9, n:1, speed:950, spread:.05, r:7, life:1.6, goo:.33, paint:20, dig:7, kick:40},
  {id:'soda', name:'Soda Sprayer', desc:'Huge damage, but only at hugging distance.', dmg:4.6, rate:12, n:3, speed:640, spread:.42, r:9, life:.36, grav:300, goo:.09, paint:30, kick:25},
  {id:'ducky', name:'Rubber Ducky', desc:'Lobbed over the claws, bounces twice, then explodes.', dmg:78, rate:1.3, n:1, speed:900, spread:0, r:15, life:3, grav:1100, bounce:2, blast:95, goo:2.2, paint:80, dig:62, kick:170},
  {id:'banana', name:'Bananarang', desc:'Passes through everything and hits again on the way back.', dmg:27, rate:1.8, n:1, speed:900, spread:0, r:17, life:1.5, ret:.5, goo:.9, paint:26, kick:70},
  {id:'bees', name:'Jar of Bees', desc:'They find the target for you, fly through it and turn back for a second bite.', dmg:6.5, pass:1, rate:3, n:2, speed:430, spread:.9, r:8, life:3.2, home:7, goo:.36, paint:14, kick:20},
  {id:'pinball', name:'Pinball Cannon', desc:'Each bounce adds 60% damage. Drag to aim and plan the angle.', dmg:44, rate:1.6, n:1, speed:1150, spread:0, r:11, life:2.4, bounce:4, bounceMul:1.6, goo:.8, paint:26, kick:120},
];
const CORES = [
  {id:'popcorn', name:'Popcorn', desc:'Hits fill the bar over the boss. When it is full: 110 bonus damage.'},
  {id:'echo', name:'Echo', desc:'Every 4th shot fires a second, stronger copy for free.'},
  {id:'turf', name:'Home Turf', desc:'Missed shots and dashes leave goo. Stand on it for +35% damage and speed.'},
  {id:'heavy', name:'Big Shot', desc:'Half as many shots, but each is bigger and hits 2.4 times as hard.'},
  {id:'trick', name:'Trickster', desc:'Shots bounce once more. Every bounce or return adds 50% damage.'},
  {id:'close', name:'Close Call', desc:'Dash through an attack to get +80% damage for 4 seconds.'},
];
const BOSSES = [
  {id:'crab', name:'Sir Pinchalot', desc:'Claws block shots from the front. The sore spot is on the back of his shell.', medals:[7000,11000,16000]},
  {id:'puff', name:'Duchess Puff', desc:'Flies, and shrugs off damage while inflated. Hit her hard when she runs out of air.', medals:[7000,11000,16000]},
  {id:'dummy', name:'Beach Ball', desc:'Does not fight back. Use it to compare setups fairly.', medals:[8000,12000,17000]},
];
const GOO = [['Pink','#ff3d9a'],['Violet','#8b45f5'],['Lime','#7ed321'],['Orange','#ff7a1a']];
const FIRING = [['Hold to fire'],['Always firing']];
const VOICES = [['Squeaky',1.7],['Normal',1],['Grumpy',.5],['Robot',-1]];
const POP_DMG = 110, WEAK = 1.7, ARMOR = .5;
