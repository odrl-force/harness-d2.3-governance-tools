# D2.3 screencast script

## 1. Introduction (0:00–0:25)

**Show**

- Anna's page, at the top.

**Say**

> This is the proof of concept for HARNESS deliverable D2.3, Tools for Governance of Data and AI Services. Anna lives in Ghent and keeps her monthly electricity readings, which are synthetic, in her Solid pod. Her machine-readable rules decide who may read them and for what purpose. We follow one scenario, from her rules to her log.

## 2. Running the story (0:25–0:55)

**Show**

- Terminal: `npm run story`.
- Hold on the last two lines: `The log: 62 records, chain intact` and `All expected outcomes met.`

**Say**

> `npm start` starts the pod, the authorisation server, the catalogue and the log. `npm run story` plays the whole scenario in nine steps and checks every decision against the expected outcome. It is too fast to follow, so we'll walk through what it left on the pages. Every outcome was as expected.

## 3. Anna's rules (0:55–1:40)

**Show**

- Anna's page. Scroll to the bottom.
- Highlight  four "You added a rule" lines one by one.

**Say**

> This is Anna's page. It lists every entry about her data, newest first, so her setup is at the bottom. She added four rules. First, she may store, change and read her own readings. Second, the City of Ghent may read them to improve public services until 1 January 2028. This is data altruism under the Data Governance Act. Third, EnerCo, a made-up energy-advice company, may read them to advise her on her energy use until 1 July 2027. This is sharing at the user's request, under Article 5 of the Data Act. Fourth, nobody may use her readings for marketing or advertising.
>
> The rules are ODRL policies with purposes from the Data Privacy Vocabulary. They sit on a separate authorisation server; the pod only stores the data.

## 4. The catalogue (1:40–3:10)

### 4a. What the catalogue lists

**Show**

- Open the catalogue tab and stay at the top. Scroll past the `@prefix` lines.
- Select the `d23:catalog` block, from `a dcat:Catalog` down to `dcat:service`. Point to `dcat:dataset`, which lists three datasets, and `dcat:service`, which lists one service.
- Move the cursor over the three dataset entries (`…/anna/energy/meter-readings`, `…/bob/energy/meter-readings` and `d23:ghent-low-emission-zone`), then over the service IRI (`…/enerco/services/forecast`).
- Scroll to `d23:ghent-low-emission-zone` and point out that it has no `odrl:hasPolicy` line.

**Say**

> This is the catalogue. Solid has no shared way to find data across pods, so D2.3 adds one, written in DCAT, the W3C vocabulary that data-space connectors exchange. It lists three datasets: Anna's and Bob's meter readings, and the City of Ghent's low emission zone. It also lists one service, EnerCo's forecast, which we'll come back to. The low emission zone is open data with no rules attached, and a listing with no rules gets no offer.

### 4b. Anna's dataset

**Show**

- Select the block for `<…/anna/energy/meter-readings> a dcat:Dataset, odrl:Asset`. Point in turn to:
  - `dct:title` and `dct:description`: "Twelve monthly readings for Anna's household"
  - `dct:publisher`: Anna's WebID
  - the `d23:meter-readings-turtle` distribution just below it, with `dcat:accessURL` pointing into Anna's pod and `dcat:mediaType` text/turtle
- End on the last line of the dataset, `odrl:hasPolicy d23:offer-anna-energy-meter-readings`.

**Say**

> Here is Anna's dataset: twelve monthly readings, published by Anna. The access URL points into her pod. The catalogue holds no data itself, so anyone who wants the readings still has to ask the authorisation server. The last line links to the offer.

### 4c. The offer and the City's permission

**Show**

- Select the head of the offer, `d23:offer-anna-energy-meter-readings a odrl:Offer`. Point to `odrl:permission _:b0, _:b3` (two permissions) and `odrl:prohibition _:b6, … _:b14` (five prohibitions).
- Select the `_:b0` block and its two constraints, `_:b1` and `_:b2`. Point in turn to:
  - `prov:wasDerivedFrom d23:p1-permission`
  - `odrl:action odrl:read`
  - `odrl:assigner`, which is Anna, and `odrl:assignee`, which is the City of Ghent
  - `_:b1`: `odrl:purpose`, `odrl:eq`, `dpv:ImprovePublicServices`
  - `_:b2`: `odrl:dateTime`, `odrl:lt`, `"2028-01-01T00:00:00Z"`

**Say**

> The offer is built from the rules Anna posted to the authorisation server, and each part names the rule it came from. This permission comes from her rule for the City. The City may read the readings for improving public services, before 1 January 2028.

### 4d. EnerCo's permission

**Show**

- Select `_:b3` with `_:b4` and `_:b5`. Point to `prov:wasDerivedFrom d23:p2-permission`, the EnerCo assignee, `dpv:OptimisationForConsumer` and `"2027-07-01T00:00:00Z"`.

**Say**

> The second permission comes from her rule for EnerCo. EnerCo may read them for advice on her energy use, until 1 July 2027.

### 4e. The ban on marketing and advertising

**Show**

- Scroll slowly through `_:b6` to `_:b15`. For each prohibition, point to its purpose: `dpv:Advertising`, `dpv:DirectMarketing`, `dpv:Marketing`, `dpv:PersonalisedAdvertising` and `dpv:TargetedAdvertising`.
- Point out that these blocks have an `odrl:assigner` but no `odrl:assignee`.

**Say**

> Her ban on marketing and advertising becomes five prohibitions, one for each purpose, from advertising to targeted advertising. As none of them names an assignee, they apply to everyone, EnerCo included.

### 4f. Bob's offer

**Show**

- Scroll up to Bob's dataset, `<…/bob/energy/meter-readings>`, and point to its `odrl:hasPolicy`.
- Scroll down to `d23:offer-bob-energy-meter-readings`. Select `_:b16` with `_:b17` and `_:b18`. Point to:
  - the assigner, which is Bob, and the absence of any assignee
  - `dpv:ScientificResearch`
  - `"2028-01-01T00:00:00Z"`
- Point out that there is no `odrl:prohibition` line.

**Say**

> Bob's offer has one permission and no assignee, so anyone may read his readings for scientific research, until 1 January 2028. So a party can see what it may ask for, and for which purpose, before it asks. In step 3 of the story, the City reads Anna's offer and finds improving public services among the purposes it accepts.

## 5. The City asks (3:10–3:45)

**Show**

- Anna's page. Set "Requests from" to **City of Ghent**.
- Scroll to the two older City groups. Point to "without saying why… Refused. No rule allows this request."
- Then point to "for improving public services… Allowed. Your rule: … City of Ghent received the data."
- Point to the footer of a group, for example "Recorded by run-script: City asks to improve public services".

**Say**

> Back on Anna's page, filtered to the City. The City first asks without saying why, and is refused, as each of Anna's rules is tied to a purpose. It asks again for improving public services. That matches her rule, so the City gets a token and the readings. The page records the request, the decision with the rule behind it, and the delivery.

## 6. EnerCo asks (3:45–4:15)

**Show**

- Set the filter to **EnerCo**.
- Point to "advising you on your energy use… Allowed… until 1 July 2027… EnerCo received the data."
- Point to "personalised advertising… Refused. Your rule: nobody may use your readings for marketing or advertising."

**Say**

> Now EnerCo. It asks to read the readings to advise Anna on her energy use. Her rule allows that, and EnerCo receives the data. It then asks for the same data for personalised advertising. This time the request is refused, and the page names the reason: Anna's rule against marketing and advertising. The ban applies to everyone, including parties she has let in for other purposes.

## 7. The AI forecast service (4:15–5:15)

**Show**

- Catalogue tab. Highlight EnerCo's forecast service:
  - `ai:AISystem`
  - `tech:hasProvider`
  - `ai:hasTechnique ai:StatisticalTechnique`
  - the intended purpose, `dpv:OptimisationForConsumer`
  - `eu-aiact:hasRiskLevel eu-aiact:RiskLevelNotHigh`
- Scroll to its offer. Highlight the seven prohibitions, `_:b21` to `_:b33`, each with one credit purpose.

**Say**

> The catalogue also lists an AI service: EnerCo's household electricity forecast. It predicts a household's use for the next twelve months from its twelve monthly readings. The entry describes the service with DPV's AI terms: who provides it, its technique, its intended purpose of advice on a household's own energy use, and its AI Act risk level, not high-risk.
>
> The offer allows use only for that purpose. It forbids credit checking and six narrower credit purposes, each as its own rule. Assessing a person's creditworthiness is a high-risk use under the AI Act.

## 8. Anna withdraws her consent (5:15–6:00)

**Show**

- Anna's page, all parties, at the top.
- Point to "Your actions… You removed a rule: the City of Ghent may read your readings…"
- Point to the newest group: "City of Ghent asked… for improving public services. Refused. No rule allows this request."

**Say**

> Finally, Anna withdraws her consent to the City by removing that rule. The City then asks again for the same purpose and is refused, because no rule allows the request any more.

## 9. The tamper check (6:00–6:20)

**Show**

- Point to the line at the top: "22 entries. None has been changed or removed since it was written."

**Say**

> At the top, the page checks the log. Each record is chained to the one before it by a hash, so changing or removing any record breaks the chain from that point on. The log is shared by every owner in the data space. It holds 62 records, and Anna sees the 22 that concern her.
