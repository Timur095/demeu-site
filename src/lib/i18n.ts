import type { CityId } from './routes'

export const LANGS = ['ru', 'kk', 'en'] as const
export type Lang = (typeof LANGS)[number]
export const langPath = (l: Lang) => (l === 'ru' ? '/' : `/${l}`)

const ru = {
  meta: {
    title: 'DEMEU Trading and Logistics – железнодорожные и международные грузоперевозки, Казахстан',
    description: 'Железнодорожные, автомобильные, авиационные и мультимодальные перевозки по Казахстану, СНГ и ближнему зарубежью. Импорт, экспорт, транзит, экспедирование и юридическое сопровождение.',
  },
  a11y: { skip: 'Перейти к содержанию', menu: 'Открыть меню', close: 'Закрыть меню', lang: 'Язык сайта', nav: 'Основная навигация', pause: 'Остановить анимацию', play: 'Запустить анимацию', top: 'DEMEU, на главную' },
  nav: { home: 'Главная', about: 'О компании', services: 'Услуги', geography: 'География', partners: 'Партнеры', contacts: 'Контакты', calc: 'Рассчитать стоимость' },
  hero: {
    title: ['Соединяем страны.', 'Доставляем возможности.'],
    subtitle: 'Комплексные транспортно-логистические решения для вашего бизнеса',
    calc: 'Рассчитать стоимость', services: 'Наши услуги',
    scene: 'Трехмерная сцена: грузовой поезд DEMEU с контейнерами проходит через контейнерный терминал ночью',
    second: { title: 'Железная дорога – основа наших маршрутов', text: 'Перевозим грузы по Казахстану и за его пределы, организуем импорт, экспорт и транзит через Казахстан.' },
  },
  about: {
    title: 'Более 5 лет ведем грузы от заявки до выгрузки',
    p1: 'ТОО Demeu Trading and Logistics – транспортно-экспедиционная компания. Мы организуем перевозки и берем на себя комплексное сопровождение грузов.',
    p2: 'Опыт команды и широкое партнерское взаимодействие в транспортной отрасли обеспечивают надежную и своевременную доставку по Республике Казахстан и странам ближнего зарубежья.',
    facts: [
      { value: 5, suffix: '+', label: 'лет на рынке логистических услуг' },
      { value: 4, suffix: '', label: 'вида перевозок: железная дорога, авто, авиа, мультимодальные' },
      { value: 3, suffix: '', label: 'направления работы: импорт, экспорт, транзит' },
    ],
    points: [
      { t: 'Надежность', d: 'Координируем груз на каждом этапе перевозки.' },
      { t: 'Международные перевозки', d: 'Работаем в Казахстане, странах СНГ и ближнего зарубежья.' },
      { t: 'Индивидуальный подход', d: 'Подбираем решение под ваш груз, маршрут и сроки.' },
    ],
    missionTitle: 'Миссия компании',
    mission: 'Предоставлять клиентам надежные и эффективные логистические решения, способствующие развитию их бизнеса и международной торговли.',
    scene: 'Трехмерная модель логистического терминала: козловой кран переставляет контейнеры между поездом и площадкой',
  },
  services: {
    title: 'Наши услуги', lead: 'Железная дорога, автотранспорт и авиация – по отдельности или в одной цепочке.',
    items: {
      rail: { t: 'Железнодорожные перевозки', d: 'Главное направление компании: перевозки по Казахстану и за его пределы, а также транзит через Казахстан.' },
      road: { t: 'Автомобильные перевозки', d: 'Доставка грузов автотранспортом: отдельным рейсом или в составе мультимодального маршрута.' },
      air: { t: 'Авиационные перевозки', d: 'Организация перевозки, когда решающее значение имеет срок.' },
      multi: { t: 'Мультимодальные перевозки', d: 'Несколько видов транспорта в одном маршруте и единая координация на всем пути груза.' },
      forwarding: { t: 'Транспортно-экспедиционные услуги', d: 'Организуем импортные, экспортные и транзитные перевозки и сопровождаем груз на всех этапах.' },
    },
    extra: ['Импорт, экспорт и транзит', 'Сопровождение груза', 'Логистический консалтинг', 'Оптимизация маршрутов', 'Юридическое сопровождение'],
    cta: 'Запросить расчет',
  },
  geography: {
    title: 'География перевозок', lead: 'Связываем Казахстан с крупнейшими экономическими центрами Евразии.',
    hint: 'Выберите город, чтобы увидеть путь груза. Карту можно вращать.', all: 'Все направления', hub: 'Хаб: Алматы',
    asia: 'Импорт и экспорт, Азия', transit: 'Транзит, СНГ и Европа', zoomIn: 'Приблизить', zoomOut: 'Отдалить', reset: 'Вернуть исходный вид', way: 'Путь груза',
    scene: 'Трехмерная карта Евразии с Казахстаном в центре и маршрутами перевозок из Алматы',
  },
  cities: { almaty: 'Алматы', beijing: 'Пекин', shanghai: 'Шанхай', moscow: 'Москва', spb: 'Санкт-Петербург', yekaterinburg: 'Екатеринбург', novosibirsk: 'Новосибирск', vladivostok: 'Владивосток', berlin: 'Берлин', istanbul: 'Стамбул', tashkent: 'Ташкент', bishkek: 'Бишкек', dushanbe: 'Душанбе', ashgabat: 'Ашхабад' } as Record<CityId, string>,
  advantages: {
    title: 'Почему выбирают нас',
    items: [
      { t: 'Более 5 лет опыта', d: 'Успешно работаем на рынке логистических услуг.' },
      { t: 'Индивидуальный подход', d: 'Решение строится вокруг задачи конкретного клиента.' },
      { t: 'Надежная партнерская сеть', d: 'Сотрудничаем с проверенными перевозчиками и операторами.' },
      { t: 'Оптимизация маршрутов', d: 'Подбираем маршрут с учетом сроков доставки.' },
      { t: 'Профессиональное сопровождение', d: 'Поддержка и консультации на протяжении всей перевозки.' },
      { t: 'Юридическая поддержка', d: 'Полное юридическое сопровождение перевозок.' },
    ],
  },
  partners: { title: 'Нам доверяют', lead: 'Мы работаем с ведущими операторами подвижного состава и государственными структурами.', visit: 'Сайт партнера' },
  quote: {
    title: 'Рассчитать стоимость', lead: 'Оставьте данные о грузе. Наши логисты подготовят оптимальное решение и коммерческое предложение.',
    cargo: 'Груз и маршрут', contact: 'Контактное лицо', optional: 'необязательно',
    fields: { name: 'ФИО', position: 'Должность', phone: 'Номер телефона', email: 'Email', origin: 'Пункт отправления', destination: 'Пункт назначения', cargoType: 'Тип груза', weight: 'Ориентировочный вес, тонн' },
    hints: { origin: 'Город или станция', destination: 'Город или станция', cargoType: 'Например: уголь, зерно, оборудование', weight: 'Например: 60', phone: '+7 700 000 00 00', email: 'name@company.kz', name: '', position: '' },
    errors: { required: 'Заполните это поле', long: 'Слишком длинный текст', phone: 'Проверьте номер телефона', email: 'Проверьте адрес почты', weight: 'Укажите вес числом больше нуля' } as Record<string, string>,
    submit: 'Получить расчет', sending: 'Отправляем заявку…',
    okTitle: 'Заявка отправлена', okText: 'Наши логисты получили ваши данные и готовят расчет.', okMore: 'Хотите обсудить детали прямо сейчас?', okWa: 'Написать в WhatsApp', again: 'Отправить еще одну заявку',
    fail: 'Не удалось отправить заявку. Попробуйте еще раз или свяжитесь с нами по телефону', from: 'Откуда', to: 'Куда', scene: 'Схема маршрута вашего груза',
    wa: (n: string, r: string, c: string) => `Здравствуйте! Я оставил заявку на сайте.\nМеня зовут: ${n}\nМаршрут: ${r}\nГруз: ${c}.\nХочу обсудить детали.`, tons: 'тонн',
  },
  contacts: { title: 'Свяжитесь с нами', office: 'Центральный офис', address: 'г. Алматы, ул. Байзакова, 280, н.п. 17', phones: 'Городские телефоны', mobile: 'Мобильный', email: 'Email для заявок', legal: 'ТОО Demeu Trading and Logistics', map: 'Карта: офис DEMEU, Алматы, ул. Байзакова, 280', open2gis: 'Открыть в 2GIS', openGoogle: 'Google Карты' },
  footer: { desc: 'Надежная логистика и экспедирование грузов с полной юридической поддержкой.', rights: 'Все права защищены.' },
}
export type Dict = typeof ru

const kk: Dict = {
  meta: {
    title: 'DEMEU Trading and Logistics – теміржол және халықаралық жүк тасымалы, Қазақстан',
    description: 'Қазақстан, ТМД және таяу шетелдер бойынша теміржол, автомобиль, әуе және мультимодальды тасымал. Импорт, экспорт, транзит, экспедициялау және заңдық сүйемелдеу.',
  },
  a11y: { skip: 'Мазмұнға өту', menu: 'Мәзірді ашу', close: 'Мәзірді жабу', lang: 'Сайт тілі', nav: 'Негізгі навигация', pause: 'Анимацияны тоқтату', play: 'Анимацияны қосу', top: 'DEMEU, басты бетке' },
  nav: { home: 'Басты бет', about: 'Компания туралы', services: 'Қызметтер', geography: 'География', partners: 'Серіктестер', contacts: 'Байланыс', calc: 'Құнын есептеу' },
  hero: {
    title: ['Елдерді байланыстырамыз.', 'Мүмкіндік жеткіземіз.'],
    subtitle: 'Бизнесіңізге арналған кешенді көлік-логистикалық шешімдер',
    calc: 'Құнын есептеу', services: 'Біздің қызметтер',
    scene: 'Үшөлшемді көрініс: контейнер тиелген DEMEU жүк пойызы түнгі контейнерлік терминал арқылы өтіп барады',
    second: { title: 'Теміржол – бағыттарымыздың негізі', text: 'Қазақстан бойынша және одан тыс жерлерге жүк тасымалдаймыз, импорт, экспорт және Қазақстан арқылы транзитті ұйымдастырамыз.' },
  },
  about: {
    title: '5 жылдан астам жүкті өтінімнен бастап түсіруге дейін сүйемелдейміз',
    p1: '«Demeu Trading and Logistics» ЖШС – көлік-экспедиторлық компания. Біз тасымалды ұйымдастырып, жүкті кешенді сүйемелдейміз.',
    p2: 'Команданың тәжірибесі мен көлік саласындағы кең серіктестік байланыстар Қазақстан Республикасы мен таяу шетелдер аумағында жүктің сенімді әрі уақтылы жеткізілуін қамтамасыз етеді.',
    facts: [
      { value: 5, suffix: '+', label: 'жыл логистикалық қызметтер нарығында' },
      { value: 4, suffix: '', label: 'тасымал түрі: теміржол, автомобиль, әуе, мультимодальды' },
      { value: 3, suffix: '', label: 'жұмыс бағыты: импорт, экспорт, транзит' },
    ],
    points: [
      { t: 'Сенімділік', d: 'Тасымалдың әр кезеңінде жүкті үйлестіреміз.' },
      { t: 'Халықаралық тасымал', d: 'Қазақстанда, ТМД және таяу шетелдерде жұмыс істейміз.' },
      { t: 'Жеке көзқарас', d: 'Жүгіңізге, бағытыңызға және мерзіміңізге сай шешім таңдаймыз.' },
    ],
    missionTitle: 'Компания миссиясы',
    mission: 'Клиенттерге олардың бизнесі мен халықаралық саудасының дамуына ықпал ететін сенімді және тиімді логистикалық шешімдер ұсыну.',
    scene: 'Логистикалық терминалдың үшөлшемді моделі: кран контейнерлерді пойыз бен алаң арасында ауыстырады',
  },
  services: {
    title: 'Біздің қызметтер', lead: 'Теміржол, автокөлік және авиация – жеке-жеке немесе бір тізбекте.',
    items: {
      rail: { t: 'Теміржол тасымалы', d: 'Компанияның басты бағыты: Қазақстан бойынша және одан тыс жерлерге тасымал, сондай-ақ Қазақстан арқылы транзит.' },
      road: { t: 'Автомобиль тасымалы', d: 'Жүкті автокөлікпен жеткізу: жеке рейспен немесе мультимодальды бағыт құрамында.' },
      air: { t: 'Әуе тасымалы', d: 'Мерзім шешуші мәнге ие болғанда тасымалды ұйымдастыру.' },
      multi: { t: 'Мультимодальды тасымал', d: 'Бір бағытта бірнеше көлік түрі және жүктің бүкіл жолында бірыңғай үйлестіру.' },
      forwarding: { t: 'Көлік-экспедиторлық қызметтер', d: 'Импорттық, экспорттық және транзиттік тасымалды ұйымдастырып, жүкті барлық кезеңде сүйемелдейміз.' },
    },
    extra: ['Импорт, экспорт және транзит', 'Жүкті сүйемелдеу', 'Логистикалық консалтинг', 'Бағыттарды оңтайландыру', 'Заңдық сүйемелдеу'],
    cta: 'Есептеу сұрату',
  },
  geography: {
    title: 'Тасымалдау географиясы', lead: 'Қазақстанды Еуразияның ірі экономикалық орталықтарымен байланыстырамыз.',
    hint: 'Жүк жолын көру үшін қаланы таңдаңыз. Картаны айналдыруға болады.', all: 'Барлық бағыттар', hub: 'Хаб: Алматы',
    asia: 'Импорт және экспорт, Азия', transit: 'Транзит, ТМД және Еуропа', zoomIn: 'Жақындату', zoomOut: 'Алыстату', reset: 'Бастапқы көрініс', way: 'Жүк жолы',
    scene: 'Орталығында Қазақстан және Алматыдан шығатын бағыттар көрсетілген Еуразияның үшөлшемді картасы',
  },
  cities: { almaty: 'Алматы', beijing: 'Бейжің', shanghai: 'Шанхай', moscow: 'Мәскеу', spb: 'Санкт-Петербург', yekaterinburg: 'Екатеринбург', novosibirsk: 'Новосібір', vladivostok: 'Владивосток', berlin: 'Берлин', istanbul: 'Ыстамбұл', tashkent: 'Ташкент', bishkek: 'Бішкек', dushanbe: 'Душанбе', ashgabat: 'Ашғабат' },
  advantages: {
    title: 'Неге бізді таңдайды',
    items: [
      { t: '5 жылдан астам тәжірибе', d: 'Логистикалық қызметтер нарығында табысты жұмыс істейміз.' },
      { t: 'Жеке көзқарас', d: 'Шешім нақты клиенттің міндетіне қарай құрылады.' },
      { t: 'Сенімді серіктестік желі', d: 'Сенімді тасымалдаушылармен және операторлармен жұмыс істейміз.' },
      { t: 'Бағыттарды оңтайландыру', d: 'Жеткізу мерзімін ескере отырып бағыт таңдаймыз.' },
      { t: 'Кәсіби сүйемелдеу', d: 'Бүкіл тасымал бойы қолдау және кеңес беру.' },
      { t: 'Заңдық қолдау', d: 'Тасымалды толық заңдық сүйемелдеу.' },
    ],
  },
  partners: { title: 'Бізге сенеді', lead: 'Біз жетекші жылжымалы құрам операторларымен және мемлекеттік құрылымдармен жұмыс істейміз.', visit: 'Серіктес сайты' },
  quote: {
    title: 'Құнын есептеу', lead: 'Жүк туралы мәліметтерді қалдырыңыз. Біздің логисттер оңтайлы шешім мен коммерциялық ұсыныс дайындайды.',
    cargo: 'Жүк және бағыт', contact: 'Байланыс тұлғасы', optional: 'міндетті емес',
    fields: { name: 'Аты-жөніңіз', position: 'Лауазымыңыз', phone: 'Телефон нөмірі', email: 'Email', origin: 'Жөнелту пункті', destination: 'Тағайындалу пункті', cargoType: 'Жүк түрі', weight: 'Шамамен салмағы, тонна' },
    hints: { origin: 'Қала немесе станция', destination: 'Қала немесе станция', cargoType: 'Мысалы: көмір, астық, жабдық', weight: 'Мысалы: 60', phone: '+7 700 000 00 00', email: 'name@company.kz', name: '', position: '' },
    errors: { required: 'Осы өрісті толтырыңыз', long: 'Мәтін тым ұзын', phone: 'Телефон нөмірін тексеріңіз', email: 'Пошта мекенжайын тексеріңіз', weight: 'Салмақты нөлден үлкен санмен көрсетіңіз' },
    submit: 'Есептеуді алу', sending: 'Өтінім жіберілуде…',
    okTitle: 'Өтінім жіберілді', okText: 'Логисттеріміз деректеріңізді алды және есептеуді дайындап жатыр.', okMore: 'Егжей-тегжейін қазір талқылағыңыз келе ме?', okWa: 'WhatsApp-қа жазу', again: 'Тағы бір өтінім жіберу',
    fail: 'Өтінімді жіберу мүмкін болмады. Қайталап көріңіз немесе бізге телефон арқылы хабарласыңыз', from: 'Қайдан', to: 'Қайда', scene: 'Жүгіңіздің бағыт сызбасы',
    wa: (n, r, c) => `Сәлеметсіз бе! Мен сайтта өтінім қалдырдым.\nАты-жөнім: ${n}\nБағыт: ${r}\nЖүк: ${c}.\nЕгжей-тегжейін талқылағым келеді.`, tons: 'тонна',
  },
  contacts: { title: 'Бізбен байланысыңыз', office: 'Орталық кеңсе', address: 'Алматы қ., Байзақов көш., 280, 17-кеңсе', phones: 'Қалалық телефондар', mobile: 'Ұялы телефон', email: 'Өтінімдерге арналған Email', legal: '«Demeu Trading and Logistics» ЖШС', map: 'Карта: DEMEU кеңсесі, Алматы, Байзақов көшесі, 280', open2gis: '2GIS-те ашу', openGoogle: 'Google Карталар' },
  footer: { desc: 'Толық заңдық қолдауы бар сенімді логистика және жүктерді экспедициялау.', rights: 'Барлық құқықтар қорғалған.' },
}

const en: Dict = {
  meta: {
    title: 'DEMEU Trading and Logistics – rail and international freight, Kazakhstan',
    description: 'Rail, road, air and multimodal freight across Kazakhstan, the CIS and neighbouring countries. Import, export, transit, forwarding and legal support.',
  },
  a11y: { skip: 'Skip to content', menu: 'Open menu', close: 'Close menu', lang: 'Site language', nav: 'Main navigation', pause: 'Pause animation', play: 'Play animation', top: 'DEMEU, home' },
  nav: { home: 'Home', about: 'About', services: 'Services', geography: 'Geography', partners: 'Partners', contacts: 'Contacts', calc: 'Get a quote' },
  hero: {
    title: ['Connecting countries.', 'Delivering opportunities.'],
    subtitle: 'End-to-end transport and logistics solutions for your business',
    calc: 'Get a quote', services: 'Our services',
    scene: '3D scene: a DEMEU freight train with containers passes through a container terminal at night',
    second: { title: 'Rail is the backbone of our routes', text: 'We move cargo across Kazakhstan and beyond, and arrange import, export and transit through Kazakhstan.' },
  },
  about: {
    title: 'Over 5 years of guiding cargo from request to unloading',
    p1: 'Demeu Trading and Logistics LLP is a freight forwarding company. We organise transportation and take care of cargo support end to end.',
    p2: 'The team’s experience and broad partnerships across the transport industry ensure reliable, timely delivery throughout the Republic of Kazakhstan and neighbouring countries.',
    facts: [
      { value: 5, suffix: '+', label: 'years in the logistics market' },
      { value: 4, suffix: '', label: 'transport services: rail, road, air, multimodal' },
      { value: 3, suffix: '', label: 'lines of work: import, export, transit' },
    ],
    points: [
      { t: 'Reliability', d: 'We coordinate your cargo at every stage of the journey.' },
      { t: 'International freight', d: 'We operate in Kazakhstan, the CIS and neighbouring countries.' },
      { t: 'Individual approach', d: 'We fit the solution to your cargo, route and schedule.' },
    ],
    missionTitle: 'Our mission',
    mission: 'To provide clients with reliable and efficient logistics solutions that contribute to the development of their business and international trade.',
    scene: '3D model of a logistics terminal: a gantry crane moves containers between a train and the yard',
  },
  services: {
    title: 'Our services', lead: 'Rail, road and air, on their own or in one chain.',
    items: {
      rail: { t: 'Rail freight', d: 'Our core service: transportation across Kazakhstan and beyond, and transit through Kazakhstan.' },
      road: { t: 'Road freight', d: 'Delivery by truck, as a stand-alone trip or as part of a multimodal route.' },
      air: { t: 'Air freight', d: 'Transport arranged for cargo where time decides.' },
      multi: { t: 'Multimodal freight', d: 'Several modes of transport in one route, coordinated by one team all the way.' },
      forwarding: { t: 'Freight forwarding', d: 'We organise import, export and transit shipments and support your cargo at every stage.' },
    },
    extra: ['Import, export and transit', 'Cargo support', 'Logistics consulting', 'Route optimisation', 'Legal support'],
    cta: 'Request a quote',
  },
  geography: {
    title: 'Where we operate', lead: 'Connecting Kazakhstan with the major economic centres of Eurasia.',
    hint: 'Choose a city to see the cargo path. Drag the map to rotate it.', all: 'All routes', hub: 'Hub: Almaty',
    asia: 'Import and export, Asia', transit: 'Transit, CIS and Europe', zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Reset view', way: 'Cargo path',
    scene: '3D map of Eurasia centred on Kazakhstan with transport routes from Almaty',
  },
  cities: { almaty: 'Almaty', beijing: 'Beijing', shanghai: 'Shanghai', moscow: 'Moscow', spb: 'St. Petersburg', yekaterinburg: 'Yekaterinburg', novosibirsk: 'Novosibirsk', vladivostok: 'Vladivostok', berlin: 'Berlin', istanbul: 'Istanbul', tashkent: 'Tashkent', bishkek: 'Bishkek', dushanbe: 'Dushanbe', ashgabat: 'Ashgabat' },
  advantages: {
    title: 'Why clients choose us',
    items: [
      { t: 'Over 5 years of experience', d: 'A successful track record in the logistics market.' },
      { t: 'Individual approach', d: 'Every solution is built around the client’s own task.' },
      { t: 'Reliable partner network', d: 'We work with proven carriers and operators.' },
      { t: 'Route optimisation', d: 'We choose the route with delivery time in mind.' },
      { t: 'Professional support', d: 'Assistance and advice throughout the shipment.' },
      { t: 'Legal support', d: 'Full legal support for your shipments.' },
    ],
  },
  partners: { title: 'Trusted by', lead: 'We work with leading rolling stock operators and government agencies.', visit: 'Partner website' },
  quote: {
    title: 'Get a quote', lead: 'Leave your cargo details. Our logisticians will prepare the best solution and a commercial offer.',
    cargo: 'Cargo and route', contact: 'Contact person', optional: 'optional',
    fields: { name: 'Full name', position: 'Job title', phone: 'Phone number', email: 'Email', origin: 'Point of departure', destination: 'Destination', cargoType: 'Cargo type', weight: 'Estimated weight, tons' },
    hints: { origin: 'City or station', destination: 'City or station', cargoType: 'For example: coal, grain, equipment', weight: 'For example: 60', phone: '+7 700 000 00 00', email: 'name@company.com', name: '', position: '' },
    errors: { required: 'Please fill in this field', long: 'This text is too long', phone: 'Check the phone number', email: 'Check the email address', weight: 'Enter a weight greater than zero' },
    submit: 'Get a quote', sending: 'Sending your request…',
    okTitle: 'Request sent', okText: 'Our logisticians have your details and are preparing a quote.', okMore: 'Want to discuss the details right now?', okWa: 'Message us on WhatsApp', again: 'Send another request',
    fail: 'We could not send your request. Try again or call us at', from: 'From', to: 'To', scene: 'Route of your cargo',
    wa: (n, r, c) => `Hello! I have left a request on your website.\nMy name: ${n}\nRoute: ${r}\nCargo: ${c}.\nI would like to discuss the details.`, tons: 'tons',
  },
  contacts: { title: 'Contact us', office: 'Head office', address: '280 Baizakov St., office 17, Almaty', phones: 'Landline', mobile: 'Mobile', email: 'Email for requests', legal: 'Demeu Trading and Logistics LLP', map: 'Map: DEMEU office, 280 Baizakov St., Almaty', open2gis: 'Open in 2GIS', openGoogle: 'Google Maps' },
  footer: { desc: 'Reliable logistics and freight forwarding with full legal support.', rights: 'All rights reserved.' },
}

export const DICTS: Record<Lang, Dict> = { ru, kk, en }
