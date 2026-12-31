'use strict';
const $=id=>document.getElementById(id);
const stages=[
{short:'Mosquito bite',title:'Sporozoite entry',host:'HUMAN · SKIN / BLOOD',model:'Sporozoites',desc:'An infected female Anopheles mosquito introduces sporozoites during a blood meal. These slender parasite forms eventually reach the liver.',why:'The parasite begins its human infection before the major blood-stage symptoms develop.',kind:'sporo',legend:[['#65e1c4','Sporozoites']]},
{short:'Liver stage',title:'Inside the liver',host:'HUMAN · LIVER',model:'Hepatocyte with developing parasites',desc:'Sporozoites invade liver cells, multiply and form schizonts. Mature liver schizonts release merozoites into the bloodstream.',why:'Liver-stage replication prepares the way for blood-stage infection.',kind:'liver',legend:[['#b57d6d','Liver cell'],['#65e1c4','Developing parasites']]},
{short:'Blood invasion',title:'Merozoite invasion',host:'HUMAN · BLOOD',model:'Red blood cells and merozoites',desc:'Released merozoites enter red blood cells. This begins the repeated asexual blood-stage cycle.',why:'Blood-stage parasites cause the clinical manifestations of malaria.',kind:'mero',legend:[['#d14e5f','Red blood cells'],['#65e1c4','Merozoites']]},
{short:'Ring stage',title:'The ring stage',host:'HUMAN · BLOOD',model:'Ring-stage parasite in a red blood cell',desc:'A young trophozoite inside an erythrocyte often has a ring-like appearance under microscopy. It matures as the blood-stage cycle progresses.',why:'Early ring stages are particularly relevant to artemisinin partial resistance.',kind:'ring',legend:[['#d14e5f','Red blood cell'],['#65e1c4','Parasite (schematic)']]},
{short:'Schizont',title:'Replication and release',host:'HUMAN · BLOOD',model:'Developing schizont with daughter merozoites',desc:'Mature asexual parasites divide into multiple merozoites. Rupture of the infected red blood cell releases them to infect other cells.',why:'Repeated multiplication increases the blood-stage parasite population.',kind:'schiz',legend:[['#d14e5f','Red blood cell'],['#65e1c4','Daughter merozoites']]},
{short:'Gametocytes',title:'Preparing for transmission',host:'HUMAN · BLOOD',model:'Crescent-shaped gametocytes',desc:'Some blood-stage parasites differentiate into male or female gametocytes. Mature P. falciparum gametocytes have a characteristic crescent shape.',why:'Gametocytes are the forms that mosquitoes can take up during a blood meal.',kind:'gam',legend:[['#b686e2','Gametocytes'],['#d14e5f','Red blood cells']]},
{short:'Mosquito stage',title:'Back to the mosquito',host:'MOSQUITO · MIDGUT / SALIVARY GLANDS',model:'Oocyst releasing sporozoites',desc:'In a mosquito, gametocytes develop into gametes and undergo fertilization. The resulting ookinete crosses the midgut wall; an oocyst forms and produces sporozoites that reach the salivary glands.',why:'The next infectious bite can begin a new cycle.',kind:'oocyst',legend:[['#b57d6d','Oocyst'],['#65e1c4','Sporozoites']]}
];
let current=0, yaw=.3,pitch=.45,zoom=1,spin=true,objects=[];
const canvas=$('viewport');
const gl=canvas.getContext('webgl',{alpha:true,antialias:true});
let program,attrib,uni;
function shader(type,code){let s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function init(){
 const vert=shader(gl.VERTEX_SHADER,'attribute vec3 p; attribute vec3 n; uniform vec2 rot; uniform float scale; uniform float aspect; uniform bool immersive; uniform mat4 projection; uniform mat4 view; varying vec3 normal; varying vec3 pos; vec3 rotate(vec3 v){float c=cos(rot.x),s=sin(rot.x); v=vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z); c=cos(rot.y);s=sin(rot.y);return vec3(v.x,c*v.y-s*v.z,s*v.y+c*v.z);} void main(){vec3 v=rotate(p)*scale; normal=rotate(n); pos=v; float d=6.8-v.z; if(immersive){gl_Position=projection*view*vec4(v+vec3(0.,0.44,-2.8),1.);}else{gl_Position=vec4(v.x*2.5/aspect,v.y*2.5,d-1.0,d);}}');
 const frag=shader(gl.FRAGMENT_SHADER,'precision mediump float; varying vec3 normal; varying vec3 pos; uniform vec3 color; void main(){vec3 n=normalize(normal);vec3 l=normalize(vec3(-0.6,0.8,1.0));float shade=max(dot(n,l),0.0);float rim=pow(1.0-abs(n.z),2.0);float spec=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.0),24.0);gl_FragColor=vec4(color*(0.42+0.66*shade)+vec3(0.19*spec)+vec3(0.10,0.19,0.23)*rim,1.0);}');
 program=gl.createProgram();gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 attrib={p:gl.getAttribLocation(program,'p'),n:gl.getAttribLocation(program,'n')};uni={rot:gl.getUniformLocation(program,'rot'),scale:gl.getUniformLocation(program,'scale'),aspect:gl.getUniformLocation(program,'aspect'),color:gl.getUniformLocation(program,'color'),immersive:gl.getUniformLocation(program,'immersive'),projection:gl.getUniformLocation(program,'projection'),view:gl.getUniformLocation(program,'view')};gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
}
const C={red:[.78,.20,.31],pink:[.98,.39,.42],mint:[.28,.88,.73],purple:[.69,.42,.87],liver:[.52,.28,.27],gold:[.98,.71,.30]};
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function sub(a,b){return a.map((v,i)=>v-b[i])}
function norm(a){let l=Math.hypot(...a)||1;return a.map(v=>v/l)}
function surface(fn,color,m=32,n=44){if(!gl)return;let data=[];function vertex(u,v){let p=fn(u,v);let normal=norm(cross(sub(fn(u+.001,v),p),sub(fn(u,v+.001),p)));return [...p,...normal]}for(let i=0;i<m;i++)for(let j=0;j<n;j++){let a=vertex(i/m,j/n),b=vertex((i+1)/m,j/n),c=vertex((i+1)/m,(j+1)/n),d=vertex(i/m,(j+1)/n);data.push(...a,...b,...c,...a,...c,...d)}let buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);objects.push({buffer,count:data.length/6,color})}
function transform(p,center,angle=0){let c=Math.cos(angle),s=Math.sin(angle);return [p[0]*c-p[1]*s+center[0],p[0]*s+p[1]*c+center[1],p[2]+center[2]]}
function ellipsoid(center,r,color,angle=0,rbc=false){surface((u,v)=>{let a=u*Math.PI*2,b=v*Math.PI,rad=Math.sin(b);let y=Math.cos(b);if(rbc)y*=.30+.98*Math.exp(-Math.pow((rad-.76)/.32,2));return transform([r[0]*rad*Math.cos(a),r[1]*y,r[2]*rad*Math.sin(a)],center,angle)},color)}
function cell(center,s=1,a=0){ellipsoid(center,[s,.38*s,s],C.red,a,true)}
function tube(center,R,r,color,start=0,end=Math.PI*2,angle=0){surface((u,v)=>{let a=start+(end-start)*u,b=v*Math.PI*2;let rr=r*(end-start<6.2?(.14+.86*Math.max(0,Math.sin(Math.PI*u))**.45):1);return transform([(R+rr*Math.cos(b))*Math.cos(a),(R+rr*Math.cos(b))*Math.sin(a),rr*Math.sin(b)],center,angle)},color,40,18)}
function seed(){for(let o of objects)gl.deleteBuffer(o.buffer);objects=[];let kind=stages[current].kind;
 if(kind==='sporo'){for(let i=0;i<6;i++){let a=i*2.4;let x=Math.cos(a)*(0.6+i*.17),y=Math.sin(a)*(0.6+i*.17);tube([x,y,(i%3-1)*.45],.48,.065,C.mint,.2,2.7,a)}}
 if(kind==='liver'){ellipsoid([0,0,-.15],[1.75,1.28,.72],C.liver);for(let i=0;i<14;i++){let a=i*2.4,r=.2+Math.sqrt(i/14)*1.15;ellipsoid([Math.cos(a)*r,Math.sin(a)*r*.7,.63],[.19,.13,.15],C.mint,a)}}
 if(kind==='mero'){cell([-.7,.1,0],1.02,.5);cell([1.15,-.6,-.5],.78,-.4);for(let i=0;i<7;i++){let a=i*2.4;ellipsoid([Math.cos(a)*1.4,Math.sin(a)*1.25,.65+(i%2)*.35],[.16,.11,.13],C.mint,a)}}
 if(kind==='ring'){cell([0,0,0],1.65,0);tube([.12,.65,.36],.48,.09,C.mint);ellipsoid([.49,.77,.40],[.12,.12,.12],C.gold)}
 if(kind==='schiz'){cell([0,0,-.05],1.6,.05);for(let i=0;i<9;i++){let a=i*2*Math.PI/9;ellipsoid([Math.cos(a)*.69,.61+Math.sin(a)*.69,.44],[.22,.14,.16],C.mint,a)}ellipsoid([0,.6,.5],[.18,.14,.18],C.gold)}
 if(kind==='gam'){cell([-1.15,-.8,-.6],.72,.4);cell([1.25,.8,-.6],.72,-.6);tube([0,-.35,.3],1.10,.28,C.purple,.2,2.85,-.35);tube([.2,.25,-.25],.72,.17,C.mint,3.3,6.05,.15)}
 if(kind==='oocyst'){ellipsoid([-.45,-.25,-.2],[1.1,1.1,.75],C.liver);for(let i=0;i<12;i++){let a=i*2.4;let r=.35+(i%5)*.31;tube([Math.cos(a)*r+.45,Math.sin(a)*r,.65+(i%3)*.13],.36,.055,C.mint,.2,2.7,a)}}
}
function showStage(index){current=(index+stages.length)%stages.length;let s=stages[current];$('stage-index').textContent='STAGE '+String(current+1).padStart(2,'0')+' / 07';$('stage-title').textContent=s.title;$('stage-desc').textContent=s.desc;$('stage-why').textContent=s.why;$('host').textContent=s.host;$('model-name').textContent=s.model;$('legend').innerHTML=s.legend.map(([color,label])=>'<span><i class="dot" style="background:'+color+'"></i>'+label+'</span>').join('');document.querySelectorAll('.stage-btn').forEach((b,i)=>{b.classList.toggle('active',i===current);b.setAttribute('aria-current',i===current?'step':'false')});$('prev').disabled=current===0;$('next').textContent=current===stages.length-1?'Restart ↻':'Next →';yaw=.25;pitch=s.kind==='ring'||s.kind==='schiz'?-.52:.35;zoom=1;if(gl && program)seed()}
$('stages').innerHTML=stages.map((s,i)=>'<button class="stage-btn"><span>'+String(i+1).padStart(2,'0')+'</span>'+s.short+'</button>').join('');document.querySelectorAll('.stage-btn').forEach((b,i)=>b.onclick=()=>showStage(i));$('prev').onclick=()=>showStage(current-1);$('next').onclick=()=>showStage(current+1);
function resize(c){let d=Math.min(devicePixelRatio||1,2),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}}
let last=0, xrSession=null, xrPending=false, xrSpace=null, panel=null, desktopFrame=0;
function drawMeshes(){
 gl.useProgram(program);
 for(const o of objects){
  gl.bindBuffer(gl.ARRAY_BUFFER,o.buffer);
  gl.enableVertexAttribArray(attrib.p);gl.vertexAttribPointer(attrib.p,3,gl.FLOAT,false,24,0);
  gl.enableVertexAttribArray(attrib.n);gl.vertexAttribPointer(attrib.n,3,gl.FLOAT,false,24,12);
  gl.uniform3fv(uni.color,o.color);gl.drawArrays(gl.TRIANGLES,0,o.count);
 }
}
function draw(t){
 if(xrSession)return;
 resize(canvas);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 if(spin&&last)yaw+=Math.min(t-last,50)*.00032;last=t;
 gl.useProgram(program);gl.uniform1i(uni.immersive,0);
 gl.uniform2f(uni.rot,yaw,pitch);gl.uniform1f(uni.scale,zoom);gl.uniform1f(uni.aspect,canvas.width/canvas.height);
 drawMeshes();desktopFrame=requestAnimationFrame(draw);
}

function setSpin(v){spin=v;$('spin').textContent=v?'Pause rotation':'Auto rotate';$('spin').setAttribute('aria-pressed',v)}
function z(d){zoom=Math.min(1.65,Math.max(.65,zoom+d))}
$('plus').onclick=()=>z(.12);$('minus').onclick=()=>z(-.12);$('reset').onclick=()=>{yaw=.25;pitch=.35;zoom=1};$('spin').onclick=()=>setSpin(!spin);let drag=null;canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);setSpin(false)});canvas.addEventListener('pointermove',e=>{if(drag){yaw+=(e.clientX-drag[0])*.01;pitch+=(e.clientY-drag[1])*.01;drag=[e.clientX,e.clientY]}});canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('wheel',e=>{e.preventDefault();z(-e.deltaY*.001)}, {passive:false});canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();setSpin(false);yaw+=e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0;pitch+=e.key==='ArrowUp'?-.15:e.key==='ArrowDown'?.15:0}});
try{if(gl){init();showStage(0);desktopFrame=requestAnimationFrame(draw)}else{showStage(0);$('fallback').hidden=false;canvas.hidden=true}}catch(e){console.error(e);program=null;showStage(0);$('fallback').hidden=false}
if(matchMedia('(prefers-reduced-motion: reduce)').matches)setSpin(false);
const chart=$('chart'),ctx=chart.getContext('2d');let step=0,timer=null;function plot(){resize(chart);let d=chart.width/chart.clientWidth,w=chart.clientWidth,h=chart.clientHeight;ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);const L=35,R=10,T=20,B=33,cw=w-L-R,ch=h-T-B;ctx.font='10px system-ui';ctx.textAlign='right';for(let n=0;n<=100;n+=25){let y=T+(100-n)/100*ch;ctx.strokeStyle='#2d4251';ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(w-R,y);ctx.stroke();ctx.fillStyle='#97aab8';ctx.fillText(n,L-7,y+3)}ctx.textAlign='center';for(let n=0;n<=10;n+=2)ctx.fillText(n,L+n/10*cw,h-13);for(let [k,color] of [[.49,'#65e1c4'],[.23,'#f38a88']]){ctx.lineWidth=2.5;ctx.strokeStyle=color;ctx.beginPath();for(let i=0;i<=step*10;i++){let t=i/10,x=L+t/10*cw,y=T+(1-Math.exp(-k*t))*ch;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke();ctx.fillStyle=color;ctx.beginPath();ctx.arc(L+step/10*cw,T+(1-Math.exp(-k*step))*ch,4,0,Math.PI*2);ctx.fill()}$('fast-value').textContent=(100*Math.exp(-.49*step)).toFixed(1);$('slow-value').textContent=(100*Math.exp(-.23*step)).toFixed(1);$('step-value').textContent=step+' / 10'}
function stop(){clearInterval(timer);timer=null;$('run').textContent='Play simulation'}$('time').oninput=e=>{stop();step=Number(e.target.value);plot()};$('run').onclick=()=>{if(timer){stop();return}if(step===10)step=0;$('run').textContent='Pause simulation';timer=setInterval(()=>{step=Math.min(10,step+1);$('time').value=step;plot();if(step===10)stop()},450)};new ResizeObserver(plot).observe(chart);plot();
const questions=[{q:'Which form is introduced into humans by an infectious mosquito bite?',a:['Merozoite','Sporozoite','Gametocyte','Schizont'],correct:1,why:'Sporozoites are introduced during a blood meal and travel to the liver.'},{q:'Which stage causes the clinical manifestations of malaria?',a:['Blood stage','Mosquito oocyst','Mosquito salivary stage','Liver stage only'],correct:0,why:'Asexual multiplication in red blood cells is responsible for malaria symptoms.'},{q:'Which parasite forms are taken up by mosquitoes?',a:['Liver schizonts','Sporozoites','Gametocytes','Hepatocytes'],correct:2,why:'Gametocytes differentiate into sexual forms within the mosquito.'},{q:'What does artemisinin partial resistance mean?',a:['All drugs are ineffective','All parasite stages are equally resistant','Malaria is always incurable','Parasite clearance may be delayed'],correct:3,why:'Partial resistance chiefly affects early ring stages and does not necessarily mean treatment failure.'}];let qi=0,score=0,answered=false;function quiz(){answered=false;let q=questions[qi];$('quiz-count').textContent='QUESTION '+(qi+1)+' / '+questions.length;$('question').textContent=q.q;$('answers').innerHTML=q.a.map(a=>'<button>'+a+'</button>').join('');$('feedback').textContent='';$('quiz-next').disabled=true;$('quiz-next').textContent=qi===questions.length-1?'See result →':'Next question →';document.querySelectorAll('#answers button').forEach((b,i)=>b.onclick=()=>{if(answered)return;answered=true;if(i===q.correct)score++;document.querySelectorAll('#answers button').forEach((a,j)=>{a.disabled=true;if(j===q.correct)a.classList.add('correct');else if(j===i)a.classList.add('wrong')});$('feedback').textContent=(i===q.correct?'Correct! ':'Not quite. ')+q.why;$('quiz-next').disabled=false})}let finished=false;$('quiz-next').onclick=()=>{if(finished){finished=false;qi=0;score=0;quiz();return}if(qi<questions.length-1){qi++;quiz()}else{finished=true;$('quiz-count').textContent='COMPLETE';$('question').textContent='You scored '+score+' / '+questions.length;$('answers').innerHTML='';$('feedback').textContent='Revisit any stage and try again.';$('quiz-next').textContent='Retake quiz'}};quiz();

// Native WebXR: use the same procedural meshes as the desktop renderer, but
// render each eye from the runtime's tracked view and projection matrices.
const vrButton=$('enter-vr'), vrStatus=$('xr-status');
let xrAvailable=false;
function status(message){vrStatus.textContent=message}
async function checkVR(){
 vrButton.disabled=true;vrButton.textContent='VR unavailable';
 if(!gl||!program){status('WebGL is unavailable. Use the text-based atlas.');return}
 if(!globalThis.isSecureContext){status('VR requires HTTPS or localhost. The browser 3D explorer still works.');return}
 if(!globalThis.navigator?.xr||typeof gl.makeXRCompatible!=='function'||!globalThis.XRWebGLLayer){status('No WebXR runtime detected. The browser 3D explorer still works.');return}
 try{
  xrAvailable=await navigator.xr.isSessionSupported('immersive-vr');
  vrButton.disabled=!xrAvailable;vrButton.textContent=xrAvailable?'Enter immersive VR':'VR headset unavailable';
  status(xrAvailable?'On your headset: trigger to advance, grip to go back. Use the system menu to exit.':'Open this site in a WebXR-compatible headset browser to enter VR.');
 }catch(e){status('Unable to check VR support. The browser 3D explorer still works.')}
}
function wrapText(ctx,text,maxWidth){
 let lines=[],line='';
 for(const word of text.split(/\s+/)){const test=line?line+' '+word:word;if(line&&ctx.measureText(test).width>maxWidth){lines.push(line);line=word}else line=test}
 if(line)lines.push(line);return lines;
}
function createPanel(){
 const v=shader(gl.VERTEX_SHADER,'attribute vec3 position; attribute vec2 uv; uniform mat4 projection; uniform mat4 view; varying vec2 tex; void main(){tex=uv;gl_Position=projection*view*vec4(position,1.0);}');
 const f=shader(gl.FRAGMENT_SHADER,'precision mediump float; varying vec2 tex; uniform sampler2D image; void main(){gl_FragColor=texture2D(image,tex);}');
 const p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 gl.deleteShader(v);gl.deleteShader(f);
 // World-space text board, located under the specimen.
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([
  -.78,-.92,-2.65,0,1, .78,-.92,-2.65,1,1, .78,-.22,-2.65,1,0,
  -.78,-.92,-2.65,0,1, .78,-.22,-2.65,1,0, -.78,-.22,-2.65,0,0
 ]),gl.STATIC_DRAW);
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const c=document.createElement('canvas');c.width=1024;c.height=460;
 return {program:p,buffer,texture,canvas:c,stage:-1,p:gl.getAttribLocation(p,'position'),uv:gl.getAttribLocation(p,'uv'),projection:gl.getUniformLocation(p,'projection'),view:gl.getUniformLocation(p,'view'),image:gl.getUniformLocation(p,'image')};
}
function updatePanel(){
 if(panel.stage===current)return;
 panel.stage=current;const ctx=panel.canvas.getContext('2d'),s=stages[current];
 ctx.fillStyle='#101d2a';ctx.fillRect(0,0,1024,460);
 ctx.fillStyle='#65e1c4';ctx.fillRect(0,0,1024,7);ctx.font='bold 23px sans-serif';
 ctx.fillText('MALARIAVERSE  /  STAGE '+(current+1)+' OF '+stages.length,32,44);
 ctx.font='bold 20px sans-serif';ctx.fillText(s.host,32,75);
 ctx.fillStyle='#edf4f5';ctx.font='bold 40px sans-serif';ctx.fillText(s.title,32,125);
 ctx.fillStyle='#b4c5d0';ctx.font='27px sans-serif';
 const lines=wrapText(ctx,s.desc,960);lines.slice(0,5).forEach((l,i)=>ctx.fillText(l,32,170+35*i));
 ctx.fillStyle='#65e1c4';ctx.font='bold 23px sans-serif';ctx.fillText('TRIGGER: NEXT   ·   GRIP: PREVIOUS',32,390);
 ctx.fillStyle='#95a9b8';ctx.font='20px sans-serif';ctx.fillText('Educational schematic · not to scale',32,430);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,panel.texture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,panel.canvas);
}
function drawPanel(view){
 gl.useProgram(panel.program);gl.bindBuffer(gl.ARRAY_BUFFER,panel.buffer);
 gl.enableVertexAttribArray(panel.p);gl.vertexAttribPointer(panel.p,3,gl.FLOAT,false,20,0);
 gl.enableVertexAttribArray(panel.uv);gl.vertexAttribPointer(panel.uv,2,gl.FLOAT,false,20,12);
 gl.uniformMatrix4fv(panel.projection,false,view.projectionMatrix);gl.uniformMatrix4fv(panel.view,false,view.transform.inverse.matrix);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,panel.texture);gl.uniform1i(panel.image,0);
 gl.drawArrays(gl.TRIANGLES,0,6);
}
function drawXR(time,frame){
 const session=frame.session;if(session!==xrSession)return;
 session.requestAnimationFrame(drawXR);
 const pose=frame.getViewerPose(xrSpace);if(!pose)return;
 const layer=session.renderState.baseLayer;
 gl.bindFramebuffer(gl.FRAMEBUFFER,layer.framebuffer);gl.clearColor(.035,.065,.095,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 updatePanel();
 for(const view of pose.views){
  const viewport=layer.getViewport(view);gl.viewport(viewport.x,viewport.y,viewport.width,viewport.height);
  gl.useProgram(program);gl.uniform1i(uni.immersive,1);gl.uniformMatrix4fv(uni.projection,false,view.projectionMatrix);
  gl.uniformMatrix4fv(uni.view,false,view.transform.inverse.matrix);
  gl.uniform2f(uni.rot,yaw,pitch);gl.uniform1f(uni.scale,.34);drawMeshes();drawPanel(view);
 }
}
function restoreDesktop(session){
 if(xrSession!==session)return;
 xrSession=null;xrSpace=null;xrPending=false;
 if(panel){gl.deleteTexture(panel.texture);gl.deleteBuffer(panel.buffer);gl.deleteProgram(panel.program);panel=null}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);last=0;
 if(!gl.isContextLost()){desktopFrame=requestAnimationFrame(draw)}
 vrButton.disabled=!xrAvailable;vrButton.textContent=xrAvailable?'Enter immersive VR':'VR unavailable';status('VR session ended. You can continue in the browser.');
}
async function enterVR(){
 if(xrPending)return;
 if(xrSession){try{await xrSession.end()}catch(e){status('Use the headset system menu to exit VR.')}return}
 if(!xrAvailable)return;
 xrPending=true;vrButton.disabled=true;status('Starting immersive session…');
 let session;
 try{
  // Request from the click handler before any other asynchronous operations
  // so the user activation required by WebXR is preserved.
  session=await navigator.xr.requestSession('immersive-vr');
  xrSession=session;session.addEventListener('end',()=>restoreDesktop(session),{once:true});
  cancelAnimationFrame(desktopFrame);await gl.makeXRCompatible();
  if(xrSession!==session)return;
  // The context can lose its resources when becoming XR-compatible.
  if(!gl.isProgram(program)){init();objects=[];seed()}
  session.updateRenderState({baseLayer:new XRWebGLLayer(session,gl),depthNear:.05,depthFar:30});
  xrSpace=await session.requestReferenceSpace('local');
  if(xrSession!==session)return;
  // Fixed placement; the user moves their head rather than the camera.
  setSpin(false);panel=createPanel();
  session.addEventListener('select',()=>showStage(current+1));
  session.addEventListener('squeeze',()=>showStage(current-1));
  xrPending=false;vrButton.disabled=false;vrButton.textContent='Exit immersive VR';
  status('VR active. Trigger advances; grip goes back.');
  session.requestAnimationFrame(drawXR);
 }catch(e){
  if(session&&xrSession===session){try{await session.end()}catch{}restoreDesktop(session)}
  xrPending=false;vrButton.disabled=!xrAvailable;vrButton.textContent='Enter immersive VR';
  status('Could not start VR. Check the headset connection, browser permissions and secure HTTPS connection.');
  console.warn('WebXR session could not start',e);
 }
}
vrButton.onclick=enterVR;
if(globalThis.navigator?.xr?.addEventListener)navigator.xr.addEventListener('devicechange',()=>{if(!xrSession&&!xrPending)checkVR()});
checkVR();
