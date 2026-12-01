// Tests E1 to E4 for RT4RJ 2026 paper run on the D2.3 stack `npm run story`.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const { values: opts } = parseArgs({ options: { log: { type: 'string' } } });
if (!opts.log || !fs.existsSync(opts.log)) {
  console.error('Give the log file the stack writes to: --log <file>');
  process.exit(1);
}
const LOG_FILE = opts.log;
const d23 = process.cwd() + '/';
if (!fs.existsSync(d23 + 'client/replay.mts')) {
  console.error('Run this from the D2.3 folder.');
  process.exit(1);
}
const { parseTurtle, replay } = await import(pathToFileURL(d23 + 'client/replay.mts').href);

const CSS = 'http://localhost:3000';
const UMA = 'http://localhost:4000/uma';
const LOG = 'http://localhost:5100';
const DPV = 'https://w3id.org/dpv#';
const ODRL = 'http://www.w3.org/ns/odrl/2/';
const webid = (pod: string) => `${CSS}/${pod}/profile/card#me`;
const ANNA = webid('anna');
const CITY = webid('ghent');
const ENERCO = webid('enerco');
const RESOURCE = `${CSS}/anna/energy/meter-readings`;
const ANNA_POLICIES = ['p0-anna-owner', 'p1-altruism-city', 'p2-commercial-enerco', 'p3-no-marketing'].map((p) => `policies/${p}.ttl`);
const P1_FILE = 'policies/p1-altruism-city.ttl';
const P1 = 'http://example.org/d23/policy-p1-altruism-city';

type Rec = Record<string, any> & { seq: number; type: string; correlation: string };

const sha = (text: string) => 'sha256:' + crypto.createHash('sha256').update(text).digest('hex');
const git = (...args: string[]) => {
  try { return execFileSync('git', ['-C', d23, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return 'none'; }
};
const getJson = async (path: string) => (await fetch(LOG + path)).json();
const failures: string[] = [];
const check = (label: string, ok: boolean, detail = '') => {
  console.log(`   ${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ': ' + detail : ''}`);
  if (!ok) failures.push(label);
};
const post = (body: string) => fetch(`${LOG}/events`, { method: 'POST', headers: { 'content-type': 'application/json' }, body });
const event = (fields: object) => JSON.stringify({ time: new Date().toISOString(), source: 'run-script', owner: ANNA, resource: RESOURCE, ...fields });

console.log(`Versions: Node ${process.version}; D2.3 ${git('rev-parse', '--short', 'HEAD')} (tag ${git('describe', '--tags', '--exact-match')}); `
  + `UMA ${git('-C', 'external/user-managed-access', 'rev-parse', '--short', 'HEAD')}; log ${LOG_FILE}`);

// The log must hold exactly one fresh story run, so the counts below are comparable.
const start = await getJson('/verify');
const before: Rec[] = await getJson('/events');
if (!start.ok || before.length !== 59 || start.rejected.records !== 0) {
  console.error(`Expected a fresh story run (59 records, chain intact, nothing rejected); found ${before.length} records, `
    + `chain ${start.ok ? 'intact' : 'broken'}, ${start.rejected.records ?? '?'} rejected. Restart the stack with a new log file.`);
  process.exit(1);
}

console.log('E1. Every event of the story is stored and Anna sees hers (R1, R3, R6)');
const annas: Rec[] = await getJson('/events?owner=' + encodeURIComponent(ANNA));
const count = (list: Rec[], f: (r: Rec) => boolean) => list.filter(f).length;
const byType = (list: Rec[]) => Object.entries(Object.groupBy(list, (r) => r.type)).map(([t, l]) => `${t} ${l?.length}`).join(', ');
console.log(`   whole log: ${before.length} records (${byType(before)})`);
console.log(`   Anna's records: ${annas.length} (${byType(annas)})`);
check("Anna's page gets 19 records", annas.length === 19);
const asked = annas.filter((r) => r.type === 'AccessRequested');
const decided = annas.filter((r) => r.type === 'DecisionMade');
check('each request of Anna\'s has a decision with the same correlation', asked.every((a) => decided.some((d) => d.correlation === a.correlation)));
check('each decision names requester, data and outcome', decided.every((d) => d.requester && d.resource && d.decision));
console.log(`   decisions on Anna's data: ${count(decided, (d) => d.decision === 'granted')} granted, ${count(decided, (d) => d.decision !== 'granted')} refused`);
check("Anna's four policies are recorded as created", count(annas, (r) => r.type === 'PolicyCreated') === 4);

// R2: the decision is UMA's
const others = before.filter((r) => r.type === 'DecisionMade' && r.requester !== r.owner);
const named = others.filter((r) => r.rules?.length);
const hashed = others.filter((r) => r.policy?.hash);
console.log(`   R2, whole log: ${others.length} decisions on requests by others; ${named.length} name rules, ${others.length - named.length} name none `
  + `(refused by default); ${hashed.length} hold a policy-file hash; ${count(others, (r) => (r.note ?? '').includes('MISMATCH'))} MISMATCH`);
check('no decision of the story is flagged MISMATCH', others.every((r) => !(r.note ?? '').includes('MISMATCH')));

// Withdrawal: Anna removes P1 in UMA; the City asks again. The re-evaluation reads the policy files, as in the story.
console.log('   Anna withdraws P1, then the City asks again');
const del = await fetch(`${UMA}/policies/${encodeURIComponent(P1)}`, { method: 'DELETE', headers: { authorization: `WebID ${encodeURIComponent(ANNA)}` } });
check('UMA removes P1', del.status === 204, `HTTP ${del.status}`);
const removed = await post(event({ type: 'PolicyRemoved', correlation: 'withdraw-p1', requester: ANNA, policy: { id: P1, hash: sha(fs.readFileSync(d23 + P1_FILE, 'utf8')) }, note: P1_FILE }));
check('the log stores the withdrawal', removed.status === 201);

const first = await fetch(RESOURCE);
await first.text();
const ticket = (first.headers.get('www-authenticate') ?? '').match(/ticket="([^"]+)"/)?.[1] ?? 'no-ticket';
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
const claims = { 'urn:solidlab:uma:claims:types:webid': CITY, [ODRL + 'purpose']: DPV + 'ImprovePublicServices' };
const token = await fetch(`${UMA}/token`, {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ grant_type: 'urn:ietf:params:oauth:grant-type:uma-ticket', ticket,
    claim_token: [{ claim_token: `${b64({ alg: 'none', typ: 'JWT' })}.${b64(claims)}.`, claim_token_format: 'urn:solidlab:uma:claims:formats:jwt' }] }),
});
const tokenBody = await token.json().catch(() => ({}));
const decision = token.status === 200 ? 'granted' : 'denied';
const policy = ANNA_POLICIES.flatMap((f) => parseTurtle(fs.readFileSync(d23 + f, 'utf8')));
const r = await replay(policy, { action: ODRL + 'read', target: RESOURCE, requester: CITY, purposes: [DPV + 'ImprovePublicServices'] });
const agree = (r.decision === 'ALLOW') === (decision === 'granted');
const base = { correlation: ticket, requester: CITY, action: ODRL + 'read' };
await post(event({ ...base, type: 'AccessRequested', purposes: [DPV + 'ImprovePublicServices'], claimTypes: ['webid', 'purpose'], httpStatus: first.status, note: 'City asks again after P1 is withdrawn' }));
await post(event({ ...base, type: 'DecisionMade', decision, httpStatus: token.status, rules: r.active.map((a: { rule: string }) => a.rule),
  note: `UMA answered ${token.status}${tokenBody.error ? ' ' + tokenBody.error : ''}. Active rules from the run script's evaluator replay of Anna's policy files, which says ${r.decision}.`
    + (agree ? '' : ' MISMATCH: UMA and the replay disagree.') }));
check('UMA refuses the City once P1 is withdrawn', decision === 'denied', `token ${token.status}`);
console.log(`   the replay of the policy files says ${r.decision} with ${r.active.map((a: { rule: string }) => a.rule.split('/').pop()).join(', ') || 'no rule'}; `
  + `${agree ? 'agrees with UMA' : 'MISMATCH recorded'}`);

console.log('E2. Three malformed events are refused and kept apart');
const malformed = [
  ['httpStatus as a string', { type: 'DecisionMade', correlation: 'e2-a', requester: ENERCO, decision: 'denied', httpStatus: '403' }],
  ['a decision value not in the list', { type: 'DecisionMade', correlation: 'e2-b', requester: ENERCO, decision: 'maybe' }],
  ['a field the schema does not know', { type: 'AccessRequested', correlation: 'e2-c', requester: ENERCO, reason: 'none given' }],
] as const;
for (const [label, fields] of malformed) {
  const res = await post(event(fields));
  const body = await res.json();
  check(`refused: ${label}`, res.status === 400, `HTTP ${res.status}, ${(body.details ?? []).join('; ')}`);
}
const rejected = await getJson('/rejected?owner=' + encodeURIComponent(ANNA));
check('the rejected file holds the three, naming Anna', rejected.length === 3);
check('none of them reached the log', (await getJson('/events')).length === 62);

console.log('E4. The log keeps its own time next to a false sender time (R5)');
const claimedTime = new Date(Date.now() - 365 * 24 * 3600 * 1000).toISOString();
const res4 = await post(JSON.stringify({ time: claimedTime, source: 'run-script', owner: ANNA, resource: RESOURCE, type: 'AccessRequested',
  correlation: 'e4', requester: ENERCO, action: ODRL + 'read', purposes: [DPV + 'OptimisationForConsumer'], note: 'E4: the sender dates this a year back' }));
const rec4 = await res4.json();
const lag = Math.abs(Date.now() - Date.parse(rec4.recordedAt));
check('stored', res4.status === 201);
check('time is the sender\'s claim', rec4.time === claimedTime, rec4.time);
check('recordedAt is the server\'s clock', lag < 5000, `${rec4.recordedAt}, ${lag} ms from now`);

console.log('E3. A changed record breaks the chain (R4)');
const lines = fs.readFileSync(LOG_FILE, 'utf8').split('\n').filter(Boolean);
const okBefore = await getJson('/verify');
check('chain intact before the change', okBefore.ok === true, `${okBefore.records} records, head ${okBefore.head?.slice(0, 19)}...`);
const target = lines.findIndex((l) => { const x = JSON.parse(l); return x.type === 'AccessRequested' && x.requester === CITY && x.purposes?.includes(DPV + 'ImprovePublicServices'); });
const copy = LOG_FILE.replace(/\.jsonl$/, '') + '.before-e3.jsonl';
fs.copyFileSync(LOG_FILE, copy);
const changed = JSON.parse(lines[target]);
changed.purposes = [DPV + 'ScientificResearch'];
lines[target] = JSON.stringify(changed);
fs.writeFileSync(LOG_FILE, lines.join('\n') + '\n');
console.log(`   record ${changed.seq}: the City's stated purpose changed from dpv:ImprovePublicServices to dpv:ScientificResearch (copy before the change: ${copy})`);
const after = await getJson('/verify');
check('verify reports the changed record', after.ok === false && after.brokenAt === changed.seq, JSON.stringify({ ok: after.ok, brokenAt: after.brokenAt }));

console.log(`Anna's page for Fig. 2: ${LOG}/`);
console.log(failures.length ? `FAILED:\n - ${failures.join('\n - ')}` : 'All expected outcomes met.');
if (failures.length) process.exitCode = 1;
