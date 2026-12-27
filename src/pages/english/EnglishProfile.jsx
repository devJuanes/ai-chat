import { useMemo, useState } from 'react';
import { BookOpen, Check, Flame, Languages, Pencil, Settings, Star, Target, Trophy, Zap } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { buildDashboard, streakInfo } from '../../core/englishDashboard';
import { practiceWords, starsOf } from '../../core/englishRoute';
import { AVATARS, AVATAR_TONES, GOALS, cleanProfile } from '../../core/englishProfile';
import { ENGLISH_AJUSTES, ENGLISH_NIVEL, ENGLISH_RUTA } from '../../lib/englishPaths';
import { englishApi } from './englishApi';
import { Avatar, Friend } from './Friends';
import { VerifiedBadge } from './ShareFriendsModal';
import { avatarTone, friendName } from './friendsData';
import { playTap } from './sounds';
import { useEnglishProgress } from './useEnglishProgress';
import { Bar, Button, Modal, Notice, Panel, Spinner, WeekDots } from './ui';

const TONE_NAMES = { sun: 'Amarillo', sky: 'Celeste', ok: 'Verde', brand: 'Naranja', bad: 'Rosado', text: 'Crema' };

function EditModal({ profile, fallback, onSave, onClose }) {
  const [draft, setDraft] = useState({ ...profile, name: profile.name || fallback });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pick = (change) => { playTap(); setDraft({ ...draft, ...change }); };
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSave(draft);
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  return (
    <Modal title="Editar perfil" onClose={onClose}>
      <form onSubmit={submit}>
        <Avatar profile={draft} size={112} className="mx-auto" />
        <p className="mt-2 text-center text-en-soft">{friendName(draft.avatar)}</p>
        <div role="group" aria-label="Personaje" className="mt-4 grid grid-cols-5 gap-2">
          {AVATARS.map((id) => (
            <button key={id} type="button" aria-label={friendName(id)} aria-pressed={draft.avatar === id} onClick={() => pick({ avatar: id })} className={`grid aspect-square place-items-center overflow-hidden rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-en-text ${draft.avatar === id ? `${avatarTone(draft.tone)} ring-3 ring-en-text` : 'bg-en-raised'}`}><Friend id={id} size={46} mood="still" /></button>
          ))}
        </div>
        <div role="group" aria-label="Color de fondo" className="mt-4 flex justify-center gap-3">
          {AVATAR_TONES.map((tone) => <button key={tone} type="button" aria-label={TONE_NAMES[tone]} aria-pressed={draft.tone === tone} onClick={() => pick({ tone })} className={`grid size-10 place-items-center rounded-full text-en-ink outline-none focus-visible:ring-3 focus-visible:ring-en-text ${avatarTone(tone)}`}>{draft.tone === tone ? <Check size={20} strokeWidth={3} aria-hidden="true" /> : null}</button>)}
        </div>
        <label className="mt-5 block font-bold">Cómo te llamamos
          <input value={draft.name} maxLength={30} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className="mt-2 h-13 w-full rounded-2xl border-2 border-en-line bg-en-bg px-4 text-lg font-medium focus:border-en-sun" />
        </label>
        {error ? <div className="mt-4"><Notice>{error}</Notice></div> : null}
        <Button type="submit" variant="primary" size="lg" className="mt-6 w-full" disabled={busy || !draft.name.trim()}>Guardar cambios</Button>
      </form>
    </Modal>
  );
}

export function EnglishProfile() {
  const auth = useAuth();
  const { data, error, token, setData } = useEnglishProgress();
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState('');
  const board = useMemo(() => (data ? buildDashboard(data) : null), [data]);
  if (!data) return error ? null : <Spinner label="Cargando tu perfil" />;
  const profile = cleanProfile(data.profile);
  const fallback = String(auth.user?.name || auth.user?.email?.split('@')[0] || '').slice(0, 30);
  const { days, week } = streakInfo(data);
  const stars = (data.completed || []).reduce((sum, id) => sum + starsOf(data, id), 0);
  const words = data.completed?.length ? practiceWords(data).length : 0;
  const level = board.levels.find((item) => item.id === data.level) || board.levels[0];
  const earned = board.achievements.filter((item) => item.done).length;
  const save = async (change) => setData(await englishApi(token, '/profile', { method: 'POST', body: change }));
  const stats = [
    [Flame, 'text-en-brand', days, days === 1 ? 'día de racha' : 'días de racha'],
    [Zap, 'text-en-sun', data.xp || 0, 'puntos'],
    [Trophy, 'text-en-ok', board.completed, board.completed === 1 ? 'lección' : 'lecciones'],
    [Star, 'text-en-sun', stars, 'estrellas'],
    [Languages, 'text-en-sky', words, 'palabras vistas'],
    [BookOpen, 'text-en-bad', Object.keys(data.stories || {}).length, 'historias leídas'],
  ];

  return (
    <div className="mx-auto grid max-w-3xl gap-3.5 sm:gap-5">
      <section className="flex flex-wrap items-center gap-4 rounded-[32px] bg-en-surface p-4 sm:gap-5 sm:p-8">
        <button type="button" onClick={() => setEditing(true)} aria-label="Cambiar avatar" className="relative rounded-full outline-none focus-visible:ring-4 focus-visible:ring-en-text">
          <Avatar profile={profile} size={116} />
          <span className="absolute bottom-0 right-0 grid size-10 place-items-center rounded-full border-4 border-en-surface bg-en-sun text-en-ink"><Pencil size={16} aria-hidden="true" /></span>
        </button>
        <div className="min-w-0 flex-1 basis-52">
          <h1 className="flex flex-wrap items-center gap-2 text-[30px] font-bold leading-tight tracking-[-0.02em]"><span className="truncate">{profile.name || fallback}</span>{data.referral?.verified ? <VerifiedBadge /> : null}</h1>
          <p className="truncate text-en-soft">{auth.user?.email}</p>
          <div className="mt-4 flex flex-wrap gap-2.5"><Button icon={Pencil} onClick={() => setEditing(true)}>Editar perfil</Button><Button to={ENGLISH_AJUSTES} variant="ghost" icon={Settings}>Ajustes</Button></div>
        </div>
      </section>

      <ul aria-label="Tus números" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map(([Icon, tone, value, label]) => (
          <li key={label} className="flex items-center gap-3 rounded-3xl bg-en-surface p-4"><Icon size={28} className={`shrink-0 ${tone}`} aria-hidden="true" /><span><b className="block text-2xl font-bold leading-none tabular-nums">{value}</b><span className="text-[15px] text-en-soft">{label}</span></span></li>
        ))}
      </ul>

      <Panel className="p-4 sm:p-6">
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-en-brand text-2xl font-bold text-en-ink">{level.id}</span>
          <div className="min-w-0 flex-1"><h2 className="text-lg font-bold">{level.name}</h2><p className="text-en-soft">{level.done} de {level.total} lecciones</p><Bar value={level.percent} label={`Avance ${level.id}`} className="mt-2" /></div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3"><Button to={ENGLISH_RUTA} variant="primary">Seguir mi ruta</Button><Button to={ENGLISH_NIVEL} variant="ghost">{data.placed ? 'Repetir la prueba de nivel' : 'Hacer la prueba de nivel'}</Button></div>
      </Panel>

      <Panel className="p-4 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold"><Target size={21} className="text-en-brand" aria-hidden="true" />Tu meta diaria</h2>
        <div role="group" aria-label="Meta diaria" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {GOALS.map((goal) => (
            <button key={goal.xp} type="button" aria-pressed={profile.goal === goal.xp} onClick={async () => { playTap(); setNotice(''); try { await save({ goal: goal.xp }); } catch (err) { setNotice(err.message); } }} className={`rounded-2xl border-2 p-3.5 text-left outline-none transition-colors focus-visible:ring-3 focus-visible:ring-en-text ${profile.goal === goal.xp ? 'border-en-sun bg-en-raised' : 'border-en-line hover:bg-en-raised'}`}>
              <b className="block text-[17px]">{goal.title}</b><span className="block text-[15px] font-bold tabular-nums text-en-sun">{goal.xp} puntos</span><span className="mt-1 block text-[15px] leading-snug text-en-soft">{goal.text}</span>
            </button>
          ))}
        </div>
        {notice ? <div className="mt-4"><Notice>{notice}</Notice></div> : null}
        <div className="mt-6 max-w-md"><WeekDots week={week} /></div>
        <p className="mt-4 text-en-soft">Tu mejor racha: <b className="text-en-text">{Math.max(data.bestStreak || 0, days)} días</b></p>
      </Panel>

      <Panel className="p-4 sm:p-6">
        <div className="flex items-baseline justify-between"><h2 className="text-lg font-bold">Logros</h2><span className="text-en-soft">{earned} de {board.achievements.length}</span></div>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {board.achievements.map((item) => (
            <li key={item.id} className="flex items-center gap-3.5">
              <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${item.done ? 'bg-en-sun text-en-ink' : 'bg-en-raised text-en-soft'}`}>{item.done ? <Check size={24} strokeWidth={3} aria-label="Conseguido" /> : <Trophy size={22} aria-hidden="true" />}</span>
              <span className="min-w-0 flex-1"><b className="block">{item.label}</b>{item.done ? <span className="text-[15px] text-en-soft">Conseguido</span> : <span className="flex items-center gap-2"><Bar value={(item.value / item.goal) * 100} label={item.label} className="!h-2 flex-1" /><span className="text-[15px] tabular-nums text-en-soft">{item.value}/{item.goal}</span></span>}</span>
            </li>
          ))}
        </ul>
      </Panel>
      {editing ? <EditModal profile={profile} fallback={fallback} onSave={save} onClose={() => setEditing(false)} /> : null}
    </div>
  );
}
