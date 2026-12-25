import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import SeoHead, { buildBreadcrumbLd, buildFaqLd, graphLd } from '../../../components/seo/SeoHead';
import { useAuth } from '../../../lib/auth';
import { TIENDA_CASE, TIENDA_HELP, TIENDA_SUPPORT } from '../../../lib/matiendaPaths';
import PublicPage from '../landing/PublicPage';
import { WRAP } from '../landing/look';
import { useWide } from '../motion';
import { Button, Modal } from '../ui';
import CaseChat from './CaseChat';
import { GUIDES, useGuides } from './guides';
import { GuideList, GuideSearch, HelpBar, WriteUs } from './parts';

const LD = graphLd(buildFaqLd(GUIDES, TIENDA_HELP), buildBreadcrumbLd([{ name: 'MaTienda', path: '/matienda' }, { name: 'Ayuda', path: TIENDA_HELP }]));

/** Centro de ayuda de MaTienda, para cualquiera. */
export default function HelpCenter() {
  const guides = useGuides();
  const navigate = useNavigate();
  const auth = useAuth();
  const token = auth.user ? auth.getToken() : '';
  const wide = useWide();
  const [open, setOpen] = useState(false);
  const done = (ticket) => navigate(`${token ? TIENDA_SUPPORT : TIENDA_CASE}/${ticket.token}`);
  return (
    <PublicPage className="bg-[#fbf5ee] max-lg:[&>footer]:pb-24">
      <SeoHead path={TIENDA_HELP} jsonLd={LD} />
      <section className="bg-[#d9c8f0] pb-16 pt-9 md:pb-24 md:pt-16"><div className={`${WRAP} text-center`}>
        <h1 className="m-0 text-[42px] font-normal leading-[1.03] tracking-[-0.04em] text-balance md:text-[68px]">¿En qué te ayudamos?</h1>
        <GuideSearch {...guides} className="mx-auto mt-7 max-w-[620px] text-left" />
      </div></section>
      <div className={`${WRAP} -mt-9 grid items-start gap-6 pb-12 lg:pb-28 lg:grid-cols-2`}>
        <section aria-label="Respuestas" className="rounded-[26px] bg-white px-5 py-3 shadow-[0_18px_50px_rgb(58_26_61/0.1)] md:px-8 md:py-5"><GuideList {...guides} /></section>
        {wide ? <section className="rounded-[26px] bg-white p-8 shadow-[0_18px_50px_rgb(58_26_61/0.1)]"><h2 className="m-0 mb-1 text-[30px] font-medium leading-tight tracking-[-0.03em]">Escríbenos</h2><WriteUs ways token={token} onDone={done} /></section> : null}
      </div>
      {wide ? null : <HelpBar onNew={() => setOpen(true)} />}
      {open && !wide ? <Modal title="Escríbenos" onClose={() => setOpen(false)}><WriteUs token={token} onDone={done} /></Modal> : null}
    </PublicPage>
  );
}

/** El caso de alguien sin cuenta: llega aquí desde el correo. */
export function PublicCase() {
  const { token } = useParams();
  return (
    <PublicPage>
      <SeoHead path={TIENDA_HELP} title="Tu caso" noindex />
      <div className="mx-auto max-w-[760px] px-3 py-4 md:px-6 md:py-10">
        <div className="h-[calc(100dvh-104px)] min-h-[420px] overflow-hidden rounded-[24px] border border-ti-line bg-white md:h-[calc(100dvh-152px)]"><CaseChat key={token} token={token} back={<Button to={TIENDA_HELP} aria-label="Ir al centro de ayuda" icon={ArrowLeft} className="size-11 shrink-0 !rounded-full !p-0" />} /></div>
      </div>
    </PublicPage>
  );
}
