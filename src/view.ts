import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {roleColors,roleIndex,type BrainFunction} from './functions'
import {meshes,binary} from './data'
import {regions,parent,matches,lobes,internal} from './catalog'
export const directions:Record<string,number[]>={'Слева':[-1,.22,.28],'Справа':[1,.22,.28],'Спереди':[0,.02,-1],'Сзади':[0,.02,1],'Сверху':[0,1,.001],'Снизу':[0,-1,.001]}
export type Settings={network?:BrainFunction,scenario?:string,viewpoint?:string,mode:number,alpha:number,split:number,side:number,selected:number,isolated:boolean,hidden:number[],axis:number,depth:number,reverse:boolean,tags:boolean}
export const initial:Settings={mode:0,alpha:100,split:0,side:0,selected:0,isolated:false,hidden:[],axis:0,depth:0,reverse:false,tags:true}
const V=T.Vector3
const axes=[new V(1,0,0),new V(0,1,0),new V(0,0,1)]
const bases=[[2,1],[0,2],[0,1]]
const size=193*229*193
export const volumeIndex=(p:T.Vector3)=>((Math.round(p.x)+96)*229+113-Math.round(p.z))*193+87+Math.round(p.y)
const simple=(n:number)=>n?(n-1)%51+1:0
function material(cerebellum:boolean){
 const m=new T.MeshStandardMaterial({roughness:.48,vertexColors:true,side:T.DoubleSide})
 m.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 localPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPos=position;')
 shader.fragmentShader='varying vec3 localPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5;
 float rim=1.-abs(dot(normal,normalize(vViewPosition)));
 outgoingLight+=vec3(.24,.17,.22)*pow(rim,3.)*vColor.r;
 outgoingLight*=1.+grain*.052;
 ${cerebellum?'outgoingLight*=.87+.13*sin(localPos.y*3.1+localPos.z*.79+sin(localPos.x*.28)+sin(localPos.z*.4));':''}
 #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>String(cerebellum)
 return m
}
export function viewer(box:HTMLDivElement,onSelect:(id:number,side?:number)=>void,onZoom:(z:number)=>void,onError:()=>void){
 const r=new T.WebGLRenderer({alpha:true,antialias:true})
 const canvas=r.domElement;box.prepend(canvas)
 r.setPixelRatio(Math.min(2,devicePixelRatio));r.localClippingEnabled=true
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,1500)
 const controls=new OrbitControls(camera,canvas)
 controls.minZoom=.42; controls.maxZoom=6
 const hemi=new T.HemisphereLight('#fff1ef','#e1b5c8',.94)
 camera.add(hemi);scene.add(camera)
 function light(x:number,y:number,z:number,color:string,power:number){
 const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);camera.add(l,l.target)
 }
 light(-4,6,3,'#fff4ee',2.03);light(3,3,-4,'#e1deff',2.2);light(3,-1,2,'#ffded7',.36)
 let state=initial,vol:Uint8Array|undefined,disposed=false,scale=1,frame=0
 const plane=new T.Plane(),map=new T.DataTexture(new Uint8Array(256*256*4),256,256)
 map.magFilter=T.LinearFilter
 const section=new T.Mesh(new T.PlaneGeometry(256,256),new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.45}))
 scene.add(section);section.visible=false
 const parts:{mesh:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>,id:number,side:number,shell:boolean,labels:Uint8Array,shading:Float32Array,idx:T.BufferAttribute}[]=[]
 const anchors=new Map<number,T.Vector3[]>()
 const tip=box.querySelector<HTMLElement>('.tip')!
 const ray=new T.Raycaster()
 function orient(name='Слева'){
 controls.target.set(0,-7,0)
 camera.position.copy(new V(...directions[name]).normalize().multiplyScalar(400)).add(controls.target)
 camera.zoom=1;camera.updateProjectionMatrix();controls.update();draw()
 }
 function fit(){
 const w=box.clientWidth,h=box.clientHeight
 if(!w||!h)return
 r.setSize(w,h)
 scale=Math.min(w/(state.split?252:w<660?211:259),(h-(w<700?83:143))/(state.mode===2?226:183))
 scale=Math.max(.65,scale)
 camera.left=-w/scale/2;camera.right=-camera.left;const offset=w<700?0:state.mode===2||state.split?36:20
 camera.top=(h/2-offset)/scale;camera.bottom=(-h/2-offset)/scale
 camera.updateProjectionMatrix();draw()
 }
 function tags(){
 const w=box.clientWidth,h=box.clientHeight
 const occupied:number[][]=[]
 const dir=camera.position.clone().sub(controls.target).normalize()
 box.querySelectorAll<HTMLElement>('.pin').forEach(el=>{
 const id=Number(el.dataset.id)
 el.hidden=true
 if(!state.tags||state.isolated||state.selected||state.mode===2||state.side||state.split||state.alpha<55||state.hidden.includes(id)||w<650)return
 const points=anchors.get(id);if(!points)return
 const signX=([101,103].includes(id)?-1:1)*(dir.x>0?-1:1),signY=[101,102].includes(id)?-1:1
 let best=Infinity,anchor=new V()
 for(const p of points){
 const v=p.clone().project(camera)
 const cost=Math.hypot((v.x*w/2)/scale-signX*(id===103?34:49),(v.y*h/2)/scale+signY*(id===103?20:34))+v.z*330
 if(cost<best){best=cost;anchor=v}
 }
 if(Math.abs(dir.x)<.58)return
 const x=(anchor.x+1)*w/2,y=(1-anchor.y)*h/2
 const dx=Math.min(w/2-85,scale*camera.zoom*99),dy=Math.min(h/2-110,scale*camera.zoom*(id===103?49:57))
 const left=w/2+signX*dx,top=h/2+signY*dy
 if(Math.abs(x-w/2)>w/2-10||y<30||y>h-50||signY*(top-y)<10||signX*(left-x)<10||occupied.some(([a,b])=>Math.abs(a-left)<140&&Math.abs(b-top)<40))return
 occupied.push([left,top]);el.style.left=left+'px';el.style.top=top+'px'
 el.hidden=false
 const ax=x-left,ay=y-top
 el.querySelector('path')!.setAttribute('d',`M0 13 H${ax*.46} L${ax} ${ay}`)
 const dot=el.querySelector('circle')!
 dot.setAttribute('cx',String(ax));dot.setAttribute('cy',String(ay))
 })
 }
 function draw(){
 if(frame||disposed)return
 frame=requestAnimationFrame(()=>{
 frame=0;camera.updateMatrixWorld();r.render(scene,camera);onZoom(Math.round(camera.zoom*100));tags()
 const gizmo=box.querySelector('.axes')!
 axes.forEach((v,i)=>{
 const a=v.clone().applyQuaternion(camera.quaternion.clone().invert())
 const el=gizmo.children[i] as HTMLElement
 el.style.transform='rotate('+Math.atan2(-a.y,a.x)+'rad)';el.style.width=Math.max(9,Math.hypot(a.x,a.y)*30)+'px'
 el.firstElementChild!.setAttribute('style','transform:rotate('+Math.atan2(a.y,a.x)+'rad)')
 })
 })
 }
 const observer=new ResizeObserver(fit);observer.observe(box)
 controls.addEventListener('change',draw);orient();fit()
 function updateSlice(){
 section.visible=state.mode===2&&!!vol
 if(!section.visible||!vol)return
 const {axis,depth,selected,reverse}=state
 const n=axes[axis].clone().multiplyScalar((axis===0?-1:1)*(reverse?-1:1))
 plane.normal.copy(n);plane.constant=-n.getComponent(axis)*depth
 // Keep the far half of the brain; flip to expose the opposite face.
 plane.negate()
 const [a,b]=bases[axis],u=axes[a],v=axes[b]
 section.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(u,v,u.clone().cross(v)))
 section.position.copy(axes[axis]).multiplyScalar(depth).addScaledVector(n,.13)
 const arr=map.image.data;arr.fill(0)
 const p=new V()
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
 p.copy(section.position).setComponent(a,i-128).setComponent(b,j-128)
 if(Math.abs(p.x)>96||p.y< -87||p.y>105||p.z< -115||p.z>113)continue
 const k=volumeIndex(p),index=4*(256*j+i),lum=vol[k],id=simple(vol[size+k])
 if(!lum||(!id&&!(vol[size*2+(k>>3)]&(128>>(k%8)))))continue
 const shade=lum/255,active=matches(selected,id)
 const color=active?new T.Color('#bda2ff'):new T.Color('#e6e3f2')
 arr[index]=color.r*255*(active?.98:shade**1.55)
 arr[index+1]=color.g*255*(active?.85:shade**1.55)
 arr[index+2]=color.b*255*(active?1:shade**1.55)
 arr[index+3]=255
 }
 map.needsUpdate=true
 }
 function paint(){
 const {mode,selected,hidden,alpha,side,split,isolated,network}=state
 const cut=mode===2
 const natural=new T.Color(mode===4?'#c3b9c9':'#efb3a5'),accent=new T.Color(mode===4?'#ff604d':'#b39bfd')
 const palette=Array.from({length:52},(_,i)=>{
 if(network){
 const index=roleIndex(network,i)
 return new T.Color(index<0?'#ada9bd':roleColors[index])
 }
 const highlight=matches(selected,i),group=parent(i)
 if(highlight)return accent
 
 if(mode!==4&&(mode===1||group===107||group===109)&&regions[i])return new T.Color(regions[i].color)
 return natural
 })
 for(const {mesh,id,side:s,shell,labels,shading,idx} of parts){
 const g=parent(id),active=matches(selected,id),cortical=lobes.includes(g)
 // Preserve both sides as landmarks when exploring unilateral examples.
 const context=state.scenario&&!isolated&&side!==0&&s!==side
 const member=network?roleIndex(network,id):-1
 const inFocus=member>=0&&(!selected||active)&&(!side||side===s)
 mesh.visible=network?(shell?!isolated:inFocus):(cut||!!context||!side||s===side)&&(shell?!isolated&&alpha>0:
 isolated?active:!hidden.includes(g)&&!hidden.includes(id)&&(!cortical||active&&alpha<85))
 if(!mesh.visible)continue
 mesh.position.x=cut?0:(s===1?-1:1)*split*.37
 const m=mesh.material
 const focus=internal(selected)&&!cut&&!isolated&&!active&&!shell
 const opacity=network?(shell?.18:1):shell&&!cut?alpha/100:focus?.18:1
 if(m.transparent!==(opacity<1))m.needsUpdate=true
 m.opacity=opacity;m.transparent=opacity<1;m.depthWrite=!m.transparent;m.forceSinglePass=true
 m.side=m.transparent?T.FrontSide:T.DoubleSide
 m.clippingPlanes=cut?[plane]:[]
 m.color.copy(shell?new T.Color(0xffffff):context?natural:palette[id])
 if(shell){
 const colors=mesh.geometry.attributes.color as T.BufferAttribute
 for(let j=0;j<labels.length;j++){
 const c=network?palette[0]:context?natural:palette[labels[j]]
 colors.setXYZ(j,c.r*shading[3*j],c.g*shading[3*j+1],c.b*shading[3*j+2])
 }
 colors.needsUpdate=true
 if(hidden.length){
 const keep=[]
 for(let k=0;k<idx.count;k+=3){
 const label=labels[idx.getX(k)]
 if(!hidden.includes(label)&&!hidden.includes(parent(label)))keep.push(idx.getX(k),idx.getX(k+1),idx.getX(k+2))
 }
 const dest=mesh.geometry.index!
 dest.array.set(keep);dest.needsUpdate=true
 mesh.geometry.setDrawRange(0,keep.length)
 }else if(mesh.geometry.drawRange.count!==Infinity){
 mesh.geometry.index!.copyArray(idx.array);mesh.geometry.index!.needsUpdate=true
 mesh.geometry.setDrawRange(0,Infinity)
 }
 }
 }
 draw()
 }
 Promise.all([meshes(),binary('volume')]).then(([list,buf])=>{
 if(disposed)return
 vol=new Uint8Array(buf)
 for(const item of list){
 const {geo,labels}=item,shell=item.id>=110,id=shell?0:simple(item.id),side=shell?item.id-109:item.id>51?1:2
 const mesh=new T.Mesh(geo,material(parent(id)===108&&id!==39))
 const pos=geo.attributes.position
 if(shell)for(let k=0;k<labels.length;k+=15){
 const g=parent(labels[k]);if(!anchors.has(g))anchors.set(g,[])
 anchors.get(g)!.push(new V().fromBufferAttribute(pos,k))
 }
 if(id===46)for(let k=0;k<pos.count;k+=20){
 if(!anchors.has(108))anchors.set(108,[])
 anchors.get(108)!.push(new V().fromBufferAttribute(pos,k))
 }
 mesh.userData={id,labels,shell,side};scene.add(mesh)
 parts.push({mesh,id,side,shell,labels,shading:geo.attributes.color.array.slice() as Float32Array,idx:geo.index!.clone()})
 }
 updateSlice();paint();box.classList.add('ready')
 }).catch(e=>{console.error(e);onError()})
 let pickedSide=0
 function pick(e:PointerEvent){
 pickedSide=0
 const rect=canvas.getBoundingClientRect()
 ray.setFromCamera(new T.Vector2((e.clientX-rect.x)/rect.width*2-1,1-(e.clientY-rect.y)/rect.height*2),camera)
 for(const hit of ray.intersectObjects(scene.children,false)){
 const o=hit.object;if(!o.visible)continue
 if(o===section&&vol){
 const p=hit.point,k=volumeIndex(p)
 if(Math.abs(p.x)>96||p.y< -87||p.y>105||p.z< -115||p.z>113||!vol[k])continue
 const id=simple(vol[size+k]);if(id)return id
 if(vol[size*2+(k>>3)]&(128>>(k%8)))return -1
 continue
 }
 if(state.mode===2&&plane.distanceToPoint(hit.point)<0)continue
 if(o.userData.shell&&state.alpha<55&&state.mode!==2)continue
 pickedSide=o.userData.side
 return o.userData.shell?o.userData.labels[hit.face!.a] as number:o.userData.id as number
 }
 return 0
 }
 const start=new T.Vector2();let dragging=false,move=0
 function clear(){tip.hidden=true;canvas.style.cursor='grab'}
 canvas.onpointerdown=e=>{dragging=true;start.set(e.clientX,e.clientY);clear();canvas.style.cursor='grabbing'}
 canvas.onpointerup=e=>{
 dragging=false;canvas.style.cursor='grab'
 if(e.button===0&&start.distanceTo(new T.Vector2(e.clientX,e.clientY))<5){
 const id=pick(e);if(id>=0)onSelect(id,state.scenario?pickedSide:undefined)
 }
 }
 canvas.onpointerleave=clear
 canvas.onpointermove=e=>{
 if(dragging||e.pointerType!=='mouse'||move)return
 move=requestAnimationFrame(()=>{
 move=0;if(dragging)return
 const id=pick(e)
 if(!id){clear();return}
 const role=state.network?.roles.find(r=>matches(r.id,id))
 tip.hidden=false;tip.textContent=id<0?'Ткань без отдельной метки':role?.name||regions[id].name
 const rect=canvas.getBoundingClientRect()
 tip.style.left=Math.max(4,Math.min(rect.width-tip.offsetWidth-6,e.clientX-rect.x+14))+'px'
 tip.style.top=Math.max(0,e.clientY-rect.y-43)+'px'
 canvas.style.cursor=id>0?'pointer':'grab'
 })
 }
 return {
 update(next:Settings){
 clear()
 const prev=state;state=next;fit()
 if(next.mode===2&&(prev.mode!==2||prev.axis!==next.axis||prev.reverse!==next.reverse)){
 orient((next.reverse?['Справа','Снизу','Спереди']:['Слева','Сверху','Сзади'])[next.axis])
 }
 if(next.scenario&&!next.isolated&&(next.scenario!==prev.scenario||prev.isolated)){
 orient(next.viewpoint)
 }
 if(next.isolated&&(!prev.isolated||next.selected!==prev.selected||next.side!==prev.side)){
 const bounds=new T.Box3()
 for(const part of parts)if((next.network&&!next.selected?roleIndex(next.network,part.id)>=0:matches(next.selected,part.id))&&(!next.side||next.side===part.side))bounds.expandByObject(part.mesh)
 if(!bounds.isEmpty()){
 const d=camera.position.clone().sub(controls.target);bounds.getCenter(controls.target);camera.position.copy(controls.target).add(d)
 camera.zoom=Math.min(4,145/bounds.getSize(new V()).length());camera.updateProjectionMatrix();controls.update()
 }
 }else if(prev.isolated&&!next.isolated&&!next.scenario&&next.mode!==2)orient(next.network?.angle)
 updateSlice();paint()
 },
 center(id:number,side:number,axis:number){
 const counts=new Map<number,number>()
 if(!vol)return 0
 for(let k=0;k<size;k++){
 const raw=vol[size+k]
 if(!raw||(raw>51?1:2)!==side||!matches(id,simple(raw)))continue
 const n=[Math.floor(k/44197)-96,k%193-87,113-Math.floor(k/193)%229][axis]
 counts.set(n,(counts.get(n)||0)+1)
 }
 return [...counts].sort((a,b)=>b[1]-a[1])[0]?.[0]??0
 },
 zoom(mult:number){camera.zoom=T.MathUtils.clamp(mult?camera.zoom*mult:1,.42,6);camera.updateProjectionMatrix();draw()},
 orient,
 destroy(){disposed=true;observer.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(move);controls.dispose();canvas.remove()
 for(const {mesh} of parts){mesh.material.dispose();mesh.geometry.dispose()}
 section.geometry.dispose();section.material.dispose();map.dispose();r.dispose()}
 }
}
