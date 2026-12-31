// Mocked WebXR lifecycle and render-path checks (no physical headset).
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
let draws=0,viewports=0,uniformMatrices=0, desktopRequests=0, requestMode=null;
const noop=()=>{}, nodes=new Map();
const ctx2d=new Proxy({measureText:s=>({width:s.length*13})},{get:(o,k)=>o[k]??noop});
const gl=new Proxy({
 createShader:()=>({}),createProgram:()=>({}),createBuffer:()=>({}),createTexture:()=>({}),
 getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:()=>({}),
 isProgram:()=>true,isContextLost:()=>false,makeXRCompatible:async()=>{},
 drawArrays:()=>draws++,viewport:()=>viewports++,uniformMatrix4fv:()=>uniformMatrices++
},{get:(o,k)=>o[k]??(typeof k==='string'&&k===k.toUpperCase()?1:noop)});
let stages=[],answers=[];
function node(id){
 const n={textContent:'',hidden:true,disabled:false,value:'0',clientWidth:600,clientHeight:250,style:{},
 classList:{toggle:noop,add:noop},setAttribute:noop,addEventListener:noop,getContext:t=>t==='webgl'?gl:ctx2d};
 Object.defineProperty(n,'innerHTML',{set(value){if(id==='stages')stages=Array.from({length:7},()=>node('stage'));if(id==='answers')answers=Array.from({length:(value.match(/<button>/g)||[]).length},()=>node('answer'))}});
 return n;
}
const get=id=>{if(!nodes.has(id))nodes.set(id,node(id));return nodes.get(id)};
const events={};let nextFrame;
const session={
 renderState:{},addEventListener:(type,cb)=>events[type]=cb,
 updateRenderState(o){Object.assign(this.renderState,o)},requestReferenceSpace:async type=>{assert.equal(type,'local');return {}},
 requestAnimationFrame(cb){nextFrame=cb;return 1},async end(){events.end()}
};
class Layer{constructor(s,g){assert.equal(s,session);assert.equal(g,gl);this.framebuffer={}}getViewport(view){return {x:view.eye==='left'?0:400,y:0,width:400,height:400}}}
const XR={isSessionSupported:async mode=>mode==='immersive-vr',requestSession:async mode=>{requestMode=mode;return session},addEventListener:noop};
const ctx={console,isSecureContext:true,navigator:{xr:XR},XRWebGLLayer:Layer,devicePixelRatio:1,
 matchMedia:()=>({matches:false}),document:{getElementById:get,querySelectorAll:s=>s==='.stage-btn'?stages:answers,createElement:()=>node('canvas')},
 ResizeObserver:class{observe(){}},setInterval,clearInterval,requestAnimationFrame:()=>++desktopRequests,cancelAnimationFrame:noop};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('app.js','utf8'),ctx);
(async()=>{
 await new Promise(r=>setImmediate(r));
 assert.equal(get('enter-vr').disabled,false);assert.equal(get('enter-vr').textContent,'Enter immersive VR');
 await get('enter-vr').onclick();
 assert.equal(requestMode,'immersive-vr');assert.equal(get('enter-vr').textContent,'Exit immersive VR');
 assert.ok(session.renderState.baseLayer);
 const matrix=new Float32Array(16);
 const eyes=['left','right'].map(eye=>({eye,projectionMatrix:matrix,transform:{inverse:{matrix}}}));
 nextFrame(1,{session,getViewerPose:()=>({views:eyes})});
 assert.equal(viewports,2);assert.ok(draws>=4);assert.equal(uniformMatrices,8);
 events.select();assert.equal(get('stage-title').textContent,'Inside the liver');
 events.squeeze();assert.equal(get('stage-title').textContent,'Sporozoite entry');
 nextFrame(2,{session,getViewerPose:()=>null});
 await get('enter-vr').onclick();
 assert.equal(get('enter-vr').textContent,'Enter immersive VR');assert.equal(desktopRequests,2);
 console.log('PASS: WebXR support check, session lifecycle, stereo rendering path, controller events and desktop restoration (mock XR).');
})().catch(e=>{console.error(e);process.exitCode=1});
