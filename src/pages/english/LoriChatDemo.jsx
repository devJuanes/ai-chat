import { useEffect, useRef, useState } from 'react';
import { SendHorizontal } from 'lucide-react';
import { useOnScreen } from './useOnScreen';

// La última respuesta empalma con el primer mensaje, para que el bucle no se note.
const TALK = [
  { me: 'I am agree with you', better: 'I agree with you', why: 'Agree ya es un verbo: va sin am.', lori: 'Great! What do you do on weekends?' },
  { me: 'I run with my dad', lori: 'Nice! How old is he?' },
  { me: 'He has 50 years', better: 'He is 50 years old', why: 'La edad va con to be.', lori: 'Cool! What does he do?' },
  { me: 'He work in a hotel', better: 'He works in a hotel', why: 'Con he, el verbo lleva una s.', lori: 'Good job! What did you do yesterday?' },
  { me: 'We eat pizza yesterday', better: 'We ate pizza yesterday', why: 'Ya pasó: eat cambia a ate.', lori: 'Yum! Pizza is the best food.' },
];

// Fases de cada turno: escribe, envía, llega la corrección, Lori escribe, Lori responde.
const WRITE = 0, SENT = 1, FIXED = 2, THINKS = 3, REPLIED = 4;
const WAIT = { [SENT]: 700, [FIXED]: 1300, [THINKS]: 1400, [REPLIED]: 2000 };
// Arranca con la charla ya llena.
const START = { turn: TALK.length, phase: WRITE, chars: 0 };

function next({ turn, phase, chars }) {
  const { me, better } = TALK[turn % TALK.length];
  if (phase === WRITE) return chars < me.length ? { turn, phase, chars: chars + 1 } : { turn, phase: SENT, chars: 0 };
  if (phase === SENT) return { turn, phase: better ? FIXED : THINKS, chars: 0 };
  if (phase === REPLIED) return { turn: turn + 1, phase: WRITE, chars: 0 };
  return { turn, phase: phase + 1, chars: 0 };
}

function Row({ children }) {
  return <div className="en-chat-row"><div className="flex min-h-0 flex-col overflow-hidden"><div className="flex flex-col pt-2.5">{children}</div></div></div>;
}

function Turn({ talk, phase }) {
  return (
    <>
      {phase >= SENT ? <Row><p lang="en" className="max-w-[85%] self-end rounded-3xl rounded-br-md bg-en-ink px-4 py-2.5 text-en-text">{talk.me}</p></Row> : null}
      {phase >= FIXED && talk.better ? (
        <Row>
          <div className="max-w-[92%] self-end rounded-3xl bg-en-ok px-4 py-2.5">
            <p lang="en" className="font-bold">{talk.better}</p>
            <p>{talk.why}</p>
          </div>
        </Row>
      ) : null}
      {phase >= REPLIED ? <Row><p lang="en" className="max-w-[85%] self-start rounded-3xl rounded-bl-md bg-en-text px-4 py-2.5">{talk.lori}</p></Row> : null}
    </>
  );
}

/** Conversación de muestra con Lori: se escribe sola y los mensajes viejos suben. */
export function LoriChatDemo() {
  const box = useRef(null);
  const visible = useOnScreen(box);
  const [state, setState] = useState(START);
  const { turn, phase, chars } = state;

  useEffect(() => {
    if (!visible) return undefined;
    const whole = chars === TALK[turn % TALK.length].me.length;
    const wait = phase !== WRITE ? WAIT[phase] : chars === 0 ? 700 : whole ? 450 : 55;
    const timer = setTimeout(() => setState(next), wait);
    return () => clearTimeout(timer);
  }, [visible, turn, phase, chars]);

  const first = Math.max(0, turn - 3);
  const typed = phase === WRITE ? TALK[turn % TALK.length].me.slice(0, chars) : '';

  return (
    <div ref={box} className="min-w-0 flex-1 text-[15px] sm:text-base">
      <p className="sr-only">Ejemplo: escribes «He has 50 years» y Lori te muestra «He is 50 years old», te explica por qué y sigue la conversación.</p>
      <div aria-hidden="true">
        <div className="flex h-76 flex-col justify-end overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_30%)]">
          {Array.from({ length: turn - first + 1 }, (_, i) => first + i).map((n) => (
            <Turn key={n} talk={TALK[n % TALK.length]} phase={n < turn ? REPLIED : phase} />
          ))}
          <div className={`grid shrink-0 transition-[grid-template-rows,opacity] duration-300 ${phase === THINKS ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
            <div className="min-h-0 overflow-hidden">
              <span className="mt-2.5 flex h-11 w-fit items-center gap-1.5 rounded-3xl rounded-bl-md bg-en-text px-4">
                {[0, 1, 2].map((n) => <span key={n} className="en-chat-dot size-2 rounded-full bg-en-ink" style={{ animationDelay: `${n * 0.16}s` }} />)}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-3 flex h-13 items-center gap-2 rounded-full bg-en-text pl-5 pr-1.5">
          <span className="flex min-w-0 flex-1 items-center overflow-hidden whitespace-nowrap">
            {typed ? <><span lang="en" className="whitespace-pre">{typed}</span><span className="ml-px h-5 w-0.5 shrink-0 bg-en-brand" /></> : <span className="text-en-ink/65">Escribe en inglés</span>}
          </span>
          <span className={`grid size-10 shrink-0 place-items-center rounded-full transition-colors duration-200 ${typed ? 'bg-en-brand' : 'bg-en-ink/12'}`}><SendHorizontal size={19} /></span>
        </div>
      </div>
    </div>
  );
}
