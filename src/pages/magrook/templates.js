import { SITE } from '../../lib/site.js';
import { FLOW_TEMPLATES, sanitizeGraph, templateById } from '../../../shared/magrook.js';

export const TEMPLATES = FLOW_TEMPLATES;

export function templateGraph(id) {
  const template = templateById(id);
  if (!template) return null;
  return sanitizeGraph(template.build({ to: SITE.contactEmail }));
}
