import {useEffect,useState} from 'react'
import {Activity,ArrowUpRight,BookOpen,Box,Pause,Play,RotateCcw} from 'lucide-react'
import {regions} from './catalog'

const pmc=(id:number)=>'https://pmc.ncbi.nlm.nih.gov/articles/PMC'+id+'/'
const core=pmc(7909723)
type ResponseModel={
 name:string; title:string; interval:[number,number]; peak:number; amplitude:number; width:number
 sites:string[]; distribution:string; task:string; process:string; compare:string
 tissue?:number; source?:string; more?:string
}
const models:ResponseModel[]=[
 {name:'MMN',title:'Изменение звука',interval:[125,225],peak:180,amplitude:-3,width:36,sites:['FCz'],
 distribution:'Лобно-центральные отведения',
 task:'После серии одинаковых звуков внезапно звучит более длинный. Сравнивают ответы на изменённый и обычный звук.',
 process:'Слуховая система замечает расхождение с повторяющейся последовательностью даже без задания считать звуки.',
 compare:'Чем легче различить звуки, тем заметнее может быть отрицательная разность. Важны слух, громкость и частота повторения.',
 tissue:45,more:pmc(4064992)},
 {name:'N170',title:'Восприятие лиц',interval:[110,150],peak:132,amplitude:-5,width:22,sites:['PO8','PO7'],
 distribution:'Боковые затылочно-височные отведения',
 task:'Участнику показывают лица и автомобили. В ERP CORE ответы на лица сравнивали с ответами на автомобили в PO8.',
 process:'Ранний этап зрительной обработки лица. Название историческое. В выбранном эксперименте пик наступал раньше 170 мс.',
 compare:'На результат влияют ориентация лица и свойства изображения. Один пик не показывает, узнаёт ли человек знакомое лицо.',
 tissue:24,more:pmc(6508977)},
 {name:'P300',title:'Обнаружение цели',interval:[300,600],peak:410,amplitude:7,width:86,sites:['Pz'],
 distribution:'Теменные отведения по средней линии',
 task:'В потоке частых букв нужно заметить редкую целевую букву. Здесь показана P3b — разность ответов на редкие и частые стимулы.',
 process:'Связана с вниманием к значимому событию и обновлением представления о текущей задаче. У P3a другая картина распределения.',
 compare:'При более трудном различении букв пик может запаздывать. На амплитуду влияют редкость цели, внимание и усталость.',
 tissue:102,more:pmc(2715154)},
 {name:'N400',title:'Смысл и контекст',interval:[300,500],peak:400,amplitude:-6,width:72,sites:['CPz'],
 distribution:'Центрально-теменные отведения',
 task:'«Она пила горячий чай» и «Она пила горячий стул». Сравнивают ответ на неожиданное и ожидаемое последнее слово.',
 process:'Отражает, как мозг обрабатывает значение слова с учётом контекста. Сходный эффект вызывают и осмысленные изображения.',
 compare:'Неожиданное слово обычно вызывает более отрицательный ответ. При предсказуемом продолжении разница может уменьшиться. Это само по себе не признак нарушения речи.',
 tissue:28,more:pmc(4052444)},
 {name:'P500',title:'Поздняя позитивность',interval:[472,528],peak:500,amplitude:4,width:58,sites:['CPz'],
 distribution:'Центрально-теменные отведения, на схеме выбран пример',
 task:'В опыте Carretié и соавторов после подсказки предъявляли эмоционально окрашенные или нейтральные изображения.',
 process:'Авторы назвали P500 медленное положительное отклонение около 500 мс после целевого изображения. Здесь показано окно анализа именно этой работы.',
 compare:'Амплитуду сравнивают между условиями одной задачи. В другой статье название P500 может относиться к иному эффекту. Для интерпретации нужен протокол.',
 tissue:31,source:'https://www.ucm.es/data/cont/docs/114-2015-01-22-JOCN01_Carretie.pdf'},
 {name:'P600',title:'Пересмотр структуры фразы',interval:[500,800],peak:625,amplitude:5,width:95,sites:['Pz'],
 distribution:'Часто задние теменные отведения',
 task:'«Она читает» и «Она читают». Сравнивают ответ на глагол с нарушением согласования и без него.',
 process:'Поздняя положительная волна может сопровождать пересмотр структуры и смысла фразы при неожиданном продолжении.',
 compare:'Выраженность зависит от инструкции, типа несоответствия и сложности фразы. По P600 нельзя определить конкретную речевую зону.',
 source:pmc(5693972)},
 {name:'ERN',title:'Контроль ошибок',interval:[0,100],peak:55,amplitude:-6,width:30,sites:['FCz'],
 distribution:'Лобно-центральные отведения',
 task:'Нужно быстро нажать клавишу по направлению центральной стрелки. Сравнивают ошибочные и верные ответы. Ноль на шкале — нажатие клавиши.',
 process:'Ранний отрицательный ответ, связанный с обнаружением ошибки при выполнении действия.',
 compare:'Влияют значимость ошибки и баланс между скоростью и точностью. Если ошибок мало, усреднённый ответ менее надёжен.'}
]

const electrodes:Record<string,[number,number]>={
 Fp1:[-29,-79],Fp2:[29,-79],F7:[-72,-48],F3:[-37,-44],Fz:[0,-48],F4:[37,-44],F8:[72,-48],
 FCz:[0,-24],T7:[-86,0],C3:[-43,0],Cz:[0,0],C4:[43,0],T8:[86,0],CPz:[0,24],
 P7:[-72,47],P3:[-37,44],Pz:[0,48],P4:[37,44],P8:[72,47],PO7:[-55,68],PO8:[55,68],O1:[-25,82],O2:[25,82]
}
const positive='#ffa28d',negative='#8caaff'
const signed=(n:number)=>(n>.049?'+':'')+(Math.abs(n)<.05?0:n).toFixed(1).replace('.',',')
const color=(value:number)=>value>0?positive:negative
function weight(model:ResponseModel,site:string){
 const [x,y]=electrodes[site]
 return Math.max(...model.sites.map((ref,i)=>{
 const [u,v]=electrodes[ref]
 return (i?.8:1)*Math.exp(-((x-u)**2+(y-v)**2)/(2*38**2))
 }))
}
function Scalp({model,site,choose,value}:{model:ResponseModel,site:string,choose:(key:string)=>void,value:number}){
 return <svg className="scalp" viewBox="-125 -124 250 246" aria-label="Учебная схема расположения электродов, вид сверху">
 <defs>
 <clipPath id="head"><circle r="99"/></clipPath>
 <radialGradient id="field"><stop stopColor={color(value)}/><stop offset="42%" stopColor={color(value)} stopOpacity=".5"/><stop offset="100%" stopColor={color(value)} stopOpacity="0"/></radialGradient>
 </defs>
 <path d="M-14 -99 L-4 -113 Q0 -118 4 -113 L14 -99 M-99 -16 Q-114 -23 -111 3 Q-109 23 -98 17 M99 -16 Q114 -23 111 3 Q109 23 98 17" stroke="#82859e" fill="none" strokeWidth="1.2"/>
 <circle r="100" fill="#222739" stroke="#9094ad"/>
 <g clipPath="url(#head)">{model.sites.map((el,i)=><circle key={el} cx={electrodes[el][0]} cy={electrodes[el][1]} r="96" opacity={Math.min(.92,Math.abs(value)/8)*(i?.8:1)} fill="url(#field)"/>)}</g>
 <g fill="none" stroke="#e0e3ff" opacity=".23" strokeWidth=".55" strokeDasharray="2 2">
 <path d="M0 -100 V100 M-100 0 H100 M-87 -49 Q0 -35 87 -49 M-87 49 Q0 35 87 49 M-30 -94 Q-58 0 -30 94 M30 -94 Q58 0 30 94"/>
 <circle r="86"/></g>
 {Object.entries(electrodes).map(([name,[x,y]])=><g key={name} transform={`translate(${x} ${y})`} onClick={()=>choose(name)} role="button" aria-label={'Электрод '+name} aria-pressed={name===site} tabIndex={0}
 onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(name)}}}>
 <circle r="11" fill="transparent"/>
 {name===model.sites[0]&&site!==name&&<circle r="9" stroke="#9ffae1" strokeWidth="1.3" strokeDasharray="2 1.4" fill="none"/>}{name===site&&<circle r="10" stroke="white" fill="#101426aa" strokeWidth="1"/>}
 <circle r={name===site?3.5:2.1} fill="#fbfaff"/>
 <text y={name===site? -13:-5.5}>{name}</text></g>)}
 <text x="-119" y="2">Л</text><text x="119" y="2">П</text>
 </svg>
}
const choices=['Исходная','Слабее','Сильнее','Позже']
export function ERP({anatomy}:{anatomy:(id:number)=>void}){
 const [model,pick]=useState(models[3])
 const [site,choose]=useState('CPz'),[time,seek]=useState(400)
 const [effect,setEffect]=useState(0),[running,play]=useState(false)
 const response=model.name==='ERN',end=response?400:900,start=-100
 const peak=model.peak+(effect===3?80:0)
 const gain=[1,.5,1.4,1][effect]
 const factor=weight(model,site)
 const wave=(t:number,modified:boolean)=>model.amplitude*(modified?gain:1)*Math.exp(-.5*((t-(modified?peak:model.peak))/model.width)**2)
 const path=(modified:boolean)=>Array.from({length:201},(_,i)=>{
 const t=start+(end-start)*i/200
 return (i?'L':'M')+(40+i*3.1).toFixed(1)+' '+(94-7.5*factor*wave(t,modified)).toFixed(2)
 }).join('')
 const x=(t:number)=>40+(t-start)/(end-start)*620
 const value=wave(time,true)*factor
 function change(m:ResponseModel){
 pick(m);choose(m.sites[0]);seek(m.peak);play(false);setEffect(0)
 }
 useEffect(()=>{
 if(!running)return
 const interval=window.setInterval(()=>seek(t=>Math.min(end,t+5)),33)
 return ()=>clearInterval(interval)
 },[running,end])
 useEffect(()=>{if(time>=end)play(false)},[time,end])
 const [a,b]=model.interval
 return <div className="erp">
 <div className="erp-list">
 <h2>Компоненты ERP</h2>
 <div>{models.map(m=><button key={m.name} aria-pressed={m===model} onClick={()=>change(m)}>
 <Activity style={{color:color(m.amplitude)}}/><span><b>{m.name}</b><small>{m.title}</small></span></button>)}</div>
 <p>ERP — изменения электрического потенциала, которые видны при усреднении ЭЭГ относительно события.</p>
 </div>
 <div className="experiment">
 <div className="exp-title"><span><strong>{model.name}</strong> · {model.title}</span><button className="reset-erp" title="Восстановить электрод, волну и время пика" onClick={()=>change(model)}><RotateCcw/>Сбросить {model.name}</button></div>
 <div className="topography">
 <Scalp site={site} choose={choose} model={model} value={wave(time,true)}/>
 <div className="reading">
 <span>Электрод {site}</span><strong style={{color:color(value)}}>{signed(value)} мкВ</strong>
 {effect>0&&<div className="difference">В этот момент исходно {signed(wave(time,false)*factor)} мкВ</div>}
 <button className="home-site" disabled={site===model.sites[0]} onClick={()=>choose(model.sites[0])}>
 {site===model.sites[0]?'Исходный':'Вернуть'} {model.sites[0]}</button>
 <p>Вид сверху, нос вверху. Выберите электрод на схеме.</p>
 <div className="scale"/><div className="ends"><span>−</span><span>0</span><span>+</span></div>
 </div></div>
 <div className="chart">
 <div className="line-title"><b>{site} · мкВ</b><span>Окно {a}–{b} мс</span></div>
 <svg className="trace" viewBox="0 0 680 198" onClick={e=>{
 const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse())
 play(false);seek(Math.min(end,Math.max(start,Math.round(start+(pt.x-40)*(end-start)/620))))
 }} aria-label="Модель волны ERP, положительное направление вверх">
 <rect x={x(a)} y="12" width={x(b)-x(a)} height="163" rx="4" fill="#af9afe" opacity=".1"/>
 {[-10,-5,0,5,10].map(v=><g key={v}><text x="28" y={99-7.5*v} textAnchor="end">{v}</text><path d={`M40 ${94-7.5*v} H660`} stroke={v?'#ffffff14':'#ffffff47'}/></g>)}
 {Array.from({length:response?6:11},(_,i)=>start+i*100).map(t=><g key={t}>
 <path d={`M${x(t)} 12 V175`} stroke={t?'#ffffff0d':'#ffffff55'} strokeDasharray="4 4"/>
 <text x={x(t)} y="193" textAnchor="middle">{t}</text></g>)}
 {effect>0&&<path d={path(false)} fill="none" stroke="#deddee" strokeWidth="2" strokeDasharray="5 5"/>}
 <path d={path(true)} fill="none" stroke={color(model.amplitude)} strokeWidth="3" strokeLinecap="round"/>
 <path d={`M${x(time)} 10 V175`} stroke="#e1ddff" strokeWidth="1.2"/>
 <circle cx={x(time)} cy={94-7.5*value} r="5" stroke="white" fill={color(model.amplitude)}/>
 </svg>
 <div className="transport"><button title={running?'Пауза':'Воспроизвести'} onClick={()=>{if(!running&&(time===end||time===peak))seek(start);play(!running)}}>{running?<Pause/>:<Play/>}</button>
 <input aria-label="Время ERP" type="range" min={start} max={end} value={time} onChange={e=>{play(false);seek(+e.target.value)}} style={{'--value':(time-start)*100/(end-start)+'%'} as React.CSSProperties}/>
 <b>{time} мс</b><button title="Перейти к пику" onClick={()=>{seek(peak);play(false)}}><RotateCcw/></button></div>
 <div className="options">{choices.map((label,i)=><button key={label} aria-pressed={effect===i} onClick={()=>{setEffect(i);seek(model.peak+(i===3?80:0));play(false)}}>{label}</button>)}</div>
 <p className="chart-note">{['Исходный пример','Амплитуда снижена на 50%','Амплитуда увеличена на 40%','Пик сдвинут на 80 мс'][effect]} · пик {peak} мс после {response?'ответа':'стимула'}.{effect>0&&' Пунктир показывает исходную волну.'}</p>
 </div>
 </div>
 <div className="interpretation" key={model.name}>
 <h2>{model.name} <span>{model.amplitude<0?'отрицательная':'положительная'} волна</span></h2>
 <h3>Где регистрируют</h3><p>{model.distribution} ({model.sites.join(', ')}).</p>
 <h3>Пример эксперимента</h3><p>{model.task}</p>
 <h3>Что отражает</h3><p>{model.process}</p>
 <h3>Как понимать изменения</h3><p>{model.compare}</p>
 <div className="note">Волна и карта смоделированы. Исходный электрод выбран для примера. Окно взято из выбранного протокола. Это не нормативы и не анализ личной ЭЭГ. Карта показывает потенциалы на коже головы. По ней нельзя точно установить источник в мозге.</div>
 {model.tissue&&<><h3>Ориентир в 3D-модели</h3><button className="jump" onClick={()=>anatomy(model.tissue!)}><Box/>{regions[model.tissue].name}<ArrowUpRight/></button></>}
 <div className="refs"><BookOpen/><a href={model.source||core} target="_blank" rel="noreferrer">{model.name==='P500'?'Carretié и др.':model.source?'Язык и ERP':'ERP CORE'}</a>
 {model.more&&<a href={model.more} target="_blank" rel="noreferrer">Обзор данных</a>}<a href={pmc(6458265)} target="_blank" rel="noreferrer">Локализация</a></div>
 </div>
 </div>
}
