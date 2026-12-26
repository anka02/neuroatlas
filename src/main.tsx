import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Box,Layers,ScanLine,Maximize,Minimize,ChevronDown,ChevronRight,Eye,EyeOff,PanelLeftClose,PanelLeftOpen,Search,CircleHelp,RotateCcw,Minus,Plus,SplitSquareHorizontal,Tags,Mouse,X,Scan,ChevronUp,Hand,FlipHorizontal2,MousePointer2} from 'lucide-react'
import '@fontsource-variable/manrope'
import './app.css'
import {regions,groups,lobes,parent,internal} from './catalog'
import {viewer,initial,directions,Settings} from './view'

function App(){
 const box=useRef<HTMLDivElement>(null),view=useRef<ReturnType<typeof viewer>|null>(null)
 const [s,set]=useState(initial),[err,error]=useState(false),[zoom,setZoom]=useState(100)
 const [sideOpen,toggleSide]=useState(innerWidth>850),[full,setFull]=useState(false)
 const [help,setHelp]=useState(false),[search,query]=useState(''),[menu,open]=useState('')
 const [expanded,expand]=useState([100]),[info,showInfo]=useState(true)
 const [names,setNames]=useState<string[]>([])
 const input=useRef<HTMLInputElement>(null)
 const small=()=>innerWidth<=850
 const patch=(p:Partial<Settings>)=>set(old=>({...old,...p}))
 function select(id:number){
 showInfo(true);open('')
 if(small())toggleSide(false)
 set(old=>{
 if(!id)return {...old,selected:0,isolated:false,alpha:old.selected&&old.alpha===19?100:old.alpha}
 const g=parent(id)
 const deep=internal(id)||[16,31,14,36,18,6,12,43,15,24].includes(id)
 return {...old,selected:id,alpha:old.mode===2?100:deep?19:old.alpha<=19?100:old.alpha,hidden:old.hidden.filter(h=>h!==id&&h!==g&&!regions[id].ids.includes(h))}
 })
 }
 function reset(){set({...initial});view.current?.orient();open('');query('');expand([100])}
 function mode(m:number){
 set({...initial,mode:m,tags:s.tags})
 if(s.mode===2||s.isolated||m===2)view.current?.orient()
 if(small())toggleSide(false)
 open('')
 }
 useEffect(()=>{
 try {view.current=viewer(box.current!,select,setZoom,()=>error(true))}
 catch(e){console.error(e);error(true)}
 fetch('./labels.tsv').then(r=>r.text()).then(t=>setNames(t.split('\n').map(l=>l.split('\t')[1])))
 const listener=()=>setFull(!!document.fullscreenElement)
 document.addEventListener('fullscreenchange',listener)
 return ()=>{view.current?.destroy();document.removeEventListener('fullscreenchange',listener)}
 },[])
 useEffect(()=>{view.current?.update(s)},[s])
 useEffect(()=>{
 function key(e:KeyboardEvent){
 if(e.key==='Escape'){
 if(help)setHelp(false)
 else if(menu)open('')
 else if(search){query('');input.current?.blur()}
 else if(s.isolated)patch({isolated:false})
 else if(small()&&sideOpen)toggleSide(false)
 else select(0)
 return
 }
 if(e.target instanceof HTMLInputElement||e.ctrlKey||e.metaKey||e.altKey||help)return
 switch(e.code){
 case 'Slash':e.preventDefault();toggleSide(true);setTimeout(()=>input.current?.focus());break
 case 'KeyR':reset();break
 case 'KeyC':mode(s.mode===2?0:2);break
 case 'KeyI':if(s.selected)isolate();break
 case 'KeyT':patch({alpha:s.alpha>50?19:100,mode:s.mode===2?0:s.mode});break
 case 'KeyH':if(s.selected)hide(s.selected);break
 }
 }
 window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
 })
 function isolate(){
 patch({isolated:!s.isolated,mode:s.mode===2?0:s.mode,split:0})
 }
 function hide(id:number){
 const isOff=s.hidden.includes(id)
 const clear=s.selected===id||parent(s.selected)===id
 patch({hidden:isOff?s.hidden.filter(v=>v!==id):[...s.hidden,id],...(clear?{selected:0,isolated:false}:{}),...(clear&&s.alpha===19?{alpha:100}:{})})
 }
 const toggle=(id:number)=>expand(expanded.includes(id)?expanded.filter(x=>x!==id):[...expanded,id])
 const region=regions[s.selected]
 const q=search.trim().toLowerCase().replaceAll('ё','е')
 const results=[...groups,...Array.from({length:51},(_,i)=>i+1).filter(id=>id!==11&&id!==23)].filter(id=>(regions[id].name+' '+(names[id]||'')+(id===19?' миндалина':'')).toLowerCase().replaceAll('ё','е').includes(q))
 results.sort((a,b)=>Number(regions[b].name.toLowerCase().startsWith(q))-Number(regions[a].name.toLowerCase().startsWith(q)))
 const row=(id:number,child=false)=>{
 const reg=regions[id],off=s.hidden.includes(id)||s.hidden.includes(parent(id)),multi=id>100&&reg.ids.length>1&&!q
 return <React.Fragment key={id}><div className={'row '+(s.selected===id?'active ':'')+(off?'off ':'')+(child?'child ':'')+(id>106||id===11?'major':'')}>
 {multi&&id>=107?<button className="arrow" title="Открыть список" onClick={()=>toggle(id)}>{expanded.includes(id)?<ChevronDown/>:<ChevronRight/>}</button>:null}
 <button className="item" onClick={()=>{select(id);if(cut)patch({depth:view.current?.center(id,s.reverse?2:1,s.axis)??0})}}><i style={{background:reg.color}}/>{reg.name}</button>
 {multi&&id<107&&<button className="arrow" title="Подобласти" onClick={()=>toggle(id)}>{expanded.includes(id)?<ChevronDown/>:<ChevronRight/>}</button>}
 {s.mode!==2&&<button className="eye" title={(off?'Показать ':'Скрыть ')+reg.name} onClick={()=>hide(s.hidden.includes(parent(id))?parent(id):id)}>{off?<EyeOff/>:<Eye/>}</button>}
 </div>
 {multi&&expanded.includes(id)&&reg.ids.map(x=>row(x,true))}</React.Fragment>
 }
 const slider=(value:number,min:number,max:number,name:string,onChange:(v:number)=>void)=><input type="range" min={min} max={max} style={{'--value':(value-min)*100/(max-min)+'%'} as React.CSSProperties} aria-label={name} value={value} onChange={e=>onChange(+e.target.value)}/>
 const split=s.split>0
 const cut=s.mode===2
 return <div id="app" onClick={()=>menu&&open('')}>
 <header>
 <div className="brand"><img src="./brain.svg"/>Нейроатлас</div>
 <nav>{[Box,Layers,ScanLine].map((Icon,m)=><button key={m} className={s.mode===m?'chosen':''} onClick={()=>mode(m)}><Icon/>{['3D-модель','Карта','Срезы'][m]}</button>)}</nav>
 <div className="spacer"/>
 <button className="help" title="Справка" onClick={()=>setHelp(true)}><CircleHelp/><span>Справка</span></button>
 {document.fullscreenEnabled&&<><b className="rule"/><button title="На весь экран" onClick={()=>full?document.exitFullscreen():document.documentElement.requestFullscreen()}>{full?<Minimize/>:<Maximize/>}</button></>}
 </header>
 <main>
 {sideOpen&&<><div className="scrim" onClick={()=>toggleSide(false)}/>
 <aside>
 <div className="heading"><h2>Структуры</h2><button title="Свернуть панель" onClick={()=>toggleSide(false)}><PanelLeftClose/></button></div>
 <label className="search"><Search/><input ref={input} value={search} onKeyDown={e=>{if(e.key==='Enter'&&results.length){select(results[0]);input.current?.blur()}}} onChange={e=>query(e.target.value)} placeholder="Найти структуру…"/>{search?<button onClick={()=>query('')}><X/></button>:<kbd>/</kbd>}</label>
 <div className="scroll">
 {q?(results.length?results.map(id=>row(id)):<p>Ничего не найдено</p>):<>
 <button className="section" onClick={()=>toggle(100)}>{expanded.includes(100)?<ChevronDown/>:<ChevronRight/>}Кора полушарий</button>
 {expanded.includes(100)&&lobes.map(id=>row(id))}
 <div className="line"/>
 {[107,108,11,109].map(id=>row(id))}
 </>}
 </div>
 <div className="controls">
 {cut?<><div className="rangeTitle">Глубина среза <em>{s.depth} мм</em></div>{slider(s.depth,[-74,-82,-100][s.axis],[74,78,100][s.axis],'Глубина среза',depth=>patch({depth}))}</>:<>
 <div className="rangeTitle">Непрозрачность коры <em>{s.alpha}%</em></div>
 {slider(s.alpha,0,100,'Непрозрачность коры',alpha=>patch({alpha,isolated:false}))}
 <button className="toggle" role="switch" aria-checked={s.tags} onClick={()=>patch({tags:!s.tags})}><Tags/> Подписи <span className={s.tags?'switch on':'switch'}/></button></>}
 </div></aside></>}
 <section className="stage">
 <div className="viewport" ref={box} onPointerDown={()=>open('')}>
 <div className="loading">{err?'Не удалось открыть модель. Проверьте поддержку WebGL 2 и обновите страницу.':'Загружаем модель…'}</div>
 <div hidden className="tip"/>
 {[101,102,103,108].map(id=><button hidden className="pin" data-id={id} key={id} onClick={()=>select(id)}><svg width="1" height="1" overflow="visible"><path/><circle r="4"/></svg>{regions[id].name}</button>)}
 <div className="axes">{['П','В','З'].map((l,i)=><div key={i}><span>{l}</span></div>)}</div>
 </div>
 <div className="topleft">
 {!sideOpen&&<button className="glass" title="Структуры" onClick={()=>toggleSide(true)}><PanelLeftOpen/></button>}
 <button className="glass view" onClick={e=>{e.stopPropagation();open(menu==='view'?'':'view')}}><Box/>Ракурс <ChevronDown/></button>
 {menu==='view'&&<div className="dropdown">{Object.keys(directions).map(name=><button key={name} onClick={()=>view.current?.orient(name)}>{name}</button>)}</div>}
 </div>
 {!cut?<div className="topright glass" aria-label="Полушария">{['Оба','Левое','Правое'].map((label,side)=><button className={s.side===side?'chosen':''} key={label} onClick={()=>patch({side,split:0})}>{label}</button>)}</div>:
 <div className="planes glass">{['Сагиттальный','Аксиальный','Корональный'].map((name,axis)=><button key={axis} className={s.axis===axis?'chosen':''} onClick={()=>patch({axis,depth:s.selected?view.current?.center(s.selected,s.reverse?2:1,axis)??0:0})}>{name}</button>)}</div>}
 {cut&&<div className="depth glass"><label>Срез <em>{s.depth} мм</em></label>{slider(s.depth,[-74,-82,-100][s.axis],[74,78,100][s.axis],'Срез',depth=>patch({depth}))}<button title="Обратить срез" onClick={()=>patch({reverse:!s.reverse})}><FlipHorizontal2/></button></div>}
 {split&&<div className="depth glass"><label>Расстояние</label>{slider(s.split,0,100,'Расстояние',split=>patch({split}))}</div>}
 {region&&<article className={info?'':'mini'}>
 <div className="heading"><button onClick={()=>showInfo(!info)}>{info?<ChevronDown/>:<ChevronUp/>}<strong>{region.name}</strong></button><button title="Закрыть" onClick={()=>select(0)}><X/></button></div>
 {info&&<>{names[s.selected]&&<small>{names[s.selected]}</small>}<p>{region.text}</p>
 <div className="actions"><button onClick={isolate}><Scan/>{s.isolated?'Вернуть мозг':'Изолировать'}</button>
 {!cut&&<button onClick={()=>patch({mode:2,axis:0,depth:view.current?.center(s.selected,s.side||1,0)??0,alpha:100,split:0,hidden:[],isolated:false,side:0,reverse:s.side===2})}><ScanLine/>На срезе</button>}</div></>}
 </article>}
 <div className="toolbar glass">
 <button title="Отдалить" onClick={()=>view.current?.zoom(.8)}><Minus/></button><button title="Исходный масштаб" onClick={()=>view.current?.zoom(0)}>{zoom}%</button><button title="Приблизить" onClick={()=>view.current?.zoom(1.25)}><Plus/></button>
 <b className="rule"/>
 {!cut&&<><button className={split?'lit':''} title="Раздвинуть полушария" onClick={()=>{patch({split:split?0:85,side:0,isolated:false});view.current?.orient(split?'Слева':'Спереди')}}><SplitSquareHorizontal/></button>
 <button className={s.alpha<55?'lit':''} title="Показать внутренние структуры" onClick={()=>patch({alpha:s.alpha<55?100:19,isolated:false})}><Layers/></button><b className="rule"/></>}
 <button title="Сбросить вид" onClick={reset}><RotateCcw/></button>
 </div>
 <div className="hints"><span><Mouse/>Вращение</span><span><Hand/>Перемещение ПКМ</span><span><MousePointer2/>Выбор области</span></div>
 </section>
 </main>
 {help&&<div className="modal" onClick={()=>setHelp(false)}><div role="dialog" onClick={e=>e.stopPropagation()}>
 <div className="heading"><h2>Как исследовать мозг</h2><button title="Закрыть" onClick={()=>setHelp(false)}><X/></button></div>
 <p>Потяните модель, чтобы повернуть её. Колесо меняет масштаб, правая кнопка перемещает модель. На сенсорном экране используйте один или два пальца.</p>
 <p>Нажмите на структуру или найдите её по названию. Для первого знакомства выберите гиппокамп, затем «Изолировать». В режиме «Срезы» меняйте плоскость и глубину. Нажмите на размеченную ткань, чтобы прочитать описание.</p>
 <p><kbd>/</kbd> Поиск　 <kbd>I</kbd> Изоляция　 <kbd>T</kbd> Прозрачность　 <kbd>C</kbd> Срезы　 <kbd>R</kbd> Сброс</p>
 <hr/><h3>О модели</h3>
 <p>Учебная реконструкция усреднённого симметричного МРТ MNI152 2009c с шагом 1 мм. На сглаженной поверхности используется ближайшая метка коры. На срезе — разметка CerebrA. Не все ткани размечены. Глубина отсчитывается от центра модели. Борозды сглажены, рельеф мозжечка показан условно. Оси показывают направление вправо (П), вверх (В) и назад (З). Модель не предназначена для диагностики.</p>
 <p><a href="https://doi.org/10.12751/g-node.be5e62" target="_blank">CerebrA · Manera и др., CC0</a>　<a href="./MNI-LICENSE.txt" target="_blank">Лицензия MNI</a>　<a href="https://www.ninds.nih.gov/health-information/public-education/brain-basics/brain-basics-know-your-brain" target="_blank">О функциях мозга</a></p>
 </div></div>}
 </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
