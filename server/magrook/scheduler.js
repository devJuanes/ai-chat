import { getDb } from '../db.js';
import { executeWorkflow, scheduleDue } from './flows.js';
import { parseGraph } from '../../shared/magrook.js';

let timer = null;
const running = new Set();

async function tick() {
  const db = getDb();
  const { data, error } = await db
    .from('mg_workflows')
    .select('*')
    .eq('status', 'live')
    .limit(200);
  if (error) {
    console.error('[mg] scheduler', error.message);
    return;
  }
  const now = new Date();
  for (const row of data || []) {
    if (running.has(row.id)) continue;
    const graph = parseGraph(row.graph_json);
    const schedule = graph.nodes.find((node) => node.type === 'trigger.schedule');
    if (!schedule) continue;
    if (!scheduleDue(schedule, row, now)) continue;
    running.add(row.id);
    try {
      const execution = await executeWorkflow(row, {
        trigger: 'schedule',
        input: { scheduled_at: now.toISOString() },
        userId: row.user_id,
      });
      console.log(`[mg] schedule ${row.name} → ${execution.status}`);
    } catch (err) {
      console.error('[mg] schedule', row.name, err.message);
    } finally {
      running.delete(row.id);
    }
  }
}

export function startMagrookScheduler() {
  if (timer) return;
  timer = setInterval(() => {
    tick().catch((err) => console.error('[mg] scheduler', err.message));
  }, 30000);
  if (typeof timer.unref === 'function') timer.unref();
  tick().catch((err) => console.error('[mg] scheduler', err.message));
}

export function stopMagrookScheduler() {
  if (!timer) return;
  clearInterval(timer);
  timer = null;
}
