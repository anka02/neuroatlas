import {BookOpen,Brain,ChevronRight,Clock3,Ear,Eye,Hand,History,MessagesSquare,Move,ScanFace,ScanLine,type LucideIcon} from 'lucide-react'
import {regions,matches} from './catalog'
import {cases} from './cases'

type Role={id:number,name:string,action:string,example?:string}
export type BrainFunction={
 key:string,name:string,label:string,icon:LucideIcon,example:string,detail:string,
 side:0|1|2,angle:string,roles:Role[],terms:string,source:string
}
const pmc=(id:number)=>'https://pmc.ncbi.nlm.nih.gov/articles/PMC'+id+'/'
const basics='https://www.ninds.nih.gov/health-information/public-education/brain-basics/brain-basics-know-your-brain'
export const functions:BrainFunction[]=[
 {key:'speech',name:'Речь',label:'Зоны Брока и Вернике',icon:MessagesSquare,side:1,angle:'Слева',
 example:'«Как прошёл день?» Вы понимаете вопрос и подбираете слова для ответа.',
 roles:[
 {id:201,name:'Зона Брока',action:'Помогает выбрать слова, построить фразу и подготовить её произнесение.',example:'broca'},
 {id:202,name:'Зона Вернике',action:'Задние отделы височной коры участвуют в анализе звучащей речи. Понимание смысла требует более широкой сети.',example:'wernicke'}],
 detail:'Показаны части левой нижней лобной и две височные извилины. Границы речевых зон индивидуальны. В речи участвуют оба полушария, у большинства людей ведущую роль играет левое.',
 terms:'область брока вернике язык разговор говорить понимание речи broca wernicke',source:pmc(11445075)},
 {key:'vision',name:'Зрение',label:'Зрительная кора',icon:Eye,side:0,angle:'Сверху',
 example:'Вы видите контур чашки и узнаёте её даже под другим углом.',
 roles:[
 {id:6,name:'Первичная зрительная кора · V1',action:'Вдоль шпорной борозды начинается корковая обработка сигнала. Нейроны реагируют, например, на наклон границ.',example:'vision'},
 {id:34,name:'Латеральная затылочная кора',action:'Участвует в анализе формы и различении предметов.'}],
 detail:'V1 лежит на внутренней стороне обоих полушарий. Здесь её ориентиром служит кора вокруг шпорной борозды. Выберите V1, чтобы рассмотреть её отдельно.',
 terms:'зрительная кора зрение видеть зрительный глаза зрению v1 vision',source:'https://www.ncbi.nlm.nih.gov/books/NBK482504/'},
 {key:'hearing',name:'Слух',label:'Слуховая кора',icon:Ear,side:0,angle:'Слева',
 example:'Вы слышите звонок и отличаете его от голоса за дверью.',
 roles:[
 {id:14,name:'Поперечная височная извилина',action:'Содержит первичную слуховую кору. Здесь анализируются частоты звука.'},
 {id:45,name:'Верхняя височная извилина',action:'Её участки помогают различать сложные звуки, включая звуки речи.'}],
 detail:'Первичная слуховая кора скрыта в глубине боковой борозды. Она получает сигналы от обоих ушей.',terms:'слуховая кора слышать звуки слуховой гешля',source:basics},
 {key:'faces',name:'Узнавание лиц',label:'Как мы узнаём близких',icon:ScanFace,side:2,angle:'Снизу',
 example:'Вы замечаете лицо в толпе и узнаёте знакомого человека.',
 roles:[
 {id:24,name:'Веретенообразная извилина',action:'Некоторые её участки особенно чувствительны к лицам и участвуют в различении людей.',example:'faces'},
 {id:34,name:'Латеральная затылочная кора',action:'Включает участки, которые помогают различать детали лица.'}],
 detail:'Показаны ориентиры справа. Узнавание знакомого человека также задействует височные области и память в обоих полушариях.',
 terms:'лица лицо узнавать распознавание прозопагнозия',source:pmc(5398751)},
 {key:'short',name:'Кратковременная память',label:'Удержать на несколько секунд',icon:Clock3,side:1,angle:'Слева',
 example:'Вам назвали код 7·3·9·2. Вы повторяете его про себя, пока открываете дверь.',
 roles:[
 {id:51,name:'Надкраевая извилина',action:'Помогает ненадолго удерживать звуковую форму услышанных цифр.'},
 {id:201,name:'Речевые области лобной доли',action:'Участвуют во внутреннем проговаривании, которое помогает сохранить последовательность.'}],
 detail:'Это пример словесной памяти. Для удержания образов и расположения предметов набор участков отличается.',
 terms:'краткая короткая краткосрочная память запомнить код фонологическая петля',source:pmc(6866778)},
 {key:'working',name:'Рабочая память',label:'Удержать и преобразовать',icon:Brain,side:0,angle:'Слева',
 example:'Теперь попробуйте назвать тот же код в обратном порядке — 2·9·3·7.',
 roles:[
 {id:1,name:'Средняя лобная извилина',action:'Префронтальные участки помогают держать в уме правило и контролировать порядок действий.'},
 {id:9,name:'Верхняя теменная долька',action:'Помогает направлять внимание на нужные элементы и менять их порядок.'}],
 detail:'Рабочая память тесно связана с кратковременной. В этом примере нужно одновременно удерживать цифры и менять их порядок.',
 terms:'оперативная память внимание считать в уме',source:pmc(2429995)},
 {key:'long',name:'Долговременная память',label:'Запомнить событие и вспомнить',icon:History,side:0,angle:'Слева',
 example:'Через год вы вспоминаете, где были в свой день рождения и кто сидел рядом.',
 roles:[
 {id:48,name:'Гиппокамп',action:'Связывает участников, место и время в воспоминание о событии. Важен для формирования новых воспоминаний.',example:'memory'},
 {id:18,name:'Парагиппокампальная извилина',action:'Помогает запомнить обстановку и пространственный контекст.'},
 {id:47,name:'Задняя поясная кора',action:'Участвует в восстановлении событий из личного опыта.'}],
 detail:'Здесь показана эпизодическая память. Детали воспоминаний представлены в распределённых сетях коры. Для знаний и двигательных навыков особенно важны и другие сети.',
 terms:'длительная долгая долгосрочная память запоминание воспоминания эпизодическая гиппокамп',source:pmc(10410470)},
 {key:'movement',name:'Движение',label:'Моторная кора и мозжечок',icon:Move,side:0,angle:'Слева',
 example:'Вы тянетесь к чашке и плавно останавливаете руку у ручки.',
 roles:[
 {id:35,name:'Первичная моторная кора',action:'В предцентральной извилине формируются команды произвольных движений, преимущественно для противоположной стороны тела.',example:'weakness'},
 {id:46,name:'Кора мозжечка',action:'Помогает согласовать силу, направление и время движения.',example:'coordination'}],
 detail:'В подготовке, запуске и уточнении движений также участвуют другие участки коры, базальные ядра и проводящие пути.',
 terms:'двигательная кора моторика движения координация',source:basics},
 {key:'touch',name:'Осязание',label:'Чувствительность тела',icon:Hand,side:0,angle:'Сверху',
 example:'С закрытыми глазами вы ощущаете зубцы ключа и понимаете, как он лежит в ладони.',
 roles:[
 {id:13,name:'Соматосенсорная кора',action:'Постцентральная извилина получает информацию о прикосновении и положении частей тела.'},
 {id:9,name:'Верхняя теменная долька',action:'Объединяет ощущения с информацией о положении руки в пространстве.'}],
 detail:'В каждом полушарии сильнее представлена противоположная сторона тела. Разные части тела занимают разную площадь коры.',
 terms:'ощущения прикосновение тактильная сенсорная кора',source:basics}
]
export const roleColors=['#51decc','#ffae69','#c2a0ff']
export function roleIndex(item:BrainFunction,id:number){
 return item.roles.findIndex(r=>r.id===id||matches(r.id,id))
}
export function lookup(item:BrainFunction,q:string){
 const norm=(s:string)=>s.toLowerCase().replaceAll('ё','е')
 const words=q.split(/\s+/)
 const contains=(s:string)=>words.every(w=>norm(s).includes(w))
 return contains([item.name,item.label,item.terms,...item.roles.flatMap(r=>[r.name,regions[r.id].name])].join(' '))
}
export function focusFor(item:BrainFunction,q:string){
 if(!q)return 0
 if(item.key==='speech'&&/брок|broca|верник|wernicke/.test(q))return /брок|broca/.test(q)?201:202
 return item.roles.find(r=>[r.name,regions[r.id].name].some(n=>n.toLowerCase().includes(q)))?.id||0
}
type Show=(item:BrainFunction,id?:number)=>void
export function FunctionList({items,current,show,q}:{items:BrainFunction[],current?:BrainFunction,show:Show,q:string}){
 return <div className="case-list function-list">
 {items.map(item=><button key={item.key} aria-pressed={item===current} onClick={()=>show(item,focusFor(item,q))}>
 <item.icon/><span><span>{item.name}</span><small>{item.label}</small></span><ChevronRight/>
 </button>)}
 </div>
}
export function FunctionDetail({item,selected,focus,slice,injury}:{item:BrainFunction,selected:number,focus:(id:number)=>void,slice:(id:number)=>void,injury:(key:string)=>void}){
 const related=item.roles.find(r=>r.id===selected)?.example
 const scenario=cases.find(c=>c.key===related)
 return <div className="case-detail function-detail">
 <div className="case-heading"><h2>{item.name}</h2></div>
 <div className="activity-example">{item.example}</div>
 <div className="role-heading">Что делает каждая область</div>
 <div className="roles">
 {item.roles.map((r,i)=><button key={r.id} aria-pressed={r.id===selected} onClick={()=>focus(r.id===selected?0:r.id)}>
 <i style={{background:roleColors[i]}}/><span><b style={{color:roleColors[i]}}>{r.name}</b>{r.action}</span>
 </button>)}
 </div>
 {selected>0&&<div className="anatomy-links">
 <span>На срезе МРТ</span>
 {regions[selected].ids.map(id=><button key={id} onClick={()=>slice(id)}><ScanLine/>{regions[id].name}</button>)}
 </div>}
 {scenario&&<button className="contrast" onClick={()=>injury(scenario.key)}>При повреждении · {scenario.name}<ChevronRight/></button>}
 <p>{item.detail}</p>
 <div className="note">Цветом показаны анатомические ориентиры. Функциональные границы у разных людей могут отличаться.</div>
 <div className="refs"><BookOpen/><a href={item.source} rel="noreferrer" target="_blank">Подробнее об исследованиях</a></div>
 </div>
}
