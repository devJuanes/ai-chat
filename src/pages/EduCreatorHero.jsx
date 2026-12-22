import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import {
  BadgeCheck,
  BookOpen,
  Coins,
  Flame,
  FolderKanban,
  GraduationCap,
  MessagesSquare,
  Sparkles,
  Ticket,
  Trophy,
  Users,
} from "lucide-react";
import { useAuth } from "../lib/auth";
import { api } from "../lib/api";
import { MarketingFooter } from "../components/marketing/MarketingShell";
import SeoHead, { buildBreadcrumbLd, buildFaqLd, graphLd } from "../components/seo/SeoHead";
import { SITE, absoluteUrl } from "../lib/site";
import {
  EDU_CREATE,
  EDU_HOME,
  EDU_LANDING,
  EDU_LOGIN,
  EDU_REGISTER,
  EDU_REGISTER_CREATE,
} from "../lib/eduPaths";
import { hasApp } from "../lib/apps";

/* =========================================================
   EDUCREATOR HERO
   React + Tailwind CSS
   ========================================================= */

/* =========================================================
   ICONS
   ========================================================= */

const ArrowRight = ({ size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M5 12H19"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M13 6L19 12L13 18"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PlayIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M8 5.5V18.5L18.5 12L8 5.5Z" />
  </svg>
);

/* =========================================================
   LOGO
   ========================================================= */

function EduBrand() {
  return (
    <Link
      to={EDU_LANDING}
      className="flex shrink-0 items-center gap-3 no-underline"
      aria-label="EduCreator"
    >
      <div className="relative flex h-[42px] w-[42px] items-center justify-center rounded-[11px] border-[3px] border-[#11162f] bg-[#fff82c] shadow-[3px_3px_0_#11162f]">
        <div className="flex h-[24px] w-[20px] -rotate-[7deg] items-center justify-center rounded-[4px] border-[2px] border-[#11162f]">
          <span className="text-[13px] font-black text-[#11162f]">
            ✦
          </span>
        </div>
      </div>

      <span className="text-[22px] font-black leading-none tracking-[-1px] text-[#fff82c] sm:text-[26px]">
        EDUCREATOR
      </span>
    </Link>
  );
}

/* =========================================================
   COURSE ROW
   ========================================================= */

function CourseRow({
  title,
  duration,
  progress,
  bg = "bg-[#ead8b5]",
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`h-[43px] w-[43px] shrink-0 rounded-[6px] ${bg}`}
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-bold leading-tight text-[#171c38]">
            {title}
          </span>

          <span className="text-[9px] font-medium text-[#777b98]">
            {progress}%
          </span>
        </div>

        <p className="mt-[3px] text-[8px] text-[#85889d]">
          {duration}
        </p>

        <div className="mt-[7px] h-[3px] overflow-hidden rounded-full bg-[#e5e4eb]">
          <div
            className="h-full rounded-full bg-[#7770bc]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   EDUCREATOR DASHBOARD
   ========================================================= */

function EduCreatorDashboard() {
  return (
    <div className="relative w-[470px] max-w-full">
      <div className="rounded-[14px] border-[7px] border-[#171c38] bg-[#171c38] shadow-[0_25px_50px_rgba(20,25,55,0.22)]">
        <div className="overflow-hidden rounded-[5px] bg-white">
          <div className="flex h-[300px]">
            {/* Sidebar */}
            <aside className="w-[118px] shrink-0 border-r border-[#ececf2] bg-[#fbfbfd] px-4 py-5">
              <div className="mb-8 flex items-center gap-2">
                <div className="h-[13px] w-[13px] rounded-[4px] bg-[#7770bc]" />

                <span className="text-[10px] font-bold text-[#171c38]">
                  EduCreator
                </span>
              </div>

              <div className="space-y-[17px]">
                <div className="flex items-center gap-2 text-[9px] text-[#888ba0]">
                  <span>⌂</span>
                  <span>Inicio</span>
                </div>

                <div className="flex items-center gap-2 text-[9px] font-bold text-[#7770bc]">
                  <span>▦</span>
                  <span>Mis cursos</span>
                </div>

                <div className="flex items-center gap-2 text-[9px] text-[#888ba0]">
                  <span>◫</span>
                  <span>Aula</span>
                </div>

                <div className="flex items-center gap-2 text-[9px] text-[#888ba0]">
                  <span>◇</span>
                  <span>Certificados</span>
                </div>

                <div className="flex items-center gap-2 text-[9px] text-[#888ba0]">
                  <span>⚙</span>
                  <span>Ajustes</span>
                </div>
              </div>
            </aside>

            {/* Main dashboard */}
            <main className="min-w-0 flex-1 px-5 py-5">
              <h3 className="text-[16px] font-bold tracking-[-0.4px] text-[#171c38]">
                Mis cursos
              </h3>

              <div className="mt-5 space-y-5">
                <CourseRow
                  title="Desarrollo Web"
                  duration="Módulo 1 · 2h 30min"
                  progress={76}
                />

                <CourseRow
                  title="Marketing Digital"
                  duration="Módulo 2 · 1h 45min"
                  progress={60}
                  bg="bg-[#d9d6f1]"
                />

                <CourseRow
                  title="Python desde Cero"
                  duration="Módulo 1 · 3h 10min"
                  progress={30}
                  bg="bg-[#c9e1ce]"
                />
              </div>
            </main>
          </div>
        </div>
      </div>

      {/* Laptop base */}
      <div className="relative mx-auto h-[12px] w-[500px] max-w-[105%] rounded-b-[80%] bg-[#b9b9c4] shadow-[0_5px_15px_rgba(0,0,0,0.12)]">
        <div className="absolute left-1/2 top-0 h-[4px] w-[70px] -translate-x-1/2 rounded-b-full bg-[#9899a5]" />
      </div>
    </div>
  );
}

/* =========================================================
   STUDENT IMAGE
   ========================================================= */

function StudentImage() {
  return (
    <div
      className="
        absolute
        right-[1%]
        top-[60px]
        z-[2]
        h-[440px]
        w-[300px]
        overflow-hidden
        rounded-[6px]
      "
    >
      {/* Fondo amarillo */}
      <div className="absolute inset-0 bg-[#fff82c]" />

      <img
        src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=900&q=90"
        alt="Persona estudiando"
        className="relative h-full w-full object-cover object-center"
      />

      <div className="absolute inset-x-0 bottom-0 h-[110px] bg-gradient-to-t from-[#151a38]/10 to-transparent" />
    </div>
  );
}

/* =========================================================
   FLOATING COURSE CARD
   ========================================================= */

function FloatingCourseCard() {
  return (
    <div
      className="
        absolute
        bottom-[15px]
        right-[0%]
        z-[20]
        flex
        w-[255px]
        items-center
        gap-3
        rounded-[17px]
        bg-white
        p-3
        shadow-[0_18px_38px_rgba(20,25,55,0.14)]
      "
    >
      <div className="h-[49px] w-[56px] shrink-0 rounded-[7px] bg-[#ead8b5]" />

      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-bold text-[#171c38]">
          Desarrollo Web
        </p>

        <p className="mt-[3px] text-[9px] text-[#85889e]">
          Módulo 1 · 2h 30min
        </p>
      </div>

      <button
        type="button"
        className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full bg-[#7770bc] text-white"
        aria-label="Reproducir curso"
      >
        <PlayIcon />
      </button>
    </div>
  );
}

/* =========================================================
   DECORATIONS
   ========================================================= */

function Decorations() {
  return (
    <>
      {/* Estrella */}
      <div className="absolute left-[7%] top-[48px] z-[1]">
        <svg width="34" height="34" viewBox="0 0 34 34">
          <path
            d="M17 1V33M1 17H33M5.7 5.7L28.3 28.3M28.3 5.7L5.7 28.3"
            stroke="#151a38"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Cuadrado amarillo superior */}
      <div className="absolute right-[6%] top-[72px] z-[0] h-[55px] w-[55px] bg-[#fff82c]" />

      {/* Cuadrado amarillo inferior */}
      <div className="absolute bottom-[90px] right-[0%] z-[1] h-[44px] w-[44px] bg-[#fff82c]" />

      {/* Línea curva */}
      <svg
        className="absolute right-[-2%] top-[20px] z-[1] h-[380px] w-[490px]"
        viewBox="0 0 500 390"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M70 290C135 350 220 345 278 260C331 181 286 105 360 65C421 32 481 60 490 113"
          stroke="#151a38"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    </>
  );
}

/* =========================================================
   RESTO DE LA LANDING
   ========================================================= */

const KEYWORDS =
  "EduCreator, crear cursos con IA, cursos con inteligencia artificial, aula de estudio, quiz, certificado online, comunidad de aprendizaje, Edu Coins, Matubyte, cursos online Colombia";

const NEEDS = [
  {
    icon: Sparkles,
    t: "Cursos con IA",
    d: "Contenido creado con inteligencia artificial, enfocado en lo que realmente necesitas.",
  },
  {
    icon: BookOpen,
    t: "Aula para estudiar",
    d: "Las lecciones viven en un solo lugar. Entras, avanzas y sigues donde quedaste.",
  },
  {
    icon: GraduationCap,
    t: "Quiz de cierre",
    d: "Cada módulo termina con un quiz para fijar lo que acabas de estudiar.",
  },
  {
    icon: BadgeCheck,
    t: "Certificado",
    d: "Al finalizar cada curso, obtén tu certificado de forma automática.",
  },
];

const SCENES = [
  {
    src: "https://lottie.host/8f73dfa0-397a-4c1a-a50c-ab004564bfac/gJkbuOSUAW.lottie",
    t: "La clase",
    d: "Entras al aula y la lección te espera. Sigues cuando tú quieras.",
  },
  {
    src: "https://lottie.host/68f974f2-00ab-471e-b3d9-ab58f4740c7d/zGMzrozVs6.lottie",
    t: "Tu tema",
    d: "Matemáticas, oficio o código. Lo pides y EduCreator arma el curso.",
  },
  {
    src: "https://lottie.host/d49fef28-0ead-41de-bf94-8546bc5ba92e/JTZackCTSP.lottie",
    t: "Juntos",
    d: "Foro, grupos y retos con quien está estudiando lo mismo.",
  },
  {
    src: "https://lottie.host/4df3eab0-b161-4182-b8ba-8c7f07d229a6/Sger7WTOej.lottie",
    t: "El diploma",
    d: "Terminas el curso y te llevas un certificado que se puede validar.",
  },
];

const RIBBON = [
  "Crea tu curso",
  "Curso con IA",
  "Aula",
  "Quiz",
  "A tu ritmo",
  "Certificado",
  "Comunidad",
  "Edu Coins",
  "Retos",
  "Grupos",
  "Rachas",
];

const DOES = [
  {
    icon: Sparkles,
    t: "Arma el curso",
    d: "Escribes el tema, el nivel y si es público. EduCreator prepara módulos, lecciones, material y el quiz.",
    color: "#f4ed36",
    ink: "#1a1a1a",
  },
  {
    icon: BookOpen,
    t: "Aula para estudiar",
    d: "Cada lección vive en el aula. Avanzas, vuelves y el curso guarda lo que ya diste.",
    color: "#f9cc73",
    ink: "#1a1a1a",
  },
  {
    icon: GraduationCap,
    t: "Quiz de cierre",
    d: "Al terminar el módulo respondes el quiz. Sirve para fijar lo que estudiaste antes del certificado.",
    color: "#b5c995",
    ink: "#1a1a1a",
  },
  {
    icon: BookOpen,
    t: "A tu ritmo",
    d: "Entras al aula cuando quieras. La lección sigue donde la dejaste.",
    color: "#f8c1ba",
    ink: "#1a1a1a",
  },
  {
    icon: Sparkles,
    t: "Listo para estudiar",
    d: "Módulos, lecciones y material salen del tema que pediste. Tú te concentras en aprender.",
    color: "#f9f5f2",
    ink: "#1a1a1a",
  },
  {
    icon: Users,
    t: "Comunidad",
    d: "Foro, retos, proyectos, grupos, eventos y rachas. Aprender también es hacerlo con otros.",
    color: "#61609a",
    ink: "#f9f5f2",
  },
  {
    icon: Coins,
    t: "Edu Coins",
    d: "Ganas monedas al completar lecciones, responder, cerrar retos y crear proyectos. Algunos cursos públicos se abren con ellas.",
    color: "#f4ed36",
    ink: "#1a1a1a",
  },
  {
    icon: BadgeCheck,
    t: "Certificado",
    d: "Terminas el aula, pasas el quiz y bajas el diploma en PNG o PDF. El código se valida en público.",
    color: "#ac4f98",
    ink: "#f9f5f2",
  },
];

const BENEFITS = [
  { n: "01", t: "El tema lo pones tú", d: "No entras a un catálogo cerrado. Dices qué quieres aprender y el curso nace de eso." },
  { n: "02", t: "El curso es tuyo", d: "No esperas un temario ajeno. Sale de lo que quieres aprender." },
  { n: "03", t: "Estudias en el aula", d: "Cada lección está en un solo lugar. Vuelves y sigues donde quedaste." },
  { n: "04", t: "Ves tu avance", d: "Inicio y Rutas muestran tus cursos y el porcentaje. No tienes que adivinar por dónde ibas." },
];

const STEPS = [
  { n: "01", t: "Pides el tema", d: "Nivel, si el curso es público y qué quieres aprender. En una frase basta para abrir el aula.", color: "#f8c1ba" },
  { n: "02", t: "Se arma el curso", d: "EduCreator deja módulos, lecciones y un quiz al cierre. Tú entras a estudiar.", color: "#f4ed36" },
  { n: "03", t: "Estudias en el aula", d: "Avanzas lección por lección. El quiz cierra el módulo antes del diploma.", color: "#f9cc73" },
  { n: "04", t: "Cierras con diploma", d: "Terminas, respondes el quiz y te llevas el certificado de EduCreator.", color: "#b5c995" },
];

const CADENCE = [
  { t: "Pide el tema", d: "Una frase basta. Nivel y si el curso es público." },
  { t: "Entra al aula", d: "Módulos y lecciones listos para estudiar." },
  { t: "Llévate el diploma", d: "Cierras el quiz y bajas el certificado." },
];

const COMMUNITY = [
  { icon: MessagesSquare, t: "Foro", d: "Preguntas y respuestas entre quien estudia." },
  { icon: Trophy, t: "Retos", d: "Entras y lo haces con otros. Suman Edu Coins." },
  { icon: FolderKanban, t: "Proyectos", d: "Lo que la gente ya construyó, a la vista." },
  { icon: Users, t: "Grupos", d: "Espacios para estudiar el mismo curso juntos." },
  { icon: Ticket, t: "Eventos", d: "Sesión con fecha, ticket y constancia de que estuviste." },
  { icon: Flame, t: "Rachas", d: "Días seguidos estudiando. Se ve quién no corta." },
];

const FAQ = [
  {
    q: "¿Qué es EduCreator?",
    a: "Es la aplicación de Matubyte para crear un curso con inteligencia artificial y estudiarlo hasta el certificado. Incluye aula, quiz, comunidad, Edu Coins y soporte.",
  },
  {
    q: "¿Qué hago en EduCreator?",
    a: "Pides un tema, la app arma el curso y lo estudias en el aula. Al terminar el quiz te llevas un certificado que se puede validar.",
  },
  {
    q: "¿Cómo se crea un curso con IA?",
    a: "En Crear eliges el nivel, si el curso es público y el tema. EduCreator arma los módulos, las lecciones y el quiz.",
  },
  {
    q: "¿Puedo estudiar un curso que hizo otra persona?",
    a: "Sí. Los cursos públicos listos aparecen en Inicio y en esta página. Algunos son gratis y otros piden Edu Coins para inscribirse.",
  },
  {
    q: "¿Dónde estudio?",
    a: "En el aula de cada curso: las lecciones, el avance y el quiz de cierre.",
  },
  {
    q: "¿Qué es la comunidad?",
    a: "Foro, retos, proyectos, grupos, eventos y rachas. Aprender también es hacerlo con quien estudia lo mismo.",
  },
  {
    q: "¿Qué son las Edu Coins?",
    a: "Monedas de EduCreator. Las ganas al completar lecciones, responder en la comunidad, cerrar retos y crear proyectos. Sirven para desbloquear cursos y experiencias.",
  },
  {
    q: "¿El certificado se puede comprobar?",
    a: "Sí. Al terminar el curso lo bajas en PNG o PDF. El código se valida en público, sin entrar a tu cuenta.",
  },
];

const LEVEL_NAME = {
  inicial: "Desde cero",
  principiante: "Desde cero",
  intermedio: "Con bases",
  avanzado: "En profundidad",
};

const FRAME = "border-[2.5px] border-black rounded-[6px] shadow-[4px_4px_0_#000]";
const BLOCK = "w-full px-4 py-14 sm:px-6 md:px-10 lg:px-14";
const KICKER = "mb-3 text-center font-mono text-[12px] tracking-[0.14em] text-[#f9cc73] uppercase";
const LEAD = "mx-auto mt-4 max-w-2xl px-1 text-center text-[15px] leading-relaxed font-medium text-[rgba(249,245,242,0.9)] sm:text-[16px]";
const GRID = "mx-auto mt-8 grid w-full min-w-0 max-w-6xl gap-4";
const TITLE = "m-0 max-w-full break-words text-center font-[Archivo_Black,Impact,sans-serif] text-[clamp(28px,5vw,64px)] leading-[0.95] tracking-[-0.03em] text-[#f4ed36] uppercase";
const CARD_SHELL = `${FRAME} @container flex h-full min-w-0 flex-col overflow-hidden`;
const CARD = `${CARD_SHELL} gap-2 p-4 sm:gap-2.5 sm:p-5`;
const CARD_TITLE = "m-0 max-w-full break-words font-[Archivo_Black,Impact,sans-serif] text-[clamp(15px,8.2cqi,24px)] leading-[1.08] uppercase";

const JUMP = [
  ["Escenas", "escenas"],
  ["Qué hace", "que-hace"],
  ["Beneficios", "beneficios"],
  ["Cómo", "como"],
  ["La app", "la-app"],
  ["Cursos", "courses"],
  ["Comunidad", "comunidad"],
  ["Preguntas", "preguntas"],
];

function priceLabel(coins) {
  const amount = Number(coins) || 0;
  if (amount <= 0) return "Gratis";
  return `${amount.toLocaleString("es-CO")} Edu Coins`;
}

function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOn(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setOn(true);
        observer.disconnect();
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
        className={`flex h-full min-w-0 w-full flex-col transition duration-700 ease-out [&>*]:min-w-0 [&>*]:flex-1 ${on ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"}${className ? ` ${className}` : ""}`}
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
        {(title || "C").trim().slice(0, 1).toUpperCase()}
      </div>
    );
  }
  return <img src={src} alt="" onError={() => setFailed(true)} />;
}

function EduRest({ courses, coursesReady, startTo, createTo, ribbon }) {
  return (
    <div className="landing w-full bg-[#8485bd] text-[#f9f5f2]">
      <section className="relative w-full overflow-hidden bg-[#f6f2e7] text-[#1a1a1a]" aria-labelledby="needs-title">
        <div className="relative z-[1] mx-auto grid w-full max-w-[1440px] gap-4 px-5 py-5 sm:px-8 md:grid-cols-[minmax(200px,0.62fr)_1.7fr] md:items-center md:px-10 md:py-4 lg:px-14">
          <div>
            <p className="mb-2 font-mono text-[12px] tracking-[0.16em] text-[#8a847c] uppercase">Tu curso, a tu ritmo</p>
            <h2
              id="needs-title"
              className="m-0 max-w-[16rem] font-[Fraunces,Georgia,serif] text-[clamp(26px,2.15vw,36px)] leading-[0.98] font-[560] tracking-[-0.03em] text-[#161616]"
            >
              Todo lo que necesitas para aprender mejor.
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {NEEDS.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.t} className="flex min-w-0 flex-col gap-1.5 rounded-2xl border border-[#e4ddd2] bg-white px-3 py-3">
                  <span className="grid size-8 place-items-center rounded-full bg-[#fff82c] text-[#1a1a1a]">
                    <Icon size={16} strokeWidth={2.3} aria-hidden="true" />
                  </span>
                  <h3 className="mt-1 mb-0 text-[14.5px] font-extrabold">{item.t}</h3>
                  <p className="m-0 text-[12.5px] leading-snug font-medium text-[#5f5a54]">{item.d}</p>
                  <em className="mt-auto self-end text-[14px] font-bold text-[#1a1a1a] not-italic">→</em>
                </article>
              );
            })}
          </div>
        </div>
        <i className="pointer-events-none absolute -bottom-36 -left-32 z-0 size-[220px] rounded-full border-[1.5px] border-[#1a1a1a]" aria-hidden="true" />
        <i className="pointer-events-none absolute -bottom-28 -left-24 z-0 size-[150px] rounded-full bg-[#fff82c]" aria-hidden="true" />
        <i className="pointer-events-none absolute right-7 bottom-6 z-[1] size-8 bg-[radial-gradient(#1a1a1a_1.35px,transparent_1.45px)] bg-[length:11px_11px]" aria-hidden="true" />
      </section>

      <div className="w-full overflow-hidden border-y-2 border-black/35 bg-[#1a1a1a] text-[#fff82c]" aria-hidden="true">
        <div className="flex w-max animate-[t-scroll_32s_linear_infinite] gap-9 py-3.5 motion-reduce:animate-none">
          {ribbon.map((item, index) => (
            <span key={`${item}-${index}`} className="font-[Archivo_Black,Impact,sans-serif] text-[clamp(16px,2vw,22px)] tracking-wide whitespace-nowrap uppercase before:mr-9 before:text-[#f9cc73] before:content-['·']">
              {item}
            </span>
          ))}
        </div>
      </div>

      <nav className="flex w-full flex-wrap justify-center gap-x-4 gap-y-2 px-5 pt-4" aria-label="Secciones">
        {JUMP.map(([label, id]) => (
          <a key={id} href={`#${id}`} className="font-mono text-[12px] tracking-[0.08em] text-[rgba(249,245,242,0.82)] uppercase no-underline hover:text-[#fff82c]">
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
        <div className={`${GRID} sm:grid-cols-2 xl:grid-cols-4`}>
          {SCENES.map((scene, index) => (
            <Reveal key={scene.src} delay={index * 80}>
              <figure className={`${CARD_SHELL} m-0 bg-[#f9f5f2] text-[#1a1a1a]`}>
                <div className="h-40 bg-white sm:h-52">
                  <DotLottieReact src={scene.src} loop autoplay className="size-full" aria-label={scene.t} />
                </div>
                <figcaption className="flex flex-1 flex-col gap-1.5 p-4">
                  <h3 className={CARD_TITLE}>{scene.t}</h3>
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
          <p className={LEAD}>Una sola aplicación para crear el curso, estudiarlo en el aula y salir con algo que se puede mostrar.</p>
        </Reveal>
        <div className={`${GRID} sm:grid-cols-2 xl:grid-cols-4`}>
          {DOES.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.t} delay={index * 60}>
                <article className={CARD} style={{ background: item.color, color: item.ink }}>
                  <Icon size={22} strokeWidth={2.2} aria-hidden="true" />
                  <h3 className={CARD_TITLE}>{item.t}</h3>
                  <p className="m-0 text-[14px] leading-snug font-bold sm:text-[15px]">{item.d}</p>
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
          <p className={LEAD}>El curso sale de lo que quieres aprender. La app lo arma y tú lo estudias.</p>
        </Reveal>
        <div className={`${GRID} sm:grid-cols-2 xl:grid-cols-4`}>
          {BENEFITS.map((item, index) => (
            <Reveal key={item.n} delay={index * 70}>
              <article className={`${CARD} bg-[rgba(249,245,242,0.08)] text-[#f9f5f2]`}>
                <span className="font-mono text-[12px] tracking-[0.08em] text-[#fff82c]">{item.n}</span>
                <h3 className={CARD_TITLE}>{item.t}</h3>
                <p className="m-0 text-[14px] leading-snug font-bold sm:text-[15px]">{item.d}</p>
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
        <div className={`${GRID} sm:grid-cols-2 xl:grid-cols-4`}>
          {STEPS.map((step, index) => (
            <Reveal key={step.n} delay={index * 80}>
              <article className={`${CARD} text-[#1a1a1a]`} style={{ background: step.color }}>
                <span className="font-mono text-[12px] tracking-[0.08em]">{step.n}</span>
                <h3 className={CARD_TITLE}>{step.t}</h3>
                <p className="m-0 text-[14px] leading-snug font-bold sm:text-[15px]">{step.d}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="la-app" className={BLOCK} aria-labelledby="horario-title">
        <div className="mx-auto grid w-full max-w-6xl items-stretch gap-4 md:grid-cols-[1.3fr_0.9fr] md:gap-6">
          <Reveal>
            <div>
              <p className={`${KICKER} text-left max-md:text-center`}>La aplicación</p>
              <h2 id="horario-title" className={`${TITLE} text-left max-md:text-center`}>De una frase al aula.</h2>
              <p className={`${LEAD} text-left max-md:text-center md:mx-0`}>
                Pides el tema y EduCreator deja el curso listo. Tú entras a estudiar y avanzas hasta el certificado.
              </p>
              <div className="mt-5 grid min-w-0 gap-3 sm:grid-cols-3">
                {CADENCE.map((item) => (
                  <article key={item.t} className={`${FRAME} min-w-0 bg-[#f9f5f2] p-4 text-[#1a1a1a] shadow-[3px_3px_0_#000]`}>
                    <h3 className="m-0 mb-1 break-words text-[16px] font-extrabold">{item.t}</h3>
                    <p className="m-0 text-[15px] leading-snug font-bold">{item.d}</p>
                  </article>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <aside className={`${FRAME} flex w-full flex-col gap-3 self-center bg-[#fff82c] p-5 text-[#1a1a1a]`} aria-label="Ejemplo del aviso">
              <p className="font-mono text-[12px] tracking-[0.08em] uppercase">EduCreator</p>
              <strong className="font-[Archivo_Black,Impact,sans-serif] text-[clamp(22px,2.4vw,32px)] leading-[1.05] uppercase">Tu curso sale de una frase</strong>
              <p className="m-0 text-[15px] leading-snug font-bold">
                Escribes qué quieres aprender. La app arma las lecciones y tú avanzas hasta el certificado.
              </p>
              <span className="font-mono text-[11px] uppercase">EduCreator · {SITE.companyShort}</span>
            </aside>
          </Reveal>
        </div>
      </section>

      <div id="courses" />
      <section id="cursos" className={BLOCK} aria-labelledby="cursos-title">
        <Reveal>
          <p className={KICKER}>Cursos públicos</p>
          <h2 id="cursos-title" className={TITLE}>Tres para empezar.</h2>
          <p className={LEAD}>Cursos que alguien publicó y ya están listos. Entras, estudias y, si quieres, armas el tuyo.</p>
        </Reveal>
        {!coursesReady ? (
          <div className={`${GRID} sm:grid-cols-2 lg:grid-cols-3`} aria-hidden="true">
            {[0, 1, 2].map((key) => (
              <div key={key} className={`${FRAME} min-h-72 animate-pulse bg-[rgba(249,245,242,0.14)] shadow-none sm:min-h-88`} />
            ))}
          </div>
        ) : courses.length ? (
          <div className={`${GRID} sm:grid-cols-2 lg:grid-cols-3`}>
            {courses.map((course, index) => (
              <Reveal key={course.id} delay={index * 90}>
                <Link to={`/edu/cursos/${course.id}`} className={`${CARD_SHELL} bg-[#f9f5f2] !text-[#1a1a1a] no-underline transition hover:-translate-y-1 hover:shadow-[7px_7px_0_#000]`}>
                  <div className="aspect-[16/10] shrink-0 bg-[#61609a] [&_img]:size-full [&_img]:object-cover">
                    <CourseCover src={course.cover_url} title={course.title} />
                  </div>
                  <div className="flex min-w-0 flex-col gap-1.5 p-3.5">
                    <p className="m-0 flex justify-between gap-2 font-mono text-[11px] uppercase !text-[#5c564e]">
                      <span className="min-w-0 truncate">{LEVEL_NAME[course.level] || "Curso"}</span>
                      <span className="shrink-0">{priceLabel(course.price_coins)}</span>
                    </p>
                    <h3 className="m-0 line-clamp-2 text-[16px] leading-snug font-extrabold !text-[#1a1a1a]">{course.title || "Curso"}</h3>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal>
            <div className={`${FRAME} mx-auto mt-8 w-full max-w-xl bg-[#f9f5f2] p-6 text-center text-[#1a1a1a]`}>
              <h3 className="m-0 font-[Archivo_Black,Impact,sans-serif] text-[clamp(32px,6vw,48px)] leading-none uppercase">El primero puede ser el tuyo.</h3>
              <p className="my-3">Cuando un curso público esté listo, va a aparecer aquí.</p>
              <Link to={createTo} className="inline-flex h-12 items-center justify-center rounded-full bg-[#1a1a1a] px-5 text-[15px] font-bold !text-[#fff82c] no-underline max-sm:w-full">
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
                <article className={`${CARD} bg-[rgba(181,201,149,0.16)] text-[#f9f5f2] shadow-none`}>
                  <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
                  <h3 className="mt-2 mb-1 break-words text-[18px] font-extrabold">{item.t}</h3>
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
          ¿Ya tienes un código?{" "}
          <Link to="/edu/validar" className="!text-[#fff82c]">Valida el certificado</Link>.
        </p>
      </section>

      <div id="start" />
      <section className={`${FRAME} mx-5 mb-10 w-auto bg-[#fff82c] px-5 py-12 text-center text-[#1a1a1a] shadow-[6px_6px_0_#000] sm:mx-8 md:mx-10 md:py-16`} aria-labelledby="edu-close-title">
        <p className="font-mono text-[12px] tracking-[0.08em] text-[#1a1a1a] uppercase">EduCreator · {SITE.companyShort}</p>
        <h2 id="edu-close-title" className="my-3 font-[Archivo_Black,Impact,sans-serif] text-[clamp(48px,10vw,120px)] leading-[0.88] uppercase">
          Crea.
          <br />
          Tu curso.
        </h2>
        <p className="mx-auto mb-5 max-w-xl text-[16px] leading-relaxed font-bold">
          Pide el tema, estúdialo en el aula y sal con el certificado. Hecho por {SITE.companyName}, en {SITE.companyCountry}.
        </p>
        <Link to={startTo} className="inline-flex h-12 items-center justify-center rounded-full bg-[#1a1a1a] px-6 text-[15px] font-bold !text-[#fff82c] no-underline max-sm:w-full">
          {startTo === EDU_HOME || startTo === EDU_CREATE ? "Abrir EduCreator" : "Empezar en EduCreator"}
        </Link>
      </section>

      <MarketingFooter variant="edu" />
    </div>
  );
}

/* =========================================================
   MAIN HERO
   ========================================================= */

export default function EduCreatorHero() {
  const auth = useAuth();
  const eduIn = Boolean(auth.user && (!auth.profile || hasApp(auth.profile, "edu")));
  const startTo = eduIn ? EDU_HOME : EDU_REGISTER;
  /** Crear explícito: si no hay sesión, registra y luego entra a crear. */
  const createTo = eduIn ? EDU_CREATE : EDU_REGISTER_CREATE;
  const loginTo = eduIn ? EDU_HOME : EDU_LOGIN;
  const [courses, setCourses] = useState([]);
  const [coursesReady, setCoursesReady] = useState(false);

  useEffect(() => {
    let stop = false;
    api("/api/edu/public")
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
    "EduCreator de Matubyte: crea un curso con IA, estúdialo en el aula y llévate un certificado. Comunidad, Edu Coins y diploma que se puede validar.";

  const jsonLd = useMemo(
    () =>
      graphLd(
        {
          "@type": "WebPage",
          "@id": absoluteUrl("/educreator#webpage"),
          url: absoluteUrl("/educreator"),
          name: "EduCreator: crea tu curso con IA",
          description,
          inLanguage: "es-CO",
          isPartOf: { "@id": absoluteUrl("/#website") },
          about: { "@id": absoluteUrl("/educreator#app") },
          publisher: { "@id": absoluteUrl("/#organization") },
        },
        {
          "@type": "SoftwareApplication",
          "@id": absoluteUrl("/educreator#app"),
          name: "EduCreator",
          applicationCategory: "EducationalApplication",
          operatingSystem: "Web",
          url: absoluteUrl("/educreator"),
          inLanguage: "es",
          description,
          featureList: [
            "Crear cursos con IA: módulos, lecciones y quiz",
            "Aula para estudiar lección por lección",
            "Quiz de cierre en cada módulo",
            "Comunidad: foro, retos, grupos, proyectos y rachas",
            "Edu Coins",
            "Certificado descargable con validación pública",
          ],
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
            description: "Empieza con tu cuenta de Matu AI. Hay cursos públicos gratis.",
          },
          provider: {
            "@type": "Organization",
            name: SITE.companyName,
            url: SITE.url,
          },
        },
        buildFaqLd(FAQ, "/educreator#faq"),
        buildBreadcrumbLd([
          { name: "Inicio", path: "/" },
          { name: "EduCreator", path: "/educreator" },
        ]),
        courses.length
          ? {
              "@type": "ItemList",
              "@id": absoluteUrl("/educreator#cursos"),
              name: "Cursos públicos de EduCreator",
              itemListElement: courses.map((course, index) => ({
                "@type": "ListItem",
                position: index + 1,
                item: {
                  "@type": "Course",
                  name: course.title || "Curso público",
                  description: course.summary || "Curso público en EduCreator.",
                  url: absoluteUrl("/educreator#cursos"),
                  provider: {
                    "@type": "Organization",
                    name: "EduCreator",
                    url: absoluteUrl("/educreator"),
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
    <>
      <SeoHead
        title="Crea tu curso con IA y certifícate"
        description={description}
        path="/educreator"
        keywords={KEYWORDS}
        imageAlt="EduCreator de Matubyte: crea tu curso con IA"
        jsonLd={jsonLd}
      />
    <section
      id="educator"
      className="relative min-h-screen overflow-hidden bg-[#8986bd]"
    >
      {/* =====================================================
          HEADER
          ===================================================== */}

      <header className="relative z-[50] mx-auto flex h-[78px] w-full max-w-[1440px] items-center justify-between px-7 md:px-10 lg:px-14">
        <EduBrand />

        {/* Desktop */}
        <nav className="hidden items-center gap-[27px] lg:flex">
          <a
            href={`https://${SITE.domain}`}
            target="_blank"
            rel="noreferrer"
            className="text-[10px] font-medium tracking-[1.3px] text-white/85 transition-opacity hover:opacity-60"
          >
            MATUBYTE.COM
          </a>

          <Link
            to={EDU_LANDING}
            className="relative text-[10px] font-medium tracking-[1.3px] text-white no-underline"
          >
            EDUCREATOR
            <span className="absolute -bottom-[8px] left-0 h-[2px] w-full bg-[#fff82c]" />
          </Link>

          <a
            href="#como"
            className="text-[10px] font-medium tracking-[1.3px] text-white/85 transition-opacity hover:opacity-60"
          >
            CÓMO FUNCIONA
          </a>

          <a
            href="#preguntas"
            className="text-[10px] font-medium tracking-[1.3px] text-white/85 transition-opacity hover:opacity-60"
          >
            PREGUNTAS
          </a>

          <Link
            to={loginTo}
            className="text-[10px] font-medium tracking-[1.3px] text-white underline underline-offset-[5px] no-underline"
          >
            {eduIn ? "ABRIR AULA" : "ENTRAR"}
          </Link>

          <Link
            to={startTo}
            className="rounded-full bg-[#fff82c] px-[21px] py-[11px] text-[11px] font-bold text-[#151a38] no-underline transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_8px_20px_rgba(20,25,55,0.15)]"
          >
            {eduIn ? "Abrir aula →" : "Empezar →"}
          </Link>
        </nav>

        {/* Mobile */}
        <button
          type="button"
          className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#fff82c] text-[#151a38] lg:hidden"
          aria-label="Abrir menú"
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path
              d="M4 7H20M4 12H20M4 17H20"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </header>

      {/* =====================================================
          HERO
          ===================================================== */}

      <div className="relative z-[5] mx-auto max-w-[1440px] px-7 md:px-10 lg:px-14">
        <div className="grid min-h-[calc(100vh-78px)] grid-cols-1 items-center lg:grid-cols-[48%_52%]">
          {/* =================================================
              LEFT
              ================================================= */}

          <div className="@container relative z-[20] min-w-0 pb-14 pt-10 lg:pb-20 lg:pt-0">
            {/* Eyebrow */}
            <div className="mb-[25px] flex items-center gap-3 text-[10px] font-semibold tracking-[2px] text-white/75 md:text-[11px]">
              <span>EDUCREATOR</span>
              <span>•</span>
              <span>MATUBYTE</span>
            </div>

            {/* Headline */}
            <h1 className="m-0 uppercase">
              <span className="block break-words text-[clamp(2.6rem,17cqi,7.5rem)] font-black leading-[0.82] tracking-[-0.045em] text-[#fff82c]">
                CREA.
              </span>

              <span className="block break-words text-[clamp(2.6rem,17cqi,7.5rem)] font-black leading-[0.82] tracking-[-0.045em] text-[#fffdf5]">
                TU
              </span>

              <span className="block break-words text-[clamp(2.6rem,17cqi,7.5rem)] font-black leading-[0.82] tracking-[-0.045em] text-[#fffdf5]">
                CURSO.
              </span>
            </h1>

            {/* Description */}
            <p className="mt-[31px] max-w-[510px] text-[14px] font-medium leading-[1.5] text-white/90 md:text-[16px]">
              Dices el tema y EduCreator lo arma: módulos, lecciones y quiz.
              <br />
              Lo estudias en el aula y te llevas el certificado.
            </p>

            {/* CTA */}
            <div className="mt-[28px] flex flex-wrap items-center gap-[13px]">
              <Link
                to={startTo}
                className="group inline-flex h-[50px] items-center gap-[11px] rounded-full bg-[#fff82c] px-[24px] text-[13px] font-bold text-[#151a38] no-underline transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_10px_25px_rgba(20,25,55,0.15)]"
              >
                {eduIn ? "Ir al aula" : "Empezar en EduCreator"}

                <span className="transition-transform duration-200 group-hover:translate-x-1">
                  <ArrowRight size={16} />
                </span>
              </Link>

              <a
                href="#cursos"
                className="inline-flex h-[50px] items-center rounded-full border border-white/60 px-[24px] text-[13px] font-bold text-white transition-all duration-200 hover:bg-white/10"
              >
                Ver cursos públicos
              </a>
            </div>
          </div>

          {/* =================================================
              RIGHT VISUAL
              ================================================= */}

          <div className="relative h-[380px] w-full overflow-hidden sm:h-[480px] lg:h-[570px] lg:-ml-[20px]">
            <div className="absolute top-0 left-0 h-[570px] w-[640px] origin-top-left scale-[0.58] min-[420px]:scale-[0.68] sm:scale-[0.78] md:scale-[0.88] lg:scale-100">
            <Decorations />

            {/* Yellow background behind student */}
            <div className="absolute right-[7%] top-[72px] z-[0] h-[360px] w-[305px] bg-[#fff82c]" />

            {/* Student */}
            <StudentImage />

            {/* Dashboard */}
            <div className="absolute left-[-2%] top-[135px] z-[5] w-[470px] max-w-[72%]">
              <EduCreatorDashboard />
            </div>

            {/* Bottom floating card */}
            <FloatingCourseCard />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile bottom fade */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[120px] bg-gradient-to-t from-[#7f7bb5]/30 to-transparent lg:hidden" />
    </section>
      <EduRest
        courses={courses}
        coursesReady={coursesReady}
        startTo={startTo}
        createTo={createTo}
        ribbon={ribbon}
      />
    </>
  );
}