import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Box,Layers,ScanLine,Maximize,Minimize,ChevronDown,ChevronRight,Eye,EyeOff,PanelLeftClose,PanelLeftOpen,Search,CircleHelp,RotateCcw,Minus,Plus,SplitSquareHorizontal,Tags,Mouse,X,Scan,ChevronUp,Hand,FlipHorizontal2,MousePointer2} from 'lucide-react'
import '@fontsource-variable/manrope'
import './app.css'
import './learning.css'
import './cases.css'
import './functions.css'
import {functions,FunctionList,FunctionDetail,focusFor,lookup,roleIndex,type BrainFunction} from './functions'
import {cases,CaseList,CasePanel,findCase,matchesQuery,RelevantCases} from './cases'
import {ERP} from './erp'
import {Injury} from './injury'
import {Activity,HeartPulse} from 'lucide-react'
import {regions,groups,lobes,parent,internal} from './catalog'
import {viewer,initial,directions,Settings} from './view'

function caseState(item:typeof cases[number]):Settings{
 return {...initial,mode:4,selected:item.area,side:item.side,alpha:item.area===48?17:100,scenario:item.key,viewpoint:item.direction||(item.side===2?'Справа':'Слева')}
}
const routes=['model','map','slices','erp','trauma']
const groupNames:Record<number,string>={
 101:'Frontal lobe',102:'Parietal lobe',103:'Temporal lobe',104:'Occipital lobe',
 105:'Insular cortex',106:'Cingulate cortex',107:'Deep structures',108:'Cerebellum',109:'Ventricles'
}
function App(){
 const box=useRef<HTMLDivElement>(null),view=useRef<ReturnType<typeof viewer>|null>(null)
 const [s,set]=useState(initial),[err,error]=useState(false),[zoom,setZoom]=useState(100)
 const [sideOpen,toggleSide]=useState(innerWidth>850),[full,setFull]=useState(false)
 const [help,setHelp]=useState(false),[search,query]=useState(''),[menu,open]=useState('')
 const [expanded,expand]=useState([100]),[info,showInfo]=useState(true)
 const [names,setNames]=useState<Record<number,string>>(groupNames)
 const input=useRef<HTMLInputElement>(null)
 const small=()=>innerWidth<=850
 useEffect(()=>{
 const narrow=window.matchMedia('(max-width: 850px)')
 const resize=()=>toggleSide(!narrow.matches)
 narrow.addEventListener('change',resize)
 return ()=>narrow.removeEventListener('change',resize)
 },[])
 const current=s.mode===4?findCase(s.scenario):undefined
 const network=s.network
 const lastFunction=useRef(functions[0])
 function showFunction(item:BrainFunction,id=0){
 lastFunction.current=item
 set({...initial,mode:1,network:item,selected:id,alpha:18,side:item.side,tags:false})
 query('');open('');showInfo(true);toggleSide(!small())
 view.current?.orient(item.angle)
 }
 function anatomy(){
 set({...initial,mode:1})
 query('');open('');showInfo(true);toggleSide(!small())
 view.current?.orient()
 }
 const lastCase=useRef(cases[0])
 function scenario(item:typeof cases[number]){
 lastCase.current=item
 set(caseState(item));query('');open('');showInfo(true)
 if(small())toggleSide(false)
 view.current?.orient(item.direction||(item.side===2?'Справа':'Слева'))
 }
 function byArea(){
 const id=current?.area
 const selected=id===201?101:id===202?103:id||0
 set({...initial,mode:4,selected,alpha:internal(selected)||selected===24?19:100,side:current?.side||0})
 view.current?.orient(current?.side===2?'Справа':'Слева')
 showInfo(true);open('');query('')
 if(small())toggleSide(false)
 }
 const patch=(p:Partial<Settings>)=>set(old=>({...old,...p}))
 function select(id:number,pickedSide?:number){
 showInfo(true);open('')
 if(small())toggleSide(false)
 set(old=>{
 if(old.network){
 const role=old.network.roles[roleIndex(old.network,id)]
 return {...old,selected:role?.id||0,isolated:!!role&&old.isolated}
 }
 if(!id)return old.scenario?{...initial,mode:4}:{...old,selected:0,isolated:false,alpha:old.selected&&old.alpha===19?100:old.alpha}
 const g=parent(id)
 const deep=internal(id)||[16,31,14,36,18,6,12,43,15,24].includes(id)
 return {...old,scenario:undefined,side:pickedSide||old.side,isolated:old.scenario?false:old.isolated,selected:id,alpha:old.mode===2?100:deep?19:old.alpha<=19?100:old.alpha,hidden:old.hidden.filter(h=>h!==id&&h!==g&&!regions[id].ids.includes(h))}
 })
 }
 function reset(){
 if(network){showFunction(network);return}
 set(s.mode===4?{...initial,mode:4}:{...initial});showInfo(true);view.current?.orient();open('');query('');expand([100])}
 function mode(m:number){
 if(m===1){showFunction(lastFunction.current);return}
 if(m===4){
 if(!small())toggleSide(true)
 expand([100]);scenario(cases[0]);return
 }
 set({...initial,mode:m,tags:network?true:s.tags})
 showInfo(true);query('')
 if(network||s.mode===2||s.isolated||m===2||m===4||s.mode===4)view.current?.orient()
 if(small())toggleSide(false)
 open('')
 }
 useEffect(()=>{
 try {view.current=viewer(box.current!,select,setZoom,()=>error(true))}
 catch(e){console.error(e);error(true)}
 // The left hemisphere's raw labels 101 and 102 overlap our group IDs.
 fetch('./labels.tsv').then(r=>r.text()).then(tsv=>{
 const translations={...groupNames}
 for(const row of tsv.split('\n')){
 const [id,name,side]=row.split('\t')
 if(side==='R'&&+id>=1&&+id<=51)translations[+id]=name
 }
 setNames(translations)
 }).catch(()=>setNames(groupNames))
 const listener=()=>setFull(!!document.fullscreenElement)
 document.addEventListener('fullscreenchange',listener)
 return ()=>{view.current?.destroy();document.removeEventListener('fullscreenchange',listener)}
 },[])
 useEffect(()=>{view.current?.update(s)},[s])
 useEffect(()=>{
 const updateRoute=()=>{
 const [page,detail]=location.hash.slice(1).split('/')
 if(page==='map'&&detail==='anatomy'){anatomy();return}
 const fn=page==='map'&&functions.find(f=>f.key===detail)
 if(fn){showFunction(fn);return}
 const example=page==='trauma'?findCase(detail):undefined
 if(example){scenario(example);return}
 const m=routes.indexOf(page)
 if(m>=0)mode(m)
 }
 updateRoute()
 window.addEventListener('hashchange',updateRoute)
 return ()=>window.removeEventListener('hashchange',updateRoute)
 },[])
 useEffect(()=>{
 const hash='#'+routes[s.mode]+(current?'/'+current.key:s.mode===1?'/'+(network?.key||'anatomy'):'')
 if(location.protocol.startsWith('http')&&location.hash!==hash)
 history.replaceState(null,'',hash)
 },[s.mode,current,network])
 useEffect(()=>{
 function key(e:KeyboardEvent){
 if(document.querySelector("dialog[open]"))return
 if(s.mode===3){if(e.key==='Escape')setHelp(false);return}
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
 case 'KeyI':if(network||s.selected)isolate();break
 case 'KeyT':if(network)break;patch({alpha:s.alpha>50?19:100,mode:s.mode===2?0:s.mode});break
 case 'KeyH':if(network)break;if(current){reset();break}if(s.selected)hide(s.selected);break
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
 const functionOptions=network||(q&&s.mode<2)?functions.filter(f=>lookup(f,q)):[]
 const options=cases.filter(c=>matchesQuery(c,q))
 const results=[...groups,...Array.from({length:51},(_,i)=>i+1).filter(id=>id!==11&&id!==23)].filter(id=>(regions[id].name+' '+(names[id]||'')+(id===19?' миндалина':'')).toLowerCase().replaceAll('ё','е').includes(q))
 results.sort((a,b)=>Number(regions[b].name.toLowerCase().startsWith(q))-Number(regions[a].name.toLowerCase().startsWith(q)))
 function chooseAnatomy(id:number){
 if(network)anatomy()
 select(id)
 }
 function onSlice(id:number){
 const right=s.side===2
 const depth=view.current?.center(id,right?2:1,0)??0
 set({...initial,mode:2,axis:0,depth,selected:id,reverse:right})
 query('');open('');showInfo(true)
 if(small())toggleSide(false)
 }
 function firstResult(){
 if(functionOptions.length&&(network||!results.length))showFunction(functionOptions[0],focusFor(functionOptions[0],q))
 else if(s.mode===4&&options.length&&(current||!results.length))scenario(options[0])
 else if(results.length)chooseAnatomy(results[0])
 input.current?.blur()
 }
 const row=(id:number,child=false)=>{
 const reg=regions[id],off=s.hidden.includes(id)||s.hidden.includes(parent(id)),multi=id>100&&reg.ids.length>1&&!q
 return <React.Fragment key={id}><div className={'row '+(s.selected===id?'active ':'')+(off?'off ':'')+(child?'child ':'')+(id>106||id===11?'major':'')}>
 {multi&&id>=107?<button className="arrow" title="Открыть список" onClick={()=>toggle(id)}>{expanded.includes(id)?<ChevronDown/>:<ChevronRight/>}</button>:null}
 <button className="item" onClick={()=>{chooseAnatomy(id);if(cut)patch({depth:view.current?.center(id,s.reverse?2:1,s.axis)??0})}}><i style={{background:reg.color}}/>{reg.name}</button>
 {multi&&id<107&&<button className="arrow" title="Подобласти" onClick={()=>toggle(id)}>{expanded.includes(id)?<ChevronDown/>:<ChevronRight/>}</button>}
 {!network&&s.mode!==2&&<button className="eye" title={(off?'Показать ':'Скрыть ')+reg.name} onClick={()=>hide(s.hidden.includes(parent(id))?parent(id):id)}>{off?<EyeOff/>:<Eye/>}</button>}
 </div>
 {multi&&expanded.includes(id)&&reg.ids.map(x=>row(x,true))}</React.Fragment>
 }
 const slider=(value:number,min:number,max:number,name:string,onChange:(v:number)=>void)=><input type="range" min={min} max={max} style={{'--value':(value-min)*100/(max-min)+'%'} as React.CSSProperties} aria-label={name} value={value} onChange={e=>onChange(+e.target.value)}/>
 const split=s.split>0
 const cut=s.mode===2,trauma=s.mode===4
 return <div id="app" onClick={()=>menu&&open('')}>
 <header>
 <div className="brand"><img src="./brain.svg"/>Нейроатлас</div>
 <nav>{[Box,Layers,ScanLine,Activity,HeartPulse].map((Icon,m)=><button key={m} className={s.mode===m?'chosen':''} onClick={()=>mode(m)}><Icon/>{['3D-модель','Карта','Срезы','ЭЭГ и ERP','Травмы'][m]}</button>)}</nav>
 <div className="spacer"/>
 <button className="help" title="Справка" onClick={()=>setHelp(true)}><CircleHelp/><span>Справка</span></button>
 {document.fullscreenEnabled&&<><b className="rule"/><button title="На весь экран" onClick={()=>full?document.exitFullscreen():document.documentElement.requestFullscreen()}>{full?<Minimize/>:<Maximize/>}</button></>}
 </header>
 {s.mode===3&&<ERP anatomy={id=>{mode(0);select(id)}}/>}
 <main className={network?'functional examples':current?'trauma examples':trauma?'trauma':s.mode===1?'anatomic':''} hidden={s.mode===3}>
 {sideOpen&&<><div className="scrim" onClick={()=>toggleSide(false)}/>
 <aside>
 <div className="heading"><h2>{trauma?'Травмы мозга':s.mode===1?'Карта мозга':'Структуры'}</h2><button title="Свернуть панель" onClick={()=>toggleSide(false)}><PanelLeftClose/></button></div>
 {s.mode===1&&<div className="by map-switch">
 <button aria-pressed={!!network} onClick={()=>showFunction(lastFunction.current)}>Функции</button>
 <button aria-pressed={!network} onClick={anatomy}>Анатомия</button></div>}
 {trauma&&<div className="by"><button aria-pressed={!!current} onClick={()=>scenario(lastCase.current)}>По симптому</button><button aria-pressed={!current} onClick={byArea}>По области</button></div>}
 <label className="search"><Search/><input ref={input} value={search} onKeyDown={e=>{if(e.key==='Enter')firstResult()}} onChange={e=>query(e.target.value)} placeholder={trauma?"Симптом или область…":s.mode<2?"Область или функция…":"Найти структуру…"}/>{search?<button onClick={()=>query('')}><X/></button>:<kbd>/</kbd>}</label>
 <div className="scroll" key={network?'functions':current?'cases':'areas'}>
 {!!functionOptions.length&&<>
 {q&&<div className="function-label">Карта функций</div>}
 <FunctionList items={functionOptions} current={network} q={q} show={showFunction}/>
 {q&&!!results.length&&<div className="function-label">Структуры</div>}</>}
 {trauma&&(current||q)&&<CaseList items={options} active={current?.key} show={scenario}/>}
 {q?(results.length?results.map(id=>row(id)):(!trauma||!options.length)&&!functionOptions.length&&<p>Ничего не найдено</p>):!current&&!network&&<>
 <button className="section" onClick={()=>toggle(100)}>{expanded.includes(100)?<ChevronDown/>:<ChevronRight/>}Кора полушарий</button>
 {expanded.includes(100)&&lobes.map(id=>row(id))}
 <div className="line"/>
 {[107,108,11,109].map(id=>row(id))}
 </>}
 </div>
 {network?<div className="case-foot">Выберите функцию, затем нажмите на цветную область или её название.</div>:current?<div className="case-foot">Выберите пример или нажмите на участок мозга, чтобы перейти к его описанию.</div>:<div className="controls">
 {cut?<><div className="rangeTitle">Глубина среза <em>{s.depth} мм</em></div>{slider(s.depth,[-74,-82,-100][s.axis],[74,78,100][s.axis],'Глубина среза',depth=>patch({depth}))}</>:<>
 <div className="rangeTitle">Непрозрачность коры <em>{s.alpha}%</em></div>
 {slider(s.alpha,0,100,'Непрозрачность коры',alpha=>patch({alpha,isolated:false}))}
 <button className="toggle" role="switch" aria-checked={s.tags} onClick={()=>patch({tags:!s.tags})}><Tags/> Подписи <span className={s.tags?'switch on':'switch'}/></button></>}
 </div>}</aside></>}
 <section className="stage">
 <div className="viewport" ref={box} onPointerDown={()=>open('')}>
 <div className="loading">{err?'Не удалось открыть модель. Проверьте поддержку WebGL 2 и обновите страницу.':'Загружаем модель…'}</div>
 <div hidden className="tip"/>
 {[101,102,103,108].map(id=><button hidden className="pin" data-id={id} key={id} onClick={()=>select(id)}><svg width="1" height="1" overflow="visible"><path/><circle r="4"/></svg>{regions[id].name}</button>)}
 <div className="axes">{['П','В','З'].map((l,i)=><div key={i}><span>{l}</span></div>)}</div>
 </div>
 <div className="topleft">
 {!sideOpen&&<button className="glass" title={trauma?"Симптомы и области":s.mode===1?"Карта мозга":"Структуры"} onClick={()=>toggleSide(true)}><PanelLeftOpen/>{trauma&&<span>Выбрать</span>}{s.mode===1&&<span>{network?'Функции':'Карта'}</span>}</button>}
 <button className="glass view" onClick={e=>{e.stopPropagation();open(menu==='view'?'':'view')}}><Box/>Ракурс <ChevronDown/></button>
 {menu==='view'&&<div className="dropdown">{Object.keys(directions).map(name=><button key={name} onClick={()=>view.current?.orient(name)}>{name}</button>)}</div>}
 </div>
 {current||network?<div className="topright glass"><button onClick={isolate}><Scan/>{s.isolated?'Вернуть мозг':'Изолировать'}</button></div>:!cut?<div className="topright glass" aria-label="Полушария">{['Оба','Левое','Правое'].map((label,side)=><button className={s.side===side?'chosen':''} key={label} onClick={()=>{patch({side,split:0});if(trauma&&!s.isolated)view.current?.orient(side===2?'Справа':'Слева')}}>{label}</button>)}</div>:
 <div className="planes glass">{['Сагиттальный','Аксиальный','Корональный'].map((name,axis)=><button key={axis} className={s.axis===axis?'chosen':''} onClick={()=>patch({axis,depth:s.selected?view.current?.center(s.selected,s.reverse?2:1,axis)??0:0})}>{name}</button>)}</div>}
 {cut&&<div className="depth glass"><label>Срез <em>{s.depth} мм</em></label>{slider(s.depth,[-74,-82,-100][s.axis],[74,78,100][s.axis],'Срез',depth=>patch({depth}))}<button title="Обратить срез" onClick={()=>patch({reverse:!s.reverse})}><FlipHorizontal2/></button></div>}
 {split&&<div className="depth glass"><label>Расстояние</label>{slider(s.split,0,100,'Расстояние',split=>patch({split}))}</div>}
 {trauma&&!region&&<div className="traumaPrompt glass">Выберите область на модели или в списке, чтобы узнать о последствиях травмы.</div>}
 {network&&<div className="marker-caption function-caption">{network.side===1?'Левое полушарие':network.side===2?'Правое полушарие':'Оба полушария'} · {network.roles.find(r=>r.id===s.selected)?.name||network.name}</div>}
 {current&&<div className="marker-caption"><span/>{current.landmark}</div>}
 {!current&&!network&&region&&<article key={s.selected} className={info?'':'mini'}>
 <div className="heading"><button onClick={()=>showInfo(!info)}>{info?<ChevronDown/>:<ChevronUp/>}<strong>{region.name}</strong></button><button title="Закрыть" onClick={()=>select(0)}><X/></button></div>
 {info&&<>{names[s.selected]&&<small>{names[s.selected]}</small>}{!trauma&&<p>{region.text}</p>}
 <div className="actions"><button onClick={isolate}><Scan/>{s.isolated?'Вернуть мозг':'Изолировать'}</button>
 {!cut&&<button onClick={()=>onSlice(s.selected)}><ScanLine/>На срезе</button>}</div>{trauma&&<><RelevantCases id={s.selected} show={scenario}/><Injury id={s.selected} side={s.side}/></>}</>}
 </article>}
 <div className="toolbar glass">
 <button title="Отдалить" onClick={()=>view.current?.zoom(.8)}><Minus/></button><button title="Исходный масштаб" onClick={()=>view.current?.zoom(0)}>{zoom}%</button><button title="Приблизить" onClick={()=>view.current?.zoom(1.25)}><Plus/></button>
 <b className="rule"/>
 {!cut&&!current&&!network&&<><button className={split?'lit':''} title="Раздвинуть полушария" onClick={()=>{patch({split:split?0:85,side:0,isolated:false});view.current?.orient(split?'Слева':'Спереди')}}><SplitSquareHorizontal/></button>
 <button className={s.alpha<55?'lit':''} title="Показать внутренние структуры" onClick={()=>patch({alpha:s.alpha<55?100:19,isolated:false})}><Layers/></button><b className="rule"/></>}
 <button title="Сбросить вид" onClick={reset}><RotateCcw/>{trauma&&<span>Сбросить</span>}{network&&<span>Все области</span>}</button>
 </div>
 <div className="hints"><span><Mouse/>Вращение</span><span><Hand/>Перемещение ПКМ</span><span><MousePointer2/>Выбор области</span></div>
 </section>
 {network&&<FunctionDetail key={network.key} item={network} selected={s.selected} focus={select} slice={onSlice} injury={key=>{const c=findCase(key);if(c)scenario(c)}}/>}
 {current&&<CasePanel key={current.key} item={current} show={scenario} close={byArea}/>}
 </main>
 {help&&<div className="modal" onClick={()=>setHelp(false)}><div role="dialog" onClick={e=>e.stopPropagation()}>
 <div className="heading"><h2>Как исследовать мозг</h2><button title="Закрыть" onClick={()=>setHelp(false)}><X/></button></div>
 <p><b>Карта.</b> В разделе «Функции» выберите задачу и нажмите на цветную область, чтобы оставить только её. «Все области» возвращает сеть целиком. В разделе «Анатомия» цвета обозначают доли.</p>
 <p><b>ЭЭГ и ERP.</b> Выберите компонент и электрод, передвиньте время или включите воспроизведение. Кнопка «Вернуть» восстанавливает только исходный электрод. «Сбросить» возвращает также время пика и исходную волну. Шкала показывает время от стимула, для ERN — от ответа.</p>
 <p><b>Травмы.</b> Сравните примеры с нарушением и без него. Выберите «По области» или нажмите на мозг, чтобы открыть карточку участка. Переключите полушарие для примеров с учётом стороны. «На срезе» открывает обычный анатомический режим.</p>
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
