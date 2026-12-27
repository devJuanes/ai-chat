import { useState } from 'react';
import { Download, MoreVertical, PlusSquare, Share, ShieldCheck, Smartphone, Zap } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { Button, Modal } from './ui';

const BENEFITS = [
  { icon: Zap, title: 'Acceso en un toque', text: 'Abre MatuEnglish directo desde tu pantalla de inicio.' },
  { icon: Smartphone, title: 'Experiencia de app', text: 'Pantalla completa, rápida y sin barras del navegador.' },
  { icon: ShieldCheck, title: 'Sesión guardada', text: 'Entra directo a practicar sin volver a iniciar sesión.' },
];

export function InstallPwaModal({ isIos, onInstall, onClose, startInGuide = false }) {
  const [showGuide, setShowGuide] = useState(startInGuide);
  const [busy, setBusy] = useState(false);

  const steps = isIos
    ? [
      { icon: Share, title: '1. Toca Compartir', text: 'En Safari, toca el botón Compartir en la barra inferior.' },
      { icon: PlusSquare, title: '2. Agregar a inicio', text: 'Desliza y elige "Agregar a pantalla de inicio".' },
      { icon: Smartphone, title: '3. Abre MatuEnglish', text: 'Toca "Agregar" y listo: queda el ícono en tu celular.' },
    ]
    : [
      { icon: MoreVertical, title: '1. Abre el menú del navegador', text: 'Toca los tres puntos en la esquina superior derecha.' },
      { icon: PlusSquare, title: '2. Toca "Instalar aplicación"', text: 'También puede salir como "Agregar a la pantalla principal".' },
      { icon: Smartphone, title: '3. Listo en tu inicio', text: 'Abre MatuEnglish como una app normal con tu sesión guardada.' },
    ];

  const handleDownload = async () => {
    if (!onInstall) {
      setShowGuide(true);
      return;
    }
    setBusy(true);
    try {
      const result = await onInstall();
      if (result === 'accepted' || result === 'installed') {
        onClose();
      } else if (result === 'guide') {
        setShowGuide(true);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={showGuide ? 'Cómo instalarla' : 'Instala MatuEnglish'} onClose={onClose}>
      {showGuide ? (
        <div className="flex flex-col">
          <p className="text-[15px] leading-relaxed text-en-soft">
            Tu navegador requiere agregarla manualmente. Toma menos de 10 segundos:
          </p>
          <ol className="mt-4 grid gap-3">
            {steps.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3.5 rounded-2xl bg-en-bg/70 p-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-en-raised text-en-sun">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <b className="block text-[15px] font-bold leading-snug text-en-text">{title}</b>
                  <span className="mt-0.5 block text-[14px] leading-snug text-en-soft">{text}</span>
                </span>
              </li>
            ))}
          </ol>
          <Button variant="primary" size="lg" className="mt-5 w-full" onClick={onClose}>Entendido</Button>
        </div>
      ) : (
        <div className="flex flex-col items-center text-center">
          <div className="mt-1 grid size-20 place-items-center rounded-[28px] bg-en-bg ring-2 ring-en-line">
            <BrandLogo size={52} decorative />
          </div>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-en-soft">
            Lleva <b className="text-en-text">MatuEnglish</b> en tu celular y practica inglés cada día como una app nativa.
          </p>
          <ul className="mt-5 grid w-full gap-2.5 text-left">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-center gap-3.5 rounded-2xl bg-en-bg/70 px-3.5 py-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-en-raised text-en-sun">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <b className="block text-[15px] font-bold leading-snug text-en-text">{title}</b>
                  <span className="block text-[13px] leading-snug text-en-soft">{text}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid w-full gap-2.5">
            <Button variant="primary" size="lg" icon={Download} disabled={busy} className="w-full" onClick={handleDownload}>
              {busy ? 'Abriendo…' : 'Descargar app'}
            </Button>
            <Button variant="ghost" size="md" className="w-full" onClick={onClose}>Ahora no</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
