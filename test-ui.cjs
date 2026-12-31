// Minimal dependency-free UI logic smoke test. Does not validate visual rendering.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const nodes = new Map();
let stages = [], answers = [];
function node(id) {
 const n = {textContent:'',hidden:true,disabled:false,style:{},value:'0',clientWidth:600,clientHeight:250,
 classList:{toggle(){},add(){}},setAttribute(){},addEventListener(){},
 getContext(type){return type==='webgl'?null:{setTransform(){},clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillText(){},arc(){},fill(){}}}};
 Object.defineProperty(n,'innerHTML',{set(value){if(id==='stages') stages=Array.from({length:7},()=>node('stage'));if(id==='answers') answers=Array.from({length:(value.match(/<button>/g)||[]).length},()=>node('answer'));}});
 return n;
}
const get=id=>{if(!nodes.has(id))nodes.set(id,node(id));return nodes.get(id)};
const context = {console,devicePixelRatio:1,matchMedia:()=>({matches:false}),document:{getElementById:get,querySelectorAll:s=>s==='.stage-btn'?stages:answers},ResizeObserver:class{observe(){}},setInterval,clearInterval};
vm.createContext(context);
vm.runInContext(fs.readFileSync('app.js','utf8'),context);
assert.equal(get('stage-title').textContent,'Sporozoite entry');
stages[3].onclick();
assert.equal(get('stage-title').textContent,'The ring stage');
get('next').onclick();
assert.equal(get('stage-title').textContent,'Replication and release');
get('time').oninput({target:{value:'10'}});
assert(Number(get('fast-value').textContent)<Number(get('slow-value').textContent));
answers[1].onclick();assert.match(get('feedback').textContent,/^Correct!/);
get('quiz-next').onclick();
answers[0].onclick();get('quiz-next').onclick();answers[2].onclick();get('quiz-next').onclick();answers[3].onclick();get('quiz-next').onclick();
assert.equal(get('question').textContent,'You scored 4 / 4');
console.log('PASS: stage navigation, conceptual clearance, quiz feedback and scoring (mock DOM; no WebGL).');
