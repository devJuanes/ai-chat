import { cloneElement, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Braces,
  CalendarClock,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheckBig,
  CircleX,
  Copy,
  Database,
  FileSpreadsheet,
  Funnel,
  Globe,
  ListTree,
  LoaderCircle,
  Mail,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Sparkles,
  SquarePen,
  Trash,
  TriangleAlert,
  Upload,
  Variable,
  Webhook,
  Wand,
  X,
  Zap,
} from 'lucide-react';
import {
  FIELD_TYPES,
  FILTER_OPS,
  NODE_GROUPS,
  NODE_SPECS,
  SCHEDULE_MODES,
  SOURCE_MODES,
  TONES,
  nodeVisual,
  portLabel,
} from './nodes.js';
import { NODE_H, NODE_W, boundsOf, csvPreview, formatWhen, outsOf } from './graph.js';

const TYPE_ICONS = {
  'trigger.manual': Play,
  'trigger.webhook': Webhook,
  'trigger.schedule': CalendarClock,
  'trigger.form': SquarePen,
  'source.database': Database,
  'source.file': FileSpreadsheet,
  'logic.filter': Funnel,
  'logic.if': Funnel,
  'logic.set': Variable,
  'logic.each': Repeat,
  'ai.grok': Sparkles,
  'action.http': Globe,
  'action.email': Mail,
  'action.transform': Braces,
  'action.log': Zap,
};

function TypeIcon({ type, size = 15 }) {
  const Icon = TYPE_ICONS[type] || Wand;
  return <Icon size={size} />;
}

export function FlowNode({
  node,
  selected,
  status,
  linkArmed,
  isTarget,
  onNodePointerDown,
  onPortPointerDown,
  onNodeClick,
}) {
  const spec = NODE_SPECS[node.type];
  const outs = outsOf(node.type);
  const StatusIcon = status === 'ok' ? CircleCheckBig : status === 'error' ? CircleX : null;
  return (
    <article
      className={`mg-node mg-node-${node.type.split('.')[0]}${selected ? ' is-on' : ''}${
        status ? ` is-${status}` : ''
      }${isTarget ? ' is-target' : ''}${linkArmed ? ' is-source' : ''}`}
      style={{ left: node.x, top: node.y, '--node': nodeVisual(node.type).color }}
      onPointerDown={(event) => onNodePointerDown(event, node)}
      onClick={() => onNodeClick(node)}
      data-node={node.id}
    >
      {spec?.ins?.length ? <span className="mg-port in" data-port="in" aria-hidden="true" /> : null}
      <header className="mg-node-top">
        <span className="mg-node-type">
          <TypeIcon type={node.type} size={12} />
          {spec?.label || node.type}
        </span>
        <span className="mg-node-tools">
          {StatusIcon ? <StatusIcon size={14} className="mg-node-status" /> : null}
        </span>
      </header>
      <h3 title={node.name}>{node.name}</h3>
      <p className="mg-node-hint">{spec?.hint || ''}</p>
      {outs.map((port, index) => (
        <button
          key={port}
          type="button"
          className={`mg-port out port-${port}${linkArmed ? ' is-armed' : ''}`}
          style={{ top: `${((index + 1) / (outs.length + 1)) * 100}%` }}
          aria-label={`Conectar ${portLabel(port)} de ${node.name}`}
          title={`Conectar ${portLabel(port)}`}
          onPointerDown={(event) => onPortPointerDown(event, node, port)}
        >
          <span className="mg-port-tag">{portLabel(port)}</span>
        </button>
      ))}
    </article>
  );
}

export function NodePalette({ onAdd, onDragStart }) {
  return (
    <div className="mg-palette-list">
      {NODE_GROUPS.map((group) => (
        <div key={group} className="mg-palette">
          <span className="mg-palette-title">{group}</span>
          <div>
            {Object.entries(NODE_SPECS)
              .filter(([, spec]) => spec.group === group)
              .map(([type, spec]) => (
                <button
                  key={type}
                  type="button"
                  draggable
                  className={`mg-chip mg-chip-${type.split('.')[0]}`}
                  onDragStart={(event) => onDragStart(event, type)}
                  onClick={() => onAdd(type)}
                  title={spec.hint}
                >
                  <TypeIcon type={type} size={14} />
                  <span>{spec.label}</span>
                </button>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Field({ label, hint, field, children, help }) {
  return (
    <label className="mg-field">
      <span className="mg-field-label">
        {label}
        {hint ? <em>{hint}</em> : null}
      </span>
      {field ? cloneElement(children, { 'data-field': field }) : children}
      {help ? <small className="mg-field-help">{help}</small> : null}
    </label>
  );
}

function SectionTitle({ children, hint }) {
  return (
    <div className="mg-section-title">
      <b>{children}</b>
      {hint ? <span>{hint}</span> : null}
    </div>
  );
}

export function NodeInspector({
  node,
  onConfig,
  onRename,
  onDelete,
  onDuplicate,
  variables,
  onFocusField,
  onInsert,
  tables,
  formUrl,
  workflowId,
}) {
  const config = node.config || {};
  const set = (patch) => onConfig({ ...config, ...patch });
  const spec = NODE_SPECS[node.type];

  return (
    <div className="mg-inspector">
      <div className="mg-inspector-head">
        <div>
          <p className="mg-kicker">{spec?.group}</p>
          <input
            className="mg-inspector-name"
            value={node.name}
            onChange={(event) => onRename(event.target.value)}
            aria-label="Nombre del nodo"
          />
        </div>
        <span className="mg-inspector-type">
          <TypeIcon type={node.type} size={12} />
          {spec?.label}
        </span>
      </div>

      <p className="mg-note">{spec?.hint}</p>

      {node.type === 'trigger.manual' ? (
        <p className="mg-note">
          Dale <b>Correr</b> con el payload que quieras. No corre solo.
        </p>
      ) : null}

      {node.type === 'trigger.schedule' ? (
        <>
          <Field label="Cada cuánto" help="El flujo solo corre si está en estado live.">
            <select value={config.mode || 'interval'} onChange={(event) => set({ mode: event.target.value })}>
              {SCHEDULE_MODES.map((mode) => (
                <option key={mode.value} value={mode.value}>
                  {mode.label}
                </option>
              ))}
            </select>
          </Field>
          {config.mode === 'daily' ? (
            <Field label="Hora" help="Hora de Bogotá (America/Bogota).">
              <input type="time" value={config.time || '08:00'} onChange={(event) => set({ time: event.target.value })} />
            </Field>
          ) : (
            <Field label="Minutos" help="Mínimo 1. Ej: 15 corre cada cuarto de hora.">
              <input
                type="number"
                min={1}
                max={1440}
                value={config.everyMinutes ?? 15}
                onChange={(event) => set({ everyMinutes: Number(event.target.value) })}
              />
            </Field>
          )}
        </>
      ) : null}

      {node.type === 'trigger.form' ? (
        <FormFieldsEditor
          fields={Array.isArray(config.fields) ? config.fields : []}
          onChange={(fields) => set({ fields })}
          formUrl={formUrl}
        />
      ) : null}

      {node.type === 'source.database' ? (
        <>
          <label className="mg-field">
            <span className="mg-field-label">
              Tabla
              <em>de MatuDB</em>
            </span>
            <input
              list="mg-tables"
              value={config.table || ''}
              onChange={(event) => set({ table: event.target.value })}
              placeholder="mg_workflows"
            />
            <small className="mg-field-help">Copia el nombre exacto de la tabla.</small>
            <datalist id="mg-tables">
              {tables.map((table) => (
                <option key={table} value={table} />
              ))}
            </datalist>
          </label>
          <FilterRows filters={Array.isArray(config.filters) ? config.filters : []} onChange={(filters) => set({ filters })} />
          <div className="mg-field-row">
            <Field label="Ordenar por">
              <input
                value={config.order || ''}
                onChange={(event) => set({ order: event.target.value })}
                placeholder="created_at"
              />
            </Field>
            <Field label="Máximo de filas">
              <input
                type="number"
                min={1}
                max={500}
                value={config.limit ?? 50}
                onChange={(event) => set({ limit: Number(event.target.value) })}
              />
            </Field>
          </div>
        </>
      ) : null}

      {node.type === 'source.file' ? (
        <FileSource config={config} set={set} workflowId={workflowId} />
      ) : null}

      {node.type === 'logic.filter' || node.type === 'logic.if' ? (
        <>
          <Field label="Campo" hint="ruta del dato" field="path" help="Ej: input.status, item.ciudad, vars.total">
            <input
              value={config.path || ''}
              onChange={(event) => set({ path: event.target.value })}
              onFocus={(event) => onFocusField(event.target)}
              placeholder="input.status"
            />
          </Field>
          <Field label="Comparación">
            <select value={config.op || 'eq'} onChange={(event) => set({ op: event.target.value })}>
              {FILTER_OPS.map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>
          </Field>
          {config.op !== 'exists' && config.op !== 'empty' ? (
            <Field label="Valor" field="value">
              <input
                value={config.value ?? ''}
                onChange={(event) => set({ value: event.target.value })}
                onFocus={(event) => onFocusField(event.target)}
              />
            </Field>
          ) : null}
          <p className="mg-note">
            Sale por <b>sí</b> cuando se cumple y por <b>no</b> cuando no. Conecta ambos caminos.
          </p>
        </>
      ) : null}

      {node.type === 'logic.set' ? (
        <>
          <Field label="Variable" hint="sin espacios" field="key" help="Ej: precio, ciudad, total">
            <input
              value={config.key || ''}
              onChange={(event) => set({ key: event.target.value })}
              onFocus={(event) => onFocusField(event.target)}
              placeholder="precio"
            />
          </Field>
          <Field label="Valor" field="value">
            <textarea
              rows={3}
              value={config.value ?? ''}
              onChange={(event) => set({ value: event.target.value })}
              onFocus={(event) => onFocusField(event.target)}
            />
          </Field>
          <p className="mg-note">
            Se guarda como <code>{`{{vars.${config.key || 'clave'}}}`}</code> y lo usas en cualquier nodo.
          </p>
        </>
      ) : null}

      {node.type === 'logic.each' ? (
        <>
          <Field label="Lista a recorrer" field="items" help="Ej: {{nodes.bd.rows}} — cada fila entra como {{item}}">
            <input
              value={config.items || ''}
              onChange={(event) => set({ items: event.target.value })}
              onFocus={(event) => onFocusField(event.target)}
              placeholder="{{nodes.bd.rows}}"
            />
          </Field>
          <p className="mg-note">
            Dentro del bucle usas <code>{'{{item.campo}}'}</code> y <code>{'{{index}}'}</code>.
          </p>
        </>
      ) : null}

      {node.type === 'ai.grok' ? (
        <>
          <Field label="Tono">
            <select value={config.tone || 'auto'} onChange={(event) => set({ tone: event.target.value })}>
              {TONES.map((tone) => (
                <option key={tone.value} value={tone.value}>
                  {tone.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Prompt" field="prompt" help="Escribe el texto que quieres que Matu AI procese.">
            <textarea
              rows={7}
              value={config.prompt || ''}
              onChange={(event) => set({ prompt: event.target.value })}
              onFocus={(event) => onFocusField(event.target)}
            />
          </Field>
          <Field label="Tokens máximos">
            <input
              type="number"
              min={200}
              max={4000}
              step={100}
              value={config.maxTokens ?? 1200}
              onChange={(event) => set({ maxTokens: Number(event.target.value) })}
            />
          </Field>
        </>
      ) : null}

      {node.type === 'action.http' ? (
        <>
          <Field label="Método">
            <select value={config.method || 'POST'} onChange={(event) => set({ method: event.target.value })}>
              {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </Field>
          <Field label="URL" field="url" help="Solo URLs públicas. Las internas están bloqueadas.">
            <input
              value={config.url || ''}
              onChange={(event) => set({ url: event.target.value })}
              onFocus={(event) => onFocusField(event.target)}
              placeholder="https://api.ejemplo.com/entrada"
            />
          </Field>
          <Field label="Cabeceras" hint="JSON" field="headers">
            <textarea
              rows={3}
              value={config.headers || ''}
              onChange={(event) => set({ headers: event.target.value })}
              onFocus={(event) => onFocusField(event.target)}
              placeholder={'{"Authorization":"Bearer ..."}'}
            />
          </Field>
          <Field label="Body" field="body" help="Admite {{input}}, {{item.campo}} y {{vars.x}}.">
            <textarea
              rows={4}
              value={config.body ?? ''}
              onChange={(event) => set({ body: event.target.value })}
              onFocus={(event) => onFocusField(event.target)}
            />
          </Field>
          <div className="mg-field-row">
            <Field label="Reintentos">
              <input
                type="number"
                min={0}
                max={3}
                value={config.retries ?? 1}
                onChange={(event) => set({ retries: Number(event.target.value) })}
              />
            </Field>
            <Field label="Timeout (ms)">
              <input
                type="number"
                min={1000}
                max={30000}
                step={500}
                value={config.timeoutMs ?? 8000}
                onChange={(event) => set({ timeoutMs: Number(event.target.value) })}
              />
            </Field>
          </div>
        </>
      ) : null}

      {node.type === 'action.email' ? (
        <>
          <Field label="Para" field="to" help="Uno o varios correos separados por coma.">
            <input
              value={config.to || ''}
              onChange={(event) => set({ to: event.target.value })}
              onFocus={(event) => onFocusField(event.target)}
              placeholder="equipo@empresa.com"
            />
          </Field>
          <Field label="Asunto" field="subject">
            <input
              value={config.subject || ''}
              onChange={(event) => set({ subject: event.target.value })}
              onFocus={(event) => onFocusField(event.target)}
              placeholder="Resumen del flujo"
            />
          </Field>
          <Field label="Mensaje" field="body">
            <textarea
              rows={6}
              value={config.body ?? ''}
              onChange={(event) => set({ body: event.target.value })}
              onFocus={(event) => onFocusField(event.target)}
            />
          </Field>
        </>
      ) : null}

      {node.type === 'action.transform' ? (
        <>
          <Field label="Mapa" hint='{"destino":"origen"}' field="map" help="Ej: {&quot;correo&quot;:&quot;input.email&quot;}">
            <textarea
              rows={6}
              value={config.map || ''}
              onChange={(event) => set({ map: event.target.value })}
              onFocus={(event) => onFocusField(event.target)}
              placeholder={'{"nombre":"input.nombre"}'}
            />
          </Field>
          <p className="mg-note">
            Cada origen es una ruta del dato: <code>input.email</code>, <code>item.ciudad</code> o
            <code> vars.total</code>.
          </p>
        </>
      ) : null}

      {node.type === 'action.log' ? (
        <Field label="Mensaje" field="message" help="Lo que quieres ver como resultado del flujo.">
          <textarea
            rows={6}
            value={config.message ?? ''}
            onChange={(event) => set({ message: event.target.value })}
            onFocus={(event) => onFocusField(event.target)}
          />
        </Field>
      ) : null}

      <div className="mg-inspector-actions">
        <button type="button" className="mg-btn ghost" onClick={onDuplicate}>
          Duplicar
        </button>
        <button type="button" className="mg-btn danger" onClick={onDelete}>
          <Trash size={14} /> Quitar
        </button>
      </div>

      {variables.length ? (
        <div className="mg-vars">
          <p className="mg-kicker">Variables que puedes usar</p>
          {variables.map((item) => (
            <button key={item.token} type="button" onClick={() => onInsert(item.token)}>
              <code>{item.token}</code>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function FilterRows({ filters, onChange }) {
  const update = (index, patch) => {
    const next = filters.map((filter, position) => (position === index ? { ...filter, ...patch } : filter));
    onChange(next);
  };
  return (
    <div className="mg-filters">
      <SectionTitle hint="Opcional">Filtrar filas</SectionTitle>
      {filters.map((filter, index) => (
        <div key={index} className="mg-filter-row">
          <input
            value={filter.column || ''}
            onChange={(event) => update(index, { column: event.target.value })}
            placeholder="columna"
          />
          <select value={filter.op || 'eq'} onChange={(event) => update(index, { op: event.target.value })}>
            {FILTER_OPS.map((op) => (
              <option key={op.value} value={op.value}>
                {op.label}
              </option>
            ))}
          </select>
          <input
            value={filter.value ?? ''}
            onChange={(event) => update(index, { value: event.target.value })}
            placeholder="valor"
          />
          <button
            type="button"
            className="mg-icon-btn"
            onClick={() => onChange(filters.filter((_, position) => position !== index))}
            aria-label="Quitar filtro"
          >
            <X size={13} />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="mg-btn ghost sm"
        onClick={() => onChange([...filters, { column: '', op: 'eq', value: '' }])}
      >
        <Plus size={13} /> Agregar filtro
      </button>
    </div>
  );
}

function FormFieldsEditor({ fields, onChange, formUrl }) {
  const update = (index, patch) => {
    onChange(fields.map((field, position) => (position === index ? { ...field, ...patch } : field)));
  };
  return (
    <div className="mg-form-fields">
      <SectionTitle hint="Lo que el visitante ve">Campos del formulario</SectionTitle>
      {fields.map((field, index) => (
        <div key={index} className="mg-form-row">
          <input
            value={field.label || ''}
            onChange={(event) => update(index, { label: event.target.value })}
            placeholder="Etiqueta"
          />
          <input
            value={field.name || ''}
            onChange={(event) => update(index, { name: event.target.value })}
            placeholder="nombre_campo"
          />
          <select value={field.type || 'text'} onChange={(event) => update(index, { type: event.target.value })}>
            {FIELD_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          <label className="mg-check">
            <input
              type="checkbox"
              checked={Boolean(field.required)}
              onChange={(event) => update(index, { required: event.target.checked })}
            />
            <span>Obligatorio</span>
          </label>
          <button
            type="button"
            className="mg-icon-btn"
            onClick={() => onChange(fields.filter((_, position) => position !== index))}
            aria-label="Quitar campo"
          >
            <X size={13} />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="mg-btn ghost sm"
        onClick={() => onChange([...fields, { name: `campo_${fields.length + 1}`, label: 'Campo nuevo', type: 'text', required: false }])}
      >
        <Plus size={13} /> Agregar campo
      </button>
      {formUrl ? (
        <a className="mg-form-link" href={formUrl} target="_blank" rel="noreferrer">
          <ArrowRight size={13} /> Abrir el formulario público
        </a>
      ) : null}
    </div>
  );
}

function FileSource({ config, set, workflowId }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const mode = config.mode || 'inline';
  const preview = useMemo(
    () => (mode === 'inline' ? csvPreview(config.inline || '', config.delimiter || ',') : null),
    [mode, config.inline, config.delimiter]
  );

  const upload = async (event) => {
    const picked = event.target.files?.[0];
    if (!picked) return;
    setUploading(true);
    setError('');
    try {
      const text = await picked.text();
      const response = await fetch(`/api/mg/workflows/${workflowId}/files`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: picked.name, content: text }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json?.error?.message || 'No se pudo subir el archivo');
      set({ mode: 'file', fileId: json.fileId, name: json.name });
    } catch (err) {
      setError(err.message || 'No se pudo subir el archivo');
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <Field label="Origen del archivo">
        <select value={mode} onChange={(event) => set({ mode: event.target.value })}>
          {SOURCE_MODES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </Field>

      {mode === 'inline' ? (
        <>
          <Field label="Separador">
            <select value={config.delimiter || ','} onChange={(event) => set({ delimiter: event.target.value })}>
              <option value=",">Coma (,)</option>
              <option value=";">Punto y coma (;)</option>
              <option value="\t">Tabulador</option>
            </select>
          </Field>
          <Field label="Contenido CSV" field="inline" help="La primera fila son los nombres de las columnas.">
            <textarea
              rows={6}
              value={config.inline || ''}
              onChange={(event) => set({ inline: event.target.value })}
              placeholder={'correo,nombre\nana@acme.com,Ana'}
            />
          </Field>
          {preview ? (
            <p className="mg-note ok">
              {preview.total} fila{preview.total === 1 ? '' : 's'} listas
              {preview.rows.length
                ? ` · columnas: ${Object.keys(preview.rows[0]).join(', ')}`
                : ' · pega al menos una fila'}
            </p>
          ) : null}
        </>
      ) : null}

      {mode === 'file' ? (
        <div className="mg-file-box">
          <label className="mg-btn ghost sm">
            <Upload size={13} /> {uploading ? 'Subiendo…' : 'Subir CSV'}
            <input type="file" accept=".csv,.tsv,.txt,text/csv" onChange={upload} hidden />
          </label>
          {config.fileId ? (
            <p className="mg-note ok">
              <Check size={13} /> Archivo listo: {config.name || config.fileId}
            </p>
          ) : (
            <p className="mg-note warn">Todavía no subes ningún archivo.</p>
          )}
          {error ? <p className="mg-error sm">{error}</p> : null}
        </div>
      ) : null}

      {mode === 'url' ? (
        <Field label="URL del CSV" field="url" help="Ej: la URL de exportación de Google Sheets.">
          <input
            value={config.url || ''}
            onChange={(event) => set({ url: event.target.value })}
            placeholder="https://docs.google.com/...&output=csv"
          />
        </Field>
      ) : null}
    </>
  );
}

export function RunPanel({ payload, onPayload, payloadError, onRun, running, result, canRun, blockedReason }) {
  return (
    <div className="mg-run">
      <Field label="Payload JSON" hint="lo que entra al flujo" help="Ej: {&quot;tema&quot;:&quot;precio&quot;}">
        <textarea
          rows={7}
          value={payload}
          onChange={(event) => onPayload(event.target.value)}
          spellCheck={false}
        />
      </Field>
      {payloadError ? <p className="mg-error sm">{payloadError}</p> : null}
      <button type="button" className="mg-btn primary wide" onClick={onRun} disabled={running || !canRun}>
        {running ? <LoaderCircle size={15} className="mg-spin" /> : <Play size={15} />}
        {running ? 'Corriendo…' : 'Correr ahora'}
      </button>
      {blockedReason ? <p className="mg-note warn">{blockedReason}</p> : null}
      {result ? <RunResult result={result} /> : null}
    </div>
  );
}

export function RunResult({ result }) {
  const [copied, setCopied] = useState(false);
  const output = useMemo(() => JSON.stringify(result.output ?? {}, null, 2), [result]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className={`mg-result ${result.status}`}>
      <div className="mg-result-head">
        {result.status === 'ok' ? <CircleCheckBig size={16} /> : <CircleX size={16} />}
        <strong>{result.status === 'ok' ? 'Corrida ok' : 'Corrida con error'}</strong>
        {result.steps?.length ? <span>{result.steps.length} pasos</span> : null}
        <button type="button" className="mg-icon-btn" onClick={copy} aria-label="Copiar salida">
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
      </div>
      {result.error ? <p className="mg-error sm">{result.error}</p> : null}
      <pre className="mg-out">{output.slice(0, 4000)}</pre>
    </div>
  );
}

export function RunsPanel({ executions, active, onSelect, loading }) {
  if (loading) {
    return <p className="mg-note">Cargando corridas…</p>;
  }
  if (!executions.length) {
    return <p className="mg-note">Todavía no corres este flujo. Dale a Correr ahora y verás el historial aquí.</p>;
  }
  return (
    <div className="mg-runs-list">
      {executions.map((row) => (
        <button
          key={row.id}
          type="button"
          className={`mg-run-row ${row.status}${active?.id === row.id ? ' is-on' : ''}`}
          onClick={() => onSelect(row)}
        >
          <span className="mg-run-dot" />
          <span className="mg-run-meta">
            <b>{row.status === 'ok' ? 'ok' : 'error'}</b>
            <em>{row.trigger}</em>
          </span>
          <time>{formatWhen(row.started_at)}</time>
        </button>
      ))}
      {active ? <ExecutionDetail execution={active} /> : null}
    </div>
  );
}

function ExecutionDetail({ execution }) {
  const steps = execution.steps || [];
  return (
    <div className="mg-run-detail">
      <p className="mg-kicker">Pasos de la corrida</p>
      <ol className="mg-steps">
        {steps.map((step) => (
          <li key={step.id || `${step.node_id}-${step.started_at}`} className={step.status}>
            <span className="mg-step-dot" />
            <div>
              <b>{step.node_type}</b>
              <em>
                {step.status}
                {step.duration_ms ? ` · ${step.duration_ms}ms` : ''}
              </em>
              {step.error ? <p className="mg-error sm">{step.error}</p> : null}
              {step.output && Object.keys(step.output).length ? (
                <pre className="mg-out sm">{JSON.stringify(step.output).slice(0, 600)}</pre>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function IssuesPanel({ issues, onFocusNode }) {
  if (!issues.length) {
    return (
      <p className="mg-note ok">
        <CircleCheckBig size={14} /> Todo listo. Puedes correr el flujo.
      </p>
    );
  }
  return (
    <ul className="mg-issues">
      {issues.map((issue, index) => (
        <li key={`${issue.message}-${index}`} className={issue.level}>
          {issue.level === 'error' ? <CircleAlert size={14} /> : <TriangleAlert size={14} />}
          <button type="button" onClick={() => onFocusNode(issue.nodeId)}>
            {issue.message}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function MiniMap({ nodes, view, board, onJump }) {
  const box = boundsOf(nodes);
  const width = 150;
  const height = 96;
  const scale = Math.min(width / Math.max(box.w, 1), height / Math.max(box.h, 1));
  const offsetX = (width - box.w * scale) / 2;
  const offsetY = (height - box.h * scale) / 2;
  const viewX = -view.x / view.scale;
  const viewY = -view.y / view.scale;
  return (
    <div className="mg-minimap">
      {nodes.map((node) => (
        <span
          key={node.id}
          className={`mg-mini-node ${node.type.split('.')[0]}`}
          style={{
            left: offsetX + (node.x - box.x) * scale,
            top: offsetY + (node.y - box.y) * scale,
            width: Math.max(4, NODE_W * scale),
            height: Math.max(3, NODE_H * scale),
          }}
        />
      ))}
      <button
        type="button"
        className="mg-mini-view"
        style={{
          left: offsetX + (viewX - box.x) * scale,
          top: offsetY + (viewY - box.y) * scale,
          width: Math.max(10, ((board?.width || 600) / view.scale) * scale),
          height: Math.max(8, ((board?.height || 400) / view.scale) * scale),
        }}
        onClick={(event) => {
          const rect = event.currentTarget.parentElement.getBoundingClientRect();
          const mx = event.clientX - rect.left;
          const my = event.clientY - rect.top;
          onJump({
            x: box.x + (mx - offsetX) / scale,
            y: box.y + (my - offsetY) / scale,
          });
        }}
        aria-label="Mover la vista"
      />
    </div>
  );
}

export function CanvasToolbar({ view, onZoom, onFit, onLayout, onUndo, onRedo, canUndo, canRedo }) {
  return (
    <div className="mg-canvas-tools">
      <button type="button" onClick={() => onZoom(-0.15)} aria-label="Alejar">
        −
      </button>
      <span>{Math.round(view.scale * 100)}%</span>
      <button type="button" onClick={() => onZoom(0.15)} aria-label="Acercar">
        +
      </button>
      <span className="mg-tools-sep" />
      <button type="button" onClick={onFit} title="Ajustar a la vista">
        <ListTree size={14} />
      </button>
      <button type="button" onClick={onLayout} title="Ordenar los nodos">
        <Wand size={14} />
      </button>
      <button type="button" onClick={onUndo} disabled={!canUndo} title="Deshacer (Ctrl+Z)">
        <RotateCcw size={14} />
      </button>
      <button type="button" onClick={onRedo} disabled={!canRedo} title="Rehacer (Ctrl+Shift+Z)">
        <RotateCcw size={14} className="mg-flip" />
      </button>
    </div>
  );
}

export function WebhookPanel({ url, secret, onSecret, onRotate, onCopy, copied, onTest, testing, isLive }) {
  return (
    <div className="mg-webhook">
      <div className="mg-hook-url">
        <code>{url || 'Guarda el flujo para generar la URL'}</code>
        <button type="button" className="mg-icon-btn" onClick={onCopy} aria-label="Copiar URL">
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
      </div>
      <Field label="Secreto" hint="header x-magrook-secret" field="secret" help="Quien llame el webhook debe mandar este valor.">
        <input value={secret} onChange={(event) => onSecret(event.target.value)} placeholder="opcional" />
      </Field>
      <div className="mg-hook-actions">
        <button type="button" className="mg-btn ghost sm" onClick={onRotate}>
          <RotateCcw size={13} /> Rotar URL
        </button>
        <button type="button" className="mg-btn ghost sm" onClick={onTest} disabled={!url || testing}>
          <ArrowRight size={13} /> Probar
        </button>
      </div>
      {url ? (
        <pre className="mg-hook-code">
          {`curl -X POST ${url} \\
  -H "Content-Type: application/json"${secret ? ` \\
  -H "x-magrook-secret: ${secret}"` : ''} \\
  -d '{"tema":"hola"}'`}
        </pre>
      ) : null}
      {!isLive ? (
        <p className="mg-note warn">
          <TriangleAlert size={13} /> El flujo no está <b>live</b>. El webhook no responde hasta que lo actives.
        </p>
      ) : null}
    </div>
  );
}

export function Collapse({ title, icon: Icon, children, defaultOpen = true, badge, open, hint }) {
  const [local, setLocal] = useState(defaultOpen);
  const [lastOpen, setLastOpen] = useState(open);
  if (open !== undefined && open !== lastOpen) {
    setLastOpen(open);
    setLocal(open);
  }
  return (
    <section className={`mg-collapse${local ? ' is-open' : ''}`}>
      <button type="button" className="mg-collapse-head" onClick={() => setLocal(!local)}>
        <span className="mg-collapse-title">
          {Icon ? <Icon size={14} /> : null}
          {title}
          {hint ? <em>{hint}</em> : null}
        </span>
        <span className="mg-collapse-right">
          {badge}
          <ChevronDown size={15} />
        </span>
      </button>
      {local ? <div className="mg-collapse-body">{children}</div> : null}
    </section>
  );
}

export function QuickAdd({ x, y, onAdd, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const onDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) onClose();
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [onClose]);
  return (
    <div className="mg-quick-add" ref={ref} style={{ left: x, top: y }}>
      {Object.entries(NODE_SPECS).map(([type, spec]) => (
        <button key={type} type="button" onClick={() => onAdd(type)}>
          <TypeIcon type={type} size={14} />
          {spec.label}
        </button>
      ))}
    </div>
  );
}

export function StartHere({ onStart }) {
  const starters = [
    { type: 'trigger.webhook', title: 'Webhook', text: 'Otro sistema te llama por HTTP y el flujo arranca.' },
    { type: 'trigger.schedule', title: 'Programado', text: 'Corre solo cada X minutos o a una hora fija.' },
    { type: 'trigger.form', title: 'Formulario', text: 'Publicas un formulario y cada respuesta lo dispara.' },
    { type: 'trigger.manual', title: 'A mano', text: 'Lo corres tú cuando quieras desde el panel Correr.' },
  ];
  return (
    <div className="mg-start">
      <h3>¿Qué quieres automatizar?</h3>
      <p>Empieza por el disparador. Después agregas variables, un IF, correo, HTTP o Matu AI.</p>
      <div className="mg-start-grid">
        {starters.map((item) => (
          <button key={item.type} type="button" onClick={() => onStart(item.type)}>
            <span className="mg-start-icon">
              <TypeIcon type={item.type} size={16} />
            </span>
            <b>{item.title}</b>
            <em>{item.text}</em>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Toast({ notice, error, onClose }) {
  if (!notice && !error) return null;
  return (
    <div className={`mg-toast${error ? ' err' : ''}`} role="status">
      {error ? <CircleAlert size={14} /> : <CircleCheckBig size={14} />}
      <span>{error || notice}</span>
      <button type="button" onClick={onClose} aria-label="Cerrar">
        <X size={13} />
      </button>
    </div>
  );
}
