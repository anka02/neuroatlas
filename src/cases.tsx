import {useState} from 'react'
import {ArrowLeftRight,ArrowUpRight,BookOpen,Check,ChevronRight,Clock3,Eye,Hand,MessageCircle,MessagesSquare,ScanFace,ScanSearch,Target,Volume2} from 'lucide-react'
import {parent,regions} from './catalog'
import {Urgent} from './injury'

const pmc=(id:number)=>'https://pmc.ncbi.nlm.nih.gov/articles/PMC'+id+'/'
const language='https://www.nidcd.nih.gov/health/aphasia'
const manual='https://www.msdmanuals.com/'
type Example={
 key:string; icon:typeof Eye; symptom:string; name:string; area:number; side:number
 direction?:string; landmark:string; task:string; normal:string; changed:string
 difficulty:string; preserved:string; location:string; source:string; second?:string
 compare?:string; tags:string
}
const question='Что ты делал сегодня утром?'
const answer='Я выпил кофе и пошёл гулять в парк.'
export const cases:Example[]=[
 {key:'broca',icon:MessageCircle,symptom:'Трудно построить фразу',name:'Афазия Брока',area:201,side:1,
 landmark:'Слева · нижняя лобная извилина',task:question,normal:answer,changed:'Я… кофе… потом… парк. Пешком.',
 difficulty:'Человек знает, что хочет сказать. Слова даются с усилием, фразы короткие, предлоги и окончания могут пропадать.',
 preserved:'Простой вопрос часто понятен. Сложные грамматические конструкции могут вызывать трудности.',
 location:'Ориентир зоны Брока — покрышечная и треугольная части нижней лобной извилины, обычно слева. Стойкая афазия Брока чаще связана с более обширным повреждением речевой сети.',
 source:language,second:pmc(6793702),compare:'wernicke',tags:'зона брока broca речь слова говорить моторная экспрессивная речь не говорит'},
 {key:'wernicke',icon:MessagesSquare,symptom:'Трудно понять речь',name:'Афазия Вернике',area:202,side:1,
 landmark:'Слева · височные извилины',task:question,normal:answer,changed:'Утром я уже там, и вот этот день у меня пошёл через чашку, понимаете?',
 difficulty:'Человек слышит вопрос, но может не уловить его смысл. Ответ бывает длинным, с заменами слов. Собственные ошибки не всегда заметны.',
 preserved:'Ритм речи и лёгкость произнесения слов могут сохраниться, даже если собеседнику трудно понять ответ.',
 location:'С зоной Вернике исторически связывают заднюю часть верхней височной извилины. Здесь выделены целиком верхняя и средняя височные извилины слева для ориентации. Понимание речи зависит от широкой сети.',
 source:language,second:pmc(4691684),compare:'broca',tags:'зона вернике wernicke речь говорит понимание слов сенсорная рецептивная речь'},
 {key:'faces',icon:ScanFace,symptom:'Не узнаёт знакомые лица',name:'Прозопагнозия',area:24,side:2,direction:'Снизу',
 landmark:'Справа · веретенообразная извилина',task:'В кафе к вам подходит ваша сестра.',normal:'Это Аня, моя сестра!',changed:'Лицо вижу, но кто это? Мы знакомы?',
 difficulty:'Трудно определить, кому принадлежит лицо, даже когда это близкий человек. Черты лица при этом могут быть хорошо видны.',
 preserved:'Узнать человека иногда помогают голос, походка или характерный жест. Лицо на рисунке остаётся тем же.',
 location:'Приобретённая прозопагнозия возможна при правостороннем или двустороннем поражении затылочно-височной сети. На модели выделена правая веретенообразная извилина — один из ориентиров этой сети.',
 source:pmc(5398751),tags:'лица лицо лиц распознавание узнавание агнозия слепота на лица prosopagnosia'},
 {key:'neglect',icon:ScanSearch,symptom:'Не замечает предметы слева',name:'Пространственный неглект',area:10,side:2,
 landmark:'Справа · нижняя теменная долька',task:'Нужно зачеркнуть все звёздочки на листе.',normal:'Отмечены все восемь звёздочек.',changed:'Слева остались пропуски. Человеку кажется, что задание закончено.',
 difficulty:'Внимание не охватывает часть пространства. За обедом человек может съесть только то, что лежит справа на тарелке.',
 preserved:'Глаза могут видеть объекты слева. Иногда подсказка помогает направить туда внимание. Неглект и выпадение поля зрения могут сочетаться.',
 location:'При левостороннем неглекте часто повреждена правая сеть внимания. Нижняя теменная долька — один из её узлов. Также могут быть затронуты лобные и височные отделы и связи между ними.',
 source:pmc(4602245),compare:'vision',tags:'внимание игнорирование половина поля зрения неглект neglect'},
 {key:'vision',icon:Eye,symptom:'Выпадает половина поля зрения',name:'Гомонимная гемианопсия',area:104,side:2,direction:'Сзади',
 landmark:'Справа · затылочная доля',task:'Взгляд направлен на центр. Показаны поля зрения двух глаз.',normal:'С обеих сторон от точки фиксации видны объекты.',changed:'Заштриховано выпадение левой части поля зрения обоих глаз.',
 difficulty:'Предметы слева от точки фиксации могут не попадать в поле зрения. Человек задевает дверной косяк или теряет начало строки при чтении.',
 preserved:'Центральная острота зрения может сохраняться. Поворот глаз или головы помогает осмотреть пропущенную часть пространства.',
 location:'Для этого примера выбрана правая затылочная доля. Такое выпадение возможно и при повреждении правого зрительного пути за перекрёстом. Штриховка условная.',
 source:'https://www.stroke.org/en/help-and-support/resource-library/lets-talk-about-stroke/vision-changes',compare:'neglect',tags:'зрение слепота гемианопсия левое поле зрения'},
 {key:'memory',icon:Clock3,symptom:'Забывает недавний разговор',name:'Антероградная амнезия',area:48,side:0,
 landmark:'Оба полушария · гиппокампы',task:'В 10:00 вы договорились встретиться в кафе. Через десять минут…',normal:'Встречаемся в кафе, верно?',changed:'А мы уже выбрали место встречи?',
 difficulty:'Трудно сохранить новое воспоминание о событии. Через несколько минут человек может снова задать вопрос, на который только что получил ответ.',
 preserved:'В момент разговора человек может следить за беседой. Некоторые давние воспоминания и освоенные навыки сохраняются.',
 location:'Значительное нарушение формирования новых воспоминаний описано при двустороннем повреждении гиппокампов и связанных с ними структур.',
 source:'https://pubmed.ncbi.nlm.nih.gov/11744778/',tags:'память запоминание амнезия гиппокамп воспоминания забывает'},
 {key:'weakness',icon:Hand,symptom:'Слабеет правая рука',name:'Центральный парез',area:35,side:1,
 landmark:'Слева · предцентральная извилина',task:'Вы пытаетесь поднять чашку за ручку.',normal:'Удаётся поднять чашку одной рукой.',changed:'Пальцам правой руки не хватает силы, чтобы удержать ручку.',
 difficulty:'Снижена сила произвольного движения. Может быть трудно сжать пальцы или поднять руку, даже когда цель хорошо видна.',
 preserved:'Человек может узнавать предмет, понимать задачу и чувствовать прикосновение к руке.',
 location:'Двигательная кора слева управляет в основном правой стороной тела. Выделена вся извилина. Поражение её разных участков по-разному влияет на руку, лицо или ногу.',
 source:manual+'home/brain-spinal-cord-and-nerve-disorders/brain-dysfunction/brain-dysfunction-by-location',compare:'coordination',tags:'движение паралич парез рука сила слабость моторная кора'},
 {key:'coordination',icon:Target,symptom:'Промахивается мимо цели',name:'Дисметрия',area:108,side:2,direction:'Сзади',
 landmark:'Справа · мозжечок',task:'Нужно коснуться пальцем центра мишени.',normal:'Палец останавливается в центре.',changed:'Правая рука проходит дальше цели, приходится возвращаться.',
 difficulty:'Трудно подобрать размах движения. Рука может остановиться раньше цели или проскочить её.',
 preserved:'Сила мышц может быть достаточной. Проблема в том, чтобы точно рассчитать и вовремя остановить движение.',
 location:'При поражении правого полушария мозжечка координация конечностей чаще страдает справа. На модели показана правая половина мозжечка.',
 source:manual+'professional/neurologic-disorders/movement-and-cerebellar-disorders/cerebellar-disorders',compare:'weakness',tags:'мозжечок атаксия координация движение рука точность'}
]

export const findCase=(key?:string)=>cases.find(c=>c.key===key)
export const matchesQuery=(c:Example,q:string)=>[c.symptom,c.name,c.tags,c.landmark].join(' ').toLowerCase().replaceAll('ё','е').includes(q)
export function CaseList({items,active,show}:{items:Example[];active?:string;show:(c:Example)=>void}){
 return <div className="case-list">{items.map(c=><button key={c.key} aria-pressed={c.key===active} onClick={()=>show(c)}>
 <c.icon/><span>{c.symptom}<small>{c.name}</small></span><ChevronRight/></button>)}</div>
}

export function RelevantCases({id,show}:{id:number;show:(c:Example)=>void}){
 const items=cases.filter(c=>regions[c.area].ids.some(value=>regions[id].ids.includes(value))||parent(c.area)===id)
 if(!items.length)return null
 return <div className="related"><b>Примеры нарушений</b><CaseList items={items} show={show}/></div>
}

function Face(){
 return <svg className="face" viewBox="0 0 96 96" role="img" aria-label="Одно и то же лицо сестры">
 <circle cx="48" cy="48" r="48" fill="#40415d"/>
 <path d="M17 76 Q9 8 47 9 Q84 8 80 75 L64 87 H31Z" fill="#301f36"/>
 <path d="M10 78 Q23 69 48 69 Q73 69 86 78 A48 48 0 0 1 10 78" fill="#9990e5"/>
 <path d="M39 59 V72 Q48 84 57 72 V59Z" fill="#d78a72"/>
 <ellipse cx="48" cy="43" rx="22" ry="26" fill="#f3bca1"/>
 <path d="M23 45 Q14 13 47 13 Q78 11 73 42 Q56 37 46 23 Q41 35 23 45" fill="#42283f"/>
 <g stroke="#553340" strokeWidth="1.8" fill="none" strokeLinecap="round"><path d="M33 40 Q37 37 42 39 M54 39 Q59 37 63 40"/><path d="M43 57 Q48 61 54 56 M48 45 L46 51 H49" stroke="#b65c53"/></g>
 <g fill="#38253b"><circle cx="38" cy="44" r="2"/><circle cx="58" cy="44" r="2"/></g>
 <g fill="#ffdb9c"><circle cx="25" cy="54" r="2.4"/><circle cx="71" cy="54" r="2.4"/></g>
 </svg>
}

function Illustration({kind,affected}:{kind:string;affected:boolean}){
 if(kind==='faces')return <Face/>
 if(kind==='neglect')return <svg className="exercise" viewBox="0 0 230 76" role="img" aria-label={affected?'Зачёркнуты только звёздочки справа':'Все звёздочки зачёркнуты'}>
 {Array.from({length:8},(_,i)=><g key={i} transform={`translate(${28+i%4*57} ${i<4?18:57})`}>
 <path d="M0 -12 3 -4 12 -4 5 2 7 11 0 6 -7 11 -5 2 -12 -4 -3 -4Z" fill="#b3a5f4"/>
 {(!affected||i%4>1)&&<path d="M-14 14 L14 -14" stroke="#fff" strokeWidth="2.6" strokeLinecap="round"/>}</g>)}</svg>
 if(kind==='vision')return <svg className="exercise" viewBox="0 0 230 76" role="img" aria-label="Поля зрения левого и правого глаза">
 <defs><pattern id="missing" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#292637"/><path d="M0 0V6" stroke="#ff9d87" strokeWidth="2"/></pattern></defs>
 {[58,172].map(x=><g key={x} transform={`translate(${x} 38)`}><ellipse rx="49" ry="34" fill="#afa2f7"/>
 {affected&&<path d="M0 -34 A49 34 0 0 0 0 34Z" fill="url(#missing)"/>}<path d="M-6 0H6M0 -6V6" stroke="white" strokeWidth="2"/></g>)}</svg>
 if(kind==='coordination')return <svg className="exercise" viewBox="0 0 230 76" role="img" aria-label="Схема движения пальца к цели">
 {[32,22,12].map(r=><circle key={r} cx="144" cy="38" r={r} stroke="#b3a5f4" strokeWidth="2" fill="#998cea30"/>)}
 <path d={affected?'M20 38 Q90 30 180 47 Q210 50 146 40':'M20 38H144'} stroke={affected?'#ff9b86':'#72dcc1'} strokeWidth="3" fill="none" strokeDasharray="6 3"/><circle cx={affected?184:144} cy={affected?47:38} r="5" fill="#fff"/></svg>
 return null
}

function Scene({item}:{item:Example}){
 const [affected,set]=useState(true),[voice,hear]=useState(false)
 const speech=['broca','wernicke'].includes(item.key)
 return <div className="scene">
 <div className="scene-toggle">{['Без нарушения','С нарушением'].map((label,i)=><button key={i} aria-pressed={affected===!!i} onClick={()=>{set(!!i);hear(false)}}>{label}</button>)}</div>
 <div className="scene-example">
 <span>{speech?'Вопрос собеседника':'Ситуация'}</span>
 <p>{item.task}</p>
 <Illustration kind={item.key} affected={affected}/>
 <div className={'reaction '+(affected?'altered':'')} aria-live="polite">
 {speech&&<span>Возможный ответ</span>}
 {affected?item.changed:item.normal}
 </div>
 {item.key==='faces'&&affected&&(voice?<p className="cue">Сестра здоровается. «Аня! Я узнал тебя по голосу».</p>:<button className="cue" onClick={()=>hear(true)}><Volume2/>Что изменится, если она заговорит?</button>)}
 </div>
 </div>
}

export function CasePanel({item,show,close}:{item:Example;show:(c:Example)=>void;close:()=>void}){
 const other=findCase(item.compare)
 return <div className="case-detail">
 <div className="case-heading"><h2>{item.name}</h2><button onClick={close} title="Перейти к анатомическим областям">По области <ArrowUpRight/></button></div>
 <Scene item={item}/>
 {other&&<button className="contrast" onClick={()=>show(other)}><ArrowLeftRight/>Сравнить · {other.name}</button>}
 <h3>Что становится труднее</h3><p>{item.difficulty}</p>
 <h3 className="intact"><Check/>Что может сохраниться</h3><p>{item.preserved}</p>
 <h3>Что выделено на модели</h3><p>{item.location}</p>
 <div className="note">Это иллюстрация возможного нарушения. Цвет показывает анатомические ориентиры. По одному симптому нельзя определить очаг или предсказать исход травмы.</div>
 <div className="refs"><BookOpen/><a href={item.source} rel="noreferrer" target="_blank">Источник</a>{item.second&&<a href={item.second} rel="noreferrer" target="_blank">О локализации речи</a>}</div>
 <Urgent/>
 </div>
}
