import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, LogIn } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { ENGLISH_LANDING, ENGLISH_LOGIN } from '../../lib/englishPaths';
import { Lori } from './Lori';
import { BIG_TITLE, WRAP } from './landingStyles';
import { Button } from './ui';
import '../../styles/landing.css';
import './english.css';

/** Marco de las pantallas de entrada: Lori y el título a un lado, el formulario al otro. */
export function EntryShell({ title, text, mood = 'wave', bubble, login = false, children }) {
  return (
    <div className="landing en-landing flex min-h-dvh flex-col">
      <header className={`${WRAP} flex items-center justify-between gap-3 py-4`}>
        <Link to={ENGLISH_LANDING} className="group inline-flex min-w-0 items-center gap-2.5 rounded-2xl text-lg font-bold no-underline outline-none focus-visible:ring-3 focus-visible:ring-en-sun">
          <ArrowLeft size={20} aria-hidden="true" className="shrink-0 text-en-soft transition-transform group-hover:-translate-x-1" />
          <BrandLogo size={34} decorative className="shrink-0 rounded-xl" />
          <span className="text-en-sun max-[359px]:hidden">MatuEnglish</span>
        </Link>
        {login ? (
          <Button to={ENGLISH_LOGIN} icon={LogIn} className="whitespace-nowrap max-sm:h-10 max-sm:!px-3.5 [&_svg]:text-en-sun">
            <span className="sm:hidden">Entrar</span><span className="max-sm:hidden">Ya tengo cuenta</span>
          </Button>
        ) : null}
      </header>
      <main className={`${WRAP} grid flex-1 content-start items-center gap-6 pb-12 pt-2 sm:gap-8 min-[900px]:grid-cols-[1.05fr_1fr] min-[900px]:content-center min-[900px]:gap-14 min-[900px]:pb-16`}>
        <div className="flex w-full max-w-lg flex-col gap-4 max-[899px]:mx-auto min-[900px]:gap-6">
          <div className="flex items-end gap-3 min-[900px]:order-2">
            <Lori mood={mood} size={176} className="h-auto w-22 sm:w-28 min-[900px]:w-44" />
            {bubble ? <p lang="en" className="en-pop mb-6 rounded-3xl rounded-bl-md bg-en-text px-4 py-3 text-lg font-bold leading-tight text-en-ink min-[900px]:mb-20 min-[900px]:text-2xl">{bubble}</p> : null}
          </div>
          <div>
            <h1 className={BIG_TITLE}>{title}</h1>
            <p className="mt-4 max-w-md text-balance text-lg leading-snug text-en-soft sm:text-xl">{text}</p>
          </div>
        </div>
        <div className="w-full max-w-lg rounded-4xl bg-en-surface p-5 sm:p-8 max-[899px]:mx-auto">{children}</div>
      </main>
    </div>
  );
}

const INPUT = 'h-14 w-full min-w-0 rounded-2xl border-2 bg-en-deep px-4 text-[17px] font-medium text-en-text outline-none transition-colors placeholder:text-en-soft/60 focus:border-en-sun';

/** Campo con etiqueta y error debajo. `before` va pegado a la izquierda, dentro de la misma fila. */
export function Field({ label, error, hint, before, className = '', type, ...props }) {
  const id = useId();
  const [show, setShow] = useState(false);
  const secret = type === 'password';
  const Icon = show ? EyeOff : Eye;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-bold">{label}</label>
      <div className="relative flex gap-2">
        {before}
        <input
          id={id}
          type={secret && show ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${id}-nota` : undefined}
          className={`${INPUT} ${error ? 'border-en-bad' : 'border-en-line'} ${secret ? 'pr-14' : ''} ${className}`}
          {...props}
        />
        {secret ? (
          <button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label={show ? 'Ocultar contraseña' : 'Ver contraseña'} className="absolute right-1.5 top-1.5 grid size-11 place-items-center rounded-xl text-en-soft outline-none hover:text-en-text focus-visible:ring-3 focus-visible:ring-en-sun">
            <Icon size={21} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {error ? <p id={`${id}-nota`} role="alert" className="mt-1.5 text-[15px] font-medium text-en-bad">{error}</p> : hint ? <p id={`${id}-nota`} className="mt-1.5 text-[15px] text-en-soft">{hint}</p> : null}
    </div>
  );
}

/** Aviso dentro del formulario. */
export function Notice({ tone = 'bad', children }) {
  return <div role={tone === 'bad' ? 'alert' : 'status'} className={`rounded-2xl px-4 py-3 font-medium leading-snug text-en-ink ${tone === 'bad' ? 'bg-en-bad' : 'bg-en-ok'}`}>{children}</div>;
}

export const TEXT_BUTTON = 'rounded-lg py-1.5 font-bold text-en-sky underline decoration-2 underline-offset-4 outline-none hover:text-en-text focus-visible:ring-3 focus-visible:ring-en-sun disabled:opacity-50';
