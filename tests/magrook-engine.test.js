import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  compare,
  interpolate,
  sanitizeGraph,
  templateById,
  validateGraph,
} from '../shared/magrook.js';

describe('MatuGrook engine — IF y plantilla base', () => {
  it('compara gt/lt/eq para el nodo IF', () => {
    assert.equal(compare(750000, 'gt', '500000'), true);
    assert.equal(compare('120000', 'gt', '500000'), false);
    assert.equal(compare('ok', 'eq', 'ok'), true);
    assert.equal(compare('', 'empty', ''), true);
    assert.equal(compare('lead', 'exists', ''), true);
  });

  it('interpola payload y variables del webhook', () => {
    const ctx = { input: { nombre: 'Ana Pérez', monto: 750000 }, vars: { monto: '750000' } };
    assert.equal(interpolate('Lead alto: {{input.nombre}}', ctx), 'Lead alto: Ana Pérez');
    assert.equal(interpolate('Monto: {{vars.monto}}', ctx), 'Monto: 750000');
  });

  it('arma y valida Webhook → Set → IF → correo', () => {
    const template = templateById('webhook-if-email');
    assert.ok(template);
    const graph = sanitizeGraph(template.build());
    const types = graph.nodes.map((node) => node.type);
    assert.deepEqual(types, ['trigger.webhook', 'logic.set', 'logic.if', 'action.email', 'action.log']);
    const issues = validateGraph(graph);
    assert.equal(issues.length, 0, issues.map((item) => item.message).join('; '));
    const ifNode = graph.nodes.find((node) => node.type === 'logic.if');
    assert.equal(ifNode.config.path, 'vars.monto');
    assert.equal(ifNode.config.op, 'gt');
    const trueEdge = graph.edges.find((edge) => edge.from === ifNode.id && edge.port === 'true');
    const falseEdge = graph.edges.find((edge) => edge.from === ifNode.id && edge.port === 'false');
    assert.ok(trueEdge);
    assert.ok(falseEdge);
    const mail = graph.nodes.find((node) => node.id === trueEdge.to);
    const log = graph.nodes.find((node) => node.id === falseEdge.to);
    assert.equal(mail.type, 'action.email');
    assert.equal(log.type, 'action.log');
  });
});
