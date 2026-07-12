(function(){
'use strict';
window.LuoyangMapModuleStarted=true;
const B={north:34.690363,south:34.675340,west:112.441289,east:112.465999};
const S=[
{id:'tiantang',index:1,name:'天堂',real:'天堂遗址 / 明堂天堂景区北侧',lat:34.6814,lon:112.4603,visibility:'medium',evidence:'B',accuracy:'推算，约 ±200 米',source:'考古报告空间关系推算',insight:'天堂为圆形高层礼制建筑基址，位于明堂北约148米。该点位落在当前现代城市模型范围内，可直接观察其与今天街区和建筑的叠合关系。'},
{id:'mingtang',index:2,name:'明堂',real:'天宫（明堂）/ 万象神宫',lat:34.6801,lon:112.4602,visibility:'high',evidence:'A',accuracy:'高，约 ±5 米',source:'BIGEMAP卫星地图并经 EarthOL 校验',insight:'明堂是宫城礼制核心，坐标位于当前模型范围内。遗址基址与现代明堂天堂景区及周边城市肌理可进行直接叠合比较。'},
{id:'tianmen',index:3,name:'天门',real:'应天门 / 则天门',lat:34.6760,lon:112.4609,visibility:'high',evidence:'A',accuracy:'高，约 ±5 米',source:'BIGEMAP实测，EarthOL复核',insight:'应天门是宫城南面正门，也是当前模型南部的重要控制点。其准确坐标能够显示古代宫城入口与现代道路、广场和建筑之间的重合。'},
{id:'tianshu',index:4,name:'天枢',real:'大周万国颂德天枢',lat:34.6745,lon:112.4605,visibility:'low',evidence:'B',accuracy:'低，约 ±200 米',source:'文献与轴线位置推算',insight:'天枢位于当前模型南界之外约90米。为保持真实比例，本页不把它强行移入模型，而在完整轴线图中显示其准确位置。'},
{id:'tianjin',index:5,name:'天津桥',real:'天津桥 / 洛河桥梁节点',lat:34.6720,lon:112.4600,visibility:'medium',evidence:'B',accuracy:'低，约 ±200 米',source:'考古报告“今洛阳桥西约400米”推定',insight:'天津桥位于当前模型南界之外约370米，遗址处于洛河河床环境中。完整轴线视图会显示其与应天门、天街的连续关系。'},
{id:'tianjie',index:6,name:'天街',real:'定鼎门大街 / 都城中轴道路',lat:34.6530,lon:112.4605,visibility:'medium',evidence:'B',accuracy:'线性要素，中点为插值坐标',source:'南北端坐标与考古文献',insight:'天街是一条约4.2公里的线性遗产，不应被缩成单点。其北端也在当前模型南界之外，因此在完整轴线视图中按真实长度绘制。'},
{id:'tianque',index:7,name:'天阙',real:'伊阙 / 龙门',lat:34.5567,lon:112.4650,visibility:'high',evidence:'A',accuracy:'中，约 ±50 米',source:'学术文献记录',insight:'天阙是中轴线南端的天然山水门阙，距当前宫城模型约13公里。完整轴线视图保留真实距离，不将其压缩到宫城局部模型中。'}];
// 宫城叠合图控制点：依据用户提供的古今叠合图，将宫城内三个“七天”节点校准到宫城中轴路径。
// planMx / planMz 是当前 OBJ 裁切范围内的归一化位置；完整七天轴线仍保留 WGS84 真实坐标。
const PLAN_SITE={
  tiantang:{mx:0.515,mz:0.385},
  mingtang:{mx:0.515,mz:0.515},
  tianmen:{mx:0.515,mz:0.825}
};
S.forEach(s=>{
  s.inBounds=s.lat<=B.north&&s.lat>=B.south&&s.lon>=B.west&&s.lon<=B.east;
  s.mx=(s.lon-B.west)/(B.east-B.west);s.mz=(B.north-s.lat)/(B.north-B.south);
  if(PLAN_SITE[s.id]){s.planMx=PLAN_SITE[s.id].mx;s.planMz=PLAN_SITE[s.id].mz;s.calibration='古今叠合图控制点校准';}
});
const PALACE_PLAN={
 outer:[[.20,.08],[.82,.08],[.82,.92],[.20,.92],[.20,.08]],
 inner:[[.33,.14],[.70,.14],[.70,.80],[.33,.80],[.33,.14]],
 westPartition:[[.20,.08],[.28,.08],[.28,.58],[.20,.58],[.20,.08]],
 eastPartition:[[.75,.08],[.82,.08],[.82,.58],[.75,.58],[.75,.08]],
 westClamp:[[.22,.58],[.28,.58],[.28,.79],[.22,.79],[.22,.58]],
 eastClamp:[[.75,.58],[.80,.58],[.80,.79],[.75,.79],[.75,.58]],
 axis:[[.515,.06],[.515,.93]],
 southWater:[[.42,.80],[.44,.77],[.48,.75],[.50,.75],[.50,.66],[.53,.66],[.53,.75],[.57,.75],[.60,.80]],
 labels:[
  ['宫城／紫微城',.51,.94],['大内范围',.515,.17],['西隔城',.235,.18],['东隔城',.785,.18],
  ['西夹城',.245,.66],['东夹城',.775,.66],['玄武门',.515,.085],['乾元门',.515,.34],['永泰门步廊',.515,.64],['应天门南侧水渠',.515,.78]
 ]
};
const root=document.getElementById('overviewMapViewer'); if(!root)return;
const q=s=>root.querySelector(s), loading=q('#ov3dLoading'), loadingText=q('#ov3dLoadingText'), progress=q('#ov3dProgress'), error=q('#ov3dError'), status=q('#ov3dStatus'), selectionBox=q('#ov3dSelectionBox'), layerPop=q('#ov3dLayers'), compare=q('#ov3dCompare'), compareRange=q('#ov3dCompareRange'), modeBadge=q('#ov3dModeBadge'), siteCard=q('#ov3dSiteCard'), axisExtension=q('#ov3dAxisExtension');
const canvas=document.createElement('canvas');canvas.className='ov3d-offline-canvas';canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;';root.prepend(canvas);
const overlay=document.createElement('canvas');overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;';root.append(overlay);
const labels=document.createElement('div');labels.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden;';root.append(labels);
let gl,ctx,meta,positions,normals,indices={},buffers={},program,loc={},width=1,height=1,dpr=1;
let modelBounds,modelSize=2500,center=[0,0,0],yaw=-0.72,pitch=0.68,distance=2800,target=[0,45,0],topView=false,currentMode='axis',selectedSite=null,selectedBuildings=[],boxMode=false,drag=null,pointerDown=null,extensionVisible=true,layers={buildings:true,green:true,ground:true,sites:true,axis:true,palace:true},blend=50;
const siteEls=new Map();
function setStatus(t){if(status)status.textContent=t}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function sub(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]]} function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]} function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]} function norm(a){const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
function matMul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o}
function perspective(fov,asp,n,f){const t=1/Math.tan(fov/2),o=new Float32Array(16);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o}
function lookAt(eye,tar,up){const z=norm(sub(eye,tar)),x=norm(cross(up,z)),y=cross(z,x),o=new Float32Array(16);o[0]=x[0];o[1]=y[0];o[2]=z[0];o[4]=x[1];o[5]=y[1];o[6]=z[1];o[8]=x[2];o[9]=y[2];o[10]=z[2];o[12]=-dot(x,eye);o[13]=-dot(y,eye);o[14]=-dot(z,eye);o[15]=1;return o}
function cameraEye(){if(topView)return[target[0],distance,target[2]+0.01];const cp=Math.cos(pitch),sp=Math.sin(pitch);return[target[0]+distance*cp*Math.sin(yaw),target[1]+distance*sp,target[2]+distance*cp*Math.cos(yaw)]}
function mvp(){const p=perspective(42*Math.PI/180,width/height,1,modelSize*12),v=lookAt(cameraEye(),target,topView?[0,0,-1]:[0,1,0]);return matMul(p,v)}
function project(p,M=mvp()){const x=p[0],y=p[1],z=p[2],cx=M[0]*x+M[4]*y+M[8]*z+M[12],cy=M[1]*x+M[5]*y+M[9]*z+M[13],cw=M[3]*x+M[7]*y+M[11]*z+M[15];if(cw<=0)return null;return[(cx/cw*.5+.5)*width,(-cy/cw*.5+.5)*height,cw]}
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function initGL(){gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'})||canvas.getContext('webgl',{antialias:true,alpha:true});if(!gl)throw Error('此浏览器未启用 WebGL');const vs=`attribute vec3 aPos;attribute vec3 aNormal;uniform mat4 uMVP;uniform vec3 uLight;varying float vL;void main(){vec3 n=normalize(aNormal);vL=.52+.48*max(0.0,dot(n,normalize(uLight)));gl_Position=uMVP*vec4(aPos,1.0);}`;const fs=`precision mediump float;uniform vec4 uColor;varying float vL;void main(){gl_FragColor=vec4(uColor.rgb*vL,uColor.a);}`;program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));loc.pos=gl.getAttribLocation(program,'aPos');loc.normal=gl.getAttribLocation(program,'aNormal');loc.mvp=gl.getUniformLocation(program,'uMVP');loc.color=gl.getUniformLocation(program,'uColor');loc.light=gl.getUniformLocation(program,'uLight');gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);}
function makeBuf(data,targetType=gl.ARRAY_BUFFER){const b=gl.createBuffer();gl.bindBuffer(targetType,b);gl.bufferData(targetType,data,gl.STATIC_DRAW);return b}
function transformed(raw){const min=meta.bounds.min,max=meta.bounds.max,cx=(min[0]+max[0])/2,cy=(min[1]+max[1])/2,minz=min[2],o=new Float32Array(raw.length);for(let i=0;i<raw.length;i+=3){o[i]=raw[i]-cx;o[i+1]=raw[i+2]-minz;o[i+2]=-(raw[i+1]-cy)}return o}
function transformedNormals(raw){const o=new Float32Array(raw.length);for(let i=0;i<raw.length;i+=3){o[i]=raw[i];o[i+1]=raw[i+2];o[i+2]=-raw[i+1]}return o}
function prepare(metaObj,buf){meta=metaObj;const a=meta.arrays;const rawP=new Float32Array(buf,a.positions.offset,a.positions.count),rawN=new Float32Array(buf,a.normals.offset,a.normals.count);positions=transformed(rawP);normals=transformedNormals(rawN);indices.buildings=new Uint32Array(buf,a.buildings.offset,a.buildings.count);indices.green=new Uint32Array(buf,a.green.offset,a.green.count);indices.ground=new Uint32Array(buf,a.ground.offset,a.ground.count);buffers.pos=makeBuf(positions);buffers.normal=makeBuf(normals);for(const k of Object.keys(indices))buffers[k]=makeBuf(indices[k],gl.ELEMENT_ARRAY_BUFFER);modelBounds={min:[meta.bounds.min[0]-(meta.bounds.min[0]+meta.bounds.max[0])/2,0,-(meta.bounds.max[1]-(meta.bounds.min[1]+meta.bounds.max[1])/2)],max:[meta.bounds.max[0]-(meta.bounds.min[0]+meta.bounds.max[0])/2,meta.bounds.max[2]-meta.bounds.min[2],-(meta.bounds.min[1]-(meta.bounds.min[1]+meta.bounds.max[1])/2)]};modelSize=Math.max(modelBounds.max[0]-modelBounds.min[0],modelBounds.max[2]-modelBounds.min[2]);distance=modelSize*1.05;target=[0,Math.max(12,(modelBounds.max[1]-modelBounds.min[1])*.22),0];buildLabels();loadingText.textContent='现代城市模型和七天节点已载入';progress.style.width='100%';setTimeout(()=>loading.hidden=true,180);setStatus(`${meta.buildings.length.toLocaleString()} 栋现代建筑 · 天堂、明堂、应天门已按古今叠合图控制点校准`);window.LuoyangOverviewMap={setMode,selectSite(id,focus=true){const s=S.find(x=>x.id===id);if(s)showSite(s,focus)},reset,resize};window.dispatchEvent(new CustomEvent('luoyang-map-ready'));}
function bindAttrib(){gl.bindBuffer(gl.ARRAY_BUFFER,buffers.pos);gl.enableVertexAttribArray(loc.pos);gl.vertexAttribPointer(loc.pos,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,buffers.normal);gl.enableVertexAttribArray(loc.normal);gl.vertexAttribPointer(loc.normal,3,gl.FLOAT,false,0,0)}
function drawLayer(k,color,alpha){if(!layers[k]||!indices[k])return;gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffers[k]);gl.uniform4f(loc.color,...color,alpha);gl.drawElements(gl.TRIANGLES,indices[k].length,gl.UNSIGNED_INT,0)}
function render3D(){if(!gl||!meta)return;gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.89,.89,.86,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);bindAttrib();gl.uniformMatrix4fv(loc.mvp,false,mvp());gl.uniform3f(loc.light,-.45,.8,.35);const t=currentMode==='translate'?blend/100:(currentMode==='remain'?.18:0);drawLayer('ground',[.78,.75,.68],.92-.3*t);drawLayer('green',[.45,.59,.43],.95-.48*t);drawLayer('buildings',[.58,.60,.57],1-.72*t);if(selectedBuildings.length){const sel=[];let n=0;for(const b of selectedBuildings)n+=b.triangleCount*3;const arr=new Uint32Array(n);let at=0;for(const b of selectedBuildings){const st=b.triangleStart*3,en=b.triangleEnd*3;arr.set(indices.buildings.subarray(st,en),at);at+=en-st}const tmp=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,tmp);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,arr,gl.DYNAMIC_DRAW);gl.disable(gl.DEPTH_TEST);gl.uniform4f(loc.color,.92,.30,.08,.95);gl.drawElements(gl.TRIANGLES,arr.length,gl.UNSIGNED_INT,0);gl.enable(gl.DEPTH_TEST);gl.deleteBuffer(tmp)}}
function planWorld(mx,mz,y=modelBounds.max[1]+8){const x=modelBounds.min[0]+mx*(modelBounds.max[0]-modelBounds.min[0]),z=modelBounds.min[2]+mz*(modelBounds.max[2]-modelBounds.min[2]);return[x,y,z]}
function siteWorld(s){const mx=s.planMx??s.mx,mz=s.planMz??s.mz;return planWorld(mx,mz,modelBounds.max[1]+18)}
function buildExtension(){
 if(!axisExtension)return;
 const outside=S.filter(s=>!s.inBounds);
 let spacer=root.querySelector('.ov3d-map-scroll-spacer');
 if(!spacer){spacer=document.createElement('div');spacer.className='ov3d-map-scroll-spacer';root.append(spacer)}
 axisExtension.hidden=false;
 axisExtension.innerHTML=`<svg class="ov3d-extension-svg" aria-hidden="true"><path id="ov3dExtensionConnector"></path></svg>
   <button type="button" class="ov3d-south-cue" id="ov3dSouthCue">沿中轴线继续向南 ↓</button>
   <div class="ov3d-inline-axis" id="ov3dInlineAxis" aria-label="应天门以南四个七天节点">
     <div class="ov3d-inline-axis-note">应天门以南 · 地图连续延伸</div>
     ${outside.map(s=>`<button type="button" class="ov3d-inline-node evidence-${String(s.evidence||'b').toLowerCase()}" data-site-id="${s.id}" title="点击查看 ${s.real}"><span class="num">${s.index}</span><span class="node-name">${s.name}</span></button>`).join('')}
     <span class="ov3d-extension-distance" data-distance="tianshu">距应天门约 0.17 km</span>
     <span class="ov3d-extension-distance" data-distance="tianjin">继续向南约 0.45 km</span>
     <span class="ov3d-extension-distance" data-distance="tianjie">天街为约 4.2 km 线性道路</span>
     <span class="ov3d-extension-distance" data-distance="tianque">轴线南抵伊阙／龙门</span>
   </div>`;
 axisExtension.style.display='block';
 axisExtension.addEventListener('click',e=>{
   const cue=e.target.closest('#ov3dSouthCue');
   if(cue){const n=axisExtension.querySelector('[data-site-id="tianshu"]');n?.scrollIntoView({behavior:'smooth',block:'center'});return}
   const btn=e.target.closest('[data-site-id]');
   if(!btn)return;
   const site=S.find(s=>s.id===btn.dataset.siteId);
   if(site)showSite(site,false);
 });
 updateExtensionSelection();
}
function positionExtension(anchor){
 if(!axisExtension||!anchor)return;
 const inline=axisExtension.querySelector('#ov3dInlineAxis');
 const path=axisExtension.querySelector('#ov3dExtensionConnector');
 const cue=axisExtension.querySelector('#ov3dSouthCue');
 if(!inline||!path)return;
 const w=root.clientWidth||1;
 const sceneH=root.clientHeight||760;
 const x=Math.max(92,Math.min(w-92,anchor[0]));
 // V16：范围外节点必须从真实 3D 场景的下边界之后开始，不能压在 OBJ 地面上。
 // 第一屏仅显示当前 OBJ；向下滚动后进入独立的南向延伸区。
 const firstY=sceneH+150;
 const ys=[0,240,560,1080];
 root.style.setProperty('--ov3d-scene-height',sceneH+'px');
 inline.style.left=x+'px';
 inline.style.top=firstY+'px';
 inline.style.height=(ys[ys.length-1]+150)+'px';
 const nodes=[...inline.querySelectorAll('.ov3d-inline-node')];
 nodes.forEach((node,i)=>{node.style.top=ys[i]+'px'});
 const distances=[...inline.querySelectorAll('.ov3d-extension-distance')];
 distances.forEach((el,i)=>{el.style.top=(ys[i]+34)+'px'});
 const endY=firstY+ys[ys.length-1]+45;
 path.setAttribute('d',`M ${anchor[0]} ${anchor[1]+18} L ${anchor[0]} ${sceneH-12} M ${x} ${sceneH+18} L ${x} ${endY}`);
 if(cue){cue.style.left=x+'px';cue.style.top=(sceneH+48)+'px'}
 const required=endY+180;
 const spacer=root.querySelector('.ov3d-map-scroll-spacer');
 if(spacer)spacer.style.height=Math.max(1900,required)+'px';
 axisExtension.style.height=Math.max(1900,required)+'px';
}
function updateExtensionSelection(){
 if(!axisExtension)return;
 const visible=extensionVisible&&layers.sites&&layers.axis;
 axisExtension.hidden=!visible;
 axisExtension.style.display=visible?'block':'none';
 axisExtension.querySelectorAll('[data-site-id]').forEach(el=>el.classList.toggle('selected',selectedSite?.id===el.dataset.siteId));
 const btn=q('#ov3dExtensionBtn');
 if(btn){btn.classList.toggle('active',visible);btn.textContent=visible?'隐藏延展':'显示延展'}
}
function buildLabels(){labels.innerHTML='';siteEls.clear();S.filter(s=>s.inBounds).forEach(s=>{const el=document.createElement('button');el.type='button';el.className='ov3d-site-label';el.style.cssText='position:absolute;transform:translate(-50%,-100%);pointer-events:auto;cursor:pointer;border:1px solid rgba(107,78,48,.35);background:rgba(246,243,237,.92);border-radius:999px;padding:6px 10px;font:700 12px system-ui;color:#2a2623;box-shadow:0 6px 18px rgba(42,38,35,.15);white-space:nowrap;';el.innerHTML=`<span style="display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#6b4e30;color:white;margin-right:5px">${s.index}</span>${s.name}`;el.onclick=()=>showSite(s,true);labels.append(el);siteEls.set(s.id,el)});buildRail();buildAxisOverview();buildExtension()}
function projectedPlanLine(points,M){return points.map(([mx,mz])=>project(planWorld(mx,mz),M)).filter(Boolean)}
function strokePlan(points,M,opt={}){const ps=projectedPlanLine(points,M);if(ps.length<2)return;ctx.save();ctx.strokeStyle=opt.color||'rgba(75,61,48,.72)';ctx.lineWidth=(opt.width||1.4)*dpr;ctx.setLineDash((opt.dash||[]).map(v=>v*dpr));ctx.beginPath();ps.forEach((p,i)=>i?ctx.lineTo(p[0]*dpr,p[1]*dpr):ctx.moveTo(p[0]*dpr,p[1]*dpr));ctx.stroke();ctx.restore()}
function planLabel(text,mx,mz,M,opt={}){const p=project(planWorld(mx,mz,modelBounds.max[1]+10),M);if(!p)return;ctx.save();ctx.font=`${opt.bold?'700':'600'} ${Math.max(10,(opt.size||11))*dpr}px system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif`;ctx.textAlign=opt.align||'center';ctx.textBaseline='middle';const pad=4*dpr,w=ctx.measureText(text).width+pad*2,h=18*dpr;ctx.fillStyle=opt.bg||'rgba(246,243,237,.78)';ctx.fillRect(p[0]*dpr-w/2,p[1]*dpr-h/2,w,h);ctx.fillStyle=opt.color||'rgba(66,55,46,.88)';ctx.fillText(text,p[0]*dpr,p[1]*dpr);ctx.restore()}
function drawPalacePlan(M){if(!layers.palace)return;strokePlan(PALACE_PLAN.outer,M,{color:'rgba(73,62,51,.82)',width:2});strokePlan(PALACE_PLAN.inner,M,{color:'rgba(73,62,51,.72)',width:1.8});strokePlan(PALACE_PLAN.westPartition,M,{color:'rgba(73,62,51,.66)',width:1.4});strokePlan(PALACE_PLAN.eastPartition,M,{color:'rgba(73,62,51,.66)',width:1.4});strokePlan(PALACE_PLAN.westClamp,M,{color:'rgba(73,62,51,.62)',width:1.2});strokePlan(PALACE_PLAN.eastClamp,M,{color:'rgba(73,62,51,.62)',width:1.2});strokePlan(PALACE_PLAN.axis,M,{color:'rgba(123,48,47,.92)',width:2.2,dash:[10,7]});strokePlan(PALACE_PLAN.southWater,M,{color:'rgba(73,94,107,.75)',width:1.3,dash:[5,4]});PALACE_PLAN.labels.forEach(([t,x,z])=>planLabel(t,x,z,M,{size:t==='宫城／紫微城'?12:10,bold:t==='宫城／紫微城',bg:'rgba(238,232,209,.72)'}));
 // 当前 OBJ 南界之外的七天路径，用箭头说明连续延伸，不把范围外节点压缩进模型。
 const edge=project(planWorld(.515,.93,modelBounds.max[1]+12),M);if(edge){ctx.save();ctx.fillStyle='rgba(123,48,47,.9)';ctx.beginPath();ctx.moveTo(edge[0]*dpr,edge[1]*dpr+2*dpr);ctx.lineTo(edge[0]*dpr-6*dpr,edge[1]*dpr-9*dpr);ctx.lineTo(edge[0]*dpr+6*dpr,edge[1]*dpr-9*dpr);ctx.closePath();ctx.fill();ctx.restore();planLabel('轴线继续向南',.515,.965,M,{size:9,bg:'rgba(246,243,237,.9)',color:'rgba(123,48,47,.95)'});}
}
function drawOverlay(){if(!ctx)return;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,overlay.width,overlay.height);ctx.restore();if(!meta)return;const M=mvp(),pts=S.filter(s=>s.inBounds).map(s=>({s,p:project(siteWorld(s),M)})).filter(o=>o.p);drawPalacePlan(M);if(layers.axis&&pts.length>1){ctx.save();ctx.strokeStyle='rgba(107,78,48,.85)';ctx.lineWidth=3*dpr;ctx.setLineDash([8*dpr,7*dpr]);ctx.beginPath();pts.forEach((o,i)=>i?ctx.lineTo(o.p[0]*dpr,o.p[1]*dpr):ctx.moveTo(o.p[0]*dpr,o.p[1]*dpr));ctx.stroke();ctx.restore()}const tianmenProjected=pts.find(o=>o.s.id==='tianmen')?.p;if(tianmenProjected)positionExtension(tianmenProjected);for(const {s,p} of pts){const el=siteEls.get(s.id);if(el){el.hidden=!layers.sites;el.style.left=p[0]+'px';el.style.top=(p[1]-12)+'px';el.style.opacity=currentMode==='remain'?(s.visibility==='high'?1:s.visibility==='medium'?.7:.35):1;el.classList.toggle('selected',selectedSite?.id===s.id)}}if(drag?.type==='box'){const a=drag.start,b=drag.now;selectionBox.hidden=false;selectionBox.style.left=Math.min(a.x,b.x)+'px';selectionBox.style.top=Math.min(a.y,b.y)+'px';selectionBox.style.width=Math.abs(a.x-b.x)+'px';selectionBox.style.height=Math.abs(a.y-b.y)+'px'}else selectionBox.hidden=true;updateExtensionSelection()}
function frame(){render3D();drawOverlay();requestAnimationFrame(frame)}
function resize(){const r=root.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);overlay.width=Math.round(width*dpr);overlay.height=Math.round(height*dpr);ctx=overlay.getContext('2d');canvas.style.width=overlay.style.width=width+'px';canvas.style.height=overlay.style.height=height+'px'}
function local(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
canvas.addEventListener('pointerdown',e=>{const p=local(e);pointerDown=p;if(boxMode&&e.button===0){drag={type:'box',start:p,now:p,id:e.pointerId};canvas.setPointerCapture?.(e.pointerId);return}drag={type:(e.button===2||e.shiftKey)?'pan':'rotate',start:p,now:p,id:e.pointerId,yaw,pitch,target:[...target]};canvas.setPointerCapture?.(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const p=local(e);drag.now=p;const dx=p.x-drag.start.x,dy=p.y-drag.start.y;if(drag.type==='rotate'){yaw=drag.yaw-dx*.006;pitch=clamp(drag.pitch+dy*.005,.12,1.48)}else if(drag.type==='pan'){const scale=distance/height;target[0]=drag.target[0]-dx*scale;target[2]=drag.target[2]-dy*scale}});
canvas.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;if(d.type==='box'){const r={l:Math.min(d.start.x,d.now.x),r:Math.max(d.start.x,d.now.x),t:Math.min(d.start.y,d.now.y),b:Math.max(d.start.y,d.now.y)};selectedBuildings=meta.buildings.filter(b=>{const p=project(transformPoint(b.center));return p&&p[0]>=r.l&&p[0]<=r.r&&p[1]>=r.t&&p[1]<=r.b});setStatus(selectedBuildings.length?`已框选并高亮 ${selectedBuildings.length} 栋现代建筑`:'框选范围内没有现代建筑')}else if(Math.hypot(d.start.x-d.now.x,d.start.y-d.now.y)<5&&!boxMode){selectAt(d.now)}});
canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('wheel',e=>{e.preventDefault();distance=clamp(distance*Math.exp(e.deltaY*.001),modelSize*.12,modelSize*3.2)},{passive:false});canvas.addEventListener('contextmenu',e=>e.preventDefault());
function transformPoint(p){const min=meta.bounds.min,max=meta.bounds.max,cx=(min[0]+max[0])/2,cy=(min[1]+max[1])/2;return[p[0]-cx,p[2]-min[2],-(p[1]-cy)]}
function selectAt(pt){let bestSite=null,bd=32;for(const s of S.filter(x=>x.inBounds)){const p=project(siteWorld(s));if(p){const d=Math.hypot(p[0]-pt.x,p[1]-pt.y);if(d<bd){bd=d;bestSite=s}}}if(bestSite){showSite(bestSite,true);return}let best=null,dist=18;for(const b of meta.buildings){const p=project(transformPoint(b.center));if(!p)continue;const d=Math.hypot(p[0]-pt.x,p[1]-pt.y);if(d<dist){dist=d;best=b}}selectedSite=null;siteCard.hidden=true;selectedBuildings=best?[best]:[];setStatus(best?`现代建筑 ${best.name} 已高亮`:'已清除选择')}
function showSite(s,focus=false){selectedSite=s;siteCard.hidden=false;q('#ov3dSiteGrade').textContent=`${s.inBounds?'范围内精确叠合':'模型范围外'} · 证据 ${s.evidence}`;q('#ov3dSiteName').textContent=s.name;q('#ov3dSiteReal').textContent=`${s.real}｜WGS84 ${s.lat.toFixed(6)}, ${s.lon.toFixed(6)}｜${s.calibration||'经纬度投影'}`;q('#ov3dSiteInsight').textContent=s.insight;q('#ov3dSiteMeta').innerHTML=`<span>${s.accuracy}</span><span>${s.source}</span>`;setStatus(`${s.name} 已选中 · ${s.inBounds?'已投影到现代城市模型':'位于当前裁切范围之外'}`);if(focus&&s.inBounds){const p=siteWorld(s);target=[p[0],30,p[2]];distance=modelSize*.28;topView=false}updateExtensionSelection();window.dispatchEvent(new CustomEvent('luoyang-map-select',{detail:{id:s.id}}))}
function clearSelection(){selectedSite=null;selectedBuildings=[];siteCard.hidden=true;updateExtensionSelection();setStatus(boxMode?'框选模式：拖动矩形选择建筑':'已清除高亮')}
function reset(){clearSelection();yaw=-.72;pitch=.68;distance=modelSize*1.05;target=[0,Math.max(12,(modelBounds?.max[1]||80)*.22),0];topView=false;setMode('axis')}
function setMode(m){currentMode=m;const c={axis:['精确叠合模式','宫城内显示天堂、明堂、应天门，并沿叠合图中的宫城中轴路径校准；范围外节点保持真实轴线延伸。'],remain:['遗存模式','按遗址可见程度比较古代节点与现代城市。'],translate:['古今转译','拖动滑杆调节现代城市与历史层的叠合强度。'],evidence:['证据模式','以 A / B / C 证据等级区分节点确定性。']}[m]||['轴线模式',''];modeBadge.innerHTML=`<b>${c[0]}</b><span>${c[1]}</span>`;compare.hidden=m!=='translate'}
function buildRail(){const rail=q('#ov3dCoordinateRail');if(!rail)return;rail.innerHTML=S.map(s=>`<button type="button" data-site-id="${s.id}" class="${s.inBounds?'inside':'outside'}"><b>${String(s.index).padStart(2,'0')} ${s.name}</b><span>${s.inBounds?'模型范围内':`南侧 ${Math.max(0,(B.south-s.lat)*111.32).toFixed((B.south-s.lat)*111.32<1?2:1)} km`}</span></button>`).join('');rail.onclick=e=>{const b=e.target.closest('[data-site-id]');if(b)showSite(S.find(s=>s.id===b.dataset.siteId),true)}}
function buildAxisOverview(){const svg=q('#ov3dAxisSvg');if(!svg)return;const minLat=34.55,maxLat=34.695,minLon=112.438,maxLon=112.469,W=520,H=620,pad=34,xy=(lat,lon)=>[pad+(lon-minLon)/(maxLon-minLon)*(W-pad*2),pad+(maxLat-lat)/(maxLat-minLat)*(H-pad*2)],nw=xy(B.north,B.west),se=xy(B.south,B.east);let h=`<rect width="${W}" height="${H}" fill="#eee8dc"/><rect x="${nw[0]}" y="${nw[1]}" width="${se[0]-nw[0]}" height="${se[1]-nw[1]}" fill="rgba(107,78,48,.1)" stroke="#6b4e30" stroke-width="2" stroke-dasharray="6 4"/><text x="${nw[0]+8}" y="${nw[1]+18}" fill="#6b4e30" font-size="11">当前 OBJ / 现代地图范围</text>`;const pts=S.slice().reverse().map(s=>xy(s.lat,s.lon).join(',')).join(' ');h+=`<polyline points="${pts}" fill="none" stroke="#7b302f" stroke-width="3" stroke-dasharray="8 6"/>`;S.forEach(s=>{const [x,y]=xy(s.lat,s.lon);h+=`<g class="axis-node" data-site-id="${s.id}"><circle cx="${x}" cy="${y}" r="8" fill="${s.inBounds?'#7b302f':'#b4864d'}" stroke="#fff" stroke-width="2"/><text x="${x+13}" y="${y+4}" fill="#332c27" font-size="12" font-weight="700">${s.name}</text></g>`});svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=h;svg.onclick=e=>{const g=e.target.closest('.axis-node');if(g)showSite(S.find(s=>s.id===g.dataset.siteId),false)}}
q('#ov3dSiteClose')?.addEventListener('click',clearSelection);q('#ov3dPerspective')?.addEventListener('click',()=>{topView=false;pitch=.68;q('#ov3dPerspective').classList.add('active');q('#ov3dTop').classList.remove('active')});q('#ov3dTop')?.addEventListener('click',()=>{topView=true;distance=modelSize*.88;q('#ov3dTop').classList.add('active');q('#ov3dPerspective').classList.remove('active')});q('#ov3dReset')?.addEventListener('click',reset);q('#ov3dClear')?.addEventListener('click',clearSelection);q('#ov3dBox')?.addEventListener('click',()=>{boxMode=!boxMode;q('#ov3dBox').classList.toggle('active',boxMode);q('#ov3dBox').textContent=boxMode?'退出框选':'框选';setStatus(boxMode?'框选模式：拖动矩形选择建筑':'已退出框选模式')});q('#ov3dLayerBtn')?.addEventListener('click',()=>layerPop.hidden=!layerPop.hidden);root.querySelectorAll('[data-layer]').forEach(i=>i.addEventListener('change',()=>{layers[i.dataset.layer]=i.checked;updateExtensionSelection()}));q('#ov3dExtensionBtn')?.addEventListener('click',()=>{extensionVisible=!extensionVisible;q('#ov3dExtensionBtn').classList.toggle('active',extensionVisible);q('#ov3dExtensionBtn').textContent=extensionVisible?'隐藏延展':'显示延展';updateExtensionSelection();setStatus(extensionVisible?'向下滚动进入 OBJ 范围外轴线延伸区':'已隐藏轴线延展')});compareRange?.addEventListener('input',()=>{blend=+compareRange.value;q('#ov3dCompareValue').textContent=`${blend}% 历史层`});q('#ov3dAxisOverviewBtn')?.addEventListener('click',()=>q('#ov3dAxisOverview').hidden=false);q('#ov3dAxisOverviewClose')?.addEventListener('click',()=>q('#ov3dAxisOverview').hidden=true);q('#ov3dAxisOverview')?.addEventListener('click',e=>{if(e.target.id==='ov3dAxisOverview')e.currentTarget.hidden=true});
async function load(){try{resize();initGL();progress.style.width='12%';loadingText.textContent='读取本地模型索引…';const mr=await fetch('./three-map/models/luoyang-city-meta.json?v=16',{cache:'no-store'});if(!mr.ok)throw Error('模型索引读取失败');const m=await mr.json();progress.style.width='36%';loadingText.textContent='读取本地三维几何数据…';const br=await fetch('./three-map/models/luoyang-city.bin?v=16',{cache:'no-store'});if(!br.ok)throw Error('模型数据读取失败');const buf=await br.arrayBuffer();progress.style.width='90%';loadingText.textContent='建立离线 WebGL 场景…';prepare(m,buf);setMode('axis');frame()}catch(e){console.error(e);loading.hidden=true;error.hidden=false;error.querySelector('strong').textContent='总览页本地三维模型载入失败';error.querySelector('p').textContent=`${e.message}。请通过 start.command 或 start.bat 启动，不要直接双击 HTML。`;setStatus('总览页初始化失败')}}
new ResizeObserver(resize).observe(root);window.addEventListener('resize',resize);load();
})();
