  import { useEffect, useMemo, useRef, useState } from 'react';
  import { Link } from 'react-router-dom';
  import { DotLottieReact } from '@lottiefiles/dotlottie-react';
  import {
    BadgeCheck,
    Bell,
    BookOpen,
    CalendarDays,
    Coins,
    Flame,
    FolderKanban,
    GraduationCap,
    MessagesSquare,
    Sparkles,
    Ticket,
    Trophy,
    Users,
    Mail,
  } from 'lucide-react';
  import { useAuth } from '../lib/auth';
  import { api } from '../lib/api';
  import MarketingShell from '../components/marketing/MarketingShell';
  import SeoHead, { buildBreadcrumbLd, buildFaqLd, graphLd } from '../components/seo/SeoHead';
  import { SITE, absoluteUrl } from '../lib/site';

  const KEYWORDS =
    'EduCreator, Aprende con horario, crear cursos con IA, cursos con inteligencia artificial, calendario de estudio, aviso 15 minutos, certificado online, comunidad de aprendizaje, Edu Coins, Matubyte, cursos online Colombia';

  const PREVIEW = [
    { name: 'Desarrollo Web', meta: 'Módulo 1 · 2h 30min', pct: 76, tone: '#e7d3b0' },
    { name: 'Marketing Digital', meta: 'Módulo 2 · 1h 45min', pct: 60, tone: '#d5d7ee' },
    { name: 'Python desde Cero', meta: 'Módulo 1 · 3h 10min', pct: 30, tone: '#c9e0cf' },
  ];

  const NEEDS = [
    {
      icon: Sparkles,
      t: 'Cursos con IA',
      d: 'Contenido creado con inteligencia artificial, enfocado en lo que realmente necesitas.',
    },
    {
      icon: CalendarDays,
      t: 'Calendario inteligente',
      d: 'Tú eliges cada cuánto y a qué hora. El sistema lo organiza y te avisa.',
    },
    {
      icon: Mail,
      t: 'Aviso 15 min antes',
      d: 'Recibe un correo recordatorio para que no pierdas ninguna clase.',
    },
    {
      icon: BadgeCheck,
      t: 'Certificado',
      d: 'Al finalizar cada curso, obtén tu certificado de forma automática.',
    },
  ];

  const SCENES = [
    {
      src: 'https://lottie.host/8f73dfa0-397a-4c1a-a50c-ab004564bfac/gJkbuOSUAW.lottie',
      t: 'La clase',
      d: 'Entras al aula y la lección te espera, a la hora que elegiste.',
    },
    {
      src: 'https://lottie.host/68f974f2-00ab-471e-b3d9-ab58f4740c7d/zGMzrozVs6.lottie',
      t: 'Tu tema',
      d: 'Matemáticas, oficio o código. Lo pides y EduCreator arma el curso.',
    },
    {
      src: 'https://lottie.host/d49fef28-0ead-41de-bf94-8546bc5ba92e/JTZackCTSP.lottie',
      t: 'Juntos',
      d: 'Foro, grupos y retos con quien está estudiando lo mismo.',
    },
    {
      src: 'https://lottie.host/4df3eab0-b161-4182-b8ba-8c7f07d229a6/Sger7WTOej.lottie',
      t: 'El diploma',
      d: 'Terminas el curso y te llevas un certificado que se puede validar.',
    },
  ];

  const FRAME = 'border-[2.5px] border-black rounded-[6px] shadow-[4px_4px_0_#000]';
  const BLOCK = 'px-5 py-16 md:px-10';
  const KICKER = 'mono mb-3 text-center text-[#f9cc73]';
  const LEAD = 'mx-auto mt-4 max-w-2xl text-center text-[16px] leading-relaxed font-medium text-[rgba(249,245,242,0.9)]';
  const GRID = 'mx-auto mt-8 grid w-full max-w-6xl gap-4';
  const TITLE = 'display m-0 text-center text-[clamp(32px,6vw,72px)] leading-[0.95] text-[#f4ed36]';

  const RIBBON = [
    'Aprende con horario',
    'Curso con IA',
    'Aula',
    'Quiz',
    'Calendario',
    'Aviso 15 minutos',
    'Certificado',
    'Comunidad',
    'Edu Coins',
    'Retos',
    'Grupos',
    'Rachas',
  ];

  const DOES = [
    {
      icon: Sparkles,
      t: 'Arma el curso',
      d: 'Escribes el tema, el nivel y si es público. EduCreator prepara módulos, lecciones, material y el quiz.',
      color: '#f4ed36',
      ink: '#1a1a1a',
    },
    {
      icon: BookOpen,
      t: 'Aula para estudiar',
      d: 'Cada lección vive en el aula. Avanzas, vuelves y el curso guarda lo que ya diste.',
      color: '#f9cc73',
      ink: '#1a1a1a',
    },
    {
      icon: GraduationCap,
      t: 'Quiz de cierre',
      d: 'Al terminar el módulo respondes el quiz. Sirve para fijar lo que estudiaste antes del certificado.',
      color: '#b5c995',
      ink: '#1a1a1a',
    },
    {
      icon: CalendarDays,
      t: 'Horario tuyo',
      d: 'Todos los días, entre semana o un día a la semana. Tú eliges la hora en que aparece la clase.',
      color: '#f8c1ba',
      ink: '#1a1a1a',
    },
    {
      icon: Bell,
      t: 'Aviso 15 minutos',
      d: 'Llega un correo antes de que empiece. La clase no depende de que te acuerdes.',
      color: '#f9f5f2',
      ink: '#1a1a1a',
    },
    {
      icon: Users,
      t: 'Comunidad',
      d: 'Foro, retos, proyectos, grupos, eventos y rachas. Aprender también es hacerlo con otros.',
      color: '#61609a',
      ink: '#f9f5f2',
    },
    {
      icon: Coins,
      t: 'Edu Coins',
      d: 'Ganas monedas al completar lecciones, responder, cerrar retos y crear proyectos. Algunos cursos públicos se abren con ellas.',
      color: '#f4ed36',
      ink: '#1a1a1a',
    },
    {
      icon: BadgeCheck,
      t: 'Certificado',
      d: 'Terminas el aula, pasas el quiz y bajas el diploma en PNG o PDF. El código se valida en público.',
      color: '#ac4f98',
      ink: '#f9f5f2',
    },
  ];

  const BENEFITS = [
    {
      n: '01',
      t: 'El tema lo pones tú',
      d: 'No entras a un catálogo cerrado. Dices qué quieres aprender y el curso nace de eso.',
    },
    {
      n: '02',
      t: 'La clase tiene hora',
      d: 'La constancia queda en el curso. Si eliges todos los días a las 7:00, esa clase sale cada día.',
    },
    {
      n: '03',
      t: 'El recordatorio llega solo',
      d: 'Quince minutos antes, EduCreator te escribe. El calendario guarda la clase, el evento y la lección hecha.',
    },
    {
      n: '04',
      t: 'Ves tu avance',
      d: 'Inicio y Rutas muestran tus cursos y el porcentaje. No tienes que adivinar por dónde ibas.',
    },
    {
      n: '05',
      t: 'Puedes publicar',
      d: 'Un curso público lo estudian otras personas con cuenta y ven tu nombre. También puede quedarse privado.',
    },
    {
      n: '06',
      t: 'Aprendes acompañado',
      d: 'Foro, grupos de estudio, retos, proyectos y eventos con ticket. Al inscribirte, el evento entra al calendario.',
    },
    {
      n: '07',
      t: 'El esfuerzo deja huella',
      d: 'Edu Coins por avanzar y un certificado con código que cualquiera puede comprobar.',
    },
    {
      n: '08',
      t: 'Hay a quién escribir',
      d: 'Soporte para cursos, certificados, comunidad y acceso. Si el tema es la empresa, el formulario de Acerca de.',
    },
  ];

  const STEPS = [
    {
      n: '01',
      t: 'Pides el tema',
      d: 'Nivel, si el curso es público y qué quieres aprender. En una frase basta para abrir el aula.',
      color: '#f8c1ba',
    },
    {
      n: '02',
      t: 'Se arma el curso',
      d: 'EduCreator deja módulos, lecciones y un quiz al cierre. Tú entras a estudiar.',
      color: '#f4ed36',
    },
    {
      n: '03',
      t: 'Fijas la constancia',
      d: 'Cada cuánto y a qué hora. El correo sale 15 minutos antes de esa clase.',
      color: '#f9cc73',
    },
    {
      n: '04',
      t: 'Cierras con diploma',
      d: 'Terminas, respondes el quiz y te llevas el certificado de EduCreator.',
      color: '#b5c995',
    },
  ];

  const CADENCE = [
    { t: 'Todos los días', d: 'Una clase diaria, a la misma hora.' },
    { t: 'Entre semana', d: 'Lunes a viernes. El fin de semana queda libre.' },
    { t: 'Un día a la semana', d: 'Eliges el día y la hora. Una cita fija.' },
  ];

  const COMMUNITY = [
    { icon: MessagesSquare, t: 'Foro', d: 'Preguntas y respuestas entre quien estudia.' },
    { icon: Trophy, t: 'Retos', d: 'Entras y lo haces con otros. Suman Edu Coins.' },
    { icon: FolderKanban, t: 'Proyectos', d: 'Lo que la gente ya construyó, a la vista.' },
    { icon: Users, t: 'Grupos', d: 'Espacios para estudiar el mismo curso juntos.' },
    { icon: Ticket, t: 'Eventos', d: 'Sesión con fecha, ticket y constancia de que estuviste.' },
    { icon: Flame, t: 'Rachas', d: 'Días seguidos estudiando. Se ve quién no corta.' },
  ];

  const FAQ = [
    {
      q: '¿Qué es EduCreator?',
      a: 'Es la aplicación de Matubyte para crear un curso con inteligencia artificial y estudiarlo hasta el certificado. Incluye aula, horario, calendario, comunidad, Edu Coins y soporte.',
    },
    {
      q: '¿Qué significa Aprende con horario?',
      a: 'Que el curso no es una lista suelta. Tú eliges la constancia y la hora, EduCreator deja la clase en el calendario y te escribe 15 minutos antes.',
    },
    {
      q: '¿Cómo se crea un curso con IA?',
      a: 'En Crear eliges el nivel, si el curso es público y el tema. EduCreator arma los módulos, las lecciones y el quiz.',
    },
    {
      q: '¿Puedo estudiar un curso que hizo otra persona?',
      a: 'Sí. Los cursos públicos listos aparecen en Inicio y en esta página. Algunos son gratis y otros piden Edu Coins para inscribirse.',
    },
    {
      q: '¿Dónde veo clases y eventos?',
      a: 'En el calendario de EduCreator: clases de tus cursos, eventos a los que te inscribes y lecciones que ya terminaste.',
    },
    {
      q: '¿Qué es la comunidad?',
      a: 'Foro, retos, proyectos, grupos, eventos y rachas. Un evento al que te inscribes queda en tu calendario, con aviso 15 minutos antes.',
    },
    {
      q: '¿Qué son las Edu Coins?',
      a: 'Monedas de EduCreator. Las ganas al completar lecciones, responder en la comunidad, cerrar retos y crear proyectos. Sirven para desbloquear cursos y experiencias.',
    },
    {
      q: '¿El certificado se puede comprobar?',
      a: 'Sí. Al terminar el curso lo bajas en PNG o PDF. El código se valida en público, sin entrar a tu cuenta.',
    },
  ];

  const LEVEL_NAME = {
    inicial: 'Desde cero',
    principiante: 'Desde cero',
    intermedio: 'Con bases',
    avanzado: 'En profundidad',
  };

  function priceLabel(coins) {
    const amount = Number(coins) || 0;
    if (amount <= 0) return 'Gratis';
    return `${amount.toLocaleString('es-CO')} Edu Coins`;
  }

  const NAV = ['Inicio', 'Mis cursos', 'Calendario', 'Certificados', 'Ajustes'];
  const THUMBS = ['bg-[#e7d3b0]', 'bg-[#d4d6ef]', 'bg-[#b7d4b4]'];

  function EduStage() {
    return (
      <div className="relative mx-auto h-[400px] w-full max-w-[520px] overflow-hidden sm:h-[430px] min-[980px]:h-full min-[980px]:max-w-[500px]" aria-hidden="true">
        <div className="absolute top-[2%] right-0 z-[1] h-[44%] w-[48%] bg-[#f4ed36]" />
        <img
          className="absolute top-[9%] right-[9%] z-[2] h-[44%] w-[34%] object-cover object-[46%_18%]"
          src="/edu-student.jpg"
          alt=""
        />
        <span className="absolute top-0 right-[50%] z-[3] leading-none">
          <svg viewBox="0 0 24 24" width="18" height="18">
            <path
              fill="#1a1a1a"
              d="M12 1.2 13.4 8.2 20.2 6.6 15.2 12l5 5.4-6.8-1.6L12 22.8 10.6 15.8 3.8 17.4 8.8 12 3.8 6.6 10.6 8.2 12 1.2Z"
            />
          </svg>
        </span>
        <div className="absolute top-[48%] left-0 z-[3] w-[58%] -translate-y-1/2 drop-shadow-[0_16px_18px_rgba(42,39,68,0.16)]">
          <div className="grid h-auto min-h-0 grid-cols-[74px_1fr] overflow-hidden rounded-t-[12px] rounded-b-[3px] border-[7px] border-b-[9px] border-[#e6e9ee] bg-white text-[#1c2430] shadow-[0_0_0_1px_#c5ccd4]">
            <aside className="flex flex-col gap-1.5 border-r border-[#eceff3] bg-[#fbfcfd] px-1.5 py-2.5 text-[8px]">
              <strong className="mb-0.5 flex items-center gap-1 text-[9px]">
                <span className="size-2.5 rounded bg-[#6d6bb8]" />
                EduCreator
              </strong>
              {NAV.map((label) => (
                <p
                  key={label}
                  className={`m-0 flex items-center gap-1 font-semibold ${label === 'Mis cursos' ? 'font-extrabold text-[#3d3a86]' : 'text-[#667085]'}`}
                >
                  <span className={`size-1.5 shrink-0 rounded-[2px] ${label === 'Mis cursos' ? 'bg-[#6d6bb8]' : 'bg-[#d5dae2]'}`} />
                  {label}
                </p>
              ))}
            </aside>
            <div className="px-2 py-2.5">
              <h3 className="m-0 mb-2 text-[12px] font-extrabold">Mis cursos</h3>
              <ul className="m-0 grid list-none gap-2 p-0">
                {PREVIEW.map((course, index) => (
                  <li key={course.name} className="grid grid-cols-[34px_1fr_auto] items-center gap-1.5">
                    <i className={`block h-7 w-[34px] rounded-[4px] ${THUMBS[index]}`} />
                    <div>
                      <b className="block text-[9px] leading-tight">{course.name}</b>
                      <small className="block text-[7px] font-semibold text-[#8a93a3]">{course.meta}</small>
                      <em className="mt-0.5 block h-[3px] overflow-hidden rounded-full bg-[#eceff4] not-italic">
                        <span className="block h-full rounded-full bg-[#6a68b4]" style={{ width: `${course.pct}%` }} />
                      </em>
                    </div>
                    <s className="text-[7px] font-semibold text-[#8a93a3] no-underline">{course.pct}%</s>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="relative -mx-[6%] h-2.5 rounded-b-xl bg-gradient-to-b from-[#f7f8fb] via-[#d5dae2] to-[#b7c0cc]">
            <span className="absolute top-0 left-1/2 h-1 w-[18%] -translate-x-1/2 rounded-b-md bg-[#c5ccd6]" />
          </div>
        </div>
        <article className="absolute top-[1%] right-0 z-[4] flex w-[148px] gap-1.5 rounded-2xl bg-white p-2 text-[#1c2430] shadow-[0_14px_30px_rgba(26,26,26,0.14)]">
          <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-[#fff4c2] text-[#1a1a1a]">
            <CalendarDays size={14} strokeWidth={2.2} />
          </span>
          <div>
            <b className="block text-[11px] leading-tight">Tu clase es en 15 minutos</b>
            <strong className="mt-1 block text-[11px]">Desarrollo Web</strong>
            <small className="block text-[9px] text-[#8a93a3]">Hoy · 10:00 a.m.</small>
            <em className="mt-1.5 inline-block rounded-full bg-[#6a68b4] px-2 py-0.5 text-[9px] font-bold text-white not-italic">
              Ver curso
            </em>
          </div>
        </article>
        <article className="absolute right-[2%] bottom-[24%] z-[4] flex w-[190px] items-center gap-2 rounded-2xl bg-white px-2 py-1.5 text-[#1c2430] shadow-[0_14px_30px_rgba(26,26,26,0.14)]">
          <i className="h-7 w-9 shrink-0 rounded-md bg-[linear-gradient(160deg,transparent_40%,rgba(255,255,255,0.35)_40%),#8d7358]" />
          <div>
            <strong className="block text-[11px]">Desarrollo Web</strong>
            <small className="block text-[9px] text-[#8a93a3]">Módulo 1 · 2h 20min</small>
          </div>
          <span className="ml-auto grid size-6 shrink-0 place-items-center rounded-full bg-[#6a68b4] text-[8px] text-white">
            ▶
          </span>
        </article>
        <svg className="pointer-events-none absolute right-[2%] bottom-[2%] z-[2] h-10 w-[120px]" viewBox="0 0 220 80" fill="none" aria-hidden="true">
          <path d="M6 18c42 6 58 52 108 44s68-22 100 10" stroke="#2a2744" strokeWidth="1.6" />
        </svg>
        <i className="absolute right-[22%] bottom-[8%] z-[2] size-3 bg-[#f4ed36]" aria-hidden="true" />
      </div>
    );
  }

  function Reveal({ children, className = '', delay = 0 }) {
    const ref = useRef(null);
    const [on, setOn] = useState(false);

    useEffect(() => {
      const node = ref.current;
      if (!node) return undefined;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setOn(true);
        return undefined;
      }
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          setOn(true);
          observer.disconnect();
        },
        { threshold: 0.08, rootMargin: '0px 0px -4% 0px' }
      );
      observer.observe(node);
      return () => observer.disconnect();
    }, []);

    return (
      <div
        ref={ref}
        className={`flex h-full flex-col transition duration-700 ease-out [&>*]:flex-1 ${on ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'}${className ? ` ${className}` : ''}`}
        style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      >
        {children}
      </div>
    );
  }

  function CourseCover({ src, title }) {
    const [failed, setFailed] = useState(false);
    if (!src || failed) {
      return (
        <div
          className="grid size-full place-items-center bg-[radial-gradient(circle_at_20%_20%,#f4ed36_0,transparent_42%),linear-gradient(145deg,#8584bd,#375027)] font-[Archivo_Black,Impact,sans-serif] text-[64px] text-[#f9f5f2]"
          aria-hidden="true"
        >
          {(title || 'C').trim().slice(0, 1).toUpperCase()}
        </div>
      );
    }
    return (
      <img src={src} alt="" onError={() => setFailed(true)} />
    );
  }

  export default function EduLanding() {
    const auth = useAuth();
    const startTo = auth.user ? '/edu' : '/register';
    const createTo = auth.user ? '/edu/crear' : '/register';
    const [courses, setCourses] = useState([]);
    const [coursesReady, setCoursesReady] = useState(false);

    useEffect(() => {
      let stop = false;
      api('/api/edu/public')
        .then((json) => {
          if (!stop) setCourses((json.courses || []).slice(0, 3));
        })
        .catch(() => {
          if (!stop) setCourses([]);
        })
        .finally(() => {
          if (!stop) setCoursesReady(true);
        });
      return () => {
        stop = true;
      };
    }, []);

    const description =
      'EduCreator de Matubyte: crea cursos con IA, estudia en el aula y aprende con horario. Calendario, correo 15 minutos antes, comunidad, Edu Coins y certificado que se puede validar.';

    const jsonLd = useMemo(
      () =>
        graphLd(
          {
            '@type': 'WebPage',
            '@id': absoluteUrl('/educreator#webpage'),
            url: absoluteUrl('/educreator'),
            name: 'EduCreator: aprende con horario',
            description,
            inLanguage: 'es-CO',
            isPartOf: { '@id': absoluteUrl('/#website') },
            about: { '@id': absoluteUrl('/educreator#app') },
            publisher: { '@id': absoluteUrl('/#organization') },
          },
          {
            '@type': 'SoftwareApplication',
            '@id': absoluteUrl('/educreator#app'),
            name: 'EduCreator',
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'Web',
            url: absoluteUrl('/educreator'),
            inLanguage: 'es',
            description,
            featureList: [
              'Crear cursos con IA: módulos, lecciones y quiz',
              'Horario de estudio y correo 15 minutos antes',
              'Calendario de clases, eventos y lecciones',
              'Comunidad: foro, retos, grupos, proyectos y rachas',
              'Edu Coins',
              'Certificado descargable con validación pública',
            ],
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
              description: 'Empieza con tu cuenta de Matu AI. Hay cursos públicos gratis.',
            },
            provider: {
              '@type': 'Organization',
              name: SITE.companyName,
              url: SITE.url,
            },
          },
          buildFaqLd(FAQ, '/educreator#faq'),
          buildBreadcrumbLd([
            { name: 'Inicio', path: '/' },
            { name: 'EduCreator', path: '/educreator' },
          ]),
          courses.length
            ? {
                '@type': 'ItemList',
                '@id': absoluteUrl('/educreator#cursos'),
                name: 'Cursos públicos de EduCreator',
                itemListElement: courses.map((course, index) => ({
                  '@type': 'ListItem',
                  position: index + 1,
                  item: {
                    '@type': 'Course',
                    name: course.title || 'Curso público',
                    description: course.summary || 'Curso público en EduCreator.',
                    url: absoluteUrl('/educreator#cursos'),
                    provider: {
                      '@type': 'Organization',
                      name: 'EduCreator',
                      url: absoluteUrl('/educreator'),
                    },
                  },
                })),
              }
            : null
        ),
      [courses, description]
    );

    const ribbon = [...RIBBON, ...RIBBON];

    return (
      <MarketingShell variant="edu">
        <SeoHead
          title="Aprende con horario: crea cursos con IA y certifícate"
          description={description}
          path="/educreator"
          keywords={KEYWORDS}
          imageAlt="EduCreator de Matubyte: Aprende con horario"
          jsonLd={jsonLd}
        />

        <div className="w-full">
          <section
            className="flex flex-col bg-[#8485bd] min-[980px]:grid min-[980px]:h-[calc(100svh-68px)] min-[980px]:grid-rows-[minmax(0,1fr)_auto] min-[980px]:overflow-hidden"
            aria-labelledby="edu-phrase"
          >
            <div className="grid min-h-0 items-center gap-3 overflow-hidden px-5 py-3 min-[980px]:grid-cols-[minmax(0,1fr)_minmax(280px,500px)] min-[980px]:gap-2 min-[980px]:px-[5vw]">
              <div className="anim-rise relative min-w-0 max-w-full self-center min-[980px]:max-w-[680px] min-[980px]:justify-self-end">
                <p className="mono mb-1.5 tracking-[0.14em] text-[rgba(249,245,242,0.78)]">
                  EduCreator
                  <span aria-hidden="true"> · </span>
                  {SITE.companyShort}
                </p>
                <h1
                  id="edu-phrase"
                  className="display m-0 max-w-full text-left text-[clamp(52px,10svh,112px)] !leading-[0.76] !tracking-[-0.045em]"
                >
                  <span className="block text-[#f4ed36]">Aprende.</span>
                  <span className="block text-[#f7f4ef]">Con</span>
                  <span className="block text-[#f7f4ef]">horario.</span>
                </h1>
                <p className="mt-2.5 max-w-md text-left text-[14px] leading-snug font-medium text-[rgba(249,245,242,0.9)]">
                  Elige cada cuánto y a qué hora. Tú decides. El calendario lo guarda y el correo llega 15 minutos antes.
                </p>
                <div className="mt-3.5 flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
                  <Link
                    to={startTo}
                    className="cta-label inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#f4ed36] px-4 text-[14.5px] !text-[#1a1a1a] no-underline"
                  >
                    {auth.user ? 'Abrir EduCreator' : 'Crear mi espacio'}
                    <span aria-hidden="true">→</span>
                  </Link>
                  <a
                    href="#cursos"
                    className="cta-label inline-flex h-11 items-center justify-center rounded-full border-[1.5px] border-[#f7f4ef] bg-transparent px-4 text-[14.5px] !text-[#f7f4ef] no-underline"
                  >
                    Ver cursos públicos
                  </a>
                </div>
              </div>
              <EduStage />
            </div>

            <div className="relative z-10 grid shrink-0 gap-3 overflow-hidden bg-[#f6f2e7] px-5 py-4 text-[#1a1a1a] md:grid-cols-[minmax(200px,0.62fr)_1.7fr] md:items-center md:px-8 md:py-3.5 lg:px-12">
              <div className="relative z-[1]">
                <p className="mono mb-2 tracking-[0.16em] text-[#8a847c]">Tu curso, a tu ritmo</p>
                <h2
                  id="needs-title"
                  className="m-0 max-w-[16rem] font-[Fraunces,Georgia,serif] text-[clamp(26px,2.15vw,36px)] leading-[0.98] font-[560] tracking-[-0.03em] text-[#161616]"
                >
                  Todo lo que necesitas para aprender mejor.
                </h2>
              </div>
              <div className="relative z-[1] grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {NEEDS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <article
                      key={item.t}
                      className="flex flex-col gap-1.5 rounded-2xl border border-[#e4ddd2] bg-white px-3 py-3"
                    >
                      <span className="grid size-8 place-items-center rounded-full bg-[#f4ed36] text-[#1a1a1a]">
                        <Icon size={16} strokeWidth={2.3} aria-hidden="true" />
                      </span>
                      <h3 className="mt-1 mb-0 text-[14.5px] font-extrabold">{item.t}</h3>
                      <p className="m-0 text-[12.5px] leading-snug font-medium text-[#5f5a54]">{item.d}</p>
                      <em className="mt-auto self-end text-[14px] font-bold text-[#1a1a1a] not-italic">→</em>
                    </article>
                  );
                })}
              </div>
              <i className="pointer-events-none absolute -bottom-36 -left-32 z-0 size-[220px] rounded-full border-[1.5px] border-[#1a1a1a]" aria-hidden="true" />
              <i className="pointer-events-none absolute -bottom-28 -left-24 z-0 size-[150px] rounded-full bg-[#f4ed36]" aria-hidden="true" />
              <i
                className="pointer-events-none absolute right-7 bottom-6 size-8 bg-[radial-gradient(#1a1a1a_1.35px,transparent_1.45px)] bg-[length:11px_11px]"
                aria-hidden="true"
              />
            </div>
          </section>

          <div className="overflow-hidden border-y-2 border-black/35 bg-[#1a1a1a] text-[#f4ed36]" aria-hidden="true">
            <div className="flex w-max animate-[t-scroll_32s_linear_infinite] gap-9 py-3.5 motion-reduce:animate-none">
              {ribbon.map((item, index) => (
                <span key={`${item}-${index}`} className="display text-[clamp(16px,2vw,22px)] tracking-wide whitespace-nowrap before:mr-9 before:text-[#f9cc73] before:content-['·']">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2 px-5 pt-4" aria-label="Secciones">
            {['Escenas', 'Qué hace', 'Beneficios', 'Cómo', 'Horario', 'Cursos', 'Comunidad', 'Preguntas'].map((label) => (
              <a
                key={label}
                href={`#${{ Escenas: 'escenas', 'Qué hace': 'que-hace', Beneficios: 'beneficios', Cómo: 'como', Horario: 'horario', Cursos: 'cursos', Comunidad: 'comunidad', Preguntas: 'preguntas' }[label]}`}
                className="mono text-[12px] tracking-[0.08em] text-[rgba(249,245,242,0.82)] no-underline hover:text-[#f4ed36]"
              >
                {label}
              </a>
            ))}
          </nav>

          <section id="escenas" className={BLOCK} aria-labelledby="escenas-title">
            <Reveal>
              <p className={KICKER}>En movimiento</p>
              <h2 id="escenas-title" className={TITLE}>Cuatro escenas.</h2>
              <p className={LEAD}>La clase, el tema, la gente y el diploma. Eso es EduCreator.</p>
            </Reveal>
            <div className={`${GRID} sm:grid-cols-2 lg:grid-cols-4`}>
              {SCENES.map((scene, index) => (
                <Reveal key={scene.src} delay={index * 80}>
                  <figure className={`${FRAME} m-0 flex h-full flex-col overflow-hidden bg-[#f9f5f2] text-[#1a1a1a]`}>
                    <div className="h-60 bg-white">
                      <DotLottieReact src={scene.src} loop autoplay className="size-full" aria-label={scene.t} />
                    </div>
                    <figcaption className="flex flex-1 flex-col gap-1.5 p-4">
                      <h3 className="display m-0 text-[clamp(26px,3vw,34px)] leading-none">{scene.t}</h3>
                      <p className="m-0 text-[15px] leading-snug font-bold">{scene.d}</p>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </section>

          <section id="que-hace" className={BLOCK} aria-labelledby="que-hace-title">
            <Reveal>
              <p className={KICKER}>Qué hace EduCreator</p>
              <h2 id="que-hace-title" className={TITLE}>Del tema al diploma.</h2>
              <p className={LEAD}>
                Una sola aplicación para crear el curso, estudiarlo a tu hora y salir con algo que se puede mostrar.
              </p>
            </Reveal>
            <div className={`${GRID} sm:grid-cols-2 lg:grid-cols-4`}>
              {DOES.map((item, index) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.t} delay={index * 60}>
                    <article className={`${FRAME} flex h-full flex-col gap-2.5 p-5`} style={{ background: item.color, color: item.ink }}>
                      <Icon size={22} strokeWidth={2.2} aria-hidden="true" />
                      <h3 className="display m-0 text-[clamp(26px,3vw,34px)] leading-none">{item.t}</h3>
                      <p className="m-0 text-[15px] leading-snug font-bold">{item.d}</p>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </section>

          <section id="beneficios" className={BLOCK} aria-labelledby="beneficios-title">
            <Reveal>
              <p className={KICKER}>Beneficios</p>
              <h2 id="beneficios-title" className={TITLE}>Por qué se queda.</h2>
              <p className={LEAD}>La frase no es un adorno. El curso se estudia a la hora que tú eliges.</p>
            </Reveal>
            <div className={`${GRID} sm:grid-cols-2 lg:grid-cols-4`}>
              {BENEFITS.map((item, index) => (
                <Reveal key={item.n} delay={(index % 4) * 70}>
                  <article className={`${FRAME} bg-[rgba(249,245,242,0.08)] p-5 text-[#f9f5f2]`}>
                    <span className="mono text-[#f4ed36]">{item.n}</span>
                    <h3 className="display m-0 text-[clamp(26px,3vw,34px)] leading-none">{item.t}</h3>
                    <p className="m-0 text-[15px] leading-snug font-bold">{item.d}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </section>

          <section id="como" className={BLOCK} aria-labelledby="como-title">
            <Reveal>
              <p className={KICKER}>Cómo funciona</p>
              <h2 id="como-title" className={TITLE}>Cuatro pasos.</h2>
            </Reveal>
            <div className={`${GRID} sm:grid-cols-2 lg:grid-cols-4`}>
              {STEPS.map((step, index) => (
                <Reveal key={step.n} delay={index * 80}>
                  <article className={`${FRAME} flex h-full flex-col gap-2.5 p-5 text-[#1a1a1a]`} style={{ background: step.color }}>
                    <span className="mono">{step.n}</span>
                    <h3 className="display m-0 text-[clamp(26px,3vw,34px)] leading-none">{step.t}</h3>
                    <p className="m-0 text-[15px] leading-snug font-bold">{step.d}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </section>

          <section id="horario" className={BLOCK} aria-labelledby="horario-title">
            <div className="mx-auto grid w-full max-w-6xl items-stretch gap-4 md:grid-cols-[1.3fr_0.9fr] md:gap-6">
              <Reveal>
                <div>
                  <p className={`${KICKER} text-left max-md:text-center`}>El horario</p>
                  <h2 id="horario-title" className={`${TITLE} text-left max-md:text-center`}>La clase tiene hora.</h2>
                  <p className={`${LEAD} text-left max-md:text-center md:mx-0`}>
                    Eliges la constancia dentro del curso. EduCreator la pone en tu calendario y manda el correo antes de empezar.
                  </p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    {CADENCE.map((item) => (
                      <article key={item.t} className={`${FRAME} bg-[#f9f5f2] p-4 text-[#1a1a1a] shadow-[3px_3px_0_#000]`}>
                        <h3 className="m-0 mb-1 text-[16px]">{item.t}</h3>
                        <p className="m-0 text-[15px] leading-snug font-bold">{item.d}</p>
                      </article>
                    ))}
                  </div>
                </div>
              </Reveal>
              <Reveal delay={120}>
                <aside className={`${FRAME} flex flex-col gap-3 self-end bg-[#f4ed36] p-5 text-[#1a1a1a] -rotate-[1.5deg] max-md:rotate-0`} aria-label="Ejemplo del aviso">
                  <p className="mono">Correo · 15 minutos antes</p>
                  <strong className="display text-[clamp(28px,4vw,40px)] leading-none">Tu clase empieza en 15 minutos</strong>
                  <p className="m-0 text-[15px] leading-snug font-bold">
                    Hola. Hoy sigue tu curso a la hora que elegiste. Entra al aula y retoma la lección.
                  </p>
                  <span className="mono text-[11px]">EduCreator · {SITE.companyShort}</span>
                </aside>
              </Reveal>
            </div>
          </section>

          <section id="cursos" className={BLOCK} aria-labelledby="cursos-title">
            <Reveal>
              <p className={KICKER}>Cursos públicos</p>
              <h2 id="cursos-title" className={TITLE}>Tres para empezar.</h2>
              <p className={LEAD}>
                Cursos que alguien publicó y ya están listos. Entras, estudias y, si quieres, armas el tuyo.
              </p>
            </Reveal>
            {!coursesReady ? (
              <div className={`${GRID} sm:grid-cols-3`} aria-hidden="true">
                {[0, 1, 2].map((key) => (
                  <div key={key} className={`${FRAME} min-h-88 animate-pulse bg-[rgba(249,245,242,0.14)] shadow-none`} />
                ))}
              </div>
            ) : courses.length ? (
              <div className={`${GRID} sm:grid-cols-3`}>
                {courses.map((course, index) => (
                  <Reveal key={course.id} delay={index * 90}>
                    <Link to={`/edu/cursos/${course.id}`} className={`${FRAME} flex h-full flex-col overflow-hidden bg-[#f9f5f2] text-[#1a1a1a] no-underline transition hover:-translate-y-1 hover:shadow-[7px_7px_0_#000]`}>
                      <div className="aspect-[16/10] bg-[#61609a] [&_img]:size-full [&_img]:object-cover">
                        <CourseCover src={course.cover_url} title={course.title} />
                      </div>
                      <div className="flex flex-1 flex-col gap-2 p-4">
                        <p className="mono m-0 flex justify-between gap-2 text-[11px]">
                          <span>{LEVEL_NAME[course.level] || 'Curso'}</span>
                          <span>{priceLabel(course.price_coins)}</span>
                        </p>
                        <h3 className="display m-0 text-[clamp(22px,2.6vw,30px)] leading-tight">{course.title || 'Curso'}</h3>
                        <p className="m-0 line-clamp-3 text-[15px] leading-snug font-semibold">
                          {course.summary || 'Curso público en EduCreator, listo para estudiar.'}
                        </p>
                        <small className="mt-auto text-[13px] font-bold">{course.author_name ? `Por ${course.author_name}` : 'Público'}</small>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            ) : (
              <Reveal>
                <div className={`${FRAME} mx-auto mt-8 w-full max-w-xl bg-[#f9f5f2] p-6 text-center text-[#1a1a1a]`}>
                  <h3 className="display m-0 text-[clamp(32px,6vw,48px)] leading-none">El primero puede ser el tuyo.</h3>
                  <p className="my-3">Cuando un curso público esté listo, va a aparecer aquí.</p>
                  <Link to={createTo} className="btn-pill cta-label w-auto max-sm:w-full">
                    Crear un curso
                  </Link>
                </div>
              </Reveal>
            )}
          </section>

          <section id="comunidad" className={BLOCK} aria-labelledby="comunidad-title">
            <Reveal>
              <p className={KICKER}>Comunidad</p>
              <h2 id="comunidad-title" className={TITLE}>No estudias solo.</h2>
              <p className={LEAD}>El aula es tuya. La comunidad es de quien está aprendiendo lo mismo, al lado.</p>
            </Reveal>
            <div className={`${GRID} sm:grid-cols-2 lg:grid-cols-3`}>
              {COMMUNITY.map((item, index) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.t} delay={index * 50}>
                    <article className={`${FRAME} bg-[rgba(181,201,149,0.16)] p-4 text-[#f9f5f2] shadow-none`}>
                      <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
                      <h3 className="mt-2 mb-1 text-[18px]">{item.t}</h3>
                      <p className="m-0 text-[15px] leading-snug font-bold">{item.d}</p>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </section>

          <section id="preguntas" className={BLOCK} aria-labelledby="preguntas-title">
            <Reveal>
              <p className={KICKER}>Preguntas</p>
              <h2 id="preguntas-title" className={TITLE}>Antes de entrar.</h2>
            </Reveal>
            <div className="mx-auto mt-6 grid w-full max-w-3xl gap-2.5">
              {FAQ.map((item) => (
                <details key={item.q} className="rounded-[14px] border-[1.5px] border-[rgba(249,245,242,0.22)] bg-black/12 px-4 py-3.5">
                  <summary className="cursor-pointer text-[16px] font-extrabold text-[#f9f5f2]">{item.q}</summary>
                  <p className="mt-2 mb-0 leading-relaxed text-[rgba(249,245,242,0.9)]">{item.a}</p>
                </details>
              ))}
            </div>
            <p className="mt-5 text-center text-[rgba(249,245,242,0.86)]">
              ¿Ya tienes un código?{' '}
              <Link to="/edu/validar" className="text-[#f4ed36]">Valida el certificado</Link>.
            </p>
          </section>

          <section className={`${FRAME} mx-5 mb-10 bg-[#f4ed36] px-5 py-12 text-center text-[#1a1a1a] shadow-[6px_6px_0_#000] md:mx-10 md:py-16`} aria-labelledby="edu-close-title">
            <p className="mono text-[#1a1a1a]">EduCreator · {SITE.companyShort}</p>
            <h2 id="edu-close-title" className="display my-3 text-[clamp(56px,12vw,120px)] leading-[0.88]">
              Aprende.
              <br />
              Con horario.
            </h2>
            <p className="mx-auto mb-5 max-w-xl text-[16px] leading-relaxed font-bold">
              Crea el curso, ponle hora y estudia hasta el certificado. Hecho por {SITE.companyName}, en {SITE.companyCountry}.
            </p>
            <Link to={startTo} className="btn-pill cta-label w-auto bg-[#1a1a1a] text-[#f4ed36] max-sm:w-full">
              {auth.user ? 'Abrir EduCreator' : 'Empezar en EduCreator'}
            </Link>
          </section>
        </div>

      </MarketingShell>
    );
  }
