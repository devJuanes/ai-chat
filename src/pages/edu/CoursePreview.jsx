import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PersonFace from './PersonFace';
import { courseStats } from './courseState';
import { CertificateSheet } from './EduCertificate';

const LEVEL = {
  inicial: 'Nivel inicial',
  intermedio: 'Nivel intermedio',
  avanzado: 'Nivel avanzado',
};

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
      <path d="M5 12.5 9.2 17 19 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function CoursePreview({
  course,
  modules = [],
  busy = false,
  error = '',
  onEnroll,
}) {
  const [open, setOpen] = useState(0);
  const certFitRef = useRef(null);

  useLayoutEffect(() => {
    const el = certFitRef.current;
    if (!el) return undefined;
    const apply = () => {
      const width = el.clientWidth || 320;
      el.style.setProperty('--cert-scale', String(width / 980));
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const stats = useMemo(() => courseStats(modules, {}), [modules]);
  const quizzes = useMemo(
    () =>
      modules.reduce(
        (n, mod) => n + (mod.lessons || []).filter((l) => l.kind === 'quiz').length,
        0
      ),
    [modules]
  );
  const price = Number(course?.price_coins) || 0;
  const level = LEVEL[course?.level] || LEVEL.inicial;
  const highlights = (modules || [])
    .slice(0, 6)
    .map((mod) => mod.summary || mod.title)
    .filter(Boolean);

  return (
    <div className="edu-preview">
      <div className="edu-preview-sheet">
        <div className="edu-preview-cover-wrap">
          {course?.cover_url ? (
            <img className="edu-preview-cover" src={course.cover_url} alt="" />
          ) : (
            <div className="edu-preview-cover is-empty" aria-hidden="true">
              <span>EduCreator</span>
            </div>
          )}
        </div>
        <p className="edu-preview-kicker">Curso público · {level}</p>
        <h1>{course?.title || course?.prompt || 'Curso'}</h1>

        <div className="edu-preview-author">
          <PersonFace
            name={course?.author_name}
            src={course?.avatar_url}
            href={course?.user_id ? `/edu/perfil/${course.user_id}` : ''}
          />
          <div>
            <strong>{course?.author_name || 'Instructor'}</strong>
            <span>Creado en EduCreator</span>
          </div>
        </div>

        <ul className="edu-preview-stats" aria-label="Resumen del curso">
          <li>
            <b>{modules.length}</b>
            <span>módulos</span>
          </li>
          <li>
            <b>{stats.total}</b>
            <span>lecciones</span>
          </li>
          <li>
            <b>{quizzes}</b>
            <span>quizzes</span>
          </li>
          <li>
            <b>1</b>
            <span>certificado</span>
          </li>
        </ul>

        <section className="edu-preview-enroll">
          <div className="edu-preview-enroll-copy">
            <p className="edu-preview-price">
              {price ? (
                <>
                  <strong>{price.toLocaleString('es-CO')}</strong>
                  <span>Edu Coins</span>
                </>
              ) : (
                <strong>Gratis</strong>
              )}
            </p>
            <p className="edu-preview-price-note">
              {price
                ? 'Se descuenta de tu saldo al inscribirte. Acceso al aula y al diploma.'
                : 'Acceso completo al aula, los quizzes y el certificado.'}
            </p>
          </div>
          <div className="edu-preview-enroll-action">
            {error ? <div className="edu-error">{error}</div> : null}
            <button type="button" className="edu-btn edu-preview-cta" disabled={busy} onClick={onEnroll}>
              {busy ? 'Inscribiendo…' : price ? `Inscribirse · ${price}` : 'Inscribirse gratis'}
            </button>
            <Link to="/edu/monedas" className="edu-preview-coins-link">
              Ver Edu Coins
            </Link>
          </div>
        </section>

        <ul className="edu-preview-includes">
          <li>
            <CheckIcon /> Módulos completos
          </li>
          <li>
            <CheckIcon /> Quizzes por sección
          </li>
          <li>
            <CheckIcon /> Certificado al terminar
          </li>
          <li>
            <CheckIcon /> Diploma verificable
          </li>
        </ul>

        <section className="edu-preview-block">
          <h2>Acerca de este curso</h2>
          <p className="edu-preview-summary">
            {course?.summary ||
              'Inscríbete para estudiar módulo por módulo, hacer los quizzes y obtener tu certificado.'}
          </p>
        </section>

        {highlights.length ? (
          <section className="edu-preview-block">
            <h2>Lo que vas a ver</h2>
            <ul className="edu-preview-learn">
              {highlights.map((item) => (
                <li key={item}>
                  <CheckIcon />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="edu-preview-block">
          <header className="edu-preview-block-head">
            <h2>Contenido del curso</h2>
            <p>
              {modules.length} módulos · {stats.total} ítems. El temario se ve aquí; las lecciones se abren al
              inscribirte.
            </p>
          </header>
          <div className="edu-preview-syllabus">
            {(modules || []).map((mod, index) => {
              const lessons = mod.lessons || [];
              const expanded = open === index;
              return (
                <article key={mod.id || index} className={expanded ? 'is-open' : undefined}>
                  <button
                    type="button"
                    className="edu-preview-mod-toggle"
                    aria-expanded={expanded}
                    onClick={() => setOpen(expanded ? -1 : index)}
                  >
                    <span className="edu-preview-mod-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="edu-preview-mod-copy">
                      <strong>{mod.title || `Módulo ${index + 1}`}</strong>
                      <small>
                        {lessons.length} {lessons.length === 1 ? 'ítem' : 'ítems'}
                        {mod.summary ? ` · ${mod.summary}` : ''}
                      </small>
                    </span>
                    <span className="edu-preview-mod-chevron" aria-hidden="true">
                      {expanded ? '−' : '+'}
                    </span>
                  </button>
                  {expanded ? (
                    <ul className="edu-preview-lessons">
                      {lessons.map((lesson, li) => (
                        <li key={lesson.id || `${index}-${li}`}>
                          <span className="edu-preview-lock">
                            <LockIcon />
                          </span>
                          <div>
                            <strong>
                              {lesson.kind === 'quiz' ? 'Quiz · ' : ''}
                              {lesson.title || `Lección ${li + 1}`}
                            </strong>
                            <small>
                              {lesson.kind === 'quiz'
                                ? 'Evaluación del módulo · se abre al estudiar'
                                : 'Lección bloqueada hasta inscribirte'}
                            </small>
                          </div>
                        </li>
                      ))}
                      {!lessons.length ? (
                        <li className="is-empty">
                          <div>
                            <strong>Temario en preparación</strong>
                            <small>El instructor sigue armando este módulo.</small>
                          </div>
                        </li>
                      ) : null}
                    </ul>
                  ) : null}
                </article>
              );
            })}
            {!modules.length ? (
              <p className="edu-preview-empty">Este curso todavía no tiene módulos publicados.</p>
            ) : null}
          </div>
        </section>

        <section className="edu-preview-block">
          <h2>Tu certificado</h2>
          <p>
            Al completar lecciones y quizzes recibes este diploma. El nombre y el código se escriben cuando lo
            terminas.
          </p>
          <div className="edu-preview-cert-fit" ref={certFitRef}>
            <div className="edu-preview-cert-scale">
              <CertificateSheet
                name="Tu nombre aquí"
                title={course?.title || course?.prompt || 'Curso'}
                when="Al completar el curso"
                code="EDU-000000"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
