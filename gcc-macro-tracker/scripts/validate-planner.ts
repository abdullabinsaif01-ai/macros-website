import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../data/rules/', import.meta.url);
const ruleDir = root.pathname;
const required = ['female.json', 'male.json', 'neutral.json'];
for (const file of required) {
  const data = JSON.parse(readFileSync(join(ruleDir, file), 'utf8')) as {
    id?: string; modifiers?: { id?: string; why_en?: string; why_ar?: string }[]; sources?: { title?: string; url?: string }[];
  };
  if (!data.id || !Array.isArray(data.modifiers) || !data.modifiers.length) throw new Error(`${file}: missing rule identity or modifiers`);
  for (const rule of data.modifiers) {
    if (!rule.id || !rule.why_en || !rule.why_ar) throw new Error(`${file}: every rule needs bilingual explanation`);
  }
  if (!Array.isArray(data.sources) || !data.sources.length || data.sources.some(s => !s.title || !s.url)) {
    throw new Error(`${file}: every rule file needs cited sources`);
  }
}
const schema = JSON.parse(readFileSync(new URL('../data/schemas/sport.schema.json', import.meta.url), 'utf8')) as { required?: string[]; properties?: Record<string, unknown> };
if (!schema.required?.includes('sources') || !schema.required.includes('name_ar') || !schema.properties) {
  throw new Error('Sport JSON schema must require Arabic names and sources.');
}
const schemaDir = new URL('../data/schemas/', import.meta.url).pathname;
if (!readdirSync(schemaDir).some(file => file.endsWith('.schema.json'))) throw new Error('No JSON schemas found.');
console.log('Planner schemas and bilingual rule files validated.');
