# Rulebook of the D2.3 data space

Version 0.1, 17 December 2026.

Every participant in the D2.3 demo data space agrees to these rules. The parts follow the
rulebooks described in the DSSC Blueprint 3.0 and Sitra's Rulebook model for a fair data
economy 3.0, cut down to what a prototype can show. The files in [`policies/`](../policies/)
and [`catalog/catalog.ttl`](../catalog/catalog.ttl) are the rulebook's machine-readable side:
the authorisation server decides with the policies, and the catalogue lists what each
participant offers.

The last section says how far the demo enforces each rule. Steps are those printed by
`npm run story`.

## Purpose

Households keep their electricity readings in their own pods and share them with the
organisations that need them, under rules each household sets and may withdraw. Public open
data sits in the same catalogue.

## Governance authority

In the demo the D2.3 team is the governance authority. It keeps this rulebook, runs the
catalogue and the logging server, admits participants and handles complaints. A real data
space needs a legal entity for this, either a body of its own or one its members set up by
contract.

## Roles

A party may hold more than one role.

- **Household** (Anna, Bob). The GDPR data subject (Art. 4.1). The demo treats it as the
  user of its meter under the Data Act (Art. 2.12). In Flanders the grid operator installs
  and runs the digital meter, so this needs checking. It keeps its readings in its pod,
  writes its rules and may withdraw them at any time (GDPR Art. 7.3).
- **City of Ghent as data altruism organisation.** Reads readings a household shares for an
  objective of general interest, here better public services (DGA Art. 2.16), on the
  household's consent (GDPR Art. 6.1(a)). Before its first read it tells the household the
  objective and the purpose (DGA Art. 21.1). It uses the data for nothing else (Art. 21.2). A
  real organisation must meet Art. 18 and be registered (Art. 19). The demo assumes the City
  is; whether a city can qualify is still open.
- **City of Ghent as open data publisher.** Publishes datasets anyone may reuse under the
  Flemish model licence for free reuse, which asks reusers to name the source (Open Data
  Directive (EU) 2019/1024, through Flemish law). Its listings carry no rule and no offer.
- **EnerCo as third party.** Receives a household's readings at the household's request
  (Data Act Art. 5.1). It uses them only for the purposes agreed with the household and
  erases them when no longer needed (Art. 6.1). It may not use them for profiling beyond what
  the requested service needs, pass them on, give them to a gatekeeper or build a competing
  product with them (Art. 6.2(b) to (e)). It is the GDPR controller for what it reads
  (Art. 4.7) and needs its own legal basis (Art. 6.1).
- **EnerCo as AI provider.** Provides the forecast service (AI Act Art. 3.3) and states its
  intended purpose in the catalogue: advice on a household's own energy use (Art. 3.12). It
  rules out credit checking, a high-risk use (Annex III, point 5(b)). Whoever uses the
  service for credit checking becomes its provider (Art. 25.1(c)). Since EnerCo said clearly
  that the service must not become high-risk, it need not hand over its documentation
  (Art. 25.2).
- **Research study.** Reads only data whose owner allows scientific research. It is a GDPR
  controller and applies the safeguards of Art. 89.1, data minimisation among them.

## Rules for every request

1. Each participant is known by its WebID and gives it with every request.
2. Every request from someone other than the owner names a purpose from DPV. A request with
   no purpose is refused.
3. The owner's rules decide. A request no rule allows is refused. The catalogue's offers only
   inform.
4. A participant uses data only for the purpose it named and keeps the offer's terms after
   access, erasure included.

## Joining and leaving

A participant joins when the governance authority has checked who it is and it has agreed to
this rulebook. It then gets a WebID and a pod. In the demo the start script creates every
account from `stack/seed.json`.

A household leaves by withdrawing its rules and deleting its data. New requests are refused
at once. A token issued before lasts up to 5 minutes. The catalogue shows the old offer until
the policy file changes too. A participant that leaves loses access. Its past entries stay in
the log.

## Standards and formats

| Concern            | What D2.3 uses                                                                  |
| ------------------ | ------------------------------------------------------------------------------- |
| Identity           | WebID; verifiable credentials later                                             |
| Storage and access | Solid Protocol, UMA 2.0                                                         |
| Policies           | ODRL 2.2 with DPV 2.3 purposes, checked by the ODRL validator                   |
| Catalogue          | DCAT-AP 3.0, offers in ODRL; the AI service described with DPV's AI extensions  |
| Data               | RDF in Turtle; readings in SOSA, OWL-Time and QUDT; PROV for collections        |
| Log                | JSON Lines, JSON-LD export with PROV-O terms, SHA-256 hash chain                |
| Open data licences | Flemish model licence, attribution in `dct:rights`                              |

## What is logged and who can read it

Each rule posted or removed, each request, each decision and each read is logged with the
requester, the purposes and the deciding rule. Of the proof a requester shows, the log keeps
only its kind (GDPR Art. 5.1(c)). Each entry holds the hash of the one before, so an
edit to an old entry shows at `/verify`. A household reads its own entries on its log page.
The governance authority reads others only to handle a complaint. Nobody may change or delete
an entry.

## Complaints

A participant complains first to the governance authority. About the use of personal data, a
household may also complain to a data protection authority (GDPR Art. 77.1): the Belgian
Data Protection Authority for EnerCo and the research study. For the City of Ghent it is the
Vlaamse Toezichtcommissie, which supervises Flemish local governments. A
complaint about a data altruism organisation may also go to the authority that registered it
(DGA Art. 27).

## How the rulebook changes

The governance authority proposes a change and tells every participant at least 30 days
before it applies, so each can comment or leave. A change that touches a rule changes
`policies/` or the catalogue in the same commit. Each version has a number and a date. A
change never widens what a household allows. Only the household can do that.

## What this rulebook leaves out

Contracts (Sitra's constitutive and accession agreements, dataset terms of use), fees, the
business model, liability, service levels and the data security model. The demo has no real
members and no money changes hands, so there is nothing to sign or price yet. A real data
space settles these before it opens.

## How far the demo enforces each rule

| Rule                                                          | Status       | Shown by                                                                                           |
| ------------------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------------- |
| Participants known by their WebID                             | Partly       | Every request gives one; the demo trusts an unsigned token, so anyone can claim any WebID          |
| A request names a purpose                                     | Enforced     | The City without a purpose is refused (step 4)                                                     |
| The owner's rules decide; no rule means refused               | Partly       | Refusals with no rule (steps 6 to 8); a second purpose next to an allowed one passes (step 6, #42) |
| Use only for the purpose named; keep the offer's terms        | Written only | Nothing follows data after it leaves the pod                                                       |
| The City informs the household before its first read          | Written only | The purpose is only in Anna's rule for the City                                                    |
| The City is a registered data altruism organisation           | Written only | Assumed in the demo                                                                                |
| EnerCo states the intended purpose, rules out credit checking | Enforced     | Intended purpose and risk level in `catalog/catalog.ttl`; every credit purpose refused (step 6)    |
| Research only where the owner allows it                       | Enforced     | Anna refuses the study, Bob allows it (step 7)                                                     |
| Joining after a check                                         | Written only | Accounts come from `stack/seed.json`                                                               |
| Withdrawal refuses new requests                               | Enforced     | The City is refused after Anna withdraws (step 8); tokens last 5 minutes in UMA's config           |
| Deleting data and losing access on leaving                    | Written only | No step deletes data or removes a participant                                                      |
| Every rule change, request, decision and read is logged       | Partly       | 62 records (step 9); the run script writes them, so only requests made through it are logged       |
| Nobody may change an entry                                    | Partly       | `/verify` finds an edited entry; whoever runs the server can rewrite the whole file                |
| A household reads only its own entries                        | Partly       | Anna's page asks for her entries only; the server answers anyone; Bob has no page                  |
| Complaints                                                    | Written only | No complaint flow                                                                                  |
| Changes to the rulebook                                       | Written only | Git history keeps each version                                                                     |
