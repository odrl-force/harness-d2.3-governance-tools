// Checks every policy in policies/ with the ODRL validator: is it valid ODRL, and does any
// permission and prohibition cover the same assignee, target and action?
// Usage, from the repository root: npm run validate

import { glob, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Parser, type Quad } from 'n3';
import { ODRLValidator, type ValidationResult } from 'odrl-validator';

const policies = join(import.meta.dirname, '..');
const parse = async (file: string): Promise<Quad[]> => new Parser().parse(await readFile(file, 'utf8'));
const isViolation = (r: ValidationResult) => r.severity?.endsWith('#Violation') ?? false;

// The types file says which names are parties, assets or actions. Without it every rule gets
// warnings, and odrl:create, which UMA needs, counts as an unknown action.
const types = await parse(join(policies, 'shared', 'parties-and-assets.ttl'));
const validator = new ODRLValidator();
const files = (await Array.fromAsync(glob('*.ttl', { cwd: policies }))).sort();

let failed = 0;
const all: Quad[] = [...types];
for (const name of files) {
  const quads = await parse(join(policies, name));
  all.push(...quads);
  const { valid, validationResults } = await validator.validate([...types, ...quads]);
  const violations = validationResults.filter(isViolation);
  const warnings = validationResults.length - violations.length;
  console.log(`${name}: ${valid ? 'valid' : 'NOT VALID'}${warnings ? `, ${warnings} warnings` : ''}`);
  for (const v of validationResults) console.log(`   ${isViolation(v) ? 'violation' : 'warning'}: ${v.message}${v.valueNode ? ` (${v.valueNode})` : ''}`);
  if (!valid) failed++;
}

// Conflicts are only looked for once the policies are valid.
const { valid, conflicts } = await validator.validate(all);
console.log(`All ${files.length} policies together: ${valid ? 'valid' : 'NOT VALID'}, ${conflicts.length} conflicting rule pairs`);
for (const c of conflicts) console.log(`   ${c.message}: ${c.ruleA} and ${c.ruleB}`);
if (failed || !valid || conflicts.length) process.exit(1);
