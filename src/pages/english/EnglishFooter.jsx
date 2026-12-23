import { Link } from 'react-router-dom';
import { Mail, MessageCircle } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { ENGLISH_LOGIN, ENGLISH_WAITLIST } from '../../lib/englishPaths';
import { SITE } from '../../lib/site';
import { Lori } from './Lori';
import { WRAP } from './landingStyles';

const LINK = 'inline-block py-1.5 text-[17px] no-underline outline-none transition-colors hover:text-en-sun focus-visible:text-en-sun focus-visible:underline';
const CONTACT = 'inline-flex h-12 items-center gap-2.5 rounded-2xl bg-en-raised px-4 font-bold no-underline shadow-[0_4px_0_var(--color-en-bg)] outline-none hover:bg-[#2a4d6f] focus-visible:ring-3 focus-visible:ring-en-sun active:translate-y-1 active:shadow-none';

const GROUPS = [
  ['Conoce la app', 'text-en-sun', [['#incluye', 'Qué incluye'], ['#niveles', 'Niveles'], ['#ninos', 'Niños'], ['#faq', 'Preguntas']]],
  ['Entra', 'text-en-ok', [[ENGLISH_WAITLIST, 'Lista de espera'], [ENGLISH_LOGIN, 'Ya tengo cuenta']]],
  ['Matubyte', 'text-en-sky', [[`https://${SITE.domain}`, SITE.domain], ['/privacidad', 'Privacidad'], ['/terminos', 'Términos']]],
];

function Item({ to, children }) {
  if (to.startsWith('/')) return <Link to={to} className={LINK}>{children}</Link>;
  return <a href={to} className={LINK} {...(to.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>{children}</a>;
}

export function EnglishFooter() {
  return (
    <footer className="mt-24 bg-en-deep">
      <div className={WRAP}>
        <div className="flex flex-col items-center gap-x-8 gap-y-3 border-b-2 border-en-surface pb-10 text-center sm:flex-row sm:items-end sm:text-left">
          <Lori mood="wave" size={148} className="-mt-14" />
          <p lang="en" className="m-0 text-[clamp(44px,8vw,92px)] font-bold leading-[0.92] tracking-[-0.05em]">
            <span className="text-en-sky">See you</span> <span className="text-en-sun">soon!</span>
          </p>
        </div>
        <div className="grid gap-10 py-10 min-[900px]:grid-cols-[1.1fr_2fr] min-[900px]:gap-16">
          <div className="flex flex-col items-center gap-5 text-center min-[900px]:items-start min-[900px]:text-left">
            <p className="m-0 flex items-center gap-3 text-xl font-bold text-en-sun"><BrandLogo size={40} decorative className="rounded-xl" />MatuEnglish</p>
            <p className="max-w-xs text-balance text-[17px] leading-snug text-en-soft">Inglés en lecciones cortas, juegos y conversación, explicado en español.</p>
            <div className="flex flex-wrap justify-center gap-3 min-[900px]:justify-start">
              <a href={SITE.whatsappUrl} target="_blank" rel="noreferrer" className={CONTACT}><MessageCircle size={20} aria-hidden="true" className="text-en-ok" />WhatsApp</a>
              <a href={`mailto:${SITE.contactEmail}`} className={CONTACT}><Mail size={20} aria-hidden="true" className="text-en-sky" />Correo</a>
            </div>
          </div>
          <nav aria-label="Pie de página" className="grid grid-cols-2 gap-x-6 gap-y-8 max-[899px]:mx-auto max-[899px]:w-full max-[899px]:max-w-xl sm:grid-cols-3">
            {GROUPS.map(([title, tone, links]) => (
              <div key={title} className="max-sm:first:row-span-2">
                <h2 className={`m-0 text-lg font-bold ${tone}`}>{title}</h2>
                <ul className="m-0 mt-2 list-none p-0">
                  {links.map(([to, label]) => <li key={to}><Item to={to}>{label}</Item></li>)}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p className="m-0 border-t-2 border-en-surface py-6 text-center text-[15px] text-en-soft">© {new Date().getFullYear()} {SITE.companyName} · Hecho en {SITE.companyCountry}</p>
      </div>
    </footer>
  );
}
