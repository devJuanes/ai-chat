import { useEffect, useState } from 'react';
import { Check, MessagesSquare, Phone, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { englishApi } from './englishApi';
import { playOk } from './sounds';
import { Button, Modal, Notice, Soon } from './ui';

const FEATURES = {
  call: {
    title: 'Llama a Lori',
    icon: Phone,
    tone: 'bg-en-sun text-en-ink',
    description: 'Pronto podrás llamar a Lori para conversar en inglés con tu voz y recibir correcciones en vivo.',
  },
  chat: {
    title: 'Chatea con Lori',
    icon: MessagesSquare,
    tone: 'bg-en-brand text-en-ink',
    description: 'Pronto podrás chatear y mandar notas de voz en inglés con Lori, con correcciones en cada mensaje.',
  },
};

function FeatureVoteBoxInner({ feature }) {
  const auth = useAuth();
  const token = auth.getToken();
  const [vote, setVote] = useState(null);
  const [justSaved, setJustSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!token) return undefined;
    englishApi(token, '/feature-vote')
      .then((json) => {
        if (active && json?.votes?.[feature]) setVote(json.votes[feature]);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [feature, token]);

  const submit = async (choice) => {
    if (saving || !token) return;
    const prev = vote;
    setVote(choice);
    setSaving(true);
    setError('');
    setJustSaved(false);
    try {
      await englishApi(token, '/feature-vote', {
        method: 'POST',
        body: { feature, vote: choice },
      });
      playOk();
      setJustSaved(true);
    } catch (err) {
      setVote(prev);
      setError(err.message || 'No pudimos guardar tu respuesta.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-5 w-full rounded-2xl border border-en-line bg-en-bg/70 p-4 text-center">
      <p className="font-bold text-en-text">¿Crees que esta opción sería buena para la aplicación?</p>
      <div className="mt-3.5 grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={saving}
          aria-pressed={vote === 'like'}
          onClick={() => submit('like')}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-b-4 px-3 py-4 font-bold outline-none transition-all focus-visible:ring-3 focus-visible:ring-en-text active:translate-y-0.5 disabled:cursor-wait disabled:opacity-60 ${
            vote === 'like'
              ? 'border-en-ok bg-en-ok text-en-ink'
              : 'border-en-line bg-en-surface text-en-text hover:border-en-ok hover:bg-en-ok-tint/60'
          }`}
        >
          <ThumbsUp size={28} strokeWidth={2.2} aria-hidden="true" />
          <span className="text-[15px]">Me gusta</span>
        </button>
        <button
          type="button"
          disabled={saving}
          aria-pressed={vote === 'dislike'}
          onClick={() => submit('dislike')}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-b-4 px-3 py-4 font-bold outline-none transition-all focus-visible:ring-3 focus-visible:ring-en-text active:translate-y-0.5 disabled:cursor-wait disabled:opacity-60 ${
            vote === 'dislike'
              ? 'border-en-bad bg-en-bad text-en-ink'
              : 'border-en-line bg-en-surface text-en-text hover:border-en-bad hover:bg-en-bad-tint/60'
          }`}
        >
          <ThumbsDown size={28} strokeWidth={2.2} aria-hidden="true" />
          <span className="text-[15px]">No me gusta</span>
        </button>
      </div>
      {error ? <div className="mt-3 text-left"><Notice>{error}</Notice></div> : null}
      {saving ? <p className="mt-3 text-sm text-en-soft">Guardando tu respuesta…</p> : null}
      {!saving && justSaved ? (
        <p role="status" className="mt-3 flex items-center justify-center gap-1.5 text-sm font-bold text-en-ok">
          <Check size={16} strokeWidth={2.5} aria-hidden="true" /> ¡Gracias! Guardamos tu opinión.
        </p>
      ) : null}
      {!saving && !justSaved && vote ? (
        <p className="mt-3 text-sm text-en-soft">Ya registraste tu opinión. Puedes cambiarla si quieres.</p>
      ) : null}
    </div>
  );
}

export function FeatureVoteBox({ feature }) {
  return <FeatureVoteBoxInner key={feature} feature={feature} />;
}

export function FeatureSoonModal({ feature, onClose }) {
  const item = FEATURES[feature];
  if (!item) return null;
  const Icon = item.icon;
  return (
    <Modal title={item.title} onClose={onClose}>
      <div className="mt-1 flex items-center gap-4">
        <span className={`grid size-16 shrink-0 place-items-center rounded-2xl ${item.tone}`}>
          <Icon size={32} strokeWidth={2.2} aria-hidden="true" />
        </span>
        <div>
          <Soon />
          <p className="mt-1.5 font-bold leading-snug text-en-text">Estamos trabajando en esto para la próxima versión.</p>
        </div>
      </div>
      <p className="mt-4 text-[15px] leading-relaxed text-en-soft">{item.description}</p>
      <FeatureVoteBox feature={feature} />
      <Button size="lg" className="mt-5 w-full" onClick={onClose}>Cerrar</Button>
    </Modal>
  );
}
