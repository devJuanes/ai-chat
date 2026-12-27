import { useEffect, useState } from 'react';
import { BadgeCheck, Check, Copy, Gift, GraduationCap, Share2, Users } from 'lucide-react';
import { REFERRAL_GOAL, REFERRAL_REWARD_XP } from '../../core/englishReferral';
import { ENGLISH_REGISTER } from '../../lib/englishPaths';
import { englishApi } from './englishApi';
import { Button, Modal, Notice } from './ui';

function shareUrl(code) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://ai.matubyte.com';
  return `${origin}${ENGLISH_REGISTER}?ref=${encodeURIComponent(code)}`;
}

export function VerifiedBadge({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-lg bg-en-ok px-2 py-0.5 text-[12px] font-bold text-en-ink ${className}`}>
      <BadgeCheck size={14} strokeWidth={2.4} aria-hidden="true" /> Verificado
    </span>
  );
}

export function ShareFriendsModal({ token, onClose }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    englishApi(token, '/referrals')
      .then((json) => { if (active) setData(json); })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [token]);

  const link = data?.code ? shareUrl(data.code) : '';
  const message = `Te invito a MatuEnglish para aprender inglés. Crea tu cuenta con mi enlace: ${link}`;

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('No pudimos copiar el enlace. Cópialo a mano.');
    }
  };

  const share = async () => {
    if (!link) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'MatuEnglish', text: message, url: link });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <Modal title="Comparte con amigos" onClose={onClose}>
      <p className="text-[15px] leading-relaxed text-en-soft">
        Invita a tus amigos. Cuando <b className="text-en-text">{REFERRAL_GOAL} se registren</b> con tu enlace, tu cuenta queda verificada, ganas {REFERRAL_REWARD_XP} puntos y desbloqueas otros cursos.
      </p>

      {error ? <div className="mt-4"><Notice>{error}</Notice></div> : null}

      {data ? (
        <>
          <div className="mt-4 rounded-2xl bg-en-bg/70 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 font-bold"><Users size={18} className="text-en-sun" aria-hidden="true" />{data.friends} de {data.goal} amigos</span>
              {data.verified ? <VerifiedBadge /> : <span className="text-[13px] font-bold text-en-soft">Faltan {data.left}</span>}
            </div>
            <ol className="mt-3 grid grid-cols-7 gap-1.5" aria-label="Amigos invitados">
              {Array.from({ length: data.goal }, (_, index) => (
                <li key={index} className={`grid h-9 place-items-center rounded-xl text-[13px] font-bold ${index < data.friends ? 'bg-en-ok text-en-ink' : 'bg-en-raised text-en-soft'}`}>
                  {index < data.friends ? <Check size={16} strokeWidth={3} aria-label="Amigo registrado" /> : index + 1}
                </li>
              ))}
            </ol>
          </div>

          <ul className="mt-4 grid gap-2.5">
            {[
              [BadgeCheck, 'Cuenta verificada', 'Un sello junto a tu nombre cuando llegues a 7 amigos.'],
              [Gift, `${REFERRAL_REWARD_XP} puntos`, 'Se suman una sola vez al completar la meta.'],
              [GraduationCap, 'Otros cursos', 'Programación y Matemáticas se abren para ti.'],
            ].map(([Icon, title, text]) => (
              <li key={title} className="flex items-start gap-3 rounded-2xl bg-en-bg/70 px-3.5 py-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-en-raised text-en-sun"><Icon size={20} aria-hidden="true" /></span>
                <span><b className="block text-[15px]">{title}</b><span className="block text-[13px] leading-snug text-en-soft">{text}</span></span>
              </li>
            ))}
          </ul>

          <label className="mt-4 block text-[13px] font-bold text-en-soft">
            Tu enlace
            <input readOnly value={link} className="mt-1.5 h-12 w-full rounded-2xl border-2 border-en-line bg-en-bg px-3 text-[14px] text-en-text" />
          </label>

          {data.people?.length ? (
            <ul className="mt-4 grid gap-2">
              {data.people.map((friend, index) => (
                <li key={`${friend.name}-${index}`} className="flex items-center justify-between rounded-xl bg-en-raised px-3 py-2 text-[14px]">
                  <span className="truncate font-medium">{friend.name}</span>
                  <span className="text-en-soft">Registrado</span>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-5 grid gap-2.5">
            <Button variant="primary" size="lg" icon={Share2} className="w-full" onClick={share}>Compartir enlace</Button>
            <Button size="lg" icon={copied ? Check : Copy} className="w-full" onClick={copy}>{copied ? 'Enlace copiado' : 'Copiar enlace'}</Button>
          </div>
        </>
      ) : error ? null : <p className="mt-6 text-center text-en-soft">Cargando tu invitación…</p>}
    </Modal>
  );
}
