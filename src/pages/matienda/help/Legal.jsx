import { Link } from 'react-router-dom';
import SeoHead, { buildBreadcrumbLd, graphLd } from '../../../components/seo/SeoHead';
import { SITE } from '../../../lib/site';
import { TIENDA_HELP, TIENDA_PRIVACY, TIENDA_TERMS } from '../../../lib/matiendaPaths';
import PublicPage from '../landing/PublicPage';
import { RING, WRAP } from '../landing/look';
import { PRIVACY, TERMS, UPDATED } from './legalText';

/** Términos o privacidad de MaTienda. */
export default function Legal({ privacy }) {
  const doc = privacy ? PRIVACY : TERMS;
  const path = privacy ? TIENDA_PRIVACY : TIENDA_TERMS;
  const [other, otherName] = privacy ? [TIENDA_TERMS, 'Ver los términos'] : [TIENDA_PRIVACY, 'Ver la política de privacidad'];
  return (
    <PublicPage>
      <SeoHead path={path} jsonLd={graphLd(buildBreadcrumbLd([{ name: 'MaTienda', path: '/matienda' }, { name: doc.title, path }]))} />
      <div className={`${WRAP} grid gap-x-16 py-12 md:py-20 lg:grid-cols-[260px_minmax(0,1fr)]`}>
        <nav aria-label="En esta página" className="hidden self-start lg:sticky lg:top-24 lg:block"><ol className="m-0 list-none p-0">{doc.sections.map(([id, title]) => <li key={id}><a href={`#${id}`} className={`flex min-h-10 items-center rounded-[10px] text-[16px] leading-snug text-[#6b5a6d] no-underline hover:text-[#1b0d1e] ${RING}`}>{title}</a></li>)}</ol></nav>
        <article className="max-w-[72ch]">
          <h1 className="m-0 text-[40px] font-normal leading-[1.03] tracking-[-0.04em] text-balance md:text-[64px]">{doc.title}</h1>
          <p className="m-0 mt-4 text-[16px] text-[#6b5a6d]">Actualizado el {UPDATED}</p>
          <p className="m-0 mt-6 text-[20px] leading-relaxed">{doc.lead}</p>
          {doc.sections.map(([id, title, body]) => (
            <section key={id} id={id} className="scroll-mt-24 pt-10">
              <h2 className="m-0 text-[25px] font-semibold leading-tight tracking-[-0.025em] md:text-[29px]">{title}</h2>
              {body.map((part, index) => (Array.isArray(part) ? <ul key={index} className="m-0 mt-3 flex list-disc flex-col gap-2 pl-5 text-[17px] leading-relaxed marker:text-[#9b2f5b]">{part.map((item) => <li key={item}>{item}</li>)}</ul> : <p key={index} className="m-0 mt-3 text-[17px] leading-relaxed">{part}</p>))}
            </section>
          ))}
          <p className="m-0 mt-12 rounded-[22px] bg-[#ffd97a] p-6 text-[17px] leading-relaxed">¿Tienes una pregunta? Abre un caso en el <Link to={TIENDA_HELP} className="font-bold text-[#1b0d1e]">centro de ayuda</Link>{' '}o escribe a <a href={`mailto:${SITE.supportEmail}`} className="font-bold text-[#1b0d1e] [overflow-wrap:anywhere]">{SITE.supportEmail}</a>. <Link to={other} className="font-bold text-[#1b0d1e]">{otherName}</Link>.</p>
        </article>
      </div>
    </PublicPage>
  );
}
