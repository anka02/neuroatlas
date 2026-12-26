import * as T from 'three'
export async function binary(file:string){
 const r=await fetch('./'+file+'.gz')
 if(!r.ok||!r.body)throw Error('Ошибка загрузки')
 const input=await r.arrayBuffer(); if(new Uint8Array(input)[0]!==31)return input; return new Response(new Blob([input]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
export async function meshes(){
 const buf=await binary('meshes')
 let p=0
 const list=[]
 while(p<buf.byteLength){
 const [id,n,m]=new Uint32Array(buf,p,3);p+=12
 const vals=new Uint16Array(buf,p,n*4);p+=n*8
 const pos=new Float32Array(n*3), colors=new Float32Array(n*3), labels=new Uint8Array(n)
 for(let i=0;i<n;i++){
 const j=i*4
 pos[i*3]=vals[j]/100-96;pos[i*3+1]=vals[j+2]/100-87;pos[i*3+2]=113-vals[j+1]/100
 const a=(vals[j+3]&255)/255
 labels[i]=vals[j+3]>>8
 colors.set([a,a**1.2,a**1.2],i*3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 geo.setAttribute('color',new T.BufferAttribute(colors,3))
 geo.setIndex(new T.BufferAttribute(new Uint32Array(buf,p,3*m),1));p+=m*12
 geo.computeVertexNormals()
 list.push({id,geo,labels})
 }
 return list
}
