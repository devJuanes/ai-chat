import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { api } from '../../lib/api';
import { magrookChatPath } from '../../lib/magrookPaths';

const SPORTS = [
  { id: '', label: 'Todos' },
  { id: 'football', label: 'Fútbol' },
  { id: 'nba', label: 'NBA' },
  { id: 'basketball', label: 'Baloncesto' },
  { id: 'hockey', label: 'Hockey' },
];

function bogotaToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function dayLabel(isoDate) {
  const stamp = `${isoDate}T12:00:00-05:00`;
  const date = new Date(stamp);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).format(date);
}

function kickoffLabel(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

function hasForecast(match) {
  return Boolean(match?.ready) || (Number(match?.winProb) > 0 && Boolean(match?.summary));
}

function isTop(match) {
  return hasForecast(match) && Number(match.winProb) >= 70;
}

function firstName(name) {
  return String(name || '').trim().split(/\s+/)[0] || 'tú';
}

function Crest({ src, name }) {
  const [failed, setFailed] = useState(false);
  const letter = String(name || '?').trim().charAt(0).toUpperCase() || '?';
  if (!src || failed) {
    return <span className="mg-crest">{letter}</span>;
  }
  return (
    <img
      className="mg-crest-img"
      src={src}
      alt=""
      onError={() => setFailed(true)}
    />
  );
}

export default function MagrookHome() {
  const auth = useAuth();
  const navigate = useNavigate();
  const name = firstName(auth.user?.name || auth.user?.email?.split('@')[0]);
  const [date, setDate] = useState(bogotaToday);
  const [sport, setSport] = useState('');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('todos');
  const [status, setStatus] = useState('abiertos');
  const [matches, setMatches] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [selectedId, setSelectedId] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const token = auth.getToken();
    if (!token) return undefined;
    let stop = false;
    setBusy(true);
    setError('');
    const params = new URLSearchParams({ date });
    if (sport) params.set('sport', sport);
    if (search) params.set('q', search);
    api(`/api/sports/board?${params}`, { token })
      .then((data) => {
        if (stop) return;
        const rows = Array.isArray(data?.matches) ? data.matches : [];
        setMatches(rows);
        setSelectedId((current) =>
          current && rows.some((row) => row.id === current) ? current : rows[0]?.id || ''
        );
      })
      .catch((err) => {
        if (!stop) setError(err.message || 'No se pudieron cargar los partidos');
      })
      .finally(() => {
        if (!stop) setBusy(false);
      });
    return () => {
      stop = true;
    };
  }, [auth, date, sport, search]);

  const stats = useMemo(() => {
    const withPick = matches.filter(hasForecast);
    const open = matches.filter((match) => !match.finished);
    const done = matches.filter((match) => match.finished);
    const top = matches.filter(isTop);
    const avg =
      withPick.length === 0
        ? 0
        : Math.round(withPick.reduce((sum, match) => sum + Number(match.winProb || 0), 0) / withPick.length);
    const bySport = {};
    for (const match of matches) {
      const key = match.sport || 'Deporte';
      bySport[key] = (bySport[key] || 0) + 1;
    }
    return {
      total: matches.length,
      withPick: withPick.length,
      open: open.length,
      done: done.length,
      top: top.length,
      avg,
      bySport,
    };
  }, [matches]);

  const shown = useMemo(() => {
    const rows = matches.filter((match) => {
      if (tab === 'top' && !isTop(match)) return false;
      if (status === 'abiertos' && match.finished) return false;
      if (status === 'finalizados' && !match.finished) return false;
      return true;
    });
    rows.sort((a, b) => {
      const aTop = isTop(a);
      const bTop = isTop(b);
      if (aTop !== bTop) return aTop ? -1 : 1;
      if (aTop && bTop) return Number(b.winProb) - Number(a.winProb);
      return String(a.kickoff || '').localeCompare(String(b.kickoff || ''));
    });
    return rows;
  }, [matches, tab, status]);

  const selected = matches.find((match) => match.id === selectedId) || shown[0] || null;

  const teams = useMemo(() => {
    const map = new Map();
    for (const match of matches) {
      for (const side of [
        { name: match.home, logo: match.homeLogo, pick: match.pick === 'Local' },
        { name: match.away, logo: match.awayLogo, pick: match.pick === 'Visitante' },
      ]) {
        if (!side.name) continue;
        const prev = map.get(side.name) || {
          name: side.name,
          logo: side.logo,
          games: 0,
          picked: 0,
          best: 0,
        };
        prev.games += 1;
        if (side.logo && !prev.logo) prev.logo = side.logo;
        if (hasForecast(match) && side.pick) {
          prev.picked += 1;
          prev.best = Math.max(prev.best, Number(match.winProb || 0));
        }
        map.set(side.name, prev);
      }
    }
    return [...map.values()]
      .sort((a, b) => b.picked - a.picked || b.best - a.best || a.name.localeCompare(b.name))
      .slice(0, 12);
  }, [matches]);

  const leagues = useMemo(() => {
    const map = new Map();
    for (const match of matches) {
      const key = match.league || match.sport || 'Liga';
      const prev = map.get(key) || {
        name: key,
        logo: match.leagueLogo,
        sport: match.sport,
        games: 0,
        picks: 0,
      };
      prev.games += 1;
      if (hasForecast(match)) prev.picks += 1;
      if (match.leagueLogo && !prev.logo) prev.logo = match.leagueLogo;
      map.set(key, prev);
    }
    return [...map.values()].sort((a, b) => b.games - a.games).slice(0, 8);
  }, [matches]);

  const topPicks = useMemo(
    () =>
      matches
        .filter(hasForecast)
        .sort((a, b) => Number(b.winProb) - Number(a.winProb))
        .slice(0, 6),
    [matches]
  );

  const generate = async (match) => {
    if (!auth.getToken() || busyId || match.finished) return;
    setBusyId(match.id);
    setError('');
    try {
      const data = await api('/api/sports/forecast', {
        token: auth.getToken(),
        method: 'POST',
        body: { fixtureId: match.id },
      });
      if (data?.card) {
        setMatches((current) =>
          current.map((item) => (item.id === match.id ? { ...item, ...data.card } : item))
        );
      }
    } catch (err) {
      setError(err.message || 'No se pudo generar el pronóstico');
    } finally {
      setBusyId('');
    }
  };

  const ask = (match) => {
    const text = `Lee este partido y dime el pick, el porcentaje y el riesgo: ${match.home} vs ${match.away}${
      match.league ? ` · ${match.league}` : ''
    }.`;
    navigate(magrookChatPath('new'), { state: { draft: text } });
  };

  const pickSide = (match) => {
    if (match.pick === 'Visitante') return match.away;
    if (match.pick === 'Local') return match.home;
    return match.pick || '—';
  };

  return (
    <div className="mg-dash mg-dash-board">
      <div className="mg-dash-main">
        <div className="mg-dash-hero">
          <div>
            <p className="mg-hello">Hola {name}</p>
            <h1 className="mg-title">Tablero de hoy.</h1>
            <p className="mg-lead">
              {dayLabel(date)}. {stats.withPick} lecturas de {stats.total} partidos. Top del día son 70% o más.
            </p>
          </div>
          <div className="mg-tabs">
            <button
              type="button"
              className={tab === 'todos' ? 'is-on' : undefined}
              onClick={() => setTab('todos')}
            >
              Todos
            </button>
            <button
              type="button"
              className={tab === 'top' ? 'is-on' : undefined}
              onClick={() => setTab('top')}
            >
              Top{stats.top ? ` · ${stats.top}` : ''}
            </button>
          </div>
        </div>

        <div className="mg-kpis">
          <button type="button" className="mg-kpi" onClick={() => setStatus('todos')}>
            <small>Partidos</small>
            <strong>{stats.total}</strong>
          </button>
          <button type="button" className="mg-kpi" onClick={() => setTab('todos')}>
            <small>Con pick</small>
            <strong>{stats.withPick}</strong>
          </button>
          <button
            type="button"
            className={`mg-kpi${tab === 'top' ? ' is-on' : ''}`}
            onClick={() => setTab('top')}
          >
            <small>Top 70%+</small>
            <strong>{stats.top}</strong>
          </button>
          <button
            type="button"
            className={`mg-kpi${status === 'abiertos' ? ' is-on' : ''}`}
            onClick={() => setStatus('abiertos')}
          >
            <small>Abiertos</small>
            <strong>{stats.open}</strong>
          </button>
          <button
            type="button"
            className={`mg-kpi${status === 'finalizados' ? ' is-on' : ''}`}
            onClick={() => setStatus('finalizados')}
          >
            <small>Finales</small>
            <strong>{stats.done}</strong>
          </button>
          <div className="mg-kpi">
            <small>Media</small>
            <strong>{stats.avg ? `${stats.avg}%` : '—'}</strong>
          </div>
        </div>

        <div className="mg-filters">
          <label>
            <span>Fecha</span>
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          <label>
            <span>Deporte</span>
            <select value={sport} onChange={(event) => setSport(event.target.value)}>
              {SPORTS.map((item) => (
                <option key={item.id || 'all'} value={item.id}>
                  {item.label}
                  {item.label !== 'Todos' && stats.bySport[item.label]
                    ? ` · ${stats.bySport[item.label]}`
                    : ''}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Estado</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="todos">Todos</option>
              <option value="abiertos">Abiertos</option>
              <option value="finalizados">Finalizados</option>
            </select>
          </label>
          <label className="mg-filters-search">
            <span>Equipo o liga</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nacional, NBA, Liga…"
            />
          </label>
        </div>

        {error ? <div className="mg-error">{error}</div> : null}

        {busy ? (
          <p className="mg-empty">Cargando el tablero…</p>
        ) : shown.length === 0 ? (
          <div className="mg-empty-card">
            <p className="mg-empty">
              {tab === 'top'
                ? 'Ningún pronóstico de esta fecha pasa del 70%.'
                : 'No hay partidos con esos filtros.'}
            </p>
            {tab === 'top' ? (
              <button type="button" className="mg-btn" onClick={() => setTab('todos')}>
                Ver todos
              </button>
            ) : null}
          </div>
        ) : (
          <div className="mg-board-list">
            {shown.map((match) => {
              const ready = hasForecast(match);
              const homePick = match.pick === 'Local';
              const awayPick = match.pick === 'Visitante';
              return (
                <article
                  key={match.id}
                  className={`mg-board-card${match.id === selected?.id ? ' is-on' : ''}${
                    isTop(match) ? ' is-top' : ''
                  }`}
                >
                  <button
                    type="button"
                    className="mg-board-hit"
                    onClick={() => setSelectedId(match.id)}
                  >
                    <div className="mg-ticket-meta">
                      <span>
                        {match.sport}
                        {match.league ? ` · ${match.league}` : ''}
                      </span>
                      <span>
                        {match.finished
                          ? `Final ${match.homeScore ?? '—'}–${match.awayScore ?? '—'}`
                          : kickoffLabel(match.kickoff)}
                      </span>
                    </div>
                    <div className="mg-ticket-vs">
                      <div className={`mg-ticket-team${homePick ? ' is-pick' : ''}`}>
                        <Crest src={match.homeLogo} name={match.home} />
                        <strong>{match.home}</strong>
                      </div>
                      <div className="mg-ticket-mid">
                        <em>{ready ? `${match.winProb}%` : 'vs'}</em>
                        <span>{ready ? 'pick' : 'hora'}</span>
                      </div>
                      <div className={`mg-ticket-team is-away${awayPick ? ' is-pick' : ''}`}>
                        <strong>{match.away}</strong>
                        <Crest src={match.awayLogo} name={match.away} />
                      </div>
                    </div>
                    {ready ? (
                      <p className="mg-ticket-note">
                        <b>Pick {match.pick}</b>
                        {match.summary}
                      </p>
                    ) : null}
                  </button>
                  <div className="mg-board-actions">
                    {ready ? null : match.finished ? (
                      <span>Sin pronóstico</span>
                    ) : (
                      <button
                        type="button"
                        className="mg-btn"
                        disabled={busyId === match.id}
                        onClick={() => generate(match)}
                      >
                        {busyId === match.id ? 'Generando…' : 'Generar pronóstico'}
                      </button>
                    )}
                    <button type="button" className="mg-ghost" onClick={() => ask(match)}>
                      Conversar
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <aside className="mg-insight">
        {selected ? (
          <div className="mg-insight-card">
            <p>Partido</p>
            <strong>
              {selected.home}
              <span> vs {selected.away}</span>
            </strong>
            <span>
              {selected.sport}
              {selected.league ? ` · ${selected.league}` : ''}
              {selected.country ? ` · ${selected.country}` : ''}
            </span>
            <div className="mg-bar" aria-hidden="true">
              <i style={{ width: `${hasForecast(selected) ? selected.winProb : 0}%` }} />
            </div>
            {hasForecast(selected) ? (
              <ul>
                <li>
                  Pick: {pickSide(selected)} ({selected.winProb}%)
                </li>
                <li>Confianza: {selected.confidence || '—'}</li>
                {selected.premium ? <li>Alta convicción</li> : null}
                {selected.summary ? <li>{selected.summary}</li> : null}
              </ul>
            ) : (
              <ul>
                <li>
                  {selected.finished
                    ? `Final ${selected.homeScore ?? '—'}–${selected.awayScore ?? '—'}`
                    : `Kickoff ${kickoffLabel(selected.kickoff)}`}
                </li>
                <li>Aún no hay lectura guardada.</li>
              </ul>
            )}
            <div className="mg-board-actions" style={{ marginTop: 12 }}>
              {!hasForecast(selected) && !selected.finished ? (
                <button
                  type="button"
                  className="mg-btn"
                  disabled={busyId === selected.id}
                  onClick={() => generate(selected)}
                >
                  {busyId === selected.id ? 'Generando…' : 'Generar'}
                </button>
              ) : null}
              <button type="button" className="mg-ghost" onClick={() => ask(selected)}>
                Conversar
              </button>
            </div>
          </div>
        ) : (
          <div className="mg-insight-card">
            <p>Partido</p>
            <strong>Elige uno.</strong>
            <span>El detalle del pick sale aquí.</span>
          </div>
        )}

        <div className="mg-insight-card">
          <p>Top picks</p>
          {topPicks.length ? (
            <ul className="mg-rail-list">
              {topPicks.map((match) => (
                <li key={match.id}>
                  <button type="button" onClick={() => setSelectedId(match.id)}>
                    <b>{match.winProb}%</b>
                    <span>
                      {match.home} vs {match.away}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <span>Todavía no hay lecturas en esta fecha.</span>
          )}
        </div>

        <div className="mg-insight-card">
          <p>Equipos</p>
          {teams.length ? (
            <ul className="mg-rail-teams">
              {teams.map((team) => (
                <li key={team.name}>
                  <button type="button" onClick={() => setQuery(team.name)}>
                    <Crest src={team.logo} name={team.name} />
                    <span>
                      <b>{team.name}</b>
                      <small>
                        {team.games} {team.games === 1 ? 'partido' : 'partidos'}
                        {team.picked ? ` · pick ${team.best}%` : ''}
                      </small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <span>Sin equipos en esta fecha.</span>
          )}
        </div>

        <div className="mg-insight-card">
          <p>Ligas</p>
          {leagues.length ? (
            <ul className="mg-rail-list">
              {leagues.map((league) => (
                <li key={league.name}>
                  <button type="button" onClick={() => setQuery(league.name)}>
                    <b>{league.picks}</b>
                    <span>
                      {league.name}
                      <small>
                        {' '}
                        · {league.games} {league.sport}
                      </small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <span>Sin ligas.</span>
          )}
        </div>
      </aside>
    </div>
  );
}
